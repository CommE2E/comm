// @flow

declare module 'visibilityjs' {
  declare module.exports: {
    hidden(): boolean,
    change(callback: (event: Event, state: string) => mixed): number | false,
    unbind(id: number): void,
    ...
  };
}
