<template>
  <view class="address-container">
    <view class="address-list">
      <view v-for="address in addresses" :key="address.id" class="address-item">
        <view class="address-content" @click="handleSelectAddress(address)">
          <view class="address-header">
            <text class="receiver-name">{{ address.receiverName }}</text>
            <text class="receiver-phone">{{ address.receiverPhone }}</text>
            <u-tag v-if="address.isDefault" text="默认" type="primary" size="mini" />
          </view>
          <text class="address-detail">
            {{ address.province }}{{ address.city }}{{ address.district }}{{ address.detailAddress }}
          </text>
        </view>
        <view class="address-actions">
          <view class="action-item" @click="handleSetDefault(address)">
            <u-icon :name="address.isDefault ? 'checkmark-circle-fill' : 'circle'" :color="address.isDefault ? '#667eea' : '#999'" />
            <text>默认</text>
          </view>
          <view class="action-item" @click="handleEditAddress(address)">
            <u-icon name="edit-pen" color="#999" />
            <text>编辑</text>
          </view>
          <view class="action-item" @click="handleDeleteAddress(address)">
            <u-icon name="trash" color="#ff4d4f" />
            <text>删除</text>
          </view>
        </view>
      </view>
    </view>

    <view class="empty" v-if="addresses.length === 0">
      <u-empty text="还没有添加地址" />
    </view>

    <view class="add-button">
      <u-button type="primary" text="添加地址" @click="handleAddAddress" icon="plus" />
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useUserdataStore } from '@/stores/userdata'
import { showConfirm, showToast, navigateTo } from '@/utils/index'
import type { Address } from '@/types'

const userdataStore = useUserdataStore()

const addresses = ref<Address[]>([])

onMounted(async () => {
  await fetchAddresses()
})

async function fetchAddresses() {
  try {
    addresses.value = await userdataStore.fetchAddresses()
  } catch (error) {
    console.error('fetchAddresses error:', error)
  }
}

function handleSelectAddress(address: Address) {
  // 如果是从选择地址页面进来的，返回选中的地址
  // const pages = getCurrentPages()
  // const prevPage = pages[pages.length - 2]
  // if (prevPage && prevPage.$vm && prevPage.$vm.onAddressSelected) {
  //   prevPage.$vm.onAddressSelected(address)
  //   navigateBack()
  // }
}

async function handleSetDefault(address: Address) {
  if (address.isDefault) return

  try {
    await userdataStore.setDefaultAddress(address.id)
    showToast('设置成功', 'success')
  } catch (error) {
    console.error('handleSetDefault error:', error)
  }
}

function handleEditAddress(address: Address) {
  navigateTo(`/pages/user/address-edit?id=${address.id}`)
}

async function handleDeleteAddress(address: Address) {
  const confirmed = await showConfirm('确定要删除该地址吗？')
  if (!confirmed) return

  try {
    await userdataStore.deleteAddress(address.id)
    showToast('删除成功', 'success')
  } catch (error) {
    console.error('handleDeleteAddress error:', error)
  }
}

function handleAddAddress() {
  navigateTo('/pages/user/address-edit')
}
</script>

<style lang="scss" scoped>
.address-container {
  min-height: 100vh;
  background: #f8f8f8;
  padding-bottom: 120rpx;
}

.address-list {
  .address-item {
    background: #fff;
    margin-bottom: 20rpx;

    .address-content {
      padding: 30rpx;
      border-bottom: 1rpx solid #f0f0f0;

      .address-header {
        display: flex;
        align-items: center;
        gap: 16rpx;
        margin-bottom: 16rpx;

        .receiver-name {
          font-size: 30rpx;
          font-weight: bold;
          color: #333;
        }

        .receiver-phone {
          font-size: 26rpx;
          color: #666;
        }
      }

      .address-detail {
        font-size: 26rpx;
        color: #666;
        line-height: 1.6;
      }
    }

    .address-actions {
      display: flex;
      padding: 20rpx 30rpx;
      gap: 40rpx;

      .action-item {
        display: flex;
        align-items: center;
        gap: 8rpx;
        font-size: 24rpx;
        color: #666;
      }
    }
  }
}

.empty {
  padding: 100rpx 0;
}

.add-button {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 20rpx 30rpx;
  background: #fff;
  box-shadow: 0 -2rpx 10rpx rgba(0, 0, 0, 0.05);
}
</style>
