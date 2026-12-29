import React from 'react'
import { PawPrint, Package } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { cn } from '@/lib/utils'

export type ProductType = 'live_pet' | 'pet_supplies'
export type ProductTypeTagValue = ProductType | 'regular'

export interface ProductTypeTagProps {
  type: ProductTypeTagValue
  className?: string
  style?: React.CSSProperties
}

const tagConfig: Record<ProductTypeTagValue, {
  text: string
  icon: React.ComponentType<{ className?: string }>
  className: string
}> = {
  live_pet: {
    text: '活体宠物',
    icon: PawPrint,
    className: 'bg-amber-500 text-white hover:bg-amber-600 border-transparent',
  },
  pet_supplies: {
    text: '宠物周边',
    icon: Package,
    className: 'bg-emerald-500 text-white hover:bg-emerald-600 border-transparent',
  },
  regular: {
    text: '宠物周边',
    icon: Package,
    className: 'bg-emerald-500 text-white hover:bg-emerald-600 border-transparent',
  },
}

export const ProductTypeTag: React.FC<ProductTypeTagProps> = ({ type, className, style }) => {
  const config = tagConfig[type] || tagConfig.pet_supplies
  const Icon = config.icon

  return (
    <Badge
      className={cn('inline-flex items-center gap-1 px-3 py-1 font-medium', config.className, className)}
      style={style}
    >
      <Icon className="h-3.5 w-3.5" />
      <span className="text-xs">{config.text}</span>
    </Badge>
  )
}

export default ProductTypeTag
