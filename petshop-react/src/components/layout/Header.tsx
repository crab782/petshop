import React, { useState } from 'react'
import { Layout, Dropdown, Avatar, Badge, Space, Button, Drawer, Menu, theme } from 'antd'
import type { MenuProps } from 'antd'
import {
  BellOutlined,
  SettingOutlined,
  UserOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  HomeOutlined,
  ShopOutlined,
  ToolOutlined,
  CalendarOutlined,
  FileTextOutlined,
  EnvironmentOutlined,
  MessageOutlined,
} from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import type { CSSProperties } from 'react'

const { Header: AntHeader } = Layout

interface HeaderProps {
  collapsed?: boolean
  onCollapse?: (collapsed: boolean) => void
  onMenuClick?: () => void
  mobileMenuVisible?: boolean
  onMobileMenuChange?: (visible: boolean) => void
  userMenuItems?: MenuItem[]
  notificationCount?: number
  showNotification?: boolean
  userName?: string
  userAvatar?: string
  role?: 'user' | 'merchant' | 'admin'
  style?: CSSProperties
}

interface MenuItem {
  key: string
  label: string
  icon?: React.ReactNode
  path?: string
}

const iconMap: Record<string, React.ReactNode> = {
  HomeOutlined: <HomeOutlined />,
  ShopOutlined: <ShopOutlined />,
  ToolOutlined: <ToolOutlined />,
  CalendarOutlined: <CalendarOutlined />,
  FileTextOutlined: <FileTextOutlined />,
  EnvironmentOutlined: <EnvironmentOutlined />,
  MessageOutlined: <MessageOutlined />,
}

export const Header: React.FC<HeaderProps> = ({
  collapsed,
  onCollapse,
  onMenuClick,
  mobileMenuVisible = false,
  onMobileMenuChange,
  userMenuItems = [],
  notificationCount = 0,
  showNotification = true,
  userName = '用户',
  userAvatar,
  role = 'user',
  style,
}) => {
  const navigate = useNavigate()
  const {
    token: { colorBgContainer, colorText },
  } = theme.useToken()

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('userInfo')
    navigate('/login')
  }

  const userDropdownItems: MenuProps['items'] = [
    {
      key: 'profile',
      label: '个人中心',
      icon: <UserOutlined />,
      onClick: () => navigate(role === 'admin' ? '/admin/settings' : role === 'merchant' ? '/merchant/settings' : '/user/profile'),
    },
    {
      key: 'settings',
      label: '设置',
      icon: <SettingOutlined />,
      onClick: () => navigate(role === 'admin' ? '/admin/settings' : role === 'merchant' ? '/merchant/settings' : '/user/settings'),
    },
    {
      type: 'divider',
    },
    {
      key: 'logout',
      label: '退出登录',
      icon: <LogoutOutlined />,
      onClick: handleLogout,
      danger: true,
    },
  ]

  const handleNotificationClick = () => {
    if (role === 'user') {
      navigate('/user/messages')
    }
  }

  const mobileMenuItems: MenuItem[] = role === 'user' 
    ? [
        { key: '/user', label: '首页', icon: <HomeOutlined />, path: '/user' },
        { key: '/user/services', label: '服务列表', icon: <ShopOutlined />, path: '/user/services' },
        { key: '/user/appointments', label: '我的预约', icon: <CalendarOutlined />, path: '/user/appointments' },
        { key: '/user/orders', label: '我的订单', icon: <FileTextOutlined />, path: '/user/orders' },
        { key: '/user/profile', label: '个人中心', icon: <UserOutlined />, path: '/user/profile' },
        { key: '/user/messages', label: '消息中心', icon: <MessageOutlined />, path: '/user/messages' },
        { key: '/user/addresses', label: '地址管理', icon: <EnvironmentOutlined />, path: '/user/addresses' },
        { key: '/user/settings', label: '设置', icon: <SettingOutlined />, path: '/user/settings' },
      ]
    : role === 'merchant'
    ? [
        { key: '/merchant', label: '首页', icon: <HomeOutlined />, path: '/merchant' },
        { key: '/merchant/shop', label: '店铺管理', icon: <ShopOutlined />, path: '/merchant/shop' },
        { key: '/merchant/services', label: '服务管理', icon: <ToolOutlined />, path: '/merchant/services' },
        { key: '/merchant/appointments', label: '预约管理', icon: <CalendarOutlined />, path: '/merchant/appointments' },
        { key: '/merchant/orders', label: '订单管理', icon: <FileTextOutlined />, path: '/merchant/orders' },
        { key: '/merchant/staff', label: '员工管理', icon: <UserOutlined />, path: '/merchant/staff' },
        { key: '/merchant/settings', label: '设置', icon: <SettingOutlined />, path: '/merchant/settings' },
      ]
    : [
        { key: '/admin', label: '首页', icon: <HomeOutlined />, path: '/admin' },
        { key: '/admin/users', label: '用户管理', icon: <UserOutlined />, path: '/admin/users' },
        { key: '/admin/merchants', label: '商家管理', icon: <ShopOutlined />, path: '/admin/merchants' },
        { key: '/admin/services', label: '服务管理', icon: <ToolOutlined />, path: '/admin/services' },
        { key: '/admin/orders', label: '订单管理', icon: <FileTextOutlined />, path: '/admin/orders' },
        { key: '/admin/settings', label: '设置', icon: <SettingOutlined />, path: '/admin/settings' },
      ]

  const handleMobileMenuClick: MenuProps['onClick'] = ({ key }) => {
    navigate(key)
    onMobileMenuChange?.(false)
  }

  return (
    <>
      <AntHeader
        style={{
          padding: '0 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: colorBgContainer,
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 1000,
          height: 64,
          ...style,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => onCollapse?.(!collapsed)}
            style={{ fontSize: 16, display: 'flex', alignItems: 'center' }}
            className="desktop-only"
          />
          <Button
            type="text"
            icon={<MenuFoldOutlined />}
            onClick={onMenuClick}
            style={{ fontSize: 16, display: 'flex', alignItems: 'center' }}
            className="mobile-only"
          />
        </div>

        <Space size="large">
          {showNotification && (
            <Badge count={notificationCount} showZero={false} offset={[-5, 5]}>
              <Button
                type="text"
                icon={<BellOutlined style={{ fontSize: 18 }} />}
                onClick={handleNotificationClick}
                style={{ color: colorText }}
              />
            </Badge>
          )}

          <Dropdown menu={{ items: userDropdownItems }} placement="bottomRight" arrow>
            <Space style={{ cursor: 'pointer', padding: '8px 0' }}>
              <Avatar
                src={userAvatar}
                icon={!userAvatar ? <UserOutlined /> : undefined}
                style={{ backgroundColor: '#1890ff' }}
              />
              <span style={{ color: colorText, fontWeight: 500 }}>{userName}</span>
            </Space>
          </Dropdown>
        </Space>
      </AntHeader>

      <Drawer
        title="菜单"
        placement="left"
        onClose={() => onMobileMenuChange?.(false)}
        open={mobileMenuVisible}
        width={280}
      >
        <Menu
          mode="vertical"
          items={mobileMenuItems.map((item) => ({
            key: item.key,
            label: item.label,
            icon: item.icon,
          }))}
          onClick={handleMobileMenuClick}
          style={{ borderRight: 0 }}
        />
      </Drawer>
    </>
  )
}

export default Header
