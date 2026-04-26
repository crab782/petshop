<template>
  <div class="service-category-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>服务类别管理</span>
          <el-button type="primary" @click="handleAdd">添加类别</el-button>
        </div>
      </template>

      <el-tree
        :data="categoryTree"
        :props="treeProps"
        node-key="id"
        default-expand-all
        :expand-on-click-node="false"
      >
        <template #default="{ node, data }">
          <span class="tree-node">
            <span>{{ data.name }}</span>
            <span class="tree-actions">
              <el-tag v-if="data.status === 'active'" type="success" size="small">启用</el-tag>
              <el-tag v-else type="info" size="small">禁用</el-tag>
              <el-button link type="primary" size="small" @click="handleEdit(data)">编辑</el-button>
              <el-button link type="danger" size="small" @click="handleDelete(data)">删除</el-button>
            </span>
          </span>
        </template>
      </el-tree>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="500px">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="类别名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入类别名称" />
        </el-form-item>
        <el-form-item label="父级类别" prop="parentId">
          <el-select v-model="form.parentId" placeholder="请选择父级类别" clearable>
            <el-option label="无（顶级）" :value="null" />
            <el-option v-for="cat in flatCategories" :key="cat.id" :label="cat.name" :value="cat.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="图标" prop="icon">
          <el-input v-model="form.icon" placeholder="请输入图标URL或类名" />
        </el-form-item>
        <el-form-item label="排序" prop="sortOrder">
          <el-input-number v-model="form.sortOrder" :min="0" />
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
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getServiceCategoryTree, getServiceCategories, createServiceCategory, updateServiceCategory, deleteServiceCategory } from '@/api/medical'

const categoryTree = ref([])
const flatCategories = ref([])
const dialogVisible = ref(false)
const dialogTitle = ref('添加类别')
const formRef = ref()

const form = reactive({
  id: null as number | null,
  name: '',
  parentId: null as number | null,
  icon: '',
  sortOrder: 0,
  status: 'active'
})

const rules = {
  name: [{ required: true, message: '请输入类别名称', trigger: 'blur' }]
}

const treeProps = {
  children: 'children',
  label: 'name'
}

const loadCategories = async () => {
  try {
    const [treeRes, listRes] = await Promise.all([
      getServiceCategoryTree(),
      getServiceCategories({ page: 1, pageSize: 100 })
    ])
    categoryTree.value = treeRes.data || treeRes
    flatCategories.value = listRes.data?.list || listRes.data || []
  } catch (error) {
    ElMessage.error('加载类别失败')
  }
}

const handleAdd = () => {
  form.id = null
  form.name = ''
  form.parentId = null
  form.icon = ''
  form.sortOrder = 0
  form.status = 'active'
  dialogTitle.value = '添加类别'
  dialogVisible.value = true
}

const handleEdit = (data: any) => {
  form.id = data.id
  form.name = data.name
  form.parentId = data.parentId
  form.icon = data.icon || ''
  form.sortOrder = data.sortOrder || 0
  form.status = data.status
  dialogTitle.value = '编辑类别'
  dialogVisible.value = true
}

const handleSave = async () => {
  try {
    if (form.id) {
      await updateServiceCategory(form.id, form)
      ElMessage.success('更新成功')
    } else {
      await createServiceCategory(form)
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    loadCategories()
  } catch (error) {
    ElMessage.error('保存失败')
  }
}

const handleDelete = async (data: any) => {
  try {
    await ElMessageBox.confirm('确定要删除该类别吗？', '提示', { type: 'warning' })
    await deleteServiceCategory(data.id)
    ElMessage.success('删除成功')
    loadCategories()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

onMounted(() => {
  loadCategories()
})
</script>

<style scoped>
.service-category-container {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.tree-node {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  padding-right: 20px;
}

.tree-actions {
  display: flex;
  gap: 10px;
  align-items: center;
}
</style>