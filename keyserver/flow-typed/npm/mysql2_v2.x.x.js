// @flow

declare module 'mysql2' {
  declare module.exports: {
    +format: (sql: string, values?: $ReadOnlyArray<mixed>) => string,
    ...
  };
}

declare module 'mysql2/promise.js' {
  import type { ConnectionOptions, PoolOptions, QueryResults } from 'mysql';
  import type { SQLStatement } from 'sql-template-strings';

  declare type Query = (sql: SQLStatement | string) => Promise<QueryResults>;

  declare type Connection = {
    +query: Query,
    +beginTransaction: () => Promise<void>,
    +commit: () => Promise<void>,
    +rollback: () => Promise<void>,
    +end: () => Promise<void>,
    ...
  };

  declare type Pool = {
    +on: (
      'acquire' | 'connection' | 'enqueue' | 'release',
      () => mixed,
    ) => mixed,
    +pool: {
      +_connectionQueue: { +length: number, ... },
      ...
    },
    +query: Query,
    +end: () => Promise<void>,
    ...
  };

  declare module.exports: {
    +createConnection: (options: ConnectionOptions) => Promise<Connection>,
    +createPool: (options: PoolOptions) => Pool,
    ...
  };
}
