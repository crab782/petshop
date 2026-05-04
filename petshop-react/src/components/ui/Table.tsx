import React from 'react';
import { Table as AntTable } from 'antd';
import type { TableProps } from 'antd';

export interface TableProps<T extends object = any> extends TableProps<T> {
  children?: React.ReactNode;
}

export function Table<T extends object = any>({ ...props }: TableProps<T>) {
  return <AntTable<T> {...props} />;
}

export default Table;
