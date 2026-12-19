// A small floor-height error becomes a larger depth error at an oblique angle.
// Match the tap tolerance (5 cm or 5% of measured depth), capped at 8 cm.
// Only change depth. The overlay stays at the anchored pixel coordinates.
float4 ProjectSurface(float4 vertex)
{
    float3 viewPosition = UnityObjectToViewPos(vertex);
    float4 clip = UnityViewToClipPos(viewPosition);
    if (-viewPosition.z > _ProjectionParams.y)
    {
        float eyeDepth = -viewPosition.z;
        float closestSurface = max(eyeDepth - 0.08, min(eyeDepth - 0.05, eyeDepth / 1.05));
        viewPosition.z = -max(closestSurface, _ProjectionParams.y);
        float4 depthPosition = UnityViewToClipPos(viewPosition);
        clip.z = depthPosition.z / depthPosition.w * clip.w;
    }
    return clip;
}
