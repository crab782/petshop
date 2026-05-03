<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { Plus, Pencil, Trash2 } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { getRoleList, deleteRole, assignPermissions } from '@/api/merchantRole'
import { getPermissionList } from '@/api/merchantPermission'

interface Role {
  id: number
  name: string
  description: string
  permissionCount: number
  isDefault: boolean
  createdAt: string
  permissions?: string[]
}

interface Permission {
  code: string
  name: string
  children?: Permission[]
}

const router = useRouter()

const loading = ref(false)
const assignLoading = ref(false)
const tableData = ref<Role[]>([])
const permissionDialogVisible = ref(false)
const currentRole = ref<Role | null>(null)
const selectedPermissions = ref<string[]>([])

const permissionTree = ref<Permission[]>([])

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      pageSize: pagination.pageSize
    }
    const res = await getRoleList(params)
    tableData.value = res.data.records || []
    pagination.total = res.data.total || 0
  } catch (error) {
    toast.error('获取角色列表失败')
  } finally {
    loading.value = false
  }
}

const fetchPermissionList = async () => {
  try {
    const res = await getPermissionList()
    permissionTree.value = res.data || []
  } catch (error) {
    toast.error('获取权限列表失败')
  }
}

const handleCreate = () => {
  router.push('/merchant/roles/edit')
}

const handleEdit = (row: Role) => {
  router.push(`/merchant/roles/edit?id=${row.id}`)
}

const handleAssignPermissions = async (row: Role) => {
  currentRole.value = row
  selectedPermissions.value = row.permissions || []
  permissionDialogVisible.value = true
  await fetchPermissionList()
}

const handleTogglePermission = (code: string) => {
  const index = selectedPermissions.value.indexOf(code)
  if (index > -1) {
    selectedPermissions.value.splice(index, 1)
  } else {
    selectedPermissions.value.push(code)
  }
}

const confirmAssignPermissions = async () => {
  if (!currentRole.value) return

  assignLoading.value = true
  try {
    await assignPermissions(currentRole.value.id, {
      permissionCodes: selectedPermissions.value
    })

    toast.success('分配权限成功')
    permissionDialogVisible.value = false
    fetchData()
  } catch (error) {
    toast.error('分配权限失败')
  } finally {
    assignLoading.value = false
  }
}

const handleDelete = async (row: Role) => {
  if (!confirm('确定要删除该角色吗？')) return

  try {
    await deleteRole(row.id)
    toast.success('删除成功')
    fetchData()
  } catch (error: any) {
    toast.error('删除失败')
  }
}

const renderPermissionTree = (permissions: Permission[], level = 0) => {
  return permissions.map(p => ({
    ...p,
    level,
    children: p.children
  }))
}

onMounted(() => {
  fetchData()
})
</script>

<template>
  <div class="roles-container max-w-6xl mx-auto">
    <Card>
      <CardHeader>
        <div class="flex justify-between items-center">
          <h2 class="text-xl font-semibold">角色管理</h2>
          <Button @click="handleCreate" class="flex items-center gap-2">
            <Plus class="w-4 h-4" />
            创建角色
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div v-if="loading" class="flex justify-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
        <div v-else>
          <div class="rounded-md border overflow-hidden">
            <table class="w-full text-sm">
              <thead>
                <tr class="border-b bg-muted/50">
                  <th class="p-3 text-left font-medium">ID</th>
                  <th class="p-3 text-left font-medium">角色名称</th>
                  <th class="p-3 text-left font-medium">描述</th>
                  <th class="p-3 text-left font-medium">权限数量</th>
                  <th class="p-3 text-left font-medium">创建时间</th>
                  <th class="p-3 text-right font-medium">操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in tableData" :key="row.id" class="border-b hover:bg-muted/30">
                  <td class="p-3">{{ row.id }}</td>
                  <td class="p-3 font-medium">{{ row.name }}</td>
                  <td class="p-3">{{ row.description }}</td>
                  <td class="p-3">{{ row.permissionCount }}</td>
                  <td class="p-3">{{ row.createdAt }}</td>
                  <td class="p-3 text-right">
                    <div class="flex justify-end gap-2">
                      <Button size="sm" variant="outline" @click="handleEdit(row)">编辑</Button>
                      <Button size="sm" variant="outline" @click="handleAssignPermissions(row)">分配权限</Button>
                      <Button v-if="!row.isDefault" size="sm" variant="destructive" @click="handleDelete(row)">删除</Button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          
          <div class="flex justify-between items-center mt-4">
            <span class="text-sm text-muted-foreground">共 {{ pagination.total }} 条</span>
            <div class="flex gap-2">
              <select v-model="pagination.pageSize" @change="fetchData" class="rounded-md border px-2 py-1 text-sm">
                <option :value="10">10条/页</option>
                <option :value="20">20条/页</option>
                <option :value="50">50条/页</option>
                <option :value="100">100条/页</option>
              </select>
              <Button variant="outline" size="sm" :disabled="pagination.page <= 1" @click="pagination.page--; fetchData()">上一页</Button>
              <Button variant="outline" size="sm" :disabled="pagination.page >= Math.ceil(pagination.total / pagination.pageSize)" @click="pagination.page++; fetchData()">下一页</Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <div v-if="permissionDialogVisible" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50" @click.self="permissionDialogVisible = false">
      <div class="bg-background rounded-lg shadow-lg max-w-md w-full p-6 max-h-[80vh] overflow-auto">
        <h3 class="text-lg font-semibold mb-4">分配权限 - {{ currentRole?.name }}</h3>
        <div class="space-y-2 mb-4 max-h-60 overflow-y-auto">
          <template v-for="perm in permissionTree" :key="perm.code">
            <div class="flex items-center gap-2 p-2 rounded hover:bg-muted">
              <input type="checkbox" :checked="selectedPermissions.includes(perm.code)" @change="handleTogglePermission(perm.code)" class="rounded" />
              <span class="text-sm">{{ perm.name }}</span>
            </div>
            <div v-if="perm.children" v-for="child in perm.children" :key="child.code" class="flex items-center gap-2 p-2 pl-8 rounded hover:bg-muted">
              <input type="checkbox" :checked="selectedPermissions.includes(child.code)" @change="handleTogglePermission(child.code)" class="rounded" />
              <span class="text-sm">{{ child.name }}</span>
            </div>
          </template>
        </div>
        <div class="flex justify-end gap-2">
          <Button variant="outline" @click="permissionDialogVisible = false">取消</Button>
          <Button @click="confirmAssignPermissions" :loading="assignLoading">确定</Button>
        </div>
      </div>
    </div>
  </div>
</template>
