<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ShoppingCart, Star, StarFilled, User, Phone, Location, WarningFilled, Clock, DocumentChecked } from '@element-plus/icons-vue'
import ProductTypeTag from '@/components/ProductTypeTag.vue'
import ImageGallery from '@/components/ImageGallery.vue'
import VideoPlayer from '@/components/VideoPlayer.vue'
import {
  getProductById,
  addToCart,
  createOrder,
  getAddresses,
  getMerchantInfo,
  getProductReviews,
  addProductFavorite,
  removeProductFavorite,
  checkProductFavorite,
  type Product,
  type Review
} from '@/api/user'

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const product = ref<Product | null>(null)
const merchant = ref<any>(null)
const quantity = ref(1)
const activeTab = ref('description')
const addresses = ref<any[]>([])
const selectedAddressId = ref<number | null>(null)
const buyDialogVisible = ref(false)
const reviews = ref<Review[]>([])
const isFavorited = ref(false)
const favoriteLoading = ref(false)

const selectedSpec = ref('')
const selectedSize = ref('')
const customFieldValue = ref('')
const prescriptionImage = ref('')
const prescriptionUploading = ref(false)

const specs = ref([
  { label: '默认规格', value: 'default' },
  { label: '大号', value: 'large' },
  { label: '小号', value: 'small' }
])

const isLivePet = computed(() => product.value?.type === 'live_pet')
const isNearExpiry = computed(() => product.value?.isNearExpiry)
const isPrescriptionRequired = computed(() => product.value?.prescriptionRequired)
const hasSizeOptions = computed(() => {
  return product.value?.sizeOptions && JSON.parse(product.value.sizeOptions || '[]').length > 0
})
const hasCustomFields = computed(() => {
  return product.value?.customFields && JSON.parse(product.value.customFields || '[]').length > 0
})
const sizeOptions = computed(() => {
  if (!product.value?.sizeOptions) return []
  try {
    return JSON.parse(product.value.sizeOptions)
  } catch {
    return []
  }
})
const customFields = computed(() => {
  if (!product.value?.customFields) return []
  try {
    return JSON.parse(product.value.customFields)
  } catch {
    return []
  }
})

const filteredActualPhotos = computed(() => {
  if (!product.value?.actualPhotos) return []
  return product.value.actualPhotos.filter((p: string) => p && p.trim() !== '')
})

const averageRating = computed(() => {
  if (reviews.value.length === 0) return 0
  const sum = reviews.value.reduce((acc, r) => acc + (r.rating || 0), 0)
  return (sum / reviews.value.length).toFixed(1)
})

const canPurchase = computed(() => {
  if (!product.value || product.value.stock <= 0) return false
  if (isPrescriptionRequired.value && !prescriptionImage.value) return false
  if (hasCustomFields.value && !customFieldValue.value) return false
  return true
})

const purchaseButtonText = computed(() => {
  if (!product.value || product.value.stock <= 0) return '缺货'
  if (isPrescriptionRequired.value && !prescriptionImage.value) return '请上传处方'
  if (hasCustomFields.value && !customFieldValue.value) return '请填写定制信息'
  return '立即购买'
})

const fetchProduct = async () => {
  const id = Number(route.params.id)
  if (isNaN(id)) {
    ElMessage.error('无效的商品 ID')
    return
  }
  loading.value = true
  try {
    const res = await getProductById(id)
    // request.ts拦截器已解包，res直接是数据对象
    product.value = res
    if (product.value.stock > 0) {
      quantity.value = 1
    }
    if (product.value.merchantId) {
      fetchMerchantInfo(product.value.merchantId)
    }
    fetchProductReviews(id)
    checkFavoriteStatus(id)
  } catch {
    ElMessage.error('获取商品详情失败')
  } finally {
    loading.value = false
  }
}

const fetchMerchantInfo = async (merchantId: number) => {
  try {
    const res = await getMerchantInfo(merchantId)
    // request.ts拦截器已解包，res直接是数据对象
    merchant.value = res
  } catch {
    merchant.value = null
  }
}

