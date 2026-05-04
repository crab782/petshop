import React, { useState } from 'react'
import { Layout, Menu, theme } from 'antd'
import type { MenuProps } from 'antd'
import {
  HomeOutlined,
  ShopOutlined,
  ToolOutlined,
  CalendarOutlined,
  FileTextOutlined,
  UserOutlined,
  SettingOutlined,
  BellOutlined,
  StarOutlined,
  EnvironmentOutlined,
  CommentOutlined,
  UndoOutlined,
  TicketOutlined,
  WalletOutlined,
  TeamOutlined,
  BarChartOutlined,
  DollarOutlined,
  ShoppingOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
} from '@ant-design/icons'
import { useNavigate, useLocation } from 'react-router-dom'
import type { CSSProperties } from 'react'

const { Sider } = Layout

export interface MenuItem {
  key: string
  label: string
  icon?: React.ReactNode
  children?: MenuItem[]
}

interface SidebarProps {
  menuItems: MenuItem[]
  collapsed?: boolean
  onCollapse?: (collapsed: boolean) => void
  mode?: 'inline' | 'vertical' | 'horizontal'
  theme?: 'light' | 'dark'
  style?: CSSProperties
}

const iconMap: Record<string, React.ReactNode> = {
  HomeOutlined: <HomeOutlined />,
  ShopOutlined: <ShopOutlined />,
  ToolOutlined: <ToolOutlined />,
  CalendarOutlined: <CalendarOutlined />,
  FileTextOutlined: <FileTextOutlined />,
  UserOutlined: <UserOutlined />,
  SettingOutlined: <SettingOutlined />,
  BellOutlined: <BellOutlined />,
  StarOutlined: <StarOutlined />,
  EnvironmentOutlined: <EnvironmentOutlined />,
  CommentOutlined: <CommentOutlined />,
  UndoOutlined: <UndoOutlined />,
  TicketOutlined: <TicketOutlined />,
  WalletOutlined: <WalletOutlined />,
  TeamOutlined: <TeamOutlined />,
  BarChartOutlined: <BarChartOutlined />,
  DollarOutlined: <DollarOutlined />,
  ShoppingOutlined: <ShoppingOutlined />,
}

const convertMenuItems = (items: MenuItem[]): MenuProps['items'] => {
  return items.map((item) => ({
    key: item.key,
    label: item.label,
    icon: item.icon,
    children: item.children ? convertMenuItems(item.children) : undefined,
  }))
}

export const Sidebar: React.FC<SidebarProps> = ({
  menuItems,
  collapsed = false,
  onCollapse,
  mode = 'inline',
  theme = 'dark',
  style,
}) => {
  const [internalCollapsed, setInternalCollapsed] = useState(collapsed)
  const navigate = useNavigate()
  const location = useLocation()
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken()

  const handleCollapse = (collapsed: boolean) => {
    setInternalCollapsed(collapsed)
    onCollapse?.(collapsed)
  }

  const handleMenuClick: MenuProps['onClick'] = ({ key }) => {
    navigate(key)
  }

  const getSelectedKeys = () => {
    const path = location.pathname
    return [path]
  }

  const getOpenKeys = () => {
    const path = location.pathname
    const segments = path.split('/').filter(Boolean)
    const keys: string[] = []
    let currentPath = ''
    
    for (const segment of segments) {
      currentPath += `/${segment}`
      keys.push(currentPath)
    }
    
    return keys
  }

  return (
    <Sider
      collapsible
      collapsed={internalCollapsed}
      onCollapse={handleCollapse}
      trigger={null}
      theme={theme}
      style={{
        overflow: 'auto',
        height: '100vh',
        position: 'fixed',
        left: 0,
        top: 0,
        bottom: 0,
        zIndex: 1000,
        ...style,
      }}
      sx={{
        backgroundColor: theme === 'dark' ? '#001529' : colorBgContainer,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: 32,
          margin: '16px 0',
          color: theme === 'dark' ? '#fff' : '#001529',
          fontSize: internalCollapsed ? 12 : 18,
          fontWeight: 'bold',
          overflow: 'hidden',
        }}
      >
        {internalCollapsed ? '宠物' : '宠物服务平台'}
      </div>
      <Menu
        theme={theme}
        mode={mode}
        items={convertMenuItems(menuItems)}
        selectedKeys={getSelectedKeys()}
        defaultOpenKeys={getOpenKeys()}
        onClick={handleMenuClick}
        style={{
          borderRight: 0,
          height: 'calc(100% - 64px)',
          overflow: 'auto',
        }}
      />
      <div
        onClick={() => handleCollapse(!internalCollapsed)}
        style={{
          position: 'absolute',
          bottom: 0,
          width: '100%',
          height: 48,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          color: theme === 'dark' ? '#fff' : '#001529',
          backgroundColor: theme === 'dark' ? '#002140' : '#fafafa',
          transition: 'all 0.3s',
        }}
      >
        {internalCollapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
      </div>
    </Sider>
  )
}

export default Sidebar
