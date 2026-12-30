// @flow

declare module '@lottiefiles/lottie-interactivity' {
  declare export function create(options: {
    +player: string,
    +mode: 'scroll' | 'cursor' | 'chain',
    +actions: $ReadOnlyArray<{
      +visibility: [number, number],
      +type: 'seek' | 'stop' | 'play' | 'loop',
      +frames: [number] | [number, number],
      ...
    }>,
    ...
  }): {
    start(): void,
    stop(): void,
    ...
  };
}
