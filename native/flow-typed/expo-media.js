// @flow

declare module 'expo-media-library' {
  declare type Asset = {
    +id: string,
    +uri: string,
    +filename: string,
    +width: number,
    +height: number,
    +duration: number,
    +mediaType: 'audio' | 'photo' | 'video' | 'unknown',
    ...
  };
  declare type Permission = { +granted: boolean, ... };

  declare export var MediaType: { +photo: 'photo', +video: 'video', ... };
  declare export var SortBy: { +modificationTime: 'modificationTime', ... };
  declare export function getPermissionsAsync(): Promise<Permission>;
  declare export function requestPermissionsAsync(): Promise<Permission>;
  declare export function saveToLibraryAsync(uri: string): Promise<void>;
  declare export function getAssetInfoAsync(id: string): Promise<{
    ...Asset,
    +localUri?: string,
    +orientation?: number,
    +exif?: { +Orientation?: number, ... },
    ...
  }>;
  declare export function getAssetsAsync(options: {
    +first?: number,
    +after?: string,
    +mediaType?: $ReadOnlyArray<Asset['mediaType']>,
    +sortBy?: $ReadOnlyArray<'modificationTime'>,
  }): Promise<{
    +assets: Asset[],
    +endCursor: string,
    +hasNextPage: boolean,
    +totalCount: number,
  }>;
}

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
