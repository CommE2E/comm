// @flow

declare module 'expo-file-system/legacy.ts' {
  declare export var cacheDirectory: string | null;
  declare export function deleteAsync(uri: string): Promise<void>;

  declare export var FileSystemUploadType: { +MULTIPART: 1 };
  declare export type FileSystemUploadOptions = {
    +uploadType: 1,
    +fieldName: string,
    +httpMethod?: string,
    +headers?: { +[string]: string },
    +parameters?: { +[string]: string },
    +mimeType?: string,
  };
  declare export function createUploadTask(
    url: string,
    fileUri: string,
    options: FileSystemUploadOptions,
    onProgress: ({
      +totalBytesSent: number,
      +totalBytesExpectedToSend: number,
    }) => void,
  ): {
    +uploadAsync: () => Promise<?{ +body: string, +status: number, ... }>,
    +cancelAsync: () => Promise<void>,
  };
}
