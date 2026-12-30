// @flow

declare module 'nodemailer' {
  declare type Mail = {
    +from?: string,
    +to?: string,
    +subject?: string,
    +html?: string,
    ...
  };

  declare type TransportOptions =
    | { +sendmail: true }
    | {
        +host?: string,
        +port?: number,
        +secure?: boolean,
        +auth?: { +user: string, +pass: string },
        +requireTLS?: boolean,
      };

  declare type Transport = {
    +sendMail: (message: Mail) => Promise<{ +messageId: string, ... }>,
    ...
  };

  declare module.exports: {
    +createTransport: (options: TransportOptions) => Transport,
    ...
  };
}
