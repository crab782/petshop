﻿﻿<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { Search, Plus, Download, Delete, Key, RefreshCw } from 'lucide-vue-next'
import type { Material, MaterialQuery } from '@/api/oa'
import { getMaterials, deleteMaterial, updateMaterialPermission, downloadMaterial } from '@/api/oa'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'

const router = useRouter()

const loading = ref(false)
const materialList = ref<Material[]>([])
const total = ref(0)

const queryParams = reactive<MaterialQuery>({
  page: 1,
  pageSize: 10,
  category: undefined,
  keyword: undefined
})

const categoryOptions = [
  { value: 'document', label: '文档' },
  { value: 'image', label: '图片' },
  { value: 'video', label: '视频' },
  { value: 'audio', label: '音频' },
  { value: 'other', label: '其他' }
]

const permissionOptions = [
  { value: 'public', label: '公开' },
  { value: 'internal', label: '内部' },
  { value: 'private', label: '私有' }
]

const getMaterialList = async () => {
  loading.value = true
  try {
    const res = await getMaterials(queryParams)
    materialList.value = res.list
    total.value = res.total
  } catch (error) {
    console.error('获取资料列表失败:', error)
  } finally {
    loading.value = false
  }
}

const resetQuery = () => {
  queryParams.page = 1
  queryParams.category = undefined
  queryParams.keyword = undefined
  getMaterialList()
}

const handlePageChange = (page: number) => {
  queryParams.page = page
  getMaterialList()
}

const handlePageSizeChange = (pageSize: number) => {
  queryParams.page = 1
  queryParams.pageSize = pageSize
  getMaterialList()
}

const viewDetail = (row: Material) => {
  router.push(`/merchant/oa/materials/detail?id=${row.id}`)
}

const handleDownload = async (row: Material) => {
  try {
    await downloadMaterial(row.id)
    toast.success('下载成功')
    getMaterialList()
  } catch (error) {
    console.error('下载失败:', error)
  }
}

const handleDelete = async (row: Material) => {
  if (!confirm('确定要删除该资料吗？')) return

  try {
    await deleteMaterial(row.id)
    toast.success('删除成功')
    getMaterialList()
  } catch (error: any) {
    console.error('删除资料失败:', error)
  }
}

const handlePermissionChange = async (row: Material, permission: string) => {
  try {
    await updateMaterialPermission(row.id, permission)
    toast.success('权限更新成功')
    row.permission = permission as any
  } catch (error) {
    console.error('更新权限失败:', error)
  }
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

const getPermissionVariant = (permission: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  const variantMap: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    public: 'default',
    internal: 'secondary',
    private: 'outline'
  }
  return variantMap[permission] || 'outline'
}

onMounted(() => {
  getMaterialList()
})
</script>

