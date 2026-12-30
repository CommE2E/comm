// @flow

import type { ResultSetHeader } from 'mysql2';
import type { QueryResults } from 'mysql2/promise.js';

import ashoat from 'lib/facts/ashoat.js';
import { getCommConfig } from 'lib/utils/comm-config.js';
import { ashoatKeyserverID } from 'lib/utils/validation-utils.js';

import type { UserCredentials } from './checks';
import { SQL, dbQuery } from '../database/database.js';

const metadataKeys = Object.freeze({
  USER_ID: 'user_id',
  ACCESS_TOKEN: 'access_token',
});

type MetadataKey = $Values<typeof metadataKeys>;

// This information is minted when registering with identity service
// Naming should reflect the rust-bindings: userId -> user_id
export type IdentityInfo = { +userId: string, +accessToken: string };

// This function should only be used to fetch string values from the metadata
// table
async function fetchMetadata(
  keys: $ReadOnlyArray<MetadataKey>,
): Promise<Map<MetadataKey, string>> {
  const metadataQuery = SQL`
    SELECT name, data
    FROM metadata
    WHERE name IN (${keys})
  `;

  const [result] = await dbQuery(metadataQuery);

  const metadataMap = new Map<MetadataKey, string>();

  for (const row of result) {
    metadataMap.set(row.name, row.data);
  }

  return metadataMap;
}

async function fetchIdentityInfo(): Promise<?IdentityInfo> {
  const keys = [metadataKeys.USER_ID, metadataKeys.ACCESS_TOKEN];

  const metadataMap = await fetchMetadata(keys);

  const userID = metadataMap.get(metadataKeys.USER_ID);
  const accessToken = metadataMap.get(metadataKeys.ACCESS_TOKEN);

  if (!userID || !accessToken) {
    return null;
  }

  return { userId: userID, accessToken };
}

let cachedKeyserverID: ?string;

async function thisKeyserverID(): Promise<string> {
  if (cachedKeyserverID) {
    return cachedKeyserverID;
  }
  const config = await getCommConfig<UserCredentials>({
    folder: 'secrets',
    name: 'user_credentials',
  });
  if (!config?.usingIdentityCredentials) {
    return ashoatKeyserverID;
  }
  const identityInfo = await fetchIdentityInfo();
  cachedKeyserverID = identityInfo?.userId ?? ashoatKeyserverID;
  return cachedKeyserverID;
}

async function isAuthoritativeKeyserver(): Promise<boolean> {
  if (process.env.AUTHORITATIVE_KEYSERVER) {
    return true;
  }

  const id = await thisKeyserverID();
  if (id === ashoat.id) {
    return true;
  }

  return false;
}

export type AdminData = {
  +username: string,
  +id: string,
};

async function thisKeyserverAdmin(): Promise<AdminData> {
  const config = await getCommConfig<UserCredentials>({
    folder: 'secrets',
    name: 'user_credentials',
  });

  if (!config) {
    return {
      id: ashoat.id,
      username: ashoat.username,
    };
  }
  const id = await thisKeyserverID();

  return {
    id,
    username: config.username,
  };
}

function saveMetadata(
  metadataMap: Map<MetadataKey, string>,
): Promise<QueryResults<ResultSetHeader>> {
  const entries = [...metadataMap.entries()];
  const updateQuery = SQL`
    REPLACE INTO metadata (name, data)
    VALUES ${entries}
  `;

  return dbQuery(updateQuery);
}

async function clearMetadata(keys: $ReadOnlyArray<MetadataKey>): Promise<void> {
  if (keys.length === 0) {
    return;
  }
  const deleteQuery = SQL`
    DELETE FROM metadata
    WHERE name IN (${keys})
  `;

  await dbQuery(deleteQuery);
}

function saveIdentityInfo(
  userInfo: IdentityInfo,
): Promise<QueryResults<ResultSetHeader>> {
  const metadataMap = new Map<MetadataKey, string>();
  metadataMap.set(metadataKeys.USER_ID, userInfo.userId);
  metadataMap.set(metadataKeys.ACCESS_TOKEN, userInfo.accessToken);

  return saveMetadata(metadataMap);
}

async function clearIdentityInfo(): Promise<void> {
  const keys = [metadataKeys.USER_ID, metadataKeys.ACCESS_TOKEN];
  await clearMetadata(keys);
}

export {
  fetchIdentityInfo,
  thisKeyserverID,
  thisKeyserverAdmin,
  saveIdentityInfo,
  clearIdentityInfo,
  isAuthoritativeKeyserver,
};
