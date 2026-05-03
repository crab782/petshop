<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { toast } from 'sonner'
import { getAllUsers, updateUserStatus, deleteUser, batchUpdateUserStatus, batchDeleteUsers } from '@/api/admin'
import type { User } from '@/api/admin'
import { Search, RefreshCw, Check, X, Eye, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Home, Users } from 'lucide-vue-next'
import { useRouter } from 'vue-router'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

const router = useRouter()

const loading = ref(false)
const userList = ref<User[]>([])
const searchQuery = ref('')
const selectedUsers = ref<User[]>([])
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const filteredUsers = ref<User[]>([])

const confirmDialog = ref({
  visible: false,
  title: '',
  message: '',
  type: 'warning' as 'warning' | 'danger' | 'info',
  onConfirm: () => {}
})

const handleSearch = () => {
  let result = userList.value
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = userList.value.filter(user =>
      user.username.toLowerCase().includes(query) ||
      (user.email && user.email.toLowerCase().includes(query))
    )
  }
  filteredUsers.value = result
  pagination.value.total = result.length
  pagination.value.current = 1
}

const handleReset = () => {
  searchQuery.value = ''
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
}

const isUserSelected = (user: User) => {
  return selectedUsers.value.some(u => u.id === user.id)
}

const toggleUserSelection = (user: User) => {
  if (isUserSelected(user)) {
    selectedUsers.value = selectedUsers.value.filter(u => u.id !== user.id)
  } else {
    selectedUsers.value.push(user)
  }
}

const toggleSelectAll = () => {
  if (selectedUsers.value.length === paginatedUsers.value.length) {
    selectedUsers.value = []
  } else {
    selectedUsers.value = [...paginatedUsers.value]
  }
}

const paginatedUsers = computed(() => {
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  return filteredUsers.value.slice(start, end)
})

const totalPages = computed(() => {
  return Math.ceil(pagination.value.total / pagination.value.pageSize)
})

const showConfirm = (title: string, message: string, type: 'warning' | 'danger' | 'info', onConfirm: () => void) => {
  confirmDialog.value = {
    visible: true,
    title,
    message,
    type,
    onConfirm
  }
}

const handleConfirm = () => {
  confirmDialog.value.onConfirm()
  confirmDialog.value.visible = false
}

const handleDelete = async (user: User) => {
  showConfirm(
    '删除确认',
    `确定要删除用户 "${user.username}" 吗？此操作不可恢复！`,
    'danger',
    async () => {
      try {
        const response = await fetch(`/api/admin/users/${user.id}`, {
          method: 'DELETE'
        })
        if (!response.ok) throw new Error('删除失败')
        toast.success('删除成功')
        loadUsers()
      } catch (error) {
        toast.error('删除失败')
        console.error('Error deleting user:', error)
      }
    }
  )
}

const handleBatchEnable = async () => {
  if (selectedUsers.value.length === 0) {
    toast.warning('请先选择要启用的用户')
    return
  }
  showConfirm(
    '批量启用',
    `确定要启用选中的 ${selectedUsers.value.length} 个用户吗？`,
    'info',
    async () => {
      try {
        const ids = selectedUsers.value.map(u => u.id)
        const response = await fetch('/api/admin/users/batch/status', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ ids, status: 'active' })
        })
        if (!response.ok) throw new Error('批量启用失败')
        toast.success('批量启用成功')
        loadUsers()
      } catch (error) {
        toast.error('批量启用失败')
        console.error('Error batch enabling users:', error)
      }
    }
  )
}

const handleBatchDisable = async () => {
  if (selectedUsers.value.length === 0) {
    toast.warning('请先选择要禁用的用户')
    return
  }
  showConfirm(
    '批量禁用',
    `确定要禁用选中的 ${selectedUsers.value.length} 个用户吗？`,
    'warning',
    async () => {
      try {
        const ids = selectedUsers.value.map(u => u.id)
        const response = await fetch('/api/admin/users/batch/status', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ ids, status: 'disabled' })
        })
        if (!response.ok) throw new Error('批量禁用失败')
        toast.success('批量禁用成功')
        loadUsers()
      } catch (error) {
        toast.error('批量禁用失败')
        console.error('Error batch disabling users:', error)
      }
    }
  )
}

