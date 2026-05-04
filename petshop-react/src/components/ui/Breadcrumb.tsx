import React from 'react';
import { Breadcrumb as AntBreadcrumb } from 'antd';
import type { BreadcrumbProps as AntBreadcrumbProps, BreadcrumbItemProps as AntBreadcrumbItemProps } from 'antd';

export interface BreadcrumbProps extends AntBreadcrumbProps {
  children?: React.ReactNode;
}

export interface BreadcrumbItemProps extends AntBreadcrumbItemProps {
  children?: React.ReactNode;
}

export const Breadcrumb: React.FC<BreadcrumbProps> & {
  Item: React.FC<BreadcrumbItemProps>;
} = ({ children, ...props }) => {
  return <AntBreadcrumb {...props}>{children}</AntBreadcrumb>;
};

Breadcrumb.Item = ({ children, ...props }: BreadcrumbItemProps) => {
  return <AntBreadcrumb.Item {...props}>{children}</AntBreadcrumb.Item>;
};

export default Breadcrumb;
