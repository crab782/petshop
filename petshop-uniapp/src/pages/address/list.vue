<template>
  <view class="page">
    <view v-if="loading" class="loading-wrapper">
      <van-loading />
    </view>

    <view v-else-if="addressList.length === 0" class="empty-wrapper">
      <van-empty description="暂无收货地址">
        <van-button type="primary" size="small" @click="goToAdd">添加地址</van-button>
      </van-empty>
    </view>

    <view v-else class="address-list">
      <view
        v-for="address in addressList"
        :key="address.id"
        class="address-item"
        @click="handleSelect(address)"
      >
        <view class="address-info">
          <view class="address-header">
            <text class="name">{{ address.contactName }}</text>
            <text class="phone">{{ address.phone }}</text>
            <van-tag v-if="address.isDefault" type="primary" size="small">默认</van-tag>
          </view>
          <text class="address-detail">{{ address.province }}{{ address.city }}{{ address.district }}{{ address.detailAddress }}</text>
        </view>
        <view class="address-actions">
          <van-icon name="edit" @click.stop="goToEdit(address.id)" />
          <van-icon name="delete" color="#ee0a24" @click.stop="handleDelete(address)" />
        </view>
      </view>
    </view>

    <view class="add-btn">
      <van-button type="primary" block @click="goToAdd">新增地址</van-button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getAddresses, deleteAddress } from '@/api/user'
import type { Address } from '@/types'

const loading = ref(false)
const addressList = ref<Address[]>([])

const fetchAddresses = async () => {
  loading.value = true
  try {
    addressList.value = await getAddresses() || []
  } catch (error) {
    console.error('获取地址列表失败:', error)
    uni.showToast({ title: '加载失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

const handleSelect = (address: Address) => {
  const pages = getCurrentPages()
  const prevPage = pages[pages.length - 2]
  if (prevPage && prevPage.route === 'pages/checkout/index') {
    const eventChannel = (prevPage as any).eventChannel
    if (eventChannel) {
      eventChannel.emit('selectAddress', address)
    }
    uni.navigateBack()
  }
}

const goToAdd = () => {
  uni.navigateTo({ url: '/pages/address/edit' })
}

const goToEdit = (id: number) => {
  uni.navigateTo({ url: `/pages/address/edit?id=${id}` })
}

const handleDelete = async (address: Address) => {
  uni.showModal({
    title: '提示',
    content: '确定要删除该地址吗？',
    success: async (res) => {
      if (res.confirm && address.id) {
        try {
          await deleteAddress(address.id)
          uni.showToast({ title: '删除成功', icon: 'success' })
          fetchAddresses()
        } catch (error) {
          uni.showToast({ title: '删除失败', icon: 'none' })
        }
      }
    }
  })
}

onMounted(() => {
  fetchAddresses()
})
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background-color: #f7f8fa;
  padding-bottom: 70px;
}

.loading-wrapper {
  display: flex;
  justify-content: center;
  padding: 50px;
}

.empty-wrapper {
  padding: 50px;
}

.address-list {
  padding: 10px;
}

.address-item {
  background-color: #fff;
  border-radius: 8px;
  padding: 15px;
  margin-bottom: 10px;
}

.address-info {
  margin-bottom: 10px;
}

.address-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}

.name {
  font-size: 16px;
  font-weight: 500;
  color: #333;
}

.phone {
  font-size: 14px;
  color: #666;
}

.address-detail {
  font-size: 14px;
  color: #666;
  line-height: 1.5;
}

.address-actions {
  display: flex;
  justify-content: flex-end;
  gap: 20px;
  padding-top: 10px;
  border-top: 1px solid #f7f8fa;
}

.add-btn {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 10px 15px;
  background-color: #fff;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.05);
}
</style>
