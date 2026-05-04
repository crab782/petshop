import React, { useState, useEffect } from 'react'
import { Layout, ConfigProvider, theme } from 'antd'
import { Sidebar } from '../../components/layout/Sidebar'
import { Header } from '../../components/layout/Header'
import { BreadcrumbNav } from '../../components/layout/BreadcrumbNav'
import { Footer } from '../../components/layout/Footer'
import { adminMenuConfig } from '../../components/layout/menuConfig/adminMenuConfig'
import { useAdminStore } from '../../stores/useAdminStore'
import { useNavigate } from 'react-router-dom'
import type { CSSProperties } from 'react'

const { Content } = Layout

interface AdminLayoutProps {
  children?: React.ReactNode
  showBreadcrumb?: boolean
  showFooter?: boolean
  sidebarTheme?: 'light' | 'dark'
  style?: CSSProperties
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  children,
  showBreadcrumb = true,
  showFooter = true,
  sidebarTheme = 'dark',
  style,
}) => {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileMenuVisible, setMobileMenuVisible] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const { adminInfo } = useAdminStore()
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
            menuItems={adminMenuConfig}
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
          userName={adminInfo?.name || adminInfo?.username || '管理员'}
          userAvatar={adminInfo?.avatar}
          role="admin"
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

export default AdminLayout
