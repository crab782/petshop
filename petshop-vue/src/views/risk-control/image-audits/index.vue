<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

interface ImageAudit {
  id: number
  imageUrl: string
  type: string
  result: string
  confidence: number
  status: string
  reason?: string
  createdAt: string
}

const loading = ref(false)
const previewVisible = ref(false)
const currentImage = ref('')
const auditDialogVisible = ref(false)
const currentAuditId = ref<number | null>(null)
const auditReason = ref('')

const searchForm = reactive({
  type: '',
  result: '',
  status: ''
})

const pagination = reactive({
  page: 0,
  pageSize: 10,
  total: 0
})

const tableData = ref<ImageAudit[]>([])
const pendingCount = ref(0)

const typeOptions = [
  { value: 'avatar', label: '头像' },
  { value: 'product', label: '商品' },
  { value: 'service', label: '服务' },
  { value: 'review', label: '评价' },
  { value: 'other', label: '其他' }
]

const resultOptions = [
  { value: 'passed', label: '通过' },
  { value: 'rejected', label: '违规' },
  { value: 'pending', label: '待审核' }
]

const statusOptions = [
  { value: 'auto', label: '自动审核' },
  { value: 'manual', label: '人工审核' }
]

const fetchImageAudits = async () => {
  loading.value = true
  try {
    const params = new URLSearchParams({
      page: pagination.page.toString(),
      pageSize: pagination.pageSize.toString(),
      ...(searchForm.type && { type: searchForm.type }),
      ...(searchForm.result && { result: searchForm.result }),
      ...(searchForm.status && { status: searchForm.status })
    })
    
    const response = await fetch(`/api/risk-control/image-audits?${params}`)
    if (!response.ok) throw new Error('获取图片审核列表失败')
    const data = await response.json()
    if (data.code === 200 && data.data) {
      tableData.value = data.data.data || []
      pagination.total = data.data.total || 0
    }
  } catch (error) {
    ElMessage.error('获取图片审核列表失败')
    console.error('Error fetching image audits:', error)
  } finally {
    loading.value = false
  }
}

const fetchPendingCount = async () => {
  try {
    const response = await fetch('/api/risk-control/image-audits/pending-count')
    if (!response.ok) throw new Error('获取待审核数量失败')
    const data = await response.json()
    if (data.code === 200 && data.data !== undefined) {
      pendingCount.value = data.data
    }
  } catch (error) {
    console.error('Error fetching pending count:', error)
  }
}

const handleSearch = () => {
  pagination.page = 0
  fetchImageAudits()
}

const handleReset = () => {
  searchForm.type = ''
  searchForm.result = ''
  searchForm.status = ''
  pagination.page = 0
  fetchImageAudits()
}

const handlePreview = (row: ImageAudit) => {
  currentImage.value = row.imageUrl
  previewVisible.value = true
}

const handleAudit = (row: ImageAudit) => {
  currentAuditId.value = row.id
  auditReason.value = ''
  auditDialogVisible.value = true
}

