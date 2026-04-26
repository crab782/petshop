<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import {
  createMeeting,
  getMeetingRoomList,
  type MeetingRoom
} from '@/api/admin/oa/meeting'
import { ArrowLeft } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const loading = ref(false)
const submitLoading = ref(false)
const meetingRoomList = ref<MeetingRoom[]>([])

const formData = ref({
  roomId: 0,
  theme: '',
  type: 'internal',
  content: '',
  startTime: '',
  endTime: '',
  participantIds: [] as number[],
  attachments: [] as Array<{ name: string; url: string; size: number; type: string }>
})

const formRef = ref()

const typeOptions = [
  { value: 'internal', label: '内部会议' },
  { value: 'external', label: '外部会议' },
  { value: 'training', label: '培训' },
  { value: 'interview', label: '面试' },
  { value: 'video', label: '视频会议' },
  { value: 'other', label: '其他' }
]

const participantOptions = ref([
  { id: 1, name: '张三' },
  { id: 2, name: '李四' },
  { id: 3, name: '王五' },
  { id: 4, name: '赵六' },
  { id: 5, name: '钱七' }
])

const rules = {
  roomId: [{ required: true, message: '请选择会议室', trigger: 'change' }],
  theme: [{ required: true, message: '请输入会议主题', trigger: 'blur' }],
  startTime: [{ required: true, message: '请选择开始时间', trigger: 'change' }],
  endTime: [{ required: true, message: '请选择结束时间', trigger: 'change' }]
}

const loadMeetingRooms = async () => {
  loading.value = true
  try {
    const params = {
      page: 1,
      pageSize: 100,
      status: 'available'
    }
    const response = await getMeetingRoomList(params)
    meetingRoomList.value = response.data || []
  } catch (error) {
    ElMessage.error('加载会议室列表失败')
    console.error('Error loading meeting rooms:', error)
  } finally {
    loading.value = false
  }
}

const handleStartTimeChange = (value: string) => {
  if (value && formData.value.endTime) {
    const start = new Date(value).getTime()
    const end = new Date(formData.value.endTime).getTime()
    if (end <= start) {
      formData.value.endTime = ''
      ElMessage.warning('结束时间必须晚于开始时间')
    }
  }
}

const handleEndTimeChange = (value: string) => {
  if (value && formData.value.startTime) {
    const start = new Date(formData.value.startTime).getTime()
    const end = new Date(value).getTime()
    if (end <= start) {
      formData.value.endTime = ''
      ElMessage.warning('结束时间必须晚于开始时间')
    }
  }
}

const handleSubmit = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid: boolean) => {
    if (!valid) return

    if (formData.value.participantIds.length === 0) {
      ElMessage.warning('请至少选择一名参会人员')
      return
    }

    submitLoading.value = true
    try {
      await createMeeting({
        roomId: formData.value.roomId,
        theme: formData.value.theme,
        type: formData.value.type,
        content: formData.value.content,
        startTime: formData.value.startTime,
        endTime: formData.value.endTime,
        participantIds: formData.value.participantIds,
        attachments: formData.value.attachments
      })
      ElMessage.success('会议创建成功')
      router.push('/admin/oa/meeting')
    } catch (error) {
      ElMessage.error('会议创建失败')
      console.error('Error creating meeting:', error)
    } finally {
      submitLoading.value = false
    }
  })
}

const handleBack = () => {
  router.back()
}

const handleParticipantChange = (value: number[]) => {
  formData.value.participantIds = value
}

onMounted(() => {
  loadMeetingRooms()
})
</script>

