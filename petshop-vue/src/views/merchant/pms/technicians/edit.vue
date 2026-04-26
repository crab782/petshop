<template>
  <div class="technician-edit-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>{{ isEdit ? '编辑技师' : '添加技师' }}</span>
          <el-button @click="handleBack">返回</el-button>
        </div>
      </template>

      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="120px"
      >
        <el-form-item label="技师类型" required>
          <el-radio-group v-model="form.technicianType">
            <el-radio-button label="technician">技师</el-radio-button>
            <el-radio-button label="veterinarian">兽医</el-radio-button>
            <el-radio-button label="nurse">护士</el-radio-button>
          </el-radio-group>
        </el-form-item>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="工号" prop="employeeNo">
              <el-input v-model="form.employeeNo" placeholder="请输入工号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="姓名" prop="name">
              <el-input v-model="form.name" placeholder="请输入姓名" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="性别" prop="gender">
              <el-radio-group v-model="form.gender">
                <el-radio label="male">男</el-radio>
                <el-radio label="female">女</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系电话" prop="phone">
              <el-input v-model="form.phone" placeholder="请输入联系电话" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="邮箱" prop="email">
              <el-input v-model="form.email" placeholder="请输入邮箱" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="入职日期" prop="hireDate">
              <el-date-picker
                v-model="form.hireDate"
                type="date"
                placeholder="选择入职日期"
                style="width: 100%"
                format="YYYY-MM-DD"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="技能等级" prop="level">
              <el-select v-model="form.level" placeholder="请选择技能等级" style="width: 100%">
                <el-option label="初级" value="junior" />
                <el-option label="中级" value="intermediate" />
                <el-option label="高级" value="senior" />
                <el-option label="专家" value="expert" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="佣金比例 (%)" prop="commissionRate">
              <el-input-number
                v-model="form.commissionRate"
                :min="0"
                :max="100"
                :precision="2"
                :step="1"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="基本工资" prop="baseSalary">
              <el-input-number
                v-model="form.baseSalary"
                :min="0"
                :precision="2"
                :step="100"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态" prop="workStatus">
              <el-select v-model="form.workStatus" placeholder="请选择状态" style="width: 100%">
                <el-option label="在职" value="active" />
                <el-option label="休假" value="on_leave" />
                <el-option label="离职" value="resigned" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="擅长领域" prop="specialization">
          <el-select
            v-model="form.specialization"
            multiple
            placeholder="请选择擅长领域"
            style="width: 100%"
          >
            <el-option label="宠物美容" value="grooming" />
            <el-option label="宠物医疗" value="medical" />
            <el-option label="宠物护理" value="care" />
            <el-option label="宠物训练" value="training" />
            <el-option label="宠物营养" value="nutrition" />
            <el-option label="外科手术" value="surgery" />
            <el-option label="中兽医" value="tcm" />
            <el-option label="皮肤病" value="dermatology" />
          </el-select>
        </el-form-item>

        <el-form-item label="资质证书" prop="certificates">
          <el-select
            v-model="form.certificates"
            multiple
            placeholder="请选择资质证书"
            style="width: 100%"
          >
            <el-option label="宠物美容师资格证" value="groomer_cert" />
            <el-option label="执业兽医资格证" value="vet_license" />
            <el-option label="宠物护理师证" value="care_cert" />
            <el-option label="宠物训练师证" value="trainer_cert" />
            <el-option label="动物营养师证" value="nutritionist_cert" />
          </el-select>
        </el-form-item>

        <el-form-item label="个人简介" prop="bio">
          <el-input
            v-model="form.bio"
            type="textarea"
            :rows="4"
            placeholder="请输入个人简介"
          />
        </el-form-item>

        <el-form-item label="头像" prop="avatar">
          <el-upload
            class="avatar-uploader"
            :auto-upload="false"
            :show-file-list="false"
            :on-change="handleAvatarChange"
          >
            <img v-if="avatarUrl" :src="avatarUrl" class="avatar" />
            <el-icon v-else class="avatar-uploader-icon"><Plus /></el-icon>
          </el-upload>
          <div class="upload-tip">支持 JPG/PNG 格式，大小不超过 2MB</div>
        </el-form-item>

        <el-form-item label="作品展示" prop="portfolio">
          <el-upload
            class="portfolio-uploader"
            :auto-upload="false"
            :limit="9"
            :on-change="handlePortfolioChange"
            list-type="picture-card"
          >
            <el-icon><Plus /></el-icon>
          </el-upload>
          <div class="upload-tip">支持 JPG/PNG 格式，最多上传 9 张</div>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" :loading="submitting" @click="handleSubmit">
            保存
          </el-button>
          <el-button @click="handleBack">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import {
  getTechnicianDetail,
  createTechnician,
  updateTechnician
} from '@/api/pms/technician'

