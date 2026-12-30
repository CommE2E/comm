// @flow

declare module 'dnd-core' {
  declare export opaque type DragDropManager;

  declare export type BackendFactory = (manager: DragDropManager) => {
    setup(): void,
    teardown(): void,
    ...
  };
}

declare module 'react-dnd' {
  import type { BackendFactory } from 'dnd-core';

  declare export var DndProvider: React.ComponentType<{
    +backend: BackendFactory,
    +children?: React.Node,
    ...
  }>;

  declare type DropTargetMonitor = {
    isOver(): boolean,
    canDrop(): boolean,
    ...
  };

  declare export function useDrop<Collected>(spec: {
    +accept: '__NATIVE_FILE__',
    +drop: ({ +files: File[], ... }) => void,
    +collect: DropTargetMonitor => Collected,
    ...
  }): [Collected, (React.MixedElement) => React.MixedElement | null];
}

declare module 'react-dnd-html5-backend' {
  import type { BackendFactory } from 'dnd-core';

  declare export var HTML5Backend: BackendFactory;
  declare export var NativeTypes: { +FILE: '__NATIVE_FILE__', ... };
}
