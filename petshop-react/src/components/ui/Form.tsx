import React from 'react';
import { Form as AntForm } from 'antd';
import type { FormProps as AntFormProps, FormItemProps as AntFormItemProps } from 'antd';

export interface FormProps extends AntFormProps {
  children?: React.ReactNode;
}

export interface FormItemProps extends AntFormItemProps {
  children?: React.ReactNode;
}

export const Form: React.FC<FormProps> & {
  Item: React.FC<FormItemProps>;
} = ({ children, ...props }) => {
  return <AntForm {...props}>{children}</AntForm>;
};

Form.Item = ({ children, ...props }: FormItemProps) => {
  return <AntForm.Item {...props}>{children}</AntForm.Item>;
};

export default Form;
