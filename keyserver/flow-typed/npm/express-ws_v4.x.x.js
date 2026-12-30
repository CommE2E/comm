// @flow

declare module 'express-ws' {
  import type { $Application } from 'express';

  declare module.exports: (app: $Application<>) => {
    +app: $Application<>,
    ...
  };
}
