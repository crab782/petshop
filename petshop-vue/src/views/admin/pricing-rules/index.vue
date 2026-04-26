<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { Plus, Edit, Delete, Search } from '@element-plus/icons-vue'
import {
  getPricingRules,
  createPricingRule,
  updatePricingRule,
  deletePricingRule,
  togglePricingRule,
  type PricingRule,
  type PriceRange
} from '@/api/admin/platformSetting'

defineOptions({
  name: 'PricingRules'
})

const loading = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('添加定价规则')
const formRef = ref<FormInstance>()

const searchForm = reactive({
  keyword: '',
  status: ''
})

const tableData = ref<PricingRule[]>([])
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const selectedRows = ref<PricingRule[]>([])

const formData = reactive<PricingRule>({
  id: 0,
  name: '',
  description: '',
  applicableCategories: [],
  categoryNames: [],
  priceRange: { min: 0, max: 0 },
  markupRate: 0,
  minPrice: 0,
  maxPrice: 0,
  status: 'enabled',
  createdAt: '',
  updatedAt: ''
})

const rules: FormRules = {
  name: [
    { required: true, message: '请输入规则名称', trigger: 'blur' },
    { max: 100, message: '规则名称不能超过 100 个字符', trigger: 'blur' }
  ],
  markupRate: [
    { required: true, message: '请输入加价率', trigger: 'blur' },
    { type: 'number', message: '加价率必须是数字', trigger: 'blur' }
  ],
  minPrice: [
    { required: true, message: '请输入最低价', trigger: 'blur' },
    { type: 'number', message: '最低价必须是数字', trigger: 'blur' }
  ],
  maxPrice: [
    { required: true, message: '请输入最高价', trigger: 'blur' },
    { type: 'number', message: '最高价必须是数字', trigger: 'blur' }
  ]
}

const categoryOptions = [
  { value: 1, label: '宠物美容' },
  { value: 2, label: '宠物医疗' },
  { value: 3, label: '宠物寄养' },
  { value: 4, label: '宠物训练' },
  { value: 5, label: '宠物用品' }
]

const loadTableData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      keyword: searchForm.keyword,
      status: searchForm.status
    }
    const data = await getPricingRules(params)
    tableData.value = data
    pagination.total = data.length
  } catch {
    ElMessage.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  loadTableData()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.status = ''
  pagination.page = 1
  loadTableData()
}

const handleAdd = () => {
  dialogTitle.value = '添加定价规则'
  resetForm()
  dialogVisible.value = true
}

const handleEdit = (row: PricingRule) => {
  dialogTitle.value = '编辑定价规则'
  Object.assign(formData, row)
  dialogVisible.value = true
}

const handleDelete = async (row: PricingRule) => {
  try {
    await ElMessageBox.confirm('确定要删除该定价规则吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await deletePricingRule(row.id)
    ElMessage.success('删除成功')
    loadTableData()
  } catch {
  }
}

const handleSubmit = async (formEl: FormInstance | undefined) => {
  if (!formEl) return

  await formEl.validate(async (valid) => {
    if (!valid) return

    try {
      if (formData.id) {
        await updatePricingRule(formData.id, formData)
        ElMessage.success('更新成功')
      } else {
        await createPricingRule(formData)
        ElMessage.success('创建成功')
      }
      dialogVisible.value = false
      loadTableData()
    } catch {
      ElMessage.error('操作失败')
    }
  })
}

const handleToggleStatus = async (row: PricingRule) => {
  try {
    await togglePricingRule(row.id)
    ElMessage.success('状态更新成功')
    loadTableData()
  } catch {
    ElMessage.error('状态更新失败')
  }
}

const handleSelectionChange = (selection: PricingRule[]) => {
  selectedRows.value = selection
}

const handleBatchEnable = async () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请先选择数据')
    return
  }
  try {
    await Promise.all(selectedRows.value.map(row => updatePricingRule(row.id, { status: 'enabled' })))
    ElMessage.success('批量启用成功')
    loadTableData()
  } catch {
    ElMessage.error('批量操作失败')
  }
}

const handleBatchDisable = async () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请先选择数据')
    return
  }
  try {
    await Promise.all(selectedRows.value.map(row => updatePricingRule(row.id, { status: 'disabled' })))
    ElMessage.success('批量禁用成功')
    loadTableData()
  } catch {
    ElMessage.error('批量操作失败')
  }
}

const handleBatchDelete = async () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请先选择数据')
    return
  }
  try {
    await ElMessageBox.confirm('确定要删除选中的定价规则吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await Promise.all(selectedRows.value.map(row => deletePricingRule(row.id)))
    ElMessage.success('批量删除成功')
    loadTableData()
  } catch {
  }
}

const resetForm = () => {
  Object.assign(formData, {
    id: 0,
    name: '',
    description: '',
    applicableCategories: [],
    categoryNames: [],
    priceRange: { min: 0, max: 0 },
    markupRate: 0,
    minPrice: 0,
    maxPrice: 0,
    status: 'enabled'
  })
  formRef.value?.clearValidate()
}

const handlePriceRangeChange = (value: PriceRange) => {
  formData.minPrice = value.min
  formData.maxPrice = value.max
}

