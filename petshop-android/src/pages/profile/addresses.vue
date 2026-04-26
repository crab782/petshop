<template>
  <div class="addresses-container">
    <van-nav-bar
      title="收货地址"
      left-arrow
      @click-left="goBack"
    />

    <van-address-list
      v-if="addresses.length > 0"
      :list="addressList"
      default-tag-text="默认"
      @edit="onEdit"
      @delete="onDelete"
      @add="onAdd"
    />
    <van-empty v-else description="暂无收货地址" />

    <van-popup
      v-model:show="showEdit"
      position="bottom"
      :style="{ height: '80%' }"
      round
    >
      <van-address-edit
        :area-columns-placeholder="['请选择', '请选择', '请选择']"
        :address-info="currentAddress"
        :is-default="currentAddress.isDefault"
        show-set-default
        show-delete
        @save="onSave"
        @delete="onDeleteConfirm"
        @cancel="showEdit = false"
      />
    </van-popup>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showToast, showConfirmDialog } from 'vant'
import {
  getAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress
} from '@/api/user'
import type { Address } from '@/types'

const router = useRouter()

const addresses = ref<Address[]>([])
const showEdit = ref(false)
const currentAddress = ref<any>({
  isDefault: false
})

const addressList = computed(() => {
  return addresses.value.map((addr) => ({
    id: addr.id,
    name: addr.contactName,
    tel: addr.phone,
    address: `${addr.province}${addr.city}${addr.district}${addr.detailAddress}`,
    isDefault: addr.isDefault,
    province: addr.province,
    city: addr.city,
    district: addr.district,
    detailAddress: addr.detailAddress
  }))
})

const fetchAddresses = async () => {
  try {
    const data = await getAddresses()
    addresses.value = data || []
  } catch (error: any) {
    showToast(error.message || '获取地址列表失败')
  }
}

const onAdd = () => {
  currentAddress.value = {
    isDefault: addresses.value.length === 0
  }
  showEdit.value = true
}

const onEdit = (item: any) => {
  const address = addresses.value.find((addr) => addr.id === item.id)
  if (address) {
    currentAddress.value = {
      id: address.id,
      contactName: address.contactName,
      phone: address.phone,
      province: address.province,
      city: address.city,
      district: address.district,
      detailAddress: address.detailAddress,
      isDefault: address.isDefault
    }
    showEdit.value = true
  }
}

const onSave = async (item: any) => {
  try {
    const addressData = {
      contactName: item.name,
      phone: item.tel,
      province: item.province,
      city: item.city,
      district: item.district,
      detailAddress: item.addressDetail,
      isDefault: item.isDefault
    }

    if (item.id) {
      await updateAddress(item.id, addressData)
      if (item.isDefault) {
        await setDefaultAddress(item.id)
      }
      showToast('修改成功')
    } else {
      const result = await addAddress(addressData)
      if (item.isDefault && result?.id) {
        await setDefaultAddress(result.id)
      }
      showToast('添加成功')
    }

    showEdit.value = false
    await fetchAddresses()
  } catch (error: any) {
    showToast(error.message || '保存失败')
  }
}

const onDelete = (item: any) => {
  showConfirmDialog({
    title: '确认删除',
    message: '确定要删除这个地址吗？',
    confirmButtonColor: '#ee0a24'
  }).then(async () => {
    try {
      await onDeleteConfirm(item)
    } catch (error) {
      showToast('删除失败')
    }
  }).catch(() => {})
}

const onDeleteConfirm = async (item: any) => {
  try {
    await deleteAddress(item.id)
    showToast('删除成功')
    showEdit.value = false
    await fetchAddresses()
  } catch (error: any) {
    showToast(error.message || '删除失败')
  }
}

const goBack = () => {
  router.back()
}

onMounted(() => {
  fetchAddresses()
})
</script>

<style scoped>
.addresses-container {
  min-height: 100vh;
  background-color: #f5f5f5;
}
</style>
