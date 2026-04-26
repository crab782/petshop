<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus, Edit, Delete, View, Download } from '@element-plus/icons-vue'
import {
  getCoupons,
  toggleCouponStatus,
  deleteCoupon,
  type Coupon,
  type CouponListParams
} from '@/api/admin/crm/marketing'

const loading = ref(false)
const couponList = ref<Coupon[]>([])
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const searchForm = ref({
  keyword: '',
  type: '',
  status: ''
})

const couponTypes = [
  { label: '全部', value: '' },
  { label: '折扣券', value: 'discount' },
  { label: '满减券', value: 'reduction' },
  { label: '运费券', value: 'shipping' }
]

const statusOptions = [
  { label: '全部', value: '' },
  { label: '草稿', value: 'draft' },
  { label: '使用中', value: 'active' },
  { label: '已结束', value: 'ended' },
  { label: '已禁用', value: 'disabled' }
]

const dialogVisible = ref(false)
const dialogTitle = ref('添加优惠券')
const isEdit = ref(false)
const currentId = ref<number | null>(null)
const formRef = ref()

const formData = ref({
  name: '',
  type: 'discount' as 'discount' | 'reduction' | 'shipping',
  value: 0,
  minPurchase: 0,
  maxDiscount: undefined as number | undefined,
  totalQuantity: 100,
  perLimit: 1,
  validType: 'date' as 'date' | 'period',
  validStart: '',
  validEnd: '',
  validDays: undefined as number | undefined,
  status: 'draft' as 'draft' | 'active' | 'ended' | 'disabled'
})

const rules = {
  name: [{ required: true, message: '请输入优惠券名称', trigger: 'blur' }],
  type: [{ required: true, message: '请选择优惠券类型', trigger: 'change' }],
  value: [{ required: true, message: '请输入面值', trigger: 'blur' }],
  minPurchase: [{ required: true, message: '请输入最低消费金额', trigger: 'blur' }],
  totalQuantity: [{ required: true, message: '请输入发放数量', trigger: 'blur' }],
  validType: [{ required: true, message: '请选择有效期类型', trigger: 'change' }],
  validStart: [{ required: true, message: '请选择开始日期', trigger: 'change' }],
  validEnd: [{ required: true, message: '请选择结束日期', trigger: 'change' }]
}

const filteredList = computed(() => {
  let result = couponList.value

  if (searchForm.value.keyword) {
    result = result.filter(item =>
      item.name.toLowerCase().includes(searchForm.value.keyword.toLowerCase())
    )
  }

  if (searchForm.value.type) {
    result = result.filter(item => item.type === searchForm.value.type)
  }

  if (searchForm.value.status) {
    result = result.filter(item => item.status === searchForm.value.status)
  }

  return result
})

const paginatedList = computed(() => {
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  return filteredList.value.slice(start, end)
})

const handleSearch = () => {
  pagination.value.current = 1
  pagination.value.total = filteredList.value.length
}

const handleReset = () => {
  searchForm.value = {
    keyword: '',
    type: '',
    status: ''
  }
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
}

const loadCoupons = async () => {
  loading.value = true
  try {
    const params: CouponListParams = {
      page: pagination.value.current,
      pageSize: pagination.value.pageSize
    }
    
    if (searchForm.value.keyword) params.keyword = searchForm.value.keyword
    if (searchForm.value.type) params.type = searchForm.value.type
    if (searchForm.value.status) params.status = searchForm.value.status

    const response = await getCoupons(params)
    couponList.value = response.data || []
    pagination.value.total = response.total || 0
  } catch (error) {
    ElMessage.error('加载优惠券列表失败')
    console.error('Error loading coupons:', error)
  } finally {
    loading.value = false
  }
}

const handleAdd = () => {
  dialogTitle.value = '添加优惠券'
  isEdit.value = false
  currentId.value = null
  formData.value = {
    name: '',
    type: 'discount',
    value: 0,
    minPurchase: 0,
    maxDiscount: undefined,
    totalQuantity: 100,
    perLimit: 1,
    validType: 'date',
    validStart: '',
    validEnd: '',
    validDays: undefined,
    status: 'draft'
  }
  dialogVisible.value = true
}

const handleEdit = (row: Coupon) => {
  dialogTitle.value = '编辑优惠券'
  isEdit.value = true
  currentId.value = row.id
  formData.value = {
    name: row.name,
    type: row.type,
    value: row.value,
    minPurchase: row.minPurchase,
    maxDiscount: row.maxDiscount,
    totalQuantity: row.totalQuantity,
    perLimit: row.perLimit,
    validType: row.validType,
    validStart: row.validStart || '',
    validEnd: row.validEnd || '',
    validDays: row.validDays,
    status: row.status
  }
  dialogVisible.value = true
}

