import React from 'react';
import { Tabs as AntTabs } from 'antd';
import type { TabsProps as AntTabsProps, TabPaneProps as AntTabPaneProps } from 'antd';

export interface TabsProps extends AntTabsProps {
  children?: React.ReactNode;
}

export interface TabPaneProps extends AntTabPaneProps {
  children?: React.ReactNode;
}

export const Tabs: React.FC<TabsProps> & {
  TabPane: React.FC<TabPaneProps>;
} = ({ children, ...props }) => {
  return <AntTabs {...props}>{children}</AntTabs>;
};

Tabs.TabPane = ({ children, ...props }: TabPaneProps) => {
  return <AntTabs.TabPane {...props}>{children}</AntTabs.TabPane>;
};

export default Tabs;
