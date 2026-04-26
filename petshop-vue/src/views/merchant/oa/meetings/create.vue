<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ArrowLeft } from '@element-plus/icons-vue'
import type { Meeting, CreateMeetingData, Staff } from '@/api/oa'
import { createMeeting, updateMeeting, getMeetingById, getStaffList } from '@/api/oa'

const route = useRoute()
const router = useRouter()
const formRef = ref()

// 加载状态
const loading = ref(false)
const submitting = ref(false)

// 表单数据
const formData = reactive<CreateMeetingData>({
  theme: '',
  content: '',
  location: '',
  startTime: '',
  endTime: '',
  participantIds: []
})

// 表单验证规则
const rules = {
  theme: [
    { required: true, message: '请输入会议主题', trigger: 'blur' },
    { min: 2, max: 200, message: '长度在 2 到 200 个字符', trigger: 'blur' }
  ],
  location: [
    { required: true, message: '请输入会议地点', trigger: 'blur' }
  ],
  startTime: [
    { required: true, message: '请选择开始时间', trigger: 'change' }
  ],
  endTime: [
    { required: true, message: '请选择结束时间', trigger: 'change' }
  ],
  participantIds: [
    { required: true, message: '请选择参会人员', trigger: 'change', type: 'array' }
  ]
}

// 员工列表
const staffList = ref<Staff[]>([])

// 是否为编辑模式
const isEdit = ref(false)
const meetingId = ref<number | undefined>()

// 获取员工列表
const getStaffListData = async () => {
  try {
    const res = await getStaffList()
    staffList.value = res
  } catch (error) {
    console.error('获取员工列表失败:', error)
  }
}

// 获取会议详情（编辑模式）
const getMeetingDetail = async (id: number) => {
  loading.value = true
  try {
    const meeting = await getMeetingById(id)
    formData.theme = meeting.theme
    formData.content = meeting.content || ''
    formData.location = meeting.location
    formData.startTime = meeting.startTime
    formData.endTime = meeting.endTime
    formData.participantIds = meeting.participantIds || []
  } catch (error) {
    console.error('获取会议详情失败:', error)
  } finally {
    loading.value = false
  }
}

// 验证结束时间
const validateEndTime = (rule: any, value: string, callback: any) => {
  if (!value) {
    callback()
    return
  }
  if (formData.startTime && new Date(value) <= new Date(formData.startTime)) {
    callback(new Error('结束时间必须晚于开始时间'))
  } else {
    callback()
  }
}

// 提交表单
const submitForm = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid: boolean) => {
    if (!valid) return
    
    submitting.value = true
    try {
      if (isEdit.value && meetingId.value) {
        await updateMeeting(meetingId.value, formData as Partial<Meeting>)
        ElMessage.success('更新成功')
      } else {
        await createMeeting(formData)
        ElMessage.success('创建成功')
      }
      router.push('/merchant/oa/meetings')
    } catch (error) {
      console.error('提交会议失败:', error)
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
onMounted(async () => {
  await getStaffListData()
  
  const id = route.query.id as string
  if (id) {
    isEdit.value = true
    meetingId.value = Number(id)
    await getMeetingDetail(meetingId.value)
  }
})
</script>

<template>
  <div class="meeting-create">
    <el-card shadow="never" v-loading="loading">
      <template #header>
        <div class="card-header">
          <el-button :icon="ArrowLeft" link @click="goBack">
            返回
          </el-button>
          <h2>{{ isEdit ? '编辑会议' : '创建会议' }}</h2>
        </div>
      </template>

      <el-form ref="formRef" :model="formData" :rules="{ ...rules, endTime: [{ validator: validateEndTime, trigger: 'change' }] }" label-width="120px">
        <el-form-item label="会议主题" prop="theme">
          <el-input
            v-model="formData.theme"
            placeholder="请输入会议主题"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="会议内容" prop="content">
          <el-input
            v-model="formData.content"
            type="textarea"
            :rows="6"
            placeholder="请输入会议内容（选填）"
          />
        </el-form-item>

        <el-form-item label="会议地点" prop="location">
          <el-input
            v-model="formData.location"
            placeholder="请输入会议地点"
          />
        </el-form-item>

        <el-form-item label="开始时间" prop="startTime">
          <el-date-picker
            v-model="formData.startTime"
            type="datetime"
            placeholder="选择开始时间"
            style="width: 100%"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>

        <el-form-item label="结束时间" prop="endTime">
          <el-date-picker
            v-model="formData.endTime"
            type="datetime"
            placeholder="选择结束时间"
            style="width: 100%"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>

        <el-form-item label="参会人员" prop="participantIds">
          <el-select
            v-model="formData.participantIds"
            multiple
            placeholder="请选择参会人员"
            style="width: 100%"
          >
            <el-option
              v-for="staff in staffList"
              :key="staff.id"
              :label="staff.name"
              :value="staff.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" :loading="submitting" @click="submitForm">
            {{ isEdit ? '保存' : '创建' }}
          </el-button>
          <el-button @click="goBack">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<style scoped>
.meeting-create {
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
</style>
