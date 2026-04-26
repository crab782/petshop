<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { CircleCheck, ShoppingBag, HomeFilled, Clock, Right, StarFilled, InfoFilled } from '@element-plus/icons-vue'
import { getOrderById, type OrderDetail, type Product, getProducts } from '@/api/user'
import RecommendProductsDialog from '../components/RecommendProductsDialog.vue'

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const orderDetail = ref<OrderDetail | null>(null)
const recommendDialogVisible = ref(false)
const recommendProducts = ref<Product[]>([])
const packageDialogVisible = ref(false)
const selectedPackage = ref<'vaccine' | 'deworm' | null>(null)

const packages = ref({
  vaccine: [
    {
      id: 1,
      name: '基础疫苗套餐',
      description: '猫三联疫苗 + 狂犬疫苗',
      price: 299,
      originalPrice: 399,
      image: '💉',
      items: ['猫三联疫苗 x1', '狂犬疫苗 x1', '健康检查 x1']
    },
    {
      id: 2,
      name: '全面疫苗套餐',
      description: '猫三联疫苗 + 狂犬疫苗 + 体检',
      price: 499,
      originalPrice: 699,
      image: '🏥',
      items: ['猫三联疫苗 x3', '狂犬疫苗 x1', '全面体检 x1', '血常规检查 x1']
    },
    {
      id: 3,
      name: '幼猫疫苗套餐',
      description: '专为幼猫设计的疫苗方案',
      price: 399,
      originalPrice: 529,
      image: '🐱',
      items: ['猫三联疫苗 x3', '狂犬疫苗 x1', '驱虫服务 x1', '营养咨询 x1']
    }
  ],
  deworm: [
    {
      id: 4,
      name: '基础驱虫套餐',
      description: '体内驱虫 + 体外驱虫',
      price: 159,
      originalPrice: 199,
      image: '💊',
      items: ['体内驱虫药 x1', '体外驱虫滴剂 x1']
    },
    {
      id: 5,
      name: '季度驱虫套餐',
      description: '3 个月驱虫保护',
      price: 399,
      originalPrice: 597,
      image: '📅',
      items: ['体内驱虫药 x3', '体外驱虫滴剂 x3', '健康咨询 x1']
    },
    {
      id: 6,
      name: '年度驱虫套餐',
      description: '全年驱虫保护',
      price: 1299,
      originalPrice: 1988,
      image: '🛡️',
      items: ['体内驱虫药 x12', '体外驱虫滴剂 x12', '定期检查 x4', '健康档案 x1']
    }
  ]
})

const orderId = computed(() => Number(route.query.orderId) || Number(route.params.orderId))

const orderNo = computed(() => {
  return orderDetail.value?.orderNo || '-'
})

const paymentTime = computed(() => {
  if (!orderDetail.value?.payTime) return new Date().toLocaleString('zh-CN')
  return new Date(orderDetail.value.payTime).toLocaleString('zh-CN')
})

const paymentAmount = computed(() => {
  return orderDetail.value?.totalPrice || 0
})

const isLivePetOrder = computed(() => {
  return orderDetail.value?.orderType === 'live_pet'
})

const fetchOrderDetail = async () => {
  if (!orderId.value) {
    ElMessage.error('订单号不存在')
    return
  }
  
  loading.value = true
  try {
    const { getOrderById } = await import('@/api/user')
    const res = await getOrderById(orderId.value)
    // request.ts拦截器已解包，res直接是数据对象
    orderDetail.value = res
    
    if (isLivePetOrder.value) {
      setTimeout(() => {
        recommendDialogVisible.value = true
      }, 1000)
    }
  } catch (error) {
    console.error('获取订单详情失败:', error)
    ElMessage.error('获取订单详情失败')
  } finally {
    loading.value = false
  }
}

const loadRecommendProducts = async () => {
  try {
    const result = await getProducts({ page: 1, pageSize: 8 })
    if (result && Array.isArray(result)) {
      recommendProducts.value = result.slice(0, 8)
    }
  } catch (error) {
    console.error('加载推荐商品失败:', error)
  }
}

