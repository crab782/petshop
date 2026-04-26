<template>
  <div class="department-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>科室管理</span>
          <el-button type="primary" @click="handleAdd">添加科室</el-button>
        </div>
      </template>

      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="宠物类型">
          <el-select v-model="searchForm.petTypeId" placeholder="全部" clearable @change="handleSearch">
            <el-option v-for="pt in petTypes" :key="pt.id" :label="pt.name" :value="pt.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部" clearable @change="handleSearch">
            <el-option label="启用" value="active" />
            <el-option label="禁用" value="inactive" />
          </el-select>
        </el-form-item>
      </el-form>

      <el-table :data="departments" v-loading="loading">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="科室名称" />
        <el-table-column prop="petTypeName" label="关联宠物类型">
          <template #default="{ row }">
            {{ row.petType?.name || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="description" label="描述" show-overflow-tooltip />
        <el-table-column prop="status" label="状态">
          <template #default="{ row }">
            <el-tag v-if="row.status === 'active'" type="success">启用</el-tag>
            <el-tag v-else type="info">禁用</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleEdit(row)">编辑</el-button>
            <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="500px">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="科室名称" prop="name">
          <el-input v-model="form.name" placeholder="如：猫专科、皮肤科" />
        </el-form-item>
        <el-form-item label="关联宠物类型" prop="petTypeId">
          <el-select v-model="form.petTypeId" placeholder="请选择宠物类型">
            <el-option v-for="pt in petTypes" :key="pt.id" :label="pt.name" :value="pt.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input v-model="form.description" type="textarea" rows="3" />
        </el-form-item>
        <el-form-item label="图标" prop="icon">
          <el-input v-model="form.icon" placeholder="图标URL" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio label="active">启用</el-radio>
            <el-radio label="inactive">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSave">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getDepartments, getPetTypes, createDepartment, updateDepartment, deleteDepartment } from '@/api/medical'

const departments = ref([])
const petTypes = ref([])
const loading = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('添加科室')
const formRef = ref()

const searchForm = reactive({
  petTypeId: null as number | null,
  status: ''
})

const form = reactive({
  id: null as number | null,
  name: '',
  petTypeId: null as number | null,
  description: '',
  icon: '',
  status: 'active'
})

const rules = {
  name: [{ required: true, message: '请输入科室名称', trigger: 'blur' }],
  petTypeId: [{ required: true, message: '请选择宠物类型', trigger: 'change' }]
}

const loadDepartments = async () => {
  loading.value = true
  try {
    const res = await getDepartments({ page: 1, pageSize: 100, ...searchForm })
    departments.value = res.data?.list || res.data || []
  } catch (error) {
    ElMessage.error('加载科室失败')
  } finally {
    loading.value = false
  }
}

const loadPetTypes = async () => {
  try {
    const res = await getPetTypes()
    petTypes.value = res.data?.list || res.data || []
  } catch (error) {
    console.error('加载宠物类型失败', error)
  }
}

const handleSearch = () => {
  loadDepartments()
}

const handleAdd = () => {
  form.id = null
  form.name = ''
  form.petTypeId = null
  form.description = ''
  form.icon = ''
  form.status = 'active'
  dialogTitle.value = '添加科室'
  dialogVisible.value = true
}

const handleEdit = (row: any) => {
  Object.assign(form, row)
  dialogTitle.value = '编辑科室'
  dialogVisible.value = true
}

const handleSave = async () => {
  try {
    if (form.id) {
      await updateDepartment(form.id, form)
      ElMessage.success('更新成功')
    } else {
      await createDepartment(form)
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    loadDepartments()
  } catch (error) {
    ElMessage.error('保存失败')
  }
}

const handleDelete = async (row: any) => {
  try {
    await ElMessageBox.confirm('确定要删除该科室吗？', '提示', { type: 'warning' })
    await deleteDepartment(row.id)
    ElMessage.success('删除成功')
    loadDepartments()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

onMounted(() => {
  loadPetTypes()
  loadDepartments()
})
</script>

<style scoped>
.department-container {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.search-form {
  margin-bottom: 20px;
}
</style>