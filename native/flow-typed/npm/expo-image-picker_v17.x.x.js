// @flow

declare module 'expo-image-picker' {
  declare type Asset = {
    +uri: string,
    +width: number,
    +height: number,
    +type?: 'image' | 'video' | 'livePhoto' | 'pairedVideo' | null,
    +assetId?: ?string,
    +fileName?: ?string,
    +duration?: ?number,
    ...
  };
  declare type MediaType = 'images' | 'videos' | 'livePhotos';
  declare export var MediaTypeOptions: { +Images: 'Images', ... };
  declare export var VideoExportPreset: { +Passthrough: 0, ... };
  declare export function launchImageLibraryAsync(options: {
    +mediaTypes?: MediaType | $ReadOnlyArray<MediaType> | 'Images',
    +allowsEditing?: boolean,
    +allowsMultipleSelection?: boolean,
    +quality?: number,
    +videoExportPreset?: number,
  }): Promise<
    { +canceled: true, +assets: null } | { +canceled: false, +assets: Asset[] },
  >;
}
