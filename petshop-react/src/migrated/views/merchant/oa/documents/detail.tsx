// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/oa/documents/detail.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted } from '@/migration/compat'
import { getRoute, getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { ArrowLeft, Download, Check } from '@/migration/compat/icons'
import type { Document, DocumentReadRecord } from '@/api/oa'
import { getDocumentById, markDocumentAsRead, getDocumentReadRecords } from '@/api/oa'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export const Detail = DetailPage
export default function DetailPage() {
  const __vm = useCompatSetup(() => {
const route = getRoute()
const router = getRouter()

// 加载状态
const loading = ref(false)

// 公文详情
const document = ref<Document | null>(null)

// 阅读记录
const readRecords = ref<DocumentReadRecord[]>([])

// 是否已读
const isRead = ref(false)

// 获取公文详情
const getDocumentDetail = async () => {
  const id = route.query.id as string
  if (!id) {
    toast.error('公文 ID 不能为空')
    router.back()
    return
  }

  loading.value = true
  try {
    document.value = await getDocumentById(Number(id))
    // 标记为已读
    await markDocumentAsRead(Number(id))
    isRead.value = true
  } catch (error) {
    console.error('获取公文详情失败:', error)
  } finally {
    loading.value = false
  }
}

// 获取阅读记录
const getReadRecords = async () => {
  const id = route.query.id as string
  if (!id) return

  try {
    readRecords.value = await getDocumentReadRecords(Number(id))
  } catch (error) {
    console.error('获取阅读记录失败:', error)
  }
}

// 返回列表
const goBack = () => {
  router.back()
}

// 格式化日期
const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN')
}

// 获取类型名称
const getTypeName = (type: string) => {
  const types: Record<string, string> = {
    notice: '通知',
    announcement: '公告',
    policy: '政策',
    report: '报告',
    other: '其他'
  }
  return types[type] || type
}

// 获取状态名称
const getStatusName = (status: string) => {
  const statusMap: Record<string, string> = {
    draft: '草稿',
    published: '已发布',
    archived: '已归档'
  }
  return statusMap[status] || status
}

// 获取状态样式类
const getStatusClass = (status: string) => {
  const classMap: Record<string, string> = {
    draft: 'bg-gray-100 text-gray-800',
    published: 'bg-green-100 text-green-800',
    archived: 'bg-yellow-100 text-yellow-800'
  }
  return classMap[status] || ''
}

onMounted(() => {
  getDocumentDetail()
  getReadRecords()
})

    return { __jsx: () => (
<div className={"vs-bhru82 document-detail p-6"}><div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null</div>
    ) }
  })
  return __vm.__jsx()
}
