// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/service-templates/detail.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, computed, onMounted } from '@/migration/compat'
import { getRoute, getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { ArrowLeft, Edit, Copy, Eye, Trash2, Store, Stethoscope, GraduationCap, Home, Camera, HelpCircle } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  getServiceTemplateDetail,
  getServiceTemplateUsageStats,
  deleteServiceTemplate,
  toggleServiceTemplate,
  copyServiceTemplate
} from '@/api/serviceTemplate'
import type { Component } from '@/migration/compat'

export const Detail = DetailPage
export default function DetailPage() {
  const __vm = useCompatSetup(() => {
interface ServiceItem {
  name: string
  description: string
  price: number
  duration: number
  sort: number
}

interface TemplateData {
  id: number | string
  name: string
  description: string
  category: string
  status: 'enabled' | 'disabled'
  serviceItems: ServiceItem[]
  serviceItemCount: number
  usageCount: number
  createdAt: string
  updatedAt: string
}

interface UsageStats {
  usageCount: number
  serviceCount: number
  merchantCount: number
  lastUsedAt: string
  merchants: Array<{
    merchantName: string
    serviceCount: number
    appliedAt: string
  }>
}

const route = getRoute()
const router = getRouter()
const loading = ref(false)
const previewVisible = ref(false)

const templateData = reactive<TemplateData>({
  id: '',
  name: '',
  description: '',
  category: '',
  status: 'enabled',
  serviceItems: [],
  serviceItemCount: 0,
  usageCount: 0,
  createdAt: '',
  updatedAt: ''
})

const usageStats = reactive<UsageStats>({
  usageCount: 0,
  serviceCount: 0,
  merchantCount: 0,
  lastUsedAt: '',
  merchants: []
})

const totalDuration = computed(() => {
  return templateData.serviceItems.reduce((sum, item) => sum + item.duration, 0)
})

const totalPrice = computed(() => {
  return templateData.serviceItems.reduce((sum, item) => sum + item.price, 0)
})

const categoryMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning'; icon: Component; color: string }> = {
  grooming: { label: '宠物美容', variant: 'default', icon: Store, color: '#3b82f6' },
  medical: { label: '宠物医疗', variant: 'destructive', icon: Stethoscope, color: '#ef4444' },
  training: { label: '宠物训练', variant: 'warning', icon: GraduationCap, color: '#f59e0b' },
  boarding: { label: '宠物寄养', variant: 'secondary', icon: Home, color: '#6b7280' },
  photography: { label: '宠物摄影', variant: 'success', icon: Camera, color: '#22c55e' },
  other: { label: '其他', variant: 'outline', icon: HelpCircle, color: '#6b7280' }
}

const getCategoryLabel = (category: string): string => {
  return categoryMap[category]?.label || category
}

const getCategoryVariant = (category: string): 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning' => {
  return categoryMap[category]?.variant || 'outline'
}

const getCategoryIcon = (category: string): Component => {
  return categoryMap[category]?.icon || HelpCircle
}

const getCategoryColor = (category: string): string => {
  return categoryMap[category]?.color || '#6b7280'
}

const formatDate = (dateString: string): string => {
  if (!dateString) return '暂无数据'
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const formatRelativeTime = (dateString: string): string => {
  if (!dateString) return '暂无数据'
  const date = new Date(dateString)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  
  if (days === 0) return '今天'
  if (days === 1) return '1 天前'
  if (days < 7) return `${days}天前`
  if (days < 30) return `${Math.floor(days / 7)}周前`
  if (days < 365) return `${Math.floor(days / 30)}月前`
  return `${Math.floor(days / 365)}年前`
}

const formatDuration = (minutes: number): string => {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  if (hours > 0) {
    return `${hours}小时${mins}分钟`
  }
  return `${mins}分钟`
}

const loadTemplateDetail = async () => {
  loading.value = true
  try {
    const res = await getServiceTemplateDetail(route.query.id)
    const data = res.data
    
    Object.assign(templateData, data)
  } catch (error) {
    toast.error('加载模板详情失败')
  } finally {
    loading.value = false
  }
}

const loadUsageStats = async () => {
  try {
    const res = await getServiceTemplateUsageStats(route.query.id)
    const data = res.data
    Object.assign(usageStats, data)
  } catch (error) {
    console.error('加载使用统计失败', error)
  }
}

const handleBack = () => {
  router.back()
}

const handleEditTemplate = () => {
  router.push(`/admin/service-templates/edit?id=${templateData.id}`)
}

const handleCopyTemplate = async () => {
  if (!confirm('确定要复制该模板吗？')) return
  
  try {
    await copyServiceTemplate(templateData.id)
    toast.success('复制成功')
  } catch (error: any) {
    toast.error('复制失败')
  }
}

const handlePreview = () => {
  previewVisible.value = true
}

const handleToggleStatus = async () => {
  const newStatus = templateData.status === 'enabled' ? 'disabled' : 'enabled'
  const action = newStatus === 'enabled' ? '启用' : '禁用'
  
  if (!confirm(`确定要${action}该模板吗？`)) return
  
  try {
    await toggleServiceTemplate(templateData.id, { status: newStatus })
    templateData.status = newStatus
    toast.success(`${action}成功`)
  } catch (error: any) {
    toast.error(`${action}失败`)
  }
}

const handleDelete = async () => {
  if (!confirm('确定要删除该模板吗？此操作不可恢复！')) return
  
  try {
    await deleteServiceTemplate(templateData.id)
    toast.success('删除成功')
    router.push('/admin/service-templates')
  } catch (error: any) {
    toast.error('删除失败')
  }
}

onMounted(() => {
  if (route.query.id) {
    loadTemplateDetail()
    loadUsageStats()
  } else {
    toast.error('模板 ID 不能为空')
    router.back()
  }
})

    return { __jsx: () => (
<div className={"vs-11l5wf p-6"}><div className={"flex items-center gap-4 mb-6"}><Button variant={"ghost"} onClick={handleBack}><ArrowLeft className={"h-4 w-4 mr-2"} />
 返回 </Button>
<h2 className={"text-xl font-semibold"}>服务模板详情</h2></div>
<div className={"flex items-center justify-center py-20"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null
<Dialog ><DialogContent className={"max-w-[700px]"}><DialogHeader ><DialogTitle >模板预览</DialogTitle></DialogHeader>
<div className={"space-y-4"}><h3 className={"text-lg font-semibold"}>{templateData.name}</h3>
<p className={"text-muted-foreground"}>{templateData.description}</p>
<hr className={"border-border"} />
<div className={"flex flex-wrap gap-4 text-sm"}><span >类目：
{getCategoryLabel(templateData.category)}</span>
<span >服务项：
{templateData.serviceItems.length}
 个</span>
<span >总时长：
{formatDuration(totalDuration.value)}</span>
<span >总价：¥
{totalPrice.value?.toFixed(2)}</span></div>
<hr className={"border-border"} />
<div className={"overflow-x-auto"}><table className={"w-full"}><thead ><tr className={"border-b"}><th className={"py-3 px-4 text-left text-sm font-medium text-muted-foreground"}>服务名称</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-muted-foreground"}>描述</th>
<th className={"py-3 px-4 text-right text-sm font-medium text-muted-foreground"}>价格 (元)</th>
<th className={"py-3 px-4 text-right text-sm font-medium text-muted-foreground"}>时长 (分钟)</th></tr></thead>
<tbody >{(templateData.serviceItems)?.map((item, index) => (<tr className={"border-b last:border-0"} key={index}><td className={"py-3 px-4 text-sm"}>{item.name}</td>
<td className={"py-3 px-4 text-sm text-muted-foreground"}>{item.description || '-'}</td>
<td className={"py-3 px-4 text-sm text-right"}>¥
{item.price.toFixed(2)}</td>
<td className={"py-3 px-4 text-sm text-right"}>{item.duration}</td></tr>))}</tbody></table></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { previewVisible.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