const fetchProductReviews = async (productId: number) => {
  try {
    const res = await getProductReviews(productId)
    // request.ts拦截器已解包，res直接是数据数组
    reviews.value = res || []
  } catch {
    reviews.value = []
  }
}

const checkFavoriteStatus = async (productId: number) => {
  try {
    const res = await checkProductFavorite(productId)
    // request.ts拦截器已解包，res直接是数据对象
    isFavorited.value = (res as any)?.isFavorited || false
  } catch {
    isFavorited.value = false
  }
}

const fetchAddresses = async () => {
  try {
    const res = await getAddresses()
    // request.ts拦截器已解包，res直接是数据数组
    addresses.value = res || []
    if (addresses.value.length > 0) {
      selectedAddressId.value = addresses.value[0].id
    }
  } catch {
    addresses.value = []
  }
}

const handleAddToCart = async () => {
  if (!product.value) return
  if (!canPurchase.value) {
    ElMessage.warning(purchaseButtonText.value)
    return
  }
  try {
    await addToCart({ productId: product.value.id, quantity: quantity.value })
    ElMessage.success('已加入购物车')
  } catch {
    ElMessage.error('加入购物车失败')
  }
}

const handleBuyNow = () => {
  if (!canPurchase.value) {
    ElMessage.warning(purchaseButtonText.value)
    return
  }
  fetchAddresses()
  buyDialogVisible.value = true
}

const handleCreateOrder = async () => {
  if (!product.value || !selectedAddressId.value) {
    ElMessage.warning('请选择收货地址')
    return
  }
  try {
    await createOrder({
      productId: product.value.id,
      addressId: selectedAddressId.value,
      quantity: quantity.value
    })
    ElMessage.success('订单创建成功')
    buyDialogVisible.value = false
    router.push('/user/orders')
  } catch {
    ElMessage.error('创建订单失败')
  }
}

const handleToggleFavorite = async () => {
  if (!product.value) return
  favoriteLoading.value = true
  try {
    if (isFavorited.value) {
      await removeProductFavorite(product.value.id)
      isFavorited.value = false
      ElMessage.success('已取消收藏')
    } else {
      await addProductFavorite(product.value.id)
      isFavorited.value = true
      ElMessage.success('收藏成功')
    }
  } catch {
    ElMessage.error('操作失败')
  } finally {
    favoriteLoading.value = false
  }
}

const handlePrescriptionUpload = async (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return

  if (file.size > 5 * 1024 * 1024) {
    ElMessage.error('图片大小不能超过 5MB')
    return
  }

  prescriptionUploading.value = true
  try {
    const reader = new FileReader()
    reader.onload = (e) => {
      prescriptionImage.value = e.target?.result as string
      prescriptionUploading.value = false
      ElMessage.success('处方上传成功')
    }
    reader.readAsDataURL(file)
  } catch {
    prescriptionUploading.value = false
    ElMessage.error('处方上传失败')
  }
}

const getStarArray = (rating: number) => {
  return Array.from({ length: 5 }, (_, i) => i < rating)
}

const getCategoryPath = () => {
  if (!product.value?.category) return []
  return product.value.category.split('>')
}

onMounted(() => {
  fetchProduct()
})
</script>

