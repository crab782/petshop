<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Printer, Download, Refresh } from '@element-plus/icons-vue'
import { getMerchantMedicalRecords, deleteMerchantMedicalRecord } from '@/api/merchant-medical'
import { useAsync } from '@/composables'

const router = useRouter()

// 搜索表单
const searchForm = reactive({
  keyword: '',
  status: '',
  startDate: '',
  endDate: ''
})

// 分页参数
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

// 获取病历列表
const {
  data: recordsData,
  loading: tableLoading,
  execute: fetchRecords
} = useAsync<any>(async () => {
  const params: any = {
    page: pagination.page,
    pageSize: pagination.pageSize,
    keyword: searchForm.keyword || undefined,
    status: searchForm.status || undefined,
    startDate: searchForm.startDate || undefined,
    endDate: searchForm.endDate || undefined
  }
  const res = await getMerchantMedicalRecords(params)
  pagination.total = res.total || 0
  return res.data || []
})

// 状态映射
const statusMap: Record<string, { text: string; type: string }> = {
  initial: { text: '初诊', type: 'info' },
  treatment: { text: '治疗中', type: 'warning' },
  completed: { text: '已完成', type: 'success' },
  archived: { text: '已归档', type: 'info' }
}

// 查看详情
const handleView = (row: any) => {
  router.push(`/merchant/his/medical-record/detail/${row.id}`)
}

// 编辑病历
const handleEdit = (row: any) => {
  router.push(`/merchant/his/medical-record/edit/${row.id}`)
}

// 新建病历
const handleCreate = () => {
  router.push('/merchant/his/medical-record/edit')
}

// 删除病历
const handleDelete = (row: any) => {
  ElMessageBox.confirm('确定要删除该病历吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    await deleteMerchantMedicalRecord(row.id)
    ElMessage.success('删除成功')
    fetchRecords()
  }).catch(() => {})
}

// 打印病历
const handlePrint = (row: any) => {
  const printWindow = window.open('', '_blank')
  if (!printWindow) {
    ElMessage.error('无法打开打印窗口，请检查浏览器设置')
    return
  }
  
  const printContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>病历打印 - ${row.petName}</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 20px; }
        h1 { text-align: center; color: #333; }
        .info { margin: 20px 0; }
        .info-item { margin: 10px 0; }
        .label { font-weight: bold; color: #666; }
        .section { margin-top: 30px; border-top: 2px solid #333; padding-top: 15px; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
        th { background-color: #f5f5f5; }
        @media print {
          .no-print { display: none; }
        }
      </style>
    </head>
    <body>
      <h1>宠物病历</h1>
      <div class="info">
        <div class="info-item"><span class="label">病历编号：</span>${row.id}</div>
        <div class="info-item"><span class="label">宠物名称：</span>${row.petName}</div>
        <div class="info-item"><span class="label">宠物类型：</span>${row.petType}</div>
        <div class="info-item"><span class="label">主人姓名：</span>${row.ownerName}</div>
        <div class="info-item"><span class="label">创建时间：</span>${row.createTime}</div>
        <div class="info-item"><span class="label">状态：</span>${statusMap[row.status]?.text || row.status}</div>
      </div>
      <div class="section">
        <h2>诊断信息</h2>
        <p><span class="label">诊断结果：</span>${row.diagnosis || '暂无'}</p>
      </div>
      <div class="section">
        <h2>治疗方案</h2>
        <p>${row.treatmentPlan || '暂无'}</p>
      </div>
      <div class="no-print" style="margin-top: 30px; text-align: center;">
        <button onclick="window.print()" style="padding: 10px 30px; font-size: 16px; cursor: pointer;">打印</button>
        <button onclick="window.close()" style="padding: 10px 30px; font-size: 16px; cursor: pointer; margin-left: 10px;">关闭</button>
      </div>
    </body>
    </html>
  `
  
  printWindow.document.write(printContent)
  printWindow.document.close()
}

// 导出病历
const handleExport = () => {
  ElMessage.info('导出功能开发中...')
}

// 搜索
const handleSearch = () => {
  pagination.page = 1
  fetchRecords()
}

// 重置搜索
const handleReset = () => {
  searchForm.keyword = ''
  searchForm.status = ''
  searchForm.startDate = ''
  searchForm.endDate = ''
  pagination.page = 1
  fetchRecords()
}

// 分页变化
const handlePageChange = (page: number) => {
  pagination.page = page
  fetchRecords()
}

const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.page = 1
  fetchRecords()
}

onMounted(() => {
  fetchRecords()
})
</script>

<template>
  <div class="medical-record-list">
    <div class="page-header">
      <h2 class="page-title">病历管理</h2>
      <div class="header-actions">
        <el-button type="primary" @click="handleCreate">新建病历</el-button>
        <el-button @click="handleExport">
          <el-icon><Download /></el-icon>
          导出
        </el-button>
      </div>
    </div>
    
    <!-- 搜索表单 -->
    <el-card class="search-form">
      <el-form :model="searchForm" inline>
        <el-form-item label="关键字">
          <el-input 
            v-model="searchForm.keyword" 
            placeholder="宠物名称/主人姓名"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择" clearable style="width: 120px">
            <el-option label="初诊" value="initial" />
            <el-option label="治疗中" value="treatment" />
            <el-option label="已完成" value="completed" />
            <el-option label="已归档" value="archived" />
          </el-select>
        </el-form-item>
        <el-form-item label="创建时间">
          <el-date-picker
            v-model="searchForm.startDate"
            type="date"
            placeholder="开始日期"
            value-format="YYYY-MM-DD"
            style="width: 150px"
          />
        </el-form-item>
        <el-form-item label="至">
          <el-date-picker
            v-model="searchForm.endDate"
            type="date"
            placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 150px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>
    
    <!-- 数据表格 -->
    <el-card class="table-container">
      <el-table 
        v-loading="tableLoading" 
        :data="recordsData" 
        style="width: 100%"
        border
      >
        <el-table-column prop="id" label="病历编号" width="100" />
        <el-table-column prop="petName" label="宠物名称" width="120" />
        <el-table-column prop="petType" label="宠物类型" width="100" />
        <el-table-column prop="ownerName" label="主人姓名" width="120" />
        <el-table-column prop="chiefComplaint" label="主诉" min-width="200" show-overflow-tooltip />
        <el-table-column prop="initialDiagnosis" label="初步诊断" min-width="150" show-overflow-tooltip />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="statusMap[row.status]?.type">
              {{ statusMap[row.status]?.text }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="160" />
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click="handleView(row)">查看</el-button>
            <el-button size="small" type="primary" @click="handleEdit(row)">编辑</el-button>
            <el-button size="small" type="success" @click="handlePrint(row)">
              <el-icon><Printer /></el-icon>
              打印
            </el-button>
            <el-button size="small" type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <!-- 分页 -->
      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :total="pagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="handlePageChange"
          @size-change="handleSizeChange"
        />
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.medical-record-list {
  padding: 0;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.search-form {
  background: #f5f7fa;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 16px;
}

.table-container {
  border-radius: 8px;
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

:deep(.el-pagination) {
  padding: 10px 0;
}
</style>
