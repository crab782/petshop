import React, { useState } from 'react'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { Layout, Menu, Avatar, Dropdown, Badge, theme } from 'antd'
import type { MenuProps } from 'antd'
import {
  HomeOutlined,
  ShopOutlined,
  CalendarOutlined,
  FileTextOutlined,
  UserOutlined,
  SettingOutlined,
  BellOutlined,
  EnvironmentOutlined,
  StarOutlined,
  ShoppingCartOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined
} from '@ant-design/icons'
import { useAppStore } from '../../stores/useAppStore'
import { useUserStore } from '../../stores/useUserStore'

const { Header, Sider, Content } = Layout

const UserLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const { token: authToken, setToken, setRole } = useAppStore()
  const { userInfo, clearUserInfo } = useUserStore()
  const {
    token: { colorBgContainer, borderRadiusLG }
  } = theme.useToken()

  const menuItems: MenuProps['items'] = [
    {
      key: '/user',
      icon: <HomeOutlined />,
      label: '首页'
    },
    {
      key: '/user/services',
      icon: <ShopOutlined />,
      label: '服务商城'
    },
    {
      key: '/user/appointments',
      icon: <CalendarOutlined />,
      label: '我的预约'
    },
    {
      key: '/user/orders',
      icon: <FileTextOutlined />,
      label: '我的订单'
    },
    {
      key: '/user/cart',
      icon: <ShoppingCartOutlined />,
      label: '购物车'
    },
    {
      key: '/user/pets',
      icon: <UserOutlined />,
      label: '我的宠物'
    },
    {
      key: '/user/profile',
      icon: <UserOutlined />,
      label: '个人中心'
    },
    {
      key: '/user/addresses',
      icon: <EnvironmentOutlined />,
      label: '地址管理'
    },
    {
      key: '/user/favorites',
      icon: <StarOutlined />,
      label: '我的收藏'
    },
    {
      key: '/user/messages',
      icon: <BellOutlined />,
      label: '消息中心'
    },
    {
      key: '/user/settings',
      icon: <SettingOutlined />,
      label: '设置'
    }
  ]

  const userMenuItems: MenuProps['items'] = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: '个人中心',
      onClick: () => navigate('/user/profile')
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: '设置',
      onClick: () => navigate('/user/settings')
    },
    {
      type: 'divider'
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      onClick: () => {
        setToken(null)
        setRole(null)
        clearUserInfo()
        localStorage.removeItem('petshop_token')
        navigate('/login')
      }
    }
  ]

  const handleMenuClick: MenuProps['onClick'] = ({ key }) => {
    navigate(key)
  }

  const getSelectedKey = () => {
    const path = location.pathname
    const menuItem = menuItems.find((item) => item && typeof item === 'object' && item.key === path)
    if (menuItem) return path
    
    const parentPath = path.split('/').slice(0, 3).join('/')
    const parentMenuItem = menuItems.find((item) => item && typeof item === 'object' && item.key === parentPath)
    if (parentMenuItem) return parentPath
    
    return '/user'
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider trigger={null} collapsible collapsed={collapsed} breakpoint="lg" collapsedWidth={80}>
        <div style={{
          height: 32,
          margin: 16,
          background: 'rgba(255, 255, 255, 0.2)',
          borderRadius: 6,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#fff',
          fontWeight: 'bold',
          fontSize: collapsed ? 14 : 16
        }}>
          {collapsed ? '宠物' : '宠物服务平台'}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[getSelectedKey()]}
          onClick={handleMenuClick}
          items={menuItems}
        />
      </Sider>
      <Layout>
        <Header style={{ padding: '0 16px', background: colorBgContainer, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            {React.createElement(collapsed ? MenuUnfoldOutlined : MenuFoldOutlined, {
              className: 'trigger',
              onClick: () => setCollapsed(!collapsed),
              style: { fontSize: 18, cursor: 'pointer' }
            })}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Badge count={5} size="small">
              <BellOutlined 
                style={{ fontSize: 18, cursor: 'pointer', color: '#666' }} 
                onClick={() => navigate('/user/messages')}
              />
            </Badge>
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight" arrow>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                <Avatar src={userInfo?.avatar} icon={<UserOutlined />} />
                <span style={{ color: '#666' }}>{userInfo?.username || '用户'}</span>
              </div>
            </Dropdown>
          </div>
        </Header>
        <Content
          style={{
            margin: '16px',
            padding: 24,
            background: colorBgContainer,
            borderRadius: borderRadiusLG,
            minHeight: 'calc(100vh - 112px)'
          }}
        >
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  )
}

export default UserLayout
