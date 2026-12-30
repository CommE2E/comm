// @flow

declare module '@khanacademy/simple-markdown' {
  declare export type State = {
    key?: string | number | void,
    inline?: ?boolean,
    [string]: any,
  };

  declare export type Parser = (
    source: string,
    state?: ?State,
  ) => Array<SingleASTNode>;

  declare export type Capture =
    | (Array<string> & { +index: number, ... })
    | (Array<string> & { +index?: number, ... });

  declare export type SingleASTNode = {
    type: string,
    [string]: any,
  };

  declare export type ASTNode = SingleASTNode | $ReadOnlyArray<SingleASTNode>;

  declare export type UnTypedASTNode = {
    +[string]: mixed,
    ...
  };

  declare export type MatchFunction = { regex?: RegExp, ... } & ((
    source: string,
    state: State,
    prevCapture: string,
  ) => ?Capture);

  declare export type ReactElement = React.MixedElement;
  declare type ReactElements = React.Node;

  declare export type Output<Result> = (
    node: ASTNode,
    state?: ?State,
  ) => Result;

  declare type ArrayNodeOutput<Result> = (
    node: Array<SingleASTNode>,
    nestedOutput: Output<Result>,
    state: State,
  ) => Result;

  declare type ArrayRule = {
    +react?: ArrayNodeOutput<ReactElements>,
    +html?: ArrayNodeOutput<string>,
    +[string]: ArrayNodeOutput<any>,
  };

  declare type ParseFunction = (
    capture: Capture,
    nestedParse: Parser,
    state: State,
  ) => UnTypedASTNode | ASTNode;

  declare type ParserRule = {
    +order: number,
    +match: MatchFunction,
    +quality?: (capture: Capture, state: State, prevCapture: string) => number,
    +parse: ParseFunction,
    ...
  };

  declare export type ParserRules = {
    +Array?: ArrayRule,
    +[type: string]: ParserRule,
    ...
  };

  declare module.exports: {
    +defaultRules: ParserRules,
    +inlineRegex: (pattern: RegExp) => MatchFunction,
    +blockRegex: (pattern: RegExp) => MatchFunction,
    +sanitizeUrl: (url: ?string) => ?string,
    +parseInline: (
      parse: Parser,
      text: string,
      state: State,
    ) => ASTNode,
    +parserFor: (rules: ParserRules) => Parser,
    +outputFor: {
      (rules: ParserRules, format: 'react'): Output<React.Node>,
      (rules: ParserRules, format: 'html'): Output<string>,
    },
    ...
  };
}
