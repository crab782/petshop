<template>
  <div class="role-edit-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>{{ isEdit ? '编辑角色' : '创建角色' }}</span>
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
        <el-form-item label="角色名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入角色名称" maxlength="50" show-word-limit />
        </el-form-item>

        <el-form-item label="描述" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="4"
            placeholder="请输入角色描述"
            maxlength="255"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="权限选择" prop="permissions">
          <el-tree
            ref="treeRef"
            :data="permissionTree"
            :props="{ children: 'children', label: 'name', value: 'code' }"
            show-checkbox
            default-expand-all
            node-key="code"
            :default-checked-keys="form.permissions"
            @check="handlePermissionCheck"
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
import { ElMessage, type FormInstance, type FormRules, type ElTree } from 'element-plus'
import { getRoleDetail, createRole, updateRole } from '@/api/merchantRole'
import { getPermissionList } from '@/api/merchantPermission'

interface Permission {
  code: string
  name: string
  children?: Permission[]
}

const router = useRouter()
const route = useRoute()
const formRef = ref<FormInstance>()
const treeRef = ref<InstanceType<typeof ElTree>>()
const submitLoading = ref(false)
const permissionTree = ref<Permission[]>([])

const form = reactive({
  name: '',
  description: '',
  permissions: [] as string[]
})

const isEdit = computed(() => !!route.query.id)

const rules = reactive<FormRules>({
  name: [
    { required: true, message: '请输入角色名称', trigger: 'blur' },
    { min: 2, message: '角色名称至少 2 个字符', trigger: 'blur' },
    { max: 50, message: '角色名称不能超过 50 个字符', trigger: 'blur' }
  ],
  description: [
    { max: 255, message: '描述不能超过 255 个字符', trigger: 'blur' }
  ],
  permissions: [
    { required: true, message: '请至少选择一个权限', trigger: 'change' }
  ]
})

const fetchPermissionList = async () => {
  try {
    const res = await getPermissionList()
    permissionTree.value = res.data || []
  } catch (error) {
    ElMessage.error('获取权限列表失败')
  }
}

const fetchRoleDetail = async (id: number) => {
  try {
    const res = await getRoleDetail(id)
    const data = res.data
    form.name = data.name
    form.description = data.description
    form.permissions = data.permissions || []
  } catch (error) {
    ElMessage.error('获取角色详情失败')
  }
}

const handlePermissionCheck = () => {
  if (treeRef.value) {
    const checkedKeys = treeRef.value.getCheckedKeys() as string[]
    const halfCheckedKeys = treeRef.value.getHalfCheckedKeys() as string[]
    form.permissions = [...checkedKeys, ...halfCheckedKeys]
  }
}

const handleSubmit = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (!valid) return

    if (form.permissions.length === 0) {
      ElMessage.warning('请至少选择一个权限')
      return
    }

    submitLoading.value = true
    try {
      if (isEdit.value) {
        const roleId = route.query.id as string
        await updateRole(Number(roleId), {
          name: form.name,
          description: form.description,
          permissionCodes: form.permissions
        })
        ElMessage.success('更新成功')
      } else {
        await createRole({
          name: form.name,
          description: form.description,
          permissionCodes: form.permissions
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
  router.push('/merchant/roles')
}

onMounted(() => {
  fetchPermissionList()
  if (route.query.id) {
    fetchRoleDetail(Number(route.query.id))
  }
})
</script>

<style scoped lang="scss">
.role-edit-container {
  padding: 20px;

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  :deep(.el-tree) {
    max-height: 400px;
    overflow-y: auto;
    border: 1px solid #ebeef5;
    border-radius: 4px;
    padding: 10px;
  }
}
</style>
