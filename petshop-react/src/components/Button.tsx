import * as React from 'react'
import { cn } from '@/lib/utils'
import { Button as UIButton, type ButtonProps as UIButtonProps } from './ui/Button'

type ButtonType = 'primary' | 'secondary' | 'outline' | 'text'
type ButtonSize = 'small' | 'medium' | 'large'

export interface ButtonProps extends Omit<UIButtonProps, 'type' | 'size' | 'variant'> {
  type?: ButtonType
  size?: ButtonSize
  round?: boolean
  fullWidth?: boolean
  loading?: boolean
  disabled?: boolean
  htmlType?: 'button' | 'submit' | 'reset'
}

const variantMap: Record<ButtonType, 'default' | 'secondary' | 'outline' | 'ghost'> = {
  primary: 'default',
  secondary: 'secondary',
  outline: 'outline',
  text: 'ghost',
}

const sizeMap: Record<ButtonSize, 'sm' | 'default' | 'lg'> = {
  small: 'sm',
  medium: 'default',
  large: 'lg',
}

/** 对应 Vue components/Button.vue：click emit → onClick，<slot /> → children */
export function Button({
  type = 'primary',
  size = 'medium',
  round = false,
  fullWidth = false,
  loading = false,
  disabled = false,
  htmlType = 'button',
  className,
  onClick,
  children,
  ...props
}: ButtonProps) {
  const customClasses = cn(
    { 'rounded-full': round, 'w-full': fullWidth },
    type === 'primary' && 'bg-green-600 text-white hover:bg-green-700',
    type === 'secondary' && 'bg-orange-500 text-white hover:bg-orange-600',
    type === 'outline' && 'border-green-600 text-green-600 hover:bg-green-600 hover:text-white',
    type === 'text' && 'text-green-600 hover:bg-green-50',
    className
  )

  return (
    <UIButton
      type={htmlType}
      variant={variantMap[type]}
      size={sizeMap[size]}
      disabled={disabled || loading}
      loading={loading}
      className={customClasses}
      onClick={(event) => {
        if (!loading && !disabled) onClick?.(event)
      }}
      {...props}
    >
      {children}
    </UIButton>
  )
}
