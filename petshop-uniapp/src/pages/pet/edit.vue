<template>
  <view class="page">
    <van-form @submit="handleSubmit">
      <van-cell-group inset title="基本信息">
        <van-field
          v-model="form.name"
          name="name"
          label="宠物名称"
          placeholder="请输入宠物名称"
          :rules="[{ required: true, message: '请输入宠物名称' }]"
        />
        <van-field
          v-model="form.type"
          is-link
          readonly
          name="type"
          label="宠物类型"
          placeholder="请选择宠物类型"
          @click="showTypePicker = true"
          :rules="[{ required: true, message: '请选择宠物类型' }]"
        />
        <van-field
          v-model="form.breed"
          name="breed"
          label="品种"
          placeholder="请输入品种"
        />
        <van-field
          v-model="form.gender"
          is-link
          readonly
          name="gender"
          label="性别"
          placeholder="请选择性别"
          @click="showGenderPicker = true"
        />
        <van-field
          v-model="form.age"
          type="number"
          name="age"
          label="年龄"
          placeholder="请输入年龄（岁）"
        />
        <van-field
          v-model="form.weight"
          type="number"
          name="weight"
          label="体重"
          placeholder="请输入体重（kg）"
        />
      </van-cell-group>

      <van-cell-group inset title="其他信息">
        <van-field
          v-model="form.description"
          name="description"
          label="描述"
          type="textarea"
          placeholder="请输入宠物描述"
          rows="3"
          autosize
        />
      </van-cell-group>

      <view class="submit-btn">
        <van-button type="primary" block native-type="submit" :loading="loading">
          {{ isEdit ? '保存修改' : '添加宠物' }}
        </van-button>
      </view>
    </van-form>

    <van-popup v-model:show="showTypePicker" position="bottom">
      <van-picker
        :columns="typeOptions"
        @confirm="onTypeConfirm"
        @cancel="showTypePicker = false"
      />
    </van-popup>

    <van-popup v-model:show="showGenderPicker" position="bottom">
      <van-picker
        :columns="genderOptions"
        @confirm="onGenderConfirm"
        @cancel="showGenderPicker = false"
      />
    </van-popup>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { getPetById, addPet, updatePet } from '@/api/user'

const loading = ref(false)
const isEdit = ref(false)
const petId = ref<number | null>(null)

const form = reactive({
  name: '',
  type: '',
  breed: '',
  gender: '',
  age: '',
  weight: '',
  description: ''
})

const showTypePicker = ref(false)
const showGenderPicker = ref(false)

const typeOptions = ['狗', '猫', '鸟', '鱼', '兔子', '仓鼠', '其他']
const genderOptions = ['公', '母', '未知']

const onTypeConfirm = ({ selectedOptions }: any) => {
  form.type = selectedOptions[0]?.text || selectedOptions[0]
  showTypePicker.value = false
}

const onGenderConfirm = ({ selectedOptions }: any) => {
  form.gender = selectedOptions[0]?.text || selectedOptions[0]
  showGenderPicker.value = false
}

const fetchPet = async (id: number) => {
  loading.value = true
  try {
    const res = await getPetById(id)
    if (res) {
      form.name = res.name
      form.type = res.type
      form.breed = res.breed || ''
      form.gender = res.gender || ''
      form.age = res.age?.toString() || ''
      form.weight = res.weight?.toString() || ''
      form.description = res.description || ''
    }
  } catch (error) {
    console.error('获取宠物信息失败:', error)
    uni.showToast({ title: '加载失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

const handleSubmit = async () => {
  if (!form.name || !form.type) {
    uni.showToast({ title: '请填写完整信息', icon: 'none' })
    return
  }

  loading.value = true
  try {
    const data = {
      name: form.name,
      type: form.type,
      breed: form.breed,
      gender: form.gender,
      age: form.age ? parseInt(form.age) : undefined,
      weight: form.weight ? parseFloat(form.weight) : undefined,
      description: form.description
    }

    if (isEdit.value && petId.value) {
      await updatePet(petId.value, data)
      uni.showToast({ title: '修改成功', icon: 'success' })
    } else {
      await addPet(data)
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
    petId.value = Number(id)
    fetchPet(petId.value)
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
