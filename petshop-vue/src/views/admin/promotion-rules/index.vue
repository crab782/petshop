<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { Plus, Edit, Delete, Search } from '@element-plus/icons-vue'
import {
  getPromotionRules,
  createPromotionRule,
  updatePromotionRule,
  deletePromotionRule,
  togglePromotionRule,
  type PromotionRule,
  type PromotionCondition,
  type DiscountConfig
} from '@/api/admin/platformSetting'

defineOptions({
  name: 'PromotionRules'
})

const loading = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('添加优惠规则')
const formRef = ref<FormInstance>()

const searchForm = reactive({
  keyword: '',
  type: '',
  status: ''
})

const tableData = ref<PromotionRule[]>([])
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const selectedRows = ref<PromotionRule[]>([])

const formData = reactive<PromotionRule>({
  id: 0,
  name: '',
  description: '',
  type: 'full_reduction',
  condition: {
    minAmount: 0,
    minQuantity: undefined,
    firstOrderOnly: false,
    userLevelLimit: undefined
  },
  discount: {
    type: 'reduction',
    value: 0,
    maxDiscount: undefined,
    couponAmount: undefined
  },
  startTime: '',
  endTime: '',
  applicableCategories: [],
  applicableProducts: [],
  applicableServices: [],
  usageLimit: undefined,
  usedCount: 0,
  status: 'enabled'
})

const rules: FormRules = {
  name: [
    { required: true, message: '请输入规则名称', trigger: 'blur' },
    { max: 100, message: '规则名称不能超过 100 个字符', trigger: 'blur' }
  ],
  type: [
    { required: true, message: '请选择优惠类型', trigger: 'change' }
  ],
  startTime: [
    { required: true, message: '请选择开始时间', trigger: 'change' }
  ],
  endTime: [
    { required: true, message: '请选择结束时间', trigger: 'change' }
  ]
}

const ruleTypeOptions = [
  { value: 'full_reduction', label: '满减' },
  { value: 'discount', label: '折扣' },
  { value: 'coupon', label: '优惠券' }
]

const discountTypeOptions = [
  { value: 'reduction', label: '减价' },
  { value: 'discount', label: '折扣' },
  { value: 'coupon', label: '优惠券' }
]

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
      type: searchForm.type,
      status: searchForm.status
    }
    const data = await getPromotionRules(params)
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
  searchForm.type = ''
  searchForm.status = ''
  pagination.page = 1
  loadTableData()
}

const handleAdd = () => {
  dialogTitle.value = '添加优惠规则'
  resetForm()
  dialogVisible.value = true
}

const handleEdit = (row: PromotionRule) => {
  dialogTitle.value = '编辑优惠规则'
  Object.assign(formData, row)
  dialogVisible.value = true
}

const handleDelete = async (row: PromotionRule) => {
  try {
    await ElMessageBox.confirm('确定要删除该优惠规则吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await deletePromotionRule(row.id)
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
        await updatePromotionRule(formData.id, formData)
        ElMessage.success('更新成功')
      } else {
        await createPromotionRule(formData)
        ElMessage.success('创建成功')
      }
      dialogVisible.value = false
      loadTableData()
    } catch {
      ElMessage.error('操作失败')
    }
  })
}

const handleToggleStatus = async (row: PromotionRule) => {
  try {
    await togglePromotionRule(row.id)
    ElMessage.success('状态更新成功')
    loadTableData()
  } catch {
    ElMessage.error('状态更新失败')
  }
}

const handleSelectionChange = (selection: PromotionRule[]) => {
  selectedRows.value = selection
}

const handleBatchEnable = async () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请先选择数据')
    return
  }
  try {
    await Promise.all(selectedRows.value.map(row => updatePromotionRule(row.id, { status: 'enabled' })))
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
    await Promise.all(selectedRows.value.map(row => updatePromotionRule(row.id, { status: 'disabled' })))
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
    await ElMessageBox.confirm('确定要删除选中的优惠规则吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await Promise.all(selectedRows.value.map(row => deletePromotionRule(row.id)))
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
    type: 'full_reduction',
    condition: {
      minAmount: 0,
      minQuantity: undefined,
      firstOrderOnly: false,
      userLevelLimit: undefined
    },
    discount: {
      type: 'reduction',
      value: 0,
      maxDiscount: undefined,
      couponAmount: undefined
    },
    startTime: '',
    endTime: '',
    applicableCategories: [],
    applicableProducts: [],
    applicableServices: [],
    usageLimit: undefined,
    usedCount: 0,
    status: 'enabled'
  })
  formRef.value?.clearValidate()
}

const handleTypeChange = () => {
  if (formData.type === 'full_reduction') {
    formData.discount.type = 'reduction'
  } else if (formData.type === 'discount') {
    formData.discount.type = 'discount'
  } else if (formData.type === 'coupon') {
    formData.discount.type = 'coupon'
  }
}

const getStatusTagType = (status: string) => {
  switch (status) {
    case 'enabled':
      return 'success'
    case 'disabled':
      return 'danger'
    default:
      return 'info'
  }
}

const getRuleTypeLabel = (type: string) => {
  const option = ruleTypeOptions.find(opt => opt.value === type)
  return option?.label || type
}

onMounted(() => {
  loadTableData()
})
</script>

