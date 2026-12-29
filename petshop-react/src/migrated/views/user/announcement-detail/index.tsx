// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/announcement-detail/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted, computed } from '@/migration/compat'
import { getRoute, getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { ArrowLeft, Calendar, User, Eye, Tag, ChevronLeft, ChevronRight } from '@/migration/compat/icons'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const route = getRoute()
const router = getRouter()

const loading = ref(false)
const announcement = ref<any>(null)

const announcementId = computed(() => route.params.id as string)

const fetchAnnouncement = async () => {
  if (!announcementId.value) return
  
  loading.value = true
  try {
    const response = await fetch(`/api/user/announcements/${announcementId.value}`)
    if (!response.ok) throw new Error('获取公告详情失败')
    const data = await response.json()
    if (data.code === 200 && data.data) {
      announcement.value = data.data
    }
  } catch (error) {
    toast.error('获取公告详情失败')
    console.error('Error fetching announcement:', error)
  } finally {
    loading.value = false
  }
}

const handleBack = () => {
  router.back()
}

const getTypeColor = (type: string) => {
  const colorMap: Record<string, string> = {
    'system': 'bg-red-100 text-red-800',
    'activity': 'bg-green-100 text-green-800',
    'notice': 'bg-blue-100 text-blue-800',
    'update': 'bg-purple-100 text-purple-800'
  }
  return colorMap[type] || 'bg-gray-100 text-gray-800'
}

const getTypeLabel = (type: string) => {
  const labelMap: Record<string, string> = {
    'system': '系统公告',
    'activity': '活动公告',
    'notice': '通知公告',
    'update': '更新公告'
  }
  return labelMap[type] || type
}

const formatDate = (date: string) => {
  if (!date) return ''
  return new Date(date).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

onMounted(() => {
  fetchAnnouncement()
})

    return { __jsx: () => (
<div className={"vs-1j1r7a announcement-detail-page space-y-6"}><div className={"flex items-center gap-4"}><Button variant={"ghost"} size={"sm"} onClick={handleBack}><ArrowLeft className={"h-4 w-4 mr-2"} />
 返回 </Button></div>
<Card ><CardContent className={"pt-6"}><div className={"space-y-4"}><Skeleton className={"h-8 w-3/4"} />
<div className={"flex gap-4"}><Skeleton className={"h-4 w-24"} />
<Skeleton className={"h-4 w-24"} />
<Skeleton className={"h-4 w-24"} /></div>
<Skeleton className={"h-4 w-full"} />
<Skeleton className={"h-4 w-full"} />
<Skeleton className={"h-4 w-2/3"} /></div></CardContent></Card>
null
null
<div className={"flex justify-between"}><Button variant={"outline"} disabled={!announcement.value?.prevId} onClick={(e) => { router.push(`/user/announcements/${announcement.prevId}`) }}><ChevronLeft className={"h-4 w-4 mr-2"} />
 上一篇 </Button>
<Button variant={"outline"} disabled={!announcement.value?.nextId} onClick={(e) => { router.push(`/user/announcements/${announcement.nextId}`) }}> 下一篇 
<ChevronRight className={"h-4 w-4 ml-2"} /></Button></div></div>
    ) }
  })
  return __vm.__jsx()
}
