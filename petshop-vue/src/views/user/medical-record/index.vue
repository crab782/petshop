<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getUserMedicalRecords, getUserPets, type MedicalRecord, type Pet } from '@/api/medical'
import { Calendar, Clock, Document, View } from '@element-plus/icons-vue'

const router = useRouter()

const loading = ref(false)
const medicalRecords = ref<MedicalRecord[]>([])
const allRecords = ref<MedicalRecord[]>([])
const pets = ref<Pet[]>([])

const searchKeyword = ref('')
const selectedPetId = ref<number | undefined>()
const selectedDepartment = ref('')
const dateRange = ref<[Date, Date] | null>(null)

const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const viewMode = ref('table')

const departments = computed(() => {
  const depts = new Set<string>()
  allRecords.value.forEach(record => {
    if (record.departmentName) {
      depts.add(record.departmentName)
    }
  })
  return Array.from(depts)
})

const filteredRecords = computed(() => {
  let filtered = allRecords.value

  if (searchKeyword.value) {
    filtered = filtered.filter(record =>
      record.petName?.includes(searchKeyword.value) ||
      record.diagnosis?.includes(searchKeyword.value) ||
      record.doctorName?.includes(searchKeyword.value)
    )
  }

  if (selectedPetId.value) {
    filtered = filtered.filter(record => record.petId === selectedPetId.value)
  }

  if (selectedDepartment.value) {
    filtered = filtered.filter(record => record.departmentName === selectedDepartment.value)
  }

  if (dateRange.value && dateRange.value[0] && dateRange.value[1]) {
    const startDate = new Date(dateRange.value[0])
    const endDate = new Date(dateRange.value[1])
    endDate.setHours(23, 59, 59, 999)

    filtered = filtered.filter(record => {
      const recordDate = new Date(record.visitDate)
      return recordDate >= startDate && recordDate <= endDate
    })
  }

  total.value = filtered.length
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filtered.slice(start, end)
})

