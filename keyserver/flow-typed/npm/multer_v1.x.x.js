// @flow

declare module 'multer' {
  import type { Middleware } from 'express';

  declare module.exports: () => {
    +array: (field: string, maxCount?: number) => Middleware<>,
    ...
  };
}
