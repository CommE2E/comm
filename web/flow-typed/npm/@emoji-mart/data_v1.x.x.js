// @flow

declare module '@emoji-mart/data' {
  declare export type EmojiMartData = {
    +categories: $ReadOnlyArray<{ +id: string, ... }>,
    +emojis: { +[string]: { +name: string, ... } },
    ...
  };
  declare export default EmojiMartData;
}
