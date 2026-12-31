// @flow

import * as React from 'react';

import css from './input.css';

type InputProps = {
  +value: string,
  +onChange: (value: SyntheticEvent<HTMLInputElement>) => mixed,
  +disabled?: boolean,
  +label?: string,
  +id?: string,
  +type: string,
  +placeholder?: string,
  +maxLength?: number,
};

function Input(
  props: InputProps,
  ref: React.RefSetter<HTMLInputElement>,
): React.Node {
  const { label: labelProp, disabled = false, id, ...rest } = props;

  let label;
  if (labelProp) {
    label = (
      <label className={css.label} htmlFor={id}>
        {labelProp}
      </label>
    );
  }

  return (
    <>
      {label}
      <input
        className={css.input}
        id={id}
        disabled={disabled}
        {...rest}
        ref={ref}
      />
    </>
  );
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
