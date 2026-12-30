// @flow

declare module 'node-schedule' {
  declare type Job = { +cancel: (reschedule?: boolean) => boolean, ... };

  declare module.exports: {
    +scheduleJob: (
      rule: string,
      callback: (fireDate: Date) => mixed,
    ) => Job | null,
    ...
  };
}
