import React from 'react'
import { Layout, Divider, Space, Typography } from 'antd'
import {
  HomeOutlined,
  MailOutlined,
  PhoneOutlined,
  CopyrightOutlined,
} from '@ant-design/icons'
import type { CSSProperties } from 'react'

const { Footer: AntFooter } = Layout
const { Text, Link } = Typography

interface FooterProps {
  showLinks?: boolean
  showContact?: boolean
  copyright?: string
  style?: CSSProperties
}

export const Footer: React.FC<FooterProps> = ({
  showLinks = true,
  showContact = true,
  copyright = '宠物服务平台',
  style,
}) => {
  const currentYear = new Date().getFullYear()

  return (
    <AntFooter
      style={{
        textAlign: 'center',
        padding: '24px 24px 16px',
        background: '#f5f5f5',
        ...style,
      }}
    >
      {showLinks && (
        <>
          <Space size="large" style={{ marginBottom: 16 }}>
            <Link href="#" style={{ color: 'rgba(0, 0, 0, 0.45)' }}>
              关于我们
            </Link>
            <Link href="#" style={{ color: 'rgba(0, 0, 0, 0.45)' }}>
              服务条款
            </Link>
            <Link href="#" style={{ color: 'rgba(0, 0, 0, 0.45)' }}>
              隐私政策
            </Link>
            <Link href="#" style={{ color: 'rgba(0, 0, 0, 0.45)' }}>
              帮助中心
            </Link>
            <Link href="#" style={{ color: 'rgba(0, 0, 0, 0.45)' }}>
              联系我们
            </Link>
          </Space>
          <Divider style={{ margin: '8px 0 16px' }} />
        </>
      )}

      {showContact && (
        <Space size="large" style={{ marginBottom: 16, color: 'rgba(0, 0, 0, 0.45)' }}>
          <span>
            <HomeOutlined style={{ marginRight: 8 }} />
            地址：北京市朝阳区
          </span>
          <span>
            <PhoneOutlined style={{ marginRight: 8 }} />
            电话：400-123-4567
          </span>
          <span>
            <MailOutlined style={{ marginRight: 8 }} />
            邮箱：support@petshop.com
          </span>
        </Space>
      )}

      <div style={{ color: 'rgba(0, 0, 0, 0.45)', fontSize: 14 }}>
        <Space size="small">
          <CopyrightOutlined />
          <span>{currentYear} {copyright} 版权所有</span>
          <span>|</span>
          <span>京 ICP 备 12345678 号</span>
        </Space>
      </div>
    </AntFooter>
  )
}

export default Footer
