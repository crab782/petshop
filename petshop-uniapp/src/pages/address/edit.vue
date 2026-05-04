<template>
  <view class="page">
    <van-form @submit="handleSubmit">
      <van-cell-group inset>
        <van-field
          v-model="form.contactName"
          name="contactName"
          label="收货人"
          placeholder="请输入收货人姓名"
          :rules="[{ required: true, message: '请输入收货人姓名' }]"
        />
        <van-field
          v-model="form.phone"
          name="phone"
          label="手机号"
          placeholder="请输入手机号"
          :rules="[{ required: true, message: '请输入手机号' }, { pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确' }]"
        />
        <van-field
          v-model="areaText"
          is-link
          readonly
          label="所在地区"
          placeholder="请选择省市区"
          @click="showAreaPicker = true"
          :rules="[{ required: true, message: '请选择地区' }]"
        />
        <van-field
          v-model="form.detailAddress"
          name="detailAddress"
          label="详细地址"
          type="textarea"
          placeholder="请输入详细地址"
          rows="2"
          autosize
          :rules="[{ required: true, message: '请输入详细地址' }]"
        />
        <van-cell title="设为默认" center>
          <template #right-icon>
            <van-switch v-model="form.isDefault" size="20" />
          </template>
        </van-cell>
      </van-cell-group>

      <view class="submit-btn">
        <van-button type="primary" block native-type="submit" :loading="loading">
          保存
        </van-button>
      </view>
    </van-form>

    <van-popup v-model:show="showAreaPicker" position="bottom">
      <van-area
        :area-list="areaList"
        @confirm="onAreaConfirm"
        @cancel="showAreaPicker = false"
      />
    </van-popup>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { getAddresses, addAddress, updateAddress } from '@/api/user'
import type { Address } from '@/types'

const loading = ref(false)
const isEdit = ref(false)
const addressId = ref<number | null>(null)

const form = reactive({
  contactName: '',
  phone: '',
  province: '',
  city: '',
  district: '',
  detailAddress: '',
  isDefault: false
})

const areaText = ref('')
const showAreaPicker = ref(false)

const areaList = {
  province_list: { '110000': '北京市', '120000': '天津市', '310000': '上海市', '440000': '广东省' },
  city_list: { '110100': '北京市', '120100': '天津市', '310100': '上海市', '440100': '广州市', '440300': '深圳市' },
  county_list: { '110101': '东城区', '110102': '西城区', '440103': '荔湾区', '440304': '福田区' }
}

const onAreaConfirm = ({ selectedOptions }: any) => {
  form.province = selectedOptions[0]?.text || ''
  form.city = selectedOptions[1]?.text || ''
  form.district = selectedOptions[2]?.text || ''
  areaText.value = `${form.province} ${form.city} ${form.district}`
  showAreaPicker.value = false
}

const fetchAddress = async (id: number) => {
  loading.value = true
  try {
    const res = await getAddresses()
    const address = res?.find(a => a.id === id)
    if (address) {
      form.contactName = address.contactName
      form.phone = address.phone
      form.province = address.province
      form.city = address.city
      form.district = address.district
      form.detailAddress = address.detailAddress
      form.isDefault = address.isDefault
      areaText.value = `${address.province} ${address.city} ${address.district}`
    }
  } catch (error) {
    console.error('获取地址失败:', error)
    uni.showToast({ title: '加载失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

const handleSubmit = async () => {
  loading.value = true
  try {
    if (isEdit.value && addressId.value) {
      await updateAddress(addressId.value, form)
      uni.showToast({ title: '修改成功', icon: 'success' })
    } else {
      await addAddress(form)
      uni.showToast({ title: '添加成功', icon: 'success' })
    }
    setTimeout(() => {
      uni.navigateBack()
    }, 1000)
  } catch (error) {
    console.error('保存失败:', error)
    uni.showToast({ title: '保存失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const id = (currentPage as any).options?.id

  if (id) {
    isEdit.value = true
    addressId.value = Number(id)
    fetchAddress(addressId.value)
  }
})
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background-color: #f7f8fa;
  padding-bottom: 20px;
}

.submit-btn {
  margin: 20px 15px;
}
</style>
