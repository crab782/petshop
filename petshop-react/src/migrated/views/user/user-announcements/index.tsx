// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/user-announcements/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, computed, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Search, Clock, Check, Loader2 } from '@/migration/compat/icons'
import { getAnnouncements, getAnnouncementById } from '@/api/announcement'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
interface Announcement {
  id: number
  title: string
  content: string
  publishTime: string
  category?: string
  summary?: string
}

const loading = ref(false)
const announcementList = ref<Announcement[]>([])
const searchKeyword = ref('')
const selectedCategory = ref('all')
const dialogVisible = ref(false)
const currentAnnouncement = reactive<Announcement>({
  id: 0,
  title: '',
  content: '',
  publishTime: ''
})

const readAnnouncements = ref<Set<number>>(new Set())

const categories = [
  { label: '全部', value: 'all' },
  { label: '系统公告', value: 'system' },
  { label: '活动通知', value: 'activity' },
  { label: '服务更新', value: 'update' },
  { label: '其他', value: 'other' }
]

const filteredList = computed(() => {
  let list = announcementList.value

  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    list = list.filter(item =>
      item.title.toLowerCase().includes(keyword) ||
      (item.content && item.content.toLowerCase().includes(keyword))
    )
  }

  if (selectedCategory.value !== 'all') {
    list = list.filter(item => item.category === selectedCategory.value)
  }

  return list
})

const fetchAnnouncements = async () => {
  try {
    loading.value = true
    const res = await getAnnouncements()
    announcementList.value = (res || []).map((item: any) => ({
      ...item,
      summary: item.content ? item.content.substring(0, 100) + (item.content.length > 100 ? '...' : '') : '',
      category: item.category || 'other'
    }))
    loadReadStatus()
  } catch (error: unknown) {
    const err = error as Error
    toast.error(err.message || '获取公告列表失败')
  } finally {
    loading.value = false
  }
}

const loadReadStatus = () => {
  const stored = localStorage.getItem('readAnnouncements')
  if (stored) {
    try {
      const parsed = JSON.parse(stored)
      readAnnouncements.value = new Set(parsed)
    } catch {
      readAnnouncements.value = new Set()
    }
  }
}

const saveReadStatus = () => {
  localStorage.setItem('readAnnouncements', JSON.stringify([...readAnnouncements.value]))
}

const handleViewDetail = async (row: Announcement) => {
  try {
    const detailRes = await getAnnouncementById(row.id) as any
    const detail = detailRes.data || detailRes
    currentAnnouncement.id = detail.id
    currentAnnouncement.title = detail.title
    currentAnnouncement.content = detail.content
    currentAnnouncement.publishTime = detail.publishTime
    currentAnnouncement.category = detail.category || 'other'

    readAnnouncements.value.add(row.id)
    saveReadStatus()

    dialogVisible.value = true
  } catch {
    currentAnnouncement.id = row.id
    currentAnnouncement.title = row.title
    currentAnnouncement.content = row.content
    currentAnnouncement.publishTime = row.publishTime
    currentAnnouncement.category = row.category

    readAnnouncements.value.add(row.id)
    saveReadStatus()

    dialogVisible.value = true
  }
}

const handleSearch = () => {
}

const handleCategoryChange = () => {
}

const isRead = (id: number) => {
  return readAnnouncements.value.has(id)
}

const getCategoryLabel = (value: string) => {
  const cat = categories.find(c => c.value === value)
  return cat ? cat.label : '其他'
}

const getCategoryType = (value: string) => {
  const typeMap: Record<string, string> = {
    system: 'bg-red-100 text-red-800',
    activity: 'bg-yellow-100 text-yellow-800',
    update: 'bg-green-100 text-green-800',
    other: 'bg-gray-100 text-gray-800'
  }
  return typeMap[value] || 'bg-gray-100 text-gray-800'
}

