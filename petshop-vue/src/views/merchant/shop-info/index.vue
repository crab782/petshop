<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  ElCard,
  ElForm,
  ElFormItem,
  ElInput,
  ElButton,
  ElMessage,
  ElAvatar,
  ElIcon,
  ElTabs,
  ElTabPane,
  ElRow,
  ElCol,
  ElTimeSelect,
  ElCheckboxGroup,
  ElCheckbox,
  ElDialog,
  type FormInstance,
  type FormRules
} from 'element-plus'
import { Shop, User, Location, Clock, Phone, Email } from '@element-plus/icons-vue'
import { useAsync, useForm } from '@/composables'
import {
  getMerchantShopInfo,
  updateMerchantShopInfo,
  type MerchantShopInfo,
  type ShopBusinessHours
} from '@/api/merchant'

const router = useRouter()
const formRef = ref<FormInstance>()
const mapDialogVisible = ref(false)
const selectedLocation = ref({ lat: 39.9042, lng: 116.4074, address: '' })

const weekDays = [
  { label: '周一', value: 1 },
  { label: '周二', value: 2 },
  { label: '周三', value: 3 },
  { label: '周四', value: 4 },
  { label: '周五', value: 5 },
  { label: '周六', value: 6 },
  { label: '周日', value: 0 }
]

const initialFormData: MerchantShopInfo = {
  name: '',
  description: '',
  logo: '',
  contactPerson: '',
  phone: '',
  email: '',
  address: '',
  latitude: null,
  longitude: null,
  businessHours: {
    businessDays: [1, 2, 3, 4, 5],
    startTime: '09:00',
    endTime: '18:00',
    breakStartTime: null,
    breakEndTime: null,
    holidayHours: null
  }
}

const rules: FormRules = {
  name: [
    { required: true, message: '请输入店铺名称', trigger: 'blur' },
    { min: 2, max: 100, message: '店铺名称长度为 2-100 个字符', trigger: 'blur' }
  ],
  contactPerson: [
    { required: true, message: '请输入联系人', trigger: 'blur' },
    { max: 50, message: '联系人姓名最多 50 个字符', trigger: 'blur' }
  ],
  phone: [
    { required: true, message: '请输入联系电话', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号格式', trigger: 'blur' }
  ],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }
  ],
  address: [
    { required: true, message: '请输入店铺地址', trigger: 'blur' },
    { max: 255, message: '店铺地址最多 255 个字符', trigger: 'blur' }
  ]
}

const { formData, reset: resetForm } = useForm<MerchantShopInfo>(initialFormData)

const shopInfoAsync = useAsync<MerchantShopInfo>(async () => {
  try {
    const result = await getMerchantShopInfo()
    return result
  } catch (error) {
    ElMessage.error('获取店铺信息失败')
    return initialFormData
  }
})

const loading = computed(() => shopInfoAsync.loading.value)
const shopInfoData = computed(() => shopInfoAsync.data.value || initialFormData)

const businessHoursForm = computed({
  get: () => formData.businessHours || initialFormData.businessHours,
  set: (val: ShopBusinessHours) => {
    formData.businessHours = val
  }
})

const fetchShopInfo = async () => {
  const result = await shopInfoAsync.execute()
  if (result) {
    resetForm(result)
    if (result.latitude && result.longitude) {
      selectedLocation.value = {
        lat: result.latitude,
        lng: result.longitude,
        address: result.address || ''
      }
    }
  }
}

const handleSaveBasic = async () => {
  if (!formRef.value) return

  try {
    await formRef.value.validate()
  } catch {
    ElMessage.error('请检查表单填写是否正确')
    return
  }

  try {
    await updateMerchantShopInfo({
      name: formData.name,
      description: formData.description,
      logo: formData.logo,
      contactPerson: formData.contactPerson,
      phone: formData.phone,
      email: formData.email,
      address: formData.address,
      latitude: formData.latitude,
      longitude: formData.longitude
    })
    ElMessage.success('保存成功')
  } catch (error) {
    ElMessage.error('保存失败，请稍后重试')
  }
}

const handleSaveBusinessHours = async () => {
  try {
    await updateMerchantShopInfo({
      businessHours: businessHoursForm.value
    })
    ElMessage.success('营业时间保存成功')
  } catch (error) {
    ElMessage.error('保存失败，请稍后重试')
  }
}

const openMapDialog = () => {
  mapDialogVisible.value = true
}

const handleSelectLocation = (location: { lat: number; lng: number; address: string }) => {
  selectedLocation.value = location
  formData.latitude = location.lat
  formData.longitude = location.lng
  if (location.address) {
    formData.address = location.address
  }
  mapDialogVisible.value = false
  ElMessage.success('位置选择成功')
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
}

