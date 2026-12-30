// @flow

declare module '@fortawesome/fontawesome-common-types' {
  declare export type IconDefinition = {
    +prefix: 'fas' | 'fab' | 'far' | 'fal' | 'fad',
    +iconName: string,
    +icon: [number, number, string[], string, string | string[]],
  };
}
