// @flow

import { authoritativeKeyserverID } from './authoritative-keyserver.js';
import { resetUserSpecificState } from './reducers-utils.js';
import { defaultAlertInfos } from '../types/alert-types.js';
import type { CalendarQuery } from '../types/entry-types.js';
import { defaultCalendarFilters } from '../types/filter-types.js';
import { defaultKeyserverInfo } from '../types/keyserver-types.js';
import type { BaseAppState } from '../types/redux-types.js';
import { defaultGlobalThemeInfo } from '../types/theme-types.js';

jest.mock('./config.js');

type TestNavInfo = {
  +activeChatThreadID: ?string,
  +startDate: string,
  +endDate: string,
  +tab: 'chat' | 'calendar',
};

type TestState = {
  ...BaseAppState<TestNavInfo>,
  +windowActive: boolean,
  +pushApiPublicKey: ?string,
  +actualizedCalendarQuery: CalendarQuery,
  +communityPickerStore: {
    +chat: ?string,
    +calendar: ?string,
  },
  ...
};

describe('resetUserSpecificState', () => {
  let defaultState: TestState;
  let state: TestState;
  beforeAll(() => {
    defaultState = {
      navInfo: {
        activeChatThreadID: null,
        startDate: '',
        endDate: '',
        tab: 'chat',
      },
      currentUserInfo: null,
      draftStore: { drafts: {} },
      entryStore: {
        entryInfos: {},
        daysToEntries: {},
        lastUserInteractionCalendar: 0,
      },
      threadStore: {
        threadInfos: {},
      },
      userStore: {
        userInfos: {},
      },
      messageStore: {
        messages: {},
        threads: {},
        local: {},
        currentAsOf: { [authoritativeKeyserverID()]: 0 },
      },
      windowActive: true,
      pushApiPublicKey: null,

      loadingStatuses: {},
      calendarFilters: defaultCalendarFilters,
      dataLoaded: false,
      alertStore: {
        alertInfos: defaultAlertInfos,
      },
      watchedThreadIDs: [],
      lifecycleState: 'active',
      reportStore: {
        enabledReports: {
          crashReports: false,
          inconsistencyReports: false,
          mediaReports: false,
        },
        queuedReports: [],
      },
      _persist: null,
      userPolicies: {},
      commServicesAccessToken: null,
      inviteLinksStore: {
        links: {},
      },
      actualizedCalendarQuery: {
        startDate: '',
        endDate: '',
        filters: defaultCalendarFilters,
      },
      communityPickerStore: { chat: null, calendar: null },
      keyserverStore: {
        keyserverInfos: {
          [authoritativeKeyserverID()]: defaultKeyserverInfo('url'),
        },
      },
      threadActivityStore: {},
      initialStateLoaded: false,
      integrityStore: { threadHashes: {}, threadHashingStatus: 'starting' },
      globalThemeInfo: defaultGlobalThemeInfo,
      customServer: null,
      communityStore: {
        communityInfos: {},
      },
      dbOpsStore: {
        queuedOps: [],
      },
      syncedMetadataStore: {
        syncedMetadata: {},
      },
      auxUserStore: {
        auxUserInfos: {},
      },
      tunnelbrokerDeviceToken: {
        localToken: null,
        tunnelbrokerToken: null,
      },
      queuedDMOperations: {
        threadQueue: {},
        messageQueue: {},
        entryQueue: {},
        membershipQueue: {},
        shimmedOperations: [],
      },
      holderStore: {
        storedHolders: {},
      },
      restoreBackupState: {
        status: 'no_backup',
        payload: {},
      },
    };
    state = {
      ...defaultState,
      globalThemeInfo: {
        activeTheme: 'light',
        preference: 'light',
        systemTheme: null,
      },
      communityPickerStore: { chat: '256|1', calendar: '256|1' },
      navInfo: {
        activeChatThreadID: null,
        startDate: '2023-02-02',
        endDate: '2023-03-02',
        tab: 'calendar',
      },
    };
  });
  it("doesn't reset fields named in nonUserSpecificFields", () => {
    const nonUserSpecificFields: $ReadOnlyArray<$Keys<TestState>> = [
      'globalThemeInfo',
      'communityPickerStore',
      'navInfo',
    ];

    expect(
      resetUserSpecificState(state, defaultState, nonUserSpecificFields),
    ).toEqual(state);
  });

  it('resets fields not named in nonUserSpecificFields', () => {
    expect(resetUserSpecificState(state, defaultState, [])).toEqual(
      defaultState,
    );
  });
});
