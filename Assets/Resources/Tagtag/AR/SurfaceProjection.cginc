// AR depth can put the supporting surface just in front of its own overlay.
// Move only the depth test 2 cm toward the camera, keeping screen coordinates fixed.
float4 ProjectSurface(float4 vertex)
{
    float3 viewPosition = UnityObjectToViewPos(vertex);
    float4 clip = UnityViewToClipPos(viewPosition);
    if (-viewPosition.z > _ProjectionParams.y)
    {
        viewPosition.z = min(viewPosition.z + 0.02, -_ProjectionParams.y);
        float4 depthPosition = UnityViewToClipPos(viewPosition);
        clip.z = depthPosition.z / depthPosition.w * clip.w;
    }
    return clip;
}
