﻿<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { toast } from 'sonner'
import {
  getOperationRoles,
  addOperationRole,
  updateOperationRole,
  deleteOperationRole,
  getPermissions,
  type OperationRole,
  type Permission
} from '@/api/admin/operationUser'
import { Search, RefreshCw, Plus, Trash2, Edit } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell
} from '@/components/ui/table'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'

const loading = ref(false)
const roleList = ref<OperationRole[]>([])
const permissionList = ref<Permission[]>([])
const dialogVisible = ref(false)
const dialogTitle = ref('添加角色')
const isEdit = ref(false)
const currentRoleId = ref<number | null>(null)
const searchQuery = ref('')
const selectedRows = ref<OperationRole[]>([])
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const formData = ref({
  name: '',
  description: '',
  permissions: [] as number[]
})

const formErrors = ref<Record<string, string>>({})

const filteredRoles = computed(() => {
  let result = roleList.value
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = roleList.value.filter(role =>
      role.name.toLowerCase().includes(query) ||
      (role.description && role.description.toLowerCase().includes(query))
    )
  }
  return result
})

const paginatedRoles = computed(() => {
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  pagination.value.total = filteredRoles.value.length
  return filteredRoles.value.slice(start, end)
})

const loadRoles = async () => {
  loading.value = true
  try {
    const data = await getOperationRoles()
    roleList.value = data
    pagination.value.total = data.length
  } catch (error) {
    toast.error('加载角色列表失败')
  } finally {
    loading.value = false
  }
}

const loadPermissions = async () => {
  try {
    const data = await getPermissions()
    permissionList.value = data
  } catch (error) {
    toast.error('加载权限列表失败')
  }
}

const handleSearch = () => {
  pagination.value.current = 1
}

const handleReset = () => {
  searchQuery.value = ''
  pagination.value.current = 1
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
}

const handleAdd = () => {
  dialogTitle.value = '添加角色'
  isEdit.value = false
  currentRoleId.value = null
  formData.value = {
    name: '',
    description: '',
    permissions: []
  }
  formErrors.value = {}
  dialogVisible.value = true
}

const handleEdit = (row: OperationRole) => {
  dialogTitle.value = '编辑角色'
  isEdit.value = true
  currentRoleId.value = row.id
  formData.value = {
    name: row.name,
    description: row.description || '',
    permissions: row.permissions || []
  }
  formErrors.value = {}
  dialogVisible.value = true
}

const handleDelete = async (row: OperationRole) => {
  try {
    if (confirm(`确定要删除角色 "${row.name}" 吗？`)) {
      await deleteOperationRole(row.id)
      toast.success('删除成功')
      loadRoles()
    }
  } catch (error) {
    toast.error('删除失败')
  }
}

const handleSelectionChange = (row: OperationRole, checked: boolean) => {
  if (checked) {
    if (!selectedRows.value.find(r => r.id === row.id)) {
      selectedRows.value.push(row)
    }
  } else {
    selectedRows.value = selectedRows.value.filter(r => r.id !== row.id)
  }
}

const handleBatchDelete = async () => {
  if (selectedRows.value.length === 0) {
    toast.warning('请选择要删除的角色')
    return
  }
  try {
    if (confirm(`确定要删除选中的 ${selectedRows.value.length} 个角色吗？`)) {
      for (const row of selectedRows.value) {
        await deleteOperationRole(row.id)
      }
      toast.success('批量删除成功')
      selectedRows.value = []
      loadRoles()
    }
  } catch (error) {
    toast.error('批量删除失败')
  }
}

const handleSubmit = async () => {
  formErrors.value = {}
  if (!formData.value.name.trim()) {
    formErrors.value.name = '请输入角色名称'
    return
  }

  try {
    if (isEdit.value && currentRoleId.value) {
      await updateOperationRole(currentRoleId.value, {
        name: formData.value.name,
        description: formData.value.description,
        permissions: formData.value.permissions
      })
      toast.success('更新成功')
    } else {
      await addOperationRole({
        name: formData.value.name,
        description: formData.value.description,
        permissions: formData.value.permissions
      })
      toast.success('添加成功')
    }
    dialogVisible.value = false
    loadRoles()
  } catch (error) {
    toast.error(isEdit.value ? '更新失败' : '添加失败')
  }
}

const handlePermissionChange = (node: Permission, checked: boolean) => {
  if (checked) {
    if (!formData.value.permissions.includes(node.id)) {
      formData.value.permissions.push(node.id)
    }
  } else {
    const idx = formData.value.permissions.indexOf(node.id)
    if (idx > -1) {
      formData.value.permissions.splice(idx, 1)
    }
  }
}

const isPermissionChecked = (permissionId: number): boolean => {
  return formData.value.permissions.includes(permissionId)
}

onMounted(() => {
  loadRoles()
  loadPermissions()
})
</script>

