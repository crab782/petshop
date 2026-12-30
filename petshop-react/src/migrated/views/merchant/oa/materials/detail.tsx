// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/oa/materials/detail.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted } from '@/migration/compat'
import { useRoute, useRouter } from '@/migration/compat/router'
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
const route = useRoute()
const router = useRouter()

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
{loading.value ? (<CardContent className={"flex items-center justify-center h-64"}><div className={"text-muted-foreground"}>加载中...</div></CardContent>) : ((material.value ? (<CardContent className={"space-y-6"}><div className={"rounded-lg border p-4 bg-muted/50"}><h3 className={"text-sm font-semibold mb-3 border-l-4 border-primary pl-3"}>基本信息</h3>
<div className={"grid grid-cols-2 gap-4"}><div className={"flex items-center gap-2"}><span className={"text-sm text-muted-foreground w-24"}>资料 ID</span>
<span className={"text-sm"}>{material.value?.id}</span></div>
<div className={"flex items-center gap-2"}><span className={"text-sm text-muted-foreground w-24"}>资料分类</span>
<Badge variant={"outline"}>{getCategoryName(material.value?.category)}</Badge></div>
<div className={"flex items-start gap-2 col-span-2"}><span className={"text-sm text-muted-foreground w-24"}>资料标题</span>
<span className={"text-sm"}>{material.value?.title}</span></div>
<div className={"flex items-center gap-2"}><span className={"text-sm text-muted-foreground w-24"}>文件大小</span>
<span className={"text-sm"}>{formatFileSize(material.value?.fileSize)}</span></div>
<div className={"flex items-center gap-2"}><span className={"text-sm text-muted-foreground w-24"}>文件名</span>
<span className={"text-sm"}>{material.value?.fileName}</span></div>
<div className={"flex items-center gap-2"}><span className={"text-sm text-muted-foreground w-24"}>权限</span>
<Badge variant={getPermissionVariant(material.value?.permission)}>{getPermissionName(material.value?.permission)}</Badge></div>
<div className={"flex items-center gap-2"}><span className={"text-sm text-muted-foreground w-24"}>上传人</span>
<span className={"text-sm"}>{material.value?.uploaderName}</span></div>
<div className={"flex items-center gap-2"}><span className={"text-sm text-muted-foreground w-24"}>下载次数</span>
<span className={"text-sm"}>{material.value?.downloadCount}</span></div>
<div className={"flex items-center gap-2"}><span className={"text-sm text-muted-foreground w-24"}>上传时间</span>
<span className={"text-sm"}>{formatDate(material.value?.createdAt)}</span></div></div></div>
{material.value?.category === 'image' ? (<div className={"space-y-3"}><h3 className={"text-base font-semibold border-l-4 border-primary pl-3"}>图片预览</h3>
<div className={"rounded-lg border p-4 bg-muted/50 text-center"}><img className={"max-w-full max-h-[500px] object-contain mx-auto rounded"} src={material.value?.fileUrl} alt={material.value?.title} /></div></div>) : null}
<div className={"rounded-md border bg-muted p-4"}><p className={"text-sm font-medium mb-2"}>下载提示</p>
<p className={"text-xs text-muted-foreground"}>点击下载按钮即可下载该资料文件。</p>
<p className={"text-xs text-muted-foreground"}>下载次数将会被记录，方便统计资料的受欢迎程度。</p></div></CardContent>) : null))}
{material.value ? (<CardContent className={"space-y-6"}><div className={"rounded-lg border p-4 bg-muted/50"}><h3 className={"text-sm font-semibold mb-3 border-l-4 border-primary pl-3"}>基本信息</h3>
<div className={"grid grid-cols-2 gap-4"}><div className={"flex items-center gap-2"}><span className={"text-sm text-muted-foreground w-24"}>资料 ID</span>
<span className={"text-sm"}>{material.value?.id}</span></div>
<div className={"flex items-center gap-2"}><span className={"text-sm text-muted-foreground w-24"}>资料分类</span>
<Badge variant={"outline"}>{getCategoryName(material.value?.category)}</Badge></div>
<div className={"flex items-start gap-2 col-span-2"}><span className={"text-sm text-muted-foreground w-24"}>资料标题</span>
<span className={"text-sm"}>{material.value?.title}</span></div>
<div className={"flex items-center gap-2"}><span className={"text-sm text-muted-foreground w-24"}>文件大小</span>
<span className={"text-sm"}>{formatFileSize(material.value?.fileSize)}</span></div>
<div className={"flex items-center gap-2"}><span className={"text-sm text-muted-foreground w-24"}>文件名</span>
<span className={"text-sm"}>{material.value?.fileName}</span></div>
<div className={"flex items-center gap-2"}><span className={"text-sm text-muted-foreground w-24"}>权限</span>
<Badge variant={getPermissionVariant(material.value?.permission)}>{getPermissionName(material.value?.permission)}</Badge></div>
<div className={"flex items-center gap-2"}><span className={"text-sm text-muted-foreground w-24"}>上传人</span>
<span className={"text-sm"}>{material.value?.uploaderName}</span></div>
<div className={"flex items-center gap-2"}><span className={"text-sm text-muted-foreground w-24"}>下载次数</span>
<span className={"text-sm"}>{material.value?.downloadCount}</span></div>
<div className={"flex items-center gap-2"}><span className={"text-sm text-muted-foreground w-24"}>上传时间</span>
<span className={"text-sm"}>{formatDate(material.value?.createdAt)}</span></div></div></div>
{material.value?.category === 'image' ? (<div className={"space-y-3"}><h3 className={"text-base font-semibold border-l-4 border-primary pl-3"}>图片预览</h3>
<div className={"rounded-lg border p-4 bg-muted/50 text-center"}><img className={"max-w-full max-h-[500px] object-contain mx-auto rounded"} src={material.value?.fileUrl} alt={material.value?.title} /></div></div>) : null}
<div className={"rounded-md border bg-muted p-4"}><p className={"text-sm font-medium mb-2"}>下载提示</p>
<p className={"text-xs text-muted-foreground"}>点击下载按钮即可下载该资料文件。</p>
<p className={"text-xs text-muted-foreground"}>下载次数将会被记录，方便统计资料的受欢迎程度。</p></div></CardContent>) : null}</Card></div>
    ) }
  })
  return __vm.__jsx()
}
