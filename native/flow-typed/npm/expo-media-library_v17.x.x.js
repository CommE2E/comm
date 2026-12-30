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
