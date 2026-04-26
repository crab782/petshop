<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Plus, View, Edit, Delete, Refresh } from '@element-plus/icons-vue'
import type { Approval, ApprovalQuery, ApprovalListResponse } from '@/api/oa'
import { getApprovals, withdrawApproval } from '@/api/oa'

const router = useRouter()

// 加载状态
const loading = ref(false)

// 审批列表数据
const approvalList = ref<Approval[]>([])
const total = ref(0)

// 查询参数
const queryParams = reactive<ApprovalQuery>({
  page: 1,
  pageSize: 10,
  type: undefined,
  status: undefined,
  startDate: undefined,
  endDate: undefined,
  keyword: undefined
})

// 审批类型选项
const typeOptions = [
  { value: 'leave', label: '请假审批' },
  { value: 'expense', label: '费用报销' },
  { value: 'purchase', label: '采购申请' },
  { value: 'contract', label: '合同审批' },
  { value: 'other', label: '其他' }
]

// 状态选项
const statusOptions = [
  { value: 'pending', label: '待审批', type: 'warning' },
  { value: 'processing', label: '审批中', type: 'primary' },
  { value: 'approved', label: '已通过', type: 'success' },
  { value: 'rejected', label: '已拒绝', type: 'danger' },
  { value: 'withdrawn', label: '已撤回', type: 'info' }
]

// 获取审批列表
const getApprovalList = async () => {
  loading.value = true
  try {
    const res = await getApprovals(queryParams)
    approvalList.value = res.list
    total.value = res.total
  } catch (error) {
    console.error('获取审批列表失败:', error)
  } finally {
    loading.value = false
  }
}

// 重置查询
const resetQuery = () => {
  queryParams.page = 1
  queryParams.type = undefined
  queryParams.status = undefined
  queryParams.startDate = undefined
  queryParams.endDate = undefined
  queryParams.keyword = undefined
  getApprovalList()
}

// 分页变化
const handlePageChange = (page: number) => {
  queryParams.page = page
  getApprovalList()
}

// 每页条数变化
const handlePageSizeChange = (pageSize: number) => {
  queryParams.page = 1
  queryParams.pageSize = pageSize
  getApprovalList()
}

// 查看详情
const viewDetail = (row: Approval) => {
  router.push(`/merchant/oa/approvals/detail?id=${row.id}`)
}

// 审批操作
const handleApprove = (row: Approval) => {
  if (row.status !== 'pending' && row.status !== 'processing') {
    ElMessage.warning('当前状态无法审批')
    return
  }
  router.push(`/merchant/oa/approvals/detail?id=${row.id}`)
}

// 撤回审批
const handleWithdraw = async (row: Approval) => {
  if (row.status !== 'pending' && row.status !== 'processing') {
    ElMessage.warning('当前状态无法撤回')
    return
  }
  
  try {
    await ElMessageBox.confirm('确定要撤回该审批吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await withdrawApproval(row.id)
    ElMessage.success('撤回成功')
    getApprovalList()
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('撤回审批失败:', error)
    }
  }
}

// 格式化日期
const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN')
}

onMounted(() => {
  getApprovalList()
})
</script>

<template>
  <div class="oa-approvals">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <h2>流程审批</h2>
          <el-button type="primary" :icon="Plus" @click="$router.push('/merchant/oa/approvals/create')">
            创建审批
          </el-button>
        </div>
      </template>

      <!-- 筛选条件 -->
      <el-form :model="queryParams" inline>
        <el-form-item label="审批类型">
          <el-select v-model="queryParams.type" placeholder="请选择" clearable style="width: 150px">
            <el-option
              v-for="option in typeOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="queryParams.status" placeholder="请选择" clearable style="width: 120px">
            <el-option
              v-for="option in statusOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="日期范围">
          <el-date-picker
            v-model="queryParams.startDate"
            type="date"
            placeholder="开始日期"
            style="width: 150px"
            value-format="YYYY-MM-DD"
          />
          <span style="margin: 0 10px">-</span>
          <el-date-picker
            v-model="queryParams.endDate"
            type="date"
            placeholder="结束日期"
            style="width: 150px"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item>
          <el-input
            v-model="queryParams.keyword"
            placeholder="搜索审批名称"
            style="width: 200px"
            clearable
            @keyup.enter="getApprovalList"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="getApprovalList">
            查询
          </el-button>
          <el-button :icon="Refresh" @click="resetQuery">
            重置
          </el-button>
        </el-form-item>
      </el-form>

      <!-- 审批列表表格 -->
      <el-table :data="approvalList" v-loading="loading" border stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="审批名称" min-width="150" />
        <el-table-column prop="type" label="类型" width="120">
          <template #default="{ row }">
            <span>{{ typeOptions.find(opt => opt.value === row.type)?.label || row.type }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="statusOptions.find(opt => opt.value === row.status)?.type">
              {{ statusOptions.find(opt => opt.value === row.status)?.label || row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="applicantName" label="申请人" width="120" />
        <el-table-column prop="createdAt" label="创建时间" width="160">
          <template #default="{ row }">
            {{ formatDate(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" :icon="View" @click="viewDetail(row)">
              详情
            </el-button>
            <el-button link type="primary" :icon="Edit" @click="handleApprove(row)" v-if="row.status === 'pending' || row.status === 'processing'">
              审批
            </el-button>
            <el-button 
              link 
              type="warning" 
              @click="handleWithdraw(row)"
              v-if="(row.status === 'pending' || row.status === 'processing') && row.applicantId === 1"
            >
              撤回
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <el-pagination
        v-model:current-page="queryParams.page"
        v-model:page-size="queryParams.pageSize"
        :page-sizes="[10, 20, 50, 100]"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handlePageSizeChange"
        @current-change="handlePageChange"
        style="margin-top: 20px; justify-content: flex-end"
      />
    </el-card>
  </div>
</template>

<style scoped>
.oa-approvals {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header h2 {
  margin: 0;
  font-size: 20px;
  color: #303133;
}
</style>
