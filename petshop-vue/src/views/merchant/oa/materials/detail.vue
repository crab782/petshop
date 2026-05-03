<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'sonner'
import { ArrowLeft, Download } from 'lucide-vue-next'
import type { Material } from '@/api/oa'
import { getMaterialById, downloadMaterial } from '@/api/oa'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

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
</script>

<template>
  <div class="p-6 max-w-5xl mx-auto">
    <Card class="shadow-sm">
      <CardHeader class="flex flex-row items-center gap-4 pb-4">
        <Button variant="ghost" size="sm" @click="goBack">
          <ArrowLeft class="w-4 h-4 mr-2" />
          返回
        </Button>
        <CardTitle class="text-xl flex-1">资料详情</CardTitle>
        <Button variant="default" @click="handleDownload">
          <Download class="w-4 h-4 mr-2" />
          下载
        </Button>
      </CardHeader>
      <CardContent v-if="loading" class="flex items-center justify-center h-64">
        <div class="text-muted-foreground">加载中...</div>
      </CardContent>
      <CardContent v-else-if="material" class="space-y-6">
        <div class="rounded-lg border p-4 bg-muted/50">
          <h3 class="text-sm font-semibold mb-3 border-l-4 border-primary pl-3">基本信息</h3>
          <div class="grid grid-cols-2 gap-4">
            <div class="flex items-center gap-2">
              <span class="text-sm text-muted-foreground w-24">资料 ID</span>
              <span class="text-sm">{{ material.id }}</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-sm text-muted-foreground w-24">资料分类</span>
              <Badge variant="outline">{{ getCategoryName(material.category) }}</Badge>
            </div>
            <div class="flex items-start gap-2 col-span-2">
              <span class="text-sm text-muted-foreground w-24">资料标题</span>
              <span class="text-sm">{{ material.title }}</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-sm text-muted-foreground w-24">文件大小</span>
              <span class="text-sm">{{ formatFileSize(material.fileSize) }}</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-sm text-muted-foreground w-24">文件名</span>
              <span class="text-sm">{{ material.fileName }}</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-sm text-muted-foreground w-24">权限</span>
              <Badge :variant="getPermissionVariant(material.permission)">
                {{ getPermissionName(material.permission) }}
              </Badge>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-sm text-muted-foreground w-24">上传人</span>
              <span class="text-sm">{{ material.uploaderName }}</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-sm text-muted-foreground w-24">下载次数</span>
              <span class="text-sm">{{ material.downloadCount }}</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-sm text-muted-foreground w-24">上传时间</span>
              <span class="text-sm">{{ formatDate(material.createdAt) }}</span>
            </div>
          </div>
        </div>

        <div v-if="material.category === 'image'" class="space-y-3">
          <h3 class="text-base font-semibold border-l-4 border-primary pl-3">图片预览</h3>
          <div class="rounded-lg border p-4 bg-muted/50 text-center">
            <img
              :src="material.fileUrl"
              :alt="material.title"
              class="max-w-full max-h-[500px] object-contain mx-auto rounded"
            />
          </div>
        </div>

        <div class="rounded-md border bg-muted p-4">
          <p class="text-sm font-medium mb-2">下载提示</p>
          <p class="text-xs text-muted-foreground">点击下载按钮即可下载该资料文件。</p>
          <p class="text-xs text-muted-foreground">下载次数将会被记录，方便统计资料的受欢迎程度。</p>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
