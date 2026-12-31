#import "../Comm/CommIOSNotifications/CommCommunicationNotifications.h"
#import <Intents/INSendMessageIntentDonationMetadata.h>
#import <Intents/Intents.h>
#import <XCTest/XCTest.h>

// Exercise the system content update without donating test contacts to Siri.
@interface TestCommunicationNotifications : CommCommunicationNotifications
@end

static BOOL sharingEnabled;
static BOOL donationSucceeds;
static BOOL donationTimesOut;
static INSendMessageIntent *donatedIntent;
static INInteractionDirection donatedDirection;

@implementation TestCommunicationNotifications
+ (BOOL)sharingEnabled {
  return sharingEnabled;
}

+ (void)donateIntent:(INSendMessageIntent *)intent
           direction:(INInteractionDirection)direction
          completion:(void (^)(BOOL))completion {
  donatedIntent = intent;
  donatedDirection = direction;
  if (completion && !donationTimesOut) {
    completion(donationSucceeds);
  }
}
@end

@interface CommunicationNotificationsTests : XCTestCase
@end

@implementation CommunicationNotificationsTests {
  UNMutableNotificationContent *content;
  NSMutableDictionary *communication;
}

- (void)setUp {
  [super setUp];
  sharingEnabled = YES;
  donationSucceeds = YES;
  donationTimesOut = NO;
  donatedIntent = nil;
  communication = [@{
    @"senderID" : @"user1",
    @"senderName" : @"Alice",
    @"recipientCount" : @1,
  } mutableCopy];
  content = [UNMutableNotificationContent new];
  content.body = @"Alice: hello";
  content.userInfo = @{@"body" : @"hello", @"title" : @"Chat", @"id" : @"1"};
  content.threadIdentifier = @"thread1";
  content.sound = UNNotificationSound.defaultSound;
  content.badge = @3;
}

- (UNNotificationContent *)updatedContent {
  return
      [TestCommunicationNotifications contentForIncomingMessage:content
                                                  communication:communication];
}

- (void)testDirectMessage {
  UNNotificationContent *updated = self.updatedContent;
  XCTAssertEqual(donatedDirection, INInteractionDirectionIncoming);
  XCTAssertEqualObjects(donatedIntent.sender.personHandle.value, @"user1");
  XCTAssertEqualObjects(donatedIntent.sender.displayName, @"Alice");
  XCTAssertEqualObjects(donatedIntent.conversationIdentifier, @"thread1");
  XCTAssertNil(donatedIntent.speakableGroupName);
  XCTAssertNil(donatedIntent.content);
  XCTAssertEqualObjects(updated.title, @"Alice");
  XCTAssertEqualObjects(updated.body, @"hello");
  XCTAssertEqualObjects(updated.userInfo, content.userInfo);
  XCTAssertEqualObjects(updated.threadIdentifier, content.threadIdentifier);
  XCTAssertEqualObjects(updated.badge, content.badge);
  XCTAssertNotNil(updated.sound);
  XCTAssertEqualObjects(content.body, @"Alice: hello");
}

- (void)testGroupMessage {
  communication[@"recipientCount"] = @3;
  UNNotificationContent *updated = self.updatedContent;
  XCTAssertEqualObjects(updated.body, @"hello");
  XCTAssertEqualObjects(updated.subtitle, @"Chat");
  XCTAssertNil(donatedIntent.speakableGroupName);
  XCTAssertNil(donatedIntent.content);
  if (@available(iOS 15, *)) {
    INSendMessageIntentDonationMetadata *metadata =
        (INSendMessageIntentDonationMetadata *)donatedIntent.donationMetadata;
    XCTAssertEqual(metadata.recipientCount, 3u);
  }
}

- (void)testOptOutAndMalformedData {
  sharingEnabled = NO;
  XCTAssertEqual(self.updatedContent, content);
  sharingEnabled = YES;
  communication[@"recipientCount"] = @YES;
  XCTAssertEqual(self.updatedContent, content);
  communication[@"recipientCount"] = @1;
  communication[@"senderName"] = NSNull.null;
  XCTAssertEqual(self.updatedContent, content);
  communication = nil;
  XCTAssertEqual(self.updatedContent, content);
  XCTAssertNil(donatedIntent);
}

- (void)testDonationFailureKeepsMergedAlert {
  donationSucceeds = NO;
  XCTAssertEqual(self.updatedContent, content);
  XCTAssertEqualObjects(content.body, @"Alice: hello");
}

- (void)testDonationTimeoutKeepsMergedAlert {
  donationTimesOut = YES;
  XCTAssertEqual(self.updatedContent, content);
}

- (void)testOutgoingDirectMessage {
  [TestCommunicationNotifications donateOutgoingMessageInThread:@"thread1"
                                                 recipientCount:1
                                                    recipientID:@"user1"
                                                  recipientName:@"Alice"];
  XCTAssertEqual(donatedDirection, INInteractionDirectionOutgoing);
  XCTAssertEqualObjects(donatedIntent.conversationIdentifier, @"thread1");
  XCTAssertNil(donatedIntent.sender);
  XCTAssertNil(donatedIntent.content);
  XCTAssertEqual(donatedIntent.recipients.count, 1u);
  INPerson *recipient = donatedIntent.recipients.firstObject;
  XCTAssertEqualObjects(recipient.personHandle.value, @"user1");
  XCTAssertEqualObjects(recipient.displayName, @"Alice");
}

- (void)testOutgoingGroupOmitsRoster {
  [TestCommunicationNotifications donateOutgoingMessageInThread:@"thread2"
                                                 recipientCount:3
                                                    recipientID:nil
                                                  recipientName:nil];
  XCTAssertEqual(donatedDirection, INInteractionDirectionOutgoing);
  XCTAssertEqualObjects(donatedIntent.conversationIdentifier, @"thread2");
  XCTAssertNil(donatedIntent.content);
  XCTAssertNil(donatedIntent.speakableGroupName);
  XCTAssertEqual(donatedIntent.recipients.count, 0u);
  if (@available(iOS 15, *)) {
    INSendMessageIntentDonationMetadata *metadata =
        (INSendMessageIntentDonationMetadata *)donatedIntent.donationMetadata;
    XCTAssertEqual(metadata.recipientCount, 3u);
  }
}

- (void)testOutgoingOptOutAndMissingRecipient {
  [TestCommunicationNotifications donateOutgoingMessageInThread:@"thread1"
                                                 recipientCount:1
                                                    recipientID:nil
                                                  recipientName:nil];
  XCTAssertNil(donatedIntent);
  sharingEnabled = NO;
  [TestCommunicationNotifications donateOutgoingMessageInThread:@"thread1"
                                                 recipientCount:1
                                                    recipientID:@"user1"
                                                  recipientName:@"Alice"];
  XCTAssertNil(donatedIntent);
}
@end
