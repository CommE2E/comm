#import <Foundation/Foundation.h>

@interface CommCommunicationNotifications : NSObject

+ (BOOL)sharingEnabled;
+ (BOOL)cacheSharingEnabled:(BOOL)enabled forUserID:(NSString *)userID;

@end
