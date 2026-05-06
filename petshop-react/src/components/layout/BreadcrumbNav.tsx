import React from 'react'
import { Breadcrumb, theme } from 'antd'
import { useLocation, useNavigate } from 'react-router-dom'
import { HomeOutlined } from '@ant-design/icons'
import type { CSSProperties } from 'react'

interface BreadcrumbItem {
  title: string
  path?: string
}

interface BreadcrumbNavProps {
  items?: BreadcrumbItem[]
  separator?: React.ReactNode
  style?: CSSProperties
}

const routeNameMap: Record<string, string> = {
  user: '用户端',
  merchant: '商家端',
  admin: '平台端',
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

export const BreadcrumbNav: React.FC<BreadcrumbNavProps> = ({
  items,
  separator,
  style,
}) => {
  const location = useLocation()
  const navigate = useNavigate()
  const {
    token: { colorTextDescription },
  } = theme.useToken()

  const generateBreadcrumbs = () => {
    if (items) {
      return items.map((item, index) => ({
        title: item.path ? (
          <span
            onClick={() => navigate(item.path!)}
            style={{ cursor: 'pointer' }}
          >
            {item.title}
          </span>
        ) : (
          item.title
        ),
        key: item.path || index.toString(),
      }))
    }

    const pathnames = location.pathname.split('/').filter((x) => x)
    const breadcrumbs = pathnames.map((value, index) => {
      const path = `/${pathnames.slice(0, index + 1).join('/')}`
      const isLast = index === pathnames.length - 1
      
      const title = routeNameMap[value] || value
      
      return {
        title: isLast ? (
          <span style={{ color: colorTextDescription }}>{title}</span>
        ) : (
          <span
            onClick={() => navigate(path)}
            style={{ cursor: 'pointer' }}
          >
            {title}
          </span>
        ),
        key: path,
        href: path,
      }
    })

    const role = pathnames[0]
    const roleTitle = routeNameMap[role] || '首页'
    
    breadcrumbs.unshift({
      title: (
        <span
          onClick={() => navigate(`/${role}`)}
          style={{ cursor: 'pointer' }}
        >
          <HomeOutlined /> {roleTitle}
        </span>
      ),
      key: `/${role}`,
      href: `/${role}`,
    })

    return breadcrumbs
  }

  const breadcrumbs = generateBreadcrumbs()

  return (
    <Breadcrumb
      items={breadcrumbs}
      separator={separator || '/'}
      style={{
        margin: '16px 0',
        padding: '0 24px',
        ...style,
      }}
    />
  )
}

export default BreadcrumbNav
