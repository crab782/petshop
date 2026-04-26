<template>
  <div class="shop-content-audit">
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
        <el-form-item label="状态">
          <el-select v-model="filterForm.status" placeholder="全部" clearable style="width: 150px">
            <el-option label="待审核" value="pending" />
            <el-option label="已通过" value="approved" />
            <el-option label="已拒绝" value="rejected" />
            <el-option label="需修改" value="needs_revision" />
          </el-select>
        </el-form-item>
        <el-form-item label="违规类型">
          <el-select v-model="filterForm.violationType" placeholder="全部" clearable style="width: 150px">
            <el-option label="图片违规" value="image_violation" />
            <el-option label="虚假宣传" value="false_advertising" />
            <el-option label="夸大宣传" value="exaggerated" />
            <el-option label="其他" value="other" />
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
        <el-statistic title="待审核" :value="statistics.pending">
          <template #suffix>篇</template>
        </el-statistic>
        <el-divider direction="vertical" />
        <el-statistic title="今日通过" :value="statistics.todayApproved">
          <template #suffix>篇</template>
        </el-statistic>
        <el-divider direction="vertical" />
        <el-statistic title="今日拒绝" :value="statistics.todayRejected">
          <template #suffix>篇</template>
        </el-statistic>
        <el-divider direction="vertical" />
        <el-statistic title="违规率" :value="statistics.violationRate" :precision="1">
          <template #suffix>%</template>
        </el-statistic>
      </div>

      <el-table
        v-loading="loading"
        :data="tableData"
        style="width: 100%"
        row-key="id"
      >
        <el-table-column label="店铺信息" width="250">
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
        <el-table-column label="宣传内容" min-width="280">
          <template #default="{ row }">
            <div class="content-preview">
              <div class="title">{{ row.title }}</div>
              <div class="desc">{{ row.description }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="宣传图片" width="150">
          <template #default="{ row }">
            <div class="image-preview">
              <el-image
                v-for="(img, index) in row.images?.slice(0, 3)"
                :key="index"
                :src="img"
                :preview-src-list="row.images"
                :initial-index="index"
                fit="cover"
                style="width: 40px; height: 40px; margin-right: 4px; border-radius: 4px; cursor: pointer"
              />
              <el-tag v-if="row.images && row.images.length > 3" size="small">
                +{{ row.images.length - 3 }}
              </el-tag>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="AI 检测结果" width="180">
          <template #default="{ row }">
            <div class="ai-result">
              <div v-if="row.aiDetection?.imageViolation" class="violation-tag">
                <el-tag type="danger" size="small">图片违规</el-tag>
              </div>
              <div v-if="row.aiDetection?.falseAdvertising" class="violation-tag">
                <el-tag type="warning" size="small">虚假宣传</el-tag>
              </div>
              <div v-if="row.aiDetection?.exaggerated" class="violation-tag">
                <el-tag type="info" size="small">夸大宣传</el-tag>
              </div>
              <el-empty 
                v-if="!row.aiDetection?.imageViolation && !row.aiDetection?.falseAdvertising && !row.aiDetection?.exaggerated"
                :image-size="30"
                description="正常"
              />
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
        <el-table-column label="提交时间" width="160">
          <template #default="{ row }">
            {{ formatTime(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleViewDetail(row)">详情</el-button>
            <el-button link type="success" @click="handleViewShop(row.shopId)">店铺</el-button>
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
              type="warning" 
              @click="handleRequestRevision(row)"
            >
              修改
            </el-button>
            <el-button 
              v-if="row.status === 'pending'" 
              link 
              type="danger" 
              @click="handleReject(row)"
            >
              拒绝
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
      width="900px"
      destroy-on-close
    >
      <div v-loading="detailLoading" class="detail-content">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="店铺名称">{{ currentDetail.shopName }}</el-descriptions-item>
          <el-descriptions-item label="联系人">{{ currentDetail.contactPerson }}</el-descriptions-item>
          <el-descriptions-item label="联系电话">{{ currentDetail.phone }}</el-descriptions-item>
          <el-descriptions-item label="提交时间">{{ formatTime(currentDetail.createdAt) }}</el-descriptions-item>
        </el-descriptions>

        <el-divider>宣传内容</el-divider>
        <el-form label-width="100px">
          <el-form-item label="标题">
            <div class="content-text">{{ currentDetail.title }}</div>
          </el-form-item>
          <el-form-item label="描述">
            <div class="content-text desc">{{ currentDetail.description }}</div>
          </el-form-item>
        </el-form>

        <el-divider>宣传图片</el-divider>
        <div class="image-gallery">
          <el-image
            v-for="(img, index) in currentDetail.images"
            :key="index"
            :src="img"
            :preview-src-list="currentDetail.images"
            :initial-index="index"
            fit="cover"
            style="width: 150px; height: 150px; margin-right: 12px; margin-bottom: 12px; border-radius: 8px; cursor: pointer"
          />
        </div>

        <el-divider>AI 违规检测</el-divider>
        <el-alert
          v-if="currentDetail.aiDetection?.imageViolation"
          title="图片违规检测"
          type="error"
          :closable="false"
          show-icon
          style="margin-bottom: 16px"
        >
          <template #default>
            <div class="violation-detail">
              <p>违规类型：{{ currentDetail.aiDetection.imageViolationTypes?.join('、') }}</p>
              <p>置信度：{{ currentDetail.aiDetection.imageConfidence }}%</p>
              <p>说明：{{ currentDetail.aiDetection.imageDescription }}</p>
            </div>
          </template>
        </el-alert>

        <el-alert
          v-if="currentDetail.aiDetection?.falseAdvertising"
          title="虚假宣传检测"
          type="warning"
          :closable="false"
          show-icon
          style="margin-bottom: 16px"
        >
          <template #default>
            <div class="violation-detail">
              <p>疑似虚假内容：{{ currentDetail.aiDetection.falseAdvertisingWords?.join('、') }}</p>
              <p>说明：{{ currentDetail.aiDetection.falseAdvertisingDescription }}</p>
            </div>
          </template>
        </el-alert>

        <el-alert
          v-if="currentDetail.aiDetection?.exaggerated"
          title="夸大宣传检测"
          type="info"
          :closable="false"
          show-icon
          style="margin-bottom: 16px"
        >
          <template #default>
            <div class="violation-detail">
              <p>夸大词汇：{{ currentDetail.aiDetection.exaggeratedWords?.join('、') }}</p>
            </div>
          </template>
        </el-alert>

        <el-empty 
          v-if="!currentDetail.aiDetection?.imageViolation && !currentDetail.aiDetection?.falseAdvertising && !currentDetail.aiDetection?.exaggerated"
          description="未检测到违规行为"
          :image-size="100"
        />

        <el-divider>审核操作</el-divider>
        <el-form :model="auditForm" label-width="100px">
          <el-form-item label="审核结果" required>
            <el-radio-group v-model="auditForm.result">
              <el-radio value="approved">通过</el-radio>
              <el-radio value="needs_revision">要求修改</el-radio>
              <el-radio value="rejected">拒绝</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item 
            v-if="auditForm.result !== 'approved'" 
            label="原因说明" 
            required
          >
            <el-input
              v-model="auditForm.reason"
              type="textarea"
              :rows="4"
              placeholder="请详细说明需要修改或拒绝的原因"
            />
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <el-button @click="detailVisible = false">取消</el-button>
        <el-button type="primary" @click="submitAudit">提交审核</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { contentControlApi } from '@/api/risk/content-control'
import type { Router } from 'vue-router'
import { useRouter } from 'vue-router'

interface ShopContentItem {
  id: number
  shopId: number
  shopName: string
  shopLogo: string
  shopAddress: string
  contactPerson: string
  phone: string
  title: string
  description: string
  images?: string[]
  status: string
  aiDetection?: {
    imageViolation: boolean
    imageViolationTypes?: string[]
    imageConfidence?: number
    imageDescription?: string
    falseAdvertising: boolean
    falseAdvertisingWords?: string[]
    falseAdvertisingDescription?: string
    exaggerated: boolean
    exaggeratedWords?: string[]
  }
  createdAt: string
}

interface Statistics {
  pending: number
  todayApproved: number
  todayRejected: number
  violationRate: number
}

const router = useRouter()
const loading = ref(false)
const detailVisible = ref(false)
const detailLoading = ref(false)
const detailTitle = ref('店铺宣传详情')
const selectedRows = ref<ShopContentItem[]>([])

const filterForm = reactive({
  shopName: '',
  status: '',
  violationType: ''
})

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const statistics = ref<Statistics>({
  pending: 0,
  todayApproved: 0,
  todayRejected: 0,
  violationRate: 0
})

const tableData = ref<ShopContentItem[]>([])

const currentDetail = ref<ShopContentItem>({
  id: 0,
  shopId: 0,
  shopName: '',
  shopLogo: '',
  shopAddress: '',
  contactPerson: '',
  phone: '',
  title: '',
  description: '',
  status: '',
  createdAt: ''
})

const auditForm = reactive({
  result: 'approved' as 'approved' | 'needs_revision' | 'rejected',
  reason: ''
})

const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      size: pagination.size,
      ...filterForm
    }
    const res = await contentControlApi.getShopContentList(params)
    tableData.value = res.data || []
    pagination.total = res.total || 0
    
    const stats = await contentControlApi.getShopContentStatistics()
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
  filterForm.status = ''
  filterForm.violationType = ''
  pagination.page = 1
  fetchData()
}

const handleViewDetail = async (row: ShopContentItem) => {
  detailLoading.value = true
  detailVisible.value = true
  detailTitle.value = '店铺宣传详情'
  
  try {
    const detail = await contentControlApi.getShopContentDetail(row.id)
    currentDetail.value = detail
    auditForm.result = 'approved'
    auditForm.reason = ''
  } catch (error) {
    ElMessage.error('获取详情失败')
  } finally {
    detailLoading.value = false
  }
}

const handleViewShop = (shopId: number) => {
  router.push(`/admin/merchant-detail?id=${shopId}`)
}

const handleApprove = async (row: ShopContentItem) => {
  try {
    await ElMessageBox.confirm('确认通过该店铺宣传内容？', '提示', {
      type: 'info'
    })
    await contentControlApi.auditShopContent(row.id, { result: 'approved' })
    ElMessage.success('审核通过')
    fetchData()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '操作失败')
    }
  }
}

