<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getUserHealthPackages, type HealthPackage } from '@/api/medical'
import { ShoppingCart, Check, Clock, Coin, Document } from '@element-plus/icons-vue'

interface PurchasedPackage {
  id: number
  packageId: number
  packageName: string
  purchaseDate: string
  expiryDate: string
  status: 'active' | 'used' | 'expired'
  usedTimes: number
  totalTimes: number
}

const loading = ref(false)
const healthPackages = ref<HealthPackage[]>([])
const activeTab = ref('available')

const purchasedPackages = ref<PurchasedPackage[]>([
  {
    id: 1,
    packageId: 1,
    packageName: '基础体检套餐',
    purchaseDate: '2025-11-15',
    expiryDate: '2026-11-14',
    status: 'active',
    usedTimes: 1,
    totalTimes: 5
  },
  {
    id: 2,
    packageId: 2,
    packageName: '疫苗接种套餐',
    purchaseDate: '2025-10-01',
    expiryDate: '2026-09-30',
    status: 'active',
    usedTimes: 2,
    totalTimes: 3
  }
])

const purchaseDialogVisible = ref(false)
const selectedPackage = ref<HealthPackage | null>(null)
const packageDetailVisible = ref(false)

const fetchHealthPackages = async () => {
  loading.value = true
  try {
    const res = await getUserHealthPackages()
    // request.ts拦截器已解包，res直接是数据数组
    healthPackages.value = res || []
  } catch {
    ElMessage.error('获取健康套餐失败')
  } finally {
    loading.value = false
  }
}

const handlePurchase = (pkg: HealthPackage) => {
  selectedPackage.value = pkg
  purchaseDialogVisible.value = true
}

const handleViewDetail = (pkg: HealthPackage) => {
  selectedPackage.value = pkg
  packageDetailVisible.value = true
}

