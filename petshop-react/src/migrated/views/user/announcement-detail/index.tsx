// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/announcement-detail/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted, computed } from '@/migration/compat'
import { useRoute, useRouter } from '@/migration/compat/router'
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
const route = useRoute()
const router = useRouter()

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
{loading.value ? (<Card ><CardContent className={"pt-6"}><div className={"space-y-4"}><Skeleton className={"h-8 w-3/4"} />
<div className={"flex gap-4"}><Skeleton className={"h-4 w-24"} />
<Skeleton className={"h-4 w-24"} />
<Skeleton className={"h-4 w-24"} /></div>
<Skeleton className={"h-4 w-full"} />
<Skeleton className={"h-4 w-full"} />
<Skeleton className={"h-4 w-2/3"} /></div></CardContent></Card>) : ((announcement.value ? (<Card ><CardHeader className={"border-b"}><div className={"space-y-4"}><div className={"flex items-start justify-between gap-4"}><CardTitle className={"text-2xl"}>{announcement.value?.title}</CardTitle>
<Badge className={cn("", getTypeColor(announcement.value?.type))}>{getTypeLabel(announcement.value?.type)}</Badge></div>
<div className={"flex flex-wrap items-center gap-6 text-sm text-muted-foreground"}><div className={"flex items-center gap-2"}><User className={"h-4 w-4"} />
<span >{announcement.value?.author || '系统管理员'}</span></div>
<div className={"flex items-center gap-2"}><Calendar className={"h-4 w-4"} />
<span >{formatDate(announcement.value?.publishTime || announcement.value?.createdAt)}</span></div>
<div className={"flex items-center gap-2"}><Eye className={"h-4 w-4"} />
<span >{announcement.value?.viewCount || 0}
 次浏览</span></div>
{announcement.value?.tags && announcement.value?.tags.length ? (<div className={"flex items-center gap-2"}><Tag className={"h-4 w-4"} />
<div className={"flex gap-1"}>{(announcement.value?.tags)?.map((tag) => (<Badge className={"text-xs"} key={tag} variant={"outline"}>{tag}</Badge>))}</div></div>) : null}</div></div></CardHeader>
<CardContent className={"pt-6"}><div className={"prose prose-sm max-w-none dark:prose-invert"}><div className={"announcement-content"} /></div>
{announcement.value?.attachments && announcement.value?.attachments.length ? (<div className={"mt-8 pt-6 border-t"}><h3 className={"text-lg font-semibold mb-4"}>附件下载</h3>
<div className={"space-y-2"}>{(announcement.value?.attachments)?.map((attachment) => (<a className={"flex items-center gap-2 p-3 border rounded-lg hover:bg-muted/50 transition-colors"} key={attachment.id} href={attachment.url} download={true}><svg className={"h-5 w-5 text-muted-foreground"} fill={"none"} stroke={"currentColor"} viewBox={"0 0 24 24"}><path strokeLinecap={"round"} strokeLinejoin={"round"} strokeWidth={"2"} d={"M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"} /></svg>
<span className={"flex-1"}>{attachment.name}</span>
<span className={"text-sm text-muted-foreground"}>{attachment.size}</span></a>))}</div></div>) : null}</CardContent></Card>) : (<Card ><CardContent className={"pt-6"}><div className={"text-center py-12"}><p className={"text-muted-foreground"}>公告不存在或已被删除</p>
<Button className={"mt-4"} variant={"outline"} onClick={handleBack}> 返回列表 </Button></div></CardContent></Card>)))}
{announcement.value ? (<Card ><CardHeader className={"border-b"}><div className={"space-y-4"}><div className={"flex items-start justify-between gap-4"}><CardTitle className={"text-2xl"}>{announcement.value?.title}</CardTitle>
<Badge className={cn("", getTypeColor(announcement.value?.type))}>{getTypeLabel(announcement.value?.type)}</Badge></div>
<div className={"flex flex-wrap items-center gap-6 text-sm text-muted-foreground"}><div className={"flex items-center gap-2"}><User className={"h-4 w-4"} />
<span >{announcement.value?.author || '系统管理员'}</span></div>
<div className={"flex items-center gap-2"}><Calendar className={"h-4 w-4"} />
<span >{formatDate(announcement.value?.publishTime || announcement.value?.createdAt)}</span></div>
<div className={"flex items-center gap-2"}><Eye className={"h-4 w-4"} />
<span >{announcement.value?.viewCount || 0}
 次浏览</span></div>
{announcement.value?.tags && announcement.value?.tags.length ? (<div className={"flex items-center gap-2"}><Tag className={"h-4 w-4"} />
<div className={"flex gap-1"}>{(announcement.value?.tags)?.map((tag) => (<Badge className={"text-xs"} key={tag} variant={"outline"}>{tag}</Badge>))}</div></div>) : null}</div></div></CardHeader>
<CardContent className={"pt-6"}><div className={"prose prose-sm max-w-none dark:prose-invert"}><div className={"announcement-content"} /></div>
{announcement.value?.attachments && announcement.value?.attachments.length ? (<div className={"mt-8 pt-6 border-t"}><h3 className={"text-lg font-semibold mb-4"}>附件下载</h3>
<div className={"space-y-2"}>{(announcement.value?.attachments)?.map((attachment) => (<a className={"flex items-center gap-2 p-3 border rounded-lg hover:bg-muted/50 transition-colors"} key={attachment.id} href={attachment.url} download={true}><svg className={"h-5 w-5 text-muted-foreground"} fill={"none"} stroke={"currentColor"} viewBox={"0 0 24 24"}><path strokeLinecap={"round"} strokeLinejoin={"round"} strokeWidth={"2"} d={"M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"} /></svg>
<span className={"flex-1"}>{attachment.name}</span>
<span className={"text-sm text-muted-foreground"}>{attachment.size}</span></a>))}</div></div>) : null}</CardContent></Card>) : (<Card ><CardContent className={"pt-6"}><div className={"text-center py-12"}><p className={"text-muted-foreground"}>公告不存在或已被删除</p>
<Button className={"mt-4"} variant={"outline"} onClick={handleBack}> 返回列表 </Button></div></CardContent></Card>)}
null
{announcement.value ? (<div className={"flex justify-between"}><Button variant={"outline"} disabled={!announcement.value.prevId} onClick={(e) => { router.push(`/user/announcements/${announcement.prevId}`) }}><ChevronLeft className={"h-4 w-4 mr-2"} />
 上一篇 </Button>
<Button variant={"outline"} disabled={!announcement.value.nextId} onClick={(e) => { router.push(`/user/announcements/${announcement.nextId}`) }}> 下一篇 
<ChevronRight className={"h-4 w-4 ml-2"} /></Button></div>) : null}</div>
    ) }
  })
  return __vm.__jsx()
}
