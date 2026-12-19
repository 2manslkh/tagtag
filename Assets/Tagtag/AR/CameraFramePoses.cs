using UnityEngine;

namespace Tagtag.AR
{
    public sealed class CameraFramePoses
    {
        // The video texture can trail ARSession.currentFrame during motion.
        // Keep only pose data, never an ARFrame or a camera image.
        private const long MaxGapNs = 75_000_000; // Just over two camera frames at 30 Hz.
        private readonly (long time, Pose pose)[] samples = new (long, Pose)[6];
        private int count;
        private Pose lastView;

        public long ImageTimeNs { get; private set; }

        public void Clear()
        {
            count = 0;
            ImageTimeNs = 0;
        }

        public Pose ForImage(long? imageTimeNs, long sampleTimeNs, Pose sample)
        {
            if (count > 0)
            {
                long gap = sampleTimeNs - samples[count - 1].time;
                if (gap < 0 || gap > MaxGapNs) Clear();
                else if (gap == 0) count--;
            }
            if (count == samples.Length)
            {
                System.Array.Copy(samples, 1, samples, 0, samples.Length - 1);
                count--;
            }
            samples[count++] = (sampleTimeNs, sample);
            long time = imageTimeNs.GetValueOrDefault();
            if (time > 0 && time == ImageTimeNs) return lastView;
            ImageTimeNs = time;
            lastView = Resolve(time);
            return lastView;
        }

        private Pose Resolve(long time)
        {
            var latest = samples[count - 1];
            if (time <= 0 || time >= latest.time || latest.time - time > MaxGapNs) return latest.pose;

            for (int i = count - 2; i >= 0; i--)
            {
                var before = samples[i];
                if (before.time > time) continue;
                if (before.time == time) return before.pose;
                var after = samples[i + 1];
                float t = (float)(time - before.time) / (after.time - before.time);
                return new Pose(Vector3.Lerp(before.pose.position, after.pose.position, t),
                    Quaternion.Slerp(before.pose.rotation, after.pose.rotation, t));
            }
            return latest.pose;
        }
    }
}
