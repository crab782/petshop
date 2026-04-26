<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  ElCard,
  ElRow,
  ElCol,
  ElTable,
  ElTableColumn,
  ElButton,
  ElTag,
  ElMessage,
  ElEmpty,
  ElDialog,
  ElForm,
  ElFormItem,
  ElInput,
  ElInputNumber,
  ElSelect,
  ElOption,
  ElStatistic,
  ElIcon,
  ElSkeleton,
  ElDivider,
  ElRadio,
  ElRadioGroup
} from 'element-plus'
import {
  Wallet,
  TrendCharts,
  Plus,
  Minus,
  Refresh,
  ArrowLeft,
  Calendar,
  Document
} from '@element-plus/icons-vue'
import {
  getMemberDetail,
  getMemberPoints,
  adjustMemberPoints,
  type Member,
  type MemberPointLog
} from '@/api/crm'
import dayjs from 'dayjs'

const route = useRoute()
const router = useRouter()

const memberId = computed(() => Number(route.query.memberId || 0))

const member = ref<Member | null>(null)
const pointLogs = ref<MemberPointLog[]>([])
const loading = ref(false)
const dialogVisible = ref(false)
const submitting = ref(false)

const formRef = ref()
const formData = ref({
  points: 0,
  type: 'earn' as 'earn' | 'spend' | 'adjust',
  source: 'manual',
  description: ''
})

const rules = {
  points: [
    { required: true, message: '请输入积分数量', trigger: 'blur' }
  ],
  type: [
    { required: true, message: '请选择操作类型', trigger: 'change' }
  ],
  source: [
    { required: true, message: '请选择积分来源', trigger: 'change' }
  ],
  description: [
    { required: true, message: '请输入积分说明', trigger: 'blur' },
    { min: 5, max: 200, message: '长度在 5 到 200 个字符', trigger: 'blur' }
  ]
}

const stats = computed(() => {
  if (!member.value) return null
  
  const totalEarned = pointLogs.value
    .filter(log => log.type === 'earn' || log.type === 'adjust')
    .reduce((sum, log) => sum + log.points, 0)
  
  const totalSpent = pointLogs.value
    .filter(log => log.type === 'spend' || log.type === 'expire')
    .reduce((sum, log) => sum + log.points, 0)
  
  return {
    totalPoints: member.value.totalPoints || 0,
    availablePoints: member.value.points || 0,
    consumedPoints: totalSpent,
    earnedPoints: totalEarned
  }
})

const typeMap: Record<string, { text: string; color: string }> = {
  earn: { text: '获得积分', color: '#67c23a' },
  spend: { text: '消耗积分', color: '#f56c6c' },
  adjust: { text: '调整积分', color: '#409eff' },
  expire: { text: '积分过期', color: '#909399' }
}

const sourceOptions = [
  { value: 'manual', label: '手动调整' },
  { value: 'order', label: '订单奖励' },
  { value: 'activity', label: '活动赠送' },
  { value: 'compensation', label: '赔偿补偿' },
  { value: 'other', label: '其他' }
]

const fetchMemberDetail = async () => {
  if (!memberId.value) return
  
  loading.value = true
  try {
    const res = await getMemberDetail(memberId.value)
    member.value = res
  } catch (error) {
    console.error('获取会员信息失败:', error)
    ElMessage.error('获取会员信息失败，请稍后重试')
  } finally {
    loading.value = false
  }
}

const fetchPointLogs = async () => {
  if (!memberId.value) return
  
  try {
    const res = await getMemberPoints(memberId.value)
    pointLogs.value = res || []
  } catch (error) {
    console.error('获取积分流水失败:', error)
    ElMessage.error('获取积分流水失败，请稍后重试')
    pointLogs.value = []
  }
}

const handleAddPoints = () => {
  formData.value = {
    points: 0,
    type: 'earn',
    source: 'manual',
    description: ''
  }
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (!formRef.value || !memberId.value) return
  
  try {
    await formRef.value.validate()
    submitting.value = true
    
    await adjustMemberPoints(memberId.value, formData.value)
    ElMessage.success('积分调整成功')
    dialogVisible.value = false
    fetchMemberDetail()
    fetchPointLogs()
  } catch (error: any) {
    if (error !== false) {
      console.error('积分调整失败:', error)
      ElMessage.error('积分调整失败，请稍后重试')
    }
  } finally {
    submitting.value = false
  }
}

const formatDate = (date: string) => {
  return dayjs(date).format('YYYY-MM-DD HH:mm:ss')
}

const handleBack = () => {
  if (memberId.value) {
    router.push(`/merchant/crm/members/detail/${memberId.value}`)
  } else {
    router.push('/merchant/crm/members')
  }
}

onMounted(() => {
  if (memberId.value) {
    fetchMemberDetail()
    fetchPointLogs()
  } else {
    ElMessage.warning('未指定会员，请从会员列表进入')
    setTimeout(() => {
      router.push('/merchant/crm/members')
    }, 1500)
  }
})
</script>

