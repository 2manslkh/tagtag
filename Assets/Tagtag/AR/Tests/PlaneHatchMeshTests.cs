using NUnit.Framework;
using Unity.Collections;
using UnityEngine;
using UnityEngine.XR.ARSubsystems;

namespace Tagtag.AR.Tests
{
    public sealed class PlaneHatchMeshTests
    {
        [TestCase(false)]
        [TestCase(true)]
        public void ConcaveBoundaryFillsOnlyDetectedPolygon(bool reverse)
        {
            var points = new[]
            {
                new Vector2(0f, 0f), new Vector2(2f, 0f), new Vector2(2f, 1f),
                new Vector2(1f, 1f), new Vector2(1f, 2f), new Vector2(0f, 2f)
            };
            if (reverse) System.Array.Reverse(points);
            using (var boundary = new NativeArray<Vector2>(points, Allocator.Temp))
            {
                var mesh = new Mesh();
                try
                {
                    Assert.That(new PlaneHatchMesh().Rebuild(boundary, mesh), Is.True);
                    var vertices = mesh.vertices;
                    var triangles = mesh.triangles;
                    var area = 0f;
                    for (var i = 0; i < triangles.Length; i += 3)
                    {
                        var a = vertices[triangles[i]];
                        var b = vertices[triangles[i + 1]];
                        var c = vertices[triangles[i + 2]];
                        area += Mathf.Abs((b.x - a.x) * (c.z - a.z) - (b.z - a.z) * (c.x - a.x)) * .5f;
                        var center = (a + b + c) / 3f;
                        Assert.That(center.x > 1f && center.z > 1f, Is.False, "The concave notch must stay clear.");
                    }
                    Assert.That(area, Is.EqualTo(3f).Within(.0001f));
                }
                finally { Object.DestroyImmediate(mesh); }
            }
        }

        [Test]
        public void MillimetreJitterKeepsTheHatchStillButNewTableAreaAppearsImmediately()
        {
            var builder = new PlaneHatchMesh();
            var mesh = new Mesh();
            var boundary = new NativeArray<Vector2>(new[]
            {
                Vector2.zero, Vector2.right, Vector2.one, Vector2.up
            }, Allocator.Temp);
            try
            {
                Assert.IsTrue(builder.Rebuild(boundary, mesh));
                var original = mesh.vertices;
                foreach (float edge in new[] { .996f, 1.004f, .997f })
                {
                    boundary[2] = new Vector2(edge, 1f);
                    Assert.IsTrue(builder.Rebuild(boundary, mesh));
                    Assert.That(mesh.vertices, Is.EqualTo(original));
                }
                boundary[2] = new Vector2(1.15f, 1f);
                Assert.IsTrue(builder.Rebuild(boundary, mesh));
                Assert.That(mesh.bounds.max.x, Is.EqualTo(1.15f).Within(.0001f));
            }
            finally
            {
                boundary.Dispose();
                Object.DestroyImmediate(mesh);
            }
        }

        [Test]
        public void SmallTableHeightCorrectionsDoNotShiftThePencilStrokes()
        {
            var hatch = new PlaneHatchMesh();
            var mesh = new Mesh();
            using var boundary = new NativeArray<Vector2>(new[]
            {
                Vector2.zero, Vector2.right, Vector2.one, Vector2.up
            }, Allocator.Temp);
            try
            {
                bool Sample(float height, float time) => hatch.Observe(TrackingState.Tracking,
                    new Pose(Vector3.up * height, Quaternion.identity), boundary, mesh, time);
                Assert.IsTrue(Sample(.8f, 1f));
                Assert.IsTrue(Sample(.804f, 1.1f));
                Assert.AreEqual(.8f, hatch.SurfacePose.position.y);
                Assert.IsTrue(Sample(.82f, 1.2f));
                Assert.AreEqual(.82f, hatch.SurfacePose.position.y);
            }
            finally { Object.DestroyImmediate(mesh); }
        }

        [Test]
        public void BriefPlaneTrackingDipKeepsTheLastGoodPoseAndBoundaryThenExpires()
        {
            var hatch = new PlaneHatchMesh();
            var mesh = new Mesh();
            var table = new Pose(new Vector3(0f, .8f, 0f), Quaternion.identity);
            using var boundary = new NativeArray<Vector2>(new[]
            {
                Vector2.zero, Vector2.right, Vector2.one, Vector2.up
            }, Allocator.Temp);
            try
            {
                Assert.IsFalse(hatch.Observe(TrackingState.Limited, table, boundary, mesh, 0f));
                Assert.IsTrue(hatch.Observe(TrackingState.Tracking, table, boundary, mesh, 1f));
                Assert.IsTrue(hatch.Observe(TrackingState.Limited, Pose.identity, default, mesh, 1.2f));
                Assert.AreEqual(table, hatch.SurfacePose);
                Assert.IsFalse(hatch.Observe(TrackingState.Limited, Pose.identity, default, mesh, 1.5f));
                Assert.IsTrue(hatch.Observe(TrackingState.Tracking, table, boundary, mesh, 1.6f));
                Assert.IsFalse(hatch.Observe(TrackingState.None, table, boundary, mesh, 1.7f));
            }
            finally { Object.DestroyImmediate(mesh); }
        }

        [Test]
        public void IncompleteBoundaryPreservesLastValidTabletop()
        {
            var builder = new PlaneHatchMesh();
            var mesh = new Mesh();
            try
            {
                using (var square = new NativeArray<Vector2>(new[]
                {
                    Vector2.zero, Vector2.right, Vector2.one, Vector2.up
                }, Allocator.Temp))
                    Assert.That(builder.Rebuild(square, mesh), Is.True);
                var originalVertices = mesh.vertices;
                var originalTriangles = mesh.triangles;
                using (var invalid = new NativeArray<Vector2>(new[] { Vector2.zero, Vector2.right }, Allocator.Temp))
                    Assert.That(builder.Rebuild(invalid, mesh), Is.False);
                Assert.That(mesh.vertices, Is.EqualTo(originalVertices));
                Assert.That(mesh.triangles, Is.EqualTo(originalTriangles));
            }
            finally { Object.DestroyImmediate(mesh); }
        }
    }
}