const confirmPurchase = async () => {
  if (!selectedPackage.value) return
  
  try {
    await ElMessageBox.confirm(
      `确认购买${selectedPackage.value.name}？价格：¥${selectedPackage.value.price}`,
      '购买确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    ElMessage.success('购买成功，请在"我的套餐"中查看')
    purchaseDialogVisible.value = false
    selectedPackage.value = null
  } catch (err: any) {
    if (err !== 'cancel') {
      ElMessage.error('购买失败')
    }
  }
}

const getStatusTagType = (status: string) => {
  switch (status) {
    case 'active':
      return 'success'
    case 'used':
      return 'info'
    case 'expired':
      return 'danger'
    default:
      return 'info'
  }
}

const getStatusText = (status: string) => {
  switch (status) {
    case 'active':
      return '使用中'
    case 'used':
      return '已用完'
    case 'expired':
      return '已过期'
    default:
      return status
  }
}

const getUsageProgress = (pkg: PurchasedPackage) => {
  return (pkg.usedTimes / pkg.totalTimes) * 100
}

const parsePackageContent = (content: string) => {
  if (!content) return []
  return content.split('\n').filter(item => item.trim())
}

const discountRate = computed(() => {
  return (pkg: HealthPackage) => {
    if (!pkg.originalPrice || pkg.originalPrice <= 0) return 0
    return Math.round((1 - pkg.price / pkg.originalPrice) * 10)
  }
})

onMounted(() => {
  fetchHealthPackages()
})
</script>

<template>
  <div class="health-package-page">
    <div class="page-header">
      <h1 class="page-title">健康套餐</h1>
      <p class="page-description">为宠物选择适合的健康检查套餐</p>
    </div>

    <div class="container">
      <el-tabs v-model="activeTab" class="package-tabs">
        <el-tab-pane label="可选套餐" name="available" />
        <el-tab-pane label="我的套餐" name="purchased" />
      </el-tabs>

      <div v-loading="loading" class="tab-content">
        <template v-if="activeTab === 'available'">
          <div class="packages-grid">
            <el-card
              v-for="pkg in healthPackages"
              :key="pkg.id"
              class="package-card"
              shadow="hover"
            >
              <div class="package-header">
                <h3 class="package-name">{{ pkg.name }}</h3>
                <el-tag
                  v-if="pkg.originalPrice && pkg.originalPrice > pkg.price"
                  type="danger"
                  size="small"
                >
                  省{{ Math.round((1 - pkg.price / pkg.originalPrice) * 100) }}%
                </el-tag>
              </div>

              <div class="package-description">
                {{ pkg.description || '暂无描述' }}
              </div>

              <div class="package-info">
                <div class="info-item">
                  <el-icon><Clock /></el-icon>
                  <span>有效期：{{ pkg.validDays }}天</span>
                </div>
                <div class="info-item">
                  <el-icon><Document /></el-icon>
                  <span>包含：{{ parsePackageContent(pkg.content).length }} 项服务</span>
                </div>
              </div>

              <el-divider />

              <div class="package-content">
                <div class="content-title">套餐内容</div>
                <ul class="content-list">
                  <li v-for="(item, index) in parsePackageContent(pkg.content).slice(0, 3)" :key="index">
                    <el-icon color="#4CAF50"><Check /></el-icon>
                    {{ item }}
                  </li>
                </ul>
                <el-button
                  v-if="parsePackageContent(pkg.content).length > 3"
                  type="text"
                  @click="handleViewDetail(pkg)"
                >
                  查看更多
                </el-button>
              </div>

              <div class="package-footer">
                <div class="package-price">
                  <span class="price-symbol">¥</span>
                  <span class="price-value">{{ pkg.price }}</span>
                  <span
                    v-if="pkg.originalPrice && pkg.originalPrice > pkg.price"
                    class="original-price"
                  >
                    ¥{{ pkg.originalPrice }}
                  </span>
                </div>
                <el-button
                  type="primary"
                  round
                  :icon="ShoppingCart"
                  @click="handlePurchase(pkg)"
                >
                  立即购买
                </el-button>
              </div>
            </el-card>

            <el-empty v-if="healthPackages.length === 0 && !loading" description="暂无可选套餐" />
          </div>
        </template>

        <template v-if="activeTab === 'purchased'">
          <div class="purchased-packages">
            <el-card
              v-for="pkg in purchasedPackages"
              :key="pkg.id"
              class="purchased-card"
            >
              <div class="purchased-header">
                <div class="purchased-info">
                  <h3 class="package-name">{{ pkg.packageName }}</h3>
                  <el-tag :type="getStatusTagType(pkg.status)">
                    {{ getStatusText(pkg.status) }}
                  </el-tag>
                </div>
                <div class="purchased-dates">
                  <div class="date-item">
                    <span class="date-label">购买日期</span>
                    <span class="date-value">{{ pkg.purchaseDate }}</span>
                  </div>
                  <div class="date-item">
                    <span class="date-label">有效期至</span>
                    <span class="date-value">{{ pkg.expiryDate }}</span>
                  </div>
                </div>
              </div>

              <div class="purchased-body">
                <div class="usage-progress">
                  <div class="usage-info">
                    <span>使用进度</span>
                    <span>{{ pkg.usedTimes }} / {{ pkg.totalTimes }} 次</span>
                  </div>
                  <el-progress
                    :percentage="getUsageProgress(pkg)"
                    :status="pkg.status === 'used' ? 'success' : undefined"
                  />
                </div>

                <div class="purchased-actions">
                  <el-button type="primary" size="small" round>
                    预约使用
                  </el-button>
                  <el-button size="small" round>
                    查看详情
                  </el-button>
                  <el-button
                    v-if="pkg.status === 'active'"
                    type="danger"
                    size="small"
                    round
                  >
                    转赠他人
                  </el-button>
                </div>
              </div>
            </el-card>

            <el-empty v-if="purchasedPackages.length === 0" description="暂无购买的套餐" />
          </div>
        </template>
      </div>
    </div>

    <el-dialog
      v-model="purchaseDialogVisible"
      title="购买套餐"
      width="500px"
    >
      <div v-if="selectedPackage" class="purchase-dialog">
        <div class="purchase-info">
          <h3>{{ selectedPackage.name }}</h3>
          <p class="purchase-description">{{ selectedPackage.description }}</p>
          
          <el-divider />
          
          <div class="purchase-details">
            <div class="detail-item">
              <span class="detail-label">套餐价格</span>
              <span class="detail-value price">¥{{ selectedPackage.price }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">原价</span>
              <span class="detail-value original" v-if="selectedPackage.originalPrice">
                ¥{{ selectedPackage.originalPrice }}
              </span>
            </div>
            <div class="detail-item">
              <span class="detail-label">有效期</span>
              <span class="detail-value">{{ selectedPackage.validDays }}天</span>
            </div>
          </div>

          <el-divider />

          <div class="purchase-content">
            <div class="content-title">套餐内容</div>
            <ul class="content-list">
              <li v-for="(item, index) in parsePackageContent(selectedPackage.content)" :key="index">
                <el-icon color="#4CAF50"><Check /></el-icon>
                {{ item }}
              </li>
            </ul>
          </div>
        </div>
      </div>

      <template #footer>
        <el-button @click="purchaseDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmPurchase">确定购买</el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="packageDetailVisible"
      :title="selectedPackage?.name"
      width="600px"
    >
      <div v-if="selectedPackage" class="detail-dialog">
        <div class="detail-header">
          <div class="detail-price">
            <span class="price-symbol">¥</span>
            <span class="price-value">{{ selectedPackage.price }}</span>
            <span
              v-if="selectedPackage.originalPrice && selectedPackage.originalPrice > selectedPackage.price"
              class="original-price"
            >
              ¥{{ selectedPackage.originalPrice }}
            </span>
          </div>
          <el-tag type="danger" v-if="selectedPackage.originalPrice && selectedPackage.originalPrice > selectedPackage.price">
            省{{ Math.round((1 - selectedPackage.price / selectedPackage.originalPrice) * 100) }}%
          </el-tag>
        </div>

        <el-descriptions :column="1" border>
          <el-descriptions-item label="套餐名称">{{ selectedPackage.name }}</el-descriptions-item>
          <el-descriptions-item label="有效期">{{ selectedPackage.validDays }}天</el-descriptions-item>
          <el-descriptions-item label="套餐描述">{{ selectedPackage.description || '无' }}</el-descriptions-item>
        </el-descriptions>

        <div class="detail-content">
          <h4>套餐内容</h4>
          <ul class="content-list">
            <li v-for="(item, index) in parsePackageContent(selectedPackage.content)" :key="index">
              <el-icon color="#4CAF50"><Check /></el-icon>
              {{ item }}
            </li>
          </ul>
        </div>
      </div>

      <template #footer>
        <el-button @click="packageDetailVisible = false">关闭</el-button>
        <el-button type="primary" @click="handlePurchase(selectedPackage!)">立即购买</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.health-package-page {
  min-height: 100vh;
  padding: 20px;
}

.page-header {
  text-align: center;
  margin-bottom: 30px;
  padding-top: 20px;
}

.page-title {
  font-size: 32px;
  font-weight: bold;
  color: #333333;
  margin: 0 0 12px 0;
}

.page-description {
  font-size: 16px;
  color: #666666;
  margin: 0;
}

.container {
  max-width: 1400px;
  margin: 0 auto;
}

.package-tabs {
  margin-bottom: 24px;
  background-color: #fff;
  padding: 0 20px;
  border-radius: 8px;
}

.tab-content {
  min-height: 400px;
}

.packages-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 24px;
  padding: 20px 0;
}

.package-card {
  border-radius: 12px;
  transition: all 0.3s ease;
}

.package-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.package-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.package-name {
  font-size: 18px;
  font-weight: bold;
  color: #333333;
  margin: 0;
}

.package-description {
  font-size: 14px;
  color: #666666;
  margin-bottom: 16px;
  line-height: 1.6;
}

.package-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 16px;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #666666;
}