const handleBatchDelete = async () => {
  if (selectedUsers.value.length === 0) {
    toast.warning('请先选择要删除的用户')
    return
  }
  showConfirm(
    '批量删除',
    `确定要删除选中的 ${selectedUsers.value.length} 个用户吗？此操作不可恢复！`,
    'danger',
    async () => {
      try {
        const ids = selectedUsers.value.map(u => u.id)
        const response = await fetch('/api/admin/users/batch', {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ ids })
        })
        if (!response.ok) throw new Error('批量删除失败')
        toast.success('批量删除成功')
        loadUsers()
      } catch (error) {
        toast.error('批量删除失败')
        console.error('Error batch deleting users:', error)
      }
    }
  )
}

const handleStatusChange = async (user: User) => {
  const action = user.status === '正常' ? '禁用' : '启用'
  const newStatus = user.status === '正常' ? 'disabled' : 'active'
  const displayStatus = user.status === '正常' ? '禁用' : '正常'

  showConfirm(
    `${action}确认`,
    `确定要${action}用户 "${user.username}" 吗？`,
    user.status === '正常' ? 'warning' : 'info',
    async () => {
      try {
        const response = await fetch(`/api/admin/users/${user.id}/status`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ status: newStatus })
        })
        if (!response.ok) throw new Error(`${action}失败`)
        
        toast.success(`${action}成功`)

        const targetUser = userList.value.find(u => u.id === user.id)
        if (targetUser) {
          targetUser.status = displayStatus
        }
        handleSearch()
      } catch (error) {
        toast.error(`${action}失败`)
        console.error(`Error ${action} user:`, error)
      }
    }
  )
}

