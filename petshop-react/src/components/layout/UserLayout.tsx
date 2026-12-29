import React, { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Header } from './Header'
import { BreadcrumbNav } from './BreadcrumbNav'
import { Footer } from './Footer'
import { userMenuConfig } from './menuConfig/userMenuConfig'
import { useUserStore } from '@/stores/user'
import './layout.css'

interface StoredUserInfo {
  username?: string
  phone?: string
  avatar?: string
}

export interface UserLayoutProps {
  children?: React.ReactNode
  showBreadcrumb?: boolean
  showFooter?: boolean
  sidebarTheme?: 'light' | 'dark'
  style?: React.CSSProperties
}

/** 对应 Vue views/user/UserLayout.vue */
export const UserLayout: React.FC<UserLayoutProps> = ({
  children,
  showBreadcrumb = false,
  showFooter = false,
}) => {
  const [isCollapse, setIsCollapse] = useState(false)
  const [storedUserInfo, setStoredUserInfo] = useState<StoredUserInfo | null>(null)
  const { userInfo } = useUserStore()

  useEffect(() => {
    const raw = localStorage.getItem('userInfo')
    if (!raw) return
    try {
      setStoredUserInfo(JSON.parse(raw))
    } catch (error) {
      console.error('Failed to parse userInfo:', error)
    }
  }, [])

  const currentUser = userInfo ?? storedUserInfo
  const username = currentUser?.username || currentUser?.phone || '用户'

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar menuItems={userMenuConfig} collapsed={isCollapse} logoText="宠物家园" />

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          collapsed={isCollapse}
          onCollapse={setIsCollapse}
          role="user"
          showNotification
          userName={username}
          userAvatar={currentUser?.avatar}
        />

        {showBreadcrumb && <BreadcrumbNav />}

        <main className="petshop-layout-main flex-1 overflow-y-auto p-5 bg-gray-100">
          {children ?? <Outlet />}
        </main>

        {showFooter && <Footer />}
      </div>
    </div>
  )
}

export default UserLayout
