// @flow

declare module 'expo-dev-menu' {
  declare export function registerDevMenuItems(
    items: $ReadOnlyArray<{
      +name: string,
      +callback: () => mixed,
      +shouldCollapse?: boolean,
    }>,
  ): Promise<void>;
}
