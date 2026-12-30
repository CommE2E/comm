// @flow

declare module 'natural' {
  declare module.exports: {
    +PorterStemmer: { +stem: (word: string) => string, ... },
    +stopwords: $ReadOnlyArray<string>,
    ...
  };
}
