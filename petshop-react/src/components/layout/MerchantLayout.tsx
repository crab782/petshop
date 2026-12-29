import React, { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { toast } from 'sonner'
import { Sidebar } from './Sidebar'
import { Header } from './Header'
import { BreadcrumbNav } from './BreadcrumbNav'
import { Footer } from './Footer'
import { merchantMenuConfig } from './menuConfig/merchantMenuConfig'
import { OaMessageCenter } from '@/components/OaMessageCenter'
import { useMerchantStore } from '@/stores/merchant'
import { useAsync } from '@/hooks/useAsync'
import { getMerchantInfo } from '@/api/merchant'
import { getUnreadCount } from '@/api/merchant/oa/reminder'
import './layout.css'

export interface MerchantLayoutProps {
  children?: React.ReactNode
  showBreadcrumb?: boolean
  showFooter?: boolean
  sidebarTheme?: 'light' | 'dark'
  style?: React.CSSProperties
}

function extractUnreadCount(result: unknown): number {
  if (!result || typeof result !== 'object') return 0
  const data = result as Record<string, any>
  const candidate = data.total ?? data.count ?? data.data?.count ?? data.data?.total
  return typeof candidate === 'number' ? candidate : 0
}

/** 对应 Vue views/merchant/MerchantLayout.vue：顶部绿色栏 + 64px/200px 侧栏 + OA 消息中心 */
export const MerchantLayout: React.FC<MerchantLayoutProps> = ({
  children,
  showBreadcrumb = false,
  showFooter = false,
}) => {
  const [isCollapse, setIsCollapse] = useState(false)
  const [messageCenterVisible, setMessageCenterVisible] = useState(false)
  const [oaUnreadCount, setOaUnreadCount] = useState(0)
  const [merchantInfo, setMerchantInfo] = useState<{ name: string; logo?: string } | null>(null)
  const { merchantInfo: storeMerchantInfo } = useMerchantStore()
  const { error, execute: fetchMerchantInfo } = useAsync(getMerchantInfo)

  useEffect(() => {
    let active = true
    fetchMerchantInfo().then((result) => {
      if (active && result) setMerchantInfo(result)
    })
    return () => {
      active = false
    }
  }, [fetchMerchantInfo])

  useEffect(() => {
    if (error) toast.error(error.message || '获取商家信息失败')
  }, [error])

  useEffect(() => {
    let active = true
    const loadOaUnreadCount = async () => {
      try {
        const result = await getUnreadCount()
        if (active) setOaUnreadCount(extractUnreadCount(result))
      } catch (err) {
        console.error('获取 OA 未读消息失败:', err)
      }
    }

    loadOaUnreadCount()
    const timer = window.setInterval(loadOaUnreadCount, 30000)
    return () => {
      active = false
      window.clearInterval(timer)
    }
  }, [])

  const profile = merchantInfo ?? storeMerchantInfo
  const displayName = profile?.name || '商家后台'

  return (
    <div className="flex flex-col h-screen bg-[#f5f5f5]" style={{ fontFamily: 'var(--font-family-base)' }}>
      <Header
        collapsed={isCollapse}
        onCollapse={setIsCollapse}
        role="merchant"
        showNotification
        notificationCount={oaUnreadCount}
        onMessageCenterOpen={() => setMessageCenterVisible(true)}
        userName={displayName}
        userAvatar={profile?.logo}
      />

      <div className="flex flex-1 min-h-0">
        <Sidebar
          menuItems={merchantMenuConfig}
          collapsed={isCollapse}
          showLogo={false}
          expandedWidth="w-[200px]"
          className="petshop-layout-merchant-aside"
        />

        <div className="flex-1 flex flex-col min-w-0">
          {showBreadcrumb && <BreadcrumbNav />}
          <main className="petshop-layout-main flex-1 bg-[#f5f5f5] p-6 overflow-y-auto">
            {children ?? <Outlet />}
          </main>
          {showFooter && <Footer />}
        </div>
      </div>

      <OaMessageCenter visible={messageCenterVisible} onOpenChange={setMessageCenterVisible} />
    </div>
  )
}

export default MerchantLayout
