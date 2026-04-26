<template>
  <div class="chip-info-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2 class="page-title">{{ isEdit ? '编辑芯片信息' : '录入芯片信息' }}</h2>
      <el-button @click="handleBack">
        <el-icon><ArrowLeft /></el-icon>
        返回详情
      </el-button>
    </div>

    <!-- 宠物信息概览 -->
    <el-card class="pet-summary-card">
      <div class="pet-summary">
        <el-image
          v-if="petInfo.avatar"
          :src="petInfo.avatar"
          style="width: 60px; height: 60px; border-radius: 8px"
          fit="cover"
        />
        <el-icon v-else size="60" color="#dcdfe6">
          <Avatar />
        </el-icon>
        <div class="pet-info">
          <h3>{{ petInfo.name }}</h3>
          <p>
            <el-tag :type="getTypeTag(petInfo.type)" size="small">{{ petInfo.type }}</el-tag>
            <span class="info-text">{{ petInfo.breed }}</span>
            <el-tag :type="petInfo.gender === 'male' ? 'blue' : 'pink'" size="small" style="margin-left: 10px">
              {{ petInfo.gender === 'male' ? '公' : '母' }}
            </el-tag>
          </p>
        </div>
      </div>
    </el-card>

    <!-- 芯片信息表单 -->
    <el-card class="form-card" style="margin-top: 20px">
      <template #header>
        <span class="card-title">芯片信息</span>
      </template>

      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="120px"
        status-icon
      >
        <el-form-item label="芯片编码" prop="chipCode">
          <el-input
            v-model="formData.chipCode"
            placeholder="请输入 15 位数字芯片编码"
            maxlength="15"
            style="width: 300px"
          >
            <template #append>
              <el-button @click="handleScanChip">
                <el-icon><Scan /></el-icon>
                扫码录入
              </el-button>
            </template>
          </el-input>
          <div class="form-tip">
            <el-icon><InfoFilled /></el-icon>
            芯片编码为 15 位数字，可通过扫描芯片二维码自动录入
          </div>
        </el-form-item>

        <el-form-item label="芯片品牌" prop="brand">
          <el-select
            v-model="formData.brand"
            placeholder="请选择芯片品牌"
            style="width: 300px"
            allow-create
            filterable
          >
            <el-option label="瑞沃德" value="瑞沃德" />
            <el-option label="英诺特" value="英诺特" />
            <el-option label="达尔文" value="达尔文" />
            <el-option label="其他" value="其他" />
          </el-select>
        </el-form-item>

        <el-form-item label="植入时间" prop="implantTime">
          <el-date-picker
            v-model="formData.implantTime"
            type="datetime"
            placeholder="选择植入时间"
            style="width: 300px"
            format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>

        <el-form-item label="植入位置" prop="implantLocation">
          <el-select
            v-model="formData.implantLocation"
            placeholder="请选择植入位置"
            style="width: 300px"
            allow-create
            filterable
          >
            <el-option label="颈部皮下" value="颈部皮下" />
            <el-option label="背部皮下" value="背部皮下" />
            <el-option label="左耳后" value="左耳后" />
            <el-option label="右耳后" value="右耳后" />
            <el-option label="其他位置" value="其他位置" />
          </el-select>
        </el-form-item>

        <el-form-item label="备注说明">
          <el-input
            v-model="formData.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入备注说明（可选）"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>

        <!-- 表单操作按钮 -->
        <el-form-item>
          <el-button type="primary" :loading="submitLoading" @click="handleSubmit">
            {{ isEdit ? '保存修改' : '立即录入' }}
          </el-button>
          <el-button @click="handleBack">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 扫码录入对话框 -->
    <el-dialog
      v-model="scanDialogVisible"
      title="扫描芯片二维码"
      width="500px"
    >
      <div class="scan-container">
        <el-result
          icon="info"
          title="扫码设备连接中"
          sub-title="请使用扫码枪扫描芯片二维码，或手动输入芯片编码"
        >
          <template #extra>
            <el-input
              v-model="scanInput"
              placeholder="或手动输入芯片编码"
              maxlength="15"
              @keyup.enter="handleScanConfirm"
            />
          </template>
        </el-result>
      </div>
      <template #footer>
        <el-button @click="scanDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleScanConfirm">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { ArrowLeft, Avatar, InfoFilled, Scan } from '@element-plus/icons-vue'
import {
  getPetIdentityDetail,
  getChipInfo,
  saveChipInfo
} from '@/api/compliance/pet-identity'

