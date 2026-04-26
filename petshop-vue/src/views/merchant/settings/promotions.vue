<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import {
  ElCard,
  ElTable,
  ElTableColumn,
  ElButton,
  ElTag,
  ElDialog,
  ElForm,
  ElFormItem,
  ElInput,
  ElSelect,
  ElOption,
  ElInputNumber,
  ElDatePicker,
  ElMessage,
  ElMessageBox,
  ElSwitch,
  ElDivider,
  ElRadioGroup,
  ElRadioButton,
  ElPagination
} from 'element-plus'
import { Plus, Edit, Delete, Search } from '@element-plus/icons-vue'
import {
  getPromotions,
  createPromotion,
  updatePromotion,
  deletePromotion,
  updatePromotionStatus,
  type Promotion,
  type PromotionQuery
} from '@/api/merchant'
import { useForm } from '@/composables'

const loading = ref(false)
const dialogVisible = ref(false)
const editMode = ref(false)
const currentId = ref<number>()

const promotions = ref<Promotion[]>([])
const total = ref(0)

const queryForm = useForm<PromotionQuery>({
  page: 1,
  pageSize: 10,
  keyword: '',
  type: undefined,
  status: 'all'
})

const defaultPromotion: Omit<Promotion, 'id' | 'usedCount' | 'createdAt' | 'updatedAt'> = {
  name: '',
  description: '',
  type: 'discount',
  scope: 'all',
  applicableIds: [],
  discountType: 'percentage',
  discountValue: 10,
  minPurchaseAmount: 0,
  maxDiscountAmount: undefined,
  usageLimit: undefined,
  userLimit: undefined,
  userUsageLimit: undefined,
  startDate: new Date().toISOString().split('T')[0],
  endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  status: 'draft',
  terms: '',
  image: ''
}

const promotionForm = useForm(defaultPromotion)

const typeOptions = [
  { value: 'discount', label: '折扣活动' },
  { value: 'coupon', label: '优惠券' },
  { value: 'package', label: '套餐' },
  { value: 'membership', label: '会员活动' },
  { value: 'referral', label: '推荐活动' }
]

const scopeOptions = [
  { value: 'all', label: '全场通用' },
  { value: 'service', label: '仅限服务' },
  { value: 'product', label: '仅限商品' },
  { value: 'category', label: '指定分类' }
]

const discountTypeOptions = [
  { value: 'percentage', label: '百分比折扣' },
  { value: 'fixed_amount', label: '固定金额减免' },
  { value: 'buy_x_get_y', label: '买 X 送 Y' },
  { value: 'bundle', label: '套餐优惠' }
]

const statusOptions = [
  { value: 'all', label: '全部' },
  { value: 'draft', label: '草稿' },
  { value: 'active', label: '进行中' },
  { value: 'paused', label: '已暂停' },
  { value: 'expired', label: '已过期' },
  { value: 'disabled', label: '已禁用' }
]

const getStatusType = (status: string) => {
  const map: Record<string, string> = {
    draft: 'info',
    active: 'success',
    paused: 'warning',
    expired: 'info',
    disabled: 'danger'
  }
  return map[status] || 'info'
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    draft: '草稿',
    active: '进行中',
    paused: '已暂停',
    expired: '已过期',
    disabled: '已禁用'
  }
  return map[status] || status
}

