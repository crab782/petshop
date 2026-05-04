<template>
  <view class="shop-settings">
    <van-tabs v-model:active="activeTab" sticky>
      <van-tab title="店铺信息">
        <view class="tab-content">
          <view v-if="loading" class="loading-container">
            <van-loading size="48rpx" />
          </view>

          <view v-else-if="merchantInfo" class="info-card">
            <view class="info-row">
              <text class="info-label">商家名称</text>
              <text class="info-value">{{ merchantInfo.name }}</text>
            </view>
            <view class="info-row">
              <text class="info-label">联系人</text>
              <text class="info-value">{{ merchantInfo.contactPerson || '-' }}</text>
            </view>
            <view class="info-row">
              <text class="info-label">联系电话</text>
              <text class="info-value">{{ merchantInfo.phone || '-' }}</text>
            </view>
            <view class="info-row">
              <text class="info-label">邮箱</text>
              <text class="info-value">{{ merchantInfo.email || '-' }}</text>
            </view>
            <view class="info-row">
              <text class="info-label">地址</text>
              <text class="info-value">{{ merchantInfo.address || '-' }}</text>
            </view>
            <view class="info-row">
              <text class="info-label">审核状态</text>
              <van-tag :type="getStatusType(merchantInfo.status || '')">
                {{ getStatusText(merchantInfo.status || '') }}
              </van-tag>
            </view>
            <view class="info-row">
              <text class="info-label">注册时间</text>
              <text class="info-value">{{ formatDate(merchantInfo.createdAt || '') }}</text>
            </view>
          </view>

          <view v-else class="empty-state">
            <text>暂无店铺信息</text>
          </view>
        </view>
      </van-tab>

      <van-tab title="营业设置">
        <view class="tab-content">
          <view v-if="settingsLoading" class="loading-container">
            <van-loading size="48rpx" />
          </view>

          <view v-else class="settings-form">
            <van-cell-group inset>
              <van-cell title="店铺状态">
                <template #right-icon>
                  <van-switch v-model="settings.isOpen" size="48rpx" />
                </template>
              </van-cell>
            </van-cell-group>

            <view class="form-section">
              <text class="section-title">营业日设置</text>
              <view class="week-days">
                <view 
                  v-for="day in weekDays" 
                  :key="day.value"
                  class="day-btn"
                  :class="{ active: settings.businessDays?.includes(day.value) }"
                  @click="toggleDay(day.value)"
                >
                  {{ day.label }}
                </view>
              </view>
            </view>

            <van-cell-group inset>
              <van-field v-model="settings.startTime" label="营业开始时间" type="time" />
              <van-field v-model="settings.endTime" label="营业结束时间" type="time" />
            </van-cell-group>

            <van-cell-group inset>
              <van-cell title="法定节假日休息">
                <template #right-icon>
                  <van-switch v-model="settings.legalHolidayRest" size="48rpx" />
                </template>
              </van-cell>
              <van-field v-model.number="settings.maxAppointments" label="最大预约人数" type="number" />
              <van-field v-model.number="settings.advanceBookingHours" label="预约提前时间(小时)" type="number" />
            </van-cell-group>

            <view class="form-actions">
              <van-button type="primary" block round :loading="saving" @click="handleSave">保存设置</van-button>
            </view>
          </view>
        </view>
      </van-tab>

      <van-tab title="通知设置">
        <view class="tab-content">
          <van-cell-group inset>
            <van-cell title="预约提醒">
              <template #right-icon>
                <van-switch v-model="settings.notificationSettings.appointmentReminder" size="48rpx" />
              </template>
            </van-cell>
            <van-cell title="订单提醒">
              <template #right-icon>
                <van-switch v-model="settings.notificationSettings.orderReminder" size="48rpx" />
              </template>
            </van-cell>
            <van-cell title="评价提醒">
              <template #right-icon>
                <van-switch v-model="settings.notificationSettings.reviewReminder" size="48rpx" />
              </template>
            </van-cell>
          </van-cell-group>

          <van-cell-group inset>
            <van-cell title="短信通知">
              <template #right-icon>
                <van-switch v-model="settings.notificationSettings.notifyViaSms" size="48rpx" />
              </template>
            </van-cell>
            <van-cell title="邮件通知">
              <template #right-icon>
                <van-switch v-model="settings.notificationSettings.notifyViaEmail" size="48rpx" />
              </template>
            </van-cell>
          </van-cell-group>

          <view class="form-actions">
            <van-button type="primary" block round :loading="saving" @click="handleSave">保存设置</van-button>
          </view>
        </view>
      </van-tab>

      <van-tab title="账户安全">
        <view class="tab-content">
          <van-cell-group inset>
            <van-cell title="修改密码" is-link @click="showPasswordDialog = true" />
            <van-cell title="绑定手机号" :value="merchantInfo?.phone || '未绑定'" is-link @click="showPhoneDialog = true" />
            <van-cell title="绑定邮箱" :value="merchantInfo?.email || '未绑定'" is-link @click="showEmailDialog = true" />
          </van-cell-group>
        </view>
      </van-tab>
    </van-tabs>

    <van-popup v-model:show="showPasswordDialog" round position="bottom" style="height: 60%">
      <view class="dialog-content">
        <view class="dialog-header">
          <text class="dialog-title">修改密码</text>
          <van-icon name="cross" @click="showPasswordDialog = false" />
        </view>
        <van-cell-group inset>
          <van-field v-model="passwordForm.oldPassword" type="password" label="原密码" placeholder="请输入原密码" />
          <van-field v-model="passwordForm.newPassword" type="password" label="新密码" placeholder="请输入新密码" />
          <van-field v-model="passwordForm.confirmPassword" type="password" label="确认密码" placeholder="请再次输入新密码" />
        </van-cell-group>
        <view class="dialog-footer">
          <van-button type="primary" block round :loading="passwordLoading" @click="handleChangePassword">确认修改</van-button>
        </view>
      </view>
    </van-popup>

    <van-popup v-model:show="showPhoneDialog" round position="bottom" style="height: 50%">
      <view class="dialog-content">
        <view class="dialog-header">
          <text class="dialog-title">绑定手机号</text>
          <van-icon name="cross" @click="showPhoneDialog = false" />
        </view>
        <van-cell-group inset>
          <van-field v-model="phoneForm.phone" type="tel" label="手机号" placeholder="请输入手机号" />
          <van-field v-model="phoneForm.verifyCode" type="digit" label="验证码" placeholder="请输入验证码">
            <template #button>
              <van-button size="small" type="primary" :disabled="countdown > 0" @click="sendVerifyCode('phone')">
                {{ countdown > 0 ? `${countdown}秒后重发` : '发送验证码' }}
              </van-button>
            </template>
          </van-field>
        </van-cell-group>
        <view class="dialog-footer">
          <van-button type="primary" block round :loading="bindLoading" @click="handleBindPhone">确认绑定</van-button>
        </view>
      </view>
    </van-popup>

    <van-popup v-model:show="showEmailDialog" round position="bottom" style="height: 50%">
      <view class="dialog-content">
        <view class="dialog-header">
          <text class="dialog-title">绑定邮箱</text>
          <van-icon name="cross" @click="showEmailDialog = false" />
        </view>
        <van-cell-group inset>
          <van-field v-model="emailForm.email" type="text" label="邮箱" placeholder="请输入邮箱" />
          <van-field v-model="emailForm.verifyCode" type="digit" label="验证码" placeholder="请输入验证码">
            <template #button>
              <van-button size="small" type="primary" :disabled="countdown > 0" @click="sendVerifyCode('email')">
                {{ countdown > 0 ? `${countdown}秒后重发` : '发送验证码' }}
              </van-button>
            </template>
          </van-field>
        </van-cell-group>
        <view class="dialog-footer">
          <van-button type="primary" block round :loading="bindLoading" @click="handleBindEmail">确认绑定</van-button>
        </view>
      </view>
    </van-popup>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

