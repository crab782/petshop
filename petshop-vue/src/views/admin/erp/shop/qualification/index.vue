<script setup lang="ts">
defineOptions({
  name: 'ShopQualification'
})

import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getShopQualificationList, type ShopQualification } from '@/api/erp/shop-qualification'
import { View, Edit, Check, Search } from '@element-plus/icons-vue'

const loading = ref(false)
const qualifications = ref<ShopQualification[]>([])
const detailDialogVisible = ref(false)
const editDialogVisible = ref(false)
const selectedQualification = ref<ShopQualification | null>(null)
const searchKeyword = ref('')
const selectedRows = ref<ShopQualification[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 资质类型筛选
const qualificationTypeFilter = ref('')

// 状态筛选
const statusFilter = ref('')

// 时间范围筛选
const dateRange = ref<string[]>([])

const fetchQualificationList = async () => {
  loading.value = true
  try {
    const params: any = {
      page: currentPage.value,
      pageSize: pageSize.value,
      keyword: searchKeyword.value
    }
    
    if (qualificationTypeFilter.value) {
      params.qualificationType = qualificationTypeFilter.value
    }
    
    if (statusFilter.value) {
      params.status = statusFilter.value
    }
    
    if (dateRange.value && dateRange.value.length === 2) {
      params.startTime = dateRange.value[0]
      params.endTime = dateRange.value[1]
    }
    
    const res = await getShopQualificationList(params)
    qualifications.value = res.data || []
    total.value = res.total || 0
  } catch {
    ElMessage.error('获取店铺资质列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  fetchQualificationList()
}

const handleReset = () => {
  searchKeyword.value = ''
  qualificationTypeFilter.value = ''
  statusFilter.value = ''
  dateRange.value = []
  currentPage.value = 1
  fetchQualificationList()
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  fetchQualificationList()
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  fetchQualificationList()
}

const handleSelectionChange = (rows: ShopQualification[]) => {
  selectedRows.value = rows
}

const handleViewDetail = (row: ShopQualification) => {
  selectedQualification.value = row
  detailDialogVisible.value = true
}

const handleEdit = (row: ShopQualification) => {
  selectedQualification.value = row
  editDialogVisible.value = true
}

const handleAudit = (row: ShopQualification) => {
  ElMessage.info('资质审核功能开发中')
  console.log('审核资质:', row)
}

// 状态标签颜色
const getStatusTagType = (status: string) => {
  switch (status) {
    case 'valid':
      return 'success'
    case 'expiring':
      return 'warning'
    case 'expired':
      return 'danger'
    case 'invalid':
      return 'info'
    default:
      return 'info'
  }
}

// 状态文本转换
const getStatusText = (status: string) => {
  switch (status) {
    case 'valid':
      return '有效'
    case 'expiring':
      return '即将过期'
    case 'expired':
      return '已过期'
    case 'invalid':
      return '无效'
    default:
      return status
  }
}

// 格式化日期
const formatDate = (dateString: string) => {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleDateString('zh-CN')
}

onMounted(() => {
  fetchQualificationList()
})
</script>

<template>
  <div class="qualification-page">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>店铺管理</el-breadcrumb-item>
      <el-breadcrumb-item>店铺资质</el-breadcrumb-item>
    </el-breadcrumb>

    <!-- 搜索栏 -->
    <el-card shadow="hover" class="search-card">
      <div class="search-bar">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索店铺名称或资质名称"
          :prefix-icon="Search"
          clearable
          style="max-width: 300px"
          @keyup.enter="handleSearch"
        />
        
        <el-select
          v-model="qualificationTypeFilter"
          placeholder="资质类型"
          clearable
          style="max-width: 150px"
        >
          <el-option label="营业执照" value="business_license" />
          <el-option label="食品经营许可证" value="food_license" />
          <el-option label="动物防疫合格证" value="animal_health" />
          <el-option label="其他资质" value="other" />
        </el-select>

        <el-select
          v-model="statusFilter"
          placeholder="状态"
          clearable
          style="max-width: 120px"
        >
          <el-option label="有效" value="valid" />
          <el-option label="即将过期" value="expiring" />
          <el-option label="已过期" value="expired" />
          <el-option label="无效" value="invalid" />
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
        <el-button :icon="Search" @click="handleReset">重置</el-button>
      </div>
    </el-card>

    <!-- 表格 -->
    <el-card shadow="hover" class="table-card">
      <template #header>
        <div class="card-header">
          <span class="title">店铺资质列表</span>
          <el-button type="primary" @click="fetchQualificationList" :loading="loading">
            刷新列表
          </el-button>
        </div>
      </template>

      <el-table
        :data="qualifications"
        v-loading="loading"
        stripe
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="资质 ID" width="80" />
        <el-table-column prop="shopName" label="店铺名称" min-width="150" />
        <el-table-column prop="qualificationType" label="资质类型" width="140">
          <template #default="{ row }">
            <el-tag size="small">
              {{ row.qualificationType }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="qualificationName" label="资质名称" min-width="150" />
        <el-table-column prop="qualificationNumber" label="资质编号" width="150" />
        <el-table-column prop="expiryDate" label="有效期至" width="120">
          <template #default="{ row }">
            {{ formatDate(row.expiryDate) }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              :icon="View"
              @click="handleViewDetail(row)"
            >
              查看
            </el-button>
            <el-button
              type="success"
              size="small"
              :icon="Edit"
              @click="handleEdit(row)"
            >
              编辑
            </el-button>
            <el-button
              type="warning"
              size="small"
              :icon="Check"
              @click="handleAudit(row)"
            >
              审核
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

      <el-empty v-if="!loading && qualifications.length === 0" description="暂无店铺资质记录" />
    </el-card>

    <!-- 详情对话框 -->
    <el-dialog v-model="detailDialogVisible" title="资质详情" width="700px">
      <div v-if="selectedQualification" class="qualification-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="资质 ID">{{ selectedQualification.id }}</el-descriptions-item>
          <el-descriptions-item label="店铺名称">{{ selectedQualification.shopName }}</el-descriptions-item>
          <el-descriptions-item label="资质类型">{{ selectedQualification.qualificationType }}</el-descriptions-item>
          <el-descriptions-item label="资质名称">{{ selectedQualification.qualificationName }}</el-descriptions-item>
          <el-descriptions-item label="资质编号">{{ selectedQualification.qualificationNumber }}</el-descriptions-item>
          <el-descriptions-item label="发证机关">{{ selectedQualification.issueAuthority || '-' }}</el-descriptions-item>
          <el-descriptions-item label="发证日期">{{ formatDate(selectedQualification.issueDate) }}</el-descriptions-item>
          <el-descriptions-item label="有效期至">{{ formatDate(selectedQualification.expiryDate) }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusTagType(selectedQualification.status)">
              {{ getStatusText(selectedQualification.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="备注" :span="2">{{ selectedQualification.remark || '-' }}</el-descriptions-item>
        </el-descriptions>

        <div v-if="selectedQualification.qualificationImage" class="image-section">
          <h4>资质图片</h4>
          <el-image
            :src="selectedQualification.qualificationImage"
            :preview-src-list="[selectedQualification.qualificationImage]"
            fit="contain"
            style="max-width: 100%; max-height: 400px;"
          />
        </div>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="detailDialogVisible = false">关闭</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 编辑对话框 -->
    <el-dialog v-model="editDialogVisible" title="编辑资质" width="600px">
      <div v-if="selectedQualification" class="edit-content">
        <el-form label-width="120px">
          <el-form-item label="资质类型">
            <el-input v-model="selectedQualification.qualificationType" />
          </el-form-item>
          <el-form-item label="资质名称">
            <el-input v-model="selectedQualification.qualificationName" />
          </el-form-item>
          <el-form-item label="资质编号">
            <el-input v-model="selectedQualification.qualificationNumber" />
          </el-form-item>
          <el-form-item label="发证机关">
            <el-input v-model="selectedQualification.issueAuthority" />
          </el-form-item>
          <el-form-item label="发证日期">
            <el-date-picker
              v-model="selectedQualification.issueDate"
              type="date"
              placeholder="选择日期"
              style="width: 100%"
            />
          </el-form-item>
          <el-form-item label="有效期至">
            <el-date-picker
              v-model="selectedQualification.expiryDate"
              type="date"
              placeholder="选择日期"
              style="width: 100%"
            />
          </el-form-item>
          <el-form-item label="备注">
            <el-input
              v-model="selectedQualification.remark"
              type="textarea"
              :rows="3"
            />
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="editDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleEdit(selectedQualification!)">
            保存
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.qualification-page {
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

.qualification-detail {
  padding: 10px 0;
}

.image-section {
  margin-top: 20px;
}

.image-section h4 {
  margin-bottom: 10px;
  font-size: 14px;
  color: #606266;
}

.edit-content {
  padding: 10px 0;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
