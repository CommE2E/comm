// @flow

import type { Account as OlmAccount } from '@commapp/vodozemac';
import mysql from 'mysql2/promise.js';

import { ServerError } from 'lib/utils/errors.js';

import { SQL } from '../database/database.js';
import { getDBConfig } from '../database/db-config.js';
import {
  type PickledOlmAccount,
  unpickleAccountAndUseCallback,
} from '../utils/olm-objects.js';

async function updateOlmAccountPair<T>(
  update: (content: OlmAccount, notifications: OlmAccount) => T | Promise<T>,
): Promise<T> {
  const dbConfig = await getDBConfig();
  const connection = await mysql.createConnection(dbConfig);
  try {
    await connection.beginTransaction();
    const [rows] = await connection.query<PickledOlmAccount[]>(SQL`
      SELECT pickling_key AS picklingKey, pickled_olm_account AS pickledAccount
      FROM olm_accounts
      ORDER BY is_content DESC
      FOR UPDATE
    `);
    if (rows.length !== 2) {
      throw new ServerError('missing_olm_account');
    }

    const [content, notifications] = rows;
    const {
      pickledOlmAccount: { pickledAccount: contentPickle },
      result: {
        pickledOlmAccount: { pickledAccount: notifPickle },
        result,
      },
    } = await unpickleAccountAndUseCallback(content, account =>
      unpickleAccountAndUseCallback(notifications, notif =>
        update(account, notif),
      ),
    );
    if (
      contentPickle !== content.pickledAccount ||
      notifPickle !== notifications.pickledAccount
    ) {
      await connection.query(SQL`
        UPDATE olm_accounts
        SET pickled_olm_account = IF(
          is_content,
          ${contentPickle},
          ${notifPickle}
        ),
        version = version + 1
      `);
    }
    await connection.commit();
    return result;
  } catch (e) {
    await connection.rollback();
    throw e;
  } finally {
    await connection.end();
  }
}

export { updateOlmAccountPair };
