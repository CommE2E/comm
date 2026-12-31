#import "CommCommunicationNotifications.h"
#import "CommMMKV.h"
#import "CommSecureStore.h"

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

@end