const activeTab = ref(0)
const loading = ref(false)
const settingsLoading = ref(false)
const saving = ref(false)
const passwordLoading = ref(false)
const bindLoading = ref(false)
const countdown = ref(0)

const merchantInfo = ref<any>(null)

const weekDays = [
  { label: '周一', value: 1 },
  { label: '周二', value: 2 },
  { label: '周三', value: 3 },
  { label: '周四', value: 4 },
  { label: '周五', value: 5 },
  { label: '周六', value: 6 },
  { label: '周日', value: 0 }
]

const settings = ref({
  businessDays: [1, 2, 3, 4, 5],
  startTime: '09:00',
  endTime: '18:00',
  legalHolidayRest: false,
  maxAppointments: 10,
  advanceBookingHours: 24,
  isOpen: true,
  notificationSettings: {
    appointmentReminder: true,
    orderReminder: true,
    reviewReminder: true,
    notifyViaSms: false,
    notifyViaEmail: true
  }
})

const passwordForm = ref({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const phoneForm = ref({
  phone: '',
  verifyCode: ''
})

const emailForm = ref({
  email: '',
  verifyCode: ''
})

const showPasswordDialog = ref(false)
const showPhoneDialog = ref(false)
const showEmailDialog = ref(false)

const getStatusType = (status: string) => {
  const map: Record<string, string> = {
    pending: 'warning',
    approved: 'success',
    rejected: 'danger'
  }
  return map[status] || 'default'
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    pending: '待审核',
    approved: '已通过',
    rejected: '已拒绝'
  }
  return map[status] || '未知'
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleDateString('zh-CN')
}

const toggleDay = (dayValue: number) => {
  const days = [...(settings.value.businessDays || [])]
  const index = days.indexOf(dayValue)
  if (index === -1) {
    days.push(dayValue)
  } else {
    days.splice(index, 1)
  }
  settings.value.businessDays = days
}

const handleSave = async () => {
  saving.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 800))
    uni.showToast({ title: '保存成功', icon: 'success' })
  } catch (error) {
    uni.showToast({ title: '保存失败', icon: 'none' })
  } finally {
    saving.value = false
  }
}

