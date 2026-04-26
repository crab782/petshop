<template>
  <div class="fake-detection">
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
        <el-form-item label="嫌疑类型">
          <el-select v-model="filterForm.suspectType" placeholder="全部" clearable style="width: 150px">
            <el-option label="OCR 识别失败" value="ocr_failed" />
            <el-option label="信息不一致" value="info_mismatch" />
            <el-option label="工商系统无记录" value="no_record" />
            <el-option label="图片疑似 PS" value="photoshopped" />
            <el-option label="已被举报" value="reported" />
          </el-select>
        </el-form-item>
        <el-form-item label="处理状态">
          <el-select v-model="filterForm.processStatus" placeholder="全部" clearable style="width: 120px">
            <el-option label="待处理" value="pending" />
            <el-option label="处理中" value="processing" />
            <el-option label="已处理" value="processed" />
            <el-option label="已排除" value="excluded" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="overview-card">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-alert
            title="待处理嫌疑"
            type="error"
            :closable="false"
            show-icon
          >
            <div class="overview-item">
              <el-statistic :value="overview.pending" />
              <span class="unit">个资质</span>
            </div>
          </el-alert>
        </el-col>
        <el-col :span="6">
          <el-alert
            title="处理中"
            type="warning"
            :closable="false"
            show-icon
          >
            <div class="overview-item">
              <el-statistic :value="overview.processing" />
              <span class="unit">个资质</span>
            </div>
          </el-alert>
        </el-col>
        <el-col :span="6">
          <el-alert
            title="确认虚假"
            type="error"
            :closable="false"
            show-icon
          >
            <div class="overview-item">
              <el-statistic :value="overview.confirmed" />
              <span class="unit">个资质</span>
            </div>
          </el-alert>
        </el-col>
        <el-col :span="6">
          <el-alert
            title="已排除嫌疑"
            type="success"
            :closable="false"
            show-icon
          >
            <div class="overview-item">
              <el-statistic :value="overview.excluded" />
              <span class="unit">个资质</span>
            </div>
          </el-alert>
        </el-col>
      </el-row>
    </el-card>

    <el-card class="table-card">
      <div class="toolbar">
        <div class="statistics">
          <el-tag type="danger">高风险：{{ overview.highRisk }}</el-tag>
          <el-tag type="warning" style="margin-left: 8px">中风险：{{ overview.mediumRisk }}</el-tag>
          <el-tag type="info" style="margin-left: 8px">低风险：{{ overview.lowRisk }}</el-tag>
        </div>
        <div class="actions">
          <el-button type="danger" @click="handleBatchPunish">
            <el-icon><Warning /></el-icon>
            批量处罚
          </el-button>
        </div>
      </div>

      <el-table
        v-loading="loading"
        :data="tableData"
        style="width: 100%"
      >
        <el-table-column label="店铺信息" min-width="200">
          <template #default="{ row }">
            <div class="shop-info">
              <el-avatar :src="row.shopLogo" shape="square" size="default" />
              <div class="shop-detail">
                <div class="shop-name">{{ row.shopName }}</div>
                <div class="risk-level">
                  <el-tag :type="getRiskTag(row.riskLevel)" size="small">
                    {{ getRiskLabel(row.riskLevel) }}
                  </el-tag>
                </div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="资质信息" min-width="180">
          <template #default="{ row }">
            <div class="qualification-info">
              <div class="type">{{ getQualificationTypeLabel(row.qualificationType) }}</div>
              <div class="code">信用代码：{{ row.creditCode || '-' }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="嫌疑原因" min-width="220">
          <template #default="{ row }">
            <div class="suspect-reasons">
              <el-tag
                v-for="(reason, index) in row.suspectReasons"
                :key="index"
                :type="getReasonTag(reason.type)"
                size="small"
                style="margin-right: 4px; margin-bottom: 4px"
              >
                {{ getReasonLabel(reason.type) }}
              </el-tag>
              <div class="detail-text" v-if="row.suspectDetail">{{ row.suspectDetail }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="证据材料" width="150">
          <template #default="{ row }">
            <div class="evidence-list">
              <el-image
                v-for="(img, index) in row.evidenceImages?.slice(0, 2)"
                :key="index"
                :src="img"
                :preview-src-list="row.evidenceImages"
                :initial-index="index"
                fit="cover"
                style="width: 60px; height: 60px; margin-right: 4px; border-radius: 4px; cursor: pointer"
              />
              <el-tag v-if="row.evidenceImages && row.evidenceImages.length > 2" size="small">
                +{{ row.evidenceImages.length - 2 }}
              </el-tag>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="处理状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTag(row.processStatus)">
              {{ getStatusLabel(row.processStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="举报次数" width="80">
          <template #default="{ row }">
            <el-badge :value="row.reportCount" :hidden="row.reportCount === 0" type="danger">
              <span style="color: #606266">{{ row.reportCount }}</span>
            </el-badge>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleViewDetail(row)">详情</el-button>
            <el-button 
              v-if="row.processStatus === 'pending'" 
              link 
              type="success" 
              @click="handleExclude(row)"
            >
              排除
            </el-button>
            <el-button 
              v-if="row.processStatus === 'pending'" 
              link 
              type="warning" 
              @click="handleWarn(row)"
            >
              警告
            </el-button>
            <el-button 
              v-if="row.processStatus === 'pending'" 
              link 
              type="danger" 
              @click="handlePunish(row)"
            >
              处罚
            </el-button>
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
      width="1100px"
      destroy-on-close
    >
      <div v-loading="detailLoading" class="detail-content">
        <el-row :gutter="20">
          <el-col :span="16">
            <el-descriptions :column="2" border>
              <el-descriptions-item label="店铺名称">{{ currentDetail.shopName }}</el-descriptions-item>
              <el-descriptions-item label="风险等级">
                <el-tag :type="getRiskTag(currentDetail.riskLevel)">
                  {{ getRiskLabel(currentDetail.riskLevel) }}
                </el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="资质类型">
                {{ getQualificationTypeLabel(currentDetail.qualificationType) }}
              </el-descriptions-item>
              <el-descriptions-item label="处理状态">
                <el-tag :type="getStatusTag(currentDetail.processStatus)">
                  {{ getStatusLabel(currentDetail.processStatus) }}
                </el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="信用代码">
                {{ currentDetail.creditCode || '-' }}
              </el-descriptions-item>
              <el-descriptions-item label="举报次数">
                <el-badge :value="currentDetail.reportCount" type="danger">
                  <span>{{ currentDetail.reportCount }} 次</span>
                </el-badge>
              </el-descriptions-item>
            </el-descriptions>

            <el-divider>嫌疑原因</el-divider>
            <div class="suspect-detail">
              <el-alert
                v-for="(reason, index) in currentDetail.suspectReasons"
                :key="index"
                :title="getReasonLabel(reason.type)"
                :type="getReasonAlertType(reason.type)"
                :closable="false"
                show-icon
                style="margin-bottom: 12px"
              >
                <template #default>
                  <div class="reason-detail">{{ reason.detail }}</div>
                </template>
              </el-alert>
              <div v-if="currentDetail.suspectDetail" class="suspect-text">
                {{ currentDetail.suspectDetail }}
              </div>
            </div>

            <el-divider>证据材料</el-divider>
            <div class="evidence-gallery">
              <el-image
                v-for="(img, index) in currentDetail.evidenceImages"
                :key="index"
                :src="img"
                :preview-src-list="currentDetail.evidenceImages"
                :initial-index="index"
                fit="contain"
                style="width: 200px; height: 200px; margin-right: 12px; margin-bottom: 12px; border-radius: 8px; cursor: pointer"
              />
            </div>

            <el-divider>处理流程记录</el-divider>
            <el-timeline>
              <el-timeline-item
                v-for="(record, index) in currentDetail.processRecords"
                :key="index"
                :timestamp="formatTime(record.time)"
                placement="top"
                :type="getProcessRecordType(record.action)"
              >
                <el-card>
                  <div class="process-record">
                    <div class="record-header">
                      <strong>{{ record.actionName }}</strong>
                      <el-tag size="small">{{ record.operator }}</el-tag>
                    </div>
                    <div class="record-content">{{ record.remark }}</div>
                  </div>
                </el-card>
              </el-timeline-item>
            </el-timeline>
            <el-empty v-if="!currentDetail.processRecords || currentDetail.processRecords.length === 0" description="暂无处理记录" />
          </el-col>
          <el-col :span="8">
            <el-card class="punishment-card">
              <template #header>
                <div class="card-header">
                  <span>处罚管理</span>
                </div>
              </template>
              <el-form :model="punishForm" label-width="80px">
                <el-form-item label="处罚类型" required>
                  <el-select v-model="punishForm.type" placeholder="请选择" style="width: 100%">
                    <el-option label="警告" value="warning" />
                    <el-option label="限期整改" value="rectification" />
                    <el-option label="罚款" value="fine" />
                    <el-option label="下架商品" value="remove_products" />
                    <el-option label="关店整顿" value="closure" />
                    <el-option label="永久封店" value="permanent_ban" />
                  </el-select>
                </el-form-item>
                <el-form-item 
                  v-if="punishForm.type === 'fine'" 
                  label="罚款金额"
                  required
                >
                  <el-input-number 
                    v-model="punishForm.fineAmount" 
                    :min="0" 
                    :precision="2"
                    :step="100"
                    style="width: 100%"
                  />
                </el-form-item>
                <el-form-item 
                  v-if="['rectification', 'closure'].includes(punishForm.type)" 
                  label="期限 (天)"
                  required
                >
                  <el-input-number 
                    v-model="punishForm.deadline" 
                    :min="1" 
                    :max="365"
                    style="width: 100%"
                  />
                </el-form-item>
                <el-form-item label="处罚说明" required>
                  <el-input
                    v-model="punishForm.reason"
                    type="textarea"
                    :rows="4"
                    placeholder="详细说明处罚原因和依据"
                  />
                </el-form-item>
                <el-form-item label="上传证据">
                  <el-upload
                    action="#"
                    list-type="picture-card"
                    :auto-upload="false"
                    :limit="5"
                  >
                    <el-icon><Plus /></el-icon>
                  </el-upload>
                </el-form-item>
              </el-form>
              <el-button 
                type="danger" 
                style="width: 100%" 
                @click="handleSubmitPunish"
                :loading="punishing"
              >
                提交处罚决定
              </el-button>
            </el-card>
          </el-col>
        </el-row>
      </div>
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
        <el-button type="success" @click="handleExclude(currentDetail)">排除嫌疑</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Warning, Plus } from '@element-plus/icons-vue'
import { qualificationControlApi } from '@/api/risk/qualification-control'

interface SuspectItem {
  id: number
  shopId: number
  shopName: string
  shopLogo: string
  qualificationType: string
  creditCode?: string
  riskLevel: string
  suspectReasons: {
    type: string
    detail: string
  }[]
  suspectDetail?: string
  evidenceImages?: string[]
  processStatus: string
  reportCount: number
  processRecords?: {
    action: string
    actionName: string
    time: string
    operator: string
    remark: string
  }[]
}

interface Overview {
  pending: number
  processing: number
  confirmed: number
  excluded: number
  highRisk: number
  mediumRisk: number
  lowRisk: number
}

const loading = ref(false)
const detailVisible = ref(false)
const detailLoading = ref(false)
const detailTitle = ref('虚假资质详情')
const punishing = ref(false)

const filterForm = reactive({
  shopName: '',
  qualificationType: '',
  suspectType: '',
  processStatus: ''
})

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const overview = ref<Overview>({
  pending: 0,
  processing: 0,
  confirmed: 0,
  excluded: 0,
  highRisk: 0,
  mediumRisk: 0,
  lowRisk: 0
})

const tableData = ref<SuspectItem[]>([])

const currentDetail = ref<SuspectItem>({
  id: 0,
  shopId: 0,
  shopName: '',
  shopLogo: '',
  qualificationType: '',
  riskLevel: 'medium',
  suspectReasons: [],
  processStatus: 'pending',
  reportCount: 0
})

const punishForm = reactive({
  type: 'warning' as string,
  fineAmount: 0,
  deadline: 7,
  reason: '',
  evidence: [] as string[]
})

const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      size: pagination.size,
      ...filterForm
    }
    const res = await qualificationControlApi.getFakeQualifications(params)
    tableData.value = res.data || []
    pagination.total = res.total || 0
    
    const stats = await qualificationControlApi.getFakeDetectionStatistics()
    overview.value = stats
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
  filterForm.suspectType = ''
  filterForm.processStatus = ''
  pagination.page = 1
  fetchData()
}

const handleViewDetail = async (row: SuspectItem) => {
  detailLoading.value = true
  detailVisible.value = true
  detailTitle.value = '虚假资质详情'
  
  try {
    const detail = await qualificationControlApi.getFakeQualificationDetail(row.id)
    currentDetail.value = detail
    punishForm.type = 'warning'
    punishForm.fineAmount = 0
    punishForm.deadline = 7
    punishForm.reason = ''
    punishForm.evidence = []
  } catch (error) {
    ElMessage.error('获取详情失败')
  } finally {
    detailLoading.value = false
  }
}

const handleExclude = async (row: SuspectItem) => {
  try {
    const { value } = await ElMessageBox.prompt('请填写排除嫌疑的原因', '排除嫌疑', {
      inputPlaceholder: '排除原因',
      inputPattern: /.+/,
      inputErrorMessage: '请填写原因',
      type: 'info'
    })
    await qualificationControlApi.excludeSuspect(row.id, { reason: value })
    ElMessage.success('已排除嫌疑')
    fetchData()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '操作失败')
    }
  }
}

