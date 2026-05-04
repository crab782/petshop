import React from 'react';
import { Select as AntSelect } from 'antd';
import type { SelectProps as AntSelectProps } from 'antd';

export interface SelectProps extends AntSelectProps {
  children?: React.ReactNode;
}

export const Select: React.FC<SelectProps> = ({ children, ...props }) => {
  return <AntSelect {...props}>{children}</AntSelect>;
};

export default Select;
