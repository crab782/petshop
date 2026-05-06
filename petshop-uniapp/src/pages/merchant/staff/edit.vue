<template>
  <view class="staff-edit-page">
    <view v-if="loading" class="loading-container">
      <van-loading size="48rpx" />
    </view>

    <view v-else class="form-container">
      <view class="form-card">
        <view class="card-title">基本信息</view>

        <van-field
          v-model="formData.name"
          label="姓名"
          placeholder="请输入员工姓名"
          required
        />

        <van-field
          v-model="formData.phone"
          label="手机号"
          type="number"
          maxlength="11"
          placeholder="请输入手机号"
          required
        />

        <van-field
          v-model="formData.employeeNo"
          label="工号"
          placeholder="请输入工号"
          required
        />

        <van-field
          v-model="formData.position"
          label="职位"
          placeholder="请选择职位"
          is-link
          readonly
          @click="showPositionPicker = true"
        />

        <van-popup v-model:show="showPositionPicker" position="bottom">
          <van-picker
            :columns="positionOptions"
            @confirm="onPositionConfirm"
            @cancel="showPositionPicker = false"
          />
        </van-popup>
      </view>

      <view class="form-card">
        <view class="card-title">薪资信息</view>

        <van-field
          v-model="salaryInput"
          label="薪资"
          type="number"
          placeholder="请输入薪资"
          prefix="¥"
        />

        <van-field
          v-model="formData.hireDate"
          label="入职日期"
          type="date"
          placeholder="请选择入职日期"
        />
      </view>

      <view class="form-card">
        <view class="card-title">工作内容</view>

        <van-field
          v-model="formData.workContent"
          label="工作描述"
          type="textarea"
          rows="4"
          placeholder="请输入工作内容描述"
        />
      </view>

      <view v-if="isEdit" class="form-card">
        <view class="card-title">状态设置</view>

        <van-radio-group v-model="formData.status">
          <van-cell
            v-for="item in statusOptions"
            :key="item.value"
            :title="item.label"
            clickable
            @click="formData.status = item.value"
          >
            <template #right-icon>
              <van-radio :name="item.value" />
            </template>
          </van-cell>
        </van-radio-group>
      </view>

      <view class="action-buttons">
        <van-button
          v-if="isEdit"
          type="danger"
          plain
          @click="handleDelete"
        >
          删除员工
        </van-button>
        <van-button
          type="primary"
          block
          round
          :loading="submitLoading"
          @click="handleSubmit"
        >
          {{ submitLoading ? '提交中...' : (isEdit ? '保存修改' : '创建员工') }}
        </van-button>
      </view>

      <van-dialog
        v-model:show="showDeleteDialog"
        title="确认删除"
        message="确定要删除该员工吗？此操作不可恢复。"
        show-cancel-button
        @confirm="confirmDelete"
      />
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import type { Staff, CreateStaffParams, UpdateStaffParams } from '@/api/merchant-staff'
import { getStaffDetail, createStaff, updateStaff, deleteStaff } from '@/api/merchant-staff'

const loading = ref(false)
const submitLoading = ref(false)
const isEdit = ref(false)
const staffId = ref<number | null>(null)

const showPositionPicker = ref(false)
const showDeleteDialog = ref(false)

const positionOptions = [
  { text: '美容师', value: 'groomer' },
  { text: '医师助理', value: 'assistant' },
  { text: '店长', value: 'manager' },
  { text: '前台', value: 'receptionist' },
  { text: '其他', value: 'other' }
]

const statusOptions = [
  { label: '在职', value: 'active' },
  { label: '休息', value: 'rest' },
  { label: '离职', value: 'resigned' }
]

const formData = ref<Partial<Staff>>({
  name: '',
  phone: '',
  employeeNo: '',
  position: '',
  salary: undefined,
  workContent: '',
  hireDate: '',
  status: 'active'
})

const salaryInput = computed({
  get: () => formData.value.salary?.toString() || '',
  set: (val: string) => {
    formData.value.salary = val ? parseFloat(val) : undefined
  }
})

const onPositionConfirm = ({ selectedOptions }: any) => {
  formData.value.position = selectedOptions[0].value
  showPositionPicker.value = false
}

const fetchStaffDetail = async () => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1] as any
  const id = currentPage.options?.id

  if (!id) {
    isEdit.value = false
    return
  }

  isEdit.value = true
  staffId.value = parseInt(id)
  loading.value = true

  try {
    const res = await getStaffDetail(staffId.value)
    formData.value = {
      ...res,
      salary: res.salary ? parseFloat(res.salary.toString()) : undefined
    }
  } catch (error) {
    console.error('获取员工详情失败:', error)
    uni.showToast({ title: '加载失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

const validateForm = (): boolean => {
  if (!formData.value.name?.trim()) {
    uni.showToast({ title: '请输入姓名', icon: 'none' })
    return false
  }
  if (!formData.value.phone?.trim()) {
    uni.showToast({ title: '请输入手机号', icon: 'none' })
    return false
  }
  if (!/^\d{11}$/.test(formData.value.phone)) {
    uni.showToast({ title: '手机号格式不正确', icon: 'none' })
    return false
  }
  if (!formData.value.employeeNo?.trim()) {
    uni.showToast({ title: '请输入工号', icon: 'none' })
    return false
  }
  if (!formData.value.position) {
    uni.showToast({ title: '请选择职位', icon: 'none' })
    return false
  }
  return true
}

const handleSubmit = async () => {
  if (!validateForm()) return

  submitLoading.value = true
  try {
    const data: any = {
      name: formData.value.name,
      phone: formData.value.phone,
      employeeNo: formData.value.employeeNo,
      position: formData.value.position,
      salary: formData.value.salary,
      workContent: formData.value.workContent,
      hireDate: formData.value.hireDate
    }

    if (isEdit.value && staffId.value) {
      data.status = formData.value.status
      await updateStaff(staffId.value, data)
    } else {
      await createStaff(data as CreateStaffParams)
    }

    uni.showToast({ title: isEdit.value ? '保存成功' : '创建成功', icon: 'success' })
    setTimeout(() => {
      uni.navigateBack()
    }, 1500)
  } catch (error) {
    console.error('提交失败:', error)
    uni.showToast({ title: '操作失败', icon: 'none' })
  } finally {
    submitLoading.value = false
  }
}

const handleDelete = () => {
  showDeleteDialog.value = true
}

const confirmDelete = async () => {
  if (!staffId.value) return

  try {
    await deleteStaff(staffId.value)
    uni.showToast({ title: '删除成功', icon: 'success' })
    setTimeout(() => {
      uni.navigateBack()
    }, 1500)
  } catch (error) {
    console.error('删除失败:', error)
    uni.showToast({ title: '删除失败', icon: 'none' })
  }
}

onMounted(() => {
  fetchStaffDetail()
})
</script>

<style scoped lang="scss">
.staff-edit-page {
  min-height: 100vh;
  background: #f7f8fa;
  padding: 20rpx;
}

.loading-container {
  display: flex;
  justify-content: center;
  padding: 100rpx 0;
}

.form-container {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.form-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
}

.card-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #333;
  margin-bottom: 20rpx;
}

.action-buttons {
  display: flex;
  gap: 16rpx;
  margin-top: 20rpx;

  .van-button:first-child {
    flex: 1;
  }

  .van-button:last-child {
    flex: 2;
  }
}
</style>
