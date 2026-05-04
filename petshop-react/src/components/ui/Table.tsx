import React from 'react';
import { Table as AntTable } from 'antd';
import type { TableProps as AntTableProps } from 'antd';
import type { ColumnsType } from 'antd/es/table';

export interface TableProps<T extends object = any> extends AntTableProps<T> {
  columns?: ColumnsType<T>;
}

export function Table<T extends object = any>({ ...props }: TableProps<T>) {
  return <AntTable<T> {...props} />;
}

export default Table;
