// @flow

declare module 'remote-redux-devtools/src/index.js' {
  import typeof { compose } from 'redux';
  declare export function composeWithDevTools(options: {
    +name?: string,
    +hostname?: string,
    +port?: number,
    +suppressConnectErrors?: boolean,
    +maxAge?: number,
  }): compose;
}
