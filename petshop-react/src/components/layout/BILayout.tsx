import React, { useState } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import { LogOut, Settings } from 'lucide-react'
import { Sidebar } from './Sidebar'
import { Header } from './Header'
import { BreadcrumbNav } from './BreadcrumbNav'
import { biMenuConfig } from './menuConfig/biMenuConfig'
import { useAdminStore } from '@/stores/admin'
import { AUTH_ROLE_CONFIG, logoutByRole } from '@/auth'
import './layout.css'

const DEFAULT_ADMIN_AVATAR =
  'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20admin%20avatar%2C%20business%20professional&image_size=square'

export interface BILayoutProps {
  children?: React.ReactNode
  style?: React.CSSProperties
}

/** 对应 Vue views/admin/bi/layout/BILayout.vue：商业智能侧栏 + 面包屑绿色顶部栏 */
export const BILayout: React.FC<BILayoutProps> = ({ children }) => {
  const [isCollapse, setIsCollapse] = useState(false)
  const navigate = useNavigate()
  const { adminInfo } = useAdminStore()

  const handleLogout = () => {
    void logoutByRole('admin', { silent: true })
    navigate(AUTH_ROLE_CONFIG.admin.loginPath)
  }

  return (
    <div className="flex h-screen bg-[#f5f5f5]" style={{ fontFamily: 'var(--font-family-base)' }}>
      <Sidebar
        menuItems={biMenuConfig}
        collapsed={isCollapse}
        logoText="商业智能"
        logoIcon={<i className="fa fa-bar-chart text-green-500 text-2xl" aria-hidden="true" />}
        expandedWidth="w-[200px]"
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          collapsed={isCollapse}
          onCollapse={setIsCollapse}
          role="admin"
          showNotification
          notificationCount={3}
          breadcrumb={<BreadcrumbNav />}
          userName={adminInfo?.username || '管理员'}
          userAvatar={adminInfo?.avatar || DEFAULT_ADMIN_AVATAR}
          userMenuItems={[
            { key: 'settings', label: '系统设置', path: '/admin/system', icon: Settings },
            { key: 'logout', label: '退出登录', onClick: handleLogout, icon: LogOut },
          ]}
        />

        <main className="petshop-layout-main flex-1 bg-[#f5f5f5] p-6 overflow-y-auto">
          {children ?? <Outlet />}
        </main>
      </div>
    </div>
  )
}

export default BILayout
