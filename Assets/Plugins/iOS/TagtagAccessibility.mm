#import <UIKit/UIKit.h>

extern "C" float TagtagPreferredTextScale()
{
    return [UIFont preferredFontForTextStyle:UIFontTextStyleBody].pointSize / 17.0f;
}

extern "C" int TagtagReduceMotion()
{
    return UIAccessibilityIsReduceMotionEnabled() ? 1 : 0;
}
