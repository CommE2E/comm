// @flow

import * as React from 'react';

import css from './input.css';

type InputProps = {
  +value: string,
  +onChange: (value: SyntheticEvent<HTMLInputElement>) => mixed,
  +disabled?: boolean,
  +placeholder?: string,
  +maxLength?: number,
};

function Input(
  props: InputProps,
  ref: React.RefSetter<HTMLInputElement>,
): React.Node {
  return <input className={css.input} type="text" {...props} ref={ref} />;
}

type ForwardedInputComponentType = component(
  ref: React.RefSetter<HTMLInputElement>,
  ...InputProps
);

const ForwardedInput: ForwardedInputComponentType = React.forwardRef<
  InputProps,
  HTMLInputElement,
>(Input);

export default ForwardedInput;