const handleRequestRevision = async (row: ShopContentItem) => {
  try {
    const { value } = await ElMessageBox.prompt('请填写需要修改的内容', '要求修改', {
      inputPlaceholder: '修改说明',
      inputPattern: /.+/,
      inputErrorMessage: '请填写说明',
      type: 'warning'
    })
    await contentControlApi.auditShopContent(row.id, { 
      result: 'needs_revision', 
      reason: value 
    })
    ElMessage.success('已要求修改')
    fetchData()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '操作失败')
    }
  }
}

const handleReject = async (row: ShopContentItem) => {
  try {
    const { value } = await ElMessageBox.prompt('请填写拒绝原因', '拒绝审核', {
      inputPlaceholder: '拒绝原因',
      inputPattern: /.+/,
      inputErrorMessage: '请填写原因',
      type: 'warning'
    })
    await contentControlApi.auditShopContent(row.id, { 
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
    await contentControlApi.auditShopContent(currentDetail.value.id, {
      result: auditForm.result,
      reason: auditForm.reason
    })
    ElMessage.success('审核成功')
    detailVisible.value = false
    fetchData()
  } catch (error: any) {
    ElMessage.error(error.message || '操作失败')
  }
}

const getStatusLabel = (status: string) => {
  const map: Record<string, string> = {
    pending: '待审核',
    approved: '已通过',
    rejected: '已拒绝',
    needs_revision: '需修改'
  }
  return map[status] || status
}

const getStatusTag = (status: string) => {
  const map: Record<string, any> = {
    pending: 'warning',
    approved: 'success',
    rejected: 'danger',
    needs_revision: 'info'
  }
  return map[status] || ''
}

const formatTime = (time: string) => {
  return new Date(time).toLocaleString('zh-CN')
}

onMounted(() => {
  fetchData()
})
</script>

<style lang="scss" scoped>
.shop-content-audit {
  padding: 20px;

  .filter-card {
    margin-bottom: 16px;
  }

  .table-card {
    .statistics-bar {
      display: flex;
      align-items: center;
      justify-content: space-around;
      padding: 20px 0;
      margin-bottom: 16px;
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

    .content-preview {
      .title {
        font-weight: 500;
        color: #303133;
        margin-bottom: 8px;
      }

      .desc {
        font-size: 13px;
        color: #606266;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
    }

    .image-preview {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
    }

    .ai-result {
      .violation-tag {
        margin-bottom: 4px;
      }
    }

    .pagination {
      margin-top: 20px;
      display: flex;
      justify-content: flex-end;
    }
  }

  .detail-content {
    .content-text {
      padding: 12px;
      background: #f5f7fa;
      border-radius: 4px;
      line-height: 1.6;

      &.desc {
        white-space: pre-wrap;
      }
    }

    .image-gallery {
      display: flex;
      flex-wrap: wrap;
    }

    .violation-detail {
      p {
        margin: 8px 0;
        font-size: 14px;
        
        &:first-child {
          font-weight: 500;
        }
      }
    }
  }
}
</style>
