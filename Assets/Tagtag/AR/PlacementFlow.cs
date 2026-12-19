using UnityEngine;

namespace Tagtag.AR
{
    public sealed class PlacementFlow
    {
        public const float StickerSurfaceOffset = 0.002f;

        private Rect cameraScreenRect;
        private bool blocked = true;

        public bool IsBlocked => blocked || cameraScreenRect.width <= 0f || cameraScreenRect.height <= 0f;

        public bool SetInteraction(Rect cameraScreenRect, bool blocked)
        {
            if (this.cameraScreenRect == cameraScreenRect && this.blocked == blocked) return false;
            this.cameraScreenRect = cameraScreenRect;
            this.blocked = blocked;
            return true;
        }

        public bool Allows(Vector2 point)
        {
            return !IsBlocked && cameraScreenRect.Contains(point);
        }

        // Match SurfaceProjection.cginc. A missing depth map must not block non-LiDAR phones.
        public static bool SurfaceVisible(float stickerDepth, float measuredDepth) =>
            measuredDepth <= 0f || stickerDepth <= measuredDepth + Mathf.Clamp(measuredDepth * .05f, .05f, .08f);

        public static bool ShouldOutline(bool selected, bool tracking, bool busy, bool hasPreview, bool blocked)
        {
            return selected && tracking && !busy && !hasPreview && !blocked;
        }

        public static PlacementScanState ScanState(bool tracking, bool surface, bool hasPlacement,
            bool anchorTracking, bool mapReady)
        {
            if (!tracking || (hasPlacement && !anchorTracking)) return PlacementScanState.FindingSurface;
            if (hasPlacement) return mapReady ? PlacementScanState.Ready : PlacementScanState.Placed;
            return surface ? PlacementScanState.SurfaceReady : PlacementScanState.FindingSurface;
        }

        public static Pose StickerPose(Pose surface, Quaternion cameraRotation)
        {
            // The quad's top points along the anchor's forward axis after the 90° lay-flat rotation.
            var normal = surface.rotation * Vector3.up;
            var top = Vector3.ProjectOnPlane(cameraRotation * Vector3.up, normal);
            if (top.sqrMagnitude < .0001f) top = Vector3.Cross(cameraRotation * Vector3.right, normal);
            return new Pose(surface.position, Quaternion.LookRotation(top, normal));
        }

        public static bool TryMoveOnOriginalPlane(Pose original, Pose hit, out Vector3 position)
        {
            position = default;
            var normal = original.rotation * Vector3.up;
            float height = Vector3.Dot(hit.position - original.position, normal);
            if (Vector3.Angle(normal, hit.rotation * Vector3.up) >= 10f ||
                Mathf.Abs(height) >= 0.03f) return false;
            position = hit.position + normal * (StickerSurfaceOffset - height);
            return true;
        }
    }
}