<template>
  <div class="crm-points">
    <div class="page-header">
      <el-button :icon="ArrowLeft" @click="handleBack">返回</el-button>
      <span class="page-title">积分管理</span>
    </div>

    <el-skeleton :loading="loading" animated :rows="6">
      <template #template>
        <el-row :gutter="20" class="stats-row">
          <el-col :span="6">
            <el-card shadow="hover">
              <el-skeleton-item variant="text" style="height: 80px;" />
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card shadow="hover">
              <el-skeleton-item variant="text" style="height: 80px;" />
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card shadow="hover">
              <el-skeleton-item variant="text" style="height: 80px;" />
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card shadow="hover">
              <el-skeleton-item variant="text" style="height: 80px;" />
            </el-card>
          </el-col>
        </el-row>
      </template>

      <template v-if="member && stats">
        <el-row :gutter="20" class="stats-row">
          <el-col :span="6">
            <el-card shadow="hover" class="stat-card">
              <el-statistic title="总积分" :value="stats.totalPoints">
                <template #prefix>
                  <el-icon class="stat-icon"><Wallet /></el-icon>
                </template>
              </el-statistic>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card shadow="hover" class="stat-card">
              <el-statistic title="可用积分" :value="stats.availablePoints">
                <template #prefix>
                  <el-icon class="stat-icon available-icon"><Plus /></el-icon>
                </template>
              </el-statistic>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card shadow="hover" class="stat-card">
              <el-statistic title="已获得积分" :value="stats.earnedPoints">
                <template #prefix>
                  <el-icon class="stat-icon earned-icon"><TrendCharts /></el-icon>
                </template>
              </el-statistic>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card shadow="hover" class="stat-card">
              <el-statistic title="已消耗积分" :value="stats.consumedPoints">
                <template #prefix>
                  <el-icon class="stat-icon consumed-icon"><Minus /></el-icon>
                </template>
              </el-statistic>
            </el-card>
          </el-col>
        </el-row>

        <el-card shadow="hover" class="table-card">
          <template #header>
            <div class="card-header">
              <div class="header-left">
                <span class="card-title">积分流水</span>
                <span class="member-info">会员：{{ member.username }}</span>
              </div>
              <div class="header-actions">
                <el-button type="primary" :icon="Plus" @click="handleAddPoints">调整积分</el-button>
                <el-button :icon="Refresh" @click="fetchPointLogs">刷新</el-button>
              </div>
            </div>
          </template>

          <el-table :data="pointLogs" style="width: 100%" :max-height="600">
            <el-table-column prop="id" label="流水 ID" width="90" />
            <el-table-column prop="type" label="类型" width="120">
              <template #default="{ row }">
                <el-tag :color="typeMap[row.type]?.color" size="small">
                  {{ typeMap[row.type]?.text }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="points" label="积分" width="120" align="right">
              <template #default="{ row }">
                <span :style="{ 
                  color: row.type === 'earn' || row.type === 'adjust' ? '#67c23a' : '#f56c6c', 
                  fontWeight: 'bold',
                  fontSize: '14px'
                }">
                  {{ row.type === 'earn' || row.type === 'adjust' ? '+' : '-' }}{{ row.points }}
                </span>
              </template>
            </el-table-column>
            <el-table-column prop="balance" label="调整后余额" width="120" align="right">
              <template #default="{ row }">
                <span style="color: #409eff; font-weight: 500;">{{ row.balance }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="source" label="来源" width="150">
              <template #default="{ row }">
                {{ sourceOptions.find(opt => opt.value === row.source)?.label || row.source }}
              </template>
            </el-table-column>
            <el-table-column prop="description" label="描述" min-width="200" show-overflow-tooltip />
            <el-table-column prop="operatorName" label="操作人" width="120" />
            <el-table-column prop="createTime" label="时间" width="160">
              <template #default="{ row }">
                <el-icon><Calendar /></el-icon>
                {{ formatDate(row.createTime) }}
              </template>
            </el-table-column>
            <template #empty>
              <el-empty description="暂无积分流水" height="200" />
            </template>
          </el-table>
        </el-card>
      </template>
    </el-skeleton>

    <el-dialog 
      v-model="dialogVisible" 
      title="调整积分" 
      width="600px" 
      destroy-on-close
    >
      <el-form ref="formRef" :model="formData" :rules="rules" label-width="100px">
        <el-form-item label="操作类型" prop="type">
          <el-radio-group v-model="formData.type">
            <el-radio value="earn">
              <el-icon color="#67c23a"><Plus /></el-icon>
              增加积分
            </el-radio>
            <el-radio value="spend">
              <el-icon color="#f56c6c"><Minus /></el-icon>
              减少积分
            </el-radio>
            <el-radio value="adjust">
              <el-icon color="#409eff"><TrendCharts /></el-icon>
              手动调整
            </el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="积分数量" prop="points">
          <el-input-number
            v-model="formData.points"
            :min="1"
            :max="100000"
            :step="10"
            controls-position="right"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="积分来源" prop="source">
          <el-select v-model="formData.source" placeholder="请选择积分来源" style="width: 100%">
            <el-option
              v-for="option in sourceOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="说明" prop="description">
          <el-input
            v-model="formData.description"
            type="textarea"
            :rows="4"
            placeholder="请输入积分调整说明"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitting">
          确认调整
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.crm-points {
  padding: 0;
}

.page-header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
}

.page-title {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.stats-row {
  margin-bottom: 20px;
}

.stat-card {
  border-radius: 12px;
  transition: transform 0.3s, box-shadow 0.3s;
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.15);
}

.stat-icon {
  font-size: 24px;
  margin-right: 8px;
}

.available-icon {
  color: #67c23a;
}

.earned-icon {
  color: #409eff;
}

.consumed-icon {
  color: #f56c6c;
}

.table-card {
  border-radius: 12px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.member-info {
  font-size: 14px;
  color: #909399;
}

.header-actions {
  display: flex;
  gap: 8px;
}
</style>
