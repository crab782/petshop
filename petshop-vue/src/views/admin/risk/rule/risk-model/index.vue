<template>
  <div class="risk-model-container">
    <!-- 顶部操作栏 -->
    <el-card class="toolbar-card">
      <el-form :inline="true" :model="queryForm" class="toolbar-form">
        <el-form-item label="模型名称">
          <el-input
            v-model="queryForm.keyword"
            placeholder="请输入模型名称或编码"
            clearable
            style="width: 200px"
            @clear="handleSearch"
          />
        </el-form-item>
        <el-form-item label="模型类型">
          <el-select v-model="queryForm.modelType" placeholder="全部" clearable style="width: 150px" @change="handleSearch">
            <el-option label="评分模型" value="score" />
            <el-option label="机器学习" value="machine_learning" />
            <el-option label="规则引擎" value="rule_engine" />
            <el-option label="混合模型" value="hybrid" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="queryForm.modelStatus" placeholder="全部" clearable style="width: 120px" @change="handleSearch">
            <el-option label="草稿" value="draft" />
            <el-option label="测试中" value="testing" />
            <el-option label="已上线" value="active" />
            <el-option label="已下线" value="inactive" />
            <el-option label="已废弃" value="deprecated" />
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
          新增模型
        </el-button>
      </div>
    </el-card>

    <!-- 模型列表 -->
    <el-card class="table-card">
      <el-table v-loading="loading" :data="tableData" border stripe>
        <el-table-column prop="modelName" label="模型名称" min-width="150" show-overflow-tooltip />
        <el-table-column prop="modelCode" label="模型编码" width="150" />
        <el-table-column prop="modelType" label="模型类型" width="120">
          <template #default="{ row }">
            <el-tag :type="getModelTypeTag(row.modelType)">
              {{ getModelTypeText(row.modelType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="modelVersion" label="版本号" width="100" />
        <el-table-column prop="modelStatus" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getModelStatusTag(row.modelStatus)">
              {{ getModelStatusText(row.modelStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="accuracy" label="准确率" width="90" align="center">
          <template #default="{ row }">
            <el-progress
              v-if="row.accuracy"
              :percentage="row.accuracy * 100"
              :color="getAccuracyColor(row.accuracy)"
              :format="formatAccuracy"
            />
          </template>
        </el-table-column>
        <el-table-column prop="f1Score" label="F1 分数" width="90" align="center">
          <template #default="{ row }">
            {{ row.f1Score?.toFixed(4) || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="trainingDataCount" label="训练数据量" width="100" align="center" />
        <el-table-column prop="updateTime" label="更新时间" width="160" />
        <el-table-column label="操作" width="380" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleEdit(row)">编辑</el-button>
            <el-button type="success" link @click="handleTrain(row)">训练</el-button>
            <el-button type="warning" link @click="handleEvaluate(row)">评估</el-button>
            <el-button type="info" link @click="handleDeploy(row)">部署</el-button>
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

    <!-- 模型配置弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="800px"
      :close-on-click-modal="false"
      @closed="handleDialogClosed"
    >
      <el-form
        ref="modelFormRef"
        :model="modelForm"
        :rules="rules"
        label-width="120px"
      >
        <el-form-item label="模型名称" prop="modelName">
          <el-input v-model="modelForm.modelName" placeholder="请输入模型名称" maxlength="100" show-word-limit />
        </el-form-item>
        <el-form-item label="模型编码" prop="modelCode">
          <el-input v-model="modelForm.modelCode" placeholder="请输入模型编码（英文大写）" :disabled="!!modelForm.id" />
        </el-form-item>
        <el-form-item label="模型类型" prop="modelType">
          <el-select v-model="modelForm.modelType" placeholder="请选择模型类型" style="width: 100%">
            <el-option label="评分模型" value="score" />
            <el-option label="机器学习" value="machine_learning" />
            <el-option label="规则引擎" value="rule_engine" />
            <el-option label="混合模型" value="hybrid" />
          </el-select>
        </el-form-item>
        <el-form-item label="模型描述" prop="modelDescription">
          <el-input
            v-model="modelForm.modelDescription"
            type="textarea"
            :rows="3"
            placeholder="请输入模型描述"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>
        <el-form-item label="模型版本" prop="modelVersion">
          <el-input v-model="modelForm.modelVersion" placeholder="请输入版本号（如 v1.0）" />
        </el-form-item>
        <el-form-item label="模型配置" prop="modelConfig">
          <el-input
            v-model="modelForm.modelConfig"
            type="textarea"
            :rows="6"
            placeholder="请输入 JSON 格式的模型配置"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <!-- 模型训练弹窗 -->
    <el-dialog v-model="trainDialogVisible" title="模型训练" width="800px">
      <el-form :model="trainForm" label-width="120px">
        <el-form-item label="数据源">
          <el-select v-model="trainForm.dataSource" placeholder="请选择数据源" style="width: 100%">
            <el-option label="历史交易数据" value="transaction_history" />
            <el-option label="用户行为数据" value="user_behavior" />
            <el-option label="内容审核数据" value="content_audit" />
            <el-option label="自定义数据集" value="custom" />
          </el-select>
        </el-form-item>
        <el-form-item label="特征选择">
          <el-select
            v-model="trainForm.features"
            multiple
            placeholder="请选择特征"
            style="width: 100%"
          >
            <el-option label="交易金额" value="transaction_amount" />
            <el-option label="交易频率" value="transaction_frequency" />
            <el-option label="用户年龄" value="user_age" />
            <el-option label="用户等级" value="user_level" />
            <el-option label="地理位置" value="location" />
            <el-option label="设备信息" value="device_info" />
            <el-option label="时间特征" value="time_feature" />
            <el-option label="行为模式" value="behavior_pattern" />
          </el-select>
        </el-form-item>
        <el-form-item label="目标变量">
          <el-select v-model="trainForm.targetVariable" placeholder="请选择目标变量" style="width: 100%">
            <el-option label="风险标签" value="risk_label" />
            <el-option label="欺诈概率" value="fraud_probability" />
            <el-option label="信用评分" value="credit_score" />
          </el-select>
        </el-form-item>
        <el-form-item label="测试集比例">
          <el-input-number v-model="trainForm.testSplitRatio" :min="0.1" :max="0.5" :step="0.05" style="width: 100%" />
          <span class="form-tip">测试集占总数据的比例（默认 0.2）</span>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="trainDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="trainLoading" @click="handleStartTrain">开始训练</el-button>
      </template>
    </el-dialog>

    <!-- 模型评估弹窗 -->
    <el-dialog v-model="evaluateDialogVisible" title="模型效果评估" width="1000px">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-card shadow="hover">
            <template #header>
              <span>核心指标</span>
            </template>
            <el-descriptions :column="1" border>
              <el-descriptions-item label="准确率">
                <el-progress
                  :percentage="evaluateResult.accuracy * 100"
                  :color="getAccuracyColor(evaluateResult.accuracy)"
                />
              </el-descriptions-item>
              <el-descriptions-item label="精确率">
                <el-progress
                  :percentage="evaluateResult.precision * 100"
                  :color="getAccuracyColor(evaluateResult.precision)"
                />
              </el-descriptions-item>
              <el-descriptions-item label="召回率">
                <el-progress
                  :percentage="evaluateResult.recall * 100"
                  :color="getAccuracyColor(evaluateResult.recall)"
                />
              </el-descriptions-item>
              <el-descriptions-item label="F1 分数">
                <el-progress
                  :percentage="evaluateResult.f1Score * 100"
                  :color="getAccuracyColor(evaluateResult.f1Score)"
                />
              </el-descriptions-item>
            </el-descriptions>
          </el-card>
        </el-col>
        <el-col :span="12">
          <el-card shadow="hover">
            <template #header>
              <span>混淆矩阵</span>
            </template>
            <el-table :data="confusionMatrixData" border size="small">
              <el-table-column label="" width="80">
                <template #header>
                  <span>实际 \ 预测</span>
                </template>
                <template #default="{ row }">
                  <span v-if="row.label === 'positive'">正例</span>
                  <span v-else>负例</span>
                </template>
              </el-table-column>
              <el-table-column label="预测正例">
                <template #default="{ row }">
                  {{ row.predicted_positive }}
                </template>
              </el-table-column>
              <el-table-column label="预测负例">
                <template #default="{ row }">
                  {{ row.predicted_negative }}
                </template>
              </el-table-column>
            </el-table>
          </el-card>
        </el-col>
      </el-row>
      <div style="margin-top: 20px">
        <el-button type="primary" @click="handleCompareModels">模型对比</el-button>
        <el-button @click="handleViewFeatureImportance">特征重要性</el-button>
      </div>
    </el-dialog>

    <!-- 模型部署弹窗 -->
    <el-dialog v-model="deployDialogVisible" title="模型部署" width="600px">
      <el-form :model="deployForm" label-width="120px">
        <el-form-item label="部署环境">
          <el-select v-model="deployForm.environment" placeholder="请选择部署环境" style="width: 100%">
            <el-option label="测试环境" value="test" />
            <el-option label="生产环境" value="production" />
          </el-select>
        </el-form-item>
        <el-form-item label="部署版本">
          <el-input v-model="deployForm.version" placeholder="请输入部署版本" />
        </el-form-item>
        <el-form-item label="回滚版本">
          <el-select v-model="deployForm.rollbackVersion" placeholder="选择回滚版本（可选）" clearable style="width: 100%">
            <el-option label="v1.0" value="v1.0" />
            <el-option label="v1.1" value="v1.1" />
            <el-option label="v1.2" value="v1.2" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="deployDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="deployLoading" @click="handleStartDeploy">开始部署</el-button>
      </template>
    </el-dialog>

    <!-- 模型对比弹窗 -->
    <el-dialog v-model="compareDialogVisible" title="模型版本对比" width="1000px">
      <el-table :data="compareData" border>
        <el-table-column prop="version" label="版本" width="100" />
        <el-table-column prop="accuracy" label="准确率" width="120">
          <template #default="{ row }">
            <el-progress :percentage="row.accuracy * 100" :color="getAccuracyColor(row.accuracy)" />
          </template>
        </el-table-column>
        <el-table-column prop="precision" label="精确率" width="120">
          <template #default="{ row }">
            <el-progress :percentage="row.precision * 100" :color="getAccuracyColor(row.precision)" />
          </template>
        </el-table-column>
        <el-table-column prop="recall" label="召回率" width="120">
          <template #default="{ row }">
            <el-progress :percentage="row.recall * 100" :color="getAccuracyColor(row.recall)" />
          </template>
        </el-table-column>
        <el-table-column prop="f1Score" label="F1 分数" width="120">
          <template #default="{ row }">
            {{ row.f1Score.toFixed(4) }}
          </template>
        </el-table-column>
        <el-table-column prop="trainingData" label="训练数据量" width="120" />
        <el-table-column prop="trainTime" label="训练时间" width="120" />
      </el-table>
    </el-dialog>

    <!-- 特征重要性弹窗 -->
    <el-dialog v-model="featureDialogVisible" title="特征重要性分析" width="800px">
      <div ref="featureChartRef" style="height: 400px"></div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import type { ECharts } from 'echarts'
import {
  getRiskModelList,
  createRiskModel,
  updateRiskModel,
  deleteRiskModel,
  updateRiskModelStatus,
  trainRiskModel,
  testRiskModel,
  deployRiskModel,
  type RiskModel,
  type ModelTestResult
} from '@/api/risk/rule-management'
import type { FormInstance, FormRules } from 'element-plus'

// 查询表单
const queryForm = reactive({
  keyword: '',
  modelType: '',
  modelStatus: ''
})

// 分页参数
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

// 表格数据
const tableData = ref<RiskModel[]>([])
const loading = ref(false)

// 弹窗控制
const dialogVisible = ref(false)
const dialogTitle = ref('新增模型')
const modelFormRef = ref<FormInstance>()
const submitLoading = ref(false)

// 模型表单
const modelForm = reactive<Partial<RiskModel>>({
  modelName: '',
  modelCode: '',
  modelType: 'score',
  modelDescription: '',
  modelVersion: 'v1.0',
  modelConfig: '',
  modelStatus: 'draft'
})

// 表单验证规则
const rules: FormRules = {
  modelName: [{ required: true, message: '请输入模型名称', trigger: 'blur' }],
  modelCode: [{ required: true, message: '请输入模型编码', trigger: 'blur' }],
  modelType: [{ required: true, message: '请选择模型类型', trigger: 'change' }],
  modelVersion: [{ required: true, message: '请输入版本号', trigger: 'blur' }]
}

// 训练相关
const trainDialogVisible = ref(false)
const currentModel = ref<RiskModel | null>(null)
const trainLoading = ref(false)
const trainForm = reactive({
  dataSource: 'transaction_history',
  features: [] as string[],
  targetVariable: 'risk_label',
  testSplitRatio: 0.2
})

// 评估相关
const evaluateDialogVisible = ref(false)
const evaluateResult = ref({
  accuracy: 0,
  precision: 0,
  recall: 0,
  f1Score: 0
})
const confusionMatrixData = ref([
  { label: 'positive', predicted_positive: 0, predicted_negative: 0 },
  { label: 'negative', predicted_positive: 0, predicted_negative: 0 }
])

// 部署相关
const deployDialogVisible = ref(false)
const deployLoading = ref(false)
const deployForm = reactive({
  environment: 'test' as 'test' | 'production',
  version: '',
  rollbackVersion: ''
})

// 对比相关
const compareDialogVisible = ref(false)
const compareData = ref([
  { version: 'v1.0', accuracy: 0.85, precision: 0.82, recall: 0.88, f1Score: 0.85, trainingData: 10000, trainTime: '30min' },
  { version: 'v1.1', accuracy: 0.88, precision: 0.86, recall: 0.90, f1Score: 0.88, trainingData: 15000, trainTime: '45min' },
  { version: 'v1.2', accuracy: 0.91, precision: 0.89, recall: 0.92, f1Score: 0.90, trainingData: 20000, trainTime: '60min' }
])

// 特征重要性相关
const featureDialogVisible = ref(false)
const featureChartRef = ref<HTMLElement>()
let featureChart: ECharts | null = null

// 获取模型类型标签
const getModelTypeTag = (type: string) => {
  const tagMap: Record<string, any> = {
    score: 'primary',
    machine_learning: 'success',
    rule_engine: 'warning',
    hybrid: 'danger'
  }
  return tagMap[type] || ''
}

// 获取模型类型文本
const getModelTypeText = (type: string) => {
  const textMap: Record<string, string> = {
    score: '评分模型',
    machine_learning: '机器学习',
    rule_engine: '规则引擎',
    hybrid: '混合模型'
  }
  return textMap[type] || type
}

// 获取模型状态标签
const getModelStatusTag = (status: string) => {
  const tagMap: Record<string, any> = {
    draft: 'info',
    testing: 'warning',
    active: 'success',
    inactive: 'info',
    deprecated: 'danger'
  }
  return tagMap[status] || ''
}

// 获取模型状态文本
const getModelStatusText = (status: string) => {
  const textMap: Record<string, string> = {
    draft: '草稿',
    testing: '测试中',
    active: '已上线',
    inactive: '已下线',
    deprecated: '已废弃'
  }
  return textMap[status] || status
}

// 获取准确率颜色
const getAccuracyColor = (accuracy: number) => {
  if (accuracy >= 0.9) return '#67C23A'
  if (accuracy >= 0.8) return '#409EFF'
  if (accuracy >= 0.7) return '#E6A23C'
  return '#F56C6C'
}

// 格式化准确率显示
const formatAccuracy = (percentage: number) => {
  return `${(percentage / 100).toFixed(2)}`
}

// 获取数据
const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      keyword: queryForm.keyword,
      modelType: queryForm.modelType,
      modelStatus: queryForm.modelStatus
    }
    const res = await getRiskModelList(params as any)
    tableData.value = res as any
    pagination.total = tableData.value.length
  } catch (error) {
    ElMessage.error('获取模型列表失败')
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
  queryForm.modelType = ''
  queryForm.modelStatus = ''
  handleSearch()
}

// 新增
const handleAdd = () => {
  dialogTitle.value = '新增模型'
  Object.assign(modelForm, {
    id: undefined,
    modelName: '',
    modelCode: '',
    modelType: 'score',
    modelDescription: '',
    modelVersion: 'v1.0',
    modelConfig: '',
    modelStatus: 'draft'
  })
  dialogVisible.value = true
}

// 编辑
const handleEdit = (row: RiskModel) => {
  dialogTitle.value = '编辑模型'
  Object.assign(modelForm, row)
  dialogVisible.value = true
}

// 提交
const handleSubmit = async () => {
  if (!modelFormRef.value) return
  
  await modelFormRef.value.validate(async (valid) => {
    if (!valid) return
    
    submitLoading.value = true
    try {
      if (modelForm.id) {
        await updateRiskModel(modelForm.id, modelForm)
        ElMessage.success('更新成功')
      } else {
        await createRiskModel(modelForm)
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
  modelFormRef.value?.resetFields()
}

// 删除
const handleDelete = (row: RiskModel) => {
  ElMessageBox.confirm('确定要删除该模型吗？', '提示', {
    type: 'warning'
  }).then(async () => {
    try {
      await deleteRiskModel(row.id)
      ElMessage.success('删除成功')
      fetchData()
    } catch (error) {
      ElMessage.error('删除失败')
    }
  })
}

// 训练模型
const handleTrain = (row: RiskModel) => {
  currentModel.value = row
  trainDialogVisible.value = true
}

// 开始训练
const handleStartTrain = async () => {
  if (!currentModel.value) return
  
  trainLoading.value = true
  try {
    await trainRiskModel(currentModel.value.id, trainForm)
    ElMessage.success('训练任务已启动，请稍后查看评估结果')
    trainDialogVisible.value = false
    fetchData()
  } catch (error) {
    ElMessage.error('训练失败')
  } finally {
    trainLoading.value = false
  }
}

// 评估模型
const handleEvaluate = async (row: RiskModel) => {
  currentModel.value = row
  try {
    const res = await testRiskModel(row.id, {})
    const result = res as any as ModelTestResult
    evaluateResult.value = {
      accuracy: result.accuracy,
      precision: result.precision,
      recall: result.recall,
      f1Score: result.f1Score
    }
    
    if (result.confusionMatrix) {
      confusionMatrixData.value = [
        { label: 'positive', predicted_positive: result.confusionMatrix.tp, predicted_negative: result.confusionMatrix.fn },
        { label: 'negative', predicted_positive: result.confusionMatrix.fp, predicted_negative: result.confusionMatrix.tn }
      ]
    }
    
    evaluateDialogVisible.value = true
  } catch (error) {
    ElMessage.error('评估失败')
  }
}

// 部署模型
const handleDeploy = (row: RiskModel) => {
  currentModel.value = row
  deployForm.version = row.modelVersion
  deployDialogVisible.value = true
}

// 开始部署
const handleStartDeploy = async () => {
  if (!currentModel.value) return
  
  deployLoading.value = true
  try {
    await deployRiskModel(currentModel.value.id, deployForm)
    ElMessage.success('部署成功')
    deployDialogVisible.value = false
    fetchData()
  } catch (error) {
    ElMessage.error('部署失败')
  } finally {
    deployLoading.value = false
  }
}

// 模型对比
const handleCompareModels = () => {
  compareDialogVisible.value = true
}

// 查看特征重要性
const handleViewFeatureImportance = () => {
  featureDialogVisible.value = true
  
  setTimeout(() => {
    if (!featureChartRef.value) return
    
    featureChart = echarts.init(featureChartRef.value)
    featureChart.setOption({
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow'
        }
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true
      },
      xAxis: {
        type: 'value',
        name: '重要性得分'
      },
      yAxis: {
        type: 'category',
        data: ['交易金额', '交易频率', '用户等级', '地理位置', '设备信息', '时间特征', '行为模式', '用户年龄']
      },
      series: [
        {
          name: '特征重要性',
          type: 'bar',
          data: [0.92, 0.87, 0.75, 0.68, 0.62, 0.55, 0.48, 0.35],
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
              { offset: 0, color: '#83bff6' },
              { offset: 0.5, color: '#188df0' },
              { offset: 1, color: '#188df0' }
            ])
          }
        }
      ]
    })
  }, 100)
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped lang="scss">
.risk-model-container {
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
