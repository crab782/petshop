<template>
  <div class="pet-create-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2 class="page-title">{{ isEdit ? '编辑宠物身份' : '录入宠物身份' }}</h2>
      <el-button @click="handleBack">
        <el-icon><ArrowLeft /></el-icon>
        返回列表
      </el-button>
    </div>

    <!-- 宠物信息表单 -->
    <el-card class="form-card">
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="120px"
        status-icon
      >
        <el-divider content-position="left">基本信息</el-divider>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="宠物名称" prop="name">
              <el-input
                v-model="formData.name"
                placeholder="请输入宠物名称"
                maxlength="50"
                show-word-limit
              />
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="宠物类型" prop="type">
              <el-select v-model="formData.type" placeholder="请选择宠物类型" style="width: 100%">
                <el-option label="猫" value="猫" />
                <el-option label="狗" value="狗" />
                <el-option label="其他" value="其他" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="宠物品种" prop="breed">
              <el-input
                v-model="formData.breed"
                placeholder="请输入宠物品种"
                maxlength="50"
              />
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="宠物年龄" prop="age">
              <el-input-number
                v-model="formData.age"
                :min="0"
                :max="50"
                controls-position="right"
                style="width: 100%"
              />
              <span class="form-tip">单位：岁</span>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="宠物性别" prop="gender">
              <el-radio-group v-model="formData.gender">
                <el-radio label="male">雄性</el-radio>
                <el-radio label="female">雌性</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="宠物颜色" prop="color">
              <el-input
                v-model="formData.color"
                placeholder="请输入宠物颜色"
                maxlength="50"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="宠物体重" prop="weight">
              <el-input-number
                v-model="formData.weight"
                :min="0"
                :max="200"
                :precision="2"
                :step="0.1"
                controls-position="right"
                style="width: 100%"
              />
              <span class="form-tip">单位：kg</span>
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="健康状态" prop="healthStatus">
              <el-select v-model="formData.healthStatus" placeholder="请选择健康状态" style="width: 100%">
                <el-option label="健康" value="healthy" />
                <el-option label="患病" value="sick" />
                <el-option label="康复中" value="recovering" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="是否绝育" prop="neutered">
              <el-radio-group v-model="formData.neutered">
                <el-radio :label="true">是</el-radio>
                <el-radio :label="false">否</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="宠物头像" prop="avatar">
              <el-upload
                class="avatar-uploader"
                :action="uploadUrl"
                :show-file-list="false"
                :on-success="handleAvatarSuccess"
                :before-upload="beforeAvatarUpload"
              >
                <img v-if="formData.avatar" :src="formData.avatar" class="avatar" />
                <el-icon v-else class="avatar-uploader-icon">
                  <Plus />
                </el-icon>
              </el-upload>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="宠物描述" prop="description">
              <el-input
                v-model="formData.description"
                type="textarea"
                :rows="4"
                placeholder="请输入宠物描述（可选）"
                maxlength="500"
                show-word-limit
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider content-position="left">芯片信息（可选）</el-divider>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="芯片编码" prop="chipCode">
              <el-input
                v-model="formData.chipCode"
                placeholder="请输入 15 位芯片编码"
                maxlength="15"
              />
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="芯片品牌" prop="chipBrand">
              <el-input
                v-model="formData.chipBrand"
                placeholder="请输入芯片品牌"
                maxlength="50"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 表单操作按钮 -->
        <el-form-item>
          <el-button type="primary" :loading="submitLoading" @click="handleSubmit">
            {{ isEdit ? '保存修改' : '立即创建' }}
          </el-button>
          <el-button @click="handleBack">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { ArrowLeft, Plus } from '@element-plus/icons-vue'
import {
  createPetIdentity,
  updatePetIdentity,
  getPetIdentityDetail
} from '@/api/compliance/pet-identity'

// 路由实例
const router = useRouter()
const route = useRoute()

// 表单引用
const formRef = ref<FormInstance>()

// 提交加载状态
const submitLoading = ref(false)

// 是否为编辑模式
const isEdit = computed(() => !!route.query.id)

// 上传地址（实际项目中应替换为真实上传接口）
const uploadUrl = ref('/api/upload')

// 表单数据
const formData = reactive({
  name: '',
  type: '',
  breed: '',
  age: 0,
  gender: 'male' as 'male' | 'female',
  color: '',
  weight: 0,
  healthStatus: 'healthy' as 'healthy' | 'sick' | 'recovering',
  neutered: false,
  description: '',
  avatar: '',
  chipCode: '',
  chipBrand: ''
})

