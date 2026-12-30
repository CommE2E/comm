// @flow

declare module 'sql-template-strings' {
  declare class SQLStatement {
    constructor(strings: string[], values: mixed[]): void;
    +query: string;
    +sql: string;
    +text: string;
    +name?: string;
    +values: mixed[];
    append(statement: SQLStatement | string | number): this;
    setName(name: string): this;
    useBind(value?: boolean): this;
  }

  declare module.exports: {
    (strings: $ReadOnlyArray<string>, ...values: mixed[]): SQLStatement,
    +SQLStatement: typeof SQLStatement,
    ...
  };
}
