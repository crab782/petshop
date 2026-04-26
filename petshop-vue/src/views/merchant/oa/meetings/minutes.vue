<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ArrowLeft, Document, Plus, Edit, Delete, Search, Refresh } from '@element-plus/icons-vue'
import type { Meeting } from '@/api/oa'
import { getMeetings } from '@/api/oa'
import { addMeetingMinutes } from '@/api/merchant/oa/meeting'

const route = useRoute()
const router = useRouter()

// 加载状态
const loading = ref(false)
const submitting = ref(false)

// 会议列表
const meetingList = ref<Meeting[]>([])
const total = ref(0)

// 查询参数
const queryParams = reactive({
  page: 1,
  pageSize: 10,
  status: 'completed',
  keyword: undefined
})

// 会议纪要表单
const dialogVisible = ref(false)
const formRef = ref()
const currentMeetingId = ref<number | null>(null)
const currentMeetingTheme = ref('')

const formData = reactive({
  summary: '',
  attachments: [] as string[]
})

// 表单验证规则
const rules = {
  summary: [
    { required: true, message: '请输入会议纪要', trigger: 'blur' },
    { min: 10, message: '会议纪要至少 10 个字符', trigger: 'blur' }
  ]
}

// 获取会议列表（只查询已完成和进行中的会议）
const getMeetingListData = async () => {
  loading.value = true
  try {
    const res = await getMeetings(queryParams)
    meetingList.value = res.list
    total.value = res.total
  } catch (error) {
    console.error('获取会议列表失败:', error)
  } finally {
    loading.value = false
  }
}

// 重置查询
const resetQuery = () => {
  queryParams.page = 1
  queryParams.keyword = undefined
  getMeetingListData()
}

// 分页变化
const handlePageChange = (page: number) => {
  queryParams.page = page
  getMeetingListData()
}

// 每页条数变化
const handlePageSizeChange = (pageSize: number) => {
  queryParams.page = 1
  queryParams.pageSize = pageSize
  getMeetingListData()
}

// 打开纪要录入弹窗
const openMinutesDialog = (row: Meeting) => {
  currentMeetingId.value = row.id
  currentMeetingTheme.value = row.theme
  formData.summary = ''
  formData.attachments = []
  dialogVisible.value = true
}

// 提交会议纪要
const submitMinutes = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid: boolean) => {
    if (!valid) return
    
    submitting.value = true
    try {
      if (currentMeetingId.value) {
        await addMeetingMinutes(currentMeetingId.value, {
          summary: formData.summary,
          attachments: formData.attachments
        })
        ElMessage.success('提交成功')
        dialogVisible.value = false
        getMeetingListData()
      }
    } catch (error) {
      console.error('提交会议纪要失败:', error)
    } finally {
      submitting.value = false
    }
  })
}

// 关闭弹窗
const closeDialog = () => {
  dialogVisible.value = false
  formRef.value?.resetFields()
}

// 格式化日期时间
const formatDateTime = (date: string) => {
  return new Date(date).toLocaleString('zh-CN', { 
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 获取状态名称
const getStatusName = (status: string) => {
  const statusMap: Record<string, string> = {
    scheduled: '已安排',
    in_progress: '进行中',
    completed: '已完成',
    cancelled: '已取消'
  }
  return statusMap[status] || status
}

// 获取状态类型
const getStatusType = (status: string) => {
  const typeMap: Record<string, string> = {
    scheduled: 'primary',
    in_progress: 'success',
    completed: 'info',
    cancelled: 'danger'
  }
  return typeMap[status] || 'info'
}

onMounted(() => {
  getMeetingListData()
})
</script>

<template>
  <div class="oa-meeting-minutes">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <el-button :icon="ArrowLeft" link @click="$router.back()">
            返回
          </el-button>
          <h2>会议纪要录入</h2>
        </div>
      </template>

      <!-- 筛选条件 -->
      <el-form :model="queryParams" inline>
        <el-form-item label="会议状态">
          <el-select v-model="queryParams.status" placeholder="请选择" clearable style="width: 150px">
            <el-option label="已完成" value="completed" />
            <el-option label="进行中" value="in_progress" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-input
            v-model="queryParams.keyword"
            placeholder="搜索会议主题"
            style="width: 200px"
            clearable
            @keyup.enter="getMeetingListData"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="getMeetingListData">
            查询
          </el-button>
          <el-button :icon="Refresh" @click="resetQuery">
            重置
          </el-button>
        </el-form-item>
      </el-form>

      <!-- 会议列表 -->
      <el-table :data="meetingList" v-loading="loading" border stripe>
        <el-table-column prop="id" label="会议 ID" width="80" />
        <el-table-column prop="theme" label="会议主题" min-width="200" show-overflow-tooltip />
        <el-table-column prop="location" label="会议地点" width="120" />
        <el-table-column prop="startTime" label="开始时间" width="160">
          <template #default="{ row }">
            {{ formatDateTime(row.startTime) }}
          </template>
        </el-table-column>
        <el-table-column prop="endTime" label="结束时间" width="160">
          <template #default="{ row }">
            {{ formatDateTime(row.endTime) }}
          </template>
        </el-table-column>
        <el-table-column prop="organizerName" label="组织者" width="120" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ getStatusName(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="summary" label="纪要状态" width="120">
          <template #default="{ row }">
            <el-tag v-if="row.summary" type="success">已录入</el-tag>
            <el-tag v-else type="warning">待录入</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button 
              link 
              type="primary" 
              :icon="row.summary ? Edit : Plus" 
              @click="openMinutesDialog(row)"
            >
              {{ row.summary ? '编辑纪要' : '录入纪要' }}
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <el-pagination
        v-model:current-page="queryParams.page"
        v-model:page-size="queryParams.pageSize"
        :page-sizes="[10, 20, 50, 100]"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handlePageSizeChange"
        @current-change="handlePageChange"
        style="margin-top: 20px; justify-content: flex-end"
      />
    </el-card>

    <!-- 会议纪要录入弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="`录入会议纪要 - ${currentMeetingTheme}`"
      width="800px"
      @close="closeDialog"
    >
      <el-form ref="formRef" :model="formData" :rules="rules" label-width="100px">
        <el-form-item label="会议主题">
          <el-input v-model="currentMeetingTheme" disabled />
        </el-form-item>
        
        <el-form-item label="会议纪要" prop="summary">
          <el-input
            v-model="formData.summary"
            type="textarea"
            :rows="10"
            placeholder="请输入会议纪要内容，包括会议决议、待办事项等"
          />
        </el-form-item>

        <el-form-item label="附件上传">
          <el-upload
            action="/api/upload"
            :file-list="formData.attachments.map((url, index) => ({
              name: `附件${index + 1}`,
              url: url
            }))"
            :on-success="(res: any) => {
              formData.attachments.push(res.url)
              ElMessage.success('上传成功')
            }"
            :on-remove="(file: any) => {
              formData.attachments = formData.attachments.filter(url => url !== file.url)
            }"
            multiple
          >
            <el-button type="primary" :icon="Plus">
              上传附件
            </el-button>
          </el-upload>
          <div class="form-tip">支持图片、文档等格式，单个文件不超过 10MB</div>
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="closeDialog">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitMinutes">
          提交纪要
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.oa-meeting-minutes {
  padding: 20px;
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
  flex: 1;
}

.form-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 5px;
}
</style>
