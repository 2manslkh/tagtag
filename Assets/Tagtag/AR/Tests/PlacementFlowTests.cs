using NUnit.Framework;
using UnityEngine;

namespace Tagtag.AR.Tests
{
    public sealed class PlacementFlowTests
    {
        [Test]
        public void CameraActionsRequireAnUnblockedPointInsideTheCameraHitArea()
        {
            var flow = new PlacementFlow();
            flow.SetInteraction(new Rect(20f, 120f, 300f, 480f), false);
            Assert.IsTrue(flow.Allows(new Vector2(170f, 360f)));
            Assert.IsFalse(flow.Allows(new Vector2(170f, 100f)));
            Assert.IsFalse(flow.Allows(new Vector2(330f, 360f)));
            flow.SetInteraction(new Rect(20f, 120f, 300f, 480f), true);
            Assert.IsFalse(flow.Allows(new Vector2(170f, 360f)));
        }

        [Test]
        public void UnchangedCameraBoundsDoNotRestartPlaneScanCadence()
        {
            var flow = new PlacementFlow();
            var area = new Rect(20f, 120f, 300f, 480f);
            Assert.IsTrue(flow.SetInteraction(area, false));
            Assert.IsFalse(flow.SetInteraction(area, false));
            Assert.IsTrue(flow.SetInteraction(area, true));
            Assert.IsTrue(flow.SetInteraction(new Rect(20f, 121f, 300f, 480f), true));
        }

        [TestCase(2f, 0f, true)]
        [TestCase(1f, .96f, true)]
        [TestCase(1f, .92f, false)]
        [TestCase(2f, 1.93f, true)]
        [TestCase(2f, 1.91f, false)]
        [TestCase(4f, 3.89f, false)]
        public void PlacementAndCaptureAllowSmallFloorErrorsButRejectForegroundObjects(
            float stickerDepth, float measuredDepth, bool visible)
        {
            Assert.AreEqual(visible, PlacementFlow.SurfaceVisible(stickerDepth, measuredDepth));
        }

        [Test]
        public void SurfaceOutlinesAppearOnlyWhileFindingAPlacement()
        {
            Assert.IsTrue(PlacementFlow.ShouldOutline(true, true, false, false, false));
            Assert.IsFalse(PlacementFlow.ShouldOutline(false, true, false, false, false));
            Assert.IsFalse(PlacementFlow.ShouldOutline(true, false, false, false, false));
            Assert.IsFalse(PlacementFlow.ShouldOutline(true, true, true, false, false));
            Assert.IsFalse(PlacementFlow.ShouldOutline(true, true, false, true, false));
            Assert.IsFalse(PlacementFlow.ShouldOutline(true, true, false, false, true));
        }

        [Test]
        public void ScanStageUsesTrackingSurfaceAnchorAndMapWithoutSheetVisibility()
        {
            Assert.That(PlacementFlow.ScanState(false, true, false, false, false), Is.EqualTo(PlacementScanState.FindingSurface));
            Assert.That(PlacementFlow.ScanState(true, false, false, false, false), Is.EqualTo(PlacementScanState.FindingSurface));
            Assert.That(PlacementFlow.ScanState(true, true, false, false, false), Is.EqualTo(PlacementScanState.SurfaceReady));
            Assert.That(PlacementFlow.ScanState(true, true, true, true, false), Is.EqualTo(PlacementScanState.Placed));
            Assert.That(PlacementFlow.ScanState(true, true, true, true, true), Is.EqualTo(PlacementScanState.Ready));
            Assert.That(PlacementFlow.ScanState(false, true, true, true, true), Is.EqualTo(PlacementScanState.FindingSurface));
            Assert.That(PlacementFlow.ScanState(true, true, true, false, true), Is.EqualTo(PlacementScanState.FindingSurface));
        }

        [TestCase(false)]
        [TestCase(true)]
        public void StickerStartsUprightAndFlushRegardlessOfThePlanesLocalAxes(bool wall)
        {
            var normal = wall ? Vector3.back : Vector3.up;
            var top = wall ? Vector3.up : Vector3.forward;
            var plane = new Pose(new Vector3(.2f, .4f, 1f),
                Quaternion.LookRotation(-top, normal));
            var camera = wall ? Quaternion.identity : Quaternion.Euler(60f, 0f, 0f);
            var anchor = PlacementFlow.StickerPose(plane, camera);
            var artwork = anchor.rotation * Quaternion.Euler(90f, 0f, 0f);
            Assert.AreEqual(plane.position, anchor.position);
            Assert.That(Vector3.Dot(artwork * Vector3.up, top), Is.GreaterThan(.999f));
            Assert.That(Vector3.Dot(artwork * Vector3.back, normal), Is.GreaterThan(.999f));
        }

        [TestCase(.005f)]
        [TestCase(-.025f)]
        public void DragMovesAlongTheOriginalPlaneOnly(float sampledHeight)
        {
            var original = new Pose(Vector3.zero, Quaternion.identity);
            var samePlane = new Pose(new Vector3(.12f, sampledHeight, .2f), Quaternion.identity);
            Assert.IsTrue(PlacementFlow.TryMoveOnOriginalPlane(original, samePlane, out var position));
            Assert.That(position.x, Is.EqualTo(.12f).Within(.0001f));
            Assert.That(position.y, Is.EqualTo(.002f).Within(.0001f));
            Assert.IsFalse(PlacementFlow.TryMoveOnOriginalPlane(original,
                new Pose(new Vector3(.12f, .04f, .2f), Quaternion.identity), out _));
            Assert.IsFalse(PlacementFlow.TryMoveOnOriginalPlane(original,
                new Pose(samePlane.position, Quaternion.Euler(11f, 0f, 0f)), out _));
        }
    }
}
