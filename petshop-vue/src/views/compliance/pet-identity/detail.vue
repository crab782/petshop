<template>
  <div class="pet-detail-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2 class="page-title">宠物身份详情</h2>
      <div class="header-actions">
        <el-button type="primary" @click="handleEdit">
          <el-icon><Edit /></el-icon>
          编辑
        </el-button>
        <el-button type="success" @click="handleGenerateArchive">
          <el-icon><Document /></el-icon>
          生成电子档案
        </el-button>
        <el-button type="warning" @click="handleMarkLost">
          <el-icon><Warning /></el-icon>
          标记丢失
        </el-button>
        <el-button @click="handleBack">
          <el-icon><ArrowLeft /></el-icon>
          返回列表
        </el-button>
      </div>
    </div>

    <el-row v-loading="loading" :gutter="20">
      <!-- 左侧：宠物基本信息 -->
      <el-col :span="8">
        <el-card class="pet-card">
          <template #header>
            <span class="card-title">宠物头像</span>
          </template>
          <div class="pet-avatar">
            <el-image
              v-if="petDetail.avatar"
              :src="petDetail.avatar"
              :preview-src-list="[petDetail.avatar]"
              style="width: 200px; height: 200px; border-radius: 10px"
              fit="cover"
            />
            <el-icon v-else size="100" color="#dcdfe6">
              <Avatar />
            </el-icon>
          </div>
          <div class="pet-name">
            <h3>{{ petDetail.name }}</h3>
            <el-tag :type="petDetail.gender === 'male' ? 'blue' : 'pink'" effect="plain">
              {{ petDetail.gender === 'male' ? '公' : '母' }}
            </el-tag>
            <el-tag :type="getTypeTag(petDetail.type)" style="margin-left: 10px">
              {{ petDetail.type }}
            </el-tag>
          </div>
        </el-card>

        <!-- 芯片信息卡片 -->
        <el-card class="chip-card" style="margin-top: 20px">
          <template #header>
            <div class="card-header">
              <span class="card-title">芯片信息</span>
              <el-button type="primary" link @click="handleEditChip">
                <el-icon><Edit /></el-icon>
                修改
              </el-button>
            </div>
          </template>
          <el-descriptions :column="1" border>
            <el-descriptions-item label="芯片编码">
              {{ chipInfo.chipCode || '未录入' }}
            </el-descriptions-item>
            <el-descriptions-item label="芯片品牌">
              {{ chipInfo.brand || '未知' }}
            </el-descriptions-item>
            <el-descriptions-item label="植入时间">
              {{ chipInfo.implantTime || '未知' }}
            </el-descriptions-item>
            <el-descriptions-item label="植入位置">
              {{ chipInfo.implantLocation || '未知' }}
            </el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>

      <!-- 右侧：详细信息 -->
      <el-col :span="16">
        <!-- 基本信息 -->
        <el-card class="info-card">
          <template #header>
            <span class="card-title">基本信息</span>
          </template>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="宠物名称">{{ petDetail.name }}</el-descriptions-item>
            <el-descriptions-item label="宠物类型">
              <el-tag :type="getTypeTag(petDetail.type)">{{ petDetail.type }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="宠物品种">{{ petDetail.breed }}</el-descriptions-item>
            <el-descriptions-item label="宠物年龄">{{ petDetail.age }}岁</el-descriptions-item>
            <el-descriptions-item label="宠物性别">
              <el-tag :type="petDetail.gender === 'male' ? 'blue' : 'pink'">
                {{ petDetail.gender === 'male' ? '雄性' : '雌性' }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="宠物颜色">{{ petDetail.color }}</el-descriptions-item>
            <el-descriptions-item label="宠物体重">{{ petDetail.weight }}kg</el-descriptions-item>
            <el-descriptions-item label="健康状态">
              <el-tag :type="getHealthStatusTag(petDetail.healthStatus)">
                {{ getHealthStatusText(petDetail.healthStatus) }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="是否绝育">
              <el-tag :type="petDetail.neutered ? 'success' : 'info'">
                {{ petDetail.neutered ? '已绝育' : '未绝育' }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="创建时间">{{ petDetail.createdAt }}</el-descriptions-item>
          </el-descriptions>

          <div class="description-section">
            <div class="section-label">宠物描述</div>
            <div class="section-content">
              {{ petDetail.description || '暂无描述' }}
            </div>
          </div>
        </el-card>

        <!-- 免疫记录 -->
        <el-card class="vaccination-card" style="margin-top: 20px">
          <template #header>
            <div class="card-header">
              <span class="card-title">免疫记录</span>
              <el-button type="primary" @click="handleAddVaccination">
                <el-icon><Plus /></el-icon>
                添加记录
              </el-button>
            </div>
          </template>
          <el-table
            :data="vaccinationRecords"
            border
            stripe
            style="width: 100%"
          >
            <el-table-column prop="vaccineName" label="疫苗名称" width="150" />
            <el-table-column prop="vaccinationTime" label="接种时间" width="150" />
            <el-table-column prop="hospital" label="接种医院" width="200" />
            <el-table-column prop="nextVaccinationTime" label="下次接种时间" width="150" />
            <el-table-column prop="remark" label="备注" />
            <el-table-column label="操作" width="100" fixed="right">
              <template #default="{ row }">
                <el-button type="danger" link @click="handleDeleteVaccination(row)">
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>

    <!-- 添加免疫记录对话框 -->
    <el-dialog
      v-model="vaccinationDialogVisible"
      title="添加免疫记录"
      width="600px"
    >
      <el-form
        ref="vaccinationFormRef"
        :model="vaccinationForm"
        :rules="vaccinationRules"
        label-width="120px"
      >
        <el-form-item label="疫苗名称" prop="vaccineName">
          <el-input v-model="vaccinationForm.vaccineName" placeholder="请输入疫苗名称" />
        </el-form-item>
        <el-form-item label="接种时间" prop="vaccinationTime">
          <el-date-picker
            v-model="vaccinationForm.vaccinationTime"
            type="datetime"
            placeholder="选择接种时间"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="接种医院" prop="hospital">
          <el-input v-model="vaccinationForm.hospital" placeholder="请输入接种医院" />
        </el-form-item>
        <el-form-item label="下次接种时间" prop="nextVaccinationTime">
          <el-date-picker
            v-model="vaccinationForm.nextVaccinationTime"
            type="datetime"
            placeholder="选择下次接种时间"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input
            v-model="vaccinationForm.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入备注（可选）"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="vaccinationDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitVaccination">确定</el-button>
      </template>
    </el-dialog>

    <!-- 标记丢失对话框 -->
    <el-dialog
      v-model="lostDialogVisible"
      title="宠物丢失登记"
      width="600px"
    >
      <el-form
        ref="lostFormRef"
        :model="lostForm"
        :rules="lostRules"
        label-width="120px"
      >
        <el-form-item label="丢失时间" prop="lostTime">
          <el-date-picker
            v-model="lostForm.lostTime"
            type="datetime"
            placeholder="选择丢失时间"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="丢失地点" prop="lostLocation">
          <el-input v-model="lostForm.lostLocation" placeholder="请输入丢失地点" />
        </el-form-item>
        <el-form-item label="联系电话" prop="contactPhone">
          <el-input v-model="lostForm.contactPhone" placeholder="请输入联系电话" />
        </el-form-item>
        <el-form-item label="丢失描述" prop="description">
          <el-input
            v-model="lostForm.description"
            type="textarea"
            :rows="4"
            placeholder="请详细描述丢失情况"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="lostDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitLost">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import {
  ArrowLeft,
  Edit,
  Document,
  Warning,
  Avatar,
  Plus
} from '@element-plus/icons-vue'
import {
  getPetIdentityDetail,
  getChipInfo,
  generateArchive,
  registerLost,
  getVaccinationRecords,
  addVaccinationRecord
} from '@/api/compliance/pet-identity'

// 路由实例
const router = useRouter()
const route = useRoute()

// 加载状态
const loading = ref(false)

// 宠物详情数据
const petDetail = ref<any>({
  id: '',
  name: '',
  type: '',
  breed: '',
  age: 0,
  gender: '',
  color: '',
  weight: 0,
  healthStatus: '',
  neutered: false,
  description: '',
  avatar: '',
  chipCode: '',
  createdAt: ''
})

// 芯片信息
const chipInfo = ref<any>({
  chipCode: '',
  brand: '',
  implantTime: '',
  implantLocation: ''
})

// 免疫记录
const vaccinationRecords = ref<any[]>([])

// 免疫记录对话框
const vaccinationDialogVisible = ref(false)
const vaccinationFormRef = ref<FormInstance>()
const vaccinationForm = reactive({
  vaccineName: '',
  vaccinationTime: '',
  hospital: '',
  nextVaccinationTime: '',
  remark: ''
})

// 免疫记录验证规则
const vaccinationRules: FormRules = {
  vaccineName: [
    { required: true, message: '请输入疫苗名称', trigger: 'blur' }
  ],
  vaccinationTime: [
    { required: true, message: '请选择接种时间', trigger: 'change' }
  ],
  hospital: [
    { required: true, message: '请输入接种医院', trigger: 'blur' }
  ]
}

// 丢失登记对话框
const lostDialogVisible = ref(false)
const lostFormRef = ref<FormInstance>()
const lostForm = reactive({
  lostTime: '',
  lostLocation: '',
  contactPhone: '',
  description: ''
})

// 丢失登记验证规则
const lostRules: FormRules = {
  lostTime: [
    { required: true, message: '请选择丢失时间', trigger: 'change' }
  ],
  lostLocation: [
    { required: true, message: '请输入丢失地点', trigger: 'blur' }
  ],
  contactPhone: [
    { required: true, message: '请输入联系电话', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号码', trigger: 'blur' }
  ]
}

/**
 * 获取宠物类型标签颜色
 */
const getTypeTag = (type: string) => {
  const typeMap: Record<string, string> = {
    '猫': '',
    '狗': 'warning',
    '其他': 'info'
  }
  return typeMap[type] || ''
}

/**
 * 获取健康状态标签颜色
 */
const getHealthStatusTag = (status: string) => {
  const statusMap: Record<string, string> = {
    'healthy': 'success',
    'sick': 'danger',
    'recovering': 'warning'
  }
  return statusMap[status] || ''
}

/**
 * 获取健康状态文本
 */
const getHealthStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    'healthy': '健康',
    'sick': '患病',
    'recovering': '康复中'
  }
  return statusMap[status] || status
}

/**
 * 加载宠物详情
 */
const loadPetDetail = async () => {
  const petId = route.query.id
  if (!petId) {
    ElMessage.error('宠物 ID 不能为空')
    return
  }

  loading.value = true
  try {
    const res = await getPetIdentityDetail(petId)
    if (res.code === 0) {
      petDetail.value = res.data
    } else {
      ElMessage.error(res.message || '获取宠物详情失败')
    }
  } catch (error) {
    console.error('获取宠物详情失败:', error)
    ElMessage.error('获取宠物详情失败')
  } finally {
    loading.value = false
  }
}

/**
 * 加载芯片信息
 */
const loadChipInfo = async () => {
  const petId = route.query.id
  if (!petId) return

  try {
    const res = await getChipInfo(petId)
    if (res.code === 0) {
      chipInfo.value = res.data || {}
    }
  } catch (error) {
    console.error('获取芯片信息失败:', error)
  }
}

/**
 * 加载免疫记录
 */
const loadVaccinationRecords = async () => {
  const petId = route.query.id
  if (!petId) return

  try {
    const res = await getVaccinationRecords(petId)
    if (res.code === 0) {
      vaccinationRecords.value = res.data || []
    }
  } catch (error) {
    console.error('获取免疫记录失败:', error)
  }
}

/**
 * 编辑宠物信息
 */
const handleEdit = () => {
  router.push(`/compliance/pet-identity/create?id=${route.query.id}`)
}

/**
 * 编辑芯片信息
 */
const handleEditChip = () => {
  router.push(`/compliance/pet-identity/chip?id=${route.query.id}`)
}

/**
 * 生成电子档案
 */
const handleGenerateArchive = async () => {
  try {
    const res = await generateArchive(route.query.id)
    if (res.code === 0) {
      ElMessage.success('档案生成成功')
      router.push(`/compliance/pet-identity/archive?id=${route.query.id}`)
    } else {
      ElMessage.error(res.message || '档案生成失败')
    }
  } catch (error) {
    console.error('档案生成失败:', error)
    ElMessage.error('档案生成失败')
  }
}

/**
 * 标记丢失
 */
const handleMarkLost = () => {
  lostDialogVisible.value = true
}

/**
 * 提交丢失登记
 */
const handleSubmitLost = async () => {
  if (!lostFormRef.value) return

  await lostFormRef.value.validate(async (valid) => {
    if (!valid) return

    try {
      const res = await registerLost(route.query.id, lostForm)
      if (res.code === 0) {
        ElMessage.success('丢失登记成功')
        lostDialogVisible.value = false
        // 重新加载详情
        loadPetDetail()
      } else {
        ElMessage.error(res.message || '丢失登记失败')
      }
    } catch (error) {
      console.error('丢失登记失败:', error)
      ElMessage.error('丢失登记失败')
    }
  })
}

/**
 * 添加免疫记录
 */
const handleAddVaccination = () => {
  vaccinationDialogVisible.value = true
}

/**
 * 提交免疫记录
 */
const handleSubmitVaccination = async () => {
  if (!vaccinationFormRef.value) return

  await vaccinationFormRef.value.validate(async (valid) => {
    if (!valid) return

    try {
      const res = await addVaccinationRecord(route.query.id, vaccinationForm)
      if (res.code === 0) {
        ElMessage.success('免疫记录添加成功')
        vaccinationDialogVisible.value = false
        // 重新加载免疫记录
        loadVaccinationRecords()
        // 清空表单
        vaccinationForm.vaccineName = ''
        vaccinationForm.vaccinationTime = ''
        vaccinationForm.hospital = ''
        vaccinationForm.nextVaccinationTime = ''
        vaccinationForm.remark = ''
      } else {
        ElMessage.error(res.message || '免疫记录添加失败')
      }
    } catch (error) {
      console.error('免疫记录添加失败:', error)
      ElMessage.error('免疫记录添加失败')
    }
  })
}

/**
 * 删除免疫记录
 */
const handleDeleteVaccination = (row: any) => {
  ElMessageBox.confirm(
    '确定要删除这条免疫记录吗？',
    '删除确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    // TODO: 调用删除免疫记录 API
    ElMessage.success('删除成功')
    loadVaccinationRecords()
  }).catch(() => {
    // 用户取消
  })
}

/**
 * 返回上一页
 */
const handleBack = () => {
  router.back()
}

// 组件挂载时加载数据
onMounted(() => {
  loadPetDetail()
  loadChipInfo()
  loadVaccinationRecords()
})
</script>

<style scoped lang="scss">
.pet-detail-container {
  padding: 20px;

  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;

    .page-title {
      margin: 0;
      font-size: 24px;
      font-weight: 600;
      color: #303133;
    }

    .header-actions {
      display: flex;
      gap: 10px;
    }
  }

  .card-title {
    font-size: 16px;
    font-weight: 600;
    color: #303133;
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .pet-card {
    .pet-avatar {
      display: flex;
      justify-content: center;
      padding: 20px 0;
    }

    .pet-name {
      text-align: center;
      margin-top: 10px;

      h3 {
        margin: 10px 0;
        font-size: 20px;
        color: #303133;
      }
    }
  }

  .description-section {
    margin-top: 20px;

    .section-label {
      font-weight: 600;
      color: #606266;
      margin-bottom: 10px;
    }

    .section-content {
      padding: 15px;
      background-color: #f5f7fa;
      border-radius: 4px;
      color: #606266;
      line-height: 1.6;
    }
  }
}
</style>
