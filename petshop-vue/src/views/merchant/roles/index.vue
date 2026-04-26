<template>
  <div class="roles-container">
    <el-card class="table-card">
      <div class="table-header">
        <el-button type="primary" @click="handleCreate">
          <el-icon><Plus /></el-icon>
          创建角色
        </el-button>
      </div>

      <el-table
        v-loading="loading"
        :data="tableData"
        border
        stripe
        style="width: 100%"
      >
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="角色名称" width="150" />
        <el-table-column prop="description" label="描述" min-width="200" />
        <el-table-column prop="permissionCount" label="权限数量" width="100" />
        <el-table-column prop="createdAt" label="创建时间" width="180" />
        <el-table-column label="操作" fixed="right" width="280">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleEdit(row)">
              编辑
            </el-button>
            <el-button link type="primary" @click="handleAssignPermissions(row)">
              分配权限
            </el-button>
            <el-button
              v-if="!row.isDefault"
              link
              type="danger"
              @click="handleDelete(row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :total="pagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="fetchData"
          @current-change="fetchData"
        />
      </div>
    </el-card>

    <el-dialog
      v-model="permissionDialogVisible"
      title="分配权限"
      width="600px"
    >
      <el-form label-width="100px">
        <el-form-item label="角色名称">
          <el-input :model-value="currentRole?.name" disabled />
        </el-form-item>
        <el-form-item label="权限选择">
          <el-tree
            ref="treeRef"
            :data="permissionTree"
            :props="{ children: 'children', label: 'name', value: 'code' }"
            show-checkbox
            default-expand-all
            node-key="code"
            :default-checked-keys="selectedPermissions"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="permissionDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="assignLoading" @click="confirmAssignPermissions">
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type ElTree } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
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

const loading = ref(false)
const assignLoading = ref(false)
const tableData = ref<Role[]>([])
const permissionDialogVisible = ref(false)
const currentRole = ref<Role | null>(null)
const selectedPermissions = ref<string[]>([])
const treeRef = ref<InstanceType<typeof ElTree>>()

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
    ElMessage.error('获取角色列表失败')
  } finally {
    loading.value = false
  }
}

const fetchPermissionList = async () => {
  try {
    const res = await getPermissionList()
    permissionTree.value = res.data || []
  } catch (error) {
    ElMessage.error('获取权限列表失败')
  }
}

const handleCreate = () => {
  window.location.href = '/merchant/roles/edit'
}

const handleEdit = (row: Role) => {
  window.location.href = `/merchant/roles/edit?id=${row.id}`
}

const handleAssignPermissions = async (row: Role) => {
  currentRole.value = row
  selectedPermissions.value = row.permissions || []
  permissionDialogVisible.value = true

  await fetchPermissionList()
}

const confirmAssignPermissions = async () => {
  if (!currentRole.value || !treeRef.value) return

  assignLoading.value = true
  try {
    const checkedKeys = treeRef.value.getCheckedKeys() as string[]
    const halfCheckedKeys = treeRef.value.getHalfCheckedKeys() as string[]
    const allCheckedKeys = [...checkedKeys, ...halfCheckedKeys]

    await assignPermissions(currentRole.value.id, {
      permissionCodes: allCheckedKeys
    })

    ElMessage.success('分配权限成功')
    permissionDialogVisible.value = false
    fetchData()
  } catch (error) {
    ElMessage.error('分配权限失败')
  } finally {
    assignLoading.value = false
  }
}

const handleDelete = async (row: Role) => {
  try {
    await ElMessageBox.confirm('确定要删除该角色吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    await deleteRole(row.id)
    ElMessage.success('删除成功')
    fetchData()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped lang="scss">
.roles-container {
  padding: 20px;

  .table-card {
    .table-header {
      margin-bottom: 20px;
    }

    .pagination {
      margin-top: 20px;
      display: flex;
      justify-content: flex-end;
    }
  }
}
</style>
