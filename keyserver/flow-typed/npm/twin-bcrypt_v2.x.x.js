// @flow

declare module 'twin-bcrypt' {
  declare module.exports: {
    +hashSync: (password: string, salt?: number | string) => string,
    +compareSync: (password: string, hash: string) => boolean,
    ...
  };
}
