#import <Foundation/Foundation.h>
#import <UserNotifications/UserNotifications.h>

@interface CommCommunicationNotifications : NSObject

+ (BOOL)sharingEnabled;
+ (BOOL)cacheSharingEnabled:(BOOL)enabled forUserID:(NSString *)userID;
+ (UNNotificationContent *)
    contentForIncomingMessage:(UNNotificationContent *)content
                communication:(NSDictionary *)communication;
+ (void)donateOutgoingMessageInThread:(NSString *)threadID
                       recipientCount:(NSInteger)recipientCount
                          recipientID:(NSString *)recipientID
                        recipientName:(NSString *)recipientName;

@end