onMounted(() => {
  fetchShopInfo()
})
</script>

<template>
  <div class="shop-info">
    <div class="page-header">
      <h2 class="page-title">店铺信息管理</h2>
    </div>

    <el-tabs>
      <el-tab-pane label="基本信息">
        <el-card v-loading="loading" class="info-card">
          <template #header>
            <div class="card-header">
              <el-icon><Shop /></el-icon>
              <span>店铺基本信息</span>
            </div>
          </template>

          <el-form
            ref="formRef"
            :model="formData"
            :rules="rules"
            label-width="100px"
            class="shop-form"
          >
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="店铺名称" prop="name">
                  <el-input
                    v-model="formData.name"
                    placeholder="请输入店铺名称"
                    :disabled="loading"
                  />
                </el-form-item>
              </el-col>

              <el-col :span="12">
                <el-form-item label="店铺 Logo">
                  <div class="logo-section">
                    <el-avatar :size="80" :src="formData.logo" :icon="Shop" />
                    <el-button size="small" class="mt-2">
                      更换 Logo
                    </el-button>
                  </div>
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="联系人" prop="contactPerson">
                  <el-input
                    v-model="formData.contactPerson"
                    placeholder="请输入联系人姓名"
                    :disabled="loading"
                  >
                    <template #prefix>
                      <el-icon><User /></el-icon>
                    </template>
                  </el-input>
                </el-form-item>
              </el-col>

              <el-col :span="12">
                <el-form-item label="联系电话" prop="phone">
                  <el-input
                    v-model="formData.phone"
                    placeholder="请输入联系电话"
                    :disabled="loading"
                  >
                    <template #prefix>
                      <el-icon><Phone /></el-icon>
                    </template>
                  </el-input>
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="邮箱" prop="email">
                  <el-input
                    v-model="formData.email"
                    placeholder="请输入邮箱"
                    :disabled="loading"
                  >
                    <template #prefix>
                      <el-icon><Email /></el-icon>
                    </template>
                  </el-input>
                </el-form-item>
              </el-col>

              <el-col :span="12">
                <el-form-item label="店铺地址" prop="address">
                  <div class="address-input">
                    <el-input
                      v-model="formData.address"
                      placeholder="请输入店铺地址"
                      :disabled="loading"
                    >
                      <template #prefix>
                        <el-icon><Location /></el-icon>
                      </template>
                    </el-input>
                    <el-button type="primary" @click="openMapDialog">
                      地图选择
                    </el-button>
                  </div>
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="20">
              <el-col :span="24">
                <el-form-item label="店铺描述">
                  <el-input
                    v-model="formData.description"
                    type="textarea"
                    :rows="3"
                    placeholder="请输入店铺描述"
                    :disabled="loading"
                    maxlength="500"
                    show-word-limit
                  />
                </el-form-item>
              </el-col>
            </el-row>

            <el-form-item>
              <el-button type="primary" :loading="loading" @click="handleSaveBasic">
                保存基本信息
              </el-button>
              <el-button @click="router.push('/merchant/shop-settings')">
                返回设置
              </el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-tab-pane>

      <el-tab-pane label="营业时间">
        <el-card v-loading="loading" class="settings-card">
          <template #header>
            <div class="card-header">
              <el-icon><Clock /></el-icon>
              <span>营业时间设置</span>
            </div>
          </template>

          <el-form label-width="140px" class="business-hours-form">
            <el-form-item label="营业日设置">
              <el-checkbox-group v-model="businessHoursForm.businessDays">
                <el-checkbox
                  v-for="day in weekDays"
                  :key="day.value"
                  :value="day.value"
                  :disabled="loading"
                >
                  {{ day.label }}
                </el-checkbox>
              </el-checkbox-group>
            </el-form-item>

            <el-form-item label="每日营业时间">
              <div class="time-range">
                <el-time-select
                  v-model="businessHoursForm.startTime"
                  placeholder="开始时间"
                  start="00:00"
                  step="00:30"
                  end="23:30"
                  :disabled="loading"
                  style="width: 150px;"
                />
                <span class="time-separator">至</span>
                <el-time-select
                  v-model="businessHoursForm.endTime"
                  placeholder="结束时间"
                  start="00:00"
                  step="00:30"
                  end="23:30"
                  :disabled="loading"
                  style="width: 150px;"
                />
              </div>
            </el-form-item>

            <el-divider />

            <el-form-item label="休息时间段">
              <div class="time-range">
                <el-time-select
                  v-model="businessHoursForm.breakStartTime"
                  placeholder="休息开始"
                  start="00:00"
                  step="00:30"
                  end="23:30"
                  :disabled="loading"
                  clearable
                  style="width: 150px;"
                />
                <span class="time-separator">至</span>
                <el-time-select
                  v-model="businessHoursForm.breakEndTime"
                  placeholder="休息结束"
                  start="00:00"
                  step="00:30"
                  end="23:30"
                  :disabled="loading"
                  clearable
                  style="width: 150px;"
                />
              </div>
              <div class="form-tip">可选，如午休时间 12:00-13:00</div>
            </el-form-item>

            <el-form-item label="节假日营业">
              <el-select
                v-model="businessHoursForm.holidayHours"
                placeholder="请选择"
                :disabled="loading"
                clearable
                style="width: 200px;"
              >
                <el-option label="正常营业" :value="true" />
                <el-option label="休息" :value="false" />
              </el-select>
              <div class="form-tip">设置国家法定节假日是否营业</div>
            </el-form-item>

            <el-form-item>
              <el-button type="primary" :loading="loading" @click="handleSaveBusinessHours">
                保存营业时间
              </el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-tab-pane>

      <el-tab-pane label="联系方式">
        <el-card v-loading="loading" class="settings-card">
          <template #header>
            <div class="card-header">
              <el-icon><Phone /></el-icon>
              <span>联系方式管理</span>
            </div>
          </template>

          <el-descriptions :column="1" border>
            <el-descriptions-item label="店铺名称">
              {{ shopInfoData.name }}
            </el-descriptions-item>
            <el-descriptions-item label="联系人">
              {{ shopInfoData.contactPerson || '-' }}
            </el-descriptions-item>
            <el-descriptions-item label="联系电话">
              {{ shopInfoData.phone || '-' }}
            </el-descriptions-item>
            <el-descriptions-item label="邮箱">
              {{ shopInfoData.email || '-' }}
            </el-descriptions-item>
            <el-descriptions-item label="店铺地址">
              {{ shopInfoData.address || '-' }}
            </el-descriptions-item>
            <el-descriptions-item label="地理位置">
              <span v-if="shopInfoData.latitude && shopInfoData.longitude">
                纬度：{{ shopInfoData.latitude }}, 经度：{{ shopInfoData.longitude }}
              </span>
              <span v-else>未设置</span>
            </el-descriptions-item>
            <el-descriptions-item label="更新时间">
              {{ formatDate(shopInfoData.updatedAt || '') }}
            </el-descriptions-item>
          </el-descriptions>

          <div class="action-buttons">
            <el-button type="primary" @click="router.push('/merchant/shop-info')">
              编辑信息
            </el-button>
          </div>
        </el-card>
      </el-tab-pane>
    </el-tabs>

    <el-dialog
      v-model="mapDialogVisible"
      title="选择店铺位置"
      width="800px"
      :close-on-click-modal="false"
    >
      <div class="map-container">
        <div class="map-placeholder">
          <el-icon :size="60"><Location /></el-icon>
          <p>地图组件占位符</p>
          <p class="tip">实际项目中可集成高德地图/百度地图 SDK</p>
        </div>
      </div>
      <template #footer>
        <el-button @click="mapDialogVisible = false">取消</el-button>
        <el-button
          type="primary"
          @click="handleSelectLocation(selectedLocation)"
        >
          确认选择
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.shop-info {
  padding: 0;
}

