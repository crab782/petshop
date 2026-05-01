<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { getUserReminders, createReminder, updateReminder, deleteReminder, getUserPets, type Reminder, type Pet } from '@/api/medical'
import { Bell, Clock, Calendar, Edit, Delete, Check, Plus } from '@element-plus/icons-vue'

const loading = ref(false)
const reminders = ref<Reminder[]>([])
const allReminders = ref<Reminder[]>([])
const pets = ref<Pet[]>([])

const dialogVisible = ref(false)
const dialogTitle = ref('添加提醒')
const isEdit = ref(false)
const currentReminderId = ref<number | null>(null)

const searchKeyword = ref('')
const selectedPetId = ref<number | undefined>()
const selectedType = ref('')
const selectedStatus = ref('')

const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const reminderForm = ref({
  petId: undefined as number | undefined,
  reminderType: 'vaccination' as 'vaccination' | 'deworming' | 'checkup' | 'medication' | 'other',
  title: '',
  content: '',
  reminderDate: '',
  reminderTime: '',
  isRecurring: false,
  recurringPattern: undefined as 'daily' | 'weekly' | 'monthly' | 'yearly' | undefined
})

const reminderFormRef = ref<FormInstance>()

const reminderTypes = [
  { value: 'vaccination', label: '疫苗接种', color: '#4CAF50' },
  { value: 'deworming', label: '驱虫提醒', color: '#2196F3' },
  { value: 'checkup', label: '体检提醒', color: '#FF9800' },
  { value: 'medication', label: '用药提醒', color: '#9C27B0' },
  { value: 'other', label: '其他', color: '#607D8B' }
]

const statusOptions = [
  { value: 'pending', label: '待提醒' },
  { value: 'reminded', label: '已提醒' },
  { value: 'completed', label: '已完成' },
  { value: 'cancelled', label: '已取消' }
]

const recurringPatterns = [
  { value: 'daily', label: '每天' },
  { value: 'weekly', label: '每周' },
  { value: 'monthly', label: '每月' },
  { value: 'yearly', label: '每年' }
]

const filteredReminders = computed(() => {
  let filtered = allReminders.value

  if (searchKeyword.value) {
    filtered = filtered.filter(reminder => {
      const r = reminder as any
      return (r.title || r.reminderTitle || '')?.includes(searchKeyword.value) ||
        (r.content || r.reminderContent || '')?.includes(searchKeyword.value) ||
        (reminder.petName || '')?.includes(searchKeyword.value)
    })
  }

  if (selectedPetId.value) {
    filtered = filtered.filter(reminder => reminder.petId === selectedPetId.value)
  }

  if (selectedType.value) {
    filtered = filtered.filter(reminder => reminder.reminderType === selectedType.value)
  }

  if (selectedStatus.value) {
    filtered = filtered.filter(reminder => reminder.status === selectedStatus.value)
  }

  total.value = filtered.length
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filtered.slice(start, end)
})

const fetchReminders = async () => {
  loading.value = true
  try {
    const res = await getUserReminders()
    // request.ts拦截器已解包，res直接是数据数组
    const data = res as any
    allReminders.value = data?.data || data || []
    reminders.value = data?.data || data || []
  } catch {
    ElMessage.error('获取提醒列表失败')
  } finally {
    loading.value = false
  }
}

const fetchPets = async () => {
  try {
    const res = await getUserPets()
    // request.ts拦截器已解包，res直接是数据数组
    pets.value = res || []
  } catch {
    ElMessage.error('获取宠物列表失败')
  }
}

const resetForm = () => {
  reminderForm.value = {
    petId: undefined,
    reminderType: 'vaccination',
    title: '',
    content: '',
    reminderDate: '',
    reminderTime: '',
    isRecurring: false,
    recurringPattern: undefined
  }
}

const handleAdd = () => {
  isEdit.value = false
  dialogTitle.value = '添加提醒'
  resetForm()
  dialogVisible.value = true
}

