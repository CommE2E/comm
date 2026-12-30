// @flow

declare module 'react-dnd' {
  import type { BackendFactory, TargetType } from 'dnd-core';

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

  declare export function useDrop<Item, Result, Collected>(spec: {
    +accept: TargetType,
    +drop?: (item: Item, monitor: DropTargetMonitor) => Result | void,
    +collect: DropTargetMonitor => Collected,
    ...
  }): [Collected, (React.MixedElement) => React.MixedElement | null];
}