const handleApprove = async () => {
  if (!currentAuditId.value) return
  
  try {
    const response = await fetch(`/api/risk-control/image-audits/${currentAuditId.value}/approve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason: auditReason.value })
    })
    
    if (!response.ok) throw new Error('审核失败')
    
    ElMessage.success('审核通过')
    auditDialogVisible.value = false
    fetchImageAudits()
    fetchPendingCount()
  } catch (error) {
    ElMessage.error('审核通过失败')
    console.error('Error approving:', error)
  }
}

const handleReject = async () => {
  if (!currentAuditId.value) return
  
  if (!auditReason.value.trim()) {
    ElMessage.warning('请输入拒绝原因')
    return
  }
  
  try {
    const response = await fetch(`/api/risk-control/image-audits/${currentAuditId.value}/reject`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason: auditReason.value })
    })
    
    if (!response.ok) throw new Error('审核失败')
    
    ElMessage.success('已拒绝')
    auditDialogVisible.value = false
    fetchImageAudits()
    fetchPendingCount()
  } catch (error) {
    ElMessage.error('审核拒绝失败')
    console.error('Error rejecting:', error)
  }
}

const handleAddToBlacklist = async (row: ImageAudit) => {
  ElMessageBox.confirm('确定要将该图片加入黑名单吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      const response = await fetch(`/api/risk-control/image-audits/${row.id}/blacklist`, {
        method: 'POST'
      })
      
      if (!response.ok) throw new Error('加入黑名单失败')
      
      ElMessage.success('已加入黑名单')
      fetchImageAudits()
    } catch (error) {
      ElMessage.error('加入黑名单失败')
      console.error('Error adding to blacklist:', error)
    }
  })
}

const handlePageChange = (page: number) => {
  pagination.page = page - 1
  fetchImageAudits()
}

const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.page = 0
  fetchImageAudits()
}

const getTypeLabel = (type: string) => {
  const option = typeOptions.find(opt => opt.value === type)
  return option?.label || type
}

const getResultType = (result: string) => {
  const typeMap: Record<string, string> = {
    'passed': 'success',
    'rejected': 'danger',
    'pending': 'warning'
  }
  return typeMap[result] || 'info'
}

const getResultLabel = (result: string) => {
  const option = resultOptions.find(opt => opt.value === result)
  return option?.label || result
}

const getStatusLabel = (status: string) => {
  const option = statusOptions.find(opt => opt.value === status)
  return option?.label || status
}

const getConfidenceColor = (confidence: number) => {
  if (confidence >= 90) return '#67C23A'
  if (confidence >= 70) return '#E6A23C'
  return '#F56C6C'
}

onMounted(() => {
  fetchImageAudits()
  fetchPendingCount()
})
</script>

<template>
  <div class="image-audits-page">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <h2 class="page-title">图片审核管理</h2>
          <div class="pending-badge" v-if="pendingCount > 0">
            <el-tag type="danger" effect="dark">
              待审核：{{ pendingCount }}
            </el-tag>
          </div>
        </div>
      </template>

      <div class="search-form">
        <el-form :inline="true" :model="searchForm">
          <el-form-item label="图片类型">
            <el-select v-model="searchForm.type" placeholder="请选择类型" clearable style="width: 150px">
              <el-option
                v-for="option in typeOptions"
                :key="option.value"
                :label="option.label"
                :value="option.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="审核结果">
            <el-select v-model="searchForm.result" placeholder="请选择结果" clearable style="width: 120px">
              <el-option
                v-for="option in resultOptions"
                :key="option.value"
                :label="option.label"
                :value="option.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="审核方式">
            <el-select v-model="searchForm.status" placeholder="请选择方式" clearable style="width: 120px">
              <el-option
                v-for="option in statusOptions"
                :key="option.value"
                :label="option.label"
                :value="option.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">
              <i class="fa fa-search"></i> 搜索
            </el-button>
            <el-button @click="handleReset">
              <i class="fa fa-redo"></i> 重置
            </el-button>
          </el-form-item>
        </el-form>
      </div>

      <div class="table-container" v-loading="loading">
        <el-table :data="tableData" style="width: 100%">
          <el-table-column prop="id" label="ID" width="80" />
          <el-table-column label="图片" width="100">
            <template #default="{ row }">
              <el-image
                :src="row.imageUrl"
                :preview-src-list="[row.imageUrl]"
                fit="cover"
                style="width: 60px; height: 60px; cursor: pointer"
                @click="handlePreview(row)"
              >
                <template #placeholder>
                  <div style="width: 60px; height: 60px; background: #f5f7fa; display: flex; align-items: center; justify-content: center;">
                    <i class="fa fa-image" style="color: #909399"></i>
                  </div>
                </template>
              </el-image>
            </template>
          </el-table-column>
          <el-table-column prop="type" label="类型" width="100">
            <template #default="{ row }">
              <span>{{ getTypeLabel(row.type) }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="result" label="结果" width="100">
            <template #default="{ row }">
              <el-tag :type="getResultType(row.result)" size="small">
                {{ getResultLabel(row.result) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="confidence" label="置信度" width="100">
            <template #default="{ row }">
              <span :style="{ color: getConfidenceColor(row.confidence) }">
                {{ row.confidence }}%
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="审核方式" width="100">
            <template #default="{ row }">
              <el-tag :type="row.status === 'auto' ? 'info' : 'primary'" size="small">
                {{ getStatusLabel(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="reason" label="原因" min-width="150" show-overflow-tooltip />
          <el-table-column prop="createdAt" label="时间" width="160" />
          <el-table-column label="操作" width="220" fixed="right">
            <template #default="{ row }">
              <el-button 
                type="primary" 
                link 
                size="small" 
                @click="handlePreview(row)"
              >
                <i class="fa fa-eye"></i> 预览
              </el-button>
              <el-button 
                v-if="row.result === 'pending'"
                type="success" 
                link 
                size="small" 
                @click="handleAudit(row)"
              >
                <i class="fa fa-check"></i> 审核
              </el-button>
              <el-button 
                type="danger" 
                link 
                size="small" 
                @click="handleAddToBlacklist(row)"
              >
                <i class="fa fa-ban"></i> 黑名单
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <div class="pagination-container">
          <el-pagination
            v-model:current-page="pagination.page"
            v-model:page-size="pagination.pageSize"
            :page-sizes="[10, 20, 50, 100]"
            :total="pagination.total"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handlePageChange"
          />
        </div>
      </div>
    </el-card>

    <el-dialog v-model="previewVisible" title="图片预览" width="800px">
      <div style="text-align: center">
        <el-image 
          :src="currentImage" 
          fit="contain" 
          style="max-width: 100%; max-height: 600px"
        />
      </div>
    </el-dialog>

    <el-dialog 
      v-model="auditDialogVisible" 
      title="人工审核" 
      width="500px"
    >
      <el-form label-width="100px">
        <el-form-item label="审核意见">
          <el-input
            v-model="auditReason"
            type="textarea"
            :rows="4"
            placeholder="请输入审核意见（选填）"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="auditDialogVisible = false">取消</el-button>
        <el-button type="success" @click="handleApprove">
          <i class="fa fa-check"></i> 通过
        </el-button>
        <el-button type="danger" @click="handleReject">
          <i class="fa fa-times"></i> 拒绝
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.image-audits-page {
  min-height: 100%;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-title {
  font-size: 20px;
  font-weight: bold;
  color: #333333;
  margin: 0;
}

.pending-badge {
  margin-left: auto;
}

.search-form {
  margin-bottom: 20px;
}

.table-container {
  margin-top: 20px;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}
</style>