const handleEdit = (row: Reminder) => {
  isEdit.value = true
  dialogTitle.value = '编辑提醒'
  currentReminderId.value = row.id
  const rowAny = row as any
  reminderForm.value = {
    petId: row.petId,
    reminderType: rowAny.reminderType as any,
    title: rowAny.title || row.reminderTitle || '',
    content: rowAny.content || row.reminderContent || '',
    reminderDate: rowAny.reminderDate || '',
    reminderTime: row.reminderTime,
    isRecurring: rowAny.isRecurring || false,
    recurringPattern: rowAny.recurringPattern || row.repeatType
  }
  dialogVisible.value = true
}

const handleDelete = async (row: Reminder) => {
  try {
    await ElMessageBox.confirm('确定要删除该提醒吗？', '删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await deleteReminder(row.id)
    ElMessage.success('删除成功')
    fetchReminders()
  } catch (err: any) {
    if (err !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

const handleSubmit = async () => {
  if (!reminderFormRef.value) return

  await reminderFormRef.value.validate(async (valid: boolean) => {
    if (!valid) return

    try {
      const data = {
        petId: reminderForm.value.petId!,
        reminderType: reminderForm.value.reminderType,
        title: reminderForm.value.title,
        content: reminderForm.value.content,
        reminderDate: reminderForm.value.reminderDate,
        reminderTime: reminderForm.value.reminderTime,
        isRecurring: reminderForm.value.isRecurring,
        recurringPattern: reminderForm.value.isRecurring ? reminderForm.value.recurringPattern : undefined
      }

      if (isEdit.value && currentReminderId.value) {
        await updateReminder(currentReminderId.value, data)
        ElMessage.success('更新成功')
      } else {
        await createReminder(data)
        ElMessage.success('添加成功')
      }
      dialogVisible.value = false
      fetchReminders()
    } catch {
      ElMessage.error(isEdit.value ? '更新失败' : '添加失败')
    }
  })
}

const handleMarkCompleted = async (row: Reminder) => {
  try {
    await updateReminderStatus(row.id, 'completed')
    ElMessage.success('标记为已完成')
    fetchReminders()
  } catch {
    ElMessage.error('操作失败')
  }
}

const handleMarkSent = async (row: Reminder) => {
  try {
    await updateReminderStatus(row.id, 'reminded')
    ElMessage.success('标记为已提醒')
    fetchReminders()
  } catch {
    ElMessage.error('操作失败')
  }
}

const updateReminderStatus = async (id: number, status: string) => {
  const { updateReminder } = await import('@/api/medical')
  return updateReminder(id, { status })
}

const resetFilters = () => {
  searchKeyword.value = ''
  selectedPetId.value = undefined
  selectedType.value = ''
  selectedStatus.value = ''
  currentPage.value = 1
}

const handlePageChange = (page: number) => {
  currentPage.value = page
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
}

const getTypeLabel = (type: string) => {
  const item = reminderTypes.find(t => t.value === type)
  return item?.label || type
}

const getTypeColor = (type: string) => {
  const item = reminderTypes.find(t => t.value === type)
  return item?.color || '#666666'
}

const getStatusTagType = (status: string) => {
  switch (status) {
    case 'completed':
      return 'success'
    case 'reminded':
      return 'warning'
    case 'pending':
      return 'info'
    case 'cancelled':
      return 'danger'
    default:
      return 'info'
  }
}

const getStatusText = (status: string) => {
  switch (status) {
    case 'completed':
      return '已完成'
    case 'reminded':
      return '已提醒'
    case 'pending':
      return '待提醒'
    case 'cancelled':
      return '已取消'
    default:
      return status
  }
}

const formRules: FormRules = {
  petId: [
    { required: true, message: '请选择宠物', trigger: 'change' }
  ],
  reminderType: [
    { required: true, message: '请选择提醒类型', trigger: 'change' }
  ],
  title: [
    { required: true, message: '请输入提醒标题', trigger: 'blur' },
    { max: 100, message: '标题长度不能超过 100 个字符', trigger: 'blur' }
  ],
  reminderDate: [
    { required: true, message: '请选择提醒日期', trigger: 'change' }
  ],
  reminderTime: [
    { required: true, message: '请选择提醒时间', trigger: 'change' }
  ]
}

onMounted(() => {
  fetchReminders()
  fetchPets()
})
</script>

<template>
  <div class="reminder-page">
    <div class="page-header">
      <h1 class="page-title">提醒管理</h1>
      <p class="page-description">管理宠物的疫苗接种、驱虫、体检等提醒</p>
    </div>

    <div class="container">
      <el-card class="filter-card">
        <div class="filter-content">
          <div class="filter-row">
            <el-input
              v-model="searchKeyword"
              placeholder="搜索提醒标题、内容、宠物名称"
              style="width: 300px"
              clearable
              prefix-icon="Search"
            />
            
            <el-select
              v-model="selectedPetId"
              placeholder="选择宠物"
              style="width: 200px"
              clearable
            >
              <el-option
                v-for="pet in pets"
                :key="pet.id"
                :label="pet.name"
                :value="pet.id"
              />
            </el-select>

            <el-select
              v-model="selectedType"
              placeholder="提醒类型"
              style="width: 150px"
              clearable
            >
              <el-option
                v-for="type in reminderTypes"
                :key="type.value"
                :label="type.label"
                :value="type.value"
              />
            </el-select>

            <el-select
              v-model="selectedStatus"
              placeholder="状态"
              style="width: 120px"
              clearable
            >
              <el-option
                v-for="status in statusOptions"
                :key="status.value"
                :label="status.label"
                :value="status.value"
              />
            </el-select>

            <el-button @click="resetFilters">重置</el-button>
            <el-button type="primary" :icon="Plus" @click="handleAdd">添加提醒</el-button>
          </div>

          <div class="filter-actions">
            <span class="total-count">共 {{ total }} 条提醒</span>
          </div>
        </div>
      </el-card>

      <div v-loading="loading" class="reminders-content">
        <el-empty v-if="filteredReminders.length === 0 && !loading" description="暂无提醒" />

        <el-table
          v-else
          :data="filteredReminders"
          style="width: 100%"
          class="reminders-table"
        >
          <el-table-column prop="reminderType" label="类型" width="120">
            <template #default="{ row }">
              <el-tag :color="getTypeColor(row.reminderType)" effect="plain">
                {{ getTypeLabel(row.reminderType) }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column prop="petName" label="宠物" width="120">
            <template #default="{ row }">
              <div class="pet-cell">
                <el-avatar :size="32" :src="pets.find(p => p.id === row.petId)?.avatar" />
                <span>{{ row.petName }}</span>
              </div>
            </template>
          </el-table-column>

          <el-table-column prop="title" label="提醒内容" min-width="200" show-overflow-tooltip>
            <template #default="{ row }">
              <div class="reminder-content">
                <div class="reminder-title">{{ row.title }}</div>
                <div class="reminder-desc" v-if="row.content">{{ row.content }}</div>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="提醒时间" width="180">
            <template #default="{ row }">
              <div class="datetime-cell">
                <el-icon><Calendar /></el-icon>
                <span>{{ row.reminderDate }}</span>
                <el-icon><Clock /></el-icon>
                <span>{{ row.reminderTime }}</span>
              </div>
            </template>
          </el-table-column>

          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="getStatusTagType(row.status)">
                {{ getStatusText(row.status) }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column label="操作" width="220" fixed="right">
            <template #default="{ row }">
              <el-button
                v-if="row.status === 'pending'"
                type="success"
                size="small"
                :icon="Check"
                @click="handleMarkCompleted(row)"
              >
                完成
              </el-button>
              <el-button
                v-if="row.status === 'pending'"
                type="warning"
                size="small"
                @click="handleMarkSent(row)"
              >
                已提醒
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

        <div class="pagination-container">
          <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :page-sizes="[10, 20, 50, 100]"
            :total="total"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handlePageChange"
          />
        </div>
      </div>
    </div>

    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="600px"
      @closed="resetForm"
    >
      <el-form
        ref="reminderFormRef"
        :model="reminderForm"
        :rules="formRules"
        label-width="100px"
      >
        <el-form-item label="宠物" prop="petId">
          <el-select v-model="reminderForm.petId" placeholder="请选择宠物" style="width: 100%">
            <el-option
              v-for="pet in pets"
              :key="pet.id"
              :label="pet.name"
              :value="pet.id"
            >
              <div class="pet-option">
                <el-avatar :size="24" :src="pet.avatar" style="margin-right: 8px" />
                {{ pet.name }}
              </div>
            </el-option>
          </el-select>
        </el-form-item>

        <el-form-item label="提醒类型" prop="reminderType">
          <el-select v-model="reminderForm.reminderType" placeholder="请选择提醒类型" style="width: 100%">
            <el-option
              v-for="type in reminderTypes"
              :key="type.value"
              :label="type.label"
              :value="type.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="提醒标题" prop="title">
          <el-input
            v-model="reminderForm.title"
            placeholder="请输入提醒标题"
            maxlength="100"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="提醒内容">
          <el-input
            v-model="reminderForm.content"
            type="textarea"
            :rows="3"
            placeholder="请输入提醒内容（选填）"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="提醒日期" prop="reminderDate">
          <el-date-picker
            v-model="reminderForm.reminderDate"
            type="date"
            placeholder="选择提醒日期"
            style="width: 100%"
            value-format="YYYY-MM-DD"
            :disabled-date="(date: Date) => date.getTime() < Date.now() - 86400000"
          />
        </el-form-item>

        <el-form-item label="提醒时间" prop="reminderTime">
          <el-time-picker
            v-model="reminderForm.reminderTime"
            placeholder="选择提醒时间"
            style="width: 100%"
            value-format="HH:mm"
          />
        </el-form-item>

        <el-form-item label="重复提醒">
          <el-switch v-model="reminderForm.isRecurring" />
        </el-form-item>

        <el-form-item v-if="reminderForm.isRecurring" label="重复模式">
          <el-select v-model="reminderForm.recurringPattern" placeholder="请选择重复模式" style="width: 100%">
            <el-option
              v-for="pattern in recurringPatterns"
              :key="pattern.value"
              :label="pattern.label"
              :value="pattern.value"
            />
          </el-select>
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
.reminder-page {
  min-height: 100vh;
  padding: 20px;
}

.page-header {
  text-align: center;
  margin-bottom: 30px;
  padding-top: 20px;
}

.page-title {
  font-size: 32px;
  font-weight: bold;
  color: #333333;
  margin: 0 0 12px 0;
}

.page-description {
  font-size: 16px;
  color: #666666;
  margin: 0;
}

.container {
  max-width: 1400px;
  margin: 0 auto;
}

.filter-card {
  margin-bottom: 24px;
  border-radius: 8px;
}

.filter-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.filter-row {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  align-items: center;
}

.filter-actions {
  display: flex;
  justify-content: flex-end;
  padding-top: 12px;
  border-top: 1px solid #e0e0e0;
}

.total-count {
  font-size: 14px;
  color: #666666;
}

.pet-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}

.reminder-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.reminder-title {
  font-weight: 500;
  color: #333333;
}

.reminder-desc {
  font-size: 13px;
  color: #999999;
}

.datetime-cell {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #666666;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 24px;
  padding: 16px 0;
}

.pet-option {
  display: flex;
  align-items: center;
}

@media (max-width: 768px) {
  .reminder-page {
    padding: 16px;
  }

  .page-title {
    font-size: 24px;
  }

  .filter-row {
    flex-direction: column;
    align-items: stretch;
  }

  .filter-row > * {
    width: 100% !important;
  }
}
</style>
