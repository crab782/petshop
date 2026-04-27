<template>
  <div class="attributes-container">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <div class="breadcrumb">
            <el-button link type="primary" @click="goBack">
              <el-icon><ArrowLeft /></el-icon>
              返回类目列表
            </el-button>
            <span class="divider">/</span>
            <span class="title">属性配置 - {{ categoryName }}</span>
          </div>
          <el-button type="primary" @click="handleAddAttribute">
            <el-icon><Plus /></el-icon>
            添加属性
          </el-button>
        </div>
      </template>

      <el-table :data="attributes" style="width: 100%" v-loading="loading">
        <el-table-column prop="name" label="属性名" min-width="150" />
        <el-table-column prop="code" label="属性编码" min-width="150" />
        <el-table-column prop="type" label="属性类型" width="120">
          <template #default="{ row }">
            <el-tag :type="getTypeTag(row.type)">
              {{ getTypeLabel(row.type) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="required" label="是否必填" width="100">
          <template #default="{ row }">
            <el-tag :type="row.required ? 'success' : 'info'">
              {{ row.required ? '必填' : '选填' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="searchable" label="可搜索" width="100">
          <template #default="{ row }">
            <el-icon v-if="row.searchable" color="#67c23a"><CircleCheck /></el-icon>
            <el-icon v-else color="#dcdfe6"><CircleClose /></el-icon>
          </template>
        </el-table-column>
        <el-table-column prop="filterable" label="可筛选" width="100">
          <template #default="{ row }">
            <el-icon v-if="row.filterable" color="#67c23a"><CircleCheck /></el-icon>
            <el-icon v-else color="#dcdfe6"><CircleClose /></el-icon>
          </template>
        </el-table-column>
        <el-table-column prop="values" label="可选值" min-width="200">
          <template #default="{ row }">
            <div v-if="row.values && row.values.length > 0" class="values-container">
              <el-tag
                v-for="(value, index) in row.values"
                :key="index"
                size="small"
                style="margin-right: 5px; margin-bottom: 5px"
              >
                {{ value }}
              </el-tag>
            </div>
            <span v-else class="empty-text">-</span>
          </template>
        </el-table-column>
        <el-table-column prop="sortOrder" label="排序" width="80" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="handleEditAttribute(row)">
              编辑
            </el-button>
            <el-button link type="danger" size="small" @click="handleDeleteAttribute(row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="empty-tip" v-if="!loading && attributes.length === 0">
        <el-empty description="暂无属性，请点击右上角添加" />
      </div>
    </el-card>

    <AttributeEditDialog
      v-model:visible="editDialogVisible"
      :attribute="currentAttribute"
      @success="loadAttributes"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Plus,
  ArrowLeft,
  CircleCheck,
  CircleClose
} from '@element-plus/icons-vue'
import {
  getProductCategoryAttributes,
  deleteCategoryAttribute,
  getProductCategoryDetail
} from '@/api/productCategory'
import type { CategoryAttribute } from '@/api/productCategory'
import AttributeEditDialog from './attribute-edit.vue'

const router = useRouter()
const route = useRoute()
const loading = ref(false)
const attributes = ref<CategoryAttribute[]>([])
const editDialogVisible = ref(false)
const currentAttribute = ref<CategoryAttribute | null>(null)
const categoryId = ref<number>(0)
const categoryName = ref('')

const getTypeLabel = (type: string) => {
  const typeMap: Record<string, string> = {
    text: '文本',
    select: '单选',
    multiselect: '多选',
    number: '数字',
    date: '日期',
    boolean: '布尔'
  }
  return typeMap[type] || type
}

const getTypeTag = (type: string) => {
  const typeTagMap: Record<string, any> = {
    text: '',
    select: 'success',
    multiselect: 'warning',
    number: 'info',
    date: 'primary',
    boolean: 'danger'
  }
  return typeTagMap[type] || ''
}

const goBack = () => {
  router.push('/admin/product-categories')
}

const loadAttributes = async () => {
  if (!categoryId.value) return

  loading.value = true
  try {
    const res = await getProductCategoryAttributes(categoryId.value)
    attributes.value = res.data || []
  } catch (error: any) {
    ElMessage.error('加载属性列表失败：' + error.message)
  } finally {
    loading.value = false
  }
}

const loadCategoryName = async () => {
  if (!categoryId.value) return

  try {
    const res = await getProductCategoryDetail(categoryId.value)
    categoryName.value = res.data?.name || ''
  } catch (error: any) {
    console.error('加载类目名称失败:', error)
  }
}

const handleAddAttribute = () => {
  currentAttribute.value = null
  editDialogVisible.value = true
}

const handleEditAttribute = (data: CategoryAttribute) => {
  currentAttribute.value = { ...data }
  editDialogVisible.value = true
}

const handleDeleteAttribute = (data: CategoryAttribute) => {
  ElMessageBox.confirm(
    `确定要删除属性"${data.name}"吗？`,
    '警告',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      await deleteCategoryAttribute(data.id)
      ElMessage.success('删除成功')
      loadAttributes()
    } catch (error: any) {
      ElMessage.error('删除失败：' + error.message)
    }
  }).catch(() => {})
}

onMounted(() => {
  const id = route.query.id as string
  if (id) {
    categoryId.value = parseInt(id)
    loadCategoryName()
    loadAttributes()
  } else {
    ElMessage.error('缺少类目 ID 参数')
  }
})
</script>

<style scoped lang="scss">
.attributes-container {
  padding: 20px;

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .breadcrumb {
      display: flex;
      align-items: center;

      .divider {
        margin: 0 10px;
        color: #dcdfe6;
      }

      .title {
        font-size: 18px;
        font-weight: bold;
      }
    }
  }

  .values-container {
    display: flex;
    flex-wrap: wrap;
  }

  .empty-text {
    color: #dcdfe6;
  }

  .empty-tip {
    padding: 50px 0;
  }
}
</style>