<template>
  <div class="p-6">
    <Card class="shadow-sm">
      <CardHeader class="flex flex-row items-center justify-between pb-4">
        <CardTitle class="text-xl">资料管理</CardTitle>
        <Button variant="default" @click="$router.push('/merchant/oa/materials/upload')">
          <Plus class="w-4 h-4 mr-2" />
          上传资料
        </Button>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap gap-4 mb-6">
          <div class="flex items-center gap-2">
            <label class="text-sm font-medium">资料分类</label>
            <Select v-model:model-value="(queryParams.category as any)">
              <SelectTrigger class="w-[150px]">
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="option in categoryOptions"
                  :key="option.value"
                  :value="option.value"
                >
                  {{ option.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex items-center gap-2">
            <Input
              v-model="queryParams.keyword"
              placeholder="搜索资料标题"
              class="w-[200px]"
              @keyup.enter="getMaterialList"
            />
          </div>
          <div class="flex gap-2">
            <Button variant="default" @click="getMaterialList">
              <Search class="w-4 h-4 mr-2" />
              查询
            </Button>
            <Button variant="outline" @click="resetQuery">
              <RefreshCw class="w-4 h-4 mr-2" />
              重置
            </Button>
          </div>
        </div>

        <div class="rounded-md border overflow-hidden">
          <div v-if="loading" class="flex items-center justify-center h-40">
            <div class="text-muted-foreground">加载中...</div>
          </div>
          <table v-else class="w-full">
            <thead class="bg-muted">
              <tr>
                <th class="text-left px-4 py-3 text-sm font-medium">ID</th>
                <th class="text-left px-4 py-3 text-sm font-medium">标题</th>
                <th class="text-left px-4 py-3 text-sm font-medium">分类</th>
                <th class="text-left px-4 py-3 text-sm font-medium">文件大小</th>
                <th class="text-left px-4 py-3 text-sm font-medium">权限</th>
                <th class="text-left px-4 py-3 text-sm font-medium">上传人</th>
                <th class="text-left px-4 py-3 text-sm font-medium">下载次数</th>
                <th class="text-left px-4 py-3 text-sm font-medium">上传时间</th>
                <th class="text-left px-4 py-3 text-sm font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in materialList" :key="row.id" class="border-t hover:bg-muted/50">
                <td class="px-4 py-3 text-sm">{{ row.id }}</td>
                <td class="px-4 py-3 text-sm truncate max-w-[200px]" :title="row.title">{{ row.title }}</td>
                <td class="px-4 py-3 text-sm">
                  {{ categoryOptions.find(opt => opt.value === row.category)?.label || row.category }}
                </td>
                <td class="px-4 py-3 text-sm">{{ formatFileSize(row.fileSize) }}</td>
                <td class="px-4 py-3 text-sm">
                  <Select
                    :model-value="(row.permission as any)"
                    @update:model-value="(val) => handlePermissionChange(row, val)"
                  >
                    <SelectTrigger class="h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem
                        v-for="option in permissionOptions"
                        :key="option.value"
                        :value="option.value"
                      >
                        {{ option.label }}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </td>
                <td class="px-4 py-3 text-sm">{{ row.uploaderName }}</td>
                <td class="px-4 py-3 text-sm">{{ row.downloadCount }}</td>
                <td class="px-4 py-3 text-sm">{{ formatDate(row.createdAt) }}</td>
                <td class="px-4 py-3 text-sm">
                  <div class="flex gap-1">
                    <Button variant="link" size="sm" @click="handleDownload(row)">
                      <Download class="w-3 h-3 mr-1" />
                      下载
                    </Button>
                    <Button variant="link" size="sm" @click="viewDetail(row)">
                      <Key class="w-3 h-3 mr-1" />
                      权限
                    </Button>
                    <Button variant="link" size="sm" class="text-destructive" @click="handleDelete(row)">
                      <Delete class="w-3 h-3 mr-1" />
                      删除
                    </Button>
                  </div>
                </td>
              </tr>
              <tr v-if="materialList.length === 0">
                <td colspan="9" class="px-4 py-8 text-center text-muted-foreground">暂无数据</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="flex items-center justify-between mt-4">
          <div class="text-sm text-muted-foreground">
            共 {{ total }} 条记录，每页
            <Select v-model:model-value="(queryParams.pageSize as any)">
              <SelectTrigger class="w-[80px] mx-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="20">20</SelectItem>
                <SelectItem value="50">50</SelectItem>
                <SelectItem value="100">100</SelectItem>
              </SelectContent>
            </Select>
            条
          </div>
          <div class="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              :disabled="queryParams.page <= 1"
              @click="handlePageChange(queryParams.page - 1)"
            >
              上一页
            </Button>
            <span class="flex items-center px-3 text-sm">
              {{ queryParams.page }} / {{ Math.ceil(total / queryParams.pageSize) || 1 }}
            </span>
            <Button
              variant="outline"
              size="sm"
              :disabled="queryParams.page >= Math.ceil(total / queryParams.pageSize)"
              @click="handlePageChange(queryParams.page + 1)"
            >
              下一页
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
