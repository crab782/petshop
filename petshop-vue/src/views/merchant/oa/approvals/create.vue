<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ArrowLeft, Upload, Delete } from '@element-plus/icons-vue'
import type { CreateApprovalData, Staff } from '@/api/oa'
import { createApproval, getStaffList } from '@/api/oa'

const router = useRouter()
const formRef = ref()

// 加载状态
const submitting = ref(false)

// 表单数据
const formData = reactive<CreateApprovalData>({
  type: '',
  name: '',
  reason: '',
  attachments: [],
  nodes: []
})

// 表单验证规则
const rules = {
  type: [
    { required: true, message: '请选择审批类型', trigger: 'change' }
  ],
  name: [
    { required: true, message: '请输入审批名称', trigger: 'blur' },
    { min: 2, max: 100, message: '长度在 2 到 100 个字符', trigger: 'blur' }
  ],
  reason: [
    { required: true, message: '请输入申请原因', trigger: 'blur' },
    { min: 10, max: 1000, message: '长度在 10 到 1000 个字符', trigger: 'blur' }
  ]
}

// 审批类型选项
const typeOptions = [
  { value: 'leave', label: '请假审批' },
  { value: 'expense', label: '费用报销' },
  { value: 'purchase', label: '采购申请' },
  { value: 'contract', label: '合同审批' },
  { value: 'other', label: '其他' }
]

// 员工列表
const staffList = ref<Staff[]>([])

// 获取员工列表
const getStaffListData = async () => {
  try {
    const res = await getStaffList()
    staffList.value = res
  } catch (error) {
    console.error('获取员工列表失败:', error)
  }
}

// 添加审批节点
const addNode = () => {
  formData.nodes.push({ approverId: 0 })
}

// 删除审批节点
const removeNode = (index: number) => {
  formData.nodes.splice(index, 1)
}

// 文件上传处理
const handleFileUpload = (file: File) => {
  // 模拟文件上传，实际应该调用上传接口
  if (!formData.attachments) {
    formData.attachments = []
  }
  formData.attachments.push(file.name)
  ElMessage.success(`文件 ${file.name} 上传成功`)
  return false // 阻止默认上传行为
}

// 移除附件
const removeAttachment = (index: number) => {
  if (formData.attachments) {
    formData.attachments.splice(index, 1)
  }
}

// 提交表单
const submitForm = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid: boolean) => {
    if (!valid) return
    
    if (formData.nodes.length === 0) {
      ElMessage.warning('请至少添加一个审批节点')
      return
    }
    
    submitting.value = true
    try {
      await createApproval(formData)
      ElMessage.success('创建审批成功')
      router.push('/merchant/oa/approvals')
    } catch (error) {
      console.error('创建审批失败:', error)
    } finally {
      submitting.value = false
    }
  })
}

// 返回列表
const goBack = () => {
  router.back()
}

// 初始化
getStaffListData()
</script>

<template>
  <div class="approval-create">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <el-button :icon="ArrowLeft" link @click="goBack">
            返回
          </el-button>
          <h2>创建审批</h2>
        </div>
      </template>

      <el-form ref="formRef" :model="formData" :rules="rules" label-width="120px">
        <el-form-item label="审批类型" prop="type">
          <el-select v-model="formData.type" placeholder="请选择审批类型" style="width: 100%">
            <el-option
              v-for="option in typeOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="审批名称" prop="name">
          <el-input
            v-model="formData.name"
            placeholder="请输入审批名称"
            maxlength="100"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="申请原因" prop="reason">
          <el-input
            v-model="formData.reason"
            type="textarea"
            :rows="6"
            placeholder="请输入申请原因"
            maxlength="1000"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="附件上传">
          <el-upload
            class="upload-demo"
            drag
            :auto-upload="false"
            :on-change="handleFileUpload"
            :file-list="formData.attachments?.map((name, index) => ({ name, url: '' })) || []"
            multiple
          >
            <el-icon class="el-icon--upload"><Upload /></el-icon>
            <div class="el-upload__text">
              将文件拖到此处，或<em>点击上传</em>
            </div>
            <template #tip>
              <div class="el-upload__tip">
                只能上传 jpg/png/pdf 文件，且不超过 10MB
              </div>
            </template>
          </el-upload>
          <div v-if="formData.attachments && formData.attachments.length > 0" class="attachment-list">
            <div v-for="(file, index) in formData.attachments" :key="index" class="attachment-item">
              <span>{{ file }}</span>
              <el-button link type="danger" :icon="Delete" @click="removeAttachment(index)" />
            </div>
          </div>
        </el-form-item>

        <el-form-item label="审批节点配置">
          <div class="nodes-container">
            <div v-for="(node, index) in formData.nodes" :key="index" class="node-item">
              <span class="node-label">节点 {{ index + 1 }}</span>
              <el-select
                v-model="node.approverId"
                placeholder="请选择审批人"
                style="width: 300px"
              >
                <el-option
                  v-for="staff in staffList"
                  :key="staff.id"
                  :label="staff.name"
                  :value="staff.id"
                />
              </el-select>
              <el-button
                v-if="formData.nodes.length > 1"
                link
                type="danger"
                :icon="Delete"
                @click="removeNode(index)"
              />
            </div>
            <el-button type="primary" plain :icon="Plus" @click="addNode" style="margin-top: 10px">
              添加节点
            </el-button>
          </div>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" :loading="submitting" @click="submitForm">
            提交审批
          </el-button>
          <el-button @click="goBack">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<style scoped>
.approval-create {
  padding: 20px;
  max-width: 800px;
  margin: 0 auto;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 20px;
}

.card-header h2 {
  margin: 0;
  font-size: 20px;
  color: #303133;
}

.nodes-container {
  width: 100%;
}

.node-item {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
  padding: 10px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.node-label {
  min-width: 80px;
  font-weight: bold;
  color: #606266;
}

.attachment-list {
  margin-top: 10px;
}

.attachment-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  background-color: #f5f7fa;
  border-radius: 4px;
  margin-bottom: 5px;
}
</style>
