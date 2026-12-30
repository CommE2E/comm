// @flow

declare module 'googleapis' {
  declare class GoogleAuth {
    constructor(options: {
      +keyFile: string,
      +scopes: $ReadOnlyArray<string>,
    }): void;
  }

  declare type Edit = { +packageName: string, +editId: string };
  declare type Edits = {
    +insert: (options: {
      +packageName: string,
    }) => Promise<{ +data: { +id: ?string, ... }, ... }>,
    +bundles: {
      +upload: (options: {
        ...Edit,
        +media: { +mimeType: string, +body: stream$Readable },
      }) => Promise<{ ... }>,
      ...
    },
    +commit: (options: Edit) => Promise<{ ... }>,
    ...
  };

  declare export var google: {
    +auth: { +GoogleAuth: typeof GoogleAuth, ... },
    +androidpublisher: (options: { +version: 'v3', +auth: GoogleAuth }) => {
      +edits: Edits,
      ...
    },
    ...
  };
}