<template>
  <div class="product-detail">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/user/shop' }">宠物商店</el-breadcrumb-item>
      <el-breadcrumb-item
        v-for="(category, index) in getCategoryPath()"
        :key="index"
      >
        {{ category }}
      </el-breadcrumb-item>
      <el-breadcrumb-item>商品详情</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card v-loading="loading" class="product-card">
      <div v-if="product" class="product-content">
        <el-row :gutter="40">
          <el-col :xs="24" :sm="24" :md="10">
            <el-image
              :src="product.image || 'https://placeholder.com/400x400'"
              fit="cover"
              class="product-image"
              :preview-src-list="[product.image || 'https://placeholder.com/400x400']"
            />
          </el-col>
          <el-col :xs="24" :sm="24" :md="14">
            <div class="product-info">
              <div class="product-header">
                <h2 class="product-name">{{ product.name }}</h2>
                <div class="header-actions">
                  <ProductTypeTag v-if="product.type" :type="product.type" />
                  <el-button
                    :type="isFavorited ? 'danger' : 'default'"
                    :icon="isFavorited ? StarFilled : Star"
                    :loading="favoriteLoading"
                    @click="handleToggleFavorite"
                  >
                    {{ isFavorited ? '已收藏' : '收藏' }}
                  </el-button>
                </div>
              </div>

              <div class="special-attributes-bar" v-if="isNearExpiry || isPrescriptionRequired || product.secondHandCondition">
                <el-tag v-if="isNearExpiry" type="warning" size="small" :icon="Clock">
                  临期商品
                </el-tag>
                <el-tag v-if="isPrescriptionRequired" type="danger" size="small" :icon="FileChecked">
                  处方商品
                </el-tag>
                <el-tag v-if="product.secondHandCondition" type="info" size="small">
                  二手商品 - {{ product.secondHandCondition }}
                </el-tag>
              </div>

              <div class="product-price-row">
                <span class="product-price">¥{{ product.price }}</span>
                <span class="product-stock" :class="{ 'low-stock': product.stock < 10 }">
                  库存：{{ product.stock }}
                </span>
              </div>

              <div class="product-rating" v-if="reviews.length > 0">
                <el-rate :model-value="Number(averageRating)" disabled show-score text-color="#ff9900" />
                <span class="review-count">({{ reviews.length }}条评价)</span>
              </div>

              <div class="product-merchant" v-if="merchant">
                <div class="merchant-header">
                  <el-icon><User /></el-icon>
                  <span class="merchant-name">{{ merchant.name || '未知商家' }}</span>
                </div>
                <div class="merchant-info">
                  <div class="info-item">
                    <el-icon><Star /></el-icon>
                    <span>评分：{{ merchant.rating || '暂无' }}</span>
                  </div>
                  <div class="info-item">
                    <el-icon><Location /></el-icon>
                    <span>{{ merchant.address || '暂无地址' }}</span>
                  </div>
                  <div class="info-item">
                    <el-icon><Phone /></el-icon>
                    <span>{{ merchant.phone || '暂无联系方式' }}</span>
                  </div>
                </div>
              </div>

              <p class="product-description">{{ product.description || '暂无描述' }}</p>

              <div class="size-selector" v-if="hasSizeOptions">
                <span class="size-label">尺码:</span>
                <el-radio-group v-model="selectedSize" size="default">
                  <el-radio-button
                    v-for="size in sizeOptions"
                    :key="size"
                    :value="size"
                  >
                    {{ size }}
                  </el-radio-button>
                </el-radio-group>
              </div>

              <div class="custom-field-input" v-if="hasCustomFields">
                <span class="custom-label">{{ customFields[0]?.label || '定制信息' }}:</span>
                <el-input
                  v-model="customFieldValue"
                  placeholder="请输入定制内容"
                  maxlength="50"
                  show-word-limit
                />
              </div>

              <div class="prescription-upload" v-if="isPrescriptionRequired">
                <el-alert
                  title="处方药提示"
                  description="根据相关规定，购买处方药需要上传兽医处方。请上传清晰的处方照片或扫描件。"
                  type="warning"
                  :closable="false"
                  show-icon
                />
                <div class="upload-area" style="margin-top: 12px">
                  <input
                    type="file"
                    accept="image/*"
                    @change="handlePrescriptionUpload"
                    style="display: none"
                    id="prescription-upload"
                  />
                  <label for="prescription-upload" class="upload-btn">
                    <el-button :loading="prescriptionUploading" icon="Upload">
                      {{ prescriptionImage ? '重新上传处方' : '上传处方' }}
                    </el-button>
                  </label>
                  <div v-if="prescriptionImage" class="prescription-preview">
                    <el-image
                      :src="prescriptionImage"
                      fit="cover"
                      style="width: 150px; height: 150px; border-radius: 8px;"
                      :preview-src-list="[prescriptionImage]"
                    />
                  </div>
                </div>
              </div>

              <div class="quantity-row">
                <span class="quantity-label">数量:</span>
                <el-input-number
                  v-model="quantity"
                  :min="1"
                  :max="product.stock"
                  :disabled="product.stock === 0"
                />
              </div>

              <div class="action-buttons">
                <el-button
                  type="primary"
                  size="large"
                  :disabled="!canPurchase"
                  @click="handleBuyNow"
                >
                  {{ purchaseButtonText }}
                </el-button>
                <el-button
                  size="large"
                  :disabled="!canPurchase"
                  @click="handleAddToCart"
                >
                  <el-icon style="margin-right: 4px"><ShoppingCart /></el-icon>
                  加入购物车
                </el-button>
              </div>
            </div>
          </el-col>
        </el-row>
      </div>

      <el-empty v-else description="商品不存在" />
    </el-card>

    <el-card class="detail-tabs">
      <el-tabs v-model="activeTab">
        <el-tab-pane label="商品介绍" name="description">
          <div v-if="isLivePet" class="live-pet-detail">
            <el-divider content-position="left">基本信息</el-divider>
            <div class="info-grid">
              <div v-if="product.petBreed" class="info-item">
                <span class="label">品种:</span>
                <span class="value">{{ product.petBreed }}</span>
              </div>
              <div v-if="product.petGender" class="info-item">
                <span class="label">性别:</span>
                <span class="value">{{ product.petGender === 'male' ? '公' : '母' }}</span>
              </div>
              <div v-if="product.birthDate" class="info-item">
                <span class="label">出生日期:</span>
                <span class="value">{{ product.birthDate }}</span>
              </div>
              <div v-if="product.weight !== undefined && product.weight !== null" class="info-item">
                <span class="label">体重:</span>
                <span class="value">{{ product.weight }} kg</span>
              </div>
              <div v-if="product.coatColor" class="info-item">
                <span class="label">毛色:</span>
                <span class="value">{{ product.coatColor }}</span>
              </div>
              <div v-if="product.coatPattern" class="info-item">
                <span class="label">花纹:</span>
                <span class="value">{{ product.coatPattern }}</span>
              </div>
            </div>

            <div v-if="product.appearanceDescription" class="detail-section">
              <el-divider content-position="left">品相描述</el-divider>
              <p>{{ product.appearanceDescription }}</p>
            </div>

            <div v-if="product.bloodlineGrade" class="detail-section">
              <el-divider content-position="left">血统等级</el-divider>
              <p>{{ product.bloodlineGrade }}</p>
            </div>

            <div v-if="product.parentInfo" class="detail-section">
              <el-divider content-position="left">父母信息</el-divider>
              <p>{{ product.parentInfo }}</p>
            </div>

            <div class="detail-section">
              <el-divider content-position="left">健康记录</el-divider>
              <div v-if="product.vaccinationRecords" class="health-item">
                <h4>疫苗记录</h4>
                <p>{{ product.vaccinationRecords }}</p>
              </div>
              <div v-if="product.dewormingRecords" class="health-item">
                <h4>驱虫记录</h4>
                <p>{{ product.dewormingRecords }}</p>
              </div>
              <div v-if="product.quarantineCertificate" class="health-item">
                <h4>检疫证明</h4>
                <p>{{ product.quarantineCertificate }}</p>
              </div>
              <div v-if="product.chipNumber" class="health-item">
                <h4>芯片编号</h4>
                <p>{{ product.chipNumber }}</p>
              </div>
              <div v-if="product.neutered !== undefined" class="health-item">
                <h4>是否绝育</h4>
                <p>{{ product.neutered ? '已绝育' : '未绝育' }}</p>
              </div>
            </div>

            <div v-if="filteredActualPhotos.length > 0" class="photo-gallery">
              <el-divider content-position="left">实拍图片</el-divider>
              <ImageGallery :images="filteredActualPhotos" />
            </div>

            <div v-if="product.shortVideoUrl" class="video-section">
              <el-divider content-position="left">短视频</el-divider>
              <VideoPlayer :video-url="product.shortVideoUrl" />
            </div>

            <div v-if="product.detailedDescription" class="detail-section">
              <el-divider content-position="left">详细介绍</el-divider>
              <div class="detailed-text">{{ product.detailedDescription }}</div>
            </div>

            <div v-if="product.deliveryMethod" class="detail-section">
              <el-divider content-position="left">交付方式</el-divider>
              <p>{{ product.deliveryMethod === 'logistics' ? '物流配送' : '到店自提' }}</p>
            </div>
          </div>

          <div v-else class="description-content">
            <p>{{ product?.description || '暂无商品介绍' }}</p>
          </div>
        </el-tab-pane>
        <el-tab-pane label="评价列表" name="reviews">
          <div v-if="reviews.length > 0" class="reviews-list">
            <div class="rating-summary">
              <div class="rating-score">{{ averageRating }}</div>
              <div class="rating-info">
                <el-rate :model-value="Number(averageRating)" disabled text-color="#ff9900" />
                <span>{{ reviews.length }}条评价</span>
              </div>
            </div>
            <el-divider />
            <div v-for="review in reviews" :key="review.id" class="review-item">
              <div class="review-header">
                <div class="review-user-info">
                  <el-avatar :size="40">{{ review.userName?.charAt(0) || 'U' }}</el-avatar>
                  <div class="user-detail">
                    <span class="review-user">{{ review.userName || '匿名用户' }}</span>
                    <div class="review-rating">
                      <el-icon
                        v-for="(isFilled, index) in getStarArray(review.rating || 0)"
                        :key="index"
                        :color="isFilled ? '#f56c6c' : '#dcdfe6'"
                      >
                        <Star />
                      </el-icon>
                    </div>
                  </div>
                </div>
                <span class="review-time">{{ review.createTime }}</span>
              </div>
              <p class="review-content">{{ review.comment || '暂无评价内容' }}</p>
            </div>
          </div>
          <el-empty v-else description="暂无评价" />
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <el-dialog v-model="buyDialogVisible" title="确认订单" width="500px">
      <el-form label-width="80px">
        <el-form-item label="商品">
          <span>{{ product?.name }}</span>
        </el-form-item>
        <el-form-item label="规格" v-if="selectedSize">
          <span>{{ selectedSize }}</span>
        </el-form-item>
        <el-form-item label="定制信息" v-if="customFieldValue">
          <span>{{ customFieldValue }}</span>
        </el-form-item>
        <el-form-item label="购买数量">
          <span>{{ quantity }}</span>
        </el-form-item>
        <el-form-item label="单价">
          <span class="price">¥{{ product?.price }}</span>
        </el-form-item>
        <el-form-item label="总价">
          <span class="total-price">¥{{ ((product?.price || 0) * quantity).toFixed(2) }}</span>
        </el-form-item>
        <el-form-item label="收货地址" required>
          <el-select v-model="selectedAddressId" placeholder="请选择收货地址" style="width: 100%">
            <el-option
              v-for="addr in addresses"
              :key="addr.id"
              :label="`${addr.contactName} ${addr.phone} ${addr.province}${addr.city}${addr.district}${addr.detailAddress}`"
              :value="addr.id"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="buyDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleCreateOrder">确认下单</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.product-detail {
  max-width: 1200px;
  margin: 0 auto;
}

