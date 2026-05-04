import React from 'react';
import { Input as AntInput } from 'antd';
import type { InputProps as AntInputProps } from 'antd';

export interface InputProps extends AntInputProps {
  children?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({ ...props }) => {
  return <AntInput {...props} />;
};

export default Input;
