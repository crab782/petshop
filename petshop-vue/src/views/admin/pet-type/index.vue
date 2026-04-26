<template>
  <div class="pet-type-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>宠物类型管理</span>
          <el-button type="primary" @click="handleAdd">添加宠物类型</el-button>
        </div>
      </template>

      <el-table :data="petTypes" v-loading="loading">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="类型名称" />
        <el-table-column prop="category" label="分类">
          <template #default="{ row }">
            <el-tag v-if="row.category === 'cat'" type="warning">猫</el-tag>
            <el-tag v-else-if="row.category === 'dog'" type="success">狗</el-tag>
            <el-tag v-else type="info">异宠</el-tag>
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
        <el-form-item label="类型名称" prop="name">
          <el-input v-model="form.name" placeholder="如：英国短毛猫、柯基蛙" />
        </el-form-item>
        <el-form-item label="分类" prop="category">
          <el-select v-model="form.category" placeholder="请选择分类">
            <el-option label="猫" value="cat" />
            <el-option label="狗" value="dog" />
            <el-option label="异宠" value="exotic" />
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
import { getPetTypes, createPetType, updatePetType, deletePetType } from '@/api/medical'

const petTypes = ref([])
const loading = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('添加宠物类型')
const formRef = ref()

const form = reactive({
  id: null as number | null,
  name: '',
  category: 'exotic',
  description: '',
  icon: '',
  status: 'active'
})

const rules = {
  name: [{ required: true, message: '请输入类型名称', trigger: 'blur' }],
  category: [{ required: true, message: '请选择分类', trigger: 'change' }]
}

const loadPetTypes = async () => {
  loading.value = true
  try {
    const res = await getPetTypes()
    petTypes.value = res.data?.list || res.data || []
  } catch (error) {
    ElMessage.error('加载宠物类型失败')
  } finally {
    loading.value = false
  }
}

const handleAdd = () => {
  form.id = null
  form.name = ''
  form.category = 'exotic'
  form.description = ''
  form.icon = ''
  form.status = 'active'
  dialogTitle.value = '添加宠物类型'
  dialogVisible.value = true
}

const handleEdit = (row: any) => {
  Object.assign(form, row)
  dialogTitle.value = '编辑宠物类型'
  dialogVisible.value = true
}

const handleSave = async () => {
  try {
    if (form.id) {
      await updatePetType(form.id, form)
      ElMessage.success('更新成功')
    } else {
      await createPetType(form)
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    loadPetTypes()
  } catch (error) {
    ElMessage.error('保存失败')
  }
}

const handleDelete = async (row: any) => {
  try {
    await ElMessageBox.confirm('确定要删除该宠物类型吗？', '提示', { type: 'warning' })
    await deletePetType(row.id)
    ElMessage.success('删除成功')
    loadPetTypes()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

onMounted(() => {
  loadPetTypes()
})
</script>

<style scoped>
.pet-type-container {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>