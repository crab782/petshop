<template>
  <PageContainer :title="isEdit ? '编辑宠物' : '添加宠物'">
    <div class="edit-container">
      <van-form @submit="handleSubmit">
        <van-cell-group inset>
          <van-field
            v-model="formData.name"
            label="名称"
            placeholder="请输入宠物名称"
            :rules="[{ required: true, message: '请输入宠物名称' }]"
          />

          <van-field
            v-model="typeText"
            is-link
            readonly
            label="类型"
            placeholder="请选择宠物类型"
            @click="showTypePicker = true"
            :rules="[{ required: true, message: '请选择宠物类型' }]"
          />

          <van-field
            v-model="formData.breed"
            label="品种"
            placeholder="请输入宠物品种"
          />

          <van-field
            v-model.number="formData.age"
            type="number"
            label="年龄"
            placeholder="请输入宠物年龄"
          />

          <van-field
            label="性别"
            name="gender"
          >
            <template #input>
              <van-radio-group v-model="formData.gender" direction="horizontal">
                <van-radio name="male">公</van-radio>
                <van-radio name="female">母</van-radio>
              </van-radio-group>
            </template>
          </van-field>

          <van-field
            v-model.number="formData.weight"
            type="number"
            label="体重"
            placeholder="请输入体重(kg)"
          />

          <van-field
            label="头像"
            name="avatar"
          >
            <template #input>
              <van-uploader
                v-model="avatarList"
                :max-count="1"
                :after-read="handleAvatarUpload"
                @delete="handleAvatarDelete"
                accept="image/*"
              >
                <div class="avatar-upload">
                  <van-icon name="photograph" size="24" />
                  <span>上传头像</span>
                </div>
              </van-uploader>
            </template>
          </van-field>
        </van-cell-group>

        <div class="form-actions">
          <van-button
            type="primary"
            round
            block
            native-type="submit"
            :loading="loading"
          >
            保存
          </van-button>
        </div>
      </van-form>

      <van-popup v-model:show="showTypePicker" position="bottom">
        <van-picker
          :columns="typeColumns"
          @confirm="handleTypeConfirm"
          @cancel="showTypePicker = false"
        />
      </van-popup>
    </div>
  </PageContainer>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { showToast } from 'vant'
import PageContainer from '@/components/PageContainer.vue'
import { getPetById, addPet, updatePet } from '@/api/user'
import type { Pet } from '@/types'

const router = useRouter()
const route = useRoute()

const petId = computed(() => {
  const id = route.query.id
  return id ? Number(id) : 0
})

const isEdit = computed(() => petId.value > 0)

const formData = ref({
  name: '',
  type: '',
  breed: '',
  age: undefined as number | undefined,
  gender: 'male',
  weight: undefined as number | undefined,
  avatar: ''
})

const avatarList = ref<{ url: string }[]>([])
const showTypePicker = ref(false)
const loading = ref(false)

const typeText = ref('')

const typeColumns = [
  { text: '狗', value: '狗' },
  { text: '猫', value: '猫' },
  { text: '鸟类', value: '鸟类' },
  { text: '小宠物', value: '小宠物' }
]

const handleTypeConfirm = ({ selectedOptions }: { selectedOptions: { value: string }[] }) => {
  formData.value.type = selectedOptions[0].value
  typeText.value = selectedOptions[0].value
  showTypePicker.value = false
}

const handleAvatarUpload = (file: { file: File; url: string }) => {
  const reader = new FileReader()
  reader.onload = (e) => {
    formData.value.avatar = e.target?.result as string
  }
  reader.readAsDataURL(file.file)
}

const handleAvatarDelete = () => {
  formData.value.avatar = ''
}

const fetchPetDetail = async (id: number) => {
  try {
    const data = await getPetById(id)
    formData.value = {
      name: data.name,
      type: data.type,
      breed: data.breed || '',
      age: data.age,
      gender: data.gender || 'male',
      weight: data.weight,
      avatar: data.avatar || ''
    }
    typeText.value = data.type
    if (data.avatar) {
      avatarList.value = [{ url: data.avatar }]
    }
  } catch (error: any) {
    showToast(error.message || '获取宠物信息失败')
  }
}

const handleSubmit = async () => {
  if (!formData.value.name) {
    showToast('请输入宠物名称')
    return
  }
  if (!formData.value.type) {
    showToast('请选择宠物类型')
    return
  }

  loading.value = true
  try {
    const submitData = {
      name: formData.value.name,
      type: formData.value.type,
      breed: formData.value.breed || undefined,
      age: formData.value.age,
      gender: formData.value.gender || undefined,
      weight: formData.value.weight,
      avatar: formData.value.avatar || undefined
    }

    if (isEdit.value) {
      await updatePet(petId.value, submitData)
      showToast('更新成功')
    } else {
      await addPet(submitData as Omit<Pet, 'id'>)
      showToast('添加成功')
    }
    router.back()
  } catch (error: any) {
    showToast(error.message || '操作失败')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  if (isEdit.value) {
    fetchPetDetail(petId.value)
  }
})
</script>

<style scoped>
.edit-container {
  padding: 16px;
}

.avatar-upload {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 80px;
  height: 80px;
  background: #f5f5f5;
  border-radius: 8px;
  gap: 4px;
  color: #999;
  font-size: 12px;
}

.form-actions {
  margin-top: 24px;
  padding: 0 16px;
}
</style>
