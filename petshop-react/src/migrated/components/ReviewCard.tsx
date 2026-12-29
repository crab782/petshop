// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ReviewCard.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { Star } from '@/migration/compat/icons'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import { Avatar } from '@/components/ui/avatar'
import { withDefaults, defineProps } from '@/migration/compat'


export const ReviewCard = ReviewCardPage
export default function ReviewCardPage() {
  const __vm = useCompatSetup(() => {
interface Props {
  name: string
  avatar?: string
  rating?: number
  date: string
  content: string
  serviceType: string
}

const props = withDefaults(defineProps<Props>(), {
  avatar: '',
  rating: 5
})

    return { __jsx: () => (
<Card className={"vs-gn0zle transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5"}><CardHeader className={"pb-3"}><div className={"flex items-start justify-between"}><div className={"flex items-center gap-3"}><Avatar src={props.avatar} alt={`${props.name}的头像`}><span className={"text-sm font-medium text-muted-foreground"}>{props.name.charAt(0)}</span></Avatar>
<div ><h4 className={"font-semibold text-foreground"}>{props.name}</h4>
<div className={"flex items-center gap-0.5"}>{(5)?.map((i) => (<Star key={i} size={14} className={cn("", i <= props.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300')} />))}</div></div></div>
<span className={"text-sm text-muted-foreground"}>{props.date}</span></div></CardHeader>
<CardContent ><p className={"text-muted-foreground mb-3"}>{props.content}</p>
<div className={"text-sm text-muted-foreground"}> 服务类型：
{props.serviceType}</div></CardContent></Card>
    ) }
  })
  return __vm.__jsx()
}
