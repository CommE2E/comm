// @flow

declare module '@fortawesome/fontawesome-common-types' {
  declare export type IconDefinition = {
    +prefix: 'fas' | 'fab' | 'far' | 'fal' | 'fad',
    +iconName: string,
    +icon: [number, number, string[], string, string | string[]],
  };
}

declare module '@fortawesome/fontawesome-svg-core' {
  declare export var config: { autoAddCss: boolean, ... };
}

declare module '@fortawesome/react-fontawesome' {
  import type { IconDefinition } from '@fortawesome/fontawesome-common-types';

  declare export var FontAwesomeIcon: React.ComponentType<{
    +icon: IconDefinition,
    +className?: string,
    +size?:
      | 'xs'
      | 'sm'
      | 'lg'
      | '1x'
      | '2x'
      | '3x'
      | '4x'
      | '5x'
      | '6x'
      | '7x'
      | '8x'
      | '9x'
      | '10x',
    +style?: { +[string]: string | number },
    +onClick?: (SyntheticMouseEvent<Element>) => mixed,
  }>;
}

declare module '@fortawesome/free-brands-svg-icons' {
  import type { IconDefinition } from '@fortawesome/fontawesome-common-types';

  declare export var faAppStoreIos: IconDefinition;
  declare export var faApple: IconDefinition;
  declare export var faGithub: IconDefinition;
  declare export var faGooglePlay: IconDefinition;
  declare export var faLinkedin: IconDefinition;
  declare export var faTwitter: IconDefinition;
  declare export var faWindows: IconDefinition;
}

declare module '@fortawesome/free-solid-svg-icons' {
  import type { IconDefinition } from '@fortawesome/fontawesome-common-types';

  declare export var faBars: IconDefinition;
  declare export var faCaretDown: IconDefinition;
  declare export var faCaretRight: IconDefinition;
  declare export var faChevronDown: IconDefinition;
  declare export var faChevronUp: IconDefinition;
  declare export var faCog: IconDefinition;
  declare export var faDownload: IconDefinition;
  declare export var faEraser: IconDefinition;
  declare export var faExternalLinkAlt: IconDefinition;
  declare export var faGlobe: IconDefinition;
  declare export var faLock: IconDefinition;
  declare export var faServer: IconDefinition;
  declare export var faTimes: IconDefinition;
  declare export var faTimesCircle: IconDefinition;
  declare export var faTrash: IconDefinition;
  declare export var faUserMinus: IconDefinition;
  declare export var faUserPlus: IconDefinition;
  declare export var faUserShield: IconDefinition;
  declare export var faUserSlash: IconDefinition;
}
