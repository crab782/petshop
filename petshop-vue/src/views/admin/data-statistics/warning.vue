<template>
  <div class="warning-statistics-container">
    <el-card class="header-card">
      <div class="header-content">
        <div>
          <h2 class="page-title">数据预警</h2>
          <p class="page-description">平台数据异常监控与预警</p>
        </div>
        <el-button @click="$router.back()">
          <el-icon><Back /></el-icon>
          返回
        </el-button>
      </div>
    </el-card>

    <el-row :gutter="20" class="stats-cards">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #F56C6C">
              <el-icon :size="28" color="#fff"><WarningFilled /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-label">总预警数</div>
              <div class="stat-value">{{ warningStats.total }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #E6A23C">
              <el-icon :size="28" color="#fff"><Bell /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-label">待处理</div>
              <div class="stat-value">{{ warningStats.pending }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #409EFF">
              <el-icon :size="28" color="#fff"><Tools /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-label">处理中</div>
              <div class="stat-value">{{ warningStats.processing }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #67C23A">
              <el-icon :size="28" color="#fff"><CircleCheck /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-label">已解决</div>
              <div class="stat-value">{{ warningStats.resolved }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card class="filter-card">
      <div class="filter-content">
        <el-form :inline="true">
          <el-form-item label="预警级别">
            <el-select v-model="filterLevel" placeholder="全部级别" clearable @change="loadWarnings">
              <el-option label="低" value="low" />
              <el-option label="中" value="medium" />
              <el-option label="高" value="high" />
              <el-option label="严重" value="critical" />
            </el-select>
          </el-form-item>
          <el-form-item label="预警类型">
            <el-select v-model="filterType" placeholder="全部类型" clearable @change="loadWarnings">
              <el-option label="营收预警" value="revenue" />
              <el-option label="订单预警" value="order" />
              <el-option label="用户预警" value="user" />
              <el-option label="商品预警" value="product" />
              <el-option label="系统预警" value="system" />
            </el-select>
          </el-form-item>
          <el-form-item label="处理状态">
            <el-select v-model="filterStatus" placeholder="全部状态" clearable @change="loadWarnings">
              <el-option label="待处理" value="pending" />
              <el-option label="处理中" value="processing" />
              <el-option label="已解决" value="resolved" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="loadWarnings">
              <el-icon><Search /></el-icon>
              查询
            </el-button>
            <el-button type="warning" @click="showRuleDialog = true">
              <el-icon><Setting /></el-icon>
              预警规则
            </el-button>
          </el-form-item>
        </el-form>
      </div>
    </el-card>

    <el-card class="table-card">
      <el-table :data="warningList" style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column label="预警级别" width="100">
          <template #default="{ row }">
            <el-tag :type="getLevelType(row.level)">
              {{ getLevelText(row.level) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="type" label="类型" width="120">
          <template #default="{ row }">
            {{ getTypeText(row.type) }}
          </template>
        </el-table-column>
        <el-table-column prop="title" label="标题" width="200" />
        <el-table-column prop="content" label="内容" min-width="300" show-overflow-tooltip />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="时间" width="160">
          <template #default="{ row }">
            {{ formatTime(row.createTime) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="row.status === 'pending'"
              type="primary"
              size="small"
              @click="handleProcess(row)"
            >
              处理
            </el-button>
            <el-button
              v-if="row.status === 'processing'"
              type="success"
              size="small"
              @click="handleResolve(row)"
            >
              解决
            </el-button>
            <el-button
              type="info"
              size="small"
              @click="handleViewDetail(row)"
            >
              详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <div class="pagination">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :total="pagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="loadWarnings"
          @current-change="loadWarnings"
        />
      </div>
    </el-card>

    <el-dialog
      v-model="processDialogVisible"
      title="处理预警"
      width="500px"
    >
      <el-form :model="processForm" label-width="80px">
        <el-form-item label="处理说明">
          <el-input
            v-model="processForm.note"
            type="textarea"
            :rows="4"
            placeholder="请输入处理说明"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="processDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitProcess">提交</el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="showRuleDialog"
      title="预警规则设置"
      width="800px"
    >
      <div class="rule-toolbar">
        <el-button type="primary" @click="handleAddRule">
          <el-icon><Plus /></el-icon>
          添加规则
        </el-button>
      </div>
      <el-table :data="warningRules" style="width: 100%">
        <el-table-column prop="name" label="规则名称" width="150" />
        <el-table-column prop="type" label="类型" width="100">
          <template #default="{ row }">
            {{ getTypeText(row.type) }}
          </template>
        </el-table-column>
        <el-table-column prop="metric" label="指标" width="120" />
        <el-table-column label="阈值" width="150">
          <template #default="{ row }">
            {{ row.operator }} {{ row.threshold }}
          </template>
        </el-table-column>
        <el-table-column prop="level" label="级别" width="80">
          <template #default="{ row }">
            <el-tag :type="getLevelType(row.level)" size="small">
              {{ getLevelText(row.level) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="enabled" label="状态" width="80">
          <template #default="{ row }">
            <el-switch
              v-model="row.enabled"
              @change="handleToggleRule(row)"
            />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="handleEditRule(row)">
              编辑
            </el-button>
            <el-button type="danger" size="small" @click="handleDeleteRule(row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getWarningList,
  getWarningStats,
  getWarningRules,
  processWarning,
  toggleWarningRule,
  deleteWarningRule,
  type WarningData,
  type WarningRule
} from '@/api/admin/dataStatistics'
import {
  Back,
  Search,
  Setting,
  Plus,
  WarningFilled,
  Bell,
  Tools,
  CircleCheck
} from '@element-plus/icons-vue'

const filterLevel = ref<string>('')
const filterType = ref<string>('')
const filterStatus = ref<string>('')

const pagination = ref({
  page: 1,
  pageSize: 20,
  total: 0
})

const warningList = ref<WarningData[]>([])
const warningStats = ref({
  total: 0,
  pending: 0,
  processing: 0,
  resolved: 0
})

const warningRules = ref<WarningRule[]>([])
const showRuleDialog = ref(false)

const processDialogVisible = ref(false)
const processForm = ref({
  id: 0,
  note: ''
})

const currentWarning = ref<WarningData | null>(null)

const getLevelType = (level: string) => {
  const typeMap: Record<string, any> = {
    low: 'info',
    medium: 'warning',
    high: 'danger',
    critical: 'danger'
  }
  return typeMap[level] || 'info'
}

const getLevelText = (level: string) => {
  const textMap: Record<string, string> = {
    low: '低',
    medium: '中',
    high: '高',
    critical: '严重'
  }
  return textMap[level] || level
}

const getTypeText = (type: string) => {
  const textMap: Record<string, string> = {
    revenue: '营收预警',
    order: '订单预警',
    user: '用户预警',
    product: '商品预警',
    system: '系统预警'
  }
  return textMap[type] || type
}

const getStatusType = (status: string) => {
  const typeMap: Record<string, any> = {
    pending: 'warning',
    processing: 'primary',
    resolved: 'success'
  }
  return typeMap[status] || 'info'
}

const getStatusText = (status: string) => {
  const textMap: Record<string, string> = {
    pending: '待处理',
    processing: '处理中',
    resolved: '已解决'
  }
  return textMap[status] || status
}

const formatTime = (time: string) => {
  return new Date(time).toLocaleString('zh-CN')
}

const loadWarnings = async () => {
  try {
    const result = await getWarningList({
      page: pagination.value.page,
      pageSize: pagination.value.pageSize,
      level: filterLevel.value || undefined,
      type: filterType.value || undefined,
      status: filterStatus.value || undefined
    })
    
    warningList.value = result.list
    pagination.value.total = result.total
  } catch (error) {
    ElMessage.error('加载预警列表失败')
  }
}

const loadWarningStats = async () => {
  try {
    warningStats.value = await getWarningStats()
  } catch (error) {
    ElMessage.error('加载预警统计失败')
  }
}

const loadWarningRules = async () => {
  try {
    warningRules.value = await getWarningRules()
  } catch (error) {
    ElMessage.error('加载预警规则失败')
  }
}

const handleProcess = (row: WarningData) => {
  currentWarning.value = row
  processForm.value = {
    id: row.id,
    note: ''
  }
  processDialogVisible.value = true
}

const submitProcess = async () => {
  try {
    await processWarning(processForm.value.id, processForm.value.note)
    ElMessage.success('处理成功')
    processDialogVisible.value = false
    loadWarnings()
    loadWarningStats()
  } catch (error) {
    ElMessage.error('处理失败')
  }
}

const handleResolve = async (row: WarningData) => {
  try {
    await ElMessageBox.confirm('确认已解决该预警？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await processWarning(row.id, '已解决')
    ElMessage.success('标记为已解决')
    loadWarnings()
    loadWarningStats()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('操作失败')
    }
  }
}

const handleViewDetail = (row: WarningData) => {
  ElMessageBox.alert(
    `<strong>${row.title}</strong><br/><br/>${row.content}<br/><br/>
     <strong>处理说明：</strong>${row.resolveNote || '暂无'}<br/><br/>
     <strong>解决时间：</strong>${row.resolveTime ? formatTime(row.resolveTime) : '未解决'}`,
    '预警详情',
    {
      dangerouslyUseHTMLString: true,
      confirmButtonText: '关闭'
    }
  )
}

const handleAddRule = () => {
  ElMessage.info('添加规则功能待实现')
}

const handleEditRule = (row: WarningRule) => {
  ElMessage.info('编辑规则功能待实现')
}

const handleDeleteRule = async (row: WarningRule) => {
  try {
    await ElMessageBox.confirm('确认删除该预警规则？', '警告', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await deleteWarningRule(row.id)
    ElMessage.success('删除成功')
    loadWarningRules()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

const handleToggleRule = async (row: WarningRule) => {
  try {
    await toggleWarningRule(row.id, row.enabled)
    ElMessage.success('更新成功')
  } catch (error) {
    ElMessage.error('更新失败')
    row.enabled = !row.enabled
  }
}

onMounted(() => {
  loadWarnings()
  loadWarningStats()
  loadWarningRules()
})
</script>

<style scoped lang="scss">
.warning-statistics-container {
  padding: 20px;
  
  .header-card {
    margin-bottom: 20px;
    
    .header-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
      
      .page-title {
        font-size: 24px;
        font-weight: bold;
        margin: 0 0 8px 0;
        color: #303133;
      }
      
      .page-description {
        font-size: 14px;
        color: #909399;
        margin: 0;
      }
    }
  }
  
  .stats-cards {
    margin-bottom: 20px;
    
    .stat-card {
      .stat-content {
        display: flex;
        align-items: center;
        gap: 16px;
        
        .stat-icon {
          width: 60px;
          height: 60px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        
        .stat-info {
          flex: 1;
          
          .stat-label {
            font-size: 14px;
            color: #909399;
            margin-bottom: 8px;
          }
          
          .stat-value {
            font-size: 28px;
            font-weight: bold;
            color: #303133;
          }
        }
      }
    }
  }
  
  .filter-card {
    margin-bottom: 20px;
    
    .filter-content {
      .el-form {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
      }
    }
  }
  
  .table-card {
    .pagination {
      margin-top: 20px;
      display: flex;
      justify-content: flex-end;
    }
  }
  
  .rule-toolbar {
    margin-bottom: 16px;
  }
}
</style>
