#import <React/RCTBridgeModule.h>

@interface RCT_EXTERN_MODULE(RNMapboxPMTiles, NSObject)

RCT_EXTERN_METHOD(install:(NSString *)directory)

RCT_EXTERN_METHOD(getInfo:(NSString *)name
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)

@end
