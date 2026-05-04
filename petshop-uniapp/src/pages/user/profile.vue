<template>
  <view class="page">
    <view class="profile-header">
      <view class="avatar">
        <text class="avatar-text">{{ userInfo?.username?.charAt(0) || 'U' }}</text>
      </view>
      <text class="username">{{ userInfo?.username || '未登录' }}</text>
    </view>

    <van-form @submit="handleSave">
      <van-cell-group inset>
        <van-field
          v-model="form.username"
          name="username"
          label="用户名"
          placeholder="请输入用户名"
          :rules="[{ required: true, message: '请输入用户名' }]"
        />
        <van-field
          v-model="form.email"
          name="email"
          label="邮箱"
          placeholder="请输入邮箱"
        />
        <van-field
          v-model="form.phone"
          name="phone"
          label="手机号"
          placeholder="请输入手机号"
        />
      </van-cell-group>

      <view class="submit-btn">
        <van-button type="primary" block native-type="submit" :loading="loading">
          保存修改
        </van-button>
      </view>
    </van-form>

    <van-cell-group inset title="安全设置">
      <van-cell title="修改密码" is-link @click="showPasswordDialog = true" />
    </van-cell-group>

    <van-dialog
      v-model:show="showPasswordDialog"
      title="修改密码"
      show-cancel-button
      @confirm="handleChangePassword"
    >
      <van-field v-model="passwordForm.oldPassword" label="原密码" placeholder="请输入原密码" type="password" />
      <van-field v-model="passwordForm.newPassword" label="新密码" placeholder="请输入新密码" type="password" />
    </van-dialog>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useUserStore } from '@/stores/user'
import { getUserInfo, updateUserInfo, changePassword } from '@/api/auth'

const userStore = useUserStore()
const userInfo = computed(() => userStore.userInfo)

const loading = ref(false)
const showPasswordDialog = ref(false)

const form = reactive({
  username: '',
  email: '',
  phone: ''
})

const passwordForm = reactive({
  oldPassword: '',
  newPassword: ''
})

const fetchUserInfo = async () => {
  try {
    const res = await getUserInfo()
    if (res) {
      form.username = res.username || ''
      form.email = res.email || ''
      form.phone = res.phone || ''
      userStore.setUserInfo(res)
    }
  } catch (error) {
    console.error('获取用户信息失败:', error)
  }
}

const handleSave = async () => {
  loading.value = true
  try {
    await updateUserInfo({
      username: form.username,
      email: form.email,
      phone: form.phone
    })
    uni.showToast({ title: '保存成功', icon: 'success' })
    fetchUserInfo()
  } catch (error) {
    console.error('保存失败:', error)
    uni.showToast({ title: '保存失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

const handleChangePassword = async () => {
  if (!passwordForm.oldPassword || !passwordForm.newPassword) {
    uni.showToast({ title: '请填写完整信息', icon: 'none' })
    return
  }

  try {
    await changePassword({
      oldPassword: passwordForm.oldPassword,
      newPassword: passwordForm.newPassword
    })
    uni.showToast({ title: '密码修改成功', icon: 'success' })
    passwordForm.oldPassword = ''
    passwordForm.newPassword = ''
  } catch (error) {
    console.error('修改密码失败:', error)
    uni.showToast({ title: '修改失败', icon: 'none' })
  }
}

onMounted(() => {
  fetchUserInfo()
})
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background-color: #f7f8fa;
}

.profile-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 30px;
  background: linear-gradient(135deg, #1989fa 0%, #07c160 100%);
}

.avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 15px;
}

.avatar-text {
  color: #fff;
  font-size: 32px;
  font-weight: bold;
}

.username {
  color: #fff;
  font-size: 18px;
  font-weight: 500;
}

.submit-btn {
  margin: 20px 15px;
}
</style>
