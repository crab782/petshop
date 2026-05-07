﻿﻿<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from '@/components/ui/dialog'
import { Plus, Pencil, Trash2, Search, RefreshCw } from 'lucide-vue-next'
import {
  getMemberLevels,
  createMemberLevel,
  updateMemberLevel,
  deleteMemberLevel,
  type MemberLevel
} from '@/api/crm'
import { toast } from 'sonner'

const levelList = ref<MemberLevel[]>([])
const loading = ref(false)
const dialogOpen = ref(false)
const isEdit = ref(false)
const currentLevel = ref<MemberLevel | null>(null)

const searchForm = ref({
  keyword: ''
})

const form = ref({
  name: '',
  minPoints: 0,
  discount: 100,
  description: ''
})

const fetchLevels = async () => {
  loading.value = true
  try {
    const res = await getMemberLevels()
    levelList.value = (res || []).filter(level =>
      !searchForm.value.keyword || level.name?.includes(searchForm.value.keyword)
    )
  } catch (error) {
    console.error('获取会员等级失败:', error)
    toast.error('获取会员等级失败，请稍后重试')
    levelList.value = []
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  fetchLevels()
}

const handleReset = () => {
  searchForm.value = { keyword: '' }
  fetchLevels()
}

const handleAdd = () => {
  isEdit.value = false
  currentLevel.value = null
  form.value = {
    name: '',
    minPoints: 0,
    discount: 100,
    description: ''
  }
  dialogOpen.value = true
}

const handleEdit = (row: MemberLevel) => {
  isEdit.value = true
  currentLevel.value = row
  form.value = {
    name: row.name || '',
    minPoints: row.minPoints || 0,
    discount: row.discount || 100,
    description: row.description || ''
  }
  dialogOpen.value = true
}

const handleSubmit = async () => {
  if (!form.value.name) {
    toast.warning('请填写等级名称')
    return
  }

  try {
    if (isEdit.value && currentLevel.value) {
      await updateMemberLevel(currentLevel.value.id, form.value)
      toast.success('更新成功')
    } else {
      await createMemberLevel(form.value)
      toast.success('添加成功')
    }
    dialogOpen.value = false
    fetchLevels()
  } catch (error: any) {
    console.error('操作失败:', error)
    toast.error(isEdit.value ? '更新失败，请稍后重试' : '添加失败，请稍后重试')
  }
}

const confirmDelete = (row: MemberLevel) => {
  if (row.id === 1) {
    toast.warning('默认等级不能删除')
    return
  }
  currentLevel.value = row
  dialogOpen.value = true
}

const handleDelete = async () => {
  if (!currentLevel.value) return
  try {
    await deleteMemberLevel(currentLevel.value.id)
    toast.success('删除成功')
    dialogOpen.value = false
    fetchLevels()
  } catch (error: any) {
    console.error('删除失败:', error)
    toast.error('删除失败，请稍后重试')
  }
}

onMounted(() => {
  fetchLevels()
})
</script>

<template>
  <div class="levels-page p-6">
    <Card class="rounded-xl mb-4">
      <CardHeader class="flex flex-row items-center justify-between pb-2">
        <CardTitle class="text-xl">会员等级管理</CardTitle>
        <Button variant="default" @click="handleAdd">
          <Plus class="h-4 w-4 mr-1" />
          添加等级
        </Button>
      </CardHeader>
    </Card>

    <Card class="rounded-xl mb-4">
      <CardContent class="p-4">
        <div class="flex gap-3">
          <Input
            v-model="searchForm.keyword"
            placeholder="请输入等级名称"
            class="max-w-[180px]"
          />
          <Button variant="default" @click="handleSearch">
            <Search class="h-4 w-4 mr-1" />
            搜索
          </Button>
          <Button variant="outline" @click="handleReset">
            <RefreshCw class="h-4 w-4 mr-1" />
            重置
          </Button>
        </div>
      </CardContent>
    </Card>

    <Card class="rounded-xl">
      <CardContent class="p-0">
        <div v-if="loading" class="flex justify-center py-12">
          <RefreshCw class="h-8 w-8 animate-spin text-blue-500" />
        </div>

        <Table v-else>
          <TableHeader>
            <TableRow>
              <TableHead class="w-[80px]">ID</TableHead>
              <TableHead class="w-[200px]">等级名称</TableHead>
              <TableHead class="w-[150px]">最低积分</TableHead>
              <TableHead class="w-[120px]">折扣</TableHead>
              <TableHead class="min-w-[200px]">描述</TableHead>
              <TableHead class="w-[180px]">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="row in levelList" :key="row.id">
              <TableCell>{{ row.id }}</TableCell>
              <TableCell>
                <Badge variant="outline">{{ row.name }}</Badge>
              </TableCell>
              <TableCell>{{ row.minPoints }}</TableCell>
              <TableCell>
                <span class="text-orange-600 font-semibold">{{ (row.discount / 10).toFixed(1) }}折</span>
              </TableCell>
              <TableCell class="truncate max-w-[200px]" :title="row.description">{{ row.description || '-' }}</TableCell>
              <TableCell>
                <div class="flex gap-2">
                  <Button variant="link" size="sm" @click="handleEdit(row)">
                    <Pencil class="h-4 w-4 mr-1" />
                    编辑
                  </Button>
                  <Button
                    v-if="row.id !== 1"
                    variant="link"
                    size="sm"
                    class="text-red-600"
                    @click="confirmDelete(row)"
                  >
                    <Trash2 class="h-4 w-4 mr-1" />
                    删除
                  </Button>
                </div>
              </TableCell>
            </TableRow>
            <TableRow v-if="levelList.length === 0">
              <TableCell colspan="6" class="text-center py-12 text-gray-500">
                暂无等级数据
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </CardContent>
    </Card>

    <Dialog v-model:open="dialogOpen">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {{ isEdit ? '编辑会员等级' : currentLevel ? '删除确认' : '添加会员等级' }}
          </DialogTitle>
        </DialogHeader>
        <div v-if="currentLevel && !isEdit" class="py-4">
          <p>确定要删除等级"{{ currentLevel.name }}"吗？此操作不可撤销。</p>
        </div>
        <div v-else class="py-4 space-y-4">
          <div>
            <label class="text-sm font-medium mb-1 block">
              等级名称 <span class="text-red-500">*</span>
            </label>
            <Input v-model="form.name" placeholder="请输入等级名称" />
          </div>
          <div>
            <label class="text-sm font-medium mb-1 block">最低积分</label>
            <input
              v-model.number="form.minPoints"
              type="number"
              min="0"
              class="w-full px-3 py-2 border rounded-md"
            />
          </div>
          <div>
            <label class="text-sm font-medium mb-1 block">折扣（0-100）</label>
            <div class="flex items-center gap-2">
              <input
                v-model.number="form.discount"
                type="number"
                min="0"
                max="100"
                class="flex-1 px-3 py-2 border rounded-md"
              />
              <span class="text-sm text-gray-500">（{{ (form.discount / 10).toFixed(1) }}折）</span>
            </div>
          </div>
          <div>
            <label class="text-sm font-medium mb-1 block">描述</label>
            <textarea
              v-model="form.description"
              rows="3"
              class="w-full px-3 py-2 border rounded-md resize-none"
              placeholder="请输入等级描述"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="dialogOpen = false">取消</Button>
          <Button v-if="isEdit || !currentLevel" @click="handleSubmit">确定</Button>
          <Button v-if="currentLevel && !isEdit" variant="destructive" @click="handleDelete">确定删除</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