onMounted(() => {
  fetchAnnouncements()
})

    return { __jsx: () => (
<div className={"vs-m6stb user-announcements max-w-[1000px] mx-auto"}><h1 className={"page-title text-2xl font-bold text-gray-800 m-0 mb-6"}>平台公告</h1>
<Card className={"filter-card mb-4"}><CardContent className={"p-4"}><div className={"filter-row flex items-center flex-wrap gap-3"}><div className={"relative"}><Input className={"w-[300px] pl-9"} value={searchKeyword.value ?? ''} onChange={(e) => { searchKeyword.value = e.target?.value ?? e }} placeholder={"搜索公告标题或内容"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} />
<Search className={"absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"} /></div>
<Select value={selectedCategory.value} onValueChange={(v) => { selectedCategory.value = v }} onValueChange={(v) => { handleCategoryChange }}><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"公告分类"} /></SelectTrigger>
<SelectContent >{(categories)?.map((cat) => (<SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>))}</SelectContent></Select></div></CardContent></Card>
<Card className={"list-card mb-6"}><CardHeader className={"pb-0"}><div className={"card-header flex justify-between items-center"}><span className={"font-medium"}>公告列表</span>
<span className={"total-count text-sm text-gray-500"}>共 
{filteredList.value?.length}
 条公告</span></div></CardHeader>
<CardContent className={"p-4"}>{loading.value ? (<div className={"flex justify-center py-8"}><Loader2 className={"w-8 h-8 animate-spin text-green-500"} /></div>) : ((filteredList.value?.length === 0 ? (<div className={"text-center py-8 text-gray-500"}> 暂无公告 </div>) : (<div className={"announcement-list min-h-[200px]"}>{(filteredList.value)?.map((item) => (<div key={item.id} onClick={(e) => { handleViewDetail(item) }} className={cn("announcement-item p-4 border-b border-gray-100 cursor-pointer transition-colors last:border-b-0 hover:bg-gray-50", { 'opacity-70': isRead(item.id) })}><div className={"announcement-main flex flex-col gap-2"}><div className={"announcement-header flex justify-between items-center gap-3"}><span className={"announcement-title text-base font-medium text-gray-800 flex items-center gap-2 flex-1"}>{!isRead(item.id) ? (<span className={"w-2 h-2 rounded-full bg-blue-500"} />) : null}
 
{item.title}</span>
<Badge className={cn("text-xs", getCategoryType(item.category || 'other'))}>{getCategoryLabel(item.category || 'other')}</Badge></div>
<div className={"announcement-summary text-sm text-gray-600 leading-relaxed overflow-hidden text-ellipsis line-clamp-2"}>{item.summary}</div>
<div className={"announcement-footer flex justify-between items-center text-xs text-gray-500"}><span className={"publish-time flex items-center gap-1"}><Clock className={"w-3 h-3"} />
 
{item.publishTime}</span>
{isRead(item.id) ? (<span className={"read-status flex items-center gap-1 text-green-500"}><Check className={"w-3 h-3"} />
 已读 </span>) : null}</div></div></div>))}</div>)))}
{filteredList.value?.length === 0 ? (<div className={"text-center py-8 text-gray-500"}> 暂无公告 </div>) : (<div className={"announcement-list min-h-[200px]"}>{(filteredList.value)?.map((item) => (<div key={item.id} onClick={(e) => { handleViewDetail(item) }} className={cn("announcement-item p-4 border-b border-gray-100 cursor-pointer transition-colors last:border-b-0 hover:bg-gray-50", { 'opacity-70': isRead(item.id) })}><div className={"announcement-main flex flex-col gap-2"}><div className={"announcement-header flex justify-between items-center gap-3"}><span className={"announcement-title text-base font-medium text-gray-800 flex items-center gap-2 flex-1"}>{!isRead(item.id) ? (<span className={"w-2 h-2 rounded-full bg-blue-500"} />) : null}
 
{item.title}</span>
<Badge className={cn("text-xs", getCategoryType(item.category || 'other'))}>{getCategoryLabel(item.category || 'other')}</Badge></div>
<div className={"announcement-summary text-sm text-gray-600 leading-relaxed overflow-hidden text-ellipsis line-clamp-2"}>{item.summary}</div>
<div className={"announcement-footer flex justify-between items-center text-xs text-gray-500"}><span className={"publish-time flex items-center gap-1"}><Clock className={"w-3 h-3"} />
 
{item.publishTime}</span>
{isRead(item.id) ? (<span className={"read-status flex items-center gap-1 text-green-500"}><Check className={"w-3 h-3"} />
 已读 </span>) : null}</div></div></div>))}</div>)}
null</CardContent></Card>
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }}><DialogContent className={"max-w-[700px]"}><DialogHeader ><DialogTitle >公告详情</DialogTitle></DialogHeader>
<div className={"announcement-detail py-2"}><div className={"detail-header text-center mb-4"}><Badge className={cn("text-xs mb-3", getCategoryType(currentAnnouncement.category || 'other'))}>{getCategoryLabel(currentAnnouncement.category || 'other')}</Badge>
<h2 className={"detail-title text-xl font-bold text-gray-800 my-3"}>{currentAnnouncement.title}</h2>
<div className={"detail-time text-sm text-gray-500 flex items-center justify-center gap-1"}><Clock className={"w-4 h-4"} />
 发布时间：
{currentAnnouncement.publishTime}</div></div>
<hr className={"border-gray-200 my-4"} />
<div className={"detail-content text-sm text-gray-600 leading-relaxed whitespace-pre-wrap px-4"}>{currentAnnouncement.content}</div></div>
<DialogFooter ><Button onClick={(e) => { dialogVisible.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
