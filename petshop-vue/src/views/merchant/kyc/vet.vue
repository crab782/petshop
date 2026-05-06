<template>
  <div class="kyc-vet-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <el-page-header @back="goBack" title="返回" content="兽医认证" />
        </div>
      </template>

      <el-form :model="form" :rules="rules" ref="formRef" label-width="120px" style="max-width: 800px">
        <el-divider content-position="left">身份证信息</el-divider>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="身份证正面">
              <el-upload
                class="idcard-uploader"
                action="#"
                :auto-upload="false"
                :on-change="handleFrontChange"
                :show-file-list="false"
              >
                <img v-if="form.idCardFront" :src="form.idCardFront" class="idcard-image" />
                <el-icon v-else class="idcard-uploader-icon"><Plus /></el-icon>
              </el-upload>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="身份证反面">
              <el-upload
                class="idcard-uploader"
                action="#"
                :auto-upload="false"
                :on-change="handleBackChange"
                :show-file-list="false"
              >
                <img v-if="form.idCardBack" :src="form.idCardBack" class="idcard-image" />
                <el-icon v-else class="idcard-uploader-icon"><Plus /></el-icon>
              </el-upload>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="OCR 识别">
          <el-button type="primary" @click="handleOCR">自动识别</el-button>
        </el-form-item>

        <el-divider content-position="left">基本信息</el-divider>
        <el-form-item label="姓名" prop="legalName">
          <el-input v-model="form.legalName" placeholder="请输入姓名" />
        </el-form-item>

        <el-form-item label="身份证号" prop="idCardNumber">
          <el-input v-model="form.idCardNumber" placeholder="请输入身份证号码" maxlength="18" />
        </el-form-item>

        <el-divider content-position="left">人脸识别</el-divider>
        <el-form-item label="人脸照片" prop="facePhoto">
          <el-upload
            class="face-uploader"
            action="#"
            :auto-upload="false"
            :on-change="handleFaceChange"
            :show-file-list="false"
          >
            <img v-if="form.facePhoto" :src="form.facePhoto" class="face-image" />
            <el-icon v-else class="face-uploader-icon"><Camera /></el-icon>
          </el-upload>
          <el-button type="primary" @click="handleFaceRecognition">人脸比对</el-button>
        </el-form-item>

        <el-divider content-position="left">银行账户信息</el-divider>
        <el-form-item label="银行名称" prop="bankName">
          <el-input v-model="form.bankName" placeholder="请输入开户银行名称" />
        </el-form-item>

        <el-form-item label="银行账号" prop="bankAccount">
          <el-input v-model="form.bankAccount" placeholder="请输入银行账号" />
        </el-form-item>

        <el-form-item label="账户名称" prop="bankAccountName">
          <el-input v-model="form.bankAccountName" placeholder="请输入银行账户名称" />
        </el-form-item>

        <el-divider content-position="left">执业资格信息</el-divider>
        <el-form-item label="执业证书编号">
          <el-input v-model="vetCertificate" placeholder="请输入执业兽医资格证书编号" />
        </el-form-item>

        <el-form-item label="资格证书">
          <el-upload
            class="certificate-uploader"
            action="#"
            :auto-upload="false"
            :on-change="handleCertificateChange"
            :show-file-list="false"
          >
            <img v-if="certificateUrl" :src="certificateUrl" class="certificate-image" />
            <el-icon v-else class="certificate-uploader-icon"><Document /></el-icon>
          </el-upload>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSubmit" :loading="submitting">提交认证</el-button>
          <el-button @click="goBack">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Plus, Camera, Document } from '@element-plus/icons-vue'
import { idCardOCR, faceRecognition, submitKYC } from '@/api/merchant/merchant-kyc'

const router = useRouter()
const formRef = ref()
const submitting = ref(false)
const vetCertificate = ref('')
const certificateUrl = ref('')

const form = reactive({
  merchantId: 1,
  kycType: 'vet',
  legalName: '',
  idCardNumber: '',
  idCardFront: '',
  idCardBack: '',
  facePhoto: '',
  bankName: '',
  bankAccount: '',
  bankAccountName: ''
})

