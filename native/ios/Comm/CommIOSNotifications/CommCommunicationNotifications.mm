#import "CommCommunicationNotifications.h"
#import <Intents/Intents.h>

static NSString *const sharingKey = @"shareContactsWithIOS";

@implementation CommCommunicationNotifications

+ (NSUserDefaults *)sharedDefaults {
  return [[NSUserDefaults alloc] initWithSuiteName:@"group.app.comm"];
}

+ (BOOL)sharingEnabled {
  NSUserDefaults *defaults = self.sharedDefaults;
  return defaults &&
      (![defaults objectForKey:sharingKey] || [defaults boolForKey:sharingKey]);
}

+ (void)setSharingEnabled:(BOOL)enabled
               completion:(void (^)(NSError *error))completion {
  // Stop new donations even if iOS fails to remove previous interactions.
  [self.sharedDefaults setBool:enabled forKey:sharingKey];
  if (enabled) {
    completion(nil);
    return;
  }
  [INInteraction deleteAllInteractionsWithCompletion:completion];
}

@end
