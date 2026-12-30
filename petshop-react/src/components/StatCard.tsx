import * as React from 'react'
import { cn } from '@/lib/utils'

export interface StatCardProps {
  variant?: 'admin' | 'merchant'
  title: string
  value?: string
  subtitle?: string
  icon?: string
  iconColor?: string
  buttonText?: string
  buttonLink?: string
  onButtonClick?: () => void
  className?: string
}

const iconColorStyles: Record<string, { bg: React.CSSProperties; color: string }> = {
  primary: { bg: { backgroundColor: 'rgba(76, 175, 80, 0.2)' }, color: '#4CAF50' },
  secondary: { bg: { backgroundColor: 'rgba(255, 152, 0, 0.2)' }, color: '#FF9800' },
  green: { bg: { backgroundColor: '#f0f9ff' }, color: '#10b981' },
  blue: { bg: { backgroundColor: '#dbeafe' }, color: '#3b82f6' },
}

/** 对应 Vue AdminCard.vue / MerchantCard.vue：button-click emit → onButtonClick */
export function StatCard({
  variant = 'admin',
  title,
  value = '',
  subtitle = '',
  icon = '',
  iconColor = 'primary',
  buttonText = '',
  buttonLink = '',
  onButtonClick,
  className,
}: StatCardProps) {
  void buttonLink
  const palette = iconColorStyles[iconColor]
  const cardClass = variant === 'admin' ? 'admin-card' : 'merchant-card'

  return (
    <div
      className={cn(
        cardClass,
        'card-hover bg-white rounded-lg shadow-md p-6',
        className
      )}
      style={{
        borderRadius: '8px',
        transition: 'all 0.3s ease',
        backgroundColor: '#ffffff',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
      }}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-700">{title}</h3>
        <div
          className="w-12 h-12 rounded-full flex items-center justify-center"
          style={palette?.bg}
        >
          <i className={cn(icon, 'text-2xl')} style={{ color: palette?.color }} />
        </div>
      </div>

      {value && <p className="text-3xl font-bold text-dark">{value}</p>}
      {subtitle && <p className="text-gray-600 mt-2">{subtitle}</p>}

      {buttonText && (
        <button
          type="button"
          className="mt-4 bg-primary text-white px-4 py-2 rounded-lg hover:bg-opacity-90 transition"
          style={{ transition: 'all 0.3s ease' }}
          onClick={onButtonClick}
        >
          {buttonText}
        </button>
      )}
    </div>
  )
}

export function AdminCard(props: Omit<StatCardProps, 'variant'>) {
  return <StatCard variant="admin" {...props} />
}

export function MerchantCard(props: Omit<StatCardProps, 'variant'>) {
  return <StatCard variant="merchant" {...props} />
}
