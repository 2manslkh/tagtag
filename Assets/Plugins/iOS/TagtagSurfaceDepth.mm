#import <ARKit/ARKit.h>
#import <cmath>

// Layout of UnityXRNativeSession_1 in the pinned ARKit provider.
struct TagtagNativeSession { int version; void *sessionPtr; };

static ARFrame *CurrentFrame(const TagtagNativeSession *native)
{
    if (!native || native->version != 1 || !native->sessionPtr) return nil;
    ARSession *session = (__bridge ARSession *)native->sessionPtr;
    return session.currentFrame;
}

struct TagtagVector3 { float x, y, z; };

extern "C" int TagtagPortraitCameraPose(const TagtagNativeSession *native, TagtagVector3 *position,
                                        TagtagVector3 *forward, TagtagVector3 *up, int64_t *timestampNs)
{
    ARFrame *frame = CurrentFrame(native);
    if (!frame) return 0;
    *timestampNs = std::llround(frame.timestamp * 1e9);
    simd_float4x4 pose = simd_inverse([frame.camera viewMatrixForOrientation:UIInterfaceOrientationPortrait]);
    // ARKit world space is right-handed. Its camera looks down local -Z.
    const auto p = pose.columns[3], back = pose.columns[2], top = pose.columns[1];
    *position = {p.x, p.y, -p.z};
    *forward = {-back.x, -back.y, back.z};
    *up = {top.x, top.y, -top.z};
    return 1;
}

// Compare Unity's projection of the sticker with ARKit's projection onto the
// live portrait video. Return only the pixel distance, never an image or pose.
extern "C" float TagtagProjectionError(const TagtagNativeSession *native, float x, float y,
                                       float z, float screenX, float screenY, int width, int height,
                                       int64_t imageTimeNs)
{
    ARFrame *frame = CurrentFrame(native);
    if (!frame || width <= 0 || height <= 0) return -1;
    // A newer camera sample measures motion, not projection error.
    if (imageTimeNs <= 0 || std::abs(frame.timestamp * 1e9 - imageTimeNs) > 1000.0) return -1;
    simd_float3 point = {x, y, -z};
    CGPoint uv = [frame.camera projectPoint:point orientation:UIInterfaceOrientationPortrait
                               viewportSize:CGSizeMake(width, height)];
    return std::hypot(uv.x - screenX, uv.y - (height - screenY));
}

extern "C" float TagtagSurfaceDepth(const TagtagNativeSession *native, float x, float y,
                                    int width, int height)
{
    if (width <= 0 || height <= 0) return 0;
    ARFrame *frame = CurrentFrame(native);
    // Match AROcclusionManager's default temporal smoothing when supported.
    ARDepthData *depth = frame.smoothedSceneDepth ?: frame.sceneDepth;
    CVPixelBufferRef map = depth.depthMap;
    if (!map || CVPixelBufferGetPixelFormatType(map) != kCVPixelFormatType_DepthFloat32)
        return 0;
    // The app locks its camera interface to portrait.
    CGAffineTransform display = [frame displayTransformForOrientation:UIInterfaceOrientationPortrait
                                                         viewportSize:CGSizeMake(width, height)];
    CGPoint uv = CGPointApplyAffineTransform(CGPointMake(x, y), CGAffineTransformInvert(display));
    if (!(uv.x >= 0 && uv.x < 1 && uv.y >= 0 && uv.y < 1)) return 0;
    if (CVPixelBufferLockBaseAddress(map, kCVPixelBufferLock_ReadOnly) != kCVReturnSuccess) return 0;
    size_t col = size_t(uv.x * CVPixelBufferGetWidth(map));
    size_t row = size_t(uv.y * CVPixelBufferGetHeight(map));
    auto bytes = static_cast<const unsigned char *>(CVPixelBufferGetBaseAddress(map));
    float meters = bytes ? reinterpret_cast<const float *>(bytes + row * CVPixelBufferGetBytesPerRow(map))[col] : 0;
    CVPixelBufferUnlockBaseAddress(map, kCVPixelBufferLock_ReadOnly);
    return std::isfinite(meters) ? meters : 0;
}
