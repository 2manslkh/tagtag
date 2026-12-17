using UnityEngine.Rendering;
using UnityEngine.XR.ARFoundation;

namespace Tagtag.AR
{
    public sealed class PlacementCameraBackground : ARCameraBackground
    {
        private CommandBuffer backgroundCommands;

        protected override void ConfigureLegacyCommandBuffer(CommandBuffer commands)
        {
            base.ConfigureLegacyCommandBuffer(commands);
            backgroundCommands = commands;
        }

        private void OnPreRender()
        {
            // The built-in background pass restores view/projection by value. Record
            // them after the tracked pose driver and camera intrinsics have updated.
            if (backgroundRenderingEnabled && backgroundCommands != null)
                base.ConfigureLegacyCommandBuffer(backgroundCommands);
        }
    }
}
