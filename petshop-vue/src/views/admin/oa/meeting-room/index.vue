<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getMeetingRoomList,
  createMeetingRoom,
  updateMeetingRoom,
  deleteMeetingRoom,
  updateMeetingRoomStatus,
  type MeetingRoom,
  type MeetingRoomStatus
} from '@/api/admin/oa/meeting'
import { Plus, Edit, Delete, Search, Refresh, View } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const loading = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('')
const isEdit = ref(false)
const currentRoomId = ref<number | null>(null)

const meetingRoomList = ref<MeetingRoom[]>([])
const searchQuery = ref('')
const filterStatus = ref('')
const filterCapacity = ref('')

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const formData = ref({
  name: '',
  code: '',
  location: '',
  capacity: 10,
  facilities: [] as string[],
  description: '',
  imageUrl: ''
})

const formRef = ref()

const statusOptions = [
  { value: '', label: '全部' },
  { value: 'available', label: '可用' },
  { value: 'occupied', label: '使用中' },
  { value: 'maintenance', label: '维护中' },
  { value: 'disabled', label: '禁用' }
]

const facilityOptions = [
  '投影仪',
  '白板',
  '视频会议设备',
  '音响系统',
  '无线麦克风',
  '空调',
  '饮水机',
  '桌椅'
]

const rules = {
  name: [{ required: true, message: '请输入会议室名称', trigger: 'blur' }],
  code: [{ required: true, message: '请输入会议室编号', trigger: 'blur' }],
  location: [{ required: true, message: '请输入会议室位置', trigger: 'blur' }],
  capacity: [{ required: true, message: '请输入容纳人数', trigger: 'blur' }]
}

const getStatusLabel = (status: MeetingRoomStatus) => {
  const map: Record<MeetingRoomStatus, string> = {
    available: '可用',
    occupied: '使用中',
    maintenance: '维护中',
    disabled: '禁用'
  }
  return map[status] || status
}

const getStatusClass = (status: MeetingRoomStatus) => {
  const map: Record<MeetingRoomStatus, string> = {
    available: 'status-available',
    occupied: 'status-occupied',
    maintenance: 'status-maintenance',
    disabled: 'status-disabled'
  }
  return map[status] || ''
}

const filteredList = ref<MeetingRoom[]>([])

const handleSearch = () => {
  let result = meetingRoomList.value
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(room =>
      room.name.toLowerCase().includes(query) ||
      room.location.toLowerCase().includes(query) ||
      room.code.toLowerCase().includes(query)
    )
  }
  if (filterStatus.value) {
    result = result.filter(room => room.status === filterStatus.value)
  }
  if (filterCapacity.value) {
    const capacity = parseInt(filterCapacity.value)
    result = result.filter(room => room.capacity >= capacity)
  }
  filteredList.value = result
  pagination.value.total = result.length
  pagination.value.current = 1
}

const handleReset = () => {
  searchQuery.value = ''
  filterStatus.value = ''
  filterCapacity.value = ''
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  handleSearch()
}

const loadMeetingRooms = async () => {
  loading.value = true
  try {
    const params: any = {
      page: pagination.value.current,
      pageSize: pagination.value.pageSize
    }
    if (filterStatus.value) {
      params.status = filterStatus.value
    }
    const response = await getMeetingRoomList(params)
    meetingRoomList.value = response.data || []
    filteredList.value = meetingRoomList.value
    pagination.value.total = response.total || meetingRoomList.value.length
  } catch (error) {
    ElMessage.error('加载会议室列表失败')
    console.error('Error loading meeting rooms:', error)
  } finally {
    loading.value = false
  }
}

const handleAdd = () => {
  dialogTitle.value = '新增会议室'
  isEdit.value = false
  currentRoomId.value = null
  formData.value = {
    name: '',
    code: '',
    location: '',
    capacity: 10,
    facilities: [],
    description: '',
    imageUrl: ''
  }
  dialogVisible.value = true
}

const handleEdit = (row: MeetingRoom) => {
  dialogTitle.value = '编辑会议室'
  isEdit.value = true
  currentRoomId.value = row.id
  formData.value = {
    name: row.name,
    code: row.code,
    location: row.location,
    capacity: row.capacity,
    facilities: row.facilities || [],
    description: row.description || '',
    imageUrl: row.imageUrl || ''
  }
  dialogVisible.value = true
}