onMounted(() => {
  loadTableData()
})
</script>

<template>
  <div class="pricing-rules">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>定价规则</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="table-card">
      <template #header>
        <div class="card-header">
          <span class="title">定价规则管理</span>
          <el-button type="primary" @click="handleAdd" :icon="Plus">
            添加定价规则
          </el-button>
        </div>
      </template>

      <div class="search-bar">
        <el-input
          v-model="searchForm.keyword"
          placeholder="请输入规则名称"
          clearable
          style="width: 200px"
          @keyup.enter="handleSearch"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>

        <el-select v-model="searchForm.status" placeholder="状态" clearable style="width: 120px">
          <el-option label="启用" value="enabled" />
          <el-option label="禁用" value="disabled" />
        </el-select>

        <el-button type="primary" @click="handleSearch">
          搜索
        </el-button>
        <el-button @click="handleReset">
          重置
        </el-button>

        <div class="batch-actions">
          <el-button type="success" @click="handleBatchEnable" :disabled="selectedRows.length === 0">
            批量启用
          </el-button>
          <el-button type="warning" @click="handleBatchDisable" :disabled="selectedRows.length === 0">
            批量禁用
          </el-button>
          <el-button type="danger" @click="handleBatchDelete" :disabled="selectedRows.length === 0">
            批量删除
          </el-button>
        </div>
      </div>

      <el-table
        v-loading="loading"
        :data="tableData"
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="规则名称" min-width="150" />
        <el-table-column prop="description" label="描述" min-width="200" show-overflow-tooltip />
        <el-table-column label="适用类目" min-width="150">
          <template #default="{ row }">
            <el-tag
              v-for="(category, index) in row.categoryNames"
              :key="index"
              size="small"
              style="margin-right: 5px"
            >
              {{ category }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="价格区间" width="120">
          <template #default="{ row }">
            ¥{{ row.minPrice }} - ¥{{ row.maxPrice }}
          </template>
        </el-table-column>
        <el-table-column label="加价率" width="100">
          <template #default="{ row }">
            {{ row.markupRate }}%
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'enabled' ? 'success' : 'danger'">
              {{ row.status === 'enabled' ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleEdit(row)">
              编辑
            </el-button>
            <el-button link type="primary" @click="handleToggleStatus(row)">
              {{ row.status === 'enabled' ? '禁用' : '启用' }}
            </el-button>
            <el-button link type="danger" @click="handleDelete(row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="loadTableData"
          @current-change="loadTableData"
        />
      </div>
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="600px"
      @close="resetForm"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="120px"
      >
        <el-form-item label="规则名称" prop="name">
          <el-input
            v-model="formData.name"
            placeholder="请输入规则名称"
            maxlength="100"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="描述" prop="description">
          <el-input
            v-model="formData.description"
            type="textarea"
            placeholder="请输入规则描述"
            :rows="3"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="适用类目" prop="applicableCategories">
          <el-select
            v-model="formData.applicableCategories"
            multiple
            placeholder="请选择适用类目"
            style="width: 100%"
          >
            <el-option
              v-for="item in categoryOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="价格区间" prop="priceRange">
          <div class="price-range">
            <el-input-number
              v-model="formData.priceRange.min"
              placeholder="最低价"
              :min="0"
              :precision="2"
              @change="handlePriceRangeChange(formData.priceRange)"
            />
            <span class="separator">至</span>
            <el-input-number
              v-model="formData.priceRange.max"
              placeholder="最高价"
              :min="0"
              :precision="2"
              @change="handlePriceRangeChange(formData.priceRange)"
            />
          </div>
        </el-form-item>

        <el-form-item label="加价率" prop="markupRate">
          <el-input-number
            v-model="formData.markupRate"
            placeholder="请输入加价率"
            :min="0"
            :max="100"
            :precision="2"
            style="width: 100%"
          >
            <template #suffix>%</template>
          </el-input-number>
        </el-form-item>

        <el-form-item label="最低价" prop="minPrice">
          <el-input-number
            v-model="formData.minPrice"
            placeholder="请输入最低价"
            :min="0"
            :precision="2"
            style="width: 100%"
          >
            <template #suffix>元</template>
          </el-input-number>
        </el-form-item>

        <el-form-item label="最高价" prop="maxPrice">
          <el-input-number
            v-model="formData.maxPrice"
            placeholder="请输入最高价"
            :min="0"
            :precision="2"
            style="width: 100%"
          >
            <template #suffix>元</template>
          </el-input-number>
        </el-form-item>

        <el-form-item label="状态">
          <el-radio-group v-model="formData.status">
            <el-radio label="enabled">启用</el-radio>
            <el-radio label="disabled">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">
          取消
        </el-button>
        <el-button type="primary" @click="handleSubmit(formRef)">
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.pricing-rules {
  padding: 0;
}

.table-card {
  margin-top: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title {
  font-size: 16px;
  font-weight: 600;
}

.search-bar {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.batch-actions {
  display: flex;
  gap: 10px;
  margin-left: auto;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.price-range {
  display: flex;
  align-items: center;
  gap: 10px;
}

.separator {
  color: #909399;
}
</style>