// 路由实例
const router = useRouter()
const route = useRoute()

// 表单引用
const formRef = ref<FormInstance>()

// 提交加载状态
const submitLoading = ref(false)

// 是否为编辑模式
const isEdit = computed(() => !!chipInfo.value.chipCode)

// 宠物信息
const petInfo = ref<any>({
  id: '',
  name: '',
  type: '',
  breed: '',
  gender: '',
  avatar: ''
})

// 芯片信息
const chipInfo = ref<any>({
  chipCode: '',
  brand: '',
  implantTime: '',
  implantLocation: '',
  remark: ''
})

// 表单数据
const formData = reactive({
  chipCode: '',
  brand: '',
  implantTime: '',
  implantLocation: '',
  remark: ''
})

// 表单验证规则
const formRules: FormRules = {
  chipCode: [
    { required: true, message: '请输入芯片编码', trigger: 'blur' },
    { pattern: /^\d{15}$/, message: '芯片编码必须为 15 位数字', trigger: 'blur' }
  ],
  brand: [
    { required: true, message: '请选择芯片品牌', trigger: 'change' }
  ],
  implantTime: [
    { required: true, message: '请选择植入时间', trigger: 'change' }
  ],
  implantLocation: [
    { required: true, message: '请选择植入位置', trigger: 'change' }
  ]
}

// 扫码对话框
const scanDialogVisible = ref(false)
const scanInput = ref('')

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
 * 加载宠物信息
 */
const loadPetInfo = async () => {
  const petId = route.query.id
  if (!petId) {
    ElMessage.error('宠物 ID 不能为空')
    return
  }

  try {
    const res = await getPetIdentityDetail(petId)
    if (res.code === 0) {
      petInfo.value = res.data
    }
  } catch (error) {
    console.error('获取宠物信息失败:', error)
    ElMessage.error('获取宠物信息失败')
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
    if (res.code === 0 && res.data) {
      chipInfo.value = res.data
      // 填充表单数据
      formData.chipCode = res.data.chipCode || ''
      formData.brand = res.data.brand || ''
      formData.implantTime = res.data.implantTime || ''
      formData.implantLocation = res.data.implantLocation || ''
      formData.remark = res.data.remark || ''
    }
  } catch (error) {
    console.error('获取芯片信息失败:', error)
  }
}

/**
 * 扫码录入
 */
const handleScanChip = () => {
  scanDialogVisible.value = true
  scanInput.value = ''
}

/**
 * 确认扫码
 */
const handleScanConfirm = () => {
  const code = scanInput.value.trim()
  if (!code) {
    ElMessage.warning('请输入芯片编码')
    return
  }

  if (!/^\d{15}$/.test(code)) {
    ElMessage.error('芯片编码必须为 15 位数字')
    return
  }

  formData.chipCode = code
  scanDialogVisible.value = false
  ElMessage.success('扫码成功')
}

/**
 * 提交表单
 */
const handleSubmit = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (!valid) return

    submitLoading.value = true
    try {
      const petId = route.query.id
      const data = {
        chipCode: formData.chipCode,
        brand: formData.brand,
        implantTime: formData.implantTime,
        implantLocation: formData.implantLocation,
        remark: formData.remark
      }

      const res = await saveChipInfo(petId, data)
      if (res.code === 0) {
        ElMessage.success(isEdit.value ? '修改成功' : '录入成功')
        handleBack()
      } else {
        ElMessage.error(res.message || (isEdit.value ? '修改失败' : '录入失败'))
      }
    } catch (error) {
      console.error('提交失败:', error)
      ElMessage.error(isEdit.value ? '修改失败' : '录入失败')
    } finally {
      submitLoading.value = false
    }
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
  loadPetInfo()
  loadChipInfo()
})
</script>

<style scoped lang="scss">
.chip-info-container {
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
  }

  .pet-summary-card {
    .pet-summary {
      display: flex;
      align-items: center;
      gap: 20px;

      .pet-info {
        h3 {
          margin: 0 0 10px 0;
          font-size: 18px;
          color: #303133;
        }

        .info-text {
          margin-left: 10px;
          color: #606266;
          font-size: 14px;
        }
      }
    }
  }

  .form-card {
    .card-title {
      font-size: 16px;
      font-weight: 600;
      color: #303133;
    }

    .form-tip {
      margin-top: 5px;
      font-size: 12px;
      color: #909399;
      display: flex;
      align-items: center;
      gap: 5px;
    }
  }

  .scan-container {
    padding: 20px;
  }
}
</style>
