<template>
  <view class="register-page">
    <view class="register-card">
      <view class="header">
        <text class="logo">🐶</text>
        <text class="title">宠物服务平台</text>
      </view>
      <text class="subtitle">商家注册</text>
      <text class="welcome">创建您的店铺账号，开始您的宠物服务之旅</text>

      <van-cell-group inset>
        <van-field
          v-model="formData.email"
          type="text"
          label="邮箱"
          placeholder="请输入邮箱"
          :error-message="errors.email"
          left-icon="envelop-o"
          clearable
        />
        <van-field
          v-model="formData.phone"
          type="tel"
          label="联系电话"
          placeholder="请输入联系电话"
          :error-message="errors.phone"
          left-icon="phone-o"
          clearable
        />
        <van-field
          v-model="formData.contactPerson"
          type="text"
          label="联系人"
          placeholder="请输入联系人姓名"
          left-icon="user-o"
          clearable
        />
        <van-field
          v-model="formData.name"
          type="text"
          label="商家名称"
          placeholder="请输入商家名称"
          left-icon="shop-o"
          clearable
        />
        <van-field
          v-model="formData.address"
          type="text"
          label="地址"
          placeholder="请输入地址"
          left-icon="location-o"
          clearable
        />
        <van-field
          v-model="formData.password"
          type="password"
          label="密码"
          placeholder="请输入密码"
          :error-message="errors.password"
          left-icon="lock"
          clearable
        />
        <van-field
          v-model="formData.confirmPassword"
          type="password"
          label="确认密码"
          placeholder="请再次输入密码"
          :error-message="errors.confirmPassword"
          left-icon="lock"
          clearable
        />
      </van-cell-group>

      <view class="agreement">
        <van-checkbox v-model="formData.agreeToTerms" shape="square" icon-size="32rpx">
          我已阅读并同意
          <text class="link-btn" @click.stop="showTermsDialog">《商家注册协议》</text>
        </van-checkbox>
      </view>

      <van-button
        type="primary"
        block
        round
        :loading="registerLoading"
        loading-text="注册中..."
        @click="handleRegister"
      >
        注册
      </van-button>

      <view class="links">
        <text class="link-text">已有账号？</text>
        <text class="link-btn" @click="goToLogin">立即登录</text>
      </view>

      <view class="divider">
        <van-divider>或</van-divider>
      </view>

      <view class="switch-register">
        <text class="link-btn" @click="goToUserRegister">用户注册</text>
      </view>

      <view class="features">
        <view class="feature-item">
          <text class="feature-icon">📊</text>
          <text class="feature-text">数据分析</text>
        </view>
        <view class="feature-item">
          <text class="feature-icon">🛠️</text>
          <text class="feature-text">服务管理</text>
        </view>
        <view class="feature-item">
          <text class="feature-icon">💳</text>
          <text class="feature-text">订单处理</text>
        </view>
      </view>
    </view>

    <van-popup v-model:show="termsDialogVisible" round position="bottom" style="height: 70%">
      <view class="terms-dialog">
        <view class="terms-header">
          <text class="terms-title">商家注册协议</text>
          <van-icon name="cross" @click="termsDialogVisible = false" />
        </view>
        <scroll-view scroll-y class="terms-content">
          <view class="terms-section">
            <text class="section-title">第一章 总则</text>
            <text class="section-text">本协议是您与本平台之间就商家入驻相关事宜所订立的契约，请您仔细阅读本注册协议，您点击"同意并继续"按钮后，本协议即构成对双方有约束力的法律文件。</text>
          </view>
          <view class="terms-section">
            <text class="section-title">第二章 商家入驻</text>
            <text class="section-text">第一条 商家入驻条件：</text>
            <text class="section-text">• 具有合法经营资格的商户</text>
            <text class="section-text">• 提供真实有效的商家信息</text>
            <text class="section-text">• 遵守平台各项规则和管理制度</text>
          </view>
          <view class="terms-section">
            <text class="section-title">第三章 权利与义务</text>
            <text class="section-text">第二条 商家权利：</text>
            <text class="section-text">• 在平台开展经营活动</text>
            <text class="section-text">• 获取平台提供的相关服务</text>
            <text class="section-text">• 对平台管理提出建议和意见</text>
          </view>
        </scroll-view>
        <view class="terms-footer">
          <van-button type="primary" block round @click="termsDialogVisible = false">我已阅读</van-button>
        </view>
      </view>
    </van-popup>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const formData = ref({
  email: '',
  password: '',
  confirmPassword: '',
  phone: '',
  contactPerson: '',
  name: '',
  address: '',
  agreeToTerms: false
})

