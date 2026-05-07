﻿<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { toast } from 'sonner'
import { Plus, Edit, Trash2, Search, RefreshCw } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { getRoles, addRole, updateRole, deleteRole, getPermissions } from '@/api/admin'
import type { Role, Permission } from '@/api/admin'

const loading = ref(false)
const roleList = ref<Role[]>([])
const permissionList = ref<Permission[]>([])
const dialogVisible = ref(false)
const dialogTitle = ref('添加角色')
const isEdit = ref(false)
const currentRoleId = ref<number | null>(null)
const searchQuery = ref('')
const selectedRows = ref<Role[]>([])
const showDeleteConfirm = ref(false)
const showBatchDeleteConfirm = ref(false)
const pendingDeleteRow = ref<Role | null>(null)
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

const paginatedList = computed(() => {
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  pagination.value.total = filteredRoles.value.length
  return filteredRoles.value.slice(start, end)
})

const loadRoles = async () => {
  loading.value = true
  try {
    const data = await getRoles()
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
  pagination.value.total = filteredRoles.value.length
}

const handleReset = () => {
  searchQuery.value = ''
  pagination.value.current = 1
  pagination.value.total = roleList.value.length
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
}

const handleRowSelect = (row: Role, checked: boolean) => {
  if (checked) {
    if (!selectedRows.value.find(r => r.id === row.id)) {
      selectedRows.value.push(row)
    }
  } else {
    selectedRows.value = selectedRows.value.filter(r => r.id !== row.id)
  }
}

const handleSelectAll = (checked: boolean) => {
  if (checked) {
    selectedRows.value = [...paginatedList.value]
  } else {
    selectedRows.value = []
  }
}

const isRowSelected = (row: Role) => {
  return selectedRows.value.some(r => r.id === row.id)
}

const isAllSelected = computed(() => {
  return paginatedList.value.length > 0 && paginatedList.value.every(row => isRowSelected(row))
})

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

const handleEdit = (row: Role) => {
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

const confirmDelete = (row: Role) => {
  pendingDeleteRow.value = row
  showDeleteConfirm.value = true
}

const handleDelete = async () => {
  if (!pendingDeleteRow.value) return
  try {
    await deleteRole(pendingDeleteRow.value.id)
    toast.success('删除成功')
    showDeleteConfirm.value = false
    pendingDeleteRow.value = null
    loadRoles()
  } catch (error) {
    toast.error('删除失败')
  }
}

const handleBatchDelete = async () => {
  if (selectedRows.value.length === 0) {
    toast.warning('请选择要删除的角色')
    return
  }
  showBatchDeleteConfirm.value = true
}

const confirmBatchDelete = async () => {
  try {
    for (const row of selectedRows.value) {
      await deleteRole(row.id)
    }
    toast.success('批量删除成功')
    selectedRows.value = []
    showBatchDeleteConfirm.value = false
    loadRoles()
  } catch (error) {
    toast.error('批量删除失败')
  }
}

const validateForm = (): boolean => {
  formErrors.value = {}
  if (!formData.value.name) {
    formErrors.value.name = '请输入角色名称'
  }
  return Object.keys(formErrors.value).length === 0
}

const handleSubmit = async () => {
  if (!validateForm()) return

  try {
    if (isEdit.value && currentRoleId.value) {
      await updateRole(currentRoleId.value, {
        name: formData.value.name,
        description: formData.value.description,
        permissions: formData.value.permissions
      })
      toast.success('更新成功')
    } else {
      await addRole({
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

const togglePermission = (permissionId: number) => {
  const idx = formData.value.permissions.indexOf(permissionId)
  if (idx > -1) {
    formData.value.permissions.splice(idx, 1)
  } else {
    formData.value.permissions.push(permissionId)
  }
}

const isPermissionSelected = (permissionId: number) => {
  return formData.value.permissions.includes(permissionId)
}

const selectAllPermissions = () => {
  formData.value.permissions = permissionList.value.map(p => p.id)
}

const clearAllPermissions = () => {
  formData.value.permissions = []
}

const renderPermissions = (permissions: Permission[], level = 0) => {
  return permissions.map(permission => ({
    ...permission,
    level
  }))
}

onMounted(() => {
  loadRoles()
  loadPermissions()
})
</script>

<template>
  <div class="role-management p-6 space-y-6">
    <nav class="text-sm text-muted-foreground mb-4">
      <RouterLink to="/admin/dashboard" class="hover:underline">首页</RouterLink>
      <span class="mx-2">/</span>
      <span class="text-foreground">角色权限管理</span>
    </nav>

    <Card>
      <CardHeader class="pb-3">
        <CardTitle class="text-lg">搜索角色</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap items-end gap-4">
          <div class="space-y-2">
            <label class="text-sm font-medium">角色搜索</label>
            <div class="relative w-[250px]">
              <Search class="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                v-model="searchQuery"
                placeholder="请输入角色名称"
                class="pl-8"
                @keyup.enter="handleSearch"
              />
            </div>
          </div>
          
          <div class="flex gap-2">
            <Button @click="handleSearch">
              <Search class="h-4 w-4 mr-2" />
              搜索
            </Button>
            <Button variant="outline" @click="handleReset">
              <RefreshCw class="h-4 w-4 mr-2" />
              重置
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardHeader class="pb-3">
        <div class="flex items-center justify-between">
          <CardTitle class="text-lg">角色列表</CardTitle>
          <div class="flex gap-2">
            <Button size="sm" @click="handleAdd">
              <Plus class="h-4 w-4 mr-2" />
              添加角色
            </Button>
            <Button
              variant="destructive"
              size="sm"
              :disabled="selectedRows.length === 0"
              @click="handleBatchDelete"
            >
              <Trash2 class="h-4 w-4 mr-2" />
              批量删除
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div v-if="loading" class="flex justify-center py-8">
          <div class="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
        </div>

        <div v-else class="overflow-x-auto">
          <table class="w-full border-collapse">
            <thead>
              <tr class="border-b bg-muted/50">
                <th class="p-3 text-left w-12">
                  <Checkbox 
                    :checked="isAllSelected" 
                    @update:checked="handleSelectAll"
                  />
                </th>
                <th class="p-3 text-left w-24">角色ID</th>
                <th class="p-3 text-left">角色名称</th>
                <th class="p-3 text-left">角色描述</th>
                <th class="p-3 text-left w-28">权限数量</th>
                <th class="p-3 text-left w-44">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in paginatedList" :key="row.id" class="border-b hover:bg-muted/50">
                <td class="p-3">
                  <Checkbox 
                    :checked="isRowSelected(row)" 
                    @update:checked="(checked) => handleRowSelect(row, checked)"
                  />
                </td>
                <td class="p-3 text-sm">{{ row.id }}</td>
                <td class="p-3 text-sm font-medium">{{ row.name }}</td>
                <td class="p-3 text-sm">{{ row.description || '-' }}</td>
                <td class="p-3">
                  <Badge variant="outline">{{ row.permissionCount || 0 }}</Badge>
                </td>
                <td class="p-3">
                  <div class="flex gap-2">
                    <Button variant="outline" size="sm" @click="handleEdit(row)">
                      <Edit class="h-3.5 w-3.5 mr-1" />
                      编辑
                    </Button>
                    <Button variant="destructive" size="sm" @click="confirmDelete(row)">
                      <Trash2 class="h-3.5 w-3.5 mr-1" />
                      删除
                    </Button>
                  </div>
                </td>
              </tr>
              <tr v-if="paginatedList.length === 0">
                <td colspan="6" class="p-8 text-center text-muted-foreground">
                  暂无数据
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-if="pagination.total > 0" class="mt-4 flex items-center justify-between">
          <div class="text-sm text-muted-foreground">
            共 {{ pagination.total }} 条记录
          </div>
          <div class="flex items-center gap-4">
            <Select v-model:model-value="pagination.pageSize" @update:model-value="handlePageSizeChange">
              <SelectTrigger class="w-[100px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10 / 页</SelectItem>
                <SelectItem value="20">20 / 页</SelectItem>
                <SelectItem value="50">50 / 页</SelectItem>
                <SelectItem value="100">100 / 页</SelectItem>
              </SelectContent>
            </Select>
            <div class="flex gap-1">
              <Button 
                variant="outline" 
                size="sm" 
                :disabled="pagination.current === 1"
                @click="handlePageChange(pagination.current - 1)"
              >
                上一页
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                :disabled="pagination.current * pagination.pageSize >= pagination.total"
                @click="handlePageChange(pagination.current + 1)"
              >
                下一页
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="dialogVisible">
      <DialogContent class="max-w-[600px]">
        <DialogHeader>
          <DialogTitle>{{ dialogTitle }}</DialogTitle>
        </DialogHeader>
        
        <div class="space-y-4 py-4 max-h-[60vh] overflow-y-auto pr-2">
          <div class="space-y-2">
            <label class="text-sm font-medium">角色名称</label>
            <Input
              v-model="formData.name"
              placeholder="请输入角色名称"
              :class="formErrors.name ? 'border-red-500' : ''"
            />
            <p v-if="formErrors.name" class="text-xs text-red-500">{{ formErrors.name }}</p>
          </div>
          
          <div class="space-y-2">
            <label class="text-sm font-medium">角色描述</label>
            <textarea
              v-model="formData.description"
              placeholder="请输入角色描述"
              rows="3"
              class="w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
          
          <div class="space-y-2">
            <div class="flex items-center justify-between">
              <label class="text-sm font-medium">权限配置</label>
              <div class="flex gap-2">
                <Button variant="outline" size="sm" @click="selectAllPermissions">全选</Button>
                <Button variant="outline" size="sm" @click="clearAllPermissions">清空</Button>
              </div>
            </div>
            <div class="border rounded-md p-3 max-h-[300px] overflow-y-auto space-y-1">
              <div 
                v-for="permission in permissionList" 
                :key="permission.id"
                class="flex items-center gap-2 p-2 rounded hover:bg-muted cursor-pointer"
                @click="togglePermission(permission.id)"
              >
                <Checkbox :checked="isPermissionSelected(permission.id)" />
                <span class="text-sm">{{ permission.name }}</span>
              </div>
            </div>
          </div>
        </div>
        
        <DialogFooter>
          <Button variant="outline" @click="dialogVisible = false">取消</Button>
          <Button @click="handleSubmit">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="showDeleteConfirm">
      <DialogContent class="max-w-[400px]">
        <DialogHeader>
          <DialogTitle>删除确认</DialogTitle>
        </DialogHeader>
        <p class="py-4 text-sm">
          确定要删除角色 "{{ pendingDeleteRow?.name }}" 吗？
        </p>
        <DialogFooter>
          <Button variant="outline" @click="showDeleteConfirm = false">取消</Button>
          <Button variant="destructive" @click="handleDelete">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="showBatchDeleteConfirm">
      <DialogContent class="max-w-[400px]">
        <DialogHeader>
          <DialogTitle>批量删除确认</DialogTitle>
        </DialogHeader>
        <p class="py-4 text-sm">
          确定要删除选中的 {{ selectedRows.length }} 个角色吗？
        </p>
        <DialogFooter>
          <Button variant="outline" @click="showBatchDeleteConfirm = false">取消</Button>
          <Button variant="destructive" @click="confirmBatchDelete">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
