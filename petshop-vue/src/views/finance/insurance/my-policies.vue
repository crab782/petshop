<template>
  <div class="my-policies">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>我的保单</span>
          <el-button type="primary" @click="handleSearch">刷新</el-button>
        </div>
      </template>

      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="保单状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
            <el-option label="待生效" value="pending" />
            <el-option label="生效中" value="active" />
            <el-option label="已过期" value="expired" />
            <el-option label="已取消" value="cancelled" />
            <el-option label="已理赔" value="claimed" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="policies" v-loading="loading" stripe>
        <el-table-column prop="policyNumber" label="保单号" width="180" />
        <el-table-column prop="productName" label="产品名称" min-width="150" />
        <el-table-column prop="petName" label="宠物名称" width="120" />
        <el-table-column prop="coverageAmount" label="保额" width="120">
          <template #default="{ row }">
            ¥{{ row.coverageAmount.toLocaleString() }}
          </template>
        </el-table-column>
        <el-table-column prop="premium" label="保费" width="120">
          <template #default="{ row }">
            ¥{{ row.premium.toLocaleString() }}
          </template>
        </el-table-column>
        <el-table-column prop="startDate" label="生效日期" width="120" />
        <el-table-column prop="endDate" label="到期日期" width="120" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag v-if="row.status === 'pending'" type="warning">待生效</el-tag>
            <el-tag v-else-if="row.status === 'active'" type="success">生效中</el-tag>
            <el-tag v-else-if="row.status === 'expired'" type="info">已过期</el-tag>
            <el-tag v-else-if="row.status === 'cancelled'" type="danger">已取消</el-tag>
            <el-tag v-else-if="row.status === 'claimed'" type="primary">已理赔</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleViewDetail(row)">详情</el-button>
            <el-button
              v-if="row.status === 'active' || row.status === 'pending'"
              type="warning"
              link
              @click="handleCancel(row)"
            >
              取消
            </el-button>
            <el-button
              v-if="row.status === 'active'"
              type="success"
              link
              @click="handleClaim(row)"
            >
              理赔
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.size"
        :page-sizes="[10, 20, 50, 100]"
        :total="pagination.total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSearch"
        @current-change="handleSearch"
        class="pagination"
      />
    </el-card>

    <el-dialog v-model="detailDialogVisible" title="保单详情" width="700px">
      <el-descriptions :column="2" border v-if="currentPolicy">
        <el-descriptions-item label="保单号">{{ currentPolicy.policyNumber }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag v-if="currentPolicy.status === 'pending'" type="warning">待生效</el-tag>
          <el-tag v-else-if="currentPolicy.status === 'active'" type="success">生效中</el-tag>
          <el-tag v-else-if="currentPolicy.status === 'expired'" type="info">已过期</el-tag>
          <el-tag v-else-if="currentPolicy.status === 'cancelled'" type="danger">已取消</el-tag>
          <el-tag v-else-if="currentPolicy.status === 'claimed'" type="primary">已理赔</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="产品名称">{{ currentPolicy.productName }}</el-descriptions-item>
        <el-descriptions-item label="保险类型">{{ currentPolicy.productType }}</el-descriptions-item>
        <el-descriptions-item label="宠物名称">{{ currentPolicy.petName }}</el-descriptions-item>
        <el-descriptions-item label="保险公司">{{ currentPolicy.insuranceCompany }}</el-descriptions-item>
        <el-descriptions-item label="保额">¥{{ currentPolicy.coverageAmount.toLocaleString() }}</el-descriptions-item>
        <el-descriptions-item label="保费">¥{{ currentPolicy.premium.toLocaleString() }}</el-descriptions-item>
        <el-descriptions-item label="生效日期">{{ currentPolicy.startDate }}</el-descriptions-item>
        <el-descriptions-item label="到期日期">{{ currentPolicy.endDate }}</el-descriptions-item>
        <el-descriptions-item label="保障期限">{{ currentPolicy.coveragePeriod }}天</el-descriptions-item>
        <el-descriptions-item label="等待期">{{ currentPolicy.waitingPeriod }}天</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ currentPolicy.createdAt }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getMyPolicies, cancelPolicy, type InsurancePolicy } from '@/api/insurance'

const router = useRouter()

const loading = ref(false)
const policies = ref<InsurancePolicy[]>([])
const detailDialogVisible = ref(false)
const currentPolicy = ref<InsurancePolicy | null>(null)

const searchForm = reactive({
  status: ''
})

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const userId = ref(1)

const fetchPolicies = async () => {
  loading.value = true
  try {
    const params = {
      userId: userId.value,
      status: searchForm.status || undefined,
      page: pagination.page - 1,
      size: pagination.size
    }
    const data = await getMyPolicies(params)
    policies.value = data.content || []
    pagination.total = data.totalElements || 0
  } catch (error) {
    ElMessage.error('获取保单列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchPolicies()
}

const handleReset = () => {
  searchForm.status = ''
  handleSearch()
}

const handleViewDetail = (policy: InsurancePolicy) => {
  currentPolicy.value = policy
  detailDialogVisible.value = true
}

const handleCancel = async (policy: InsurancePolicy) => {
  try {
    await ElMessageBox.confirm('确定要取消该保单吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await cancelPolicy(policy.id, '用户主动取消')
    ElMessage.success('保单已取消')
    fetchPolicies()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('取消保单失败')
    }
  }
}

const handleClaim = (policy: InsurancePolicy) => {
  router.push({
    path: '/finance/insurance/claim-apply',
    query: { policyId: policy.id }
  })
}

onMounted(() => {
  fetchPolicies()
})
</script>

<style scoped>
.my-policies {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.search-form {
  margin-bottom: 20px;
}

.pagination {
  margin-top: 20px;
  text-align: right;
}
</style>
