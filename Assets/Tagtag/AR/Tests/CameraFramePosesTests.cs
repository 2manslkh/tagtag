using NUnit.Framework;
using UnityEngine;

namespace Tagtag.AR.Tests
{
    public sealed class CameraFramePosesTests
    {
        [Test]
        public void RepeatedVideoFrameKeepsItsFirstPoseWhileNewerPosesArrive()
        {
            var poses = new CameraFramePoses();
            var first = Pose.identity;
            var next = new Pose(Vector3.forward * .03f, Quaternion.Euler(5f, 0f, 0f));
            var latest = new Pose(Vector3.forward * .06f, Quaternion.Euler(10f, 0f, 0f));
            poses.ForImage(1000000000, 1016666667, first);
            Assert.AreEqual(first, poses.ForImage(1000000000, 1033333334, next));
            Assert.AreEqual(next, poses.ForImage(1033333334, 1050000001, latest));
            Assert.AreEqual(latest, poses.ForImage(1050000001, 1050000001, latest));
        }

        [Test]
        public void InterruptedTrackingNeverBlendsAcrossSessionsOrLongPauses()
        {
            var poses = new CameraFramePoses();
            var old = Pose.identity;
            var resumed = new Pose(Vector3.right, Quaternion.Euler(30f, 0f, 0f));
            poses.ForImage(1000000000, 1000000000, old);
            Assert.AreEqual(resumed, poses.ForImage(1983333333, 2000000000, resumed));
            poses.Clear();
            Assert.AreEqual(old, poses.ForImage(2000000000, 2016666667, old));
            Assert.AreEqual(resumed, poses.ForImage(null, 2033333333, resumed));
            Assert.AreEqual(old, poses.ForImage(1000000000, 1000000000, old));
        }

        [Test]
        public void MissingPoseBetweenTwoSamplesFollowsTheImageWithoutExtraSmoothing()
        {
            var poses = new CameraFramePoses();
            var before = new Pose(Vector3.zero, Quaternion.Euler(45f, 0f, 0f));
            var after = new Pose(Vector3.right * .02f, Quaternion.Euler(41f, 0f, 0f));
            poses.ForImage(1000000000, 1000000000, before);
            var middle = poses.ForImage(1016666667, 1033333334, after);
            Assert.That(middle.position.x, Is.EqualTo(.01f).Within(.00001f));
            Assert.That(Quaternion.Angle(middle.rotation, Quaternion.Euler(43f, 0f, 0f)), Is.LessThan(.05f));
            Assert.AreEqual(after, poses.ForImage(1033333334, 1033333334, after));
        }

        [Test]
        public void FloorStickerStaysOnTheSeamWhenThePhoneTiltsAheadOfTheVideo()
        {
            var poses = new CameraFramePoses();
            var cameraObject = new GameObject("Portrait camera");
            var target = new RenderTexture(1080, 1920, 16);
            try
            {
                var camera = cameraObject.AddComponent<Camera>();
                camera.enabled = false;
                camera.targetTexture = target;
                camera.fieldOfView = 60f;
                var seam = new Vector3(0f, 0f, 1.5f);
                var eye = new Vector3(0f, 1.5f, 0f);
                const long start = 123456000000000L;
                const long frame = 16666667L;
                var first = new Pose(eye, Quaternion.Euler(45f, 0f, 0f));
                poses.ForImage(start, start, first);
                for (var i = 0; i < 15; i++)
                {
                    var imageTime = start + i * frame;
                    var newer = new Pose(eye, Quaternion.Euler(44f - i, 0f, 0f));
                    var view = poses.ForImage(imageTime, imageTime + frame, newer);
                    camera.transform.SetPositionAndRotation(view.position, view.rotation);
                    // Fixed seam begins at screen center and drops one degree per image.
                    var expectedY = 960f * (1f - Mathf.Tan(i * Mathf.Deg2Rad) / Mathf.Tan(30f * Mathf.Deg2Rad));
                    Assert.That(camera.WorldToScreenPoint(seam).y, Is.EqualTo(expectedY).Within(.1f),
                        $"Sticker left the floor seam on video frame {i}");
                }
            }
            finally
            {
                Object.DestroyImmediate(cameraObject);
                Object.DestroyImmediate(target);
            }
        }
    }
}