const route = useRoute()
const router = useRouter()
const formRef = ref<FormInstance>()
const submitting = ref(false)
const avatarUrl = ref('')
const portfolioFiles = ref<File[]>([])

const isEdit = computed(() => !!route.query.id)

const form = reactive({
  employeeNo: '',
  name: '',
  gender: 'male',
  technicianType: 'technician',
  phone: '',
  email: '',
  hireDate: '',
  level: 'junior',
  commissionRate: 10,
  baseSalary: 3000,
  workStatus: 'active',
  specialization: [] as string[],
  certificates: [] as string[],
  bio: '',
  avatar: ''
})

const rules = reactive<FormRules>({
  employeeNo: [
    { required: true, message: '请输入工号', trigger: 'blur' },
    { min: 3, max: 20, message: '长度在 3 到 20 个字符', trigger: 'blur' }
  ],
  name: [
    { required: true, message: '请输入姓名', trigger: 'blur' },
    { min: 2, max: 50, message: '长度在 2 到 50 个字符', trigger: 'blur' }
  ],
  phone: [
    { required: true, message: '请输入联系电话', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }
  ],
  hireDate: [
    { required: true, message: '请选择入职日期', trigger: 'change' }
  ],
  level: [
    { required: true, message: '请选择技能等级', trigger: 'change' }
  ],
  commissionRate: [
    { required: true, message: '请输入佣金比例', trigger: 'blur' }
  ],
  baseSalary: [
    { required: true, message: '请输入基本工资', trigger: 'blur' }
  ],
  workStatus: [
    { required: true, message: '请选择状态', trigger: 'change' }
  ]
})

const handleAvatarChange = (file: File) => {
  const reader = new FileReader()
  reader.onload = (e) => {
    avatarUrl.value = e.target?.result as string
    form.avatar = e.target?.result as string
  }
  reader.readAsDataURL(file.raw!)
}

const handlePortfolioChange = (file: File) => {
  portfolioFiles.value.push(file.raw!)
}

const handleSubmit = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (!valid) return

    submitting.value = true
    try {
      const data = {
        ...form,
        specialization: form.specialization.join(','),
        certificates: form.certificates.join(',')
      }

      if (isEdit.value && route.query.id) {
        await updateTechnician(Number(route.query.id), data)
        ElMessage.success('更新成功')
      } else {
        await createTechnician(data)
        ElMessage.success('创建成功')
      }

      router.push('/merchant/pms/technicians')
    } catch (error: any) {
      ElMessage.error(error.message || '操作失败')
    } finally {
      submitting.value = false
    }
  })
}

const handleBack = () => {
  router.back()
}

const loadTechnicianDetail = async () => {
  if (!route.query.id) return

  try {
    const res = await getTechnicianDetail(Number(route.query.id))
    const data = res.data

    Object.assign(form, {
      employeeNo: data.employeeNo,
      name: data.name,
      gender: data.gender || 'male',
      technicianType: data.technicianType,
      phone: data.phone,
      email: data.email,
      hireDate: data.hireDate,
      level: data.level,
      commissionRate: data.commissionRate || 10,
      baseSalary: data.baseSalary || 3000,
      workStatus: data.workStatus,
      specialization: data.specialization || [],
      certificates: data.certificates || [],
      bio: data.bio || '',
      avatar: data.avatar || ''
    })

    if (data.avatar) {
      avatarUrl.value = data.avatar
    }
  } catch (error) {
    ElMessage.error('获取技师详情失败')
  }
}

onMounted(() => {
  loadTechnicianDetail()
})
</script>

<style scoped lang="scss">
.technician-edit-container {
  padding: 20px;

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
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

  .upload-tip {
    font-size: 12px;
    color: #909399;
    margin-top: 5px;
  }

  .portfolio-uploader {
    :deep(.el-upload-list__item) {
      width: 100px;
      height: 100px;
    }
  }
}
</style>
