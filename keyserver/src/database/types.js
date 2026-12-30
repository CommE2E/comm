// @flow

import type { SQLStatement } from 'sql-template-strings';

export type { Pool } from 'mysql2/promise.js';
export type SQLStatementType = SQLStatement;
export type SQLOrString = SQLStatementType | string;