.product-card {
  margin-top: 20px;
}

.product-content {
  padding: 20px;
}

.product-image {
  width: 100%;
  height: 400px;
  border-radius: 8px;
}

.product-info {
  padding: 10px 0;
}

.product-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.product-name {
  margin: 0;
  font-size: 24px;
  font-weight: bold;
}

.special-attributes-bar {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.product-price-row {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 16px;
}

.product-price {
  color: #f56c6c;
  font-size: 28px;
  font-weight: bold;
}

.product-stock {
  color: #909399;
  font-size: 14px;
}

.product-stock.low-stock {
  color: #e6a23c;
  font-weight: bold;
}

.product-rating {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
}

.review-count {
  color: #909399;
  font-size: 14px;
}

.product-merchant {
  background: #f5f7fa;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 16px;
}

.merchant-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.merchant-name {
  font-weight: bold;
  color: #303133;
}

.merchant-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #606266;
  font-size: 14px;
}

.product-description {
  color: #606266;
  font-size: 14px;
  line-height: 1.6;
  margin-bottom: 24px;
}

.size-selector,
.custom-field-input {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
}

.size-label,
.custom-label {
  color: #606266;
  font-size: 14px;
  min-width: 60px;
}

.prescription-upload {
  margin-bottom: 20px;
}

