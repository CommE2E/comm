// @flow

declare module 'compression' {
  import type { Middleware } from 'express';

  declare module.exports: () => Middleware<>;
}
