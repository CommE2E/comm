// @flow

declare module 'bad-words' {
  declare class Filter {
    isProfane(text: string): boolean;
  }

  declare module.exports: typeof Filter;
}