<template>
  <div class="meeting-create">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item :to="{ path: '/admin/oa/meeting' }">会议管理</el-breadcrumb-item>
      <el-breadcrumb-item>创建会议</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="form-card">
      <template #header>
        <div class="card-header">
          <span>创建会议</span>
          <el-button @click="handleBack">
            <el-icon><ArrowLeft /></el-icon> 返回
          </el-button>
        </div>
      </template>

      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="120px"
      >
        <el-form-item label="会议主题" prop="theme">
          <el-input
            v-model="formData.theme"
            placeholder="请输入会议主题"
            clearable
            maxlength="100"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="会议类型" prop="type">
          <el-select
            v-model="formData.type"
            placeholder="请选择会议类型"
            style="width: 100%"
          >
            <el-option
              v-for="item in typeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="会议室" prop="roomId">
          <el-select
            v-model="formData.roomId"
            placeholder="请选择会议室"
            style="width: 100%"
            :loading="loading"
          >
            <el-option
              v-for="room in meetingRoomList"
              :key="room.id"
              :label="`${room.name}（${room.location}，容纳${room.capacity}人）`"
              :value="room.id"
            >
              <div class="room-option">
                <span>{{ room.name }}</span>
                <span class="option-info">{{ room.location }}</span>
                <span class="option-info">容纳：{{ room.capacity }}人</span>
              </div>
            </el-option>
          </el-select>
        </el-form-item>

        <el-form-item label="开始时间" prop="startTime">
          <el-date-picker
            v-model="formData.startTime"
            type="datetime"
            placeholder="请选择开始时间"
            value-format="YYYY-MM-DDTHH:mm:ss"
            style="width: 100%"
            @change="handleStartTimeChange"
          />
        </el-form-item>

        <el-form-item label="结束时间" prop="endTime">
          <el-date-picker
            v-model="formData.endTime"
            type="datetime"
            placeholder="请选择结束时间"
            value-format="YYYY-MM-DDTHH:mm:ss"
            style="width: 100%"
            @change="handleEndTimeChange"
          />
        </el-form-item>

        <el-form-item label="会议内容">
          <el-input
            v-model="formData.content"
            type="textarea"
            placeholder="请输入会议内容/议程"
            :rows="6"
            maxlength="2000"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="参会人员">
          <el-select
            v-model="formData.participantIds"
            multiple
            placeholder="请选择参会人员"
            style="width: 100%"
            @change="handleParticipantChange"
          >
            <el-option
              v-for="person in participantOptions"
              :key="person.id"
              :label="person.name"
              :value="person.id"
            />
          </el-select>
          <div class="hint">已选择 {{ formData.participantIds.length }} 人</div>
        </el-form-item>

        <el-form-item label="会议附件">
          <el-upload
            action="#"
            :auto-upload="false"
            :limit="10"
            :on-change="(file) => {
              formData.attachments.push({
                name: file.name,
                url: '#',
                size: file.size,
                type: file.raw?.type || ''
              })
            }"
          >
            <el-button type="primary">选择文件</el-button>
            <template #tip>
              <div class="el-upload__tip">
                支持多种文件类型，单个文件不超过 10MB
              </div>
            </template>
          </el-upload>
          <div v-if="formData.attachments.length > 0" class="attachment-list">
            <div
              v-for="(file, index) in formData.attachments"
              :key="index"
              class="attachment-item"
            >
              <el-icon><Document /></el-icon>
              <span class="file-name">{{ file.name }}</span>
              <span class="file-size">{{ (file.size / 1024).toFixed(1) }} KB</span>
              <el-button
                type="danger"
                size="small"
                @click="formData.attachments.splice(index, 1)"
              >
                删除
              </el-button>
            </div>
          </div>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" :loading="submitLoading" @click="handleSubmit">
            立即创建
          </el-button>
          <el-button @click="handleBack">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<style scoped>
.meeting-create {
  padding: 0;
}

.form-card {
  margin-top: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.room-option {
  display: flex;
  align-items: center;
  gap: 16px;
}

.option-info {
  margin-left: 16px;
  font-size: 12px;
  color: #909399;
}

.hint {
  margin-top: 8px;
  font-size: 12px;
  color: #909399;
}

.attachment-list {
  margin-top: 10px;
  width: 100%;
}

.attachment-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background-color: #f5f7fa;
  border-radius: 4px;
  margin-bottom: 8px;
}

.file-name {
  flex: 1;
  font-size: 14px;
  color: #606266;
}

.file-size {
  font-size: 12px;
  color: #909399;
}

:deep(.el-upload__tip) {
  margin-top: 8px;
  font-size: 12px;
  color: #909399;
}
</style>
