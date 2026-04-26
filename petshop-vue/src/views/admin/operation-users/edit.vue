<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { ElMessage } from 'element-plus'
import {
  getOperationUserById,
  addOperationUser,
  updateOperationUser,
  getOperationRoles,
  getPermissions,
  type OperationUser,
  type OperationRole,
  type Permission
} from '@/api/admin/operationUser'
import { ArrowLeft } from '@element-plus/icons-vue'
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()

const loading = ref(false)
const saving = ref(false)
const isEdit = ref(false)
const currentUserId = ref<number | null>(null)

const roleList = ref<OperationRole[]>([])
const permissionList = ref<Permission[]>([])

const formData = ref({
  name: '',
  phone: '',
  email: '',
  roleId: 0,
  position: '',
  department: '',
  entryDate: '',
  status: 'active' as 'active' | 'disabled',
  permissions: [] as number[]
})

const formRef = ref()

const rules = {
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  phone: [
    { required: true, message: '请输入电话', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }
  ],
  roleId: [{ required: true, message: '请选择角色', trigger: 'change' }],
  position: [{ required: true, message: '请输入岗位', trigger: 'blur' }]
}

const roleOptions = computed(() => {
  return roleList.value.map(role => ({
    label: role.name,
    value: role.id
  }))
})

const departmentOptions = [
  { label: '运营部', value: '运营部' },
  { label: '客服部', value: '客服部' },
  { label: '市场部', value: '市场部' },
  { label: '技术部', value: '技术部' },
  { label: '人力资源部', value: '人力资源部' },
  { label: '财务部', value: '财务部' }
]

const loadRoles = async () => {
  try {
    const data = await getOperationRoles()
    roleList.value = data
  } catch (error) {
    ElMessage.error('加载角色列表失败')
  }
}

const loadPermissions = async () => {
  try {
    const data = await getPermissions()
    permissionList.value = data
  } catch (error) {
    ElMessage.error('加载权限列表失败')
  }
}

const loadUser = async () => {
  const userId = route.query.id as string
  if (!userId) {
    isEdit.value = false
    return
  }
  
  isEdit.value = true
  currentUserId.value = parseInt(userId)
  loading.value = true
  
  try {
    const data = await getOperationUserById(currentUserId.value)
    formData.value = {
      name: data.name,
      phone: data.phone,
      email: data.email,
      roleId: data.roleId,
      position: data.position,
      department: data.department || '',
      entryDate: data.entryDate || '',
      status: data.status,
      permissions: []
    }
  } catch (error) {
    ElMessage.error('加载用户信息失败')
  } finally {
    loading.value = false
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

const handleSubmit = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid: boolean) => {
    if (!valid) return
    
    saving.value = true
    try {
      const submitData = {
        name: formData.value.name,
        phone: formData.value.phone,
        email: formData.value.email,
        roleId: formData.value.roleId,
        position: formData.value.position,
        department: formData.value.department,
        entryDate: formData.value.entryDate,
        status: formData.value.status
      }
      
      if (isEdit.value && currentUserId.value) {
        await updateOperationUser(currentUserId.value, submitData)
        ElMessage.success('更新成功')
      } else {
        await addOperationUser(submitData)
        ElMessage.success('添加成功')
      }
      
      router.back()
    } catch (error) {
      ElMessage.error(isEdit.value ? '更新失败' : '添加失败')
    } finally {
      saving.value = false
    }
  })
}

const handleBack = () => {
  router.back()
}

onMounted(async () => {
  await loadRoles()
  await loadPermissions()
  await loadUser()
})
</script>

<template>
  <div class="operation-user-edit">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item :to="{ path: '/admin/operation-users' }">运营人员管理</el-breadcrumb-item>
      <el-breadcrumb-item>{{ isEdit ? '编辑运营人员' : '添加运营人员' }}</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="form-card">
      <template #header>
        <div class="card-header">
          <span>{{ isEdit ? '编辑运营人员' : '添加运营人员' }}</span>
          <el-button @click="handleBack">
            <el-icon><ArrowLeft /></el-icon> 返回
          </el-button>
        </div>
      </template>

      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="120px"
        v-loading="loading"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="姓名" prop="name">
              <el-input
                v-model="formData.name"
                placeholder="请输入姓名"
                clearable
              />
            </el-form-item>
          </el-col>
          
          <el-col :span="12">
            <el-form-item label="电话" prop="phone">
              <el-input
                v-model="formData.phone"
                placeholder="请输入手机号"
                clearable
                maxlength="11"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="邮箱" prop="email">
              <el-input
                v-model="formData.email"
                placeholder="请输入邮箱"
                clearable
              />
            </el-form-item>
          </el-col>
          
          <el-col :span="12">
            <el-form-item label="角色" prop="roleId">
              <el-select
                v-model="formData.roleId"
                placeholder="请选择角色"
                style="width: 100%"
              >
                <el-option
                  v-for="option in roleOptions"
                  :key="option.value"
                  :label="option.label"
                  :value="option.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="岗位" prop="position">
              <el-input
                v-model="formData.position"
                placeholder="请输入岗位名称"
                clearable
              />
            </el-form-item>
          </el-col>
          
          <el-col :span="12">
            <el-form-item label="部门">
              <el-select
                v-model="formData.department"
                placeholder="请选择部门"
                clearable
                style="width: 100%"
              >
                <el-option
                  v-for="dept in departmentOptions"
                  :key="dept.value"
                  :label="dept.label"
                  :value="dept.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="入职日期">
              <el-date-picker
                v-model="formData.entryDate"
                type="date"
                placeholder="选择入职日期"
                style="width: 100%"
                format="YYYY-MM-DD"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
          
          <el-col :span="12">
            <el-form-item label="状态">
              <el-radio-group v-model="formData.status">
                <el-radio label="active">正常</el-radio>
                <el-radio label="disabled">禁用</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="权限配置">
          <el-tree
            :data="permissionList"
            :props="{
              label: 'name',
              children: 'children'
            }"
            node-key="id"
            show-checkbox
            check-strictly
            @check-change="handlePermissionChange"
            style="max-height: 300px; overflow-y: auto; border: 1px solid #dcdfe6; border-radius: 4px; padding: 10px;"
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" :loading="saving" @click="handleSubmit">
            保存
          </el-button>
          <el-button @click="handleBack">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<style scoped>
.operation-user-edit {
  padding: 0;
}

.form-card {
  margin-top: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
