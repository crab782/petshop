﻿<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { toast } from 'sonner'
import {
  getOperationUsers,
  updateOperationUserStatus,
  resetOperationUserPassword,
  type OperationUser
} from '@/api/admin/operationUser'
import { Search, RefreshCw, Edit, Trash2, CheckCircle, XCircle, KeyRound } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table'
import { Checkbox } from '@/components/ui/checkbox'
import { useRouter } from 'vue-router'

const router = useRouter()

const loading = ref(false)
const searchQuery = ref('')
const statusFilter = ref('')
const departmentFilter = ref('')
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const selectedRows = ref<OperationUser[]>([])
const userList = ref<OperationUser[]>([])

const statusMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  active: { label: '正常', variant: 'default' },
  disabled: { label: '禁用', variant: 'destructive' }
}

const departmentOptions = [
  { label: '运营部', value: '运营部' },
  { label: '客服部', value: '客服部' },
  { label: '市场部', value: '市场部' },
  { label: '技术部', value: '技术部' },
  { label: '人力资源部', value: '人力资源部' },
  { label: '财务部', value: '财务部' }
]

const filteredUsers = computed(() => {
  let result = userList.value

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(user =>
      user.name.toLowerCase().includes(query) ||
      user.phone.includes(query) ||
      user.email.toLowerCase().includes(query)
    )
  }

  if (statusFilter.value) {
    result = result.filter(user => user.status === statusFilter.value)
  }

  if (departmentFilter.value) {
    result = result.filter(user => user.department === departmentFilter.value)
  }

  return result
})

const paginatedUsers = computed(() => {
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  pagination.value.total = filteredUsers.value.length
  return filteredUsers.value.slice(start, end)
})

