<template>
  <div class="staff-edit-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>{{ isEdit ? '编辑员工' : '创建员工' }}</span>
          <el-button @click="handleBack">返回</el-button>
        </div>
      </template>

      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="100px"
        style="max-width: 600px"
      >
        <el-form-item label="姓名" prop="name">
          <el-input v-model="form.name" placeholder="请输入姓名" maxlength="50" show-word-limit />
        </el-form-item>

        <el-form-item label="手机号" prop="phone">
          <el-input v-model="form.phone" placeholder="请输入手机号" maxlength="20" />
        </el-form-item>

        <el-form-item label="邮箱" prop="email">
          <el-input v-model="form.email" placeholder="请输入邮箱" maxlength="100" />
        </el-form-item>

        <el-form-item v-if="!isEdit" label="密码" prop="password">
          <el-input
            v-model="form.password"
            type="password"
            placeholder="请输入密码（至少 6 位）"
            show-password
            maxlength="50"
          />
        </el-form-item>

        <el-form-item label="角色" prop="roleId">
          <el-select v-model="form.roleId" placeholder="请选择角色" style="width: 100%">
            <el-option
              v-for="role in roleList"
              :key="role.id"
              :label="role.name"
              :value="role.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="状态" prop="status">
          <el-switch
            v-model="form.status"
            active-value="enabled"
            inactive-value="disabled"
            active-text="启用"
            inactive-text="禁用"
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" :loading="submitLoading" @click="handleSubmit">
            保存
          </el-button>
          <el-button @click="handleBack">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { getStaffDetail, createStaff, updateStaff } from '@/api/merchantStaff'
import { getRoleList } from '@/api/merchantRole'

interface Role {
  id: number
  name: string
  description: string
}

const router = useRouter()
const route = useRoute()
const formRef = ref<FormInstance>()
const submitLoading = ref(false)
const roleList = ref<Role[]>([])

const form = reactive({
  name: '',
  phone: '',
  email: '',
  password: '',
  roleId: null as number | null,
  status: 'enabled' as 'enabled' | 'disabled'
})

const isEdit = computed(() => !!route.query.id)

const validatePhone = (rule: any, value: string, callback: any) => {
  if (!value) {
    callback()
    return
  }
  const phoneReg = /^1[3-9]\d{9}$/
  if (!phoneReg.test(value)) {
    callback(new Error('请输入正确的手机号'))
  } else {
    callback()
  }
}

const validateEmail = (rule: any, value: string, callback: any) => {
  if (!value) {
    callback()
    return
  }
  const emailReg = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailReg.test(value)) {
    callback(new Error('请输入正确的邮箱格式'))
  } else {
    callback()
  }
}

const rules = reactive<FormRules>({
  name: [
    { required: true, message: '请输入姓名', trigger: 'blur' },
    { max: 50, message: '姓名不能超过 50 个字符', trigger: 'blur' }
  ],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { validator: validatePhone, trigger: 'blur' }
  ],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' },
    { validator: validateEmail, trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码至少 6 位', trigger: 'blur' },
    { max: 50, message: '密码不能超过 50 个字符', trigger: 'blur' }
  ],
  roleId: [
    { required: true, message: '请选择角色', trigger: 'change' }
  ],
  status: [
    { required: true, message: '请选择状态', trigger: 'change' }
  ]
})

const fetchRoleList = async () => {
  try {
    const res = await getRoleList({ pageSize: 100 })
    roleList.value = res.data.records || []
    if (roleList.value.length > 0 && !form.roleId) {
      form.roleId = roleList.value[0].id
    }
  } catch (error) {
    ElMessage.error('获取角色列表失败')
  }
}

const fetchStaffDetail = async (id: number) => {
  try {
    const res = await getStaffDetail(id)
    const data = res.data
    form.name = data.name
    form.phone = data.phone
    form.email = data.email
    form.roleId = data.roleId
    form.status = data.status
  } catch (error) {
    ElMessage.error('获取员工详情失败')
  }
}

const handleSubmit = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (!valid) return

    submitLoading.value = true
    try {
      if (isEdit.value) {
        const staffId = route.query.id as string
        await updateStaff(Number(staffId), {
          name: form.name,
          phone: form.phone,
          email: form.email,
          roleId: form.roleId,
          status: form.status
        })
        ElMessage.success('更新成功')
      } else {
        await createStaff({
          name: form.name,
          phone: form.phone,
          email: form.email,
          password: form.password,
          roleId: form.roleId,
          status: form.status
        })
        ElMessage.success('创建成功')
      }
      handleBack()
    } catch (error) {
      ElMessage.error(isEdit.value ? '更新失败' : '创建失败')
    } finally {
      submitLoading.value = false
    }
  })
}

const handleBack = () => {
  router.push('/merchant/staff')
}

onMounted(() => {
  fetchRoleList()
  if (route.query.id) {
    fetchStaffDetail(Number(route.query.id))
  }
})
</script>

<style scoped lang="scss">
.staff-edit-container {
  padding: 20px;

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
}
</style>