const loadUsers = async () => {
  loading.value = true
  try {
    const response = await fetch('/api/admin/users')
    if (!response.ok) throw new Error('获取用户列表失败')
    const users = await response.json()
    userList.value = users.map((user: any) => ({
      id: user.id,
      username: user.username,
      email: user.email,
      phone: user.phone,
      status: user.status === 'active' ? '正常' : '禁用',
      createTime: user.createdAt ? new Date(user.createdAt).toLocaleString('zh-CN') : ''
    }))
    handleSearch()
  } catch (error) {
    toast.error('加载用户列表失败')
    console.error('Error loading users:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadUsers()
})
</script>

<template>
  <div class="user-management space-y-6">
    <nav class="flex items-center space-x-2 text-sm text-muted-foreground">
      <router-link to="/admin/dashboard" class="flex items-center hover:text-foreground transition-colors">
        <Home class="h-4 w-4" />
      </router-link>
      <span>/</span>
      <span class="flex items-center text-foreground font-medium">
        <Users class="h-4 w-4 mr-1" />
        用户管理
      </span>
    </nav>

    <Card>
      <CardHeader class="pb-4">
        <CardTitle class="text-lg">搜索筛选</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap items-end gap-4">
          <div class="flex-1 min-w-[250px]">
            <label class="text-sm font-medium mb-2 block">关键词搜索</label>
            <div class="relative">
              <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                v-model="searchQuery"
                placeholder="请输入用户名或邮箱"
                class="pl-10"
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
      <CardContent class="pt-6">
        <div class="flex items-center gap-4 mb-4 pb-4 border-b">
          <span class="text-sm text-muted-foreground">已选择 {{ selectedUsers.length }} 项</span>
          <Button
            variant="default"
            size="sm"
            class="bg-green-600 hover:bg-green-700"
            :disabled="selectedUsers.length === 0"
            @click="handleBatchEnable"
          >
            批量启用
          </Button>
          <Button
            variant="default"
            size="sm"
            class="bg-yellow-600 hover:bg-yellow-700"
            :disabled="selectedUsers.length === 0"
            @click="handleBatchDisable"
          >
            批量禁用
          </Button>
          <Button
            variant="destructive"
            size="sm"
            :disabled="selectedUsers.length === 0"
            @click="handleBatchDelete"
          >
            批量删除
          </Button>
        </div>

        <div class="rounded-md border">
          <div class="relative">
            <div v-if="loading" class="absolute inset-0 bg-background/50 flex items-center justify-center z-10">
              <div class="flex items-center gap-2">
                <div class="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                <span class="text-sm text-muted-foreground">加载中...</span>
              </div>
            </div>
            <table class="w-full text-sm">
              <thead>
                <tr class="border-b bg-muted/50">
                  <th class="h-12 px-4 text-left align-middle font-medium w-[55px]">
                    <Checkbox
                      :model-value="selectedUsers.length === paginatedUsers.length && paginatedUsers.length > 0"
                      @update:model-value="toggleSelectAll"
                    />
                  </th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[80px]">用户ID</th>
                  <th class="h-12 px-4 text-left align-middle font-medium min-w-[120px]">用户名</th>
                  <th class="h-12 px-4 text-left align-middle font-medium min-w-[180px]">邮箱</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[130px]">手机号</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[180px]">注册时间</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[100px]">状态</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[260px]">操作</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="user in paginatedUsers"
                  :key="user.id"
                  class="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted"
                >
                  <td class="p-4">
                    <Checkbox
                      :model-value="isUserSelected(user)"
                      @update:model-value="toggleUserSelection(user)"
                    />
                  </td>
                  <td class="p-4">{{ user.id }}</td>
                  <td class="p-4 font-medium">{{ user.username }}</td>
                  <td class="p-4 text-muted-foreground">{{ user.email || '-' }}</td>
                  <td class="p-4 text-muted-foreground">{{ user.phone || '-' }}</td>
                  <td class="p-4 text-muted-foreground">{{ user.createTime }}</td>
                  <td class="p-4">
                    <Badge
                      v-if="user.status === '正常'"
                      variant="default"
                      class="bg-green-100 text-green-800 hover:bg-green-100"
                    >
                      <Check class="h-3 w-3 mr-1" />
                      正常
                    </Badge>
                    <Badge
                      v-else
                      variant="destructive"
                    >
                      <X class="h-3 w-3 mr-1" />
                      禁用
                    </Badge>
                  </td>
                  <td class="p-4">
                    <div class="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        @click="router.push({ name: 'admin-user-detail', params: { id: user.id } })"
                      >
                        <Eye class="h-4 w-4 mr-1" />
                        详情
                      </Button>
                      <Button
                        v-if="user.status === '正常'"
                        variant="destructive"
                        size="sm"
                        @click="handleStatusChange(user)"
                      >
                        禁用
                      </Button>
                      <Button
                        v-else
                        variant="default"
                        size="sm"
                        class="bg-green-600 hover:bg-green-700"
                        @click="handleStatusChange(user)"
                      >
                        启用
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        @click="handleDelete(user)"
                      >
                        删除
                      </Button>
                    </div>
                  </td>
                </tr>
                <tr v-if="paginatedUsers.length === 0 && !loading">
                  <td colspan="8" class="p-8 text-center text-muted-foreground">
                    暂无数据
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="flex items-center justify-between mt-4">
          <div class="flex items-center gap-2 text-sm text-muted-foreground">
            <span>共 {{ pagination.total }} 条</span>
            <span>每页</span>
            <select
              v-model="pagination.pageSize"
              class="h-8 w-16 rounded-md border border-input bg-background px-2 text-sm"
              @change="handlePageSizeChange(pagination.pageSize)"
            >
              <option :value="10">10</option>
              <option :value="20">20</option>
              <option :value="50">50</option>
              <option :value="100">100</option>
            </select>
            <span>条</span>
          </div>
          <div class="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="pagination.current === 1"
              @click="handlePageChange(1)"
            >
              <ChevronsLeft class="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="pagination.current === 1"
              @click="handlePageChange(pagination.current - 1)"
            >
              <ChevronLeft class="h-4 w-4" />
            </Button>
            <div class="flex items-center gap-1 mx-2">
              <span class="text-sm">{{ pagination.current }}</span>
              <span class="text-sm text-muted-foreground">/</span>
              <span class="text-sm text-muted-foreground">{{ totalPages }}</span>
            </div>
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="pagination.current >= totalPages"
              @click="handlePageChange(pagination.current + 1)"
            >
              <ChevronRight class="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="pagination.current >= totalPages"
              @click="handlePageChange(totalPages)"
            >
              <ChevronsRight class="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="confirmDialog.visible">
      <DialogContent class="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{{ confirmDialog.title }}</DialogTitle>
          <DialogDescription>{{ confirmDialog.message }}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" @click="confirmDialog.visible = false">
            取消
          </Button>
          <Button
            :variant="confirmDialog.type === 'danger' ? 'destructive' : 'default'"
            @click="handleConfirm"
          >
            确定
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