<template>
  <div class="p-6 space-y-6">
    <nav class="flex text-sm text-muted-foreground mb-4">
      <router-link to="/admin/dashboard" class="hover:text-foreground">首页</router-link>
      <span class="mx-2">/</span>
      <span class="text-foreground font-medium">角色权限管理</span>
    </nav>

    <Card>
      <CardHeader>
        <CardTitle>角色搜索</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="flex gap-4 items-end">
          <div class="relative w-[250px]">
            <Search class="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input v-model="searchQuery" placeholder="请输入角色名称" class="pl-8" @keyup.enter="handleSearch" />
          </div>
          <div class="flex gap-2">
            <Button @click="handleSearch"><Search class="mr-2 h-4 w-4" />搜索</Button>
            <Button variant="outline" @click="handleReset"><RefreshCw class="mr-2 h-4 w-4" />重置</Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardContent class="pt-6">
        <div class="flex gap-2 mb-4">
          <Button @click="handleAdd"><Plus class="mr-2 h-4 w-4" />添加角色</Button>
          <Button variant="destructive" :disabled="selectedRows.length === 0" @click="handleBatchDelete">
            <Trash2 class="mr-2 h-4 w-4" />批量删除
          </Button>
        </div>

        <div class="rounded-md border">
          <Table v-if="!loading">
            <TableHeader>
              <TableRow>
                <TableHead class="w-[55px]"></TableHead>
                <TableHead class="w-[100px]">角色 ID</TableHead>
                <TableHead>角色名称</TableHead>
                <TableHead>角色描述</TableHead>
                <TableHead class="w-[120px]">权限数量</TableHead>
                <TableHead class="w-[200px]">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="row in paginatedRoles" :key="row.id">
                <TableCell>
                  <Checkbox :checked="selectedRows.some(r => r.id === row.id)" @update:checked="(checked: boolean) => handleSelectionChange(row, checked)" />
                </TableCell>
                <TableCell>{{ row.id }}</TableCell>
                <TableCell>{{ row.name }}</TableCell>
                <TableCell>{{ row.description || '-' }}</TableCell>
                <TableCell>{{ row.permissionCount || 0 }}</TableCell>
                <TableCell>
                  <div class="flex gap-2">
                    <Button variant="outline" size="sm" @click="handleEdit(row)">
                      <Edit class="mr-1 h-3 w-3" />编辑
                    </Button>
                    <Button variant="destructive" size="sm" @click="handleDelete(row)">
                      <Trash2 class="mr-1 h-3 w-3" />删除
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
              <TableRow v-if="paginatedRoles.length === 0">
                <TableCell colspan="6" class="text-center text-muted-foreground">暂无数据</TableCell>
              </TableRow>
            </TableBody>
          </Table>
          <div v-else class="flex items-center justify-center py-8">
            <RefreshCw class="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        </div>

        <div class="flex items-center justify-end mt-4 gap-2">
          <span class="text-sm text-muted-foreground">共 {{ pagination.total }} 条</span>
          <Select :model-value="pagination.pageSize.toString()" @update:model-value="handlePageSizeChange(parseInt($event))">
            <SelectTrigger class="w-[80px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="10">10</SelectItem>
              <SelectItem value="20">20</SelectItem>
              <SelectItem value="50">50</SelectItem>
              <SelectItem value="100">100</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" :disabled="pagination.current === 1" @click="handlePageChange(pagination.current - 1)">上一页</Button>
          <span class="text-sm">第 {{ pagination.current }} 页</span>
          <Button variant="outline" size="sm" :disabled="pagination.current * pagination.pageSize >= pagination.total" @click="handlePageChange(pagination.current + 1)">下一页</Button>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="dialogVisible">
      <DialogContent class="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{{ dialogTitle }}</DialogTitle>
        </DialogHeader>
        <div class="space-y-4 py-4">
          <div class="space-y-2">
            <Label>角色名称 <span class="text-destructive">*</span></Label>
            <Input v-model="formData.name" placeholder="请输入角色名称" />
            <p v-if="formErrors.name" class="text-sm text-destructive">{{ formErrors.name }}</p>
          </div>
          <div class="space-y-2">
            <Label>角色描述</Label>
            <Input v-model="formData.description" type="textarea" placeholder="请输入角色描述" />
          </div>
          <div class="space-y-2">
            <Label>权限配置</Label>
            <div class="border rounded-lg p-3 max-h-[300px] overflow-y-auto space-y-2">
              <template v-for="permission in permissionList" :key="permission.id">
                <div class="flex items-center gap-2">
                  <Checkbox :checked="isPermissionChecked(permission.id)" @update:checked="(checked: boolean) => handlePermissionChange(permission, checked)" />
                  <Label class="font-medium">{{ permission.name }}</Label>
                </div>
                <div v-if="permission.children" class="ml-6 space-y-2">
                  <div v-for="child in permission.children" :key="child.id" class="flex items-center gap-2">
                    <Checkbox :checked="isPermissionChecked(child.id)" @update:checked="(checked: boolean) => handlePermissionChange(child, checked)" />
                    <Label>{{ child.name }}</Label>
                  </div>
                </div>
              </template>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="dialogVisible = false">取消</Button>
          <Button @click="handleSubmit">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
