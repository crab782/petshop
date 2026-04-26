<template>
  <div class="staff-page">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>仓储人员管理</span>
          <el-button type="primary" @click="openAddDialog">
            <el-icon><Plus /></el-icon>
            添加人员
          </el-button>
        </div>
      </template>

      <!-- 搜索和筛选 -->
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="姓名">
          <el-input 
            v-model="searchForm.name" 
            placeholder="请输入姓名"
            clearable
          />
        </el-form-item>
        <el-form-item label="岗位">
          <el-select v-model="searchForm.position" placeholder="请选择岗位" clearable>
            <el-option label="仓库管理员" value="admin" />
            <el-option label="拣货员" value="picker" />
            <el-option label="理货员" value="stocker" />
            <el-option label="质检员" value="inspector" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadStaff">查询</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- 人员列表 -->
      <el-table 
        :data="staffList" 
        stripe 
        style="width: 100%"
        v-loading="loading"
      >
        <el-table-column prop="name" label="姓名" width="120" />
        <el-table-column prop="employee_id" label="工号" width="120" />
        <el-table-column prop="position" label="岗位" width="120">
          <template #default="{ row }">
            <el-tag :type="getPositionTag(row.position)">
              {{ getPositionLabel(row.position) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="responsible_area" label="负责区域" />
        <el-table-column prop="phone" label="联系电话" width="130" />
        <el-table-column prop="performance_score" label="绩效得分" width="100">
          <template #default="{ row }">
            <el-tag :type="getScoreTag(row.performance_score)">
              {{ row.performance_score }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="viewDetail(row)">
              详情
            </el-button>
            <el-button type="primary" size="small" @click="openEditDialog(row)">
              编辑
            </el-button>
            <el-button 
              type="danger" 
              size="small" 
              @click="deleteStaff(row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.pageSize"
        :page-sizes="[10, 20, 50, 100]"
        :total="pagination.total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="loadStaff"
        @current-change="loadStaff"
        class="pagination"
      />
    </el-card>

    <!-- 人员详情对话框 -->
    <el-dialog 
      v-model="detailVisible" 
      title="人员详情" 
      width="900px"
      destroy-on-close
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="姓名">{{ currentStaff.name }}</el-descriptions-item>
        <el-descriptions-item label="工号">{{ currentStaff.employee_id }}</el-descriptions-item>
        <el-descriptions-item label="岗位">{{ getPositionLabel(currentStaff.position) }}</el-descriptions-item>
        <el-descriptions-item label="负责区域">{{ currentStaff.responsible_area }}</el-descriptions-item>
        <el-descriptions-item label="联系电话">{{ currentStaff.phone }}</el-descriptions-item>
        <el-descriptions-item label="入职日期">{{ currentStaff.hire_date }}</el-descriptions-item>
        <el-descriptions-item label="绩效得分">{{ currentStaff.performance_score }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="currentStaff.status === 'active' ? 'success' : 'danger'">
            {{ currentStaff.status === 'active' ? '在职' : '离职' }}
          </el-tag>
        </el-descriptions-item>
      </el-descriptions>

      <el-tabs v-model="activeTab" style="margin-top: 20px">
        <el-tab-pane label="工作统计" name="stats">
          <el-row :gutter="20">
            <el-col :span="8">
              <el-statistic title="今日拣货量" :value="currentStaff.stats?.today_picked" />
            </el-col>
            <el-col :span="8">
              <el-statistic title="本周拣货量" :value="currentStaff.stats?.week_picked" />
            </el-col>
            <el-col :span="8">
              <el-statistic title="本月拣货量" :value="currentStaff.stats?.month_picked" />
            </el-col>
          </el-row>
          <el-divider />
          <el-row :gutter="20">
            <el-col :span="8">
              <el-statistic title="拣货准确率" :value="currentStaff.stats?.accuracy_rate" :precision="2">
                <template #suffix>%</template>
              </el-statistic>
            </el-col>
            <el-col :span="8">
              <el-statistic title="工作效率" :value="currentStaff.stats?.efficiency" :precision="2">
                <template #suffix>%</template>
              </el-statistic>
            </el-col>
            <el-col :span="8">
              <el-statistic title="客户满意度" :value="currentStaff.stats?.satisfaction" :precision="2">
                <template #suffix>%</template>
              </el-statistic>
            </el-col>
          </el-row>
        </el-tab-pane>
        <el-tab-pane label="排班信息" name="schedule">
          <el-table :data="currentStaff.schedule" stripe>
            <el-table-column prop="date" label="日期" />
            <el-table-column prop="shift" label="班次">
              <template #default="{ row }">
                <el-tag :type="row.shift === '早班' ? 'success' : row.shift === '中班' ? 'warning' : 'danger'">
                  {{ row.shift }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="work_hours" label="工作时长 (小时)" />
            <el-table-column prop="status" label="状态">
              <template #default="{ row }">
                <el-tag :type="row.status === 'completed' ? 'success' : 'primary'">
                  {{ row.status === 'completed' ? '已完成' : '已安排' }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </el-dialog>

    <!-- 添加/编辑人员对话框 -->
    <el-dialog 
      v-model="formVisible" 
      :title="isEdit ? '编辑人员' : '添加人员'" 
      width="600px"
      destroy-on-close
    >
      <el-form 
        ref="formRef"
        :model="staffForm" 
        :rules="formRules"
        label-width="100px"
      >
        <el-form-item label="姓名" prop="name">
          <el-input v-model="staffForm.name" placeholder="请输入姓名" />
        </el-form-item>
        <el-form-item label="工号" prop="employee_id">
          <el-input v-model="staffForm.employee_id" placeholder="请输入工号" />
        </el-form-item>
        <el-form-item label="岗位" prop="position">
          <el-select v-model="staffForm.position" placeholder="请选择岗位" style="width: 100%">
            <el-option label="仓库管理员" value="admin" />
            <el-option label="拣货员" value="picker" />
            <el-option label="理货员" value="stocker" />
            <el-option label="质检员" value="inspector" />
          </el-select>
        </el-form-item>
        <el-form-item label="负责区域" prop="responsible_area">
          <el-input v-model="staffForm.responsible_area" placeholder="请输入负责区域" />
        </el-form-item>
        <el-form-item label="联系电话" prop="phone">
          <el-input v-model="staffForm.phone" placeholder="请输入联系电话" />
        </el-form-item>
        <el-form-item label="入职日期" prop="hire_date">
          <el-date-picker 
            v-model="staffForm.hire_date" 
            type="date" 
            placeholder="选择日期"
            style="width: 100%"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-switch 
            v-model="staffForm.status" 
            active-value="active"
            inactive-value="inactive"
            active-text="在职"
            inactive-text="离职"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="formVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm" :loading="submitting">
          确定
        </el-button>
      </template>
    </el-dialog>

    <!-- 排班管理对话框 -->
    <el-dialog 
      v-model="scheduleDialogVisible" 
      title="人员排班管理" 
      width="800px"
      destroy-on-close
    >
      <el-form :inline="true">
        <el-form-item label="日期范围">
          <el-date-picker
            v-model="scheduleDateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadScheduleData">查询</el-button>
        </el-form-item>
      </el-form>
      
      <el-table :data="scheduleData" stripe>
        <el-table-column prop="employee_name" label="姓名" width="120" />
        <el-table-column prop="date" label="日期" width="120" />
        <el-table-column prop="shift" label="班次" width="100">
          <template #default="{ row }">
            <el-select v-model="row.shift" size="small" @change="saveSchedule(row)">
              <el-option label="早班" value="早班" />
              <el-option label="中班" value="中班" />
              <el-option label="晚班" value="晚班" />
              <el-option label="休息" value="休息" />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column prop="work_hours" label="工作时长 (小时)" width="120">
          <template #default="{ row }">
            <el-input-number 
              v-model="row.work_hours" 
              :min="0" 
              :max="24" 
              size="small"
              @change="saveSchedule(row)"
            />
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态">
          <template #default="{ row }">
            <el-tag :type="row.status === 'completed' ? 'success' : 'primary'">
              {{ row.status === 'completed' ? '已完成' : '已安排' }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import type { FormInstance, FormRules } from 'element-plus'

// 搜索表单
const searchForm = reactive({
  name: '',
  position: ''
})

// 分页
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

// 人员列表
const staffList = ref<any[]>([])
const loading = ref(false)

// 详情对话框
const detailVisible = ref(false)
const currentStaff = ref<any>({
  stats: {},
  schedule: []
})
const activeTab = ref('stats')

// 表单对话框
const formVisible = ref(false)
const isEdit = ref(false)
const formRef = ref<FormInstance>()
const submitting = ref(false)

// 表单数据
const staffForm = reactive({
  id: null,
  name: '',
  employee_id: '',
  position: '',
  responsible_area: '',
  phone: '',
  hire_date: '',
  status: 'active'
})

// 表单验证规则
const formRules: FormRules = {
  name: [
    { required: true, message: '请输入姓名', trigger: 'blur' }
  ],
  employee_id: [
    { required: true, message: '请输入工号', trigger: 'blur' }
  ],
  position: [
    { required: true, message: '请选择岗位', trigger: 'change' }
  ],
  responsible_area: [
    { required: true, message: '请输入负责区域', trigger: 'blur' }
  ],
  phone: [
    { required: true, message: '请输入联系电话', trigger: 'blur' }
  ],
  hire_date: [
    { required: true, message: '请选择入职日期', trigger: 'change' }
  ]
}

// 排班对话框
const scheduleDialogVisible = ref(false)
const scheduleDateRange = ref<[string, string] | null>(null)
const scheduleData = ref<any[]>([])

// 获取岗位标签
const getPositionLabel = (position: string) => {
  const positionMap: Record<string, string> = {
    admin: '仓库管理员',
    picker: '拣货员',
    stocker: '理货员',
    inspector: '质检员'
  }
  return positionMap[position] || position
}

const getPositionTag = (position: string) => {
  const tagMap: Record<string, string> = {
    admin: 'primary',
    picker: 'success',
    stocker: 'warning',
    inspector: 'info'
  }
  return tagMap[position] || ''
}

// 获取分数标签
const getScoreTag = (score: number) => {
  if (score >= 90) return 'success'
  if (score >= 80) return 'primary'
  if (score >= 60) return 'warning'
  return 'danger'
}

// 加载人员列表
const loadStaff = async () => {
  loading.value = true
  try {
    // 模拟数据
    staffList.value = [
      {
        id: 1,
        name: '张三',
        employee_id: 'EMP001',
        position: 'admin',
        responsible_area: 'A 区、B 区',
        phone: '13800138000',
        performance_score: 95,
        hire_date: '2023-01-15',
        status: 'active',
        stats: {
          today_picked: 120,
          week_picked: 850,
          month_picked: 3500,
          accuracy_rate: 99.5,
          efficiency: 98.2,
          satisfaction: 99.0
        },
        schedule: [
          { date: '2024-01-15', shift: '早班', work_hours: 8, status: 'completed' },
          { date: '2024-01-16', shift: '早班', work_hours: 8, status: 'completed' },
          { date: '2024-01-17', shift: '中班', work_hours: 8, status: 'scheduled' }
        ]
      },
      {
        id: 2,
        name: '李四',
        employee_id: 'EMP002',
        position: 'picker',
        responsible_area: 'C 区',
        phone: '13900139000',
        performance_score: 88,
        hire_date: '2023-03-20',
        status: 'active',
        stats: {
          today_picked: 100,
          week_picked: 700,
          month_picked: 3000,
          accuracy_rate: 98.0,
          efficiency: 95.5,
          satisfaction: 97.0
        },
        schedule: []
      },
      {
        id: 3,
        name: '王五',
        employee_id: 'EMP003',
        position: 'stocker',
        responsible_area: 'D 区',
        phone: '13700137000',
        performance_score: 92,
        hire_date: '2023-05-10',
        status: 'active',
        stats: {
          today_picked: 0,
          week_picked: 0,
          month_picked: 0,
          accuracy_rate: 99.0,
          efficiency: 96.8,
          satisfaction: 98.5
        },
        schedule: []
      }
    ]
    pagination.total = staffList.value.length
  } catch (error) {
    console.error('加载人员列表失败:', error)
    ElMessage.error('加载人员列表失败')
  } finally {
    loading.value = false
  }
}

// 重置搜索
const resetSearch = () => {
  searchForm.name = ''
  searchForm.position = ''
  loadStaff()
}

// 查看详情
const viewDetail = (row: any) => {
  currentStaff.value = { ...row }
  detailVisible.value = true
}

// 打开添加对话框
const openAddDialog = () => {
  isEdit.value = false
  Object.assign(staffForm, {
    id: null,
    name: '',
    employee_id: '',
    position: '',
    responsible_area: '',
    phone: '',
    hire_date: '',
    status: 'active'
  })
  formVisible.value = true
}

// 打开编辑对话框
const openEditDialog = (row: any) => {
  isEdit.value = true
  Object.assign(staffForm, {
    id: row.id,
    name: row.name,
    employee_id: row.employee_id,
    position: row.position,
    responsible_area: row.responsible_area,
    phone: row.phone,
    hire_date: row.hire_date,
    status: row.status
  })
  formVisible.value = true
}

// 提交表单
const submitForm = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    
    submitting.value = true
    try {
      // 模拟提交
      await new Promise(resolve => setTimeout(resolve, 500))
      ElMessage.success(isEdit.value ? '更新成功' : '添加成功')
      formVisible.value = false
      loadStaff()
    } catch (error) {
      console.error('提交失败:', error)
      ElMessage.error('操作失败')
    } finally {
      submitting.value = false
    }
  })
}

// 删除人员
const deleteStaff = (row: any) => {
  ElMessageBox.confirm(
    `确定要删除人员"${row.name}"吗？`,
    '警告',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      // 模拟删除
      await new Promise(resolve => setTimeout(resolve, 500))
      ElMessage.success('删除成功')
      loadStaff()
    } catch (error) {
      console.error('删除失败:', error)
      ElMessage.error('删除失败')
    }
  }).catch(() => {})
}

// 加载排班数据
const loadScheduleData = async () => {
  try {
    // 模拟数据
    scheduleData.value = [
      {
        employee_name: '张三',
        date: '2024-01-15',
        shift: '早班',
        work_hours: 8,
        status: 'completed'
      },
      {
        employee_name: '李四',
        date: '2024-01-15',
        shift: '中班',
        work_hours: 8,
        status: 'completed'
      },
      {
        employee_name: '王五',
        date: '2024-01-15',
        shift: '早班',
        work_hours: 8,
        status: 'completed'
      }
    ]
  } catch (error) {
    console.error('加载排班数据失败:', error)
  }
}

// 保存排班
const saveSchedule = async (row: any) => {
  try {
    // 模拟保存
    await new Promise(resolve => setTimeout(resolve, 300))
    ElMessage.success('保存成功')
  } catch (error) {
    console.error('保存失败:', error)
    ElMessage.error('保存失败')
  }
}

onMounted(() => {
  loadStaff()
})
</script>

<style scoped>
.staff-page {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.search-form {
  margin-bottom: 20px;
}

.pagination {
  margin-top: 20px;
  justify-content: flex-end;
}

.el-statistic {
  text-align: center;
  padding: 15px 0;
}

:deep(.el-statistic__content) {
  font-size: 24px;
  font-weight: bold;
  color: #409eff;
}
</style>
