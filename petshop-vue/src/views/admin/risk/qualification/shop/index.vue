<template>
  <div class="shop-qualification-audit">
    <el-card class="filter-card">
      <el-form :model="filterForm" :inline="true">
        <el-form-item label="店铺名称">
          <el-input 
            v-model="filterForm.shopName" 
            placeholder="搜索店铺名称" 
            style="width: 200px" 
            clearable 
          />
        </el-form-item>
        <el-form-item label="资质类型">
          <el-select v-model="filterForm.qualificationType" placeholder="全部" clearable style="width: 150px">
            <el-option label="营业执照" value="business_license" />
            <el-option label="食品经营许可证" value="food_license" />
            <el-option label="动物防疫合格证" value="animal_epidemic" />
            <el-option label="宠物诊疗许可证" value="pet_clinic" />
            <el-option label="其他资质" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="filterForm.status" placeholder="全部" clearable style="width: 150px">
            <el-option label="待审核" value="pending" />
            <el-option label="已通过" value="approved" />
            <el-option label="已拒绝" value="rejected" />
            <el-option label="已过期" value="expired" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="table-card">
      <div class="statistics-bar">
        <el-row :gutter="20">
          <el-col :span="6">
            <el-statistic title="待审核" :value="statistics.pending">
              <template #suffix>个</template>
            </el-statistic>
          </el-col>
          <el-col :span="6">
            <el-statistic title="已通过" :value="statistics.approved">
              <template #suffix>个</template>
            </el-statistic>
          </el-col>
          <el-col :span="6">
            <el-statistic title="已拒绝" :value="statistics.rejected">
              <template #suffix>个</template>
            </el-statistic>
          </el-col>
          <el-col :span="6">
            <el-statistic title="今日审核" :value="statistics.todayAudit">
              <template #suffix>个</template>
            </el-statistic>
          </el-col>
        </el-row>
      </div>

      <el-table
        v-loading="loading"
        :data="tableData"
        style="width: 100%"
      >
        <el-table-column label="店铺信息" min-width="200">
          <template #default="{ row }">
            <div class="shop-info">
              <el-avatar :src="row.shopLogo" shape="square" size="large" />
              <div class="shop-detail">
                <div class="shop-name">{{ row.shopName }}</div>
                <div class="shop-address">{{ row.shopAddress }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="资质类型" width="150">
          <template #default="{ row }">
            <div class="qualification-type">
              <el-icon :size="18" :style="{ marginRight: '8px' }">
                <Document />
              </el-icon>
              <span>{{ getQualificationTypeLabel(row.qualificationType) }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="资质图片" width="150">
          <template #default="{ row }">
            <div class="qualification-images">
              <el-image
                v-for="(img, index) in row.qualificationImages?.slice(0, 2)"
                :key="index"
                :src="img"
                :preview-src-list="row.qualificationImages"
                :initial-index="index"
                fit="cover"
                style="width: 60px; height: 60px; margin-right: 4px; border-radius: 4px; cursor: pointer"
              />
              <el-tag v-if="row.qualificationImages && row.qualificationImages.length > 2" size="small">
                +{{ row.qualificationImages.length - 2 }}
              </el-tag>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="资质信息" min-width="200">
          <template #default="{ row }">
            <div class="qualification-info">
              <div class="info-row">
                <span class="label">统一社会信用代码：</span>
                <span class="value">{{ row.creditCode || '-' }}</span>
              </div>
              <div class="info-row">
                <span class="label">有效期：</span>
                <span class="value" :class="{ 'expiring-warning': row.daysToExpiry && row.daysToExpiry <= 30 }">
                  {{ row.validDate }}
                </span>
              </div>
              <div class="info-row" v-if="row.daysToExpiry">
                <span class="label">剩余天数：</span>
                <el-tag :type="getExpiryTag(row.daysToExpiry)" size="small">
                  {{ row.daysToExpiry }}天
                </el-tag>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="核验结果" width="180">
          <template #default="{ row }">
            <div class="verification-result">
              <div v-if="row.verification?.verified" class="verified">
                <el-tag type="success">
                  <el-icon><CircleCheck /></el-icon>
                  工商核验通过
                </el-tag>
              </div>
              <div v-else-if="row.verification?.failed" class="failed">
                <el-tag type="danger">
                  <el-icon><CircleClose /></el-icon>
                  核验失败
                </el-tag>
                <div class="fail-reason">{{ row.verification.failReason }}</div>
              </div>
              <div v-else class="pending">
                <el-tag type="info">未核验</el-tag>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTag(row.status)">
              {{ getStatusLabel(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="上传时间" width="160">
          <template #default="{ row }">
            {{ formatTime(row.uploadTime) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleViewDetail(row)">详情</el-button>
            <el-button 
              v-if="row.status === 'pending'" 
              link 
              type="success" 
              @click="handleApprove(row)"
            >
              通过
            </el-button>
            <el-button 
              v-if="row.status === 'pending'" 
              link 
              type="danger" 
              @click="handleReject(row)"
            >
              拒绝
            </el-button>
            <el-button link type="warning" @click="handleVerify(row)">核验</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.size"
          :total="pagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="fetchData"
          @current-change="fetchData"
        />
      </div>
    </el-card>

    <!-- 详情弹窗 -->
    <el-dialog
      v-model="detailVisible"
      :title="detailTitle"
      width="1000px"
      destroy-on-close
    >
      <div v-loading="detailLoading" class="detail-content">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-descriptions :column="1" border>
              <el-descriptions-item label="店铺名称">{{ currentDetail.shopName }}</el-descriptions-item>
              <el-descriptions-item label="资质类型">
                {{ getQualificationTypeLabel(currentDetail.qualificationType) }}
              </el-descriptions-item>
              <el-descriptions-item label="统一社会信用代码">
                {{ currentDetail.creditCode || '-' }}
              </el-descriptions-item>
              <el-descriptions-item label="法定代表人">{{ currentDetail.legalPerson || '-' }}</el-descriptions-item>
              <el-descriptions-item label="注册资本">{{ currentDetail.registeredCapital || '-' }}</el-descriptions-item>
              <el-descriptions-item label="成立日期">{{ currentDetail.establishDate || '-' }}</el-descriptions-item>
              <el-descriptions-item label="营业期限">{{ currentDetail.businessTerm || '-' }}</el-descriptions-item>
              <el-descriptions-item label="注册地址">{{ currentDetail.registerAddress || '-' }}</el-descriptions-item>
              <el-descriptions-item label="经营范围" :span="2">
                <div class="business-scope">{{ currentDetail.businessScope || '-' }}</div>
              </el-descriptions-item>
            </el-descriptions>
          </el-col>
          <el-col :span="12">
            <div class="image-gallery">
              <h4>资质图片</h4>
              <el-image
                v-for="(img, index) in currentDetail.qualificationImages"
                :key="index"
                :src="img"
                :preview-src-list="currentDetail.qualificationImages"
                :initial-index="index"
                fit="contain"
                style="width: 100%; margin-bottom: 12px; border-radius: 8px; cursor: pointer"
              />
            </div>
          </el-col>
        </el-row>

        <el-divider>工商核验信息</el-divider>
        <el-alert
          v-if="currentDetail.verification?.verified"
          title="工商核验通过"
          type="success"
          :closable="false"
          show-icon
        >
          <template #default>
            <div class="verification-detail">
              <p>核验时间：{{ formatTime(currentDetail.verification.verifiedTime) }}</p>
              <p>企业名称：{{ currentDetail.verification.companyName }}</p>
              <p>统一社会信用代码：{{ currentDetail.verification.creditCode }}</p>
              <p>登记状态：{{ currentDetail.verification.registrationStatus }}</p>
            </div>
          </template>
        </el-alert>

        <el-alert
          v-else-if="currentDetail.verification?.failed"
          title="工商核验失败"
          type="error"
          :closable="false"
          show-icon
        >
          <template #default>
            <div class="verification-detail">
              <p>失败原因：{{ currentDetail.verification.failReason }}</p>
              <p>建议：请核实资质信息是否准确，或联系店铺经营者重新提交</p>
            </div>
          </template>
        </el-alert>

        <el-alert
          v-else
          title="尚未进行工商核验"
          type="info"
          :closable="false"
          show-icon
        >
          <template #default>
            <p>点击"工商核验"按钮，系统将自动对接工商系统核验资质真伪</p>
          </template>
        </el-alert>

        <el-divider>审核操作</el-divider>
        <el-form :model="auditForm" label-width="100px">
          <el-form-item label="审核结果" required>
            <el-radio-group v-model="auditForm.result">
              <el-radio value="approved">通过</el-radio>
              <el-radio value="rejected">拒绝</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item 
            v-if="auditForm.result === 'rejected'" 
            label="拒绝原因" 
            required
          >
            <el-select v-model="auditForm.reason" placeholder="请选择原因" style="width: 100%">
              <el-option label="资质图片不清晰" value="unclear_image" />
              <el-option label="资质已过期" value="expired" />
              <el-option label="信息与工商不符" value="info_mismatch" />
              <el-option label="资质造假" value="fake" />
              <el-option label="其他" value="other" />
            </el-select>
          </el-form-item>
          <el-form-item label="备注说明">
            <el-input
              v-model="auditForm.remark"
              type="textarea"
              :rows="3"
              placeholder="填写审核备注（选填）"
            />
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <el-button @click="detailVisible = false">取消</el-button>
        <el-button type="primary" @click="submitAudit">提交审核</el-button>
      </template>
    </el-dialog>

    <!-- 核验弹窗 -->
    <el-dialog
      v-model="verifyVisible"
      title="工商核验"
      width="600px"
      :close-on-click-modal="false"
    >
      <div v-loading="verifying" element-loading-text="正在对接工商系统核验，请稍候...">
        <el-result
          v-if="verifyResult"
          :icon="verifyResult.verified ? 'success' : 'error'"
          :title="verifyResult.verified ? '核验通过' : '核验失败'"
        >
          <template #sub-title>
            <div class="verify-result-detail">
              <p>企业名称：{{ verifyResult.companyName }}</p>
              <p>统一社会信用代码：{{ verifyResult.creditCode }}</p>
              <p>登记状态：{{ verifyResult.registrationStatus }}</p>
              <p v-if="verifyResult.failReason">失败原因：{{ verifyResult.failReason }}</p>
            </div>
          </template>
        </el-result>
      </div>
      <template #footer>
        <el-button @click="verifyVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Document, CircleCheck, CircleClose } from '@element-plus/icons-vue'
import { qualificationControlApi } from '@/api/risk/qualification-control'

interface QualificationItem {
  id: number
  shopId: number
  shopName: string
  shopLogo: string
  shopAddress: string
  qualificationType: string
  qualificationImages: string[]
  creditCode?: string
  validDate: string
  daysToExpiry?: number
  status: string
  uploadTime: string
  verification?: {
    verified: boolean
    failed: boolean
    failReason?: string
    verifiedTime?: string
    companyName?: string
    creditCode?: string
    registrationStatus?: string
  }
}

interface Statistics {
  pending: number
  approved: number
  rejected: number
  todayAudit: number
}

const loading = ref(false)
const detailVisible = ref(false)
const detailLoading = ref(false)
const detailTitle = ref('资质详情')
const verifyVisible = ref(false)
const verifying = ref(false)
const verifyResult = ref<any>(null)

const filterForm = reactive({
  shopName: '',
  qualificationType: '',
  status: ''
})

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const statistics = ref<Statistics>({
  pending: 0,
  approved: 0,
  rejected: 0,
  todayAudit: 0
})

const tableData = ref<QualificationItem[]>([])

const currentDetail = ref<QualificationItem & {
  legalPerson?: string
  registeredCapital?: string
  establishDate?: string
  businessTerm?: string
  registerAddress?: string
  businessScope?: string
}>({
  id: 0,
  shopId: 0,
  shopName: '',
  shopLogo: '',
  shopAddress: '',
  qualificationType: '',
  qualificationImages: [],
  validDate: '',
  status: '',
  uploadTime: ''
})

const auditForm = reactive({
  result: 'approved' as 'approved' | 'rejected',
  reason: '',
  remark: ''
})

const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      size: pagination.size,
      ...filterForm
    }
    const res = await qualificationControlApi.getShopQualificationList(params)
    tableData.value = res.data || []
    pagination.total = res.total || 0
    
    const stats = await qualificationControlApi.getQualificationStatistics()
    statistics.value = stats
  } catch (error) {
    ElMessage.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  filterForm.shopName = ''
  filterForm.qualificationType = ''
  filterForm.status = ''
  pagination.page = 1
  fetchData()
}

const handleViewDetail = async (row: QualificationItem) => {
  detailLoading.value = true
  detailVisible.value = true
  detailTitle.value = '资质详情'
  
  try {
    const detail = await qualificationControlApi.getQualificationDetail(row.id)
    currentDetail.value = detail
    auditForm.result = 'approved'
    auditForm.reason = ''
    auditForm.remark = ''
  } catch (error) {
    ElMessage.error('获取详情失败')
  } finally {
    detailLoading.value = false
  }
}

const handleVerify = async (row: QualificationItem) => {
  verifyVisible.value = true
  verifying.value = true
  verifyResult.value = null
  
  try {
    const result = await qualificationControlApi.verifyQualification(row.id)
    verifyResult.value = result
  } catch (error) {
    ElMessage.error('核验失败')
  } finally {
    verifying.value = false
  }
}

const handleApprove = async (row: QualificationItem) => {
  try {
    await ElMessageBox.confirm('确认通过该资质审核？', '提示', {
      type: 'info'
    })
    await qualificationControlApi.auditQualification(row.id, { result: 'approved' })
    ElMessage.success('审核通过')
    fetchData()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '操作失败')
    }
  }
}

const handleReject = async (row: QualificationItem) => {
  try {
    const { value } = await ElMessageBox.prompt('请填写拒绝原因', '拒绝审核', {
      inputPlaceholder: '拒绝原因',
      inputPattern: /.+/,
      inputErrorMessage: '请填写原因',
      type: 'warning'
    })
    await qualificationControlApi.auditQualification(row.id, { 
      result: 'rejected', 
      reason: value 
    })
    ElMessage.success('已拒绝')
    fetchData()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '操作失败')
    }
  }
}

const submitAudit = async () => {
  try {
    await qualificationControlApi.auditQualification(currentDetail.value.id, {
      result: auditForm.result,
      reason: auditForm.result === 'rejected' ? auditForm.reason : '',
      remark: auditForm.remark
    })
    ElMessage.success('审核成功')
    detailVisible.value = false
    fetchData()
  } catch (error: any) {
    ElMessage.error(error.message || '操作失败')
  }
}

const getQualificationTypeLabel = (type: string) => {
  const map: Record<string, string> = {
    business_license: '营业执照',
    food_license: '食品经营许可证',
    animal_epidemic: '动物防疫合格证',
    pet_clinic: '宠物诊疗许可证',
    other: '其他资质'
  }
  return map[type] || type
}

const getStatusLabel = (status: string) => {
  const map: Record<string, string> = {
    pending: '待审核',
    approved: '已通过',
    rejected: '已拒绝',
    expired: '已过期'
  }
  return map[status] || status
}

const getStatusTag = (status: string) => {
  const map: Record<string, any> = {
    pending: 'warning',
    approved: 'success',
    rejected: 'danger',
    expired: 'info'
  }
  return map[status] || ''
}

const getExpiryTag = (days: number) => {
  if (days <= 0) return 'danger'
  if (days <= 7) return 'danger'
  if (days <= 15) return 'warning'
  if (days <= 30) return ''
  return 'success'
}

const formatTime = (time: string) => {
  return new Date(time).toLocaleString('zh-CN')
}

onMounted(() => {
  fetchData()
})
</script>

<style lang="scss" scoped>
.shop-qualification-audit {
  padding: 20px;

  .filter-card {
    margin-bottom: 16px;
  }

  .table-card {
    .statistics-bar {
      margin-bottom: 16px;
      padding: 20px 0;
      border-bottom: 1px solid #ebeef5;
    }

    .shop-info {
      display: flex;
      align-items: center;
      gap: 12px;

      .shop-detail {
        .shop-name {
          font-weight: 600;
          color: #303133;
          margin-bottom: 4px;
        }

        .shop-address {
          font-size: 12px;
          color: #909399;
        }
      }
    }

    .qualification-type {
      display: flex;
      align-items: center;
      color: #606266;
    }

    .qualification-images {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
    }

    .qualification-info {
      .info-row {
        display: flex;
        align-items: center;
        margin-bottom: 8px;
        font-size: 13px;

        .label {
          color: #909399;
          width: 100px;
          flex-shrink: 0;
        }

        .value {
          color: #606266;
          
          &.expiring-warning {
            color: #f56c6c;
            font-weight: 600;
          }
        }
      }
    }

    .verification-result {
      .verified,
      .failed,
      .pending {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      .fail-reason {
        font-size: 12px;
        color: #909399;
        margin-top: 4px;
      }
    }

    .pagination {
      margin-top: 20px;
      display: flex;
      justify-content: flex-end;
    }
  }

  .detail-content {
    .business-scope {
      white-space: pre-wrap;
      line-height: 1.6;
    }

    .image-gallery {
      h4 {
        margin-bottom: 12px;
        color: #303133;
      }
    }

    .verification-detail {
      p {
        margin: 8px 0;
        font-size: 14px;
      }
    }
  }

  .verify-result-detail {
    p {
      margin: 8px 0;
      font-size: 14px;
    }
  }
}
</style>
