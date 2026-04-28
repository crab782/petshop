<template>
  <view class="profile-container">
    <view class="avatar-section" @click="handleAvatarClick">
      <text class="label">头像</text>
      <view class="avatar-wrapper">
        <image class="avatar" :src="userInfo?.avatar || '/static/default-avatar.png'" mode="aspectFill" />
        <u-icon name="arrow-right" color="#999" />
      </view>
    </view>

    <view class="form-section">
      <u-form :model="form" ref="formRef" label-width="160rpx">
        <u-form-item label="昵称" prop="nickname">
          <u-input v-model="form.nickname" placeholder="请输入昵称" />
        </u-form-item>
        <u-form-item label="性别" prop="gender">
          <picker :value="form.gender" :range="genderOptions" @change="onGenderChange">
            <view class="picker">
              {{ genderOptions[form.gender] }}
              <u-icon name="arrow-right" color="#999" />
            </view>
          </picker>
        </u-form-item>
        <u-form-item label="生日" prop="birthday">
          <picker mode="date" :value="form.birthday" @change="onBirthdayChange">
            <view class="picker">
              {{ form.birthday || '请选择' }}
              <u-icon name="arrow-right" color="#999" />
            </view>
          </picker>
        </u-form-item>
        <u-form-item label="邮箱" prop="email">
          <u-input v-model="form.email" placeholder="请输入邮箱" />
        </u-form-item>
      </u-form>
    </view>

    <view class="submit-section">
      <u-button type="primary" text="保存" @click="handleSubmit" :loading="loading" />
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useUserStore } from '@/stores/user'
import { userApi } from '@/api/user'
import { showToast, showLoading, hideLoading, navigateBack } from '@/utils/index'

const userStore = useUserStore()

const userInfo = computed(() => userStore.userInfo)

const genderOptions = ['保密', '男', '女']

const form = ref({
  nickname: '',
  gender: 0,
  birthday: '',
  email: '',
})

const loading = ref(false)

onMounted(() => {
  if (userInfo.value) {
    form.value = {
      nickname: userInfo.value.nickname,
      gender: userInfo.value.gender,
      birthday: userInfo.value.birthday,
      email: userInfo.value.email,
    }
  }
})

function handleAvatarClick() {
  uni.chooseImage({
    count: 1,
    sizeType: ['compressed'],
    sourceType: ['album', 'camera'],
    success: async (res) => {
      try {
        showLoading('上传中...')
        const url = await userApi.uploadAvatar(res.tempFilePaths[0])
        await userStore.updateUserInfo({ avatar: url })
        hideLoading()
        showToast('头像更新成功', 'success')
      } catch (error) {
        hideLoading()
        console.error('uploadAvatar error:', error)
      }
    },
  })
}

function onGenderChange(e: any) {
  form.value.gender = Number(e.detail.value)
}

function onBirthdayChange(e: any) {
  form.value.birthday = e.detail.value
}

async function handleSubmit() {
  if (!form.value.nickname) {
    showToast('请输入昵称')
    return
  }

  loading.value = true
  try {
    await userStore.updateUserInfo(form.value)
    showToast('保存成功', 'success')
    setTimeout(() => {
      navigateBack()
    }, 1000)
  } catch (error) {
    console.error('handleSubmit error:', error)
  } finally {
    loading.value = false
  }
}
</script>

<style lang="scss" scoped>
.profile-container {
  min-height: 100vh;
  background: #f8f8f8;
}

.avatar-section {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #fff;
  padding: 40rpx 30rpx;
  margin-bottom: 20rpx;

  .label {
    font-size: 30rpx;
    color: #333;
  }

  .avatar-wrapper {
    display: flex;
    align-items: center;
    gap: 20rpx;

    .avatar {
      width: 100rpx;
      height: 100rpx;
      border-radius: 50%;
    }
  }
}

.form-section {
  background: #fff;
  padding: 0 30rpx;

  .picker {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    padding: 20rpx 0;
    font-size: 28rpx;
    color: #333;
  }
}

.submit-section {
  padding: 60rpx 30rpx;
}
</style>