.upload-area {
  display: flex;
  align-items: center;
  gap: 12px;
}

.prescription-preview {
  margin-left: 12px;
}

.quantity-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 24px;
}

.quantity-label {
  color: #606266;
  font-size: 14px;
}

.action-buttons {
  display: flex;
  gap: 16px;
}

.detail-tabs {
  margin-top: 20px;
}

.description-content {
  padding: 20px;
  color: #606266;
  line-height: 1.8;
}

.reviews-list {
  padding: 10px 0;
}

.rating-summary {
  display: flex;
  align-items: center;
  gap: 16px;
}

.rating-score {
  font-size: 48px;
  font-weight: bold;
  color: #f56c6c;
}

.rating-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  color: #909399;
}

.review-item {
  padding: 16px 0;
  border-bottom: 1px solid #ebeef5;
}

.review-item:last-child {
  border-bottom: none;
}

.review-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
}

.review-user-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-detail {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.review-user {
  font-weight: bold;
  color: #303133;
}

.review-rating {
  display: flex;
  gap: 2px;
}

.review-content {
  color: #606266;
  font-size: 14px;
  margin: 8px 0;
  line-height: 1.6;
}

.review-time {
  color: #909399;
  font-size: 12px;
}

.price {
  color: #606266;
}

.total-price {
  color: #f56c6c;
  font-size: 18px;
  font-weight: bold;
}

@media (max-width: 768px) {
  .product-header {
    flex-direction: column;
    gap: 12px;
  }

  .product-name {
    margin-right: 0;
  }

  .action-buttons {
    flex-direction: column;
  }

  .action-buttons .el-button {
    width: 100%;
  }
}

.live-pet-detail {
  padding: 20px;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
  margin-bottom: 20px;
}

.info-item {
  display: flex;
  gap: 8px;
}

.info-item .label {
  color: #909399;
  font-weight: bold;
  white-space: nowrap;
}

.info-item .value {
  color: #303133;
}

.detail-section {
  margin-bottom: 24px;
}

.detail-section p {
  color: #606266;
  line-height: 1.8;
  margin-top: 12px;
}

.health-item {
  margin-bottom: 16px;
}

.health-item h4 {
  margin: 0 0 8px 0;
  color: #303133;
  font-size: 14px;
  font-weight: bold;
}

.health-item p {
  margin: 0;
  color: #606266;
  line-height: 1.6;
  padding-left: 12px;
  border-left: 3px solid #409eff;
}

.photo-gallery {
  margin-bottom: 24px;
}

.photo-gallery :deep(.el-carousel__item) {
  background: #f5f7fa;
  display: flex;
  align-items: center;
  justify-content: center;
}

.video-section {
  margin-bottom: 24px;
}

.video-container {
  width: 100%;
  margin-top: 12px;
  border-radius: 8px;
  overflow: hidden;
  background: #000;
}

.video-player {
  width: 100%;
  max-height: 400px;
  display: block;
}

.detailed-text {
  color: #606266;
  line-height: 1.8;
  white-space: pre-wrap;
  word-break: break-word;
}
</style>
