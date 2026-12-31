#import <Foundation/Foundation.h>

@interface CommCommunicationNotifications : NSObject

+ (BOOL)sharingEnabled;
+ (void)setSharingEnabled:(BOOL)enabled
               completion:(void (^)(NSError *error))completion;

@end
