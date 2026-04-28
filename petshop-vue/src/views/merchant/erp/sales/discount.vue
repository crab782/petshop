<template>
  <div class="sales-discount">
    <el-card class="mb-4">
      <div class="filter-container">
        <el-form :inline="true" :model="filterForm">
          <el-form-item label="活动状态">
            <el-select v-model="filterForm.status" placeholder="全部" clearable>
              <el-option label="进行中" value="active" />
              <el-option label="未开始" value="pending" />
              <el-option label="已结束" value="ended" />
              <el-option label="已禁用" value="disabled" />
            </el-select>
          </el-form-item>
          <el-form-item label="优惠类型">
            <el-select v-model="filterForm.type" placeholder="全部" clearable>
              <el-option label="满减" value="full_reduction" />
              <el-option label="满折" value="full_discount" />
              <el-option label="直降" value="direct_discount" />
              <el-option label="优惠券" value="coupon" />
              <el-option label="套餐" value="package" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">
              <el-icon><Search /></el-icon>
              查询
            </el-button>
            <el-button type="success" @click="showCreateDialog = true">
              <el-icon><Plus /></el-icon>
              创建活动
            </el-button>
          </el-form-item>
        </el-form>
      </div>
    </el-card>

    <el-row :gutter="20" class="mb-4">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon active">
              <el-icon><Promotion /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-label">进行中活动</div>
              <div class="stat-value">{{ stats.activeCount }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon pending">
              <el-icon><Clock /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-label">待开始活动</div>
              <div class="stat-value">{{ stats.pendingCount }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon discount">
              <el-icon><Money /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-label">优惠总金额</div>
              <div class="stat-value">¥{{ stats.totalDiscount }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon effect">
              <el-icon><TrendCharts /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-label">活动带动销售</div>
              <div class="stat-value">¥{{ stats.driveSales }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card>
      <template #header>
        <span>优惠活动列表</span>
      </template>
      <el-table :data="discountList" style="width: 100%" border>
        <el-table-column prop="id" label="活动 ID" width="100" />
        <el-table-column prop="name" label="活动名称" min-width="200" />
        <el-table-column prop="type" label="类型" width="100">
          <template #default="{ row }">
            <el-tag :type="getTypeTag(row.type)">
              {{ getTypeText(row.type) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="discountValue" label="折扣值" width="100">
          <template #default="{ row }">
            {{ formatDiscountValue(row) }}
          </template>
        </el-table-column>
        <el-table-column prop="startTime" label="开始时间" width="160" />
        <el-table-column prop="endTime" label="结束时间" width="160" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTag(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="effect" label="效果统计" width="150">
          <template #default="{ row }">
            <div class="effect-info">
              <span>订单：{{ row.orderCount }}</span>
              <span>优惠：¥{{ row.discountAmount }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              link
              size="small"
              @click="handleEdit(row)"
            >
              编辑
            </el-button>
            <el-button
              v-if="row.status === 'active'"
              type="warning"
              link
              size="small"
              @click="handleToggleStatus(row, 'disabled')"
            >
              禁用
            </el-button>
            <el-button
              v-else-if="row.status === 'disabled'"
              type="success"
              link
              size="small"
              @click="handleToggleStatus(row, 'active')"
            >
              启用
            </el-button>
            <el-button
              type="danger"
              link
              size="small"
              @click="handleDelete(row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.currentPage"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="pagination.total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <el-dialog
      v-model="showCreateDialog"
      :title="editMode ? '编辑优惠活动' : '创建优惠活动'"
      width="600px"
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="100px"
      >
        <el-form-item label="活动名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入活动名称" />
        </el-form-item>
        <el-form-item label="活动类型" prop="type">
          <el-select v-model="form.type" placeholder="请选择活动类型" style="width: 100%">
            <el-option label="满减" value="full_reduction" />
            <el-option label="满折" value="full_discount" />
            <el-option label="直降" value="direct_discount" />
            <el-option label="优惠券" value="coupon" />
            <el-option label="套餐" value="package" />
          </el-select>
        </el-form-item>
        <el-form-item label="优惠力度" prop="discountValue">
          <el-input
            v-model="form.discountValue"
            placeholder="如：满 300 减 30，输入 300,30"
            :disabled="form.type === ''"
          >
            <template #append>元</template>
          </el-input>
        </el-form-item>
        <el-form-item label="活动说明" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="3"
            placeholder="请输入活动说明"
          />
        </el-form-item>
        <el-form-item label="开始时间" prop="startTime">
          <el-date-picker
            v-model="form.startTime"
            type="datetime"
            placeholder="选择开始时间"
            value-format="YYYY-MM-DD HH:mm:ss"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="结束时间" prop="endTime">
          <el-date-picker
            v-model="form.endTime"
            type="datetime"
            placeholder="选择结束时间"
            value-format="YYYY-MM-DD HH:mm:ss"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="适用商品">
          <el-select
            v-model="form.applicableProducts"
            multiple
            placeholder="选择适用商品（不选为全部商品）"
            style="width: 100%"
          >
            <el-option label="宠物食品" value="food" />
            <el-option label="宠物用品" value="supplies" />
            <el-option label="宠物服务" value="service" />
            <el-option label="宠物医疗" value="medical" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showCreateDialog = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { Search, Plus, Promotion, Clock, Money, TrendCharts } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'

interface FilterForm {
  status: string
  type: string
}

interface Stats {
  activeCount: number
  pendingCount: number
  totalDiscount: number
  driveSales: number
}

interface DiscountItem {
  id: string
  name: string
  type: string
  discountValue: string
  startTime: string
  endTime: string
  status: string
  orderCount: number
  discountAmount: number
}

interface DiscountForm {
  name: string
  type: string
  discountValue: string
  description: string
  startTime: string
  endTime: string
  applicableProducts: string[]
}

const filterForm = reactive<FilterForm>({
  status: '',
  type: ''
})

const stats = ref<Stats>({
  activeCount: 5,
  pendingCount: 2,
  totalDiscount: 15680,
  driveSales: 256800
})

const discountList = ref<DiscountItem[]>([
  { id: 'D001', name: '春季大促满减活动', type: 'full_reduction', discountValue: '满 300 减 30', startTime: '2026-04-01 00:00:00', endTime: '2026-04-30 23:59:59', status: 'active', orderCount: 356, discountAmount: 10680 },
  { id: 'D002', name: '新客专享 88 折', type: 'full_discount', discountValue: '88 折', startTime: '2026-04-15 00:00:00', endTime: '2026-05-15 23:59:59', status: 'active', orderCount: 128, discountAmount: 2560 },
  { id: 'D003', name: '宠物粮直降活动', type: 'direct_discount', discountValue: '直降 50 元', startTime: '2026-04-20 00:00:00', endTime: '2026-04-27 23:59:59', status: 'active', orderCount: 256, discountAmount: 12800 },
  { id: 'D004', name: '五一优惠券', type: 'coupon', discountValue: '满 500 减 80', startTime: '2026-05-01 00:00:00', endTime: '2026-05-05 23:59:59', status: 'pending', orderCount: 0, discountAmount: 0 },
  { id: 'D005', name: '洗护美容套餐', type: 'package', discountValue: '套餐价 399 元', startTime: '2026-04-10 00:00:00', endTime: '2026-04-25 23:59:59', status: 'active', orderCount: 89, discountAmount: 3560 },
  { id: 'D006', name: '清明促销', type: 'full_reduction', discountValue: '满 200 减 20', startTime: '2026-04-03 00:00:00', endTime: '2026-04-05 23:59:59', status: 'ended', orderCount: 458, discountAmount: 9160 },
  { id: 'D007', name: '测试活动', type: 'full_reduction', discountValue: '满 100 减 10', startTime: '2026-04-01 00:00:00', endTime: '2026-04-30 23:59:59', status: 'disabled', orderCount: 0, discountAmount: 0 }
])

const pagination = reactive({
  currentPage: 1,
  pageSize: 20,
  total: 7
})

const showCreateDialog = ref(false)
const editMode = ref(false)
const formRef = ref<FormInstance>()

const form = reactive<DiscountForm>({
  name: '',
  type: '',
  discountValue: '',
  description: '',
  startTime: '',
  endTime: '',
  applicableProducts: []
})

const rules: FormRules = {
  name: [
    { required: true, message: '请输入活动名称', trigger: 'blur' },
    { max: 100, message: '活动名称不能超过 100 个字符', trigger: 'blur' }
  ],
  type: [
    { required: true, message: '请选择活动类型', trigger: 'change' }
  ],
  discountValue: [
    { required: true, message: '请输入优惠力度', trigger: 'blur' }
  ],
  startTime: [
    { required: true, message: '请选择开始时间', trigger: 'change' }
  ],
  endTime: [
    { required: true, message: '请选择结束时间', trigger: 'change' }
  ]
}

const getTypeTag = (type: string): string => {
  const tagMap: Record<string, string> = {
    'full_reduction': 'primary',
    'full_discount': 'success',
    'direct_discount': 'warning',
    'coupon': 'danger',
    'package': 'info'
  }
  return tagMap[type] || 'info'
}

const getTypeText = (type: string): string => {
  const textMap: Record<string, string> = {
    'full_reduction': '满减',
    'full_discount': '满折',
    'direct_discount': '直降',
    'coupon': '优惠券',
    'package': '套餐'
  }
  return textMap[type] || type
}

const getStatusTag = (status: string): string => {
  const tagMap: Record<string, string> = {
    'active': 'success',
    'pending': 'warning',
    'ended': 'info',
    'disabled': 'danger'
  }
  return tagMap[status] || 'info'
}

const getStatusText = (status: string): string => {
  const textMap: Record<string, string> = {
    'active': '进行中',
    'pending': '未开始',
    'ended': '已结束',
    'disabled': '已禁用'
  }
  return textMap[status] || status
}

const formatDiscountValue = (row: DiscountItem): string => {
  return row.discountValue
}

const handleSearch = () => {
  ElMessage.success('查询成功')
}

const handleEdit = (row: DiscountItem) => {
  editMode.value = true
  form.name = row.name
  form.type = row.type
  form.discountValue = row.discountValue
  form.description = ''
  form.startTime = row.startTime
  form.endTime = row.endTime
  form.applicableProducts = []
  showCreateDialog.value = true
}

const handleToggleStatus = (row: DiscountItem, newStatus: string) => {
  ElMessageBox.confirm(
    `确定要${newStatus === 'active' ? '启用' : '禁用'}该活动吗？`,
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    row.status = newStatus
    ElMessage.success('操作成功')
  }).catch(() => {})
}

const handleDelete = (row: DiscountItem) => {
  ElMessageBox.confirm(
    '确定要删除该活动吗？',
    '警告',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    const index = discountList.value.findIndex(item => item.id === row.id)
    if (index !== -1) {
      discountList.value.splice(index, 1)
    }
    ElMessage.success('删除成功')
  }).catch(() => {})
}

const handleSubmit = () => {
  if (!formRef.value) return
  
  formRef.value.validate((valid) => {
    if (valid) {
      if (editMode.value) {
        ElMessage.success('更新成功')
      } else {
        ElMessage.success('创建成功')
      }
      showCreateDialog.value = false
    }
  })
}

const handleDialogClose = () => {
  formRef.value?.resetFields()
  editMode.value = false
}

const handleSizeChange = () => {}

const handleCurrentChange = () => {}
</script>

<style scoped>
.sales-discount {
  padding: 20px;
}

.mb-4 {
  margin-bottom: 20px;
}

.filter-container {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.stat-card {
  border-radius: 8px;
  transition: transform 0.2s;
}

.stat-card:hover {
  transform: translateY(-2px);
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  color: white;
}

.stat-icon.active {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.stat-icon.pending {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.stat-icon.discount {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.stat-icon.effect {
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
}

.stat-info {
  flex: 1;
}

.stat-label {
  font-size: 14px;
  color: #666;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #333;
}

.effect-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 12px;
  color: #666;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
