// @flow

declare module '@fortawesome/react-fontawesome' {
  import type { IconDefinition } from '@fortawesome/fontawesome-common-types';
  import type { SizeProp } from '@fortawesome/fontawesome-svg-core';

  declare export var FontAwesomeIcon: React.ComponentType<{
    +icon: IconDefinition,
    +className?: string,
    +size?: SizeProp,
    +style?: { +[string]: string | number },
    +onClick?: (SyntheticMouseEvent<Element>) => mixed,
  }>;
}
