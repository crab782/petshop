import React from 'react'
import type { CSSProperties } from 'react'

export interface FooterProps {
  showLinks?: boolean
  showContact?: boolean
  copyright?: string
  style?: CSSProperties
}

/** 兼容旧版本的公共页脚；当前 Vue 主布局未渲染页脚，默认不显示 */
export const Footer: React.FC<FooterProps> = ({
  showLinks = true,
  showContact = true,
  copyright = '宠物服务平台',
  style,
}) => {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="text-center px-6 py-6 text-sm text-gray-500 bg-gray-100" style={style}>
      {showLinks && (
        <div className="flex flex-wrap justify-center gap-6 mb-4">
          {['关于我们', '服务条款', '隐私政策', '帮助中心', '联系我们'].map((text) => (
            <a key={text} href="#" className="hover:text-green-600 transition-colors">
              {text}
            </a>
          ))}
        </div>
      )}
      {showContact && (
        <div className="flex flex-wrap justify-center gap-6 mb-4">
          <span>地址：北京市朝阳区</span>
          <span>电话：400-123-4567</span>
          <span>邮箱：support@petshop.com</span>
        </div>
      )}
      <div>
        {currentYear} {copyright} 版权所有 | 京 ICP 备 12345678 号
      </div>
    </footer>
  )
}

export default Footer
