import React, { useState, useEffect } from 'react'
import { Layout, ConfigProvider, theme } from 'antd'
import { Sidebar } from './Sidebar'
import { Header } from './Header'
import { BreadcrumbNav } from './BreadcrumbNav'
import { Footer } from './Footer'
import { merchantMenuConfig } from './menuConfig/merchantMenuConfig'
import { useMerchantStore } from '../../stores/useMerchantStore'
import { useNavigate } from 'react-router-dom'
import type { CSSProperties } from 'react'

const { Content } = Layout

interface MerchantLayoutProps {
  children?: React.ReactNode
  showBreadcrumb?: boolean
  showFooter?: boolean
  sidebarTheme?: 'light' | 'dark'
  style?: CSSProperties
}

export const MerchantLayout: React.FC<MerchantLayoutProps> = ({
  children,
  showBreadcrumb = true,
  showFooter = true,
  sidebarTheme = 'dark',
  style,
}) => {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileMenuVisible, setMobileMenuVisible] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const { merchantInfo } = useMerchantStore()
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
            menuItems={merchantMenuConfig}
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
          userName={merchantInfo?.shopName || merchantInfo?.name || '商家'}
          userAvatar={merchantInfo?.logo}
          role="merchant"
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

export default MerchantLayout