const handleDelete = async (row: MeetingRoom) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除会议室 "${row.name}" 吗？此操作不可恢复！`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    await deleteMeetingRoom(row.id)
    ElMessage.success('删除成功')
    loadMeetingRooms()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
      console.error('Error deleting meeting room:', error)
    }
  }
}

const handleStatusChange = async (row: MeetingRoom) => {
  const newStatus: MeetingRoomStatus = row.status === 'disabled' ? 'available' : 'disabled'
  const action = newStatus === 'available' ? '启用' : '禁用'

  try {
    await ElMessageBox.confirm(
      `确定要${action}会议室 "${row.name}" 吗？`,
      `${action}确认`,
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    await updateMeetingRoomStatus(row.id, newStatus)
    ElMessage.success(`${action}成功`)
    loadMeetingRooms()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(`${action}失败`)
      console.error(`Error ${action} meeting room:`, error)
    }
  }
}

const handleViewDetail = (row: MeetingRoom) => {
  router.push({
    path: '/admin/oa/meeting-room/detail',
    query: { id: row.id }
  })
}

const handleSubmit = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid: boolean) => {
    if (!valid) return

    try {
      if (isEdit.value && currentRoomId.value) {
        await updateMeetingRoom(currentRoomId.value, formData.value)
        ElMessage.success('更新成功')
      } else {
        await createMeetingRoom(formData.value)
        ElMessage.success('添加成功')
      }
      dialogVisible.value = false
      loadMeetingRooms()
    } catch (error) {
      ElMessage.error(isEdit.value ? '更新失败' : '添加失败')
      console.error('Error saving meeting room:', error)
    }
  })
}

const handleFacilityChange = (facility: string) => {
  const index = formData.value.facilities.indexOf(facility)
  if (index === -1) {
    formData.value.facilities.push(facility)
  } else {
    formData.value.facilities.splice(index, 1)
  }
}

onMounted(() => {
  loadMeetingRooms()
})
</script>

<template>
  <div class="meeting-room-management">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>会议室管理</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="search-card">
      <el-form :inline="true" class="search-form">
        <el-form-item label="关键词搜索">
          <el-input
            v-model="searchQuery"
            placeholder="请输入会议室名称/编号/位置"
            clearable
            style="width: 250px"
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="状态">
          <el-select
            v-model="filterStatus"
            placeholder="请选择"
            clearable
            style="width: 150px"
          >
            <el-option
              v-for="item in statusOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="容纳人数">
          <el-select
            v-model="filterCapacity"
            placeholder="请选择"
            clearable
            style="width: 120px"
          >
            <el-option label="10 人以上" value="10" />
            <el-option label="20 人以上" value="20" />
            <el-option label="50 人以上" value="50" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon> 搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon> 重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="hover" class="table-card">
      <div class="toolbar">
        <el-button type="primary" :icon="Plus" @click="handleAdd">
          新增会议室
        </el-button>
      </div>

      <el-table
        :data="filteredList.slice((pagination.current - 1) * pagination.pageSize, pagination.current * pagination.pageSize)"
        v-loading="loading"
        stripe
        style="width: 100%"
      >
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="会议室名称" min-width="150" />
        <el-table-column prop="code" label="会议室编号" width="120" />
        <el-table-column prop="location" label="位置" min-width="150" />
        <el-table-column prop="capacity" label="容纳人数" width="100" />
        <el-table-column prop="facilities" label="设施" min-width="200" show-overflow-tooltip>
          <template #default="{ row }">
            {{ row.facilities?.join(', ') || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <span :class="['status-tag', getStatusClass(row.status)]">
              {{ getStatusLabel(row.status) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              :icon="View"
              @click="handleViewDetail(row)"
            >
              详情
            </el-button>
            <el-button
              type="primary"
              size="small"
              :icon="Edit"
              @click="handleEdit(row)"
            >
              编辑
            </el-button>
            <el-button
              v-if="row.status === 'disabled'"
              type="success"
              size="small"
              @click="handleStatusChange(row)"
            >
              启用
            </el-button>
            <el-button
              v-else
              type="warning"
              size="small"
              @click="handleStatusChange(row)"
            >
              禁用
            </el-button>
            <el-button
              type="danger"
              size="small"
              :icon="Delete"
              @click="handleDelete(row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.current"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="handlePageChange"
          @size-change="handlePageSizeChange"
        />
      </div>
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="700px"
      destroy-on-close
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="120px"
      >
        <el-form-item label="会议室名称" prop="name">
          <el-input
            v-model="formData.name"
            placeholder="请输入会议室名称"
            clearable
          />
        </el-form-item>
        <el-form-item label="会议室编号" prop="code">
          <el-input
            v-model="formData.code"
            placeholder="请输入会议室编号，如 A-301"
            clearable
          />
        </el-form-item>
        <el-form-item label="位置" prop="location">
          <el-input
            v-model="formData.location"
            placeholder="请输入会议室位置，如 3 楼 A 区"
            clearable
          />
        </el-form-item>
        <el-form-item label="容纳人数" prop="capacity">
          <el-input-number
            v-model="formData.capacity"
            :min="1"
            :max="1000"
            :step="1"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="设施">
          <el-checkbox-group v-model="formData.facilities">
            <el-checkbox
              v-for="facility in facilityOptions"
              :key="facility"
              :label="facility"
              @change="handleFacilityChange(facility)"
            >
              {{ facility }}
            </el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        <el-form-item label="描述">
          <el-input
            v-model="formData.description"
            type="textarea"
            placeholder="请输入会议室描述"
            :rows="3"
          />
        </el-form-item>
        <el-form-item label="图片 URL">
          <el-input
            v-model="formData.imageUrl"
            placeholder="请输入会议室图片 URL"
            clearable
          />
          <div v-if="formData.imageUrl" class="image-preview">
            <el-image
              :src="formData.imageUrl"
              fit="cover"
              style="width: 200px; height: 150px; margin-top: 10px"
            />
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.meeting-room-management {
  padding: 0;
}

.search-card {
  margin-top: 20px;
}

.search-form {
  margin-bottom: 0;
}

.table-card {
  margin-top: 20px;
}

.toolbar {
  margin-bottom: 20px;
}

.status-tag {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

.status-available {
  background-color: #e1f3d8;
  color: #67c23a;
}

.status-occupied {
  background-color: #ecf5ff;
  color: #409eff;
}

.status-maintenance {
  background-color: #fdf6ec;
  color: #e6a23c;
}

.status-disabled {
  background-color: #fef0f0;
  color: #f56c6c;
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}

.image-preview {
  margin-top: 10px;
}

:deep(.el-checkbox-group) {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}
</style>
