import React, { useState } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Sidebar } from './Sidebar'
import { Header } from './Header'
import { developerMenuConfig } from './menuConfig/developerMenuConfig'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
} from '@/components/ui/AlertDialog'
import { logoutByRole } from '@/auth'
import './layout.css'

export interface DeveloperLayoutProps {
  children?: React.ReactNode
  style?: React.CSSProperties
}

/** 对应 Vue views/developer/DeveloperLayout.vue */
export const DeveloperLayout: React.FC<DeveloperLayoutProps> = ({ children }) => {
  const [isCollapse, setIsCollapse] = useState(false)
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false)
  const navigate = useNavigate()

  const handleLogout = () => {
    void logoutByRole('user', { silent: true })
    toast.success('已退出登录')
    navigate('/user/home')
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#f5f7fa]">
      <Header
        collapsed={isCollapse}
        onCollapse={setIsCollapse}
        role="developer"
        onLogout={() => setLogoutConfirmOpen(true)}
      />

      <div className="flex flex-1 min-h-0">
        <Sidebar
          menuItems={developerMenuConfig}
          collapsed={isCollapse}
          showLogo={false}
          expandedWidth="w-[220px]"
        />

        <main className="petshop-layout-main flex-1 p-5 bg-[#f5f7fa] overflow-y-auto">
          {children ?? <Outlet />}
        </main>
      </div>

      <AlertDialog open={logoutConfirmOpen} onOpenChange={setLogoutConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>提示</AlertDialogHeader>
          <AlertDialogDescription>确定要退出登录吗？</AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={handleLogout}>确定</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

export default DeveloperLayout
