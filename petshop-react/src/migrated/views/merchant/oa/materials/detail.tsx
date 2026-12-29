// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/oa/materials/detail.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted } from '@/migration/compat'
import { getRoute, getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { ArrowLeft, Download } from '@/migration/compat/icons'
import type { Material } from '@/api/oa'
import { getMaterialById, downloadMaterial } from '@/api/oa'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export const Detail = DetailPage
export default function DetailPage() {
  const __vm = useCompatSetup(() => {
const route = getRoute()
const router = getRouter()

const loading = ref(false)
const material = ref<Material | null>(null)

const getMaterialDetail = async () => {
  const id = route.query.id as string
  if (!id) {
    toast.error('资料 ID 不能为空')
    router.back()
    return
  }

  loading.value = true
  try {
    material.value = await getMaterialById(Number(id))
  } catch (error) {
    console.error('获取资料详情失败:', error)
  } finally {
    loading.value = false
  }
}

const handleDownload = async () => {
  if (!material.value) return

  try {
    await downloadMaterial(material.value.id)
    toast.success('下载成功')
    if (material.value) {
      material.value.downloadCount++
    }
  } catch (error) {
    console.error('下载失败:', error)
  }
}

const goBack = () => {
  router.back()
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN')
}

const formatFileSize = (bytes: number) => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
}

const getCategoryName = (category: string) => {
  const categoryMap: Record<string, string> = {
    document: '文档',
    image: '图片',
    video: '视频',
    audio: '音频',
    other: '其他'
  }
  return categoryMap[category] || category
}

const getPermissionName = (permission: string) => {
  const permissionMap: Record<string, string> = {
    public: '公开',
    internal: '内部',
    private: '私有'
  }
  return permissionMap[permission] || permission
}

const getPermissionVariant = (permission: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  const variantMap: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    public: 'default',
    internal: 'secondary',
    private: 'outline'
  }
  return variantMap[permission] || 'outline'
}

onMounted(() => {
  getMaterialDetail()
})

    return { __jsx: () => (
<div className={"vs-q3july p-6 max-w-5xl mx-auto"}><Card className={"shadow-sm"}><CardHeader className={"flex flex-row items-center gap-4 pb-4"}><Button variant={"ghost"} size={"sm"} onClick={goBack}><ArrowLeft className={"w-4 h-4 mr-2"} />
 返回 </Button>
<CardTitle className={"text-xl flex-1"}>资料详情</CardTitle>
<Button variant={"default"} onClick={handleDownload}><Download className={"w-4 h-4 mr-2"} />
 下载 </Button></CardHeader>
<CardContent className={"flex items-center justify-center h-64"}><div className={"text-muted-foreground"}>加载中...</div></CardContent>
null</Card></div>
    ) }
  })
  return __vm.__jsx()
}
