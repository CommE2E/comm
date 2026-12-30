// @flow

declare module 'react-html-email' {
  import type { ComponentType, Node } from 'react';

  declare type CommonProps = {
    +align?: 'left' | 'right' | 'center',
    +children?: Node,
  };

  declare export var Email: ComponentType<{
    ...CommonProps,
    +title: string,
    +headCSS?: string,
    +width?: string | number,
  }>;
  declare export var Box: ComponentType<{
    ...CommonProps,
    +cellSpacing?: number,
  }>;
  declare export var Item: ComponentType<CommonProps>;
  declare export var Span: ComponentType<{ +children?: Node }>;
  declare export function renderEmail(email: Node): string;
}
