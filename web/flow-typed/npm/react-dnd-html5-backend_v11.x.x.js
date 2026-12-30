// @flow

declare module 'react-dnd-html5-backend' {
  import type { BackendFactory } from 'dnd-core';

  declare export var HTML5Backend: BackendFactory;
  declare export var NativeTypes: { +FILE: '__NATIVE_FILE__', ... };
}
