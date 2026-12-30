// @flow

declare module '@tanstack/react-query' {
  declare export class QueryClient {
    constructor(): void;
  }

  declare export var QueryClientProvider: React.ComponentType<{
    +client: QueryClient,
    +children?: React.Node,
  }>;
}
