// @flow

declare module '@ethersproject/shims' {
}

declare module 'fastestsmallesttextencoderdecoder' {
  declare export var TextEncoder: typeof globalThis.TextEncoder;
  declare export var TextDecoder: typeof globalThis.TextDecoder;
  declare export function encode(input: string): Uint8Array;
  declare export function decode(input: Uint8Array): string;
}
