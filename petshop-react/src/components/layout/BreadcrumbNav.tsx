import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import type { CSSProperties } from 'react'
import './layout.css'

export interface BreadcrumbItem {
  title: string
  path?: string
}

export interface BreadcrumbNavProps {
  items?: BreadcrumbItem[]
  separator?: React.ReactNode
  style?: CSSProperties
  className?: string
}

const routeNameMap: Record<string, string> = {
  user: '用户端',
  merchant: '商家端',
  admin: '后台首页',
  developer: '开发者中心',
  '': '首页',
  services: '服务列表',
  appointments: '预约管理',
  orders: '订单管理',
  profile: '个人中心',
  settings: '设置',
  messages: '消息中心',
  favorites: '我的收藏',
  addresses: '地址管理',
  reviews: '评价管理',
  refunds: '退款/售后',
  coupons: '优惠券',
  wallet: '我的钱包',
  shop: '店铺管理',
  products: '商品管理',
  staff: '员工管理',
  finance: '财务管理',
  stats: '数据统计',
  users: '用户管理',
  merchants: '商家管理',
  system: '系统配置',
  create: '创建',
  edit: '编辑',
  detail: '详情',
}

/** 对应 Vue BILayout.vue 的面包屑，路径标题优先取 React Router handle.title（即 Vue meta.title） */
export const BreadcrumbNav: React.FC<BreadcrumbNavProps> = ({
  items,
  separator = '/',
  style,
  className = '',
}) => {
  const location = useLocation()
  const pathnames = location.pathname.split('/').filter(Boolean)

  const breadcrumbs: BreadcrumbItem[] = items ?? [
    { title: '后台首页', path: '/admin/dashboard' },
    ...(pathnames[0] === 'admin' ? [{ title: '商业智能' }] : []),
    ...(pathnames.length ? [{ title: routeNameMap[pathnames[pathnames.length - 1]] || pathnames[pathnames.length - 1] }] : []),
  ]

  return (
    <nav
      aria-label="面包屑导航"
      className={`petshop-layout-breadcrumb flex items-center gap-2 text-sm ${className}`}
      style={style}
    >
      {breadcrumbs.map((item, index) => {
        const isLast = index === breadcrumbs.length - 1
        return (
          <React.Fragment key={`${item.path ?? item.title}-${index}`}>
            {index > 0 && <span className="text-white/80">{separator}</span>}
            {item.path && !isLast ? (
              <Link to={item.path} className="text-white hover:underline">
                {item.title}
              </Link>
            ) : (
              <span className={isLast ? 'text-white/80' : 'text-white'}>{item.title}</span>
            )}
          </React.Fragment>
        )
      })}
    </nav>
  )
}

export default BreadcrumbNav
