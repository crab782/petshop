import * as React from 'react'
import { cn } from '@/lib/utils'
import {
  Card as UICard,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from './ui/Card'

export interface CardProps {
  title: string
  description?: string
  icon?: string
  image?: string
  buttonText?: string
  buttonLink?: string
  className?: string
}

/** 对应 Vue components/Card.vue： props 直传，插槽内容为固定结构 */
export function Card({
  title,
  description = '',
  icon = '',
  image = '',
  buttonText = '了解详情',
  buttonLink = '#',
  className,
}: CardProps) {
  return (
    <UICard
      className={cn(
        'group transition-all duration-300 hover:-translate-y-1 hover:shadow-lg cursor-pointer',
        className
      )}
    >
      {(icon || image) && (
        <CardHeader className="p-0">
          {icon ? (
            <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mb-4 mx-6 mt-6">
              <i className={cn(icon, 'text-primary text-2xl')} />
            </div>
          ) : (
            <img src={image} alt="" className="w-full h-48 object-cover rounded-t-lg" />
          )}
        </CardHeader>
      )}

      <CardContent className={cn((icon || image) && 'pt-0')}>
        <CardTitle className="text-xl mb-3">{title}</CardTitle>
        {description && <CardDescription className="text-base">{description}</CardDescription>}
      </CardContent>

      {buttonLink && (
        <CardFooter className="pt-0">
          <a
            href={buttonLink}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-white ring-offset-background transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            {buttonText}
          </a>
        </CardFooter>
      )}
    </UICard>
  )
}

export { CardHeader, CardTitle, CardDescription, CardContent, CardFooter }