.page-header {
  margin-bottom: 20px;
}

.page-title {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.info-card,
.settings-card {
  border-radius: 8px;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  font-size: 16px;
  color: #303133;
}

.shop-form {
  padding: 20px 0;
}

.logo-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.address-input {
  display: flex;
  gap: 10px;
}

.address-input .el-input {
  flex: 1;
}

.business-hours-form {
  max-width: 600px;
}

.time-range {
  display: flex;
  align-items: center;
  gap: 12px;
}

.time-separator {
  color: #909399;
  font-size: 14px;
}

.form-tip {
  margin-top: 8px;
  font-size: 12px;
  color: #909399;
}

.form-tip {
  margin-left: 140px;
}

.action-buttons {
  margin-top: 20px;
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}

.map-container {
  height: 400px;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
}

.map-placeholder {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  color: #909399;
}

.map-placeholder .tip {
  font-size: 12px;
  color: #c0c4cc;
}

:deep(.el-tabs__nav-wrap) {
  background: #fff;
  padding: 0 20px;
  border-radius: 8px 8px 0 0;
}

:deep(.el-tabs__content) {
  background: #f5f7fa;
  padding: 20px;
}

:deep(.el-descriptions__label) {
  width: 120px;
}

.mt-2 {
  margin-top: 8px;
}
</style>
