#import <Foundation/Foundation.h>
#import <UserNotifications/UserNotifications.h>

@interface CommCommunicationNotifications : NSObject

+ (BOOL)sharingEnabled;
+ (void)setSharingEnabled:(BOOL)enabled
               completion:(void (^)(NSError *error))completion;
+ (UNNotificationContent *)
    contentForIncomingMessage:(UNNotificationContent *)content
                communication:(NSDictionary *)communication;
+ (void)donateOutgoingMessageInThread:(NSString *)threadID
                       recipientCount:(NSInteger)recipientCount
                          recipientID:(NSString *)recipientID
                        recipientName:(NSString *)recipientName;

@end