const handleViewOrder = () => {
  if (orderId.value) {
    router.push(`/user/orders/${orderId.value}`)
  }
}

const handleBackHome = () => {
  router.push('/user/home')
}

const handleBuyMore = () => {
  router.push('/user/services/list')
}

const handleViewPackages = (type: 'vaccine' | 'deworm') => {
  selectedPackage.value = type
  packageDialogVisible.value = true
}

const handleSelectPackage = (pkg: any) => {
  ElMessage.success(`已选择${pkg.name}，将为您跳转到预约页面`)
  packageDialogVisible.value = false
  setTimeout(() => {
    router.push({
      path: '/user/services',
      query: { packageId: pkg.id, packageType: selectedPackage.value }
    })
  }, 500)
}

const handleAddRecommendToCart = (productIds: number[]) => {
  console.log('已添加到购物车的商品:', productIds)
}

onMounted(() => {
  fetchOrderDetail()
  loadRecommendProducts()
})
</script>

<template>
  <div class="pay-success">
    <el-card v-loading="loading">
      <div class="success-header">
        <el-icon :size="80" color="#67c23a">
          <CircleCheck />
        </el-icon>
        <h1 class="success-title">支付成功！</h1>
        <p class="success-subtitle">感谢您的购买，我们将尽快为您安排</p>
      </div>

      <el-divider />

      <div class="order-info">
        <div class="info-row">
          <span class="label">订单编号：</span>
          <span class="value">{{ orderNo }}</span>
        </div>
        <div class="info-row">
          <span class="label">支付时间：</span>
          <span class="value">{{ paymentTime }}</span>
        </div>
        <div class="info-row">
          <span class="label">支付金额：</span>
          <span class="value amount">¥{{ paymentAmount.toFixed(2) }}</span>
        </div>
      </div>

      <div class="action-buttons">
        <el-button @click="handleBackHome">
          <el-icon><Home /></el-icon>
          返回首页
        </el-button>
        <el-button type="primary" @click="handleViewOrder">
          <el-icon><InfoFilled /></el-icon>
          查看订单
        </el-button>
        <el-button type="success" @click="handleBuyMore">
          <el-icon><ShoppingBag /></el-icon>
          继续购物
        </el-button>
      </div>

      <el-divider v-if="isLivePetOrder" />

      <div v-if="isLivePetOrder" class="recommend-section">
        <h2 class="section-title">🎉 恭喜您成为新晋铲屎官！</h2>
        <p class="section-subtitle">新手养猫必备好物，让爱宠健康成长</p>
        
        <div class="package-cards">
          <el-card
            class="package-card"
            shadow="hover"
            @click="handleViewPackages('vaccine')"
          >
            <div class="package-card-content">
              <div class="package-icon">💉</div>
              <h3 class="package-title">疫苗套餐</h3>
              <p class="package-desc">为爱宠提供全面的疫苗保护</p>
              <div class="package-price">
                <span class="price">¥299 起</span>
                <el-tag type="danger" size="small">限时优惠</el-tag>
              </div>
            </div>
          </el-card>

          <el-card
            class="package-card"
            shadow="hover"
            @click="handleViewPackages('deworm')"
          >
            <div class="package-card-content">
              <div class="package-icon">💊</div>
              <h3 class="package-title">驱虫套餐</h3>
              <p class="package-desc">定期驱虫，健康保障</p>
              <div class="package-price">
                <span class="price">¥159 起</span>
                <el-tag type="danger" size="small">超值推荐</el-tag>
              </div>
            </div>
          </el-card>
        </div>
      </div>

      <el-divider v-if="!isLivePetOrder" />

      <div v-if="!isLivePetOrder" class="recommend-section">
        <h2 class="section-title">💝 为您推荐</h2>
        <p class="section-subtitle">根据您的购买记录，为您精选的好物</p>

        <el-row :gutter="16" v-loading="loading">
          <el-col
            v-for="product in recommendProducts.slice(0, 4)"
            :key="product.id"
            :xs="24"
            :sm="12"
            :md="6"
          >
            <el-card class="product-card" shadow="hover">
              <div class="product-card-content">
                <el-image
                  :src="product.image || 'https://via.placeholder.com/200x200'"
                  fit="cover"
                  class="product-image"
                >
                  <template #error>
                    <div class="image-placeholder">
                      <el-icon :size="40"><InfoFilled /></el-icon>
                    </div>
                  </template>
                </el-image>
                <div class="product-info">
                  <h4 class="product-name">{{ product.name }}</h4>
                  <div class="product-meta">
                    <span class="product-price">¥{{ product.price.toFixed(2) }}</span>
                    <el-rate :model-value="product.rating || 0" disabled :size="12" />
                  </div>
                </div>
              </div>
            </el-card>
          </el-col>
        </el-row>

        <div class="view-more-btn">
          <el-button type="primary" plain @click="recommendDialogVisible = true">
            查看更多推荐
            <el-icon><Right /></el-icon>
          </el-button>
        </div>
      </div>

      <el-divider />

      <div class="tips-section">
        <h3 class="tips-title">温馨提示</h3>
        <ul class="tips-list">
          <li>订单完成后，商家将尽快为您安排发货/服务</li>
          <li>如有任何问题，请随时联系客服</li>
          <li v-if="isLivePetOrder">
            活体宠物订单：我们会确保宠物健康，并提供相关健康证明
          </li>
          <li>您可以在"我的订单"中查看订单状态和物流信息</li>
        </ul>
      </div>
    </el-card>

    <RecommendProductsDialog
      v-model="recommendDialogVisible"
      :trigger-type="isLivePetOrder ? 'live_pet' : 'payment_success'"
      :products="recommendProducts"
      :order-id="orderId"
      @add-to-cart="handleAddRecommendToCart"
    />

    <el-dialog
      v-model="packageDialogVisible"
      :title="selectedPackage === 'vaccine' ? '💉 疫苗套餐' : '💊 驱虫套餐'"
      width="900px"
    >
      <div class="package-list">
        <el-row :gutter="16">
          <el-col
            v-for="pkg in packages[selectedPackage === 'vaccine' ? 'vaccine' : 'deworm']"
            :key="pkg.id"
            :xs="24"
            :sm="12"
            :md="8"
          >
            <el-card
              class="package-item-card"
              shadow="hover"
              @click="handleSelectPackage(pkg)"
            >
              <div class="package-item-content">
                <div class="package-item-icon">{{ pkg.image }}</div>
                <div class="package-item-info">
                  <h4 class="package-item-name">{{ pkg.name }}</h4>
                  <p class="package-item-desc">{{ pkg.description }}</p>
                  <ul class="package-item-list">
                    <li v-for="(item, index) in pkg.items" :key="index">
                      <el-icon color="#67c23a"><CircleCheck /></el-icon>
                      {{ item }}
                    </li>
                  </ul>
                  <div class="package-item-price">
                    <span class="current-price">¥{{ pkg.price }}</span>
                    <span class="original-price">¥{{ pkg.originalPrice }}</span>
                    <el-tag type="danger" size="small">省¥{{ (pkg.originalPrice - pkg.price) }}</el-tag>
                  </div>
                </div>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </div>
      <template #footer>
        <el-button @click="packageDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.pay-success {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.success-header {
  text-align: center;
  padding: 40px 0;
}

