<template>
  <div class="kyc-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>KYC 实名认证</span>
        </div>
      </template>

      <el-row :gutter="20" class="kyc-type-cards">
        <el-col :span="8">
          <el-card shadow="hover" class="kyc-type-card" @click="goToKYC('legal')">
            <div class="kyc-icon">
              <el-icon :size="48"><User /></el-icon>
            </div>
            <h3>法人认证</h3>
            <p>完成企业法人实名认证，解锁全部经营权限</p>
            <el-tag :type="getKycStatusType('legal')">{{ getKycStatusText('legal') }}</el-tag>
          </el-card>
        </el-col>

        <el-col :span="8">
          <el-card shadow="hover" class="kyc-type-card" @click="goToKYC('operator')">
            <div class="kyc-icon">
              <el-icon :size="48"><Avatar /></el-icon>
            </div>
            <h3>运营管理员认证</h3>
            <p>店铺运营管理人员实名认证</p>
            <el-tag :type="getKycStatusType('operator')">{{ getKycStatusText('operator') }}</el-tag>
          </el-card>
        </el-col>

        <el-col :span="8">
          <el-card shadow="hover" class="kyc-type-card" @click="goToKYC('vet')">
            <div class="kyc-icon">
              <el-icon :size="48"><FirstAidKit /></el-icon>
            </div>
            <h3>兽医认证</h3>
            <p>执业兽医资格认证，提供专业医疗服务</p>
            <el-tag :type="getKycStatusType('vet')">{{ getKycStatusText('vet') }}</el-tag>
          </el-card>
        </el-col>
      </el-row>

      <el-divider />

      <div class="kyc-records">
        <h3>认证记录</h3>
        <el-table :data="kycRecords" v-loading="loading" style="width: 100%">
          <el-table-column prop="id" label="ID" width="80" />
          <el-table-column prop="kycType" label="认证类型" width="150">
            <template #default="{ row }">
              {{ getKycTypeName(row.kycType) }}
            </template>
          </el-table-column>
          <el-table-column prop="legalName" label="姓名" width="120" />
          <el-table-column prop="idCardNumber" label="身份证号" width="200" />
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)">{{ row.statusText }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="submissionTime" label="提交时间" width="180" />
          <el-table-column prop="reviewTime" label="审核时间" width="180" />
          <el-table-column label="操作" width="150" fixed="right">
            <template #default="{ row }">
              <el-button type="primary" link @click="viewDetail(row)">查看详情</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Avatar, FirstAidKit } from '@element-plus/icons-vue'
import { getKYCByMerchantId } from '@/api/merchant/merchant-kyc'

const router = useRouter()
const loading = ref(false)
const kycRecords = ref<any[]>([])

const merchantId = 1

const getKycTypeName = (type: string) => {
  const map: Record<string, string> = {
    legal: '法人认证',
    operator: '运营管理员认证',
    vet: '兽医认证'
  }
  return map[type] || type
}

const getKycStatusType = (type: string) => {
  const status = getKycStatusByType(type)
  if (status === 'approved') return 'success'
  if (status === 'rejected') return 'danger'
  return 'warning'
}

const getKycStatusByType = (type: string) => {
  const record = kycRecords.value.find(r => r.kycType === type)
  return record ? record.status : 'pending'
}

const getKycStatusText = (type: string) => {
  const status = getKycStatusByType(type)
  const map: Record<string, string> = {
    pending: '未认证',
    approved: '已认证',
    rejected: '已拒绝'
  }
  return map[status] || '未认证'
}

const getStatusType = (status: string) => {
  const map: Record<string, string> = {
    pending: 'warning',
    approved: 'success',
    rejected: 'danger'
  }
  return map[status] || 'info'
}

const goToKYC = (type: string) => {
  const routeMap: Record<string, string> = {
    legal: '/merchant/kyc/legal',
    operator: '/merchant/kyc/operator',
    vet: '/merchant/kyc/vet'
  }
  router.push(routeMap[type] || '/merchant/kyc')
}

const viewDetail = (row: any) => {
  ElMessage.info(`查看认证详情：${row.id}`)
}

const loadKycRecords = async () => {
  loading.value = true
  try {
    const res = await getKYCByMerchantId(merchantId)
    if (res.data.code === 200) {
      kycRecords.value = res.data.data || []
    }
  } catch (error) {
    ElMessage.error('加载认证记录失败')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadKycRecords()
})
</script>

<style scoped>
.kyc-container {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.kyc-type-cards {
  margin-bottom: 20px;
}

.kyc-type-card {
  text-align: center;
  cursor: pointer;
  transition: all 0.3s;
}

.kyc-type-card:hover {
  transform: translateY(-5px);
}

.kyc-icon {
  color: #409eff;
  margin-bottom: 16px;
}

.kyc-type-card h3 {
  margin: 10px 0;
}

.kyc-type-card p {
  color: #909399;
  font-size: 14px;
  margin-bottom: 16px;
}

.kyc-records {
  margin-top: 20px;
}

.kyc-records h3 {
  margin-bottom: 16px;
}
</style>
