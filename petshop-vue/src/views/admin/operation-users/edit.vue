<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { toast } from 'sonner'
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
import { ArrowLeft } from 'lucide-vue-next'
import { useRouter, useRoute } from 'vue-router'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'

const router = useRouter()
const route = useRoute()

const loading = ref(false)
const saving = ref(false)
const isEdit = ref(false)
const currentUserId = ref<number | null>(null)
const formErrors = ref<Record<string, string>>({})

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
    toast.error('加载角色列表失败')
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
    toast.error('加载用户信息失败')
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

const isPermissionChecked = (permissionId: number): boolean => {
  return formData.value.permissions.includes(permissionId)
}

const validateForm = () => {
  formErrors.value = {}
  let valid = true

  if (!formData.value.name.trim()) {
    formErrors.value.name = '请输入姓名'
    valid = false
  }

  if (!formData.value.phone.trim()) {
    formErrors.value.phone = '请输入电话'
    valid = false
  } else if (!/^1[3-9]\d{9}$/.test(formData.value.phone)) {
    formErrors.value.phone = '请输入正确的手机号'
    valid = false
  }

  if (!formData.value.email.trim()) {
    formErrors.value.email = '请输入邮箱'
    valid = false
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.value.email)) {
    formErrors.value.email = '请输入正确的邮箱格式'
    valid = false
  }

  if (!formData.value.roleId) {
    formErrors.value.roleId = '请选择角色'
    valid = false
  }

  if (!formData.value.position.trim()) {
    formErrors.value.position = '请输入岗位'
    valid = false
  }

  return valid
}

const handleSubmit = async () => {
  if (!validateForm()) return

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
      toast.success('更新成功')
    } else {
      await addOperationUser(submitData)
      toast.success('添加成功')
    }

    router.back()
  } catch (error) {
    toast.error(isEdit.value ? '更新失败' : '添加失败')
  } finally {
    saving.value = false
  }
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
  <div class="p-6 space-y-6">
    <nav class="flex text-sm text-muted-foreground mb-4">
      <router-link to="/admin/dashboard" class="hover:text-foreground">首页</router-link>
      <span class="mx-2">/</span>
      <router-link to="/admin/operation-users" class="hover:text-foreground">运营人员管理</router-link>
      <span class="mx-2">/</span>
      <span class="text-foreground font-medium">{{ isEdit ? '编辑运营人员' : '添加运营人员' }}</span>
    </nav>

    <Card v-loading="loading">
      <CardHeader>
        <div class="flex justify-between items-center">
          <CardTitle>{{ isEdit ? '编辑运营人员' : '添加运营人员' }}</CardTitle>
          <Button variant="outline" @click="handleBack"><ArrowLeft class="mr-2 h-4 w-4" />返回</Button>
        </div>
      </CardHeader>
      <CardContent>
        <div class="space-y-6">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>姓名 <span class="text-destructive">*</span></Label>
              <Input v-model="formData.name" placeholder="请输入姓名" />
              <p v-if="formErrors.name" class="text-sm text-destructive">{{ formErrors.name }}</p>
            </div>

            <div class="space-y-2">
              <Label>电话 <span class="text-destructive">*</span></Label>
              <Input v-model="formData.phone" placeholder="请输入手机号" maxlength="11" />
              <p v-if="formErrors.phone" class="text-sm text-destructive">{{ formErrors.phone }}</p>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>邮箱 <span class="text-destructive">*</span></Label>
              <Input v-model="formData.email" placeholder="请输入邮箱" type="email" />
              <p v-if="formErrors.email" class="text-sm text-destructive">{{ formErrors.email }}</p>
            </div>

            <div class="space-y-2">
              <Label>角色 <span class="text-destructive">*</span></Label>
              <Select v-model="formData.roleId">
                <SelectTrigger><SelectValue placeholder="请选择角色" /></SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="option in roleOptions" :key="option.value" :value="option.value">
                    {{ option.label }}
                  </SelectItem>
                </SelectContent>
              </Select>
              <p v-if="formErrors.roleId" class="text-sm text-destructive">{{ formErrors.roleId }}</p>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>岗位 <span class="text-destructive">*</span></Label>
              <Input v-model="formData.position" placeholder="请输入岗位名称" />
              <p v-if="formErrors.position" class="text-sm text-destructive">{{ formErrors.position }}</p>
            </div>

            <div class="space-y-2">
              <Label>部门</Label>
              <Select v-model="formData.department">
                <SelectTrigger><SelectValue placeholder="请选择部门" /></SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="dept in departmentOptions" :key="dept.value" :value="dept.value">
                    {{ dept.label }}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>入职日期</Label>
              <Input v-model="formData.entryDate" type="date" />
            </div>

            <div class="space-y-2">
              <Label>状态</Label>
              <div class="flex gap-4">
                <div class="flex items-center gap-2">
                  <input type="radio" value="active" v-model="formData.status" id="status-active" class="w-4 h-4" />
                  <Label for="status-active">正常</Label>
                </div>
                <div class="flex items-center gap-2">
                  <input type="radio" value="disabled" v-model="formData.status" id="status-disabled" class="w-4 h-4" />
                  <Label for="status-disabled">禁用</Label>
                </div>
              </div>
            </div>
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

          <div class="flex gap-2 pt-4">
            <Button @click="handleSubmit" :disabled="saving">保存</Button>
            <Button variant="outline" @click="handleBack">取消</Button>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