.success-title {
  font-size: 28px;
  font-weight: bold;
  color: #303133;
  margin: 16px 0 8px 0;
}

.success-subtitle {
  font-size: 16px;
  color: #909399;
  margin: 0;
}

.order-info {
  background-color: #f5f7fa;
  border-radius: 8px;
  padding: 24px;
  margin: 24px 0;
}

.info-row {
  display: flex;
  margin-bottom: 12px;
}

.info-row:last-child {
  margin-bottom: 0;
}

.info-row .label {
  width: 100px;
  font-size: 14px;
  color: #909399;
}

.info-row .value {
  font-size: 14px;
  color: #303133;
  font-weight: 500;
}

.info-row .value.amount {
  font-size: 20px;
  font-weight: bold;
  color: #f56c6c;
}

.action-buttons {
  display: flex;
  justify-content: center;
  gap: 16px;
  padding: 24px 0;
}

.recommend-section {
  padding: 24px 0;
}

.section-title {
  font-size: 20px;
  font-weight: bold;
  color: #303133;
  margin: 0 0 8px 0;
  text-align: center;
}

.section-subtitle {
  font-size: 14px;
  color: #909399;
  margin: 0 0 24px 0;
  text-align: center;
}

.package-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
  margin-bottom: 24px;
}

.package-card {
  cursor: pointer;
  transition: all 0.3s;
  border: 2px solid transparent;
}