const loadUsers = async () => {
  loading.value = true
  try {
    const data = await getOperationUsers()
    userList.value = data
    pagination.value.total = data.length
  } catch (error) {
    toast.error('加载人员列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.value.current = 1
}

const handleReset = () => {
  searchQuery.value = ''
  statusFilter.value = ''
  departmentFilter.value = ''
  pagination.value.current = 1
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
}

const handleSelectionChange = (row: OperationUser, checked: boolean) => {
  if (checked) {
    if (!selectedRows.value.find(r => r.id === row.id)) {
      selectedRows.value.push(row)
    }
  } else {
    selectedRows.value = selectedRows.value.filter(r => r.id !== row.id)
  }
}

const handleEdit = (row: OperationUser) => {
  router.push({ path: '/admin/operation-users/edit', query: { id: row.id.toString() } })
}

const handleDelete = async (row: OperationUser) => {
  try {
    if (confirm(`确定要删除人员 "${row.name}" 吗？`)) {
      toast.success('删除成功')
      loadUsers()
    }
  } catch (error) {
    toast.error('删除失败')
  }
}

const handleToggleStatus = async (row: OperationUser) => {
  try {
    const newStatus = row.status === 'active' ? 'disabled' : 'active'
    await updateOperationUserStatus(row.id, newStatus)
    row.status = newStatus
    toast.success(newStatus === 'active' ? '已启用' : '已禁用')
  } catch (error) {
    toast.error('状态更新失败')
  }
}

const handleResetPassword = async (row: OperationUser) => {
  try {
    if (confirm(`确定要重置 "${row.name}" 的密码吗？重置后密码将变为默认密码。`)) {
      await resetOperationUserPassword(row.id)
      toast.success('密码重置成功')
    }
  } catch (error) {
    toast.error('密码重置失败')
  }
}

const handleBatchEnable = async () => {
  if (selectedRows.value.length === 0) {
    toast.warning('请选择要启用的人员')
    return
  }
  try {
    for (const row of selectedRows.value) {
      await updateOperationUserStatus(row.id, 'active')
    }
    toast.success('批量启用成功')
    selectedRows.value = []
    loadUsers()
  } catch (error) {
    toast.error('批量操作失败')
  }
}

const handleBatchDisable = async () => {
  if (selectedRows.value.length === 0) {
    toast.warning('请选择要禁用的人员')
    return
  }
  try {
    for (const row of selectedRows.value) {
      await updateOperationUserStatus(row.id, 'disabled')
    }
    toast.success('批量禁用成功')
    selectedRows.value = []
    loadUsers()
  } catch (error) {
    toast.error('批量操作失败')
  }
}

const handleAdd = () => {
  router.push({ path: '/admin/operation-users/edit' })
}

onMounted(() => {
  loadUsers()
})
</script>

<template>
  <div class="p-6 space-y-6">
    <nav class="flex text-sm text-muted-foreground mb-4">
      <router-link to="/admin/dashboard" class="hover:text-foreground">首页</router-link>
      <span class="mx-2">/</span>
      <span class="text-foreground font-medium">运营人员管理</span>
    </nav>

    <Card>
      <CardHeader>
        <CardTitle>人员搜索</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap gap-4 items-end">
          <div class="relative w-[200px]">
            <Search class="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input v-model="searchQuery" placeholder="请输入姓名/电话/邮箱" class="pl-8" @keyup.enter="handleSearch" />
          </div>

          <Select v-model="statusFilter">
            <SelectTrigger class="w-[120px]"><SelectValue placeholder="全部状态" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="active">正常</SelectItem>
              <SelectItem value="disabled">禁用</SelectItem>
            </SelectContent>
          </Select>

          <Select v-model="departmentFilter">
            <SelectTrigger class="w-[150px]"><SelectValue placeholder="全部部门" /></SelectTrigger>
            <SelectContent>
              <SelectItem v-for="dept in departmentOptions" :key="dept.value" :value="dept.value">
                {{ dept.label }}
              </SelectItem>
            </SelectContent>
          </Select>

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
          <Button @click="handleAdd">添加人员</Button>
          <Button variant="outline" :disabled="selectedRows.length === 0" @click="handleBatchEnable">批量启用</Button>
          <Button variant="outline" :disabled="selectedRows.length === 0" @click="handleBatchDisable">批量禁用</Button>
        </div>

        <div class="rounded-md border">
          <Table v-if="!loading">
            <TableHeader>
              <TableRow>
                <TableHead class="w-[55px]"></TableHead>
                <TableHead class="w-[80px]">ID</TableHead>
                <TableHead>姓名</TableHead>
                <TableHead>电话</TableHead>
                <TableHead>邮箱</TableHead>
                <TableHead>部门</TableHead>
                <TableHead>岗位</TableHead>
                <TableHead>角色</TableHead>
                <TableHead class="w-[100px]">状态</TableHead>
                <TableHead class="w-[250px]">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="row in paginatedUsers" :key="row.id">
                <TableCell><Checkbox :checked="selectedRows.some(r => r.id === row.id)" @update:checked="(checked: boolean) => handleSelectionChange(row, checked)" /></TableCell>
                <TableCell>{{ row.id }}</TableCell>
                <TableCell>{{ row.name }}</TableCell>
                <TableCell>{{ row.phone }}</TableCell>
                <TableCell>{{ row.email }}</TableCell>
                <TableCell>{{ row.department || '-' }}</TableCell>
                <TableCell>{{ row.position }}</TableCell>
                <TableCell>{{ row.roleName }}</TableCell>
                <TableCell><Badge :variant="statusMap[row.status]?.variant || 'outline'">{{ statusMap[row.status]?.label || row.status }}</Badge></TableCell>
                <TableCell>
                  <div class="flex gap-2">
                    <Button variant="outline" size="sm" @click="handleEdit(row)"><Edit class="mr-1 h-3 w-3" />编辑</Button>
                    <Button variant="outline" size="sm" @click="handleToggleStatus(row)">
                      <component :is="row.status === 'active' ? XCircle : CheckCircle" class="mr-1 h-3 w-3" />
                      {{ row.status === 'active' ? '禁用' : '启用' }}
                    </Button>
                    <Button variant="outline" size="sm" @click="handleResetPassword(row)"><KeyRound class="mr-1 h-3 w-3" />重置密码</Button>
                    <Button variant="destructive" size="sm" @click="handleDelete(row)"><Trash2 class="mr-1 h-3 w-3" />删除</Button>
                  </div>
                </TableCell>
              </TableRow>
              <TableRow v-if="paginatedUsers.length === 0"><TableCell colspan="10" class="text-center text-muted-foreground">暂无数据</TableCell></TableRow>
            </TableBody>
          </Table>
          <div v-else class="flex items-center justify-center py-8"><RefreshCw class="h-8 w-8 animate-spin text-muted-foreground" /></div>
        </div>

        <div class="flex items-center justify-end mt-4 gap-2">
          <span class="text-sm text-muted-foreground">共 {{ pagination.total }} 条</span>
          <Select :model-value="pagination.pageSize.toString()" @update:model-value="handlePageSizeChange(parseInt($event))">
            <SelectTrigger class="w-[80px]"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="10">10</SelectItem><SelectItem value="20">20</SelectItem><SelectItem value="50">50</SelectItem><SelectItem value="100">100</SelectItem></SelectContent>
          </Select>
          <Button variant="outline" size="sm" :disabled="pagination.current === 1" @click="handlePageChange(pagination.current - 1)">上一页</Button>
          <span class="text-sm">第 {{ pagination.current }} 页</span>
          <Button variant="outline" size="sm" :disabled="pagination.current * pagination.pageSize >= pagination.total" @click="handlePageChange(pagination.current + 1)">下一页</Button>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
