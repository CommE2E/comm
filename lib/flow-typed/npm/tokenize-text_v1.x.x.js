// @flow

declare module 'tokenize-text' {
  declare type Token = {
    index: number,
    match: {
      [i: number]: string,
      index: number,
      input: string,
      ...
    },
    offset: number,
    value: string,
    ...
  };
  declare class Tokenizer {
    words(): (text: string) => Token[];
    re(pattern: RegExp): (text: string) => Token[];
  }
  declare module.exports: typeof Tokenizer;
}
