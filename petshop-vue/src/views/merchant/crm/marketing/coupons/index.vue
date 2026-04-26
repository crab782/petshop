<script setup lang="ts">
import { ref, onMounted } from 'vue'
import {
  ElTable,
  ElTableColumn,
  ElButton,
  ElMessage,
  ElMessageBox,
  ElPagination,
  ElCard,
  ElTag,
  ElEmpty,
  ElSelect,
  ElOption,
  ElInput,
  ElForm,
  ElFormItem
} from 'element-plus'
import { Plus, Edit, Delete, Search, Refresh, Promotion } from '@element-plus/icons-vue'
import {
  getCoupons,
  updateCoupon,
  deleteCoupon,
  type Coupon
} from '@/api/crm'
import { usePagination } from '@/composables/usePagination'
import { useRouter } from 'vue-router'

const router = useRouter()

const couponList = ref<Coupon[]>([])
const loading = ref(false)
const selectedCoupons = ref<Coupon[]>([])

const searchForm = ref({
  keyword: '',
  type: '',
  status: ''
})

const { page, pageSize, total, setTotal, setPage, setPageSize, reset: resetPagination } = usePagination(1, 10)

const fetchCoupons = async () => {
  loading.value = true
  try {
    const res = await getCoupons({
      page: page.value,
      pageSize: pageSize.value,
      keyword: searchForm.value.keyword || undefined,
      type: searchForm.value.type || undefined,
      status: searchForm.value.status || undefined
    })
    couponList.value = res.data || []
    setTotal(res.total || 0)
  } catch (error) {
    console.error('获取优惠券列表失败:', error)
    ElMessage.error('获取优惠券列表失败，请稍后重试')
    couponList.value = []
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  setPage(1)
  fetchCoupons()
}

const handleReset = () => {
  searchForm.value = {
    keyword: '',
    type: '',
    status: ''
  }
  resetPagination()
  fetchCoupons()
}

const handleSelectionChange = (selection: Coupon[]) => {
  selectedCoupons.value = selection
}

const handlePageChange = (newPage: number) => {
  setPage(newPage)
  fetchCoupons()
}

const handleSizeChange = (newSize: number) => {
  setPageSize(newSize)
}

const handleAdd = () => {
  router.push('/merchant/crm/marketing/coupons/edit')
}

const handleEdit = (row: Coupon) => {
  router.push(`/merchant/crm/marketing/coupons/edit?id=${row.id}`)
}

const handleDelete = async (row: Coupon) => {
  try {
    await ElMessageBox.confirm(`确定要删除优惠券"${row.name}"吗？`, '删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await deleteCoupon(row.id)
    ElMessage.success('删除成功')
    fetchCoupons()
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('删除失败:', error)
      ElMessage.error('删除失败，请稍后重试')
    }
  }
}

const handleIssue = (row: Coupon) => {
  ElMessage.info('发放功能开发中')
}

const getStatusType = (status: string) => {
  const statusMap: Record<string, any> = {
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
    active: '发放中',
    ended: '已结束',
    disabled: '已停用'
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

const formatDate = (date: string | undefined) => {
  if (!date) return '-'
  return date.split('T')[0]
}

const formatCurrency = (value: number | undefined) => {
  if (value === undefined) return '-'
  return `¥${value.toFixed(2)}`
}

const getUsageRate = (row: Coupon) => {
  if (!row.totalQuantity || row.totalQuantity === 0) return 0
  return ((row.usedQuantity || 0) / row.totalQuantity) * 100
}

onMounted(() => {
  fetchCoupons()
})
</script>

<template>
  <div class="coupons-page">
    <el-card shadow="hover" class="title-card">
      <template #header>
        <div class="card-header">
          <span class="page-title">优惠券管理</span>
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>
            创建优惠券
          </el-button>
        </div>
      </template>
    </el-card>

    <el-card shadow="hover" class="search-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="优惠券名称">
          <el-input
            v-model="searchForm.keyword"
            placeholder="请输入优惠券名称"
            clearable
            style="width: 180px"
          />
        </el-form-item>
        <el-form-item label="优惠券类型">
          <el-select
            v-model="searchForm.type"
            placeholder="请选择类型"
            clearable
            style="width: 140px"
          >
            <el-option label="全部" value="" />
            <el-option label="折扣券" value="discount" />
            <el-option label="满减券" value="reduction" />
            <el-option label="运费券" value="shipping" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select
            v-model="searchForm.status"
            placeholder="请选择状态"
            clearable
            style="width: 120px"
          >
            <el-option label="全部" value="" />
            <el-option label="草稿" value="draft" />
            <el-option label="发放中" value="active" />
            <el-option label="已结束" value="ended" />
            <el-option label="已停用" value="disabled" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="hover" class="table-card">
      <el-table
        :data="couponList"
        v-loading="loading"
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="50" />
        <el-table-column prop="name" label="优惠券名称" min-width="180" show-overflow-tooltip />
        <el-table-column label="类型" width="100">
          <template #default="{ row }">
            <el-tag size="small">{{ getTypeText(row.type) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="面值/折扣" width="120">
          <template #default="{ row }">
            <span v-if="row.type === 'discount'" class="discount-value">
              {{ (row.value * 10).toFixed(1 )}}折
            </span>
            <span v-else class="reduction-value">
              ¥{{ row.value.toFixed(2) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="使用门槛" width="120">
          <template #default="{ row }">
            {{ row.minPurchase > 0 ? `满¥${row.minPurchase.toFixed(2)}` : '无门槛' }}
          </template>
        </el-table-column>
        <el-table-column label="发放/使用" width="150">
          <template #default="{ row }">
            <div class="usage-info">
              <span>已发 {{ row.issuedQuantity || 0 }}/{{ row.totalQuantity || 0 }}</span>
              <span class="text-secondary">已用 {{ row.usedQuantity || 0 }}</span>
            </div>
            <el-progress
              :percentage="getUsageRate(row)"
              :stroke-width="6"
              :show-text="false"
              :status="getUsageRate(row) > 80 ? 'success' : ''"
            />
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleEdit(row)">
              <el-icon><Edit /></el-icon>
              编辑
            </el-button>
            <el-button
              v-if="row.status === 'active'"
              type="success"
              link
              @click="handleIssue(row)"
            >
              <el-icon><Promotion /></el-icon>
              发放
            </el-button>
            <el-button type="danger" link @click="handleDelete(row)">
              <el-icon><Delete /></el-icon>
              删除
            </el-button>
          </template>
        </el-table-column>
        <template #empty>
          <el-empty description="暂无优惠券数据" />
        </template>
      </el-table>

      <div class="pagination-container">
        <el-pagination
          v-model:current-page="page"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="handlePageChange"
          @size-change="handleSizeChange"
        />
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.coupons-page {
  padding: 0;
}

.title-card {
  border-radius: 12px;
  margin-bottom: 16px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-title {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.search-card {
  margin-bottom: 16px;
}

.table-card {
  border-radius: 12px;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.text-secondary {
  color: #909399;
  font-size: 12px;
}

.discount-value {
  color: #f56c6c;
  font-weight: 600;
}

.reduction-value {
  color: #67c23a;
  font-weight: 600;
}

.usage-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
  font-size: 13px;
}
</style>