.package-content {
  margin-bottom: 16px;
}

.content-title {
  font-size: 15px;
  font-weight: 500;
  color: #333333;
  margin-bottom: 12px;
}

.content-list {
  list-style: none;
  padding: 0;
  margin: 0 0 12px 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.content-list li {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 14px;
  color: #666666;
}

.package-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 16px;
  border-top: 1px solid #e0e0e0;
}

.package-price {
  display: flex;
  align-items: baseline;
  gap: 4px;
}

.price-symbol {
  font-size: 16px;
  color: #f44336;
}

.price-value {
  font-size: 28px;
  font-weight: bold;
  color: #f44336;
}

.original-price {
  font-size: 14px;
  color: #999999;
  text-decoration: line-through;
  margin-left: 8px;
}

.purchased-packages {
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding: 20px 0;
}

.purchased-card {
  border-radius: 12px;
  overflow: hidden;
}

.purchased-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
}

.purchased-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.purchased-info .package-name {
  margin: 0;
}

.purchased-dates {
  display: flex;
  gap: 24px;
}

.date-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.date-label {
  font-size: 12px;
  color: #999999;
}

.date-value {
  font-size: 14px;
  color: #333333;
  font-weight: 500;
}

.purchased-body {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.usage-progress {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.usage-info {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
  color: #666666;
}

.purchased-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

.purchase-dialog,
.detail-dialog {
  padding: 20px;
}

.purchase-info h3,
.detail-dialog h4 {
  font-size: 20px;
  font-weight: bold;
  color: #333333;
  margin: 0 0 12px 0;
}

.purchase-description {
  font-size: 14px;
  color: #666666;
  line-height: 1.6;
}

.purchase-details,
.detail-content {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.detail-label {
  font-size: 14px;
  color: #666666;
}

.detail-value {
  font-size: 16px;
  font-weight: 500;
  color: #333333;
}

.detail-value.price {
  color: #f44336;
  font-size: 24px;
}

.detail-value.original {
  color: #999999;
  text-decoration: line-through;
  font-size: 14px;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.detail-price {
  display: flex;
  align-items: baseline;
  gap: 4px;
}

.detail-price .price-symbol {
  font-size: 20px;
  color: #f44336;
}

.detail-price .price-value {
  font-size: 36px;
  font-weight: bold;
  color: #f44336;
}

.detail-price .original-price {
  font-size: 16px;
  color: #999999;
  text-decoration: line-through;
}

@media (max-width: 768px) {
  .health-package-page {
    padding: 16px;
  }

  .page-title {
    font-size: 24px;
  }

  .packages-grid {
    grid-template-columns: 1fr;
  }

  .purchased-header {
    flex-direction: column;
    gap: 16px;
  }

  .purchased-dates {
    gap: 16px;
  }

  .package-footer {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }
}
</style>
