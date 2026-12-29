import React, { useState } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Header } from './Header'
import { BreadcrumbNav } from './BreadcrumbNav'
import { Footer } from './Footer'
import { adminMenuConfig } from './menuConfig/adminMenuConfig'
import { useAdminStore } from '@/stores/admin'
import { AUTH_ROLE_CONFIG, logoutByRole } from '@/auth'
import './layout.css'

export interface AdminLayoutProps {
  children?: React.ReactNode
  showBreadcrumb?: boolean
  showFooter?: boolean
  sidebarTheme?: 'light' | 'dark'
  style?: React.CSSProperties
}

/** 对应 Vue views/admin/AdminLayout.vue：flex h-screen + w-16/w-52 侧栏 + 绿色顶部栏 */
export const AdminLayout: React.FC<AdminLayoutProps> = ({
  children,
  showBreadcrumb = false,
  showFooter = false,
}) => {
  const [isCollapse, setIsCollapse] = useState(false)
  const navigate = useNavigate()
  const { adminInfo } = useAdminStore()

  const handleLogout = () => {
    void logoutByRole('admin', { silent: true })
    navigate(AUTH_ROLE_CONFIG.admin.loginPath)
  }

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar
        menuItems={adminMenuConfig}
        collapsed={isCollapse}
        logoText="宠物家园"
        showLogout
        onLogout={handleLogout}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          collapsed={isCollapse}
          onCollapse={setIsCollapse}
          role="admin"
          showNotification
          userName={adminInfo?.username || '管理员'}
          userAvatar={adminInfo?.avatar}
        />

        {showBreadcrumb && <BreadcrumbNav />}

        <main className="petshop-layout-main flex-1 overflow-y-auto p-6 bg-gray-100">
          {children ?? <Outlet />}
        </main>

        {showFooter && <Footer />}
      </div>
    </div>
  )
}

export default AdminLayout
