using System.Collections.Generic;
using Unity.Collections;
using UnityEngine;
using UnityEngine.XR.ARSubsystems;

namespace Tagtag.AR
{
    // ARPlane boundaries can be concave and arrive in either winding. Scratch lists survive each update.
    public sealed class PlaneHatchMesh
    {
        private const float Epsilon = 0.000001f;
        private const float EdgeTolerance = 0.006f;
        private const float MaxAgeSeconds = 0.3f;
        private Mesh lastMesh;
        private readonly List<Vector2> outline = new List<Vector2>(32);
        private readonly List<Vector2> points = new List<Vector2>(32);
        private readonly List<Vector3> vertices = new List<Vector3>(32);
        private readonly List<int> remaining = new List<int>(32);
        private readonly List<int> triangles = new List<int>(90);

        private float lastValidAt = float.NegativeInfinity;
        public Pose SurfacePose { get; private set; }

        public bool Observe(TrackingState tracking, Pose pose, NativeArray<Vector2> boundary, Mesh mesh, float now)
        {
            if (tracking == TrackingState.None) lastValidAt = float.NegativeInfinity;
            if (tracking == TrackingState.Tracking && Rebuild(boundary, mesh, pose))
                lastValidAt = now;
            return now - lastValidAt <= MaxAgeSeconds;
        }

        public bool Rebuild(NativeArray<Vector2> boundary, Mesh mesh) => Rebuild(boundary, mesh, Pose.identity);

        public bool TryHit(Ray ray, Pose tracked, float now, out Pose hit)
        {
            hit = default;
            if (now - lastValidAt > MaxAgeSeconds) return false;
            var normal = SurfacePose.rotation * Vector3.up;
            var currentNormal = tracked.rotation * Vector3.up;
            if (Vector3.Angle(normal, currentNormal) >= 10f ||
                !new Plane(normal, SurfacePose.position).Raycast(ray, out var distance)) return false;

            var point = ray.GetPoint(distance);
            var local = Quaternion.Inverse(SurfacePose.rotation) * (point - SurfacePose.position);
            if (!Contains(new Vector2(local.x, local.z))) return false;

            // Use the visible footprint but stay on the current tracked surface.
            if (!new Plane(currentNormal, tracked.position).Raycast(ray, out var currentDistance) ||
                Mathf.Abs(currentDistance - distance) > .03f) return false;
            hit = new Pose(ray.GetPoint(currentDistance), tracked.rotation);
            return true;
        }

        private bool Contains(Vector2 point)
        {
            var inside = false;
            var previous = outline[outline.Count - 1];
            foreach (var vertex in outline)
            {
                if ((previous.y > point.y) != (vertex.y > point.y) &&
                    point.x < previous.x + (vertex.x - previous.x) * (point.y - previous.y) / (vertex.y - previous.y))
                    inside = !inside;
                previous = vertex;
            }
            return inside;
        }

        private bool MatchesOutline(NativeArray<Vector2> boundary, Pose pose)
        {
            if (outline.Count < 3 || boundary.Length != outline.Count) return false;
            // Compare with the last rendered world positions so gradual changes accumulate.
            for (var i = 0; i < boundary.Length; i++)
            {
                var previous = SurfacePose.position + SurfacePose.rotation * new Vector3(outline[i].x, 0f, outline[i].y);
                var current = pose.position + pose.rotation * new Vector3(boundary[i].x, 0f, boundary[i].y);
                if ((current - previous).sqrMagnitude > EdgeTolerance * EdgeTolerance) return false;
            }
            return true;
        }

        private bool Rebuild(NativeArray<Vector2> boundary, Mesh mesh, Pose pose)
        {
            if (mesh == lastMesh && MatchesOutline(boundary, pose)) return true;
            points.Clear();
            vertices.Clear();
            remaining.Clear();
            triangles.Clear();
            for (var i = 0; i < boundary.Length; i++)
            {
                var point = boundary[i];
                if (points.Count == 0 || (point - points[points.Count - 1]).sqrMagnitude > Epsilon * Epsilon)
                    points.Add(point);
            }
            if (points.Count > 1 && (points[0] - points[points.Count - 1]).sqrMagnitude <= Epsilon * Epsilon)
                points.RemoveAt(points.Count - 1);
            for (var i = 0; points.Count >= 3 && i < points.Count;)
            {
                var previous = points[(i + points.Count - 1) % points.Count];
                var current = points[i];
                var next = points[(i + 1) % points.Count];
                if (Mathf.Abs(Cross(previous, current, next)) <= Epsilon)
                {
                    points.RemoveAt(i);
                    if (i > 0) i--;
                }
                else i++;
            }
            if (points.Count < 3) return false;

            var signedArea = 0f;
            for (var i = 0; i < points.Count; i++)
            {
                var point = points[i];
                var next = points[(i + 1) % points.Count];
                signedArea += point.x * next.y - next.x * point.y;
                vertices.Add(new Vector3(point.x, 0.003f, point.y));
                remaining.Add(i);
            }
            if (Mathf.Abs(signedArea) <= Epsilon) return false;
            var winding = signedArea > 0f ? 1f : -1f;
            while (remaining.Count > 3)
            {
                var foundEar = false;
                for (var i = 0; i < remaining.Count; i++)
                {
                    var before = remaining[(i + remaining.Count - 1) % remaining.Count];
                    var at = remaining[i];
                    var after = remaining[(i + 1) % remaining.Count];
                    if (Cross(points[before], points[at], points[after]) * winding <= Epsilon) continue;
                    var containsPoint = false;
                    for (var j = 0; j < remaining.Count; j++)
                    {
                        var other = remaining[j];
                        if (other == before || other == at || other == after) continue;
                        if (!InsideTriangle(points[other], points[before], points[at], points[after], winding)) continue;
                        containsPoint = true;
                        break;
                    }
                    if (containsPoint) continue;
                    triangles.Add(before);
                    triangles.Add(at);
                    triangles.Add(after);
                    remaining.RemoveAt(i);
                    foundEar = true;
                    break;
                }
                if (!foundEar) return false;
            }
            triangles.Add(remaining[0]);
            triangles.Add(remaining[1]);
            triangles.Add(remaining[2]);
            mesh.Clear();
            mesh.SetVertices(vertices);
            mesh.SetTriangles(triangles, 0);
            mesh.RecalculateBounds();
            lastMesh = mesh;
            SurfacePose = pose;
            outline.Clear();
            outline.AddRange(points);
            return true;
        }

        private static float Cross(Vector2 a, Vector2 b, Vector2 c) =>
            (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);

        private static bool InsideTriangle(Vector2 point, Vector2 a, Vector2 b, Vector2 c, float winding) =>
            Cross(a, b, point) * winding >= -Epsilon &&
            Cross(b, c, point) * winding >= -Epsilon &&
            Cross(c, a, point) * winding >= -Epsilon;
    }
}
