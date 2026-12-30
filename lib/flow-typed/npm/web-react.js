// @flow

declare module 'react-dom/client' {
  declare export function hydrateRoot(
    container: Element | Document,
    children: React.Node,
  ): {
    render(children: React.Node): void,
    unmount(): void,
    ...
  };
}

declare module '@tanstack/react-query' {
  declare export class QueryClient {
    constructor(): void;
    clear(): void;
  }

  declare export var QueryClientProvider: React.ComponentType<{
    +client: QueryClient,
    +children?: React.Node,
  }>;
}
