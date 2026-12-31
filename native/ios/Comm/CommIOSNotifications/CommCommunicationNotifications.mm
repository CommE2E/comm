#import "CommCommunicationNotifications.h"
#import "CommMMKV.h"
#import "CommSecureStore.h"
#import <Intents/INSendMessageIntentDonationMetadata.h>
#import <Intents/Intents.h>

static const std::string sharingKey = "shareContactsWithIOS";

@implementation CommCommunicationNotifications

+ (BOOL)sharingEnabled {
  // Only an explicit cache entry for the active account permits donations.
  // The extension cannot initialize a missing MMKV store during restore.
  try {
    auto enabledUserID = comm::CommMMKV::getString(sharingKey);
    if (!enabledUserID || enabledUserID->empty()) {
      return NO;
    }
    auto userID = comm::CommSecureStore::get(comm::CommSecureStore::userID);
    return userID.hasValue() && userID.value() == *enabledUserID;
  } catch (const std::exception &) {
    return NO;
  }
}

+ (BOOL)cacheSharingEnabled:(BOOL)enabled forUserID:(NSString *)userID {
  try {
    auto currentUserID =
        comm::CommSecureStore::get(comm::CommSecureStore::userID);
    if (!userID.length || !currentUserID.hasValue() ||
        currentUserID.value() != userID.UTF8String) {
      return NO;
    }
    if (!enabled) {
      comm::CommMMKV::removeKeys({sharingKey});
      return !comm::CommMMKV::getString(sharingKey).has_value();
    }
    return comm::CommMMKV::setString(sharingKey, userID.UTF8String);
  } catch (const std::exception &) {
    return NO;
  }
}

+ (INPerson *)personWithID:(NSString *)userID name:(NSString *)name {
  INPersonHandle *handle =
      [[INPersonHandle alloc] initWithValue:userID
                                       type:INPersonHandleTypeUnknown];
  return [[INPerson alloc] initWithPersonHandle:handle
                                 nameComponents:nil
                                    displayName:name
                                          image:nil
                              contactIdentifier:nil
                               customIdentifier:nil];
}

+ (void)donateIntent:(INSendMessageIntent *)intent
           direction:(INInteractionDirection)direction
          completion:(void (^)(BOOL success))completion {
  INInteraction *interaction = [[INInteraction alloc] initWithIntent:intent
                                                            response:nil];
  interaction.direction = direction;
  interaction.groupIdentifier = intent.conversationIdentifier;
  [interaction donateInteractionWithCompletion:^(NSError *error) {
    // An opt-out may have deleted earlier donations while this one was in
    // flight.
    if (!error && !self.sharingEnabled) {
      [INInteraction
          deleteInteractionsWithIdentifiers:@[ interaction.identifier ]
                                 completion:nil];
      completion(NO);
      return;
    }
    completion(!error);
  }];
}

+ (UNNotificationContent *)
    contentForIncomingMessage:(UNNotificationContent *)content
                communication:(NSDictionary *)communication {
  if (![communication isKindOfClass:NSDictionary.class] ||
      !self.sharingEnabled) {
    return content;
  }
  NSString *senderID = communication[@"senderID"];
  NSString *senderName = communication[@"senderName"];
  NSNumber *recipientCount = communication[@"recipientCount"];
  NSString *body = content.userInfo[@"body"];
  if (![senderID isKindOfClass:NSString.class] || !senderID.length ||
      ![senderName isKindOfClass:NSString.class] || !senderName.length ||
      ![recipientCount isKindOfClass:NSNumber.class] ||
      CFGetTypeID((__bridge CFTypeRef)recipientCount) == CFBooleanGetTypeID() ||
      recipientCount.integerValue < 1 ||
      ![recipientCount isEqualToNumber:@(recipientCount.integerValue)] ||
      ![body isKindOfClass:NSString.class] || !body.length ||
      !content.threadIdentifier.length || !content.body.length) {
    return content;
  }

  @try {
    // Sidebar titles can contain message text. Keep them out of SiriKit.
    INSendMessageIntent *intent = [[INSendMessageIntent alloc]
            initWithRecipients:nil
           outgoingMessageType:INOutgoingMessageTypeOutgoingMessageText
                       content:nil
            speakableGroupName:nil
        conversationIdentifier:content.threadIdentifier
                   serviceName:nil
                        sender:[self personWithID:senderID name:senderName]
                   attachments:nil];
    if (recipientCount.integerValue > 1) {
      INSendMessageIntentDonationMetadata *metadata =
          [INSendMessageIntentDonationMetadata new];
      metadata.recipientCount = recipientCount.unsignedIntegerValue;
      intent.donationMetadata = metadata;
    }
    // Donation must precede the update, but must not consume the NSE's
    // deadline.
    dispatch_semaphore_t done = dispatch_semaphore_create(0);
    __block BOOL donated = NO;
    [self donateIntent:intent
             direction:INInteractionDirectionIncoming
            completion:^(BOOL success) {
              donated = success;
              dispatch_semaphore_signal(done);
            }];
    if (dispatch_semaphore_wait(
            done, dispatch_time(DISPATCH_TIME_NOW, NSEC_PER_SEC)) ||
        !donated || !self.sharingEnabled) {
      return content;
    }

    // Only replace the merged text on the copy, preserving the fallback.
    UNMutableNotificationContent *copy = [content mutableCopy];
    copy.title = senderName;
    NSString *title = content.userInfo[@"title"];
    if (recipientCount.integerValue > 1 &&
        [title isKindOfClass:NSString.class] && title.length) {
      copy.subtitle = title;
    }
    copy.body = body;
    return [copy contentByUpdatingWithProvider:intent error:nil] ?: content;
  } @catch (NSException *exception) {
    return content;
  }
}

@end
