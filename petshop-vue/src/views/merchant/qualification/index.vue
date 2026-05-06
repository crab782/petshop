<template>
  <div class="qualification-list-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>资质管理</span>
          <div>
            <el-button type="primary" @click="$router.push('/merchant/qualification/upload')">
              <el-icon><Plus /></el-icon>
              上传资质
            </el-button>
          </div>
        </div>
      </template>

      <!-- 筛选条件 -->
      <el-form :inline="true" :model="queryParams" class="filter-form">
        <el-form-item label="资质状态">
          <el-select v-model="queryParams.status" placeholder="请选择" clearable @change="handleQuery">
            <el-option label="全部" value="" />
            <el-option label="待提交" value="pending" />
            <el-option label="已提交" value="submitted" />
            <el-option label="审核中" value="reviewing" />
            <el-option label="已通过" value="approved" />
            <el-option label="已拒绝" value="rejected" />
            <el-option label="已过期" value="expired" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleQuery">
            <el-icon><Search /></el-icon>
            查询
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>

      <!-- 资质列表 -->
      <el-table :data="qualificationList" v-loading="loading" style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="qualificationType" label="资质类型" width="120">
          <template #default="{ row }">
            {{ getQualificationTypeName(row.qualificationType) }}
          </template>
        </el-table-column>
        <el-table-column prop="qualificationName" label="资质名称" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ row.statusDescription }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="expiryDate" label="有效期至" width="120" />
        <el-table-column prop="remainingDays" label="剩余天数" width="100">
          <template #default="{ row }">
            <span :class="{ 'text-danger': row.remainingDays < 30 && row.remainingDays >= 0 }">
              {{ row.remainingDays !== null ? row.remainingDays + '天' : '-' }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="createdTime" label="创建时间" width="180" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleView(row)">查看</el-button>
            <el-button v-if="row.status === 'pending'" type="primary" link @click="handleEdit(row)">
              编辑
            </el-button>
            <el-button v-if="row.status === 'submitted'" type="warning" link @click="handleReview(row)">
              审核
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <el-pagination
        v-model:current-page="pagination.currentPage"
        v-model:page-size="pagination.pageSize"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        :total="pagination.total"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        class="pagination"
      />
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Plus, Search, Refresh } from '@element-plus/icons-vue'
import { getQualificationList } from '@/api/merchant/merchant-qualification'

const router = useRouter()

const loading = ref(false)
const qualificationList = ref<any[]>([])
const queryParams = reactive({
  merchantId: 1,
  status: ''
})

const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

const loadQualificationList = async () => {
  loading.value = true
  try {
    const res = await getQualificationList(queryParams)
    if (res.data.code === 200) {
      qualificationList.value = res.data.data || []
      pagination.total = qualificationList.value.length
    }
  } catch (error) {
    ElMessage.error('获取资质列表失败')
  } finally {
    loading.value = false
  }
}

const handleQuery = () => {
  pagination.currentPage = 1
  loadQualificationList()
}

const handleReset = () => {
  queryParams.status = ''
  handleQuery()
}

const handleView = (row: any) => {
  router.push(`/merchant/qualification/detail/${row.id}`)
}

const handleEdit = (row: any) => {
  router.push(`/merchant/qualification/upload?id=${row.id}`)
}

const handleReview = (row: any) => {
  router.push(`/merchant/qualification/review?id=${row.id}`)
}

const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  loadQualificationList()
}

const handleCurrentChange = (page: number) => {
  pagination.currentPage = page
  loadQualificationList()
}

const getQualificationTypeName = (type: string) => {
  const typeMap: Record<string, string> = {
    business_license: '营业执照',
    food_license: '食品经营许可证',
    animal_quarantine: '动物检疫合格证',
    veterinary_license: '兽药经营许可证',
    pet_service: '宠物服务经营许可证'
  }
  return typeMap[type] || type
}

const getStatusType = (status: string) => {
  const typeMap: Record<string, string> = {
    pending: 'info',
    submitted: 'warning',
    reviewing: 'warning',
    approved: 'success',
    rejected: 'danger',
    expired: 'info'
  }
  return typeMap[status] || 'info'
}

onMounted(() => {
  loadQualificationList()
})
</script>

<style scoped>
.qualification-list-container {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.filter-form {
  margin-bottom: 20px;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.text-danger {
  color: #f56c6c;
}
</style>
