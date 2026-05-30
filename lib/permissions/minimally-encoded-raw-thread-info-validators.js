// @flow

import t, { type TInterface, type TStructProps, type TUnion } from 'tcomb';

import {
  tHexEncodedPermissionsBitmask,
  tHexEncodedRolePermission,
} from './minimally-encoded-thread-permissions.js';
import { specialRoleValidator } from './special-roles.js';
import type {
  FarcasterRawThreadInfo,
  MemberInfoWithPermissions,
  ThreadCurrentUserInfo,
  ThinRawThreadInfo,
  ThickRawThreadInfo,
  RoleInfo,
  MinimallyEncodedThickMemberInfo,
  MemberInfoSansPermissions,
} from '../types/minimally-encoded-thread-permissions-types.js';
import { threadSubscriptionValidator } from '../types/subscription-types.js';
import {
  type LegacyThinRawThreadInfo,
  legacyMemberInfoValidator,
  legacyThinRawThreadInfoValidator,
  legacyThreadCurrentUserInfoValidator,
  legacyThickRawThreadInfoValidator,
  legacyFarcasterRawThreadInfoValidator,
} from '../types/thread-types.js';
import { tBool, tID, tShape, tUserID } from '../utils/validation-utils.js';

const threadCurrentUserInfoValidator: TInterface<ThreadCurrentUserInfo> =
  tShape<ThreadCurrentUserInfo>({
    ...legacyThreadCurrentUserInfoValidator.meta.props,
    minimallyEncoded: tBool(true),
    permissions: tHexEncodedPermissionsBitmask,
  });

type RoleInfoValidatorBase = $ReadOnly<{
  +id: string,
  +name: string,
  +minimallyEncoded: true,
  +permissions: $ReadOnlyArray<string>,
}>;

const roleInfoValidatorBase: TStructProps<RoleInfoValidatorBase> = {
  id: tID,
  name: t.String,
  minimallyEncoded: tBool(true),
  permissions: t.list(tHexEncodedRolePermission),
};

const roleInfoValidator: TInterface<RoleInfo> = tShape<RoleInfo>({
  ...roleInfoValidatorBase,
  specialRole: t.maybe(specialRoleValidator),
});

type RoleInfoPossiblyWithIsDefaultField = $ReadOnly<{
  ...RoleInfo,
  +isDefault?: boolean,
}>;
// This validator is to be used in `convertClientDBThreadInfoToRawThreadInfo`
// which validates the persisted JSON blob BEFORE any migrations are run.
// `roleInfoValidator` will fail for persisted `RoleInfo`s that include
// the `isDefault` field. Figured it made sense to create a separate validator
// instead of adding complexity to `roleInfoValidator` which should maintain
// 1:1 correspondance with the `RoleInfo` type.
const persistedRoleInfoValidator: TInterface<RoleInfoPossiblyWithIsDefaultField> =
  tShape<RoleInfoPossiblyWithIsDefaultField>({
    id: tID,
    name: t.String,
    minimallyEncoded: tBool(true),
    permissions: t.list(tHexEncodedRolePermission),
    specialRole: t.maybe(specialRoleValidator),
    isDefault: t.maybe(t.Boolean),
  });

const memberInfoWithPermissionsValidator: TInterface<MemberInfoWithPermissions> =
  tShape<MemberInfoWithPermissions>({
    ...legacyMemberInfoValidator.meta.props,
    minimallyEncoded: tBool(true),
    permissions: tHexEncodedPermissionsBitmask,
  });

const memberInfoSansPermissionsValidator: TInterface<MemberInfoSansPermissions> =
  tShape<MemberInfoSansPermissions>({
    id: tUserID,
    role: t.maybe(tID),
    isSender: t.Boolean,
    minimallyEncoded: tBool(true),
  });

const minimallyEncodedThickMemberInfoValidator: TInterface<MinimallyEncodedThickMemberInfo> =
  tShape<MinimallyEncodedThickMemberInfo>({
    minimallyEncoded: tBool(true),
    id: tUserID,
    role: t.maybe(tID),
    permissions: tHexEncodedPermissionsBitmask,
    isSender: t.Boolean,
    subscription: threadSubscriptionValidator,
  });

const thinRawThreadInfoValidator: TInterface<ThinRawThreadInfo> =
  tShape<ThinRawThreadInfo>({
    ...legacyThinRawThreadInfoValidator.meta.props,
    minimallyEncoded: tBool(true),
    members: t.union([
      t.list(memberInfoWithPermissionsValidator),
      t.list(memberInfoSansPermissionsValidator),
    ]),
    roles: t.dict(tID, roleInfoValidator),
    currentUser: threadCurrentUserInfoValidator,
  });

const thickRawThreadInfoValidator: TInterface<ThickRawThreadInfo> =
  tShape<ThickRawThreadInfo>({
    ...legacyThickRawThreadInfoValidator.meta.props,
    minimallyEncoded: tBool(true),
    members: t.list(minimallyEncodedThickMemberInfoValidator),
    roles: t.dict(tID, roleInfoValidator),
    currentUser: threadCurrentUserInfoValidator,
  });

const farcasterRawThreadInfoValidator: TInterface<FarcasterRawThreadInfo> =
  tShape<FarcasterRawThreadInfo>({
    ...legacyFarcasterRawThreadInfoValidator.meta.props,
    minimallyEncoded: tBool(true),
    members: t.list(memberInfoSansPermissionsValidator),
    roles: t.dict(tID, roleInfoValidator),
    currentUser: threadCurrentUserInfoValidator,
  });

const mixedThinRawThreadInfoValidator: TUnion<
  LegacyThinRawThreadInfo | ThinRawThreadInfo,
> = t.union([legacyThinRawThreadInfoValidator, thinRawThreadInfoValidator]);

const rawThreadInfoValidator: TUnion<
  ThinRawThreadInfo | ThickRawThreadInfo | FarcasterRawThreadInfo,
> = t.union([
  thinRawThreadInfoValidator,
  thickRawThreadInfoValidator,
  farcasterRawThreadInfoValidator,
]);

export {
  memberInfoWithPermissionsValidator,
  memberInfoSansPermissionsValidator,
  minimallyEncodedThickMemberInfoValidator,
  roleInfoValidator,
  persistedRoleInfoValidator,
  threadCurrentUserInfoValidator,
  thinRawThreadInfoValidator,
  mixedThinRawThreadInfoValidator,
  rawThreadInfoValidator,
};
