<template>
  <div class="edit-container">
    <van-nav-bar
      title="编辑资料"
      left-arrow
      @click-left="goBack"
    />

    <van-form @submit="handleSubmit">
      <van-cell-group inset>
        <van-cell title="头像" size="large">
          <template #value>
            <van-uploader
              v-model="form.avatar"
              :max-count="1"
              :after-read="afterAvatarRead"
              preview-size="60"
            >
              <van-image
                v-if="form.avatarUrl"
                :src="form.avatarUrl"
                round
                width="60"
                height="60"
                fit="cover"
              />
              <van-avatar v-else size="60" icon="user-o" />
            </van-uploader>
          </template>
        </van-cell>

        <van-field
          v-model="form.username"
          name="username"
          label="用户名"
          placeholder="请输入用户名"
          :rules="[{ required: true, message: '请输入用户名' }]"
        />

        <van-field
          v-model="form.phone"
          name="phone"
          label="手机号"
          placeholder="请输入手机号"
          readonly
        />

        <van-field
          v-model="form.email"
          name="email"
          label="邮箱"
          placeholder="请输入邮箱"
          :rules="[
            { required: true, message: '请输入邮箱' },
            { pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: '请输入正确的邮箱格式' }
          ]"
        />
      </van-cell-group>

      <div class="submit-section">
        <van-button
          type="primary"
          block
          round
          native-type="submit"
          :loading="submitting"
        >
          保存
        </van-button>
      </div>
    </van-form>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import { getUserInfo, updateUserInfo } from '@/api/auth'
import type { UserInfo } from '@/api/auth'

interface AvatarFile {
  file: File
  url: string
  status?: string
  message?: string
}

const router = useRouter()
const submitting = ref(false)

const form = ref({
  username: '',
  phone: '',
  email: '',
  avatarUrl: '',
  avatar: ref<AvatarFile[]>([])
})

const fetchUserInfo = async () => {
  try {
    const data = await getUserInfo()
    form.value.username = data.username || ''
    form.value.phone = data.phone || ''
    form.value.email = data.email || ''
    if (data.avatar) {
      form.value.avatarUrl = data.avatar
      form.value.avatar = [{ file: new File([], ''), url: data.avatar }]
    }
  } catch (error: any) {
    showToast(error.message || '获取用户信息失败')
  }
}

const afterAvatarRead = (file: AvatarFile) => {
  form.value.avatarUrl = file.url
}

const handleSubmit = async () => {
  submitting.value = true
  try {
    await updateUserInfo({
      username: form.value.username,
      email: form.value.email,
      avatar: form.value.avatarUrl
    })
    showToast('保存成功')
    router.back()
  } catch (error: any) {
    showToast(error.message || '保存失败')
  } finally {
    submitting.value = false
  }
}

const goBack = () => {
  router.back()
}

onMounted(() => {
  fetchUserInfo()
})
</script>

<style scoped>
.edit-container {
  min-height: 100vh;
  background-color: #f5f5f5;
}

.submit-section {
  padding: 24px 16px;
}

.submit-section :deep(.van-button) {
  background: #4CAF50;
  border: none;
}
</style>
