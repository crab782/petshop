<template>
  <van-tabbar
    :model-value="modelValue"
    active-color="#4CAF50"
    @change="handleChange"
  >
    <van-tabbar-item name="home" icon="home-o" to="/home">
      首页
    </van-tabbar-item>
    <van-tabbar-item name="merchant" icon="shop-o" to="/merchant/list">
      商家
    </van-tabbar-item>
    <van-tabbar-item name="appointment" icon="calendar-o" to="/appointment/list">
      预约
    </van-tabbar-item>
    <van-tabbar-item name="order" icon="orders-o" to="/order/list">
      订单
    </van-tabbar-item>
    <van-tabbar-item name="profile" icon="user-o" to="/profile">
      我的
    </van-tabbar-item>
  </van-tabbar>
</template>

<script setup lang="ts">
defineProps<{
  modelValue: number
}>()

const emit = defineEmits<{
  'update:modelValue': [value: number]
}>()

const handleChange = (value: string | number) => {
  const index = ['home', 'merchant', 'appointment', 'order', 'profile'].indexOf(value as string)
  emit('update:modelValue', index)
}
</script>