.package-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
  border-color: #409eff;
}

.package-card-content {
  text-align: center;
  padding: 16px;
}

.package-icon {
  font-size: 64px;
  margin-bottom: 16px;
}

.package-title {
  font-size: 18px;
  font-weight: bold;
  color: #303133;
  margin: 0 0 8px 0;
}

.package-desc {
  font-size: 14px;
  color: #909399;
  margin: 0 0 16px 0;
}

.package-price {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 12px;
}

.package-price .price {
  font-size: 24px;
  font-weight: bold;
  color: #f56c6c;
}

.product-card {
  margin-bottom: 16px;
  transition: all 0.3s;
}

.product-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
}

.product-card-content {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.product-image {
  width: 100%;
  height: 200px;
  border-radius: 8px;
}

.image-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f5f7fa;
  color: #909399;
}

.product-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.product-name {
  font-size: 14px;
  font-weight: bold;
  color: #303133;
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  line-height: 1.4;
}

.product-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.product-price {
  font-size: 18px;
  font-weight: bold;
  color: #f56c6c;
}

.view-more-btn {
  text-align: center;
  margin-top: 24px;
}

.tips-section {
  background-color: #fdf6ec;
  border-radius: 8px;
  padding: 20px;
  margin-top: 24px;
}

.tips-title {
  font-size: 16px;
  font-weight: bold;
  color: #e6a23c;
  margin: 0 0 12px 0;
}

.tips-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.tips-list li {
  font-size: 14px;
  color: #606266;
  margin-bottom: 8px;
  line-height: 1.6;
}

.tips-list li:last-child {
  margin-bottom: 0;
}

.tips-list li::before {
  content: '• ';
  color: #e6a23c;
  font-weight: bold;
}

.package-list {
  padding: 16px 0;
}

.package-item-card {
  cursor: pointer;
  transition: all 0.3s;
  margin-bottom: 16px;
  border: 2px solid transparent;
}

.package-item-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
  border-color: #409eff;
}

.package-item-content {
  display: flex;
  gap: 16px;
  padding: 16px;
}

.package-item-icon {
  font-size: 64px;
  flex-shrink: 0;
}

.package-item-info {
  flex: 1;
}

.package-item-name {
  font-size: 18px;
  font-weight: bold;
  color: #303133;
  margin: 0 0 8px 0;
}

.package-item-desc {
  font-size: 14px;
  color: #909399;
  margin: 0 0 12px 0;
}

.package-item-list {
  list-style: none;
  padding: 0;
  margin: 0 0 16px 0;
}

.package-item-list li {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #606266;
  margin-bottom: 6px;
}

.package-item-list li:last-child {
  margin-bottom: 0;
}

.package-item-price {
  display: flex;
  align-items: center;
  gap: 12px;
}

.package-item-price .current-price {
  font-size: 24px;
  font-weight: bold;
  color: #f56c6c;
}

.package-item-price .original-price {
  font-size: 14px;
  color: #909399;
  text-decoration: line-through;
}

@media (max-width: 768px) {
  .pay-success {
    padding: 10px;
  }

  .success-header {
    padding: 20px 0;
  }

  .success-title {
    font-size: 22px;
  }

  .action-buttons {
    flex-wrap: wrap;
  }

  .action-buttons .el-button {
    flex: 1;
    min-width: 120px;
  }

  .package-cards {
    grid-template-columns: 1fr;
  }

  .package-item-content {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }

  .package-item-list li {
    justify-content: center;
  }

  .package-item-price {
    justify-content: center;
  }
}
</style>
