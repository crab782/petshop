import React, { useState, useEffect } from 'react'
import { Layout, ConfigProvider, theme } from 'antd'
import { Sidebar } from './Sidebar'
import { Header } from './Header'
import { BreadcrumbNav } from './BreadcrumbNav'
import { Footer } from './Footer'
import { userMenuConfig } from './menuConfig/userMenuConfig'
import { useUserStore } from '../../stores/useUserStore'
import { useNavigate } from 'react-router-dom'
import type { CSSProperties } from 'react'

const { Content } = Layout

interface UserLayoutProps {
  children?: React.ReactNode
  showBreadcrumb?: boolean
  showFooter?: boolean
  sidebarTheme?: 'light' | 'dark'
  style?: CSSProperties
}

export const UserLayout: React.FC<UserLayoutProps> = ({
  children,
  showBreadcrumb = true,
  showFooter = true,
  sidebarTheme = 'dark',
  style,
}) => {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileMenuVisible, setMobileMenuVisible] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const { userInfo } = useUserStore()
  const navigate = useNavigate()

  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 768
      setIsMobile(mobile)
      if (mobile) {
        setCollapsed(true)
      }
    }

    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      navigate('/login')
    }
  }, [navigate])

  const handleCollapse = (collapsed: boolean) => {
    if (!isMobile) {
      setCollapsed(collapsed)
    }
  }

  const contentStyle: CSSProperties = {
    marginTop: 64,
    marginLeft: isMobile ? 0 : collapsed ? 80 : 200,
    transition: 'margin-left 0.2s',
    minHeight: 'calc(100vh - 64px)',
    display: 'flex',
    flexDirection: 'column',
    ...style,
  }

  const mainStyle: CSSProperties = {
    flex: 1,
    background: '#f5f5f5',
  }

  return (
    <ConfigProvider
      theme={{
        algorithm: theme.defaultAlgorithm,
      }}
    >
      <Layout style={{ minHeight: '100vh' }}>
        {!isMobile && (
          <Sidebar
            menuItems={userMenuConfig}
            collapsed={collapsed}
            onCollapse={handleCollapse}
            theme={sidebarTheme}
          />
        )}

        <Header
          collapsed={collapsed}
          onCollapse={handleCollapse}
          mobileMenuVisible={mobileMenuVisible}
          onMobileMenuChange={setMobileMenuVisible}
          userName={userInfo?.nickname || userInfo?.username || '用户'}
          userAvatar={userInfo?.avatar}
          role="user"
          showNotification
        />

        <Layout style={contentStyle}>
          {showBreadcrumb && <BreadcrumbNav />}
          <Content
            style={{
              padding: 24,
              flex: 1,
            }}
          >
            {children}
          </Content>
          {showFooter && <Footer />}
        </Layout>
      </Layout>
    </ConfigProvider>
  )
}

export default UserLayout
