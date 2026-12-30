// @flow

declare module 'mysql2' {
  declare type ConnectionOptions = {
    +host?: string,
    +port?: number,
    +user?: string,
    +password?: string,
    +database?: string,
    +multipleStatements?: boolean,
  };

  declare type PoolOptions = {
    ...ConnectionOptions,
    +connectionLimit?: number,
  };

  declare interface QueryOptions {
    +sql: string,
    +values?: $ReadOnlyArray<mixed>,
  }

  declare type ResultSetHeader = {
    +affectedRows: number,
    +insertId: number,
    +changedRows?: number,
    ...
  };

  declare type FieldPacket = {
    +name: string,
    +table: string,
    +type: number,
    ...
  };

  declare module.exports: {
    +format: (sql: string, values?: $ReadOnlyArray<mixed>) => string,
    ...
  };
}

declare module 'mysql2/promise.js' {
  import type {
    ConnectionOptions,
    FieldPacket,
    PoolOptions,
    QueryOptions,
    ResultSetHeader,
  } from 'mysql2';

  declare type SingleResult = $ReadOnlyArray<{ ... }> | ResultSetHeader;
  declare type QueryResult = SingleResult | $ReadOnlyArray<SingleResult>;
  declare type Fields = FieldPacket[] | void;
  declare type QueryResults<T: QueryResult> = [T, Fields | Fields[]];
  declare type Query = <T: QueryResult = QueryResult>(
    sql: QueryOptions | string,
  ) => Promise<QueryResults<T>>;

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
