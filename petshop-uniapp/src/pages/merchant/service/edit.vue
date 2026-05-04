<template>
  <view class="service-edit">
    <van-cell-group inset>
      <van-field v-model="form.name" label="服务名称" placeholder="请输入服务名称" required />
      <van-field v-model="form.description" label="服务描述" type="textarea" placeholder="请输入服务描述" autosize />
      <van-field v-model="form.price" label="服务价格" type="digit" placeholder="请输入价格" required>
        <template #button>
          <text>元</text>
        </template>
      </van-field>
      <van-field v-model="form.duration" label="服务时长" type="digit" placeholder="请输入时长" required>
        <template #button>
          <text>分钟</text>
        </template>
      </van-field>
      <van-field v-model="form.category" label="服务类型" placeholder="请选择类型" readonly is-link @click="showCategoryPicker = true" />
    </van-cell-group>

    <van-cell-group inset title="服务图片">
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
      <van-button type="primary" block round :loading="saving" @click="handleSave">保存服务</van-button>
    </view>

    <van-popup v-model:show="showCategoryPicker" round position="bottom">
      <van-picker
        title="选择类型"
        :columns="categoryOptions"
        @confirm="onCategoryConfirm"
        @cancel="showCategoryPicker = false"
      />
    </van-popup>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

const serviceId = ref<number | null>(null)
const saving = ref(false)
const showCategoryPicker = ref(false)

const form = ref({
  name: '',
  description: '',
  price: '',
  duration: '',
  category: '',
  image: ''
})

const categoryOptions = ['美容', '健康', '寄养', '饮食', '接送', '训练']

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
  if (!form.value.name || !form.value.price || !form.value.duration) {
    uni.showToast({ title: '请填写必填项', icon: 'none' })
    return
  }

  saving.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 800))
    uni.showToast({ title: serviceId.value ? '更新成功' : '添加成功', icon: 'success' })
    setTimeout(() => {
      uni.navigateBack()
    }, 1500)
  } catch (error) {
    uni.showToast({ title: '保存失败', icon: 'none' })
  } finally {
    saving.value = false
  }
}

const loadService = async (id: number) => {
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    form.value = {
      name: '宠物美容',
      description: '专业宠物美容服务，包含洗澡、修剪、造型等',
      price: '99',
      duration: '60',
      category: '美容',
      image: ''
    }
  } catch (error) {
    console.error('加载服务失败:', error)
  }
}

onMounted(() => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const id = (currentPage as any).options?.id
  if (id) {
    serviceId.value = Number(id)
    loadService(serviceId.value)
  }
})
</script>

<style scoped lang="scss">
.service-edit {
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
