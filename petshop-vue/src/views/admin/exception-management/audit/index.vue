<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { getExceptionAuditLogs, type ExceptionAuditLog } from '@/api/admin/exception-management'

const loading = ref(false)
const auditLogs = ref<ExceptionAuditLog[]>([])
const total = ref(0)

const searchForm = reactive({
  page: 1,
  pageSize: 20,
  exceptionId: undefined as number | undefined,
  ruleId: undefined as number | undefined,
  operatorId: undefined as number | undefined,
  action: undefined as string | undefined,
  targetType: undefined as string | undefined,
  startDate: undefined as string | undefined,
  endDate: undefined as string | undefined
})

const actionOptions = [
  { value: 'view', label: '查看' },
  { value: 'assign', label: '分配' },
  { value: 'process', label: '处理' },
  { value: 'resolve', label: '解决' },
  { value: 'ignore', label: '忽略' },
  { value: 'escalate', label: '升级' },
  { value: 'comment', label: '评论' },
  { value: 'rule_create', label: '创建规则' },
  { value: 'rule_update', label: '更新规则' },
  { value: 'rule_delete', label: '删除规则' },
  { value: 'rule_enable', label: '启用规则' },
  { value: 'rule_disable', label: '禁用规则' }
]

const targetTypeOptions = [
  { value: 'exception', label: '异常' },
  { value: 'rule', label: '规则' },
  { value: 'statistics', label: '统计' }
]

// 获取审计日志
const fetchAuditLogs = async () => {
  loading.value = true
  try {
    auditLogs.value = await getExceptionAuditLogs(searchForm)
    total.value = auditLogs.value.length
  } catch (error) {
    ElMessage.error('获取审计日志失败')
    console.error('Error fetching audit logs:', error)
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  searchForm.page = 1
  fetchAuditLogs()
}

// 重置
const handleReset = () => {
  Object.assign(searchForm, {
    page: 1,
    pageSize: 20,
    exceptionId: undefined,
    ruleId: undefined,
    operatorId: undefined,
    action: undefined,
    targetType: undefined,
    startDate: undefined,
    endDate: undefined
  })
  fetchAuditLogs()
}

// 格式化日期
const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleString('zh-CN')
}

// 获取操作标签类型
const getActionTagType = (action: string) => {
  const actionMap: Record<string, string> = {
    view: 'info',
    assign: 'primary',
    process: 'success',
    resolve: 'success',
    ignore: 'info',
    escalate: 'danger',
    comment: 'warning',
    rule_create: 'success',
    rule_update: 'primary',
    rule_delete: 'danger',
    rule_enable: 'success',
    rule_disable: 'info'
  }
  return actionMap[action] || 'info'
}

onMounted(() => {
  fetchAuditLogs()
})
</script>

<template>
  <div class="exception-audit-page">
    <el-card shadow="hover" class="search-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">审计日志搜索</span>
        </div>
      </template>

      <el-form :inline="true">
        <el-form-item label="异常 ID" prop="exceptionId">
          <el-input-number v-model="searchForm.exceptionId" placeholder="异常 ID" :min="1" style="width: 150px" />
        </el-form-item>

        <el-form-item label="规则 ID" prop="ruleId">
          <el-input-number v-model="searchForm.ruleId" placeholder="规则 ID" :min="1" style="width: 150px" />
        </el-form-item>

        <el-form-item label="操作人 ID" prop="operatorId">
          <el-input-number v-model="searchForm.operatorId" placeholder="操作人 ID" :min="1" style="width: 150px" />
        </el-form-item>

        <el-form-item label="操作类型" prop="action">
          <el-select v-model="searchForm.action" placeholder="全部" clearable style="width: 150px">
            <el-option
              v-for="opt in actionOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="目标类型" prop="targetType">
          <el-select v-model="searchForm.targetType" placeholder="全部" clearable style="width: 120px">
            <el-option
              v-for="opt in targetTypeOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="开始日期" prop="startDate">
          <el-date-picker
            v-model="searchForm.startDate"
            type="date"
            placeholder="开始日期"
            value-format="YYYY-MM-DD"
            style="width: 160px"
          />
        </el-form-item>

        <el-form-item label="结束日期" prop="endDate">
          <el-date-picker
            v-model="searchForm.endDate"
            type="date"
            placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 160px"
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <i class="fa fa-search"></i>
            搜索
          </el-button>
          <el-button @click="handleReset">
            <i class="fa fa-redo"></i>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="hover" class="log-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">审计日志列表</span>
        </div>
      </template>

      <el-table v-loading="loading" :data="auditLogs" style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="exceptionId" label="异常 ID" width="100" />
        <el-table-column prop="ruleId" label="规则 ID" width="100" />
        <el-table-column prop="operatorName" label="操作人" width="120" />
        <el-table-column label="操作类型" width="120">
          <template #default="{ row }">
            <el-tag :type="getActionTagType(row.action)" size="small">
              {{ actionOptions.find((opt) => opt.value === row.action)?.label }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="目标类型" width="100">
          <template #default="{ row }">
            <el-tag size="small">
              {{ targetTypeOptions.find((opt) => opt.value === row.targetType)?.label }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="targetId" label="目标 ID" width="100" />
        <el-table-column prop="comment" label="备注" min-width="200" show-overflow-tooltip />
        <el-table-column prop="ipAddress" label="IP 地址" width="140" />
        <el-table-column label="操作时间" width="160">
          <template #default="{ row }">
            {{ formatDate(row.createdAt) }}
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-container">
        <el-pagination
          v-model:current-page="searchForm.page"
          v-model:page-size="searchForm.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="fetchAuditLogs"
          @current-change="fetchAuditLogs"
        />
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.exception-audit-page {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.search-card,
.log-card {
  border-radius: 8px;
  overflow: hidden;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 18px;
  font-weight: bold;
  color: #333333;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 24px;
}
</style>