const fetchPromotions = async () => {
  loading.value = true
  try {
    const result = await getPromotions(queryForm.formData)
    promotions.value = result.list
    total.value = result.total
  } catch (error) {
    ElMessage.error('获取优惠活动列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  queryForm.formData.page = 1
  fetchPromotions()
}

const handleReset = () => {
  queryForm.reset()
  queryForm.formData.page = 1
  fetchPromotions()
}

const handlePageChange = (page: number) => {
  queryForm.formData.page = page
  fetchPromotions()
}

const openCreateDialog = () => {
  editMode.value = false
  currentId.value = undefined
  promotionForm.reset()
  promotionForm.formData = { ...defaultPromotion }
  dialogVisible.value = true
}

const openEditDialog = async (row: Promotion) => {
  editMode.value = true
  currentId.value = row.id
  try {
    const detail = await getPromotionDetail(row.id)
    promotionForm.formData = { ...detail }
    dialogVisible.value = true
  } catch (error) {
    ElMessage.error('获取活动详情失败')
  }
}

const handleSubmit = async () => {
  try {
    if (editMode.value && currentId.value) {
      await updatePromotion(currentId.value, promotionForm.formData)
      ElMessage.success('更新成功')
    } else {
      await createPromotion(promotionForm.formData)
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    fetchPromotions()
  } catch (error) {
    ElMessage.error(editMode.value ? '更新失败' : '创建失败')
  }
}

const handleDelete = async (row: Promotion) => {
  try {
    await ElMessageBox.confirm('确定要删除此优惠活动吗？', '提示', {
      type: 'warning'
    })
    await deletePromotion(row.id)
    ElMessage.success('删除成功')
    fetchPromotions()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

const handleStatusChange = async (row: Promotion, status: 'active' | 'paused' | 'disabled') => {
  try {
    await updatePromotionStatus(row.id, status)
    ElMessage.success('状态更新成功')
    fetchPromotions()
  } catch (error) {
    ElMessage.error('状态更新失败')
  }
}

const isDiscountType = (type: string) => {
  return promotionForm.formData.discountType === type
}

watch(() => promotionForm.formData.discountType, () => {
  if (isDiscountType('percentage')) {
    promotionForm.formData.discountValue = Math.min(promotionForm.formData.discountValue, 100)
  }
})

onMounted(() => {
  fetchPromotions()
})
</script>

<template>
  <div class="promotions-page">
    <div class="page-header">
      <h2 class="page-title">优惠活动</h2>
      <el-button type="primary" :icon="Plus" @click="openCreateDialog">
        创建活动
      </el-button>
    </div>

    <el-card>
      <el-form :inline="true" :model="queryForm.formData" class="search-form">
        <el-form-item label="关键字">
          <el-input
            v-model="queryForm.formData.keyword"
            placeholder="活动名称"
            clearable
            style="width: 200px;"
          />
        </el-form-item>

        <el-form-item label="活动类型">
          <el-select v-model="queryForm.formData.type" clearable placeholder="全部" style="width: 150px;">
            <el-option
              v-for="option in typeOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="状态">
          <el-select v-model="queryForm.formData.status" style="width: 120px;">
            <el-option
              v-for="option in statusOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleSearch">
            搜索
          </el-button>
          <el-button @click="handleReset">
            重置
          </el-button>
        </el-form-item>
      </el-form>

      <el-divider />

      <el-table :data="promotions" v-loading="loading" style="width: 100%;">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="活动名称" min-width="180" />
        <el-table-column prop="type" label="活动类型" width="120">
          <template #default="{ row }">
            <el-tag :type="row.type === 'discount' ? 'primary' : 'success'">
              {{ typeOptions.find(o => o.value === row.type)?.label || row.type }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="scope" label="适用范围" width="120">
          <template #default="{ row }">
            {{ scopeOptions.find(o => o.value === row.scope)?.label || row.scope }}
          </template>
        </el-table-column>
        <el-table-column prop="discountValue" label="优惠力度" width="120">
          <template #default="{ row }">
            {{ row.discountType === 'percentage' ? `${row.discountValue}%` : `¥${row.discountValue}` }}
          </template>
        </el-table-column>
        <el-table-column label="活动时间" width="240">
          <template #default="{ row }">
            <div>{{ row.startDate }}</div>
            <div style="color: #909399; font-size: 12px;">至 {{ row.endDate }}</div>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="row.status === 'draft' || row.status === 'paused'"
              type="success"
              size="small"
              @click="handleStatusChange(row, 'active')"
            >
              启用
            </el-button>
            <el-button
              v-if="row.status === 'active'"
              type="warning"
              size="small"
              @click="handleStatusChange(row, 'paused')"
            >
              暂停
            </el-button>
            <el-button
              type="primary"
              size="small"
              :icon="Edit"
              @click="openEditDialog(row)"
            >
              编辑
            </el-button>
            <el-button
              type="danger"
              size="small"
              :icon="Delete"
              @click="handleDelete(row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="queryForm.formData.page"
        v-model:page-size="queryForm.formData.pageSize"
        :total="total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @current-change="handlePageChange"
        style="margin-top: 20px; justify-content: flex-end;"
      />
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      :title="editMode ? '编辑活动' : '创建活动'"
      width="800px"
      :close-on-click-modal="false"
    >
      <el-form :model="promotionForm.formData" label-width="140px" label-position="left">
        <el-form-item label="活动名称" required>
          <el-input v-model="promotionForm.formData.name" placeholder="请输入活动名称" maxlength="100" />
        </el-form-item>

        <el-form-item label="活动描述">
          <el-input
            v-model="promotionForm.formData.description"
            type="textarea"
            :rows="3"
            placeholder="活动描述"
            maxlength="500"
          />
        </el-form-item>

        <el-divider />

        <el-form-item label="活动类型" required>
          <el-select v-model="promotionForm.formData.type" style="width: 200px;">
            <el-option
              v-for="option in typeOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="适用范围" required>
          <el-select v-model="promotionForm.formData.scope" style="width: 200px;">
            <el-option
              v-for="option in scopeOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>

        <el-divider />

        <el-form-item label="优惠类型" required>
          <el-select v-model="promotionForm.formData.discountType" style="width: 200px;">
            <el-option
              v-for="option in discountTypeOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="优惠力度" required>
          <el-input-number
            v-model="promotionForm.formData.discountValue"
            :min="0"
            :max="promotionForm.formData.discountType === 'percentage' ? 100 : 99999"
            :step="1"
            style="width: 200px;"
          />
          <span class="form-tip">
            {{ promotionForm.formData.discountType === 'percentage' ? '%' : '元' }}
          </span>
        </el-form-item>

        <el-form-item label="最低消费金额">
          <el-input-number
            v-model="promotionForm.formData.minPurchaseAmount"
            :min="0"
            :step="10"
            style="width: 200px;"
          />
          <span class="form-tip">元，0 表示无门槛</span>
        </el-form-item>

        <el-form-item label="最大优惠金额">
          <el-input-number
            v-model="promotionForm.formData.maxDiscountAmount"
            :min="0"
            :step="10"
            style="width: 200px;"
          />
          <span class="form-tip">元，留空表示不限制</span>
        </el-form-item>

        <el-divider />

        <el-form-item label="使用次数限制">
          <el-input-number
            v-model="promotionForm.formData.usageLimit"
            :min="0"
            :step="10"
            style="width: 200px;"
          />
          <span class="form-tip">总使用次数，0 或留空表示不限制</span>
        </el-form-item>

        <el-form-item label="每人限用次数">
          <el-input-number
            v-model="promotionForm.formData.userUsageLimit"
            :min="0"
            :step="1"
            style="width: 200px;"
          />
          <span class="form-tip">每个用户最多可使用次数</span>
        </el-form-item>

        <el-divider />

        <el-form-item label="活动开始日期" required>
          <el-date-picker
            v-model="promotionForm.formData.startDate"
            type="date"
            placeholder="选择开始日期"
            style="width: 200px;"
          />
        </el-form-item>

        <el-form-item label="活动结束日期" required>
          <el-date-picker
            v-model="promotionForm.formData.endDate"
            type="date"
            placeholder="选择结束日期"
            style="width: 200px;"
          />
        </el-form-item>

        <el-form-item label="活动状态">
          <el-select v-model="promotionForm.formData.status" style="width: 150px;">
            <el-option label="草稿" value="draft" />
            <el-option label="进行中" value="active" />
            <el-option label="已暂停" value="paused" />
            <el-option label="已禁用" value="disabled" />
          </el-select>
        </el-form-item>

        <el-form-item label="活动说明">
          <el-input
            v-model="promotionForm.formData.terms"
            type="textarea"
            :rows="3"
            placeholder="活动规则和说明"
            maxlength="1000"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">
          {{ editMode ? '保存' : '创建' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.promotions-page {
  padding: 0;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-title {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.search-form {
  margin-bottom: 0;
}

.form-tip {
  margin-left: 12px;
  color: #909399;
  font-size: 13px;
}

:deep(.el-pagination) {
  display: flex;
}
</style>
