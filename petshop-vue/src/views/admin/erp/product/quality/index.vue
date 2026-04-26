<script setup lang="ts">
defineOptions({
  name: 'ProductQuality'
})

import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getProductQualityList,
  inspectProduct,
  recordQualityIssue,
  type ProductQuality
} from '@/api/erp/product-quality'
import { Search, Refresh, View, Warning, CircleCheck } from '@element-plus/icons-vue'

const loading = ref(false)
const products = ref<ProductQuality[]>([])
const inspectionDialogVisible = ref(false)
const issueDialogVisible = ref(false)
const selectedProduct = ref<ProductQuality | null>(null)
const formLoading = ref(false)
const searchKeyword = ref('')
const selectedRows = ref<ProductQuality[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 质量类型筛选
const qualityTypeFilter = ref('')

// 质量等级筛选
const qualityLevelFilter = ref('')

// 状态筛选
const statusFilter = ref('')

// 时间范围筛选
const dateRange = ref<string[]>([])

// 质检表单数据
const inspectionForm = ref({
  productId: 0,
  inspectionResult: '',
  inspectionNotes: ''
})

// 质量问题表单数据
const issueForm = ref({
  productId: 0,
  qualityType: 'complaint' as 'complaint' | 'return' | 'defect' | 'recall' | 'inspection',
  qualityLevel: 'minor' as 'minor' | 'moderate' | 'serious' | 'critical',
  description: '',
  evidence: [] as string[],
  affectedBatch: '',
  affectedQuantity: 0
})

// 质检类型选项
const qualityTypeOptions = [
  { label: '客诉', value: 'complaint' },
  { label: '退货', value: 'return' },
  { label: '瑕疵', value: 'defect' },
  { label: '召回', value: 'recall' },
  { label: '质检', value: 'inspection' }
]

// 质量等级选项
const qualityLevelOptions = [
  { label: '轻微', value: 'minor' },
  { label: '中等', value: 'moderate' },
  { label: '严重', value: 'serious' },
  { label: '危急', value: 'critical' }
]

const fetchProductQualityList = async () => {
  loading.value = true
  try {
    const params: any = {
      page: currentPage.value,
      pageSize: pageSize.value,
      keyword: searchKeyword.value
    }
    
    if (qualityTypeFilter.value) {
      params.qualityType = qualityTypeFilter.value
    }
    
    if (qualityLevelFilter.value) {
      params.qualityLevel = qualityLevelFilter.value
    }
    
    if (statusFilter.value) {
      params.status = statusFilter.value
    }
    
    if (dateRange.value && dateRange.value.length === 2) {
      params.startTime = dateRange.value[0]
      params.endTime = dateRange.value[1]
    }
    
    const res = await getProductQualityList(params)
    products.value = res.data || []
    total.value = res.total || 0
  } catch {
    ElMessage.error('获取商品质量列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  fetchProductQualityList()
}

const handleReset = () => {
  searchKeyword.value = ''
  qualityTypeFilter.value = ''
  qualityLevelFilter.value = ''
  statusFilter.value = ''
  dateRange.value = []
  currentPage.value = 1
  fetchProductQualityList()
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  fetchProductQualityList()
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  fetchProductQualityList()
}

const handleSelectionChange = (rows: ProductQuality[]) => {
  selectedRows.value = rows
}

// 打开质检对话框
const handleInspect = (row: ProductQuality) => {
  selectedProduct.value = row
  inspectionForm.value = {
    productId: row.productId,
    inspectionResult: '',
    inspectionNotes: ''
  }
  inspectionDialogVisible.value = true
}

// 打开质量问题处理对话框
const handleRecordIssue = (row: ProductQuality) => {
  selectedProduct.value = row
  issueForm.value = {
    productId: row.productId,
    qualityType: 'complaint',
    qualityLevel: 'minor',
    description: '',
    evidence: [],
    affectedBatch: '',
    affectedQuantity: 0
  }
  issueDialogVisible.value = true
}

// 提交质检
const handleInspectSubmit = async () => {
  if (!inspectionForm.value.inspectionResult.trim()) {
    ElMessage.warning('请填写质检结果')
    return
  }
  
  try {
    formLoading.value = true
    await inspectProduct(inspectionForm.value.productId, {
      inspectionResult: inspectionForm.value.inspectionResult,
      inspectionNotes: inspectionForm.value.inspectionNotes
    })
    ElMessage.success('质检记录成功')
    inspectionDialogVisible.value = false
    fetchProductQualityList()
  } catch {
    ElMessage.error('操作失败')
  } finally {
    formLoading.value = false
  }
}

// 提交质量问题记录
const handleIssueSubmit = async () => {
  if (!issueForm.value.description.trim()) {
    ElMessage.warning('请填写问题描述')
    return
  }
  
  try {
    formLoading.value = true
    await recordQualityIssue(issueForm.value.productId, {
      qualityType: issueForm.value.qualityType,
      qualityLevel: issueForm.value.qualityLevel,
      description: issueForm.value.description,
      affectedBatch: issueForm.value.affectedBatch,
      affectedQuantity: issueForm.value.affectedQuantity
    })
    ElMessage.success('质量问题记录成功')
    issueDialogVisible.value = false
    fetchProductQualityList()
  } catch {
    ElMessage.error('操作失败')
  } finally {
    formLoading.value = false
  }
}

// 状态标签颜色
const getStatusTagType = (status: string) => {
  switch (status) {
    case 'pending':
      return 'warning'
    case 'investigating':
      return 'primary'
    case 'resolved':
      return 'success'
    case 'closed':
      return 'info'
    default:
      return 'info'
  }
}

// 状态文本转换
const getStatusText = (status: string) => {
  switch (status) {
    case 'pending':
      return '待处理'
    case 'investigating':
      return '调查中'
    case 'resolved':
      return '已解决'
    case 'closed':
      return '已关闭'
    default:
      return status
  }
}

// 质量等级标签颜色
const getQualityLevelTagType = (level: string) => {
  switch (level) {
    case 'minor':
      return 'info'
    case 'moderate':
      return 'warning'
    case 'serious':
      return 'orange'
    case 'critical':
      return 'danger'
    default:
      return 'info'
  }
}

// 质量等级文本转换
const getQualityLevelText = (level: string) => {
  switch (level) {
    case 'minor':
      return '轻微'
    case 'moderate':
      return '中等'
    case 'serious':
      return '严重'
    case 'critical':
      return '危急'
    default:
      return level
  }
}

// 质量类型文本转换
const getQualityTypeText = (type: string) => {
  const option = qualityTypeOptions.find(opt => opt.value === type)
  return option ? option.label : type
}

onMounted(() => {
  fetchProductQualityList()
})
</script>

<template>
  <div class="quality-page">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>商品管理</el-breadcrumb-item>
      <el-breadcrumb-item>商品质量</el-breadcrumb-item>
    </el-breadcrumb>

    <!-- 搜索栏 -->
    <el-card shadow="hover" class="search-card">
      <div class="search-bar">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索商品名称"
          :prefix-icon="Search"
          clearable
          style="max-width: 300px"
          @keyup.enter="handleSearch"
        />
        
        <el-select
          v-model="qualityTypeFilter"
          placeholder="质量类型"
          clearable
          style="max-width: 120px"
        >
          <el-option
            v-for="opt in qualityTypeOptions"
            :key="opt.value"
            :label="opt.label"
            :value="opt.value"
          />
        </el-select>

        <el-select
          v-model="qualityLevelFilter"
          placeholder="质量等级"
          clearable
          style="max-width: 120px"
        >
          <el-option
            v-for="opt in qualityLevelOptions"
            :key="opt.value"
            :label="opt.label"
            :value="opt.value"
          />
        </el-select>

        <el-select
          v-model="statusFilter"
          placeholder="状态"
          clearable
          style="max-width: 120px"
        >
          <el-option label="待处理" value="pending" />
          <el-option label="调查中" value="investigating" />
          <el-option label="已解决" value="resolved" />
          <el-option label="已关闭" value="closed" />
        </el-select>

        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          style="max-width: 240px"
        />

        <el-button type="primary" :icon="Search" @click="handleSearch">搜索</el-button>
        <el-button :icon="Refresh" @click="handleReset">重置</el-button>
      </div>
    </el-card>

    <!-- 表格 -->
    <el-card shadow="hover" class="table-card">
      <template #header>
        <div class="card-header">
          <span class="title">商品质量列表</span>
          <el-button type="primary" @click="fetchProductQualityList" :loading="loading">
            刷新列表
          </el-button>
        </div>
      </template>

      <el-table
        :data="products"
        v-loading="loading"
        stripe
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="productName" label="商品名称" min-width="150" />
        <el-table-column prop="merchantName" label="商家" min-width="150" />
        <el-table-column prop="qualityType" label="质量类型" width="100">
          <template #default="{ row }">
            <el-tag size="small">{{ getQualityTypeText(row.qualityType) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="qualityLevel" label="质量等级" width="100">
          <template #default="{ row }">
            <el-tag :type="getQualityLevelTagType(row.qualityLevel)" size="small">
              {{ getQualityLevelText(row.qualityLevel) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="问题描述" min-width="200" show-overflow-tooltip />
        <el-table-column prop="lastInspectionTime" label="最后质检日期" width="180" />
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              :icon="View"
              @click="handleInspect(row)"
            >
              质检记录
            </el-button>
            <el-button
              type="danger"
              size="small"
              :icon="Warning"
              @click="handleRecordIssue(row)"
            >
              质量问题
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-if="total > 0"
        :current-page="currentPage"
        :page-size="pageSize"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handlePageChange"
        style="margin-top: 20px; justify-content: flex-end;"
      />

      <el-empty v-if="!loading && products.length === 0" description="暂无商品质量记录" />
    </el-card>

    <!-- 质检对话框 -->
    <el-dialog
      v-model="inspectionDialogVisible"
      title="商品质检"
      width="600px"
    >
      <div v-if="selectedProduct" class="inspection-content">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="商品 ID">{{ selectedProduct.productId }}</el-descriptions-item>
          <el-descriptions-item label="商品名称">{{ selectedProduct.productName }}</el-descriptions-item>
          <el-descriptions-item label="商家">{{ selectedProduct.merchantName }}</el-descriptions-item>
          <el-descriptions-item label="当前状态">
            <el-tag :type="getStatusTagType(selectedProduct.status)">
              {{ getStatusText(selectedProduct.status) }}
            </el-tag>
          </el-descriptions-item>
        </el-descriptions>

        <el-form label-position="top" class="inspection-form" style="margin-top: 20px;">
          <el-form-item label="质检结果" required>
            <el-input
              v-model="inspectionForm.inspectionResult"
              type="textarea"
              :rows="3"
              placeholder="请输入质检结果"
              maxlength="500"
              show-word-limit
            />
          </el-form-item>
          <el-form-item label="质检备注">
            <el-input
              v-model="inspectionForm.inspectionNotes"
              type="textarea"
              :rows="2"
              placeholder="请输入质检备注（选填）"
              maxlength="200"
              show-word-limit
            />
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="inspectionDialogVisible = false">取消</el-button>
          <el-button
            type="primary"
            :loading="formLoading"
            :icon="CircleCheck"
            @click="handleInspectSubmit"
          >
            提交质检
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 质量问题处理对话框 -->
    <el-dialog
      v-model="issueDialogVisible"
      title="记录质量问题"
      width="600px"
    >
      <div v-if="selectedProduct" class="issue-content">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="商品 ID">{{ selectedProduct.productId }}</el-descriptions-item>
          <el-descriptions-item label="商品名称">{{ selectedProduct.productName }}</el-descriptions-item>
          <el-descriptions-item label="商家">{{ selectedProduct.merchantName }}</el-descriptions-item>
          <el-descriptions-item label="当前质量等级">
            <el-tag :type="getQualityLevelTagType(selectedProduct.qualityLevel)">
              {{ getQualityLevelText(selectedProduct.qualityLevel) }}
            </el-tag>
          </el-descriptions-item>
        </el-descriptions>

        <el-form label-position="top" class="issue-form" style="margin-top: 20px;">
          <el-form-item label="质量类型" required>
            <el-select v-model="issueForm.qualityType" style="width: 100%">
              <el-option
                v-for="opt in qualityTypeOptions"
                :key="opt.value"
                :label="opt.label"
                :value="opt.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="质量等级" required>
            <el-select v-model="issueForm.qualityLevel" style="width: 100%">
              <el-option
                v-for="opt in qualityLevelOptions"
                :key="opt.value"
                :label="opt.label"
                :value="opt.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="问题描述" required>
            <el-input
              v-model="issueForm.description"
              type="textarea"
              :rows="3"
              placeholder="请详细描述质量问题"
              maxlength="500"
              show-word-limit
            />
          </el-form-item>
          <el-form-item label="受影响批次">
            <el-input
              v-model="issueForm.affectedBatch"
              placeholder="请输入受影响的生产批次（选填）"
              clearable
            />
          </el-form-item>
          <el-form-item label="受影响数量">
            <el-input-number
              v-model="issueForm.affectedQuantity"
              :min="0"
              placeholder="请输入受影响的数量"
              style="width: 100%"
            />
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="issueDialogVisible = false">取消</el-button>
          <el-button
            type="danger"
            :loading="formLoading"
            :icon="Warning"
            @click="handleIssueSubmit"
          >
            提交记录
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.quality-page {
  padding: 0;
}

.search-card {
  margin-top: 20px;
  margin-bottom: 20px;
}

.search-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.table-card {
  margin-bottom: 20px;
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

.inspection-content,
.issue-content {
  padding: 10px 0;
}

.inspection-form,
.issue-form {
  margin-top: 20px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