const handleDelete = async (row: Coupon) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除优惠券 "${row.name}" 吗？`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    await deleteCoupon(row.id)
    ElMessage.success('删除成功')
    loadCoupons()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

const handleToggleStatus = async (row: Coupon) => {
  const action = row.status === 'active' ? '禁用' : '启用'
  const newStatus = row.status === 'active' ? 'disabled' : 'active'

  try {
    await ElMessageBox.confirm(
      `确定要${action}优惠券 "${row.name}" 吗？`,
      `${action}确认`,
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    await toggleCouponStatus(row.id, newStatus)
    ElMessage.success(`${action}成功`)
    loadCoupons()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(`${action}失败`)
    }
  }
}

const handleViewRecords = (row: Coupon) => {
  ElMessage.info('查看领取记录功能开发中')
}

const handleSave = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid: boolean) => {
    if (!valid) return

    if (formData.value.validType === 'date') {
      if (!formData.value.validStart || !formData.value.validEnd) {
        ElMessage.warning('请选择有效期的开始和结束日期')
        return
      }
      if (new Date(formData.value.validEnd) <= new Date(formData.value.validStart)) {
        ElMessage.warning('结束日期必须晚于开始日期')
        return
      }
    }

    if (formData.value.validType === 'period' && !formData.value.validDays) {
      ElMessage.warning('请输入有效天数')
      return
    }

    if (formData.value.type === 'discount' && !formData.value.maxDiscount) {
      ElMessage.warning('折扣券需要设置最大折扣金额')
      return
    }

    ElMessage.success('保存成功')
    dialogVisible.value = false
    loadCoupons()
  })
}

const getStatusType = (status: string) => {
  const statusMap: Record<string, string> = {
    draft: 'info',
    active: 'success',
    ended: 'warning',
    disabled: 'danger'
  }
  return statusMap[status] || 'info'
}

const getStatusText = (status: string) => {
  const textMap: Record<string, string> = {
    draft: '草稿',
    active: '使用中',
    ended: '已结束',
    disabled: '已禁用'
  }
  return textMap[status] || status
}

const getTypeText = (type: string) => {
  const typeMap: Record<string, string> = {
    discount: '折扣券',
    reduction: '满减券',
    shipping: '运费券'
  }
  return typeMap[type] || type
}

const formatValue = (row: Coupon) => {
  if (row.type === 'discount') {
    return `${row.value}%`
  } else {
    return `¥${row.value}`
  }
}

const getUsageRate = (row: Coupon) => {
  if (row.totalQuantity === 0) return 0
  return Math.round((row.usedQuantity / row.totalQuantity) * 100)
}

onMounted(() => {
  loadCoupons()
})
</script>

<template>
  <div class="coupon-management">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>CRM 管理</el-breadcrumb-item>
      <el-breadcrumb-item>优惠券管理</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="search-card">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="优惠券名称">
          <el-input
            v-model="searchForm.keyword"
            placeholder="请输入优惠券名称"
            clearable
            style="width: 200px"
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="优惠券类型">
          <el-select v-model="searchForm.type" placeholder="请选择" clearable style="width: 150px">
            <el-option
              v-for="item in couponTypes"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择" clearable style="width: 150px">
            <el-option
              v-for="item in statusOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon> 搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon> 重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="hover" class="table-card">
      <template #header>
        <div class="card-header">
          <span>优惠券列表</span>
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon> 创建优惠券
          </el-button>
        </div>
      </template>

      <el-table
        :data="paginatedList"
        v-loading="loading"
        stripe
        style="width: 100%"
      >
        <el-table-column prop="id" label="优惠券 ID" width="100" />
        <el-table-column prop="name" label="优惠券名称" min-width="150" show-overflow-tooltip />
        <el-table-column prop="type" label="类型" width="100">
          <template #default="{ row }">
            {{ getTypeText(row.type) }}
          </template>
        </el-table-column>
        <el-table-column prop="value" label="面值" width="100">
          <template #default="{ row }">
            <span class="value-text">{{ formatValue(row) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="minPurchase" label="最低消费" width="100">
          <template #default="{ row }">
            ¥{{ row.minPurchase }}
          </template>
        </el-table-column>
        <el-table-column prop="totalQuantity" label="发放数量" width="100" />
        <el-table-column prop="usedQuantity" label="已使用" width="100">
          <template #default="{ row }">
            {{ row.usedQuantity }} / {{ row.totalQuantity }}
          </template>
        </el-table-column>
        <el-table-column label="使用率" width="120">
          <template #default="{ row }">
            <el-progress
              :percentage="getUsageRate(row)"
              :color="getUsageRate(row) > 50 ? '#67c23a' : '#409eff'"
            />
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" :icon="View" @click="handleViewRecords(row)">
              记录
            </el-button>
            <el-button type="warning" size="small" :icon="Edit" @click="handleEdit(row)">
              编辑
            </el-button>
            <el-button
              v-if="row.status === 'active'"
              type="danger"
              size="small"
              @click="handleToggleStatus(row)"
            >
              禁用
            </el-button>
            <el-button
              v-else-if="row.status !== 'ended' && row.status !== 'disabled'"
              type="success"
              size="small"
              @click="handleToggleStatus(row)"
            >
              启用
            </el-button>
            <el-button type="danger" size="small" :icon="Delete" @click="handleDelete(row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.current"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="handlePageChange"
          @size-change="handlePageSizeChange"
        />
      </div>
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form ref="formRef" :model="formData" :rules="rules" label-width="120px">
        <el-form-item label="优惠券名称" prop="name">
          <el-input
            v-model="formData.name"
            placeholder="请输入优惠券名称"
            maxlength="50"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="优惠券类型" prop="type">
          <el-select v-model="formData.type" placeholder="请选择优惠券类型" style="width: 100%">
            <el-option
              v-for="item in couponTypes.filter(t => t.value !== '')"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="面值" prop="value">
          <el-input-number
            v-model="formData.value"
            :min="0"
            :precision="2"
            :step="1"
            style="width: 100%"
            controls-position="right"
          >
            <template #prefix>
              {{ formData.type === 'discount' ? '%' : '¥' }}
            </template>
          </el-input-number>
        </el-form-item>

        <el-form-item
          v-if="formData.type === 'discount'"
          label="最大折扣"
          prop="maxDiscount"
        >
          <el-input-number
            v-model="formData.maxDiscount"
            :min="0"
            :precision="2"
            :step="1"
            placeholder="请输入最大折扣金额"
            style="width: 100%"
            controls-position="right"
          >
            <template #prefix>¥</template>
          </el-input-number>
        </el-form-item>

        <el-form-item label="最低消费" prop="minPurchase">
          <el-input-number
            v-model="formData.minPurchase"
            :min="0"
            :precision="2"
            :step="10"
            placeholder="请输入最低消费金额"
            style="width: 100%"
            controls-position="right"
          >
            <template #prefix>¥</template>
          </el-input-number>
        </el-form-item>

        <el-form-item label="发放数量" prop="totalQuantity">
          <el-input-number
            v-model="formData.totalQuantity"
            :min="1"
            :step="10"
            placeholder="请输入发放数量"
            style="width: 100%"
            controls-position="right"
          />
        </el-form-item>

        <el-form-item label="每人限领" prop="perLimit">
          <el-input-number
            v-model="formData.perLimit"
            :min="1"
            :step="1"
            placeholder="请输入每人限领数量"
            style="width: 100%"
            controls-position="right"
          />
        </el-form-item>

        <el-form-item label="有效期类型" prop="validType">
          <el-radio-group v-model="formData.validType">
            <el-radio label="date">固定日期</el-radio>
            <el-radio label="period">领取后有效</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item
          v-if="formData.validType === 'date'"
          label="有效日期"
        >
          <el-date-picker
            v-model="formData.validStart"
            type="date"
            placeholder="开始日期"
            value-format="YYYY-MM-DD"
            style="width: 45%"
          />
          <span class="date-separator">至</span>
          <el-date-picker
            v-model="formData.validEnd"
            type="date"
            placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 45%"
          />
        </el-form-item>

        <el-form-item
          v-else
          label="有效天数"
          prop="validDays"
        >
          <el-input-number
            v-model="formData.validDays"
            :min="1"
            :step="1"
            placeholder="请输入有效天数"
            style="width: 100%"
            controls-position="right"
          >
            <template #suffix>天</template>
          </el-input-number>
        </el-form-item>

        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="formData.status">
            <el-radio label="draft">草稿</el-radio>
            <el-radio label="active">使用中</el-radio>
            <el-radio label="ended">已结束</el-radio>
            <el-radio label="disabled">已禁用</el-radio>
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

<style scoped>
.coupon-management {
  padding: 0;
}

.search-card {
  margin-top: 20px;
}

.search-form {
  margin-bottom: 0;
}

.table-card {
  margin-top: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.value-text {
  color: #f56c6c;
  font-weight: bold;
}

.date-separator {
  margin: 0 10px;
  color: #999;
}
</style>
