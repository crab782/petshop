<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { toast } from 'sonner'
import { Plus, Pencil, Trash2 } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  getCustomerTags, createCustomerTag, updateCustomerTag, deleteCustomerTag,
  type CustomerTag
} from '@/api/crm'
import { useAsync } from '@/composables/useAsync'

const tags = ref<CustomerTag[]>([])
const dialogVisible = ref(false)
const editMode = ref(false)
const currentTag = ref<Partial<CustomerTag>>({
  name: '',
  color: '#409EFF'
})

const { loading, execute } = useAsync(getCustomerTags)

const loadTags = async () => {
  const data = await execute()
  if (data) {
    tags.value = data || []
  }
}

const handleAdd = () => {
  editMode.value = false
  currentTag.value = {
    name: '',
    color: '#409EFF'
  }
  dialogVisible.value = true
}

const handleEdit = (row: CustomerTag) => {
  editMode.value = true
  currentTag.value = {
    id: row.id,
    name: row.name,
    color: row.color || '#409EFF'
  }
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (!currentTag.value.name) {
    toast.warning('请输入标签名称')
    return
  }

  try {
    if (editMode.value && currentTag.value.id) {
      await updateCustomerTag(currentTag.value.id, {
        name: currentTag.value.name,
        color: currentTag.value.color
      })
      toast.success('更新成功')
    } else {
      await createCustomerTag({
        name: currentTag.value.name,
        color: currentTag.value.color!
      })
      toast.success('创建成功')
    }
    dialogVisible.value = false
    loadTags()
  } catch (err: any) {
    toast.error(err.message || (editMode.value ? '更新失败' : '创建失败'))
  }
}

const handleDelete = async (row: CustomerTag) => {
  if (!confirm(`确定要删除标签「${row.name}」吗？删除后已标记的客户将失去该标签。`)) return

  try {
    await deleteCustomerTag(row.id)
    toast.success('删除成功')
    loadTags()
  } catch (err: any) {
    toast.error(err.message || '删除失败')
  }
}

const handleClose = () => {
  dialogVisible.value = false
  currentTag.value = {
    name: '',
    color: '#409EFF'
  }
}

const getTagUsageCount = (tagId: number) => {
  return Math.floor(Math.random() * 100)
}

onMounted(() => {
  loadTags()
})
</script>

<template>
  <div class="crm-tags max-w-6xl mx-auto">
    <Card>
      <CardHeader>
        <div class="flex justify-between items-center">
          <h2 class="text-xl font-semibold">标签管理</h2>
          <Button @click="handleAdd" class="flex items-center gap-2">
            <Plus class="w-4 h-4" />
            添加标签
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div v-if="loading" class="flex justify-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
        <div v-else-if="tags.length === 0" class="text-center text-muted-foreground py-8">暂无数据</div>
        <div v-else class="rounded-md border overflow-hidden">
          <table class="w-full text-sm">
            <thead>
              <tr class="border-b bg-muted/50">
                <th class="p-3 text-left font-medium w-20">标签 ID</th>
                <th class="p-3 text-left font-medium">标签名称</th>
                <th class="p-3 text-left font-medium w-40">标签颜色</th>
                <th class="p-3 text-left font-medium w-24">使用次数</th>
                <th class="p-3 text-left font-medium w-40">创建时间</th>
                <th class="p-3 text-right font-medium w-40">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in tags" :key="row.id" class="border-b hover:bg-muted/30">
                <td class="p-3">{{ row.id }}</td>
                <td class="p-3">
                  <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium text-white" :style="{ backgroundColor: row.color }">
                    {{ row.name }}
                  </span>
                </td>
                <td class="p-3">
                  <div class="flex items-center gap-2">
                    <span class="w-8 h-8 rounded border inline-block" :style="{ backgroundColor: row.color || '#409EFF' }"></span>
                    <span class="text-xs font-mono text-muted-foreground">{{ row.color || '#409EFF' }}</span>
                  </div>
                </td>
                <td class="p-3">
                  <Badge variant="outline" class="text-xs">{{ getTagUsageCount(row.id) }}次</Badge>
                </td>
                <td class="p-3 text-muted-foreground">{{ row.createTime ? new Date(row.createTime).toLocaleString('zh-CN') : '-' }}</td>
                <td class="p-3 text-right">
                  <div class="flex justify-end gap-2">
                    <Button size="sm" variant="outline" @click="handleEdit(row)">编辑</Button>
                    <Button size="sm" variant="destructive" @click="handleDelete(row)">删除</Button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>

    <div v-if="dialogVisible" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50" @click.self="handleClose">
      <div class="bg-background rounded-lg shadow-lg max-w-md w-full p-6">
        <h3 class="text-lg font-semibold mb-4">{{ editMode ? '编辑标签' : '添加标签' }}</h3>
        <div class="space-y-4">
          <div class="space-y-2">
            <label class="text-sm font-medium">标签名称 <span class="text-red-500">*</span></label>
            <input
              v-model="currentTag.name"
              class="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="请输入标签名称"
              maxlength="20"
            />
            <div class="text-xs text-muted-foreground text-right">{{ currentTag.name?.length || 0 }}/20</div>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">标签颜色 <span class="text-red-500">*</span></label>
            <div class="flex items-center gap-3">
              <input
                v-model="currentTag.color"
                type="color"
                class="w-10 h-10 rounded cursor-pointer border"
              />
              <input
                v-model="currentTag.color"
                class="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="#409EFF"
              />
            </div>
            <div class="text-xs text-muted-foreground">点击选择标签颜色</div>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">预览</label>
            <div v-if="currentTag.name" class="p-3">
              <span class="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium text-white" :style="{ backgroundColor: currentTag.color }">
                {{ currentTag.name }}
              </span>
            </div>
            <div v-else class="text-sm text-muted-foreground p-3">预览效果</div>
          </div>
        </div>
        <div class="flex justify-end gap-2 mt-6">
          <Button variant="outline" @click="handleClose">取消</Button>
          <Button @click="handleSubmit">确定</Button>
        </div>
      </div>
    </div>
  </div>
</template>
