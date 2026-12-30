// @flow

declare module 'web-push' {
  declare module.exports: {
    +setVapidDetails: (
      subject: string,
      publicKey: string,
      privateKey: string,
    ) => void,
    +sendNotification: (
      subscription: PushSubscriptionJSON,
      payload?: string | Buffer,
    ) => Promise<{ +statusCode: number, +body: string, ... }>,
    ...
  };
}