// 表单验证规则
const formRules: FormRules = {
  name: [
    { required: true, message: '请输入宠物名称', trigger: 'blur' },
    { min: 1, max: 50, message: '长度在 1 到 50 个字符', trigger: 'blur' }
  ],
  type: [
    { required: true, message: '请选择宠物类型', trigger: 'change' }
  ],
  breed: [
    { required: true, message: '请输入宠物品种', trigger: 'blur' },
    { max: 50, message: '长度不能超过 50 个字符', trigger: 'blur' }
  ],
  age: [
    { required: true, message: '请输入宠物年龄', trigger: 'blur' }
  ],
  gender: [
    { required: true, message: '请选择宠物性别', trigger: 'change' }
  ],
  color: [
    { required: true, message: '请输入宠物颜色', trigger: 'blur' },
    { max: 50, message: '长度不能超过 50 个字符', trigger: 'blur' }
  ],
  weight: [
    { required: true, message: '请输入宠物体重', trigger: 'blur' }
  ],
  healthStatus: [
    { required: true, message: '请选择健康状态', trigger: 'change' }
  ],
  chipCode: [
    {
      pattern: /^\d{15}$/,
      message: '芯片编码必须为 15 位数字',
      trigger: 'blur'
    }
  ]
}

/**
 * 头像上传成功回调
 */
const handleAvatarSuccess = (response: any) => {
  if (response.code === 0) {
    formData.avatar = response.data?.url || ''
    ElMessage.success('头像上传成功')
  } else {
    ElMessage.error(response.message || '头像上传失败')
  }
}

/**
 * 头像上传前验证
 */
const beforeAvatarUpload = (file: File) => {
  const isImage = file.type.startsWith('image/')
  const isLt2M = file.size / 1024 / 1024 < 2

  if (!isImage) {
    ElMessage.error('只能上传图片文件')
  }
  if (!isLt2M) {
    ElMessage.error('图片大小不能超过 2MB')
  }
  return isImage && isLt2M
}

/**
 * 加载宠物详情（编辑模式）
 */
const loadPetDetail = async () => {
  const petId = route.query.id
  if (!petId) return

  try {
    const res = await getPetIdentityDetail(petId)
    if (res.code === 0) {
      const pet = res.data
      // 填充表单数据
      Object.assign(formData, {
        name: pet.name,
        type: pet.type,
        breed: pet.breed,
        age: pet.age,
        gender: pet.gender,
        color: pet.color,
        weight: pet.weight,
        healthStatus: pet.healthStatus,
        neutered: pet.neutered,
        description: pet.description,
        avatar: pet.avatar,
        chipCode: pet.chipCode,
        chipBrand: pet.chipBrand
      })
    } else {
      ElMessage.error(res.message || '获取宠物详情失败')
    }
  } catch (error) {
    console.error('获取宠物详情失败:', error)
    ElMessage.error('获取宠物详情失败')
  }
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
      const data = {
        ...formData,
        // 转换数据类型
        age: Number(formData.age),
        weight: Number(formData.weight)
      }

      let res
      if (isEdit.value) {
        // 编辑模式
        res = await updatePetIdentity(route.query.id, data)
      } else {
        // 创建模式
        res = await createPetIdentity(data)
      }

      if (res.code === 0) {
        ElMessage.success(isEdit.value ? '修改成功' : '创建成功')
        handleBack()
      } else {
        ElMessage.error(res.message || (isEdit.value ? '修改失败' : '创建失败'))
      }
    } catch (error) {
      console.error('提交失败:', error)
      ElMessage.error(isEdit.value ? '修改失败' : '创建失败')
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
  if (isEdit.value) {
    loadPetDetail()
  }
})
</script>

<style scoped lang="scss">
.pet-create-container {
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

  .form-card {
    .form-tip {
      margin-left: 10px;
      font-size: 12px;
      color: #909399;
    }

    .avatar-uploader {
      :deep(.el-upload) {
        border: 1px dashed var(--el-border-color);
        border-radius: 6px;
        cursor: pointer;
        position: relative;
        overflow: hidden;
        transition: var(--el-transition-duration-fast);
      }

      :deep(.el-upload:hover) {
        border-color: var(--el-color-primary);
      }

      .avatar-uploader-icon {
        font-size: 28px;
        color: #8c939d;
        width: 178px;
        height: 178px;
        text-align: center;
        line-height: 178px;
      }

      .avatar {
        width: 178px;
        height: 178px;
        display: block;
        object-fit: cover;
      }
    }
  }
}
</style>
