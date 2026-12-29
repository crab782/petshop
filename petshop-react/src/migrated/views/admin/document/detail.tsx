// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/document/detail.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import {
  getDocumentDetail,
  getReadStats,
  getReadRecords,
  readDocument,
  type Document,
  type DocumentReadRecord
} from '@/api/admin/oa'
import { getRoute, getRouter } from '@/migration/compat/router'
import { ArrowLeft, Download, Users, BookOpen, FileText } from '@/migration/compat/icons'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { RouterLinkCompat } from '@/migration/compat/jsx'



export const Detail = DetailPage
export default function DetailPage() {
  const __vm = useCompatSetup(() => {
const route = getRoute()
const router = getRouter()

const loading = ref(false)
const document = ref<Document | null>(null)
const readStats = ref<any>(null)
const readRecords = ref<DocumentReadRecord[]>([])
const activeTab = ref('info')

const typeMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  notice: { label: '通知', variant: 'default' },
  announcement: { label: '公告', variant: 'default' },
  policy: { label: '制度', variant: 'outline' },
  report: { label: '报告', variant: 'secondary' },
  circular: { label: '通报', variant: 'secondary' },
  decision: { label: '决定', variant: 'destructive' },
  other: { label: '其他', variant: 'secondary' }
}

const statusMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  draft: { label: '草稿', variant: 'secondary' },
  pending: { label: '待发布', variant: 'outline' },
  published: { label: '已发布', variant: 'default' },
  archived: { label: '已归档', variant: 'secondary' },
  withdrawn: { label: '已撤回', variant: 'destructive' }
}

const secretLevelMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  public: { label: '公开', variant: 'secondary' },
  internal: { label: '内部', variant: 'secondary' },
  confidential: { label: '机密', variant: 'outline' },
  secret: { label: '秘密', variant: 'destructive' },
  top_secret: { label: '绝密', variant: 'destructive' }
}

const priorityMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  normal: { label: '普通', variant: 'secondary' },
  urgent: { label: '紧急', variant: 'outline' },
  very_urgent: { label: '特急', variant: 'destructive' }
}

const loadDocument = async () => {
  const id = route.query.id as string
  if (!id) {
    toast.error('公文 ID 不能为空')
    router.back()
    return
  }

  loading.value = true
  try {
    const data = await getDocumentDetail(parseInt(id))
    document.value = data
    
    await readDocument(parseInt(id))
    
    loadStats(parseInt(id))
    loadReadRecords(parseInt(id))
  } catch (error) {
    toast.error('加载公文详情失败')
  } finally {
    loading.value = false
  }
}

const loadStats = async (id: number) => {
  try {
    readStats.value = await getReadStats(id)
  } catch (error) {
    console.error('加载统计数据失败', error)
  }
}

const loadReadRecords = async (id: number) => {
  try {
    const response = await getReadRecords(id, { page: 1, pageSize: 100 })
    readRecords.value = response.data
  } catch (error) {
    console.error('加载阅读记录失败', error)
  }
}

const handleBack = () => {
  router.back()
}

const handleEdit = () => {
  if (document.value) {
    router.push({ path: '/admin/document/create', query: { id: document.value.id } })
  }
}

const handleDownload = () => {
  toast.info('下载功能开发中')
}

const formatFileSize = (bytes: number) => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
}

onMounted(() => {
  loadDocument()
})

    return { __jsx: () => (
<div className={"vs-ywj2l1 p-5"}><div className={"flex items-center gap-2 text-sm text-muted-foreground mb-4"}><RouterLinkCompat className={"hover:text-foreground"} to={"/admin/dashboard"}>首页</RouterLinkCompat>
<span >/</span>
<RouterLinkCompat className={"hover:text-foreground"} to={"/admin/document"}>公文管理</RouterLinkCompat>
<span >/</span>
<span className={"text-foreground"}>公文详情</span></div>
<Card ><CardHeader ><div className={"flex justify-between items-center"}><Button variant={"outline"} onClick={handleBack}><ArrowLeft className={"w-4 h-4 mr-2"} />
 返回 </Button>
<div className={"flex gap-2"}><Button variant={"default"} onClick={handleEdit}> 编辑 </Button>
<Button className={"bg-green-600 hover:bg-green-700"} variant={"default"} onClick={handleDownload}><Download className={"w-4 h-4 mr-2"} />
 下载 </Button></div></div></CardHeader>
<CardContent ><div className={"text-center py-10 text-gray-500"}>加载中...</div>
null</CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
