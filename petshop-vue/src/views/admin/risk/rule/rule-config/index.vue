<template>
  <div class="rule-config-container">
    <!-- 顶部操作栏 -->
    <el-card class="toolbar-card">
      <el-form :inline="true" :model="queryForm" class="toolbar-form">
        <el-form-item label="规则名称">
          <el-input
            v-model="queryForm.keyword"
            placeholder="请输入规则名称或编码"
            clearable
            style="width: 200px"
            @clear="handleSearch"
          />
        </el-form-item>
        <el-form-item label="规则类型">
          <el-select v-model="queryForm.ruleType" placeholder="全部" clearable style="width: 150px" @change="handleSearch">
            <el-option label="交易规则" value="transaction" />
            <el-option label="内容规则" value="content" />
            <el-option label="资质规则" value="qualification" />
            <el-option label="数据规则" value="data" />
            <el-option label="安全规则" value="security" />
            <el-option label="用户规则" value="user" />
            <el-option label="商家规则" value="merchant" />
            <el-option label="其他规则" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="queryForm.enabled" placeholder="全部" clearable style="width: 120px" @change="handleSearch">
            <el-option label="启用" :value="true" />
            <el-option label="禁用" :value="false" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>

      <div class="toolbar-buttons">
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon>
          新增规则
        </el-button>
        <el-button @click="handleBatchDelete" :disabled="selectedRows.length === 0">
          <el-icon><Delete /></el-icon>
          批量删除
        </el-button>
        <el-button @click="handleExport">
          <el-icon><Download /></el-icon>
          导出规则
        </el-button>
        <el-button @click="handleImport">
          <el-icon><Upload /></el-icon>
          导入规则
        </el-button>
      </div>
    </el-card>

    <!-- 规则列表 -->
    <el-card class="table-card">
      <el-table
        v-loading="loading"
        :data="tableData"
        border
        stripe
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="ruleName" label="规则名称" min-width="150" show-overflow-tooltip />
        <el-table-column prop="ruleCode" label="规则编码" width="150" />
        <el-table-column prop="ruleType" label="规则类型" width="120">
          <template #default="{ row }">
            <el-tag :type="getRuleTypeTag(row.ruleType)">
              {{ getRuleTypeText(row.ruleType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="riskLevel" label="风险级别" width="100">
          <template #default="{ row }">
            <el-tag :type="getRiskLevelTag(row.riskLevel)" effect="dark">
              {{ getRiskLevelText(row.riskLevel) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="priority" label="优先级" width="80">
          <template #default="{ row }">
            <el-tag v-if="row.priority >= 8" type="danger" size="small">高</el-tag>
            <el-tag v-else-if="row.priority >= 5" type="warning" size="small">中</el-tag>
            <el-tag v-else type="success" size="small">低</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="enabled" label="状态" width="80">
          <template #default="{ row }">
            <el-switch
              v-model="row.enabled"
              :active-value="true"
              :inactive-value="false"
              @change="handleToggleStatus(row)"
            />
          </template>
        </el-table-column>
        <el-table-column prop="hitCount" label="命中次数" width="90" align="center" />
        <el-table-column prop="updateTime" label="更新时间" width="160" />
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleEdit(row)">编辑</el-button>
            <el-button type="success" link @click="handleTest(row)">测试</el-button>
            <el-button type="warning" link @click="handleViewVersions(row)">版本</el-button>
            <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.pageSize"
        :total="pagination.total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="fetchData"
        @current-change="fetchData"
        style="margin-top: 20px; justify-content: flex-end"
      />
    </el-card>

    <!-- 规则配置弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="800px"
      :close-on-click-modal="false"
      @closed="handleDialogClosed"
    >
      <el-form
        ref="ruleFormRef"
        :model="ruleForm"
        :rules="rules"
        label-width="120px"
      >
        <el-form-item label="规则名称" prop="ruleName">
          <el-input v-model="ruleForm.ruleName" placeholder="请输入规则名称" maxlength="100" show-word-limit />
        </el-form-item>
        <el-form-item label="规则编码" prop="ruleCode">
          <el-input v-model="ruleForm.ruleCode" placeholder="请输入规则编码（英文大写）" :disabled="!!ruleForm.id" />
        </el-form-item>
        <el-form-item label="规则类型" prop="ruleType">
          <el-select v-model="ruleForm.ruleType" placeholder="请选择规则类型" style="width: 100%">
            <el-option label="交易规则" value="transaction" />
            <el-option label="内容规则" value="content" />
            <el-option label="资质规则" value="qualification" />
            <el-option label="数据规则" value="data" />
            <el-option label="安全规则" value="security" />
            <el-option label="用户规则" value="user" />
            <el-option label="商家规则" value="merchant" />
            <el-option label="其他规则" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="规则描述" prop="ruleDescription">
          <el-input
            v-model="ruleForm.ruleDescription"
            type="textarea"
            :rows="3"
            placeholder="请输入规则描述"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>
        <el-form-item label="风险级别" prop="riskLevel">
          <el-select v-model="ruleForm.riskLevel" placeholder="请选择风险级别" style="width: 100%">
            <el-option label="低" value="low" />
            <el-option label="中" value="medium" />
            <el-option label="高" value="high" />
            <el-option label="严重" value="critical" />
          </el-select>
        </el-form-item>
        <el-form-item label="优先级" prop="priority">
          <el-input-number v-model="ruleForm.priority" :min="1" :max="10" :step="1" style="width: 100%" />
        </el-form-item>
        <el-form-item label="触发条件" prop="ruleCondition">
          <el-input
            v-model="ruleForm.ruleCondition"
            type="textarea"
            :rows="4"
            placeholder="请输入触发条件（支持表达式）"
          />
        </el-form-item>
        <el-form-item label="执行动作" prop="ruleAction">
          <el-select v-model="ruleForm.ruleAction" placeholder="请选择执行动作" style="width: 100%">
            <el-option label="通知" value="notify" />
            <el-option label="拦截" value="block" />
            <el-option label="审核" value="review" />
            <el-option label="限制" value="limit" />
            <el-option label="封禁" value="ban" />
            <el-option label="自定义" value="custom" />
          </el-select>
        </el-form-item>
        <el-form-item label="动作配置" prop="actionConfig">
          <el-input
            v-model="ruleForm.actionConfig"
            type="textarea"
            :rows="3"
            placeholder="JSON 格式的动作配置"
          />
        </el-form-item>
        <el-form-item label="生效日期" prop="effectiveDate">
          <el-date-picker
            v-model="ruleForm.effectiveDate"
            type="date"
            placeholder="选择生效日期"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="失效日期" prop="expiryDate">
          <el-date-picker
            v-model="ruleForm.expiryDate"
            type="date"
            placeholder="选择失效日期"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="测试模式">
          <el-switch v-model="ruleForm.testMode" />
          <span class="form-tip">测试模式下规则不会实际生效</span>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <!-- 规则测试弹窗 -->
    <el-dialog v-model="testDialogVisible" title="规则测试" width="800px">
      <el-form label-width="120px">
        <el-form-item label="测试规则">
          <el-input :model-value="currentRule?.ruleName" disabled />
        </el-form-item>
        <el-form-item label="测试数据" required>
          <el-input
            v-model="testData"
            type="textarea"
            :rows="8"
            placeholder="请输入 JSON 格式的测试数据"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="testDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="testLoading" @click="handleRunTest">运行测试</el-button>
      </template>
    </el-dialog>

    <!-- 测试结果弹窗 -->
    <el-dialog v-model="testResultDialogVisible" title="测试结果" width="800px">
      <el-descriptions v-if="testResult" :column="2" border>
        <el-descriptions-item label="规则名称">{{ testResult.ruleName }}</el-descriptions-item>
        <el-descriptions-item label="执行时间">{{ testResult.executionTime }}ms</el-descriptions-item>
        <el-descriptions-item label="预期结果">
          <el-tag :type="testResult.expectedResult ? 'success' : 'danger'">
            {{ testResult.expectedResult ? '触发' : '不触发' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="实际结果">
          <el-tag :type="testResult.actualResult ? 'success' : 'danger'">
            {{ testResult.actualResult ? '触发' : '不触发' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="执行动作">
          <el-tag>{{ testResult.action }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="结果消息" :span="2">
          {{ testResult.message || '无' }}
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>

    <!-- 版本历史弹窗 -->
    <el-dialog v-model="versionDialogVisible" title="版本历史" width="900px">
      <el-table :data="versionList" border>
        <el-table-column prop="version" label="版本号" width="100" />
        <el-table-column prop="updateTime" label="更新时间" width="160" />
        <el-table-column prop="updateUser" label="更新人" width="120" />
        <el-table-column prop="changeDesc" label="变更说明" min-width="200" />
        <el-table-column label="操作" width="150">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleViewVersionDetail(row)">查看</el-button>
            <el-button type="warning" link @click="handleRollback(row)">回滚</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>

    <!-- 导入文件输入 -->
    <input
      ref="fileInputRef"
      type="file"
      accept=".json,.xlsx"
      style="display: none"
      @change="handleFileChange"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Delete, Download, Upload } from '@element-plus/icons-vue'
import {
  getRiskRuleList,
  createRiskRule,
  updateRiskRule,
  deleteRiskRule,
  batchDeleteRiskRules,
  toggleRiskRule,
  testRiskRule,
  exportRiskRules,
  importRiskRules,
  type RiskRule,
  type RuleTestResult
} from '@/api/risk/rule-management'
import type { FormInstance, FormRules } from 'element-plus'

// 查询表单
const queryForm = reactive({
  keyword: '',
  ruleType: '',
  enabled: undefined as boolean | undefined
})

// 分页参数
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

// 表格数据
const tableData = ref<RiskRule[]>([])
const loading = ref(false)
const selectedRows = ref<RiskRule[]>([])

// 弹窗控制
const dialogVisible = ref(false)
const dialogTitle = ref('新增规则')
const ruleFormRef = ref<FormInstance>()
const submitLoading = ref(false)

// 规则表单
const ruleForm = reactive<Partial<RiskRule>>({
  ruleName: '',
  ruleCode: '',
  ruleType: 'transaction',
  ruleDescription: '',
  ruleCondition: '',
  ruleAction: 'notify',
  actionConfig: '',
  riskLevel: 'medium',
  priority: 5,
  enabled: true,
  testMode: false
})

// 表单验证规则
const rules: FormRules = {
  ruleName: [{ required: true, message: '请输入规则名称', trigger: 'blur' }],
  ruleCode: [{ required: true, message: '请输入规则编码', trigger: 'blur' }],
  ruleType: [{ required: true, message: '请选择规则类型', trigger: 'change' }],
  ruleCondition: [{ required: true, message: '请输入触发条件', trigger: 'blur' }],
  ruleAction: [{ required: true, message: '请选择执行动作', trigger: 'change' }],
  riskLevel: [{ required: true, message: '请选择风险级别', trigger: 'change' }],
  priority: [{ required: true, message: '请输入优先级', trigger: 'blur' }]
}

// 测试相关
const testDialogVisible = ref(false)
const testResultDialogVisible = ref(false)
const currentRule = ref<RiskRule | null>(null)
const testData = ref('')
const testLoading = ref(false)
const testResult = ref<RuleTestResult | null>(null)

// 版本历史相关
const versionDialogVisible = ref(false)
const versionList = ref<any[]>([])

// 文件输入
const fileInputRef = ref<HTMLInputElement>()

// 获取规则类型标签
const getRuleTypeTag = (type: string) => {
  const tagMap: Record<string, any> = {
    transaction: 'primary',
    content: 'success',
    qualification: 'warning',
    data: 'info',
    security: 'danger',
    user: '',
    merchant: '',
    other: 'info'
  }
  return tagMap[type] || ''
}

// 获取规则类型文本
const getRuleTypeText = (type: string) => {
  const textMap: Record<string, string> = {
    transaction: '交易规则',
    content: '内容规则',
    qualification: '资质规则',
    data: '数据规则',
    security: '安全规则',
    user: '用户规则',
    merchant: '商家规则',
    other: '其他规则'
  }
  return textMap[type] || type
}

// 获取风险级别标签
const getRiskLevelTag = (level: string) => {
  const tagMap: Record<string, any> = {
    low: 'success',
    medium: 'warning',
    high: 'danger',
    critical: 'danger'
  }
  return tagMap[level] || ''
}

// 获取风险级别文本
const getRiskLevelText = (level: string) => {
  const textMap: Record<string, string> = {
    low: '低',
    medium: '中',
    high: '高',
    critical: '严重'
  }
  return textMap[level] || level
}

// 获取数据
const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      keyword: queryForm.keyword,
      ruleType: queryForm.ruleType,
      enabled: queryForm.enabled
    }
    const res = await getRiskRuleList(params as any)
    tableData.value = res as any
    pagination.total = tableData.value.length
  } catch (error) {
    ElMessage.error('获取规则列表失败')
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

// 重置
const handleReset = () => {
  queryForm.keyword = ''
  queryForm.ruleType = ''
  queryForm.enabled = undefined
  handleSearch()
}

// 新增
const handleAdd = () => {
  dialogTitle.value = '新增规则'
  Object.assign(ruleForm, {
    id: undefined,
    ruleName: '',
    ruleCode: '',
    ruleType: 'transaction',
    ruleDescription: '',
    ruleCondition: '',
    ruleAction: 'notify',
    actionConfig: '',
    riskLevel: 'medium',
    priority: 5,
    enabled: true,
    testMode: false
  })
  dialogVisible.value = true
}

// 编辑
const handleEdit = (row: RiskRule) => {
  dialogTitle.value = '编辑规则'
  Object.assign(ruleForm, row)
  dialogVisible.value = true
}

// 提交
const handleSubmit = async () => {
  if (!ruleFormRef.value) return
  
  await ruleFormRef.value.validate(async (valid) => {
    if (!valid) return
    
    submitLoading.value = true
    try {
      if (ruleForm.id) {
        await updateRiskRule(ruleForm.id, ruleForm)
        ElMessage.success('更新成功')
      } else {
        await createRiskRule(ruleForm)
        ElMessage.success('创建成功')
      }
      dialogVisible.value = false
      fetchData()
    } catch (error) {
      ElMessage.error('操作失败')
    } finally {
      submitLoading.value = false
    }
  })
}

// 弹窗关闭
const handleDialogClosed = () => {
  ruleFormRef.value?.resetFields()
}

// 删除
const handleDelete = (row: RiskRule) => {
  ElMessageBox.confirm('确定要删除该规则吗？', '提示', {
    type: 'warning'
  }).then(async () => {
    try {
      await deleteRiskRule(row.id)
      ElMessage.success('删除成功')
      fetchData()
    } catch (error) {
      ElMessage.error('删除失败')
    }
  })
}

// 批量删除
const handleBatchDelete = () => {
  ElMessageBox.confirm(`确定要删除选中的 ${selectedRows.value.length} 条规则吗？`, '提示', {
    type: 'warning'
  }).then(async () => {
    try {
      await batchDeleteRiskRules(selectedRows.value.map(item => item.id))
      ElMessage.success('删除成功')
      fetchData()
    } catch (error) {
      ElMessage.error('删除失败')
    }
  })
}

// 选择变化
const handleSelectionChange = (selection: RiskRule[]) => {
  selectedRows.value = selection
}

// 切换状态
const handleToggleStatus = async (row: RiskRule) => {
  try {
    await toggleRiskRule(row.id, row.enabled)
    ElMessage.success('状态更新成功')
  } catch (error) {
    ElMessage.error('状态更新失败')
    row.enabled = !row.enabled
  }
}

// 测试规则
const handleTest = (row: RiskRule) => {
  currentRule.value = row
  testData.value = JSON.stringify({}, null, 2)
  testDialogVisible.value = true
}

// 运行测试
const handleRunTest = async () => {
  if (!currentRule.value) return
  
  testLoading.value = true
  try {
    const data = JSON.parse(testData.value)
    const res = await testRiskRule(currentRule.value.id, data)
    testResult.value = res as any
    testResultDialogVisible.value = true
  } catch (error: any) {
    ElMessage.error('测试失败：' + (error.message || '未知错误'))
  } finally {
    testLoading.value = false
  }
}

// 查看版本
const handleViewVersions = (row: RiskRule) => {
  // TODO: 调用 API 获取版本列表
  versionList.value = [
    { version: 'v1.0', updateTime: '2024-01-01 10:00:00', updateUser: '管理员', changeDesc: '初始版本' },
    { version: 'v1.1', updateTime: '2024-01-02 15:30:00', updateUser: '张三', changeDesc: '优化触发条件' }
  ]
  versionDialogVisible.value = true
}

// 查看版本详情
const handleViewVersionDetail = (row: any) => {
  ElMessage.info('查看版本详情：' + row.version)
}

// 回滚版本
const handleRollback = (row: any) => {
  ElMessageBox.confirm('确定要回滚到版本 ' + row.version + ' 吗？', '提示', {
    type: 'warning'
  }).then(() => {
    ElMessage.success('回滚成功')
    versionDialogVisible.value = false
    fetchData()
  })
}

// 导出
const handleExport = async () => {
  try {
    const blob = await exportRiskRules(selectedRows.value.length ? selectedRows.value.map(item => item.id) : undefined)
    const url = window.URL.createObjectURL(blob as any)
    const link = document.createElement('a')
    link.href = url
    link.download = `风控规则_${new Date().getTime()}.json`
    link.click()
    window.URL.revokeObjectURL(url)
    ElMessage.success('导出成功')
  } catch (error) {
    ElMessage.error('导出失败')
  }
}

// 导入
const handleImport = () => {
  fileInputRef.value?.click()
}

// 文件变化
const handleFileChange = async (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return
  
  try {
    await importRiskRules(file)
    ElMessage.success('导入成功')
    fetchData()
  } catch (error) {
    ElMessage.error('导入失败')
  } finally {
    target.value = ''
  }
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped lang="scss">
.rule-config-container {
  padding: 20px;

  .toolbar-card {
    margin-bottom: 20px;

    .toolbar-form {
      margin-bottom: 10px;
    }

    .toolbar-buttons {
      display: flex;
      gap: 10px;
    }
  }

  .table-card {
    .form-tip {
      margin-left: 10px;
      font-size: 12px;
      color: #909399;
    }
  }
}
</style>