<template>
  <div class="promotion-rules">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>优惠规则</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="table-card">
      <template #header>
        <div class="card-header">
          <span class="title">优惠规则管理</span>
          <el-button type="primary" @click="handleAdd" :icon="Plus">
            添加优惠规则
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

        <el-select v-model="searchForm.type" placeholder="优惠类型" clearable style="width: 120px">
          <el-option
            v-for="item in ruleTypeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>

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
        <el-table-column label="优惠类型" width="100">
          <template #default="{ row }">
            <el-tag size="small">
              {{ getRuleTypeLabel(row.type) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="优惠条件" min-width="180">
          <template #default="{ row }">
            <div class="condition-text">
              <span v-if="row.condition.minAmount > 0">满¥{{ row.condition.minAmount }}</span>
              <span v-if="row.condition.minQuantity">/ {{ row.condition.minQuantity }}件</span>
              <el-tag v-if="row.condition.firstOrderOnly" size="small" type="warning" style="margin-left: 5px">
                首单
              </el-tag>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="优惠力度" min-width="150">
          <template #default="{ row }">
            <div v-if="row.discount.type === 'reduction'">
              减¥{{ row.discount.value }}
              <span v-if="row.discount.maxDiscount">(最高¥{{ row.discount.maxDiscount }})</span>
            </div>
            <div v-else-if="row.discount.type === 'discount'">
              {{ row.discount.value }}折
              <span v-if="row.discount.maxDiscount">(最高减¥{{ row.discount.maxDiscount }})</span>
            </div>
            <div v-else-if="row.discount.type === 'coupon'">
              ¥{{ row.discount.couponAmount }}券
            </div>
          </template>
        </el-table-column>
        <el-table-column label="使用时间" width="180">
          <template #default="{ row }">
            <div class="time-range">
              <div>{{ row.startTime }}</div>
              <div>{{ row.endTime }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="使用进度" width="120">
          <template #default="{ row }">
            <div v-if="row.usageLimit">
              {{ row.usedCount }}/{{ row.usageLimit }}
            </div>
            <div v-else>无限制</div>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)">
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
      width="700px"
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

        <el-form-item label="优惠类型" prop="type">
          <el-select
            v-model="formData.type"
            placeholder="请选择优惠类型"
            style="width: 100%"
            @change="handleTypeChange"
          >
            <el-option
              v-for="item in ruleTypeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>

        <el-divider content-position="left">优惠条件</el-divider>

        <el-form-item label="最低金额" prop="condition.minAmount">
          <el-input-number
            v-model="formData.condition.minAmount"
            placeholder="最低消费金额"
            :min="0"
            :precision="2"
            style="width: 100%"
          >
            <template #suffix>元</template>
          </el-input-number>
        </el-form-item>

        <el-form-item label="最低数量">
          <el-input-number
            v-model="formData.condition.minQuantity"
            placeholder="最低购买数量"
            :min="1"
            style="width: 100%"
          >
            <template #suffix>件</template>
          </el-input-number>
        </el-form-item>

        <el-form-item label="首单限制">
          <el-switch v-model="formData.condition.firstOrderOnly" />
          <span class="form-tip">仅首单用户可用</span>
        </el-form-item>

        <el-form-item label="用户等级">
          <el-input-number
            v-model="formData.condition.userLevelLimit"
            placeholder="最低用户等级要求"
            :min="1"
            style="width: 100%"
          />
        </el-form-item>

        <el-divider content-position="left">优惠配置</el-divider>

        <el-form-item label="优惠方式" prop="discount.type">
          <el-select
            v-model="formData.discount.type"
            placeholder="请选择优惠方式"
            style="width: 100%"
          >
            <el-option
              v-for="item in discountTypeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item
          :label="formData.discount.type === 'discount' ? '折扣率' : '优惠金额'"
          prop="discount.value"
        >
          <el-input-number
            v-model="formData.discount.value"
            placeholder="请输入数值"
            :min="0"
            :precision="2"
            style="width: 100%"
          >
            <template #suffix>
              {{ formData.discount.type === 'discount' ? '折' : '元' }}
            </template>
          </el-input-number>
        </el-form-item>

        <el-form-item
          v-if="formData.discount.type === 'reduction' || formData.discount.type === 'discount'"
          label="最高优惠"
        >
          <el-input-number
            v-model="formData.discount.maxDiscount"
            placeholder="最高优惠金额"
            :min="0"
            :precision="2"
            style="width: 100%"
          >
            <template #suffix>元</template>
          </el-input-number>
        </el-form-item>

        <el-form-item v-if="formData.discount.type === 'coupon'" label="券面额">
          <el-input-number
            v-model="formData.discount.couponAmount"
            placeholder="优惠券面额"
            :min="0"
            :precision="2"
            style="width: 100%"
          >
            <template #suffix>元</template>
          </el-input-number>
        </el-form-item>

        <el-divider content-position="left">适用范围</el-divider>

        <el-form-item label="适用类目">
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

        <el-divider content-position="left">使用时间</el-divider>

        <el-form-item label="开始时间" prop="startTime">
          <el-date-picker
            v-model="formData.startTime"
            type="datetime"
            placeholder="选择开始时间"
            style="width: 100%"
            format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>

        <el-form-item label="结束时间" prop="endTime">
          <el-date-picker
            v-model="formData.endTime"
            type="datetime"
            placeholder="选择结束时间"
            style="width: 100%"
            format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>

        <el-divider content-position="left">使用限制</el-divider>

        <el-form-item label="使用次数限制">
          <el-input-number
            v-model="formData.usageLimit"
            placeholder="总使用次数限制 (不填为无限制)"
            :min="1"
            style="width: 100%"
          />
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
.promotion-rules {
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

.condition-text {
  display: flex;
  align-items: center;
  gap: 5px;
}

.time-range {
  font-size: 12px;
  color: #606266;
}

.form-tip {
  margin-left: 10px;
  font-size: 12px;
  color: #909399;
}
</style>
