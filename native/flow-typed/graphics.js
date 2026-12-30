// @flow

declare module 'react-native-svg' {
  import * as React from 'react';

  declare type Length = number | string;
  declare type Shape = {
    +id?: string,
    +fill?: string,
    +clipPath?: string,
    +stroke?: string,
    +strokeWidth?: Length,
    +transform?: string,
    +children?: React.Node,
  };
  declare type Box = {
    +x?: Length,
    +y?: Length,
    +width?: Length,
    +height?: Length,
  };

  declare export var Svg: React.ComponentType<{
    ...Shape,
    ...Box,
    +viewBox?: string,
    +preserveAspectRatio?: string,
    +xmlns?: string,
    +xmlnsXlink?: string,
  }>;
  declare export default typeof Svg;
  declare export var Path: React.ComponentType<{
    ...Shape,
    +d: string,
    +fillOpacity?: Length,
    +fillRule?: 'nonzero' | 'evenodd',
    +clipRule?: 'nonzero' | 'evenodd',
    +strokeLinecap?: 'butt' | 'round' | 'square',
    +strokeLinejoin?: 'miter' | 'round' | 'bevel',
  }>;
  declare export var Rect: React.ComponentType<{
    ...Shape,
    ...Box,
    +rx?: Length,
    +ry?: Length,
  }>;
  declare export var Circle: React.ComponentType<{
    ...Shape,
    +cx?: Length,
    +cy?: Length,
    +r?: Length,
  }>;
  declare export var Defs: React.ComponentType<{ +children: React.Node }>;
  declare export var G: React.ComponentType<Shape>;
  declare export var ClipPath: React.ComponentType<Shape>;
  declare export var LinearGradient: React.ComponentType<{
    +id: string,
    +x1?: Length,
    +y1?: Length,
    +x2?: Length,
    +y2?: Length,
    +gradientUnits?: 'userSpaceOnUse' | 'objectBoundingBox',
    +children: React.Node,
  }>;
  declare export var Stop: React.ComponentType<{
    +offset?: Length,
    +stopColor?: string,
  }>;
  declare export var Pattern: React.ComponentType<{
    ...Shape,
    ...Box,
    +patternContentUnits?: 'userSpaceOnUse' | 'objectBoundingBox',
  }>;
  declare export var Use: React.ComponentType<{
    ...Shape,
    ...Box,
    +xlinkHref?: string,
  }>;
  declare export var Image: React.ComponentType<{
    ...Shape,
    ...Box,
    +xlinkHref?: string,
  }>;
}

declare module 'react-native-figma-squircle' {
  import * as React from 'react';

  declare export var SquircleView: React.ComponentType<{
    +style?: NativeViewStyle,
    +children?: React.Node,
    +squircleParams: {
      +cornerRadius?: number,
      +cornerSmoothing?: number,
      +fillColor?: string,
    },
  }>;
}

declare module 'react-native-progress' {
  import * as React from 'react';

  declare type ProgressProps = {
    +progress?: number,
    +color?: string,
    +style?: NativeViewStyle,
    +indeterminate?: boolean,
    +borderWidth?: number,
    +fill?: string,
    +unfilledColor?: string,
    +thickness?: number,
  };
  declare type CircleProps = {
    ...ProgressProps,
    +size?: number,
    +showsText?: boolean,
    +strokeCap?: 'butt' | 'square' | 'round',
  };
  declare export var Circle: React.ComponentType<CircleProps>;
  declare export var CircleSnail: React.ComponentType<CircleProps>;
  declare export var Pie: React.ComponentType<{
    ...ProgressProps,
    +size?: number,
  }>;
  declare export var Bar: React.ComponentType<{
    ...ProgressProps,
    +height?: number,
    +width?: ?number,
  }>;
}

declare module 'react-native-qrcode-svg' {
  import * as React from 'react';
  declare export default React.ComponentType<{
    +value: string,
    +size?: number,
  }>;
}

declare module 'react-native-floating-action' {
  import * as React from 'react';
  declare export var FloatingAction: React.ComponentType<{
    +actions: $ReadOnlyArray<{
      +text: string,
      +name: string,
      +position?: number,
      +icon: React.Node,
    }>,
    +color?: string,
    +overrideWithAction?: boolean,
    +onPressItem?: (name: string) => mixed,
  }>;
}

declare module 'react-native-in-app-message' {
  import * as React from 'react';
  declare type NotificationProps = {
    +hideStatusBar?: boolean,
    +blurType?: 'light' | 'dark' | 'xlight',
    +onPress?: () => void,
    +customComponent?: React.Node,
    +children?: React.Node,
  };
  declare export class Notification extends React.Component<NotificationProps> {
    static show(): void;
    static hide(): void;
  }
}

declare module 'lottie-react-native' {
  import * as React from 'react';

  declare export default React.ComponentType<{
    +source: number | string | { ... },
    +progress?: number,
    +style?: NativeViewStyle,
    +resizeMode?: 'cover' | 'contain' | 'center',
  }>;
}
