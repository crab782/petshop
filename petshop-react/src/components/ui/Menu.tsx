import React from 'react';
import { Menu as AntMenu } from 'antd';
import type { MenuProps as AntMenuProps, MenuItemProps as AntMenuItemProps, MenuDividerProps as AntMenuDividerProps, MenuDividerType as AntMenuDividerType, MenuItemType as AntMenuItemType, SubMenuProps as AntSubMenuProps } from 'antd';
import type { MenuItemType } from 'antd/es/menu/interface';

export interface MenuProps extends AntMenuProps {
  children?: React.ReactNode;
}

export interface MenuItemProps extends AntMenuItemProps {
  children?: React.ReactNode;
}

export interface SubMenuProps extends AntSubMenuProps {
  children?: React.ReactNode;
}

export interface MenuDividerProps extends AntMenuDividerProps {}

export const Menu: React.FC<MenuProps> & {
  Item: React.FC<MenuItemProps>;
  SubMenu: React.FC<SubMenuProps>;
  Divider: React.FC<MenuDividerProps>;
  DividerType: typeof AntMenuDividerType;
  ItemType: typeof AntMenuItemType;
} = ({ children, ...props }) => {
  return <AntMenu {...props}>{children}</AntMenu>;
};

Menu.Item = ({ children, ...props }: MenuItemProps) => {
  return <AntMenu.Item {...props}>{children}</AntMenu.Item>;
};

Menu.SubMenu = ({ children, ...props }: SubMenuProps) => {
  return <AntMenu.SubMenu {...props}>{children}</AntMenu.SubMenu>;
};

Menu.Divider = ({ ...props }: MenuDividerProps) => {
  return <AntMenu.Divider {...props} />;
};

Menu.DividerType = AntMenuDividerType;
Menu.ItemType = AntMenuItemType;

export default Menu;
