// @flow

declare module 'dnd-core' {
  declare export type Identifier = string | symbol;
  declare export type TargetType = Identifier | $ReadOnlyArray<Identifier>;
  declare export opaque type DragDropManager;

  declare export type BackendFactory = (manager: DragDropManager) => {
    setup(): void,
    teardown(): void,
    ...
  };
}
