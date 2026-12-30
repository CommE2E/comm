// @flow

declare module 'web-push' {
  declare type PushSubscription = {
    +endpoint: string,
    +keys: { +auth: string, +p256dh: string, ... },
    ...
  };

  declare module.exports: {
    +setVapidDetails: (
      subject: string,
      publicKey: string,
      privateKey: string,
    ) => void,
    +sendNotification: (
      subscription: PushSubscription,
      payload?: string | Buffer,
    ) => Promise<{ +statusCode: number, +body: string, ... }>,
    ...
  };
}
