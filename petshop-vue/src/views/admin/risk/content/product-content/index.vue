<template>
  <div class="product-content-audit">
    <el-card class="filter-card">
      <el-form :model="filterForm" :inline="true">
        <el-form-item label="商品名称">
          <el-input 
            v-model="filterForm.productName" 
            placeholder="搜索商品名称" 
            style="width: 200px" 
            clearable 
          />
        </el-form-item>
        <el-form-item label="店铺">
          <el-input 
            v-model="filterForm.shopName" 
            placeholder="店铺名称" 
            style="width: 150px" 
            clearable 
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="filterForm.status" placeholder="全部" clearable style="width: 150px">
            <el-option label="待审核" value="pending" />
            <el-option label="已上架" value="on_sale" />
            <el-option label="已下架" value="off_sale" />
            <el-option label="需修改" value="needs_revision" />
          </el-select>
        </el-form-item>
        <el-form-item label="违规类型">
          <el-select v-model="filterForm.violationType" placeholder="全部" clearable style="width: 150px">
            <el-option label="违禁品" value="contraband" />
            <el-option label="价格欺诈" value="price_fraud" />
            <el-option label="虚假描述" value="false_description" />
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
      <div class="toolbar">
        <div class="statistics">
          <el-tag type="warning">待审核：{{ statistics.pending }}</el-tag>
          <el-tag type="success" style="margin-left: 8px">已上架：{{ statistics.onSale }}</el-tag>
          <el-tag type="danger" style="margin-left: 8px">已下架：{{ statistics.offSale }}</el-tag>
          <el-tag type="info" style="margin-left: 8px">需修改：{{ statistics.needsRevision }}</el-tag>
        </div>
        <div class="detection-info">
          <el-progress 
            :percentage="statistics.contrabandDetected" 
            :format="() => `违禁品检测 ${statistics.contrabandDetected} 件`"
            :stroke-width="18"
            status="exception"
            style="width: 200px"
          />
        </div>
      </div>

      <el-table
        v-loading="loading"
        :data="tableData"
        style="width: 100%"
      >
        <el-table-column label="商品图片" width="100">
          <template #default="{ row }">
            <el-image
              :src="row.mainImage"
              fit="cover"
              style="width: 60px; height: 60px; border-radius: 4px; cursor: pointer"
              :preview-src-list="[row.mainImage]"
            />
          </template>
        </el-table-column>
        <el-table-column label="商品信息" min-width="250">
          <template #default="{ row }">
            <div class="product-info">
              <div class="product-name">{{ row.productName }}</div>
              <div class="shop-name">{{ row.shopName }}</div>
              <div class="description">{{ row.shortDescription }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="价格/库存" width="150">
          <template #default="{ row }">
            <div class="price-stock">
              <div class="price">
                <span class="label">价格：</span>
                <span class="value" :class="{ 'price-warning': row.priceWarning }">
                  ¥{{ row.price.toFixed(2) }}
                </span>
              </div>
              <div class="stock">
                <span class="label">库存：</span>
                <span class="value" :class="{ 'stock-warning': row.stock < 10 }">
                  {{ row.stock }}件
                </span>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="违规检测" width="200">
          <template #default="{ row }">
            <div class="violation-detection">
              <div v-if="row.violations?.contraband" class="violation-item">
                <el-tag type="danger" size="small">
                  <el-icon><Warning /></el-icon>
                  违禁品
                </el-tag>
                <span class="violation-words">{{ row.violations.contrabandWords?.join('、') }}</span>
              </div>
              <div v-if="row.violations?.priceFraud" class="violation-item">
                <el-tag type="warning" size="small">
                  <el-icon><Money /></el-icon>
                  价格异常
                </el-tag>
                <span class="violation-desc">{{ row.violations.priceFraudReason }}</span>
              </div>
              <div v-if="row.violations?.falseDescription" class="violation-item">
                <el-tag type="info" size="small">
                  <el-icon><Document /></el-icon>
                  描述存疑
                </el-tag>
              </div>
              <el-empty 
                v-if="!row.violations || (!row.violations.contraband && !row.violations.priceFraud && !row.violations.falseDescription)"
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
        <el-table-column label="审核时间" width="160">
          <template #default="{ row }">
            {{ row.auditTime ? formatTime(row.auditTime) : '-' }}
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
              v-if="row.status === 'pending' || row.status === 'needs_revision'" 
              link 
              type="warning" 
              @click="handleRequestRevision(row)"
            >
              修改
            </el-button>
            <el-button 
              v-if="row.status === 'on_sale'" 
              link 
              type="danger" 
              @click="handleTakeDown(row)"
            >
              下架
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
      width="1000px"
      destroy-on-close
    >
      <div v-loading="detailLoading" class="detail-content">
        <el-row :gutter="20">
          <el-col :span="8">
            <div class="product-image-section">
              <el-image
                :src="currentDetail.mainImage"
                fit="cover"
                style="width: 100%; border-radius: 8px"
                :preview-src-list="currentDetail.images"
              />
              <div class="thumbnail-list">
                <el-image
                  v-for="(img, index) in currentDetail.images"
                  :key="index"
                  :src="img"
                  fit="cover"
                  style="width: 60px; height: 60px; margin-right: 8px; margin-bottom: 8px; border-radius: 4px; cursor: pointer"
                  :preview-src-list="currentDetail.images"
                  :initial-index="index"
                />
              </div>
            </div>
          </el-col>
          <el-col :span="16">
            <el-descriptions :column="2" border>
              <el-descriptions-item label="商品名称" :span="2">
                {{ currentDetail.productName }}
              </el-descriptions-item>
              <el-descriptions-item label="店铺名称">
                {{ currentDetail.shopName }}
                <el-button link type="primary" @click="handleViewShop(currentDetail.shopId)">
                  查看店铺
                </el-button>
              </el-descriptions-item>
              <el-descriptions-item label="商品分类">
                {{ currentDetail.category }}
              </el-descriptions-item>
              <el-descriptions-item label="价格">
                <span :class="{ 'price-warning': currentDetail.priceWarning }">
                  ¥{{ currentDetail.price.toFixed(2) }}
                </span>
              </el-descriptions-item>
              <el-descriptions-item label="库存">
                <span :class="{ 'stock-warning': currentDetail.stock < 10 }">
                  {{ currentDetail.stock }}件
                </span>
              </el-descriptions-item>
              <el-descriptions-item label="销量">
                {{ currentDetail.sales }}件
              </el-descriptions-item>
              <el-descriptions-item label="上架时间">
                {{ formatTime(currentDetail.createdAt) }}
              </el-descriptions-item>
            </el-descriptions>

            <el-divider>商品描述</el-divider>
            <div class="description-box">
              <h4>商品详情</h4>
              <p class="desc-text">{{ currentDetail.description }}</p>
              
              <h4>规格参数</h4>
              <el-table :data="currentDetail.specifications" size="small" style="margin-top: 8px">
                <el-table-column prop="name" label="参数名" width="150" />
                <el-table-column prop="value" label="参数值" />
              </el-table>
            </div>
          </el-col>
        </el-row>

        <el-divider>违规检测详情</el-divider>
        <el-alert
          v-if="currentDetail.violations?.contraband"
          title="违禁品检测"
          type="error"
          :closable="false"
          show-icon
          style="margin-bottom: 16px"
        >
          <template #default>
            <div class="violation-detail">
              <p>命中关键词：{{ currentDetail.violations.contrabandWords?.join('、') }}</p>
              <p>匹配规则：{{ currentDetail.violations.contrabandRules?.join('、') }}</p>
              <p>建议：该商品可能属于违禁品，建议下架处理</p>
            </div>
          </template>
        </el-alert>

        <el-alert
          v-if="currentDetail.violations?.priceFraud"
          title="价格欺诈检测"
          type="warning"
          :closable="false"
          show-icon
          style="margin-bottom: 16px"
        >
          <template #default>
            <div class="violation-detail">
              <p>检测类型：{{ currentDetail.violations.priceFraudType }}</p>
              <p>原因：{{ currentDetail.violations.priceFraudReason }}</p>
              <p>市场参考价：¥{{ currentDetail.violations.marketPrice?.toFixed(2) }}</p>
              <p>同类商品均价：¥{{ currentDetail.violations.averagePrice?.toFixed(2) }}</p>
            </div>
          </template>
        </el-alert>

        <el-alert
          v-if="currentDetail.violations?.falseDescription"
          title="虚假描述检测"
          type="info"
          :closable="false"
          show-icon
          style="margin-bottom: 16px"
        >
          <template #default>
            <div class="violation-detail">
              <p>疑似虚假词汇：{{ currentDetail.violations.falseWords?.join('、') }}</p>
              <p>说明：{{ currentDetail.violations.falseDescriptionReason }}</p>
            </div>
          </template>
        </el-alert>

        <el-empty 
          v-if="!currentDetail.violations || (!currentDetail.violations.contraband && !currentDetail.violations.priceFraud && !currentDetail.violations.falseDescription)"
          description="未检测到违规行为"
          :image-size="100"
        />

        <el-divider>审核操作</el-divider>
        <el-form :model="auditForm" label-width="100px">
          <el-form-item label="审核结果" required>
            <el-radio-group v-model="auditForm.result">
              <el-radio value="approved">通过上架</el-radio>
              <el-radio value="needs_revision">要求修改</el-radio>
              <el-radio value="off_sale">下架</el-radio>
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
              placeholder="请详细说明原因"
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
import { Warning, Money, Document } from '@element-plus/icons-vue'
import { contentControlApi } from '@/api/risk/content-control'
import { useRouter } from 'vue-router'

interface ProductContentItem {
  id: number
  productId: number
  shopId: number
  productName: string
  shopName: string
  mainImage: string
  images?: string[]
  shortDescription: string
  description: string
  price: number
  stock: number
  sales: number
  status: string
  priceWarning: boolean
  violations?: {
    contraband: boolean
    contrabandWords?: string[]
    contrabandRules?: string[]
    priceFraud: boolean
    priceFraudType?: string
    priceFraudReason?: string
    marketPrice?: number
    averagePrice?: number
    falseDescription: boolean
    falseWords?: string[]
    falseDescriptionReason?: string
  }
  auditTime?: string
  createdAt: string
}

interface Statistics {
  pending: number
  onSale: number
  offSale: number
  needsRevision: number
  contrabandDetected: number
}

interface Specification {
  name: string
  value: string
}

const router = useRouter()
const loading = ref(false)
const detailVisible = ref(false)
const detailLoading = ref(false)
const detailTitle = ref('商品详情')

const filterForm = reactive({
  productName: '',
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
  onSale: 0,
  offSale: 0,
  needsRevision: 0,
  contrabandDetected: 0
})

const tableData = ref<ProductContentItem[]>([])

const currentDetail = ref<ProductContentItem & {
  category: string
  specifications: Specification[]
}>({
  id: 0,
  productId: 0,
  shopId: 0,
  productName: '',
  shopName: '',
  mainImage: '',
  shortDescription: '',
  description: '',
  price: 0,
  stock: 0,
  sales: 0,
  status: '',
  priceWarning: false,
  createdAt: '',
  category: '',
  specifications: []
})

const auditForm = reactive({
  result: 'approved' as 'approved' | 'needs_revision' | 'off_sale',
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
    const res = await contentControlApi.getProductContentList(params)
    tableData.value = res.data || []
    pagination.total = res.total || 0
    
    const stats = await contentControlApi.getProductContentStatistics()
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
  filterForm.productName = ''
  filterForm.shopName = ''
  filterForm.status = ''
  filterForm.violationType = ''
  pagination.page = 1
  fetchData()
}

const handleViewDetail = async (row: ProductContentItem) => {
  detailLoading.value = true
  detailVisible.value = true
  detailTitle.value = '商品详情'
  
  try {
    const detail = await contentControlApi.getProductContentDetail(row.id)
    currentDetail.value = {
      ...detail,
      category: detail.category || '未分类',
      specifications: detail.specifications || []
    }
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

const handleApprove = async (row: ProductContentItem) => {
  try {
    await ElMessageBox.confirm('确认通过该商品审核？', '提示', {
      type: 'info'
    })
    await contentControlApi.auditProductContent(row.id, { result: 'approved' })
    ElMessage.success('审核通过')
    fetchData()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '操作失败')
    }
  }
}

const handleRequestRevision = async (row: ProductContentItem) => {
  try {
    const { value } = await ElMessageBox.prompt('请填写需要修改的内容', '要求修改', {
      inputPlaceholder: '修改说明',
      inputPattern: /.+/,
      inputErrorMessage: '请填写说明',
      type: 'warning'
    })
    await contentControlApi.auditProductContent(row.id, { 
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

const handleTakeDown = async (row: ProductContentItem) => {
  try {
    const { value } = await ElMessageBox.prompt('请填写下架原因', '下架商品', {
      inputPlaceholder: '下架原因',
      inputPattern: /.+/,
      inputErrorMessage: '请填写原因',
      type: 'warning'
    })
    await contentControlApi.auditProductContent(row.id, { 
      result: 'off_sale', 
      reason: value 
    })
    ElMessage.success('已下架')
    fetchData()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '操作失败')
    }
  }
}

const submitAudit = async () => {
  try {
    await contentControlApi.auditProductContent(currentDetail.value.id, {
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
    on_sale: '已上架',
    off_sale: '已下架',
    needs_revision: '需修改'
  }
  return map[status] || status
}

const getStatusTag = (status: string) => {
  const map: Record<string, any> = {
    pending: 'warning',
    on_sale: 'success',
    off_sale: 'info',
    needs_revision: ''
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
.product-content-audit {
  padding: 20px;

  .filter-card {
    margin-bottom: 16px;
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

      .detection-info {
        display: flex;
        align-items: center;
      }
    }

    .product-info {
      .product-name {
        font-weight: 600;
        color: #303133;
        margin-bottom: 4px;
      }

      .shop-name {
        font-size: 13px;
        color: #909399;
        margin-bottom: 4px;
      }

      .description {
        font-size: 12px;
        color: #606266;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
    }

    .price-stock {
      .price {
        margin-bottom: 8px;

        .label {
          color: #909399;
          font-size: 13px;
        }

        .value {
          font-weight: 600;
          color: #f56c6c;
          font-size: 16px;

          &.price-warning {
            color: #e6a23c;
          }
        }
      }

      .stock {
        .label {
          color: #909399;
          font-size: 13px;
        }

        .value {
          color: #606266;

          &.stock-warning {
            color: #f56c6c;
            font-weight: 600;
          }
        }
      }
    }

    .violation-detection {
      .violation-item {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 4px;

        .violation-words,
        .violation-desc {
          font-size: 12px;
          color: #909399;
        }
      }
    }

    .pagination {
      margin-top: 20px;
      display: flex;
      justify-content: flex-end;
    }
  }

  .detail-content {
    .product-image-section {
      .thumbnail-list {
        display: flex;
        flex-wrap: wrap;
        margin-top: 12px;
      }
    }

    .description-box {
      h4 {
        margin: 16px 0 8px;
        color: #303133;
        font-size: 14px;
      }

      .desc-text {
        background: #f5f7fa;
        padding: 16px;
        border-radius: 4px;
        line-height: 1.8;
        white-space: pre-wrap;
      }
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

.price-warning {
  color: #e6a23c !important;
}

.stock-warning {
  color: #f56c6c !important;
  font-weight: 600 !important;
}
</style>