const handleWarn = async (row: SuspectItem) => {
  try {
    const { value } = await ElMessageBox.prompt('请填写警告原因', '警告处理', {
      inputPlaceholder: '警告原因',
      inputPattern: /.+/,
      inputErrorMessage: '请填写原因',
      type: 'warning'
    })
    await qualificationControlApi.warnShop(row.id, { reason: value })
    ElMessage.success('已发出警告')
    fetchData()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '操作失败')
    }
  }
}

const handlePunish = async (row: SuspectItem) => {
  await handleViewDetail(row)
}

const handleBatchPunish = async () => {
  ElMessage.warning('批量处罚功能开发中')
}

const handleSubmitPunish = async () => {
  if (!punishForm.reason) {
    ElMessage.warning('请填写处罚说明')
    return
  }
  
  punishing.value = true
  try {
    await qualificationControlApi.punishShop(currentDetail.value.id, {
      type: punishForm.type,
      fineAmount: punishForm.type === 'fine' ? punishForm.fineAmount : undefined,
      deadline: ['rectification', 'closure'].includes(punishForm.type) ? punishForm.deadline : undefined,
      reason: punishForm.reason,
      evidence: punishForm.evidence
    })
    ElMessage.success('处罚决定已提交')
    detailVisible.value = false
    fetchData()
  } catch (error: any) {
    ElMessage.error(error.message || '操作失败')
  } finally {
    punishing.value = false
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

const getRiskLabel = (level: string) => {
  const map: Record<string, string> = {
    high: '高风险',
    medium: '中风险',
    low: '低风险'
  }
  return map[level] || level
}

const getRiskTag = (level: string) => {
  const map: Record<string, any> = {
    high: 'danger',
    medium: 'warning',
    low: 'info'
  }
  return map[level] || ''
}

const getStatusLabel = (status: string) => {
  const map: Record<string, string> = {
    pending: '待处理',
    processing: '处理中',
    processed: '已处理',
    excluded: '已排除'
  }
  return map[status] || status
}

const getStatusTag = (status: string) => {
  const map: Record<string, any> = {
    pending: 'warning',
    processing: '',
    processed: 'success',
    excluded: 'info'
  }
  return map[status] || ''
}

const getReasonLabel = (type: string) => {
  const map: Record<string, string> = {
    ocr_failed: 'OCR 识别失败',
    info_mismatch: '信息不一致',
    no_record: '工商系统无记录',
    photoshopped: '图片疑似 PS',
    reported: '已被举报'
  }
  return map[type] || type
}

const getReasonTag = (type: string) => {
  const map: Record<string, any> = {
    ocr_failed: 'info',
    info_mismatch: 'warning',
    no_record: 'danger',
    photoshopped: 'danger',
    reported: 'warning'
  }
  return map[type] || ''
}

const getReasonAlertType = (type: string) => {
  const map: Record<string, any> = {
    ocr_failed: 'info',
    info_mismatch: 'warning',
    no_record: 'error',
    photoshopped: 'error',
    reported: 'warning'
  }
  return map[type] || ''
}

const getProcessRecordType = (action: string) => {
  const map: Record<string, any> = {
    created: '',
    warned: 'warning',
    punished: 'danger',
    excluded: 'success'
  }
  return map[action] || ''
}

const formatTime = (time: string) => {
  return new Date(time).toLocaleString('zh-CN')
}

onMounted(() => {
  fetchData()
})
</script>

<style lang="scss" scoped>
.fake-detection {
  padding: 20px;

  .filter-card {
    margin-bottom: 16px;
  }

  .overview-card {
    margin-bottom: 16px;

    .overview-item {
      display: flex;
      flex-direction: column;
      align-items: center;

      .unit {
        font-size: 14px;
        color: #909399;
        margin-top: 4px;
      }
    }
  }

  .table-card {
    .toolbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;

      .statistics {
        display: flex;
        align-items: center;
      }

      .actions {
        display: flex;
        gap: 8px;
      }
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

        .risk-level {
          margin-top: 4px;
        }
      }
    }

    .qualification-info {
      .type {
        font-weight: 500;
        color: #303133;
        margin-bottom: 4px;
      }

      .code {
        font-size: 12px;
        color: #909399;
      }
    }

    .suspect-reasons {
      .detail-text {
        font-size: 12px;
        color: #909399;
        margin-top: 4px;
      }
    }

    .evidence-list {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
    }

    .pagination {
      margin-top: 20px;
      display: flex;
      justify-content: flex-end;
    }
  }

  .detail-content {
    .suspect-detail {
      .reason-detail {
        font-size: 14px;
        line-height: 1.6;
      }

      .suspect-text {
        background: #fef0f0;
        padding: 12px;
        border-radius: 4px;
        color: #f56c6c;
        margin-top: 12px;
      }
    }

    .evidence-gallery {
      display: flex;
      flex-wrap: wrap;
    }

    .process-record {
      .record-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 8px;
      }

      .record-content {
        font-size: 14px;
        color: #606266;
        line-height: 1.6;
      }
    }

    .punishment-card {
      .card-header {
        font-weight: 600;
        color: #303133;
      }
    }
  }
}
</style>
