// @flow

declare module 'reselect-map' {
  declare type ByID<T> = { +[id: string]: T };

  declare export function createObjectSelector<S, T, A, B, R>(
    values: (S) => ByID<T>,
    first: (S) => A,
    second: (S) => B,
    select: (T, A, B) => R,
  ): S => ByID<R>;

  declare export function createObjectSelector<S, T, A, B, C, R>(
    values: (S) => ByID<T>,
    first: (S) => A,
    second: (S) => B,
    third: (S) => C,
    select: (T, A, B, C) => R,
  ): S => ByID<R>;
}
