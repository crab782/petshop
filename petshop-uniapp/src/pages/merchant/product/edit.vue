<template>
  <view class="product-edit">
    <van-cell-group inset>
      <van-field v-model="form.name" label="商品名称" placeholder="请输入商品名称" required />
      <van-field v-model="form.description" label="商品描述" type="textarea" placeholder="请输入商品描述" autosize />
      <van-field v-model="form.price" label="商品价格" type="digit" placeholder="请输入价格" required>
        <template #button>
          <text>元</text>
        </template>
      </van-field>
      <van-field v-model="form.stock" label="库存数量" type="digit" placeholder="请输入库存" required />
      <van-field v-model="form.category" label="商品分类" placeholder="请选择分类" readonly is-link @click="showCategoryPicker = true" />
      <van-cell title="商品类型">
        <template #right-icon>
          <van-radio-group v-model="form.type" direction="horizontal">
            <van-radio name="pet_supplies">宠物周边</van-radio>
            <van-radio name="live_pet">活体宠物</van-radio>
          </van-radio-group>
        </template>
      </van-cell>
      <van-cell title="交易模式">
        <template #right-icon>
          <van-radio-group v-model="form.tradeMode" direction="horizontal">
            <van-radio name="retail">零售</van-radio>
            <van-radio name="wholesale">批发</van-radio>
            <van-radio name="auction">拍卖</van-radio>
          </van-radio-group>
        </template>
      </van-cell>
    </van-cell-group>

    <van-cell-group inset title="特殊属性">
      <van-cell title="临期商品">
        <template #right-icon>
          <van-switch v-model="form.isNearExpiry" size="48rpx" />
        </template>
      </van-cell>
      <van-cell title="处方商品">
        <template #right-icon>
          <van-switch v-model="form.prescriptionRequired" size="48rpx" />
        </template>
      </van-cell>
    </van-cell-group>

    <van-cell-group inset title="商品图片">
      <view class="image-upload">
        <view v-if="form.image" class="image-preview">
          <image :src="form.image" mode="aspectFill" class="preview-img" />
          <view class="delete-btn" @click="form.image = ''">
            <van-icon name="cross" size="32rpx" color="#fff" />
          </view>
        </view>
        <view v-else class="upload-btn" @click="chooseImage">
          <van-icon name="plus" size="48rpx" color="#999" />
          <text class="upload-text">上传图片</text>
        </view>
      </view>
    </van-cell-group>

    <view class="form-actions">
      <van-button type="primary" block round :loading="saving" @click="handleSave">保存商品</van-button>
    </view>

    <van-popup v-model:show="showCategoryPicker" round position="bottom">
      <van-picker
        title="选择分类"
        :columns="categoryOptions"
        @confirm="onCategoryConfirm"
        @cancel="showCategoryPicker = false"
      />
    </van-popup>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

const productId = ref<number | null>(null)
const saving = ref(false)
const showCategoryPicker = ref(false)

const form = ref({
  name: '',
  description: '',
  price: '',
  stock: '',
  category: '',
  categoryId: null as number | null,
  type: 'pet_supplies',
  tradeMode: 'retail',
  isNearExpiry: false,
  prescriptionRequired: false,
  image: ''
})

const categoryOptions = [
  '宠物食品',
  '宠物用品',
  '宠物玩具',
  '宠物服饰',
  '宠物保健',
  '活体宠物'
]

const onCategoryConfirm = ({ selectedOptions }: any) => {
  form.value.category = selectedOptions[0]?.text || selectedOptions[0]
  showCategoryPicker.value = false
}

const chooseImage = () => {
  uni.chooseImage({
    count: 1,
    sizeType: ['compressed'],
    sourceType: ['album', 'camera'],
    success: (res) => {
      form.value.image = res.tempFilePaths[0]
    }
  })
}

const handleSave = async () => {
  if (!form.value.name || !form.value.price || !form.value.stock) {
    uni.showToast({ title: '请填写必填项', icon: 'none' })
    return
  }

  saving.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 800))
    uni.showToast({ title: productId.value ? '更新成功' : '添加成功', icon: 'success' })
    setTimeout(() => {
      uni.navigateBack()
    }, 1500)
  } catch (error) {
    uni.showToast({ title: '保存失败', icon: 'none' })
  } finally {
    saving.value = false
  }
}

const loadProduct = async (id: number) => {
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    form.value = {
      name: '测试商品',
      description: '这是一个测试商品描述',
      price: '199',
      stock: '50',
      category: '宠物食品',
      categoryId: 1,
      type: 'pet_supplies',
      tradeMode: 'retail',
      isNearExpiry: false,
      prescriptionRequired: false,
      image: ''
    }
  } catch (error) {
    console.error('加载商品失败:', error)
  }
}

onMounted(() => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const id = (currentPage as any).options?.id
  if (id) {
    productId.value = Number(id)
    loadProduct(productId.value)
  }
})
</script>

<style scoped lang="scss">
.product-edit {
  min-height: 100vh;
  background: #f7f8fa;
  padding-bottom: 120rpx;
}

:deep(.van-cell-group) {
  margin: 20rpx 0;
}

.image-upload {
  padding: 20rpx;
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;
}

.image-preview {
  position: relative;
  width: 200rpx;
  height: 200rpx;
}

.preview-img {
  width: 100%;
  height: 100%;
  border-radius: 12rpx;
}

.delete-btn {
  position: absolute;
  top: -16rpx;
  right: -16rpx;
  width: 40rpx;
  height: 40rpx;
  border-radius: 50%;
  background: #ee0a24;
  display: flex;
  align-items: center;
  justify-content: center;
}

.upload-btn {
  width: 200rpx;
  height: 200rpx;
  border-radius: 12rpx;
  border: 2rpx dashed #ddd;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12rpx;
}

.upload-text {
  font-size: 24rpx;
  color: #999;
}

.form-actions {
  padding: 30rpx;
}
</style>
