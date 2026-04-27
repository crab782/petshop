<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { getServiceCategoryDetail, createServiceCategory, updateServiceCategory, getServiceCategoryTree } from '@/api/serviceCategory'
import { ArrowLeft } from '@element-plus/icons-vue'
import { useRouter, useRoute } from 'vue-router'

interface ServiceCategory {
  id?: number
  name: string
  code: string
  icon?: string
  parentId?: number
  level: number
  sort: number
}

interface TreeCategory {
  id: number
  name: string
  code: string
  children?: TreeCategory[]
  hasChildren: boolean
}

const router = useRouter()
const route = useRoute()

const formRef = ref<FormInstance>()
const loading = ref(false)
const submitLoading = ref(false)
const categoryTree = ref<TreeCategory[]>([])

const isEdit = computed(() => !!route.query.id)
const pageTitle = computed(() => isEdit.value ? '编辑服务类目' : '新增服务类目')

const form = ref<ServiceCategory>({
  name: '',
  code: '',
  icon: '',
  parentId: undefined,
  level: 1,
  sort: 0
})

const rules = ref<FormRules>({
  name: [
    { required: true, message: '请输入类目名称', trigger: 'blur' },
    { min: 2, max: 100, message: '长度在 2 到 100 个字符', trigger: 'blur' }
  ],
  code: [
    { required: true, message: '请输入类目编码', trigger: 'blur' },
    {
      pattern: /^[A-Z0-9_-]+$/,
      message: '编码只能包含大写字母、数字、下划线和短横线',
      trigger: 'blur'
    }
  ],
  level: [
    { required: true, message: '请选择类目层级', trigger: 'change' }
  ],
  sort: [
    { required: true, message: '请输入排序值', trigger: 'blur' },
    { type: 'number', message: '排序值必须为数字', trigger: 'blur' }
  ]
})

const loadCategoryTree = async () => {
  try {
    const data = await getServiceCategoryTree()
    categoryTree.value = data || []
  } catch (error: any) {
    console.error('加载类目树失败:', error)
  }
}

const loadCategoryDetail = async () => {
  const id = route.query.id as string
  if (!id) return

  loading.value = true
  try {
    const data = await getServiceCategoryDetail(parseInt(id))
    form.value = {
      id: data.id,
      name: data.name,
      code: data.code,
      icon: data.icon || '',
      parentId: data.parentId,
      level: data.level,
      sort: data.sort
    }
  } catch (error: any) {
    ElMessage.error(error.message || '加载类目详情失败')
    console.error('Error loading category detail:', error)
  } finally {
    loading.value = false
  }
}

const handleParentChange = (value: number) => {
  if (value) {
    const parent = findCategoryById(categoryTree.value, value)
    if (parent) {
      form.value.level = parent.level + 1
    }
  } else {
    form.value.level = 1
  }
}

const findCategoryById = (categories: TreeCategory[], id: number): TreeCategory | null => {
  for (const category of categories) {
    if (category.id === id) {
      return category
    }
    if (category.children) {
      const found = findCategoryById(category.children, id)
      if (found) return found
    }
  }
  return null
}

const handleSubmit = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (!valid) return

    submitLoading.value = true
    try {
      if (isEdit.value && form.value.id) {
        await updateServiceCategory(form.value.id, form.value)
        ElMessage.success('更新成功')
      } else {
        await createServiceCategory(form.value)
        ElMessage.success('创建成功')
      }
      router.push({ path: '/admin/service-categories' })
    } catch (error: any) {
      ElMessage.error(error.message || '操作失败，请重试')
      console.error('Error saving category:', error)
    } finally {
      submitLoading.value = false
    }
  })
}

const handleBack = () => {
  router.back()
}

const handleIconSelect = (icon: string) => {
  form.value.icon = icon
}

onMounted(() => {
  loadCategoryTree()
  if (route.query.parentId) {
    form.value.parentId = parseInt(route.query.parentId as string)
    handleParentChange(form.value.parentId)
  }
  if (route.query.id) {
    loadCategoryDetail()
  }
})
</script>

<template>
  <div class="category-edit-container">
    <div class="page-header">
      <el-button link type="primary" @click="handleBack">
        <el-icon><ArrowLeft /></el-icon>
        返回
      </el-button>
      <h2 class="page-title">{{ pageTitle }}</h2>
    </div>

    <el-card shadow="hover" class="form-card">
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="120px"
        v-loading="loading"
      >
        <el-form-item label="类目名称" prop="name">
          <el-input
            v-model="form.name"
            placeholder="请输入类目名称"
            maxlength="100"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="类目编码" prop="code">
          <el-input
            v-model="form.code"
            placeholder="请输入类目编码，如：PET_GROOMING"
            maxlength="50"
          />
          <div class="form-tip">
            编码只能包含大写字母、数字、下划线和短横线
          </div>
        </el-form-item>

        <el-form-item label="类目图标" prop="icon">
          <el-input
            v-model="form.icon"
            placeholder="请输入图标名称或使用图片上传"
            clearable
          />
          <div class="icon-preview" v-if="form.icon">
            <el-icon :size="32">
              <component :is="form.icon" />
            </el-icon>
            <span class="icon-name">{{ form.icon }}</span>
          </div>
        </el-form-item>

        <el-form-item label="父级类目" prop="parentId">
          <el-tree-select
            v-model="form.parentId"
            :data="categoryTree"
            :props="{
              label: 'name',
              value: 'id',
              children: 'children'
            }"
            placeholder="请选择父级类目，不选则为根类目"
            clearable
            check-strictly
            @change="handleParentChange"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="类目层级" prop="level">
          <el-input-number
            v-model="form.level"
            :min="1"
            :max="10"
            :disabled="true"
            controls-position="right"
          />
          <div class="form-tip">
            根据父级类目自动计算，根类目为 1 级
          </div>
        </el-form-item>

        <el-form-item label="排序" prop="sort">
          <el-input-number
            v-model="form.sort"
            :min="0"
            :max="9999"
            controls-position="right"
          />
          <div class="form-tip">
            数值越小越靠前
          </div>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" :loading="submitLoading" @click="handleSubmit">
            保存
          </el-button>
          <el-button @click="handleBack">
            取消
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<style scoped>
.category-edit-container {
  padding: 0;
}

.page-header {
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
}

.page-title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.form-card {
  background: #fff;
}

.form-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}

.icon-preview {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 8px;
  padding: 8px;
  background: #f5f7fa;
  border-radius: 4px;
}

.icon-name {
  font-size: 14px;
  color: #606266;
}
</style>