const fetchMedicalRecords = async () => {
  loading.value = true
  try {
    const res = await getUserMedicalRecords()
    // request.ts拦截器已解包，res直接是数据数组
    allRecords.value = res || []
    medicalRecords.value = res || []
  } catch {
    ElMessage.error('获取医疗记录失败')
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

const handleViewDetail = (record: MedicalRecord) => {
  router.push(`/user/medical-record/detail/${record.id}`)
}

const resetFilters = () => {
  searchKeyword.value = ''
  selectedPetId.value = undefined
  selectedDepartment.value = ''
  dateRange.value = null
  currentPage.value = 1
}

const handlePageChange = (page: number) => {
  currentPage.value = page
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
}

const getStatusTagType = (status: string) => {
  switch (status) {
    case 'completed':
      return 'success'
    case 'pending':
      return 'warning'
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
    case 'pending':
      return '进行中'
    case 'cancelled':
      return '已取消'
    default:
      return status
  }
}

onMounted(() => {
  fetchMedicalRecords()
  fetchPets()
})
</script>

<template>
  <div class="medical-record-page">
    <div class="page-header">
      <h1 class="page-title">我的宠物医疗记录</h1>
      <p class="page-description">查看宠物的就诊记录和医疗档案</p>
    </div>

    <div class="container">
      <el-card class="filter-card">
        <div class="filter-content">
          <div class="filter-row">
            <el-input
              v-model="searchKeyword"
              placeholder="搜索宠物名称、诊断结果、医生"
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
              >
                <div class="pet-option">
                  <el-avatar :size="24" :src="pet.avatar" style="margin-right: 8px" />
                  {{ pet.name }}
                </div>
              </el-option>
            </el-select>

            <el-select
              v-model="selectedDepartment"
              placeholder="选择科室"
              style="width: 150px"
              clearable
            >
              <el-option
                v-for="dept in departments"
                :key="dept"
                :label="dept"
                :value="dept"
              />
            </el-select>

            <el-date-picker
              v-model="dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="就诊开始日期"
              end-placeholder="就诊结束日期"
              style="width: 240px"
              value-format="YYYY-MM-DD"
            />

            <el-button @click="resetFilters">重置</el-button>
          </div>

          <div class="filter-actions">
            <div class="view-mode-toggle">
              <el-button
                :type="viewMode === 'table' ? 'primary' : ''"
                :icon="Document"
                @click="viewMode = 'table'"
              >
                表格视图
              </el-button>
              <el-button
                :type="viewMode === 'timeline' ? 'primary' : ''"
                :icon="Calendar"
                @click="viewMode = 'timeline'"
              >
                时间线视图
              </el-button>
            </div>

            <span class="total-count">共 {{ total }} 条记录</span>
          </div>
        </div>
      </el-card>

      <div v-loading="loading" class="records-content">
        <el-empty v-if="filteredRecords.length === 0 && !loading" description="暂无医疗记录" />

        <template v-else>
          <div v-if="viewMode === 'table'" class="table-view">
            <el-table :data="filteredRecords" style="width: 100%" class="records-table">
              <el-table-column prop="visitDate" label="就诊日期" width="120" sortable>
                <template #default="{ row }">
                  <div class="date-cell">
                    <el-icon><Calendar /></el-icon>
                    {{ row.visitDate }}
                  </div>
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

              <el-table-column prop="departmentName" label="科室" width="120" />

              <el-table-column prop="diagnosis" label="诊断结果" min-width="200" show-overflow-tooltip />

              <el-table-column prop="doctorName" label="医生" width="100" />

              <el-table-column prop="status" label="状态" width="100">
                <template #default="{ row }">
                  <el-tag :type="getStatusTagType(row.status)">
                    {{ getStatusText(row.status) }}
                  </el-tag>
                </template>
              </el-table-column>

              <el-table-column label="操作" width="120" fixed="right">
                <template #default="{ row }">
                  <el-button
                    type="primary"
                    size="small"
                    :icon="View"
                    @click="handleViewDetail(row)"
                  >
                    详情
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

          <div v-else class="timeline-view">
            <el-timeline>
              <el-timeline-item
                v-for="record in filteredRecords"
                :key="record.id"
                :timestamp="record.visitDate"
                placement="top"
                :color="record.status === 'completed' ? '#67C23A' : record.status === 'pending' ? '#E6A23C' : '#F56C6C'"
              >
                <el-card class="timeline-card">
                  <div class="timeline-header">
                    <div class="timeline-pet">
                      <el-avatar :size="40" :src="pets.find(p => p.id === record.petId)?.avatar" />
                      <div class="timeline-pet-info">
                        <div class="timeline-pet-name">{{ record.petName }}</div>
                        <div class="timeline-department">{{ record.departmentName }}</div>
                      </div>
                    </div>
                    <el-tag :type="getStatusTagType(record.status)">
                      {{ getStatusText(record.status) }}
                    </el-tag>
                  </div>

                  <div class="timeline-content">
                    <div class="timeline-item">
                      <el-icon class="timeline-icon"><Document /></el-icon>
                      <div class="timeline-text">
                        <span class="label">诊断结果：</span>
                        <span>{{ record.diagnosis }}</span>
                      </div>
                    </div>

                    <div class="timeline-item" v-if="record.symptoms">
                      <el-icon class="timeline-icon"><Clock /></el-icon>
                      <div class="timeline-text">
                        <span class="label">症状：</span>
                        <span>{{ record.symptoms }}</span>
                      </div>
                    </div>

                    <div class="timeline-item">
                      <el-icon class="timeline-icon"><View /></el-icon>
                      <div class="timeline-text">
                        <span class="label">医生：</span>
                        <span>{{ record.doctorName }}</span>
                      </div>
                    </div>
                  </div>

                  <div class="timeline-actions">
                    <el-button type="primary" size="small" @click="handleViewDetail(record)">
                      查看详情
                    </el-button>
                  </div>
                </el-card>
              </el-timeline-item>
            </el-timeline>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.medical-record-page {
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
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  border-top: 1px solid #e0e0e0;
}

.view-mode-toggle {
  display: flex;
  gap: 8px;
}

.total-count {
  font-size: 14px;
  color: #666666;
}

.pet-option {
  display: flex;
  align-items: center;
}

.records-content {
  min-height: 400px;
}

.records-table {
  border-radius: 8px;
  overflow: hidden;
}

.date-cell,
.pet-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 24px;
  padding: 16px 0;
}

.timeline-view {
  padding: 20px;
}

.timeline-card {
  border-radius: 8px;
  transition: all 0.3s ease;
}

.timeline-card:hover {
  transform: translateX(5px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.timeline-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.timeline-pet {
  display: flex;
  align-items: center;
  gap: 12px;
}

.timeline-pet-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.timeline-pet-name {
  font-size: 16px;
  font-weight: bold;
  color: #333333;
}

.timeline-department {
  font-size: 14px;
  color: #666666;
}

.timeline-content {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 16px;
}

.timeline-item {
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.timeline-icon {
  color: #4CAF50;
  margin-top: 4px;
}

.timeline-text {
  flex: 1;
  font-size: 14px;
  color: #666666;
}

.timeline-text .label {
  font-weight: 500;
  color: #333333;
}

.timeline-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

@media (max-width: 768px) {
  .medical-record-page {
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

  .filter-actions {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }

  .timeline-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
}
</style>
