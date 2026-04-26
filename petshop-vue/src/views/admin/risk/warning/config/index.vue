<template>
  <div class="warning-config-container">
    <!-- 顶部操作栏 -->
    <el-card class="toolbar-card">
      <el-form :inline="true" :model="queryForm" class="toolbar-form">
        <el-form-item label="配置名称">
          <el-input
            v-model="queryForm.keyword"
            placeholder="请输入配置名称或编码"
            clearable
            style="width: 200px"
            @clear="handleSearch"
          />
        </el-form-item>
        <el-form-item label="预警类型">
          <el-select v-model="queryForm.warningType" placeholder="全部" clearable style="width: 150px" @change="handleSearch">
            <el-option label="交易预警" value="transaction" />
            <el-option label="内容预警" value="content" />
            <el-option label="资质预警" value="qualification" />
            <el-option label="数据预警" value="data" />
            <el-option label="安全预警" value="security" />
            <el-option label="用户预警" value="user" />
            <el-option label="商家预警" value="merchant" />
            <el-option label="系统预警" value="system" />
          </el-select>
        </el-form-item>
        <el-form-item label="预警级别">
          <el-select v-model="queryForm.warningLevel" placeholder="全部" clearable style="width: 120px" @change="handleSearch">
            <el-option label="低" value="low" />
            <el-option label="中" value="medium" />
            <el-option label="高" value="high" />
            <el-option label="严重" value="critical" />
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
          新增配置
        </el-button>
        <el-button @click="handleBatchDelete" :disabled="selectedRows.length === 0">
          <el-icon><Delete /></el-icon>
          批量删除
        </el-button>
        <el-button @click="handleExport">
          <el-icon><Download /></el-icon>
          导出配置
        </el-button>
      </div>
    </el-card>

    <!-- 预警配置列表 -->
    <el-card class="table-card">
      <el-table
        v-loading="loading"
        :data="tableData"
        border
        stripe
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="configName" label="配置名称" min-width="150" show-overflow-tooltip />
        <el-table-column prop="configCode" label="配置编码" width="150" />
        <el-table-column prop="warningType" label="预警类型" width="120">
          <template #default="{ row }">
            <el-tag :type="getWarningTypeTag(row.warningType)">
              {{ getWarningTypeText(row.warningType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="warningLevel" label="预警级别" width="100">
          <template #default="{ row }">
            <el-tag :type="getWarningLevelTag(row.warningLevel)" effect="dark">
              {{ getWarningLevelText(row.warningLevel) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="threshold" label="阈值" width="100" align="center">
          <template #default="{ row }">
            {{ row.thresholdOperator }}{{ row.threshold }}
          </template>
        </el-table-column>
        <el-table-column prop="notifyMethods" label="通知方式" width="200">
          <template #default="{ row }">
            <el-tag
              v-for="method in row.notifyMethods"
              :key="method"
              size="small"
              style="margin-right: 5px"
            >
              {{ getNotifyMethodText(method) }}
            </el-tag>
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
        <el-table-column prop="updateTime" label="更新时间" width="160" />
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleEdit(row)">编辑</el-button>
            <el-button type="success" link @click="handleTest(row)">测试</el-button>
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

    <!-- 预警配置弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="800px"
      :close-on-click-modal="false"
      @closed="handleDialogClosed"
    >
      <el-form
        ref="configFormRef"
        :model="configForm"
        :rules="rules"
        label-width="120px"
      >
        <el-form-item label="配置名称" prop="configName">
          <el-input v-model="configForm.configName" placeholder="请输入配置名称" maxlength="100" show-word-limit />
        </el-form-item>
        <el-form-item label="配置编码" prop="configCode">
          <el-input v-model="configForm.configCode" placeholder="请输入配置编码（英文大写）" :disabled="!!configForm.id" />
        </el-form-item>
        <el-form-item label="预警类型" prop="warningType">
          <el-select v-model="configForm.warningType" placeholder="请选择预警类型" style="width: 100%">
            <el-option label="交易预警" value="transaction" />
            <el-option label="内容预警" value="content" />
            <el-option label="资质预警" value="qualification" />
            <el-option label="数据预警" value="data" />
            <el-option label="安全预警" value="security" />
            <el-option label="用户预警" value="user" />
            <el-option label="商家预警" value="merchant" />
            <el-option label="系统预警" value="system" />
          </el-select>
        </el-form-item>
        <el-form-item label="预警名称" prop="warningName">
          <el-input v-model="configForm.warningName" placeholder="请输入预警名称" maxlength="100" show-word-limit />
        </el-form-item>
        <el-form-item label="预警描述" prop="warningDescription">
          <el-input
            v-model="configForm.warningDescription"
            type="textarea"
            :rows="3"
            placeholder="请输入预警描述"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>
        <el-form-item label="预警级别" prop="warningLevel">
          <el-select v-model="configForm.warningLevel" placeholder="请选择预警级别" style="width: 100%">
            <el-option label="低" value="low" />
            <el-option label="中" value="medium" />
            <el-option label="高" value="high" />
            <el-option label="严重" value="critical" />
          </el-select>
        </el-form-item>
        <el-form-item label="规则表达式" prop="ruleExpression">
          <el-input
            v-model="configForm.ruleExpression"
            type="textarea"
            :rows="4"
            placeholder="请输入规则表达式"
          />
        </el-form-item>
        <el-form-item label="阈值操作符" prop="thresholdOperator">
          <el-select v-model="configForm.thresholdOperator" placeholder="请选择操作符" style="width: 100%">
            <el-option label="大于" value=">" />
            <el-option label="大于等于" value=">=" />
            <el-option label="小于" value="<" />
            <el-option label="小于等于" value="<=" />
            <el-option label="等于" value="==" />
            <el-option label="不等于" value="!=" />
          </el-select>
        </el-form-item>
        <el-form-item label="阈值" prop="threshold">
          <el-input-number v-model="configForm.threshold" :precision="2" :step="1" style="width: 100%" />
        </el-form-item>
        <el-form-item label="通知方式" prop="notifyMethods">
          <el-checkbox-group v-model="configForm.notifyMethods">
            <el-checkbox label="站内信" value="站内信" />
            <el-checkbox label="email" value="email" />
            <el-checkbox label="sms" value="sms" />
            <el-checkbox label="钉钉" value="dingtalk" />
            <el-checkbox label="企业微信" value="wechat" />
            <el-checkbox label="飞书" value="feishu" />
          </el-checkbox-group>
        </el-form-item>
        <el-form-item label="通知接收人" prop="notifyReceivers">
          <el-select
            v-model="configForm.notifyReceivers"
            multiple
            filterable
            allow-create
            default-first-option
            placeholder="请输入通知接收人（邮箱/手机号）"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="通知模板" prop="notifyTemplate">
          <el-input
            v-model="configForm.notifyTemplate"
            type="textarea"
            :rows="4"
            placeholder="请输入通知模板内容，支持变量：${warningName}, ${threshold}, ${triggerValue}"
          />
        </el-form-item>
        <el-form-item label="免打扰时段">
          <el-time-picker
            v-model="silentPeriod"
            is-range
            range-separator="至"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            value-format="HH:mm"
            style="width: 100%"
          />
          <span class="form-tip">免打扰时段内不会发送预警通知</span>
        </el-form-item>
        <el-form-item label="重复间隔 (分钟)">
          <el-input-number v-model="configForm.repeatInterval" :min="0" :step="5" style="width: 100%" />
          <span class="form-tip">相同预警的最小发送间隔，0 表示不限制</span>
        </el-form-item>
        <el-form-item label="自动恢复">
          <el-switch v-model="configForm.autoResolve" />
          <span class="form-tip">满足条件时自动关闭预警</span>
        </el-form-item>
        <el-form-item label="恢复条件" prop="resolveCondition">
          <el-input
            v-model="configForm.resolveCondition"
            type="textarea"
            :rows="3"
            placeholder="请输入自动恢复的条件表达式"
            :disabled="!configForm.autoResolve"
          />
        </el-form-item>
        <el-form-item label="启用配置">
          <el-switch v-model="configForm.enabled" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <!-- 测试弹窗 -->
    <el-dialog v-model="testDialogVisible" title="测试预警配置" width="800px">
      <el-form label-width="120px">
        <el-form-item label="测试配置">
          <el-input :model-value="currentConfig?.configName" disabled />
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
    <el-dialog v-model="testResultDialogVisible" title="测试结果" width="600px">
      <el-result
        :icon="testTriggered ? 'success' : 'warning'"
        :title="testTriggered ? '预警触发' : '未触发预警'"
        :sub-title="testMessage"
      >
        <template #extra>
          <el-button type="primary" @click="testResultDialogVisible = false">确定</el-button>
        </template>
      </el-result>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Delete, Download } from '@element-plus/icons-vue'
import {
  getWarningConfigList,
  createWarningConfig,
  updateWarningConfig,
  deleteWarningConfig,
  batchDeleteWarningConfigs,
  toggleWarningConfig,
  testWarningConfig,
  exportWarningConfigs,
  type WarningConfig
} from '@/api/risk/warning-management'
import type { FormInstance, FormRules } from 'element-plus'

// 查询表单
const queryForm = reactive({
  keyword: '',
  warningType: '',
  warningLevel: '',
  enabled: undefined as boolean | undefined
})

// 分页参数
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

// 表格数据
const tableData = ref<WarningConfig[]>([])
const loading = ref(false)
const selectedRows = ref<WarningConfig[]>([])

// 弹窗控制
const dialogVisible = ref(false)
const dialogTitle = ref('新增配置')
const configFormRef = ref<FormInstance>()
const submitLoading = ref(false)

// 预警配置表单
const configForm = reactive<Partial<WarningConfig>>({
  configName: '',
  configCode: '',
  warningType: 'transaction',
  warningName: '',
  warningDescription: '',
  ruleExpression: '',
  threshold: 0,
  thresholdOperator: '>',
  warningLevel: 'medium',
  notifyMethods: [],
  notifyReceivers: [],
  notifyTemplate: '',
  enabled: true,
  silentPeriod: undefined,
  repeatInterval: 0,
  autoResolve: false,
  resolveCondition: ''
})

// 免打扰时段
const silentPeriod = ref<[string, string]>()

// 表单验证规则
const rules: FormRules = {
  configName: [{ required: true, message: '请输入配置名称', trigger: 'blur' }],
  configCode: [{ required: true, message: '请输入配置编码', trigger: 'blur' }],
  warningType: [{ required: true, message: '请选择预警类型', trigger: 'change' }],
  warningName: [{ required: true, message: '请输入预警名称', trigger: 'blur' }],
  warningLevel: [{ required: true, message: '请选择预警级别', trigger: 'change' }],
  ruleExpression: [{ required: true, message: '请输入规则表达式', trigger: 'blur' }],
  threshold: [{ required: true, message: '请输入阈值', trigger: 'blur' }],
  notifyMethods: [{ required: true, message: '请选择至少一种通知方式', trigger: 'change', type: 'array' }]
}

// 测试相关
const testDialogVisible = ref(false)
const testResultDialogVisible = ref(false)
const currentConfig = ref<WarningConfig | null>(null)
const testData = ref('')
const testLoading = ref(false)
const testTriggered = ref(false)
const testMessage = ref('')

// 获取预警类型标签
const getWarningTypeTag = (type: string) => {
  const tagMap: Record<string, any> = {
    transaction: 'primary',
    content: 'success',
    qualification: 'warning',
    data: 'info',
    security: 'danger',
    user: '',
    merchant: '',
    system: 'danger'
  }
  return tagMap[type] || ''
}

// 获取预警类型文本
const getWarningTypeText = (type: string) => {
  const textMap: Record<string, string> = {
    transaction: '交易预警',
    content: '内容预警',
    qualification: '资质预警',
    data: '数据预警',
    security: '安全预警',
    user: '用户预警',
    merchant: '商家预警',
    system: '系统预警'
  }
  return textMap[type] || type
}

// 获取预警级别标签
const getWarningLevelTag = (level: string) => {
  const tagMap: Record<string, any> = {
    low: 'success',
    medium: 'warning',
    high: 'danger',
    critical: 'danger'
  }
  return tagMap[level] || ''
}

// 获取预警级别文本
const getWarningLevelText = (level: string) => {
  const textMap: Record<string, string> = {
    low: '低',
    medium: '中',
    high: '高',
    critical: '严重'
  }
  return textMap[level] || level
}

// 获取通知方式文本
const getNotifyMethodText = (method: string) => {
  const textMap: Record<string, string> = {
    '站内信': '站内信',
    'email': '邮件',
    'sms': '短信',
    'dingtalk': '钉钉',
    'wechat': '企业微信',
    'feishu': '飞书'
  }
  return textMap[method] || method
}

// 获取数据
const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      keyword: queryForm.keyword,
      warningType: queryForm.warningType,
      warningLevel: queryForm.warningLevel,
      enabled: queryForm.enabled
    }
    const res = await getWarningConfigList(params as any)
    tableData.value = res as any
    pagination.total = tableData.value.length
  } catch (error) {
    ElMessage.error('获取配置列表失败')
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
  queryForm.warningType = ''
  queryForm.warningLevel = ''
  queryForm.enabled = undefined
  silentPeriod.value = undefined
  handleSearch()
}

// 新增
const handleAdd = () => {
  dialogTitle.value = '新增配置'
  Object.assign(configForm, {
    id: undefined,
    configName: '',
    configCode: '',
    warningType: 'transaction',
    warningName: '',
    warningDescription: '',
    ruleExpression: '',
    threshold: 0,
    thresholdOperator: '>',
    warningLevel: 'medium',
    notifyMethods: [],
    notifyReceivers: [],
    notifyTemplate: '',
    enabled: true,
    silentPeriod: undefined,
    repeatInterval: 0,
    autoResolve: false,
    resolveCondition: ''
  })
  silentPeriod.value = undefined
  dialogVisible.value = true
}

// 编辑
const handleEdit = (row: WarningConfig) => {
  dialogTitle.value = '编辑配置'
  Object.assign(configForm, row)
  
  // 解析免打扰时段
  if (row.silentPeriod) {
    const [start, end] = row.silentPeriod.split('-')
    silentPeriod.value = [start, end]
  }
  
  dialogVisible.value = true
}

// 提交
const handleSubmit = async () => {
  if (!configFormRef.value) return
  
  await configFormRef.value.validate(async (valid) => {
    if (!valid) return
    
    // 处理免打扰时段
    if (silentPeriod.value) {
      configForm.silentPeriod = `${silentPeriod.value[0]}-${silentPeriod.value[1]}`
    } else {
      configForm.silentPeriod = undefined
    }
    
    submitLoading.value = true
    try {
      if (configForm.id) {
        await updateWarningConfig(configForm.id, configForm)
        ElMessage.success('更新成功')
      } else {
        await createWarningConfig(configForm)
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
  configFormRef.value?.resetFields()
}

// 删除
const handleDelete = (row: WarningConfig) => {
  ElMessageBox.confirm('确定要删除该配置吗？', '提示', {
    type: 'warning'
  }).then(async () => {
    try {
      await deleteWarningConfig(row.id)
      ElMessage.success('删除成功')
      fetchData()
    } catch (error) {
      ElMessage.error('删除失败')
    }
  })
}

// 批量删除
const handleBatchDelete = () => {
  ElMessageBox.confirm(`确定要删除选中的 ${selectedRows.value.length} 条配置吗？`, '提示', {
    type: 'warning'
  }).then(async () => {
    try {
      await batchDeleteWarningConfigs(selectedRows.value.map(item => item.id))
      ElMessage.success('删除成功')
      fetchData()
    } catch (error) {
      ElMessage.error('删除失败')
    }
  })
}

// 选择变化
const handleSelectionChange = (selection: WarningConfig[]) => {
  selectedRows.value = selection
}

// 切换状态
const handleToggleStatus = async (row: WarningConfig) => {
  try {
    await toggleWarningConfig(row.id, row.enabled)
    ElMessage.success('状态更新成功')
  } catch (error) {
    ElMessage.error('状态更新失败')
    row.enabled = !row.enabled
  }
}

// 测试配置
const handleTest = (row: WarningConfig) => {
  currentConfig.value = row
  testData.value = JSON.stringify({}, null, 2)
  testDialogVisible.value = true
}

// 运行测试
const handleRunTest = async () => {
  if (!currentConfig.value) return
  
  testLoading.value = true
  try {
    const data = JSON.parse(testData.value)
    const res = await testWarningConfig(currentConfig.value.id, data)
    const result = res as any
    testTriggered.value = result.triggered
    testMessage.value = result.message || (result.triggered ? '预警已触发，通知已发送' : '未达到预警阈值')
    testResultDialogVisible.value = true
  } catch (error: any) {
    ElMessage.error('测试失败：' + (error.message || '未知错误'))
  } finally {
    testLoading.value = false
  }
}

// 导出
const handleExport = async () => {
  try {
    const blob = await exportWarningConfigs(selectedRows.value.length ? selectedRows.value.map(item => item.id) : undefined)
    const url = window.URL.createObjectURL(blob as any)
    const link = document.createElement('a')
    link.href = url
    link.download = `预警配置_${new Date().getTime()}.json`
    link.click()
    window.URL.revokeObjectURL(url)
    ElMessage.success('导出成功')
  } catch (error) {
    ElMessage.error('导出失败')
  }
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped lang="scss">
.warning-config-container {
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
