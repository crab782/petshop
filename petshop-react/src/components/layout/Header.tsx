import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import {
  Bell,
  ChevronsLeft,
  ChevronsRight,
  LogOut,
  Search,
  Settings,
  ShoppingCart,
  UserCircle,
  User as UserIcon,
  Monitor,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/Avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/DropdownMenu'
import { AUTH_ROLE_CONFIG, logoutByRole } from '@/auth'
import { getCart } from '@/api/user'
import type { HeaderUserMenuItem, LayoutMenuIcon } from './menuConfig/types'
import './layout.css'

export type HeaderRole = 'user' | 'merchant' | 'admin' | 'developer'

export interface HeaderProps {
  collapsed?: boolean
  onCollapse?: (collapsed: boolean) => void
  mobileMenuVisible?: boolean
  onMobileMenuChange?: (visible: boolean) => void
  userMenuItems?: HeaderUserMenuItem[]
  notificationCount?: number
  showNotification?: boolean
  userName?: string
  userAvatar?: string
  role?: HeaderRole
  breadcrumb?: React.ReactNode
  onNotificationsClick?: () => void
  onMessageCenterOpen?: () => void
  onLogout?: () => void
  cartCount?: number
  style?: React.CSSProperties
}

function renderIcon(icon: LayoutMenuIcon | undefined): React.ReactNode {
  if (!icon) return null
  if (typeof icon === 'string') return <Settings size={16} className="mr-2" />
  if (React.isValidElement(icon)) return icon
  const IconComponent = icon as React.ComponentType<{ size?: number; className?: string }>
  return <IconComponent size={16} className="mr-2" />
}

/** 对应 Vue 四个布局的绿色顶部栏 / 开发者中心白色顶部栏 */
export const Header: React.FC<HeaderProps> = ({
  collapsed = false,
  onCollapse,
  userMenuItems = [],
  notificationCount,
  showNotification = true,
  userName,
  userAvatar,
  role = 'user',
  breadcrumb,
  onNotificationsClick,
  onMessageCenterOpen,
  onLogout,
  cartCount: cartCountProp,
  style,
}) => {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [cartCount, setCartCount] = useState(cartCountProp ?? 0)

  useEffect(() => {
    if (cartCountProp !== undefined) return
    if (role !== 'user') return
    let mounted = true
    getCart()
      .then((items) => {
        if (mounted && Array.isArray(items)) setCartCount(items.length)
      })
      .catch((error) => console.error('Failed to load cart count:', error))
    return () => {
      mounted = false
    }
  }, [cartCountProp, role])

  const handleCollapse = () => onCollapse?.(!collapsed)

  const handleSearch = () => {
    const keyword = searchQuery.trim()
    if (keyword) {
      navigate({ pathname: '/user/search', search: `?keyword=${encodeURIComponent(keyword)}` })
    }
  }

  const defaultLogout = () => {
    if (role === 'developer') {
      void logoutByRole('user', { silent: true })
      toast.success('已退出登录')
      navigate('/user/home')
      return
    }
    const targetRole = role === 'admin' || role === 'merchant' ? role : 'user'
    void logoutByRole(targetRole, { silent: targetRole !== 'merchant' })
    navigate(AUTH_ROLE_CONFIG[targetRole].loginPath)
  }

  const handleLogout = onLogout ?? defaultLogout

  const badge = (count: number) => (
    <span className="absolute -top-1 -right-1 min-w-[16px] h-4 bg-red-500 rounded-full text-xs flex items-center justify-center px-1">
      {count > 99 ? '99+' : count}
    </span>
  )

  const bellButton = (count: number, onClick?: () => void) => (
    <div className="relative">
      <Button
        variant="ghost"
        size="icon"
        className="text-white hover:bg-white/20 relative"
        onClick={onClick ?? onNotificationsClick}
        aria-label="通知"
      >
        <Bell size={20} />
        {count > 0 && badge(count)}
      </Button>
    </div>
  )

  const userDropdown = (items: HeaderUserMenuItem[], label: string, avatar?: string, fallbackIcon?: React.ReactNode) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="petshop-layout-header-user-info flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-200 hover:bg-white/20"
        >
          <Avatar className="petshop-layout-avatar w-8 h-8">
            {avatar ? <AvatarImage src={avatar} alt={`${label}头像`} /> : null}
            <AvatarFallback className="bg-white/20 text-white">
              {fallbackIcon ?? <UserCircle size={24} className="text-white/80" />}
            </AvatarFallback>
          </Avatar>
          <span className="hidden sm:inline">{label}</span>
          <i className="fa fa-caret-down text-white ml-1" aria-hidden="true" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuLabel>我的账户</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {items.map((item) => (
          <DropdownMenuItem
            key={item.key}
            className="cursor-pointer"
            onSelect={() => {
              if (item.onClick) item.onClick()
              else if (item.path) navigate(item.path)
            }}
          >
            {renderIcon(item.icon)}
            {item.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )

  const collapseButton = () => (
    <Button
      variant="ghost"
      size="icon"
      className={role === 'developer' ? 'text-gray-700 hover:bg-gray-100' : 'text-white hover:bg-white/20'}
      onClick={handleCollapse}
      aria-label={collapsed ? '展开侧栏' : '折叠侧栏'}
    >
      {collapsed ? <ChevronsRight size={20} /> : <ChevronsLeft size={20} />}
    </Button>
  )

  if (role === 'developer') {
    const displayName = userName || localStorage.getItem('username') || '开发者'
    return (
      <header
        className="h-[60px] bg-white text-gray-700 flex items-center justify-between px-5 shadow-md shrink-0"
        style={style}
      >
        <div className="flex items-center gap-2 cursor-pointer text-blue-500" onClick={() => navigate('/developer')}>
          <Monitor size={24} />
          <span className="text-lg font-semibold">开发者中心</span>
        </div>
        <div className="flex items-center gap-5">
          <Button variant="link" className="text-gray-700" onClick={() => navigate('/user/home')}>
            返回用户端
          </Button>
          {userDropdown(
            userMenuItems.length
              ? userMenuItems
              : [
                  { key: 'profile', label: '个人中心', path: '/user/profile', icon: UserIcon },
                  { key: 'logout', label: '退出登录', onClick: handleLogout, icon: LogOut },
                ],
            displayName
          )}
        </div>
      </header>
    )
  }

  const displayName =
    userName ||
    (role === 'admin' ? '管理员' : role === 'merchant' ? '商家' : '用户')

  return (
    <header
      className="h-[60px] bg-green-500 text-white flex items-center justify-between px-6 shadow-lg shrink-0"
      style={style}
    >
      <div className={role === 'user' ? 'flex items-center gap-4 flex-1' : 'flex items-center gap-4'}>
        {collapseButton()}

        {role === 'merchant' && (
          <div className="flex items-center gap-2">
            <i className="fa fa-paw text-white text-2xl" aria-hidden="true" />
            <span className="text-xl font-bold">{displayName}</span>
          </div>
        )}

        {breadcrumb}

        {role === 'user' && (
          <div className="flex-1 max-w-md">
            <div className="relative">
              <Input
                type="text"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') handleSearch()
                }}
                placeholder="搜索服务、商品、商家"
                className="w-full bg-white/20 border-none text-white placeholder:text-white/70 rounded-full pr-10"
              />
              <button
                type="button"
                onClick={handleSearch}
                aria-label="搜索"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/70 hover:text-white transition-colors"
              >
                <Search size={18} />
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-4">
        {role === 'user' && (
          <div className="relative">
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/20"
              onClick={() => navigate('/user/cart')}
              aria-label="购物车"
            >
              <ShoppingCart size={20} />
              {cartCount > 0 && badge(cartCount)}
            </Button>
          </div>
        )}

        {showNotification &&
          (role === 'merchant'
            ? bellButton(notificationCount ?? 0, onMessageCenterOpen)
            : bellButton(
                notificationCount ?? (role === 'admin' ? 8 : 3),
                role === 'user' ? () => navigate('/user/notifications') : onNotificationsClick
              ))}

        {role === 'admin' &&
          userDropdown(
            userMenuItems.length
              ? userMenuItems
              : [
                  { key: 'settings', label: '个人设置', path: '/admin/system', icon: Settings },
                  { key: 'logout', label: '退出登录', onClick: handleLogout, icon: LogOut },
                ],
            displayName,
            userAvatar ?? 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20admin%20avatar%2C%20business%20professional&image_size=square'
          )}

        {role === 'merchant' &&
          userDropdown(
            userMenuItems.length
              ? userMenuItems
              : [
                  { key: 'settings', label: '店铺设置', path: '/merchant/shop/settings', icon: Settings },
                  { key: 'logout', label: '退出登录', onClick: handleLogout, icon: LogOut },
                ],
            displayName,
            userAvatar ?? 'https://via.placeholder.com/32'
          )}

        {role === 'user' &&
          userDropdown(
            userMenuItems.length
              ? userMenuItems
              : [{ key: 'logout', label: '退出登录', onClick: handleLogout, icon: LogOut }],
            displayName,
            userAvatar
          )}
      </div>
    </header>
  )
}

export default Header