const handleChangePassword = async () => {
  if (!passwordForm.value.oldPassword || !passwordForm.value.newPassword) {
    uni.showToast({ title: '请填写完整信息', icon: 'none' })
    return
  }
  if (passwordForm.value.newPassword !== passwordForm.value.confirmPassword) {
    uni.showToast({ title: '两次密码不一致', icon: 'none' })
    return
  }

  passwordLoading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 800))
    uni.showToast({ title: '密码修改成功', icon: 'success' })
    showPasswordDialog.value = false
    passwordForm.value = { oldPassword: '', newPassword: '', confirmPassword: '' }
  } catch (error) {
    uni.showToast({ title: '密码修改失败', icon: 'none' })
  } finally {
    passwordLoading.value = false
  }
}

const sendVerifyCode = async (type: 'phone' | 'email') => {
  const target = type === 'phone' ? phoneForm.value.phone : emailForm.value.email
  if (!target) {
    uni.showToast({ title: `请输入${type === 'phone' ? '手机号' : '邮箱'}`, icon: 'none' })
    return
  }

  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    uni.showToast({ title: '验证码已发送', icon: 'success' })
    countdown.value = 60
    const timer = setInterval(() => {
      countdown.value--
      if (countdown.value <= 0) {
        clearInterval(timer)
      }
    }, 1000)
  } catch (error) {
    uni.showToast({ title: '发送失败', icon: 'none' })
  }
}

const handleBindPhone = async () => {
  if (!phoneForm.value.phone || !phoneForm.value.verifyCode) {
    uni.showToast({ title: '请填写完整信息', icon: 'none' })
    return
  }

  bindLoading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 800))
    uni.showToast({ title: '绑定成功', icon: 'success' })
    showPhoneDialog.value = false
    phoneForm.value = { phone: '', verifyCode: '' }
  } catch (error) {
    uni.showToast({ title: '绑定失败', icon: 'none' })
  } finally {
    bindLoading.value = false
  }
}

const handleBindEmail = async () => {
  if (!emailForm.value.email || !emailForm.value.verifyCode) {
    uni.showToast({ title: '请填写完整信息', icon: 'none' })
    return
  }

  bindLoading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 800))
    uni.showToast({ title: '绑定成功', icon: 'success' })
    showEmailDialog.value = false
    emailForm.value = { email: '', verifyCode: '' }
  } catch (error) {
    uni.showToast({ title: '绑定失败', icon: 'none' })
  } finally {
    bindLoading.value = false
  }
}

const loadMerchantInfo = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    merchantInfo.value = {
      id: 1,
      name: '测试宠物店',
      phone: '13800138000',
      email: 'test@example.com',
      contactPerson: '张经理',
      address: '北京市朝阳区xxx街道',
      status: 'approved',
      createdAt: new Date().toISOString()
    }
  } catch (error) {
    console.error('获取商家信息失败:', error)
  } finally {
    loading.value = false
  }
}

const loadSettings = async () => {
  settingsLoading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
  } catch (error) {
    console.error('获取设置失败:', error)
  } finally {
    settingsLoading.value = false
  }
}

onMounted(() => {
  loadMerchantInfo()
  loadSettings()
})
</script>

<style scoped lang="scss">
.shop-settings {
  min-height: 100vh;
  background: #f7f8fa;
}

.tab-content {
  padding: 20rpx;
}

.loading-container {
  display: flex;
  justify-content: center;
  padding: 100rpx 0;
}

.info-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 20rpx;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24rpx 0;
  border-bottom: 1rpx solid #f0f0f0;

  &:last-child {
    border-bottom: none;
  }
}

.info-label {
  font-size: 28rpx;
  color: #666;
}

.info-value {
  font-size: 28rpx;
  color: #333;
}

.empty-state {
  text-align: center;
  padding: 100rpx 0;
  color: #999;
}

.settings-form {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.form-section {
  background: #fff;
  border-radius: 16rpx;
  padding: 20rpx;
}

.section-title {
  display: block;
  font-size: 28rpx;
  font-weight: 500;
  color: #333;
  margin-bottom: 20rpx;
}

.week-days {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}

.day-btn {
  padding: 16rpx 32rpx;
  border-radius: 8rpx;
  border: 1rpx solid #ddd;
  font-size: 26rpx;
  color: #666;
  background: #fff;

  &.active {
    background: #1989fa;
    border-color: #1989fa;
    color: #fff;
  }
}

.form-actions {
  padding: 30rpx 0;
}

.dialog-content {
  padding: 30rpx;
}

.dialog-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30rpx;
}

.dialog-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #333;
}

.dialog-footer {
  margin-top: 30rpx;
}
</style>