const errors = ref<Record<string, string>>({})
const registerLoading = ref(false)
const termsDialogVisible = ref(false)

const validateForm = () => {
  const newErrors: Record<string, string> = {}
  
  if (!formData.value.email) {
    newErrors.email = '请输入邮箱'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.value.email)) {
    newErrors.email = '邮箱格式不正确'
  }
  
  if (!formData.value.password) {
    newErrors.password = '请输入密码'
  } else if (formData.value.password.length < 6) {
    newErrors.password = '密码至少6个字符'
  }
  
  if (!formData.value.confirmPassword) {
    newErrors.confirmPassword = '请确认密码'
  } else if (formData.value.confirmPassword !== formData.value.password) {
    newErrors.confirmPassword = '两次输入的密码不一致'
  }
  
  if (!formData.value.phone) {
    newErrors.phone = '请输入联系电话'
  } else if (!/^1[3-9]\d{9}$/.test(formData.value.phone)) {
    newErrors.phone = '请输入正确的手机号格式'
  }
  
  errors.value = newErrors
  return Object.keys(newErrors).length === 0
}

const handleRegister = async () => {
  if (!formData.value.agreeToTerms) {
    uni.showToast({ title: '请阅读并同意注册协议', icon: 'none' })
    return
  }

  if (!validateForm()) return

  registerLoading.value = true

  try {
    uni.showLoading({ title: '注册中...' })
    
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    uni.hideLoading()
    uni.showToast({ title: '注册成功，请等待审核', icon: 'success' })
    
    setTimeout(() => {
      uni.redirectTo({ url: '/pages/merchant/auth/login' })
    }, 1500)
  } catch (error: any) {
    uni.hideLoading()
    uni.showToast({ title: '注册失败，请稍后重试', icon: 'none' })
  } finally {
    registerLoading.value = false
  }
}

const showTermsDialog = () => {
  termsDialogVisible.value = true
}

const goToLogin = () => {
  uni.redirectTo({ url: '/pages/merchant/auth/login' })
}

const goToUserRegister = () => {
  uni.redirectTo({ url: '/pages/index/index' })
}
</script>

<style scoped lang="scss">
.register-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #e4e8ec 100%);
  padding: 40rpx;
}

.register-card {
  background: #fff;
  border-radius: 24rpx;
  box-shadow: 0 20rpx 60rpx rgba(0, 0, 0, 0.1);
  padding: 60rpx 40rpx;
  position: relative;
  overflow: hidden;
}

.register-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 6rpx;
  background: linear-gradient(90deg, #4CAF50, #45a049);
}

.header {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20rpx;
}

.logo {
  font-size: 60rpx;
  margin-right: 16rpx;
}

.title {
  font-size: 36rpx;
  font-weight: 600;
  color: #333;
}

.subtitle {
  display: block;
  text-align: center;
  font-size: 40rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 16rpx;
}

.welcome {
  display: block;
  text-align: center;
  font-size: 26rpx;
  color: #666;
  margin-bottom: 40rpx;
}

.agreement {
  margin: 30rpx 0;
  font-size: 24rpx;
}

.links {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 30rpx;
}

.link-text {
  font-size: 26rpx;
  color: #666;
}

.link-btn {
  font-size: 26rpx;
  color: #4CAF50;
  font-weight: 500;
  margin-left: 8rpx;
}

.divider {
  margin: 30rpx 0;
}

.switch-register {
  display: flex;
  justify-content: center;
}

.features {
  display: flex;
  justify-content: space-around;
  margin-top: 40rpx;
  padding-top: 30rpx;
  border-top: 1rpx solid #f0f0f0;
}

.feature-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
}

.feature-icon {
  font-size: 40rpx;
}

.feature-text {
  font-size: 22rpx;
  color: #666;
}

.terms-dialog {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.terms-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 30rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.terms-title {
  font-size: 32rpx;
  font-weight: 600;
}

.terms-content {
  flex: 1;
  padding: 30rpx;
}

.terms-section {
  margin-bottom: 30rpx;
}

.section-title {
  display: block;
  font-size: 28rpx;
  font-weight: 600;
  color: #333;
  margin-bottom: 16rpx;
}

.section-text {
  display: block;
  font-size: 26rpx;
  color: #666;
  line-height: 1.6;
  margin-bottom: 8rpx;
}

.terms-footer {
  padding: 30rpx;
  border-top: 1rpx solid #f0f0f0;
}
</style>