const rules = {
  legalName: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  idCardNumber: [
    { required: true, message: '请输入身份证号', trigger: 'blur' },
    { pattern: /^\d{17}[\dXx]$/, message: '身份证号格式不正确', trigger: 'blur' }
  ],
  idCardFront: [{ required: true, message: '请上传身份证正面照片', trigger: 'change' }],
  idCardBack: [{ required: true, message: '请上传身份证反面照片', trigger: 'change' }],
  facePhoto: [{ required: true, message: '请上传人脸照片', trigger: 'change' }],
  bankName: [{ required: true, message: '请输入银行名称', trigger: 'blur' }],
  bankAccount: [{ required: true, message: '请输入银行账号', trigger: 'blur' }],
  bankAccountName: [{ required: true, message: '请输入银行账户名称', trigger: 'blur' }]
}

const goBack = () => {
  router.back()
}

const handleFrontChange = (file: any) => {
  form.idCardFront = URL.createObjectURL(file.raw)
}

const handleBackChange = (file: any) => {
  form.idCardBack = URL.createObjectURL(file.raw)
}

const handleFaceChange = (file: any) => {
  form.facePhoto = URL.createObjectURL(file.raw)
}

const handleCertificateChange = (file: any) => {
  certificateUrl.value = URL.createObjectURL(file.raw)
}

const handleOCR = async () => {
  if (!form.idCardFront || !form.idCardBack) {
    ElMessage.warning('请先上传身份证正反面照片')
    return
  }

  try {
    const res = await idCardOCR({
      idCardFront: form.idCardFront,
      idCardBack: form.idCardBack
    })
    if (res.data.code === 200) {
      const ocrData = res.data.data
      form.legalName = ocrData.name || ''
      form.idCardNumber = ocrData.idNumber || ''
      ElMessage.success('OCR 识别成功')
    }
  } catch (error) {
    ElMessage.error('OCR 识别失败')
  }
}

const handleFaceRecognition = async () => {
  if (!form.facePhoto || !form.idCardFront) {
    ElMessage.warning('请先上传人脸照片和身份证照片')
    return
  }

  try {
    const res = await faceRecognition({
      facePhoto: form.facePhoto,
      idCardPhoto: form.idCardFront
    })
    if (res.data.code === 200) {
      const result = res.data.data
      if (result.passed) {
        ElMessage.success(`人脸比对成功，相似度：${result.similarity}%`)
      } else {
        ElMessage.error('人脸比对失败，请重新上传照片')
      }
    }
  } catch (error) {
    ElMessage.error('人脸比对失败')
  }
}

const handleSubmit = async () => {
  await formRef.value?.validate()
  submitting.value = true

  try {
    const res = await submitKYC(form)
    if (res.data.code === 200) {
      ElMessage.success('认证申请已提交，请等待审核')
      router.push('/merchant/kyc')
    }
  } catch (error) {
    ElMessage.error('提交失败')
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.kyc-vet-container {
  padding: 20px;
}

.card-header {
  padding: 0;
}

.idcard-uploader, .face-uploader, .certificate-uploader {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  text-align: center;
}

.idcard-image {
  width: 200px;
  height: 120px;
  display: block;
  object-fit: cover;
}

.idcard-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 200px;
  height: 120px;
  line-height: 120px;
  text-align: center;
}

.face-uploader {
  margin-bottom: 10px;
}

.face-image {
  width: 150px;
  height: 150px;
  border-radius: 50%;
}

.face-uploader-icon {
  width: 150px;
  height: 150px;
  line-height: 150px;
  font-size: 40px;
  border-radius: 50%;
}

.certificate-image {
  width: 200px;
  height: 280px;
  display: block;
  object-fit: cover;
}

.certificate-uploader-icon {
  font-size: 40px;
  color: #8c939d;
  width: 200px;
  height: 280px;
  line-height: 280px;
  text-align: center;
}
</style>
