// @flow

declare module '@lottiefiles/lottie-player' {
  declare export class LottiePlayer extends HTMLElement {
    play(): void;
    pause(): void;
    stop(): void;
  }
}
