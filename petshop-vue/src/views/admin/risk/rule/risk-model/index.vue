﻿<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { toast } from 'sonner'
import { Brain, Plus, Edit, Trash2, Check, Search, RefreshCw, Play, Pause } from 'lucide-vue-next'
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import Input from '@/components/ui/input/Input.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Dialog from '@/components/ui/dialog/Dialog.vue'
import DialogContent from '@/components/ui/dialog/DialogContent.vue'
import DialogHeader from '@/components/ui/dialog/DialogHeader.vue'
import DialogTitle from '@/components/ui/dialog/DialogTitle.vue'
import DialogFooter from '@/components/ui/dialog/DialogFooter.vue'
import Progress from '@/components/ui/progress/Progress.vue'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface RiskModel {
  id: number
  modelName: string
  modelType: string
  version: string
  description: string
  accuracy: number
  precision: number
  recall: number
  f1Score: number
  status: string
  createTime: string
  updateTime: string
}

const queryForm = reactive({
  keyword: '',
  modelType: '',
  status: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const tableData = ref<RiskModel[]>([])
const loading = ref(false)

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const form = reactive({
  id: undefined as number | undefined,
  modelName: '',
  modelType: '',
  version: '',
  description: '',
  status: 'inactive'
})

const modelTypeOptions = [
  { label: '逻辑回归', value: 'logistic_regression' },
  { label: '决策树', value: 'decision_tree' },
  { label: '随机森林', value: 'random_forest' },
  { label: 'XGBoost', value: 'xgboost' },
  { label: '神经网络', value: 'neural_network' }
]

const getModelTypeText = (type: string) => {
  const option = modelTypeOptions.find(item => item.value === type)
  return option?.label || type
}

const getStatusText = (status: string) => {
  return status === 'active' ? '已部署' : '未部署'
}

const getStatusTag = (status: string) => {
  return status === 'active' ? 'secondary' : 'outline'
}

const fetchData = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    tableData.value = [
      {
        id: 1,
        modelName: '交易风险评估模型',
        modelType: 'xgboost',
        version: 'v1.2.0',
        description: '用于评估交易风险的机器学习模型',
        accuracy: 0.92,
        precision: 0.89,
        recall: 0.94,
        f1Score: 0.91,
        status: 'active',
        createTime: '2024-01-01 10:00:00',
        updateTime: '2024-01-15 14:30:00'
      },
      {
        id: 2,
        modelName: '用户行为分析模型',
        modelType: 'random_forest',
        version: 'v2.0.1',
        description: '分析用户行为模式，识别异常行为',
        accuracy: 0.88,
        precision: 0.85,
        recall: 0.90,
        f1Score: 0.87,
        status: 'inactive',
        createTime: '2024-01-05 09:00:00',
        updateTime: '2024-01-10 11:20:00'
      }
    ]
    pagination.total = tableData.value.length
  } catch (error) {
    toast.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  queryForm.keyword = ''
  queryForm.modelType = ''
  queryForm.status = ''
  handleSearch()
}

const handleAdd = () => {
  dialogTitle.value = '新增风险模型'
  form.id = undefined
  form.modelName = ''
  form.modelType = ''
  form.version = ''
  form.description = ''
  form.status = 'inactive'
  dialogVisible.value = true
}

const handleEdit = (row: RiskModel) => {
  dialogTitle.value = '编辑风险模型'
  form.id = row.id
  form.modelName = row.modelName
  form.modelType = row.modelType
  form.version = row.version
  form.description = row.description
  form.status = row.status
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (!form.modelName) {
    toast.warning('请输入模型名称')
    return
  }
  if (!form.modelType) {
    toast.warning('请选择模型类型')
    return
  }
  
  formLoading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    toast.success(form.id ? '更新成功' : '创建成功')
    dialogVisible.value = false
    fetchData()
  } catch (error) {
    toast.error('操作失败')
  } finally {
    formLoading.value = false
  }
}

const handleDelete = async (row: RiskModel) => {
  if (confirm('确定要删除该模型吗？')) {
    try {
      await new Promise(resolve => setTimeout(resolve, 300))
      toast.success('删除成功')
      fetchData()
    } catch (error) {
      toast.error('删除失败')
    }
  }
}

const handleDeploy = async (row: RiskModel) => {
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    toast.success(row.status === 'active' ? '已下线' : '部署成功')
    fetchData()
  } catch (error) {
    toast.error('操作失败')
  }
}

onMounted(() => {
  fetchData()
})
</script>

<template>
  <div class="p-5 space-y-5">
    <Card>
      <CardHeader>
        <CardTitle class="flex items-center gap-2">
          <Brain class="w-5 h-5 text-violet-500" />
          风险模型管理
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap gap-4 items-end mb-4">
          <div class="space-y-2">
            <label class="text-sm font-medium">模型名称</label>
            <Input
              v-model="queryForm.keyword"
              placeholder="请输入模型名称"
              class="w-48"
              @keyup.enter="handleSearch"
            />
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">模型类型</label>
            <Select v-model="queryForm.modelType" @update:model-value="handleSearch">
              <SelectTrigger class="w-36">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="item in modelTypeOptions"
                  :key="item.value"
                  :value="item.value"
                >
                  {{ item.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">状态</label>
            <Select v-model="queryForm.status" @update:model-value="handleSearch">
              <SelectTrigger class="w-28">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">已部署</SelectItem>
                <SelectItem value="inactive">未部署</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex gap-2">
            <Button @click="handleSearch">
              <Search class="w-4 h-4 mr-2" />
              查询
            </Button>
            <Button variant="outline" @click="handleReset">
              <RefreshCw class="w-4 h-4 mr-2" />
              重置
            </Button>
          </div>
        </div>

        <div class="mb-4">
          <Button @click="handleAdd">
            <Plus class="w-4 h-4 mr-2" />
            新增模型
          </Button>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full border-collapse">
            <thead>
              <tr class="bg-muted/50 border-b">
                <th class="p-3 text-left font-medium">模型名称</th>
                <th class="p-3 text-left font-medium w-28">模型类型</th>
                <th class="p-3 text-left font-medium w-20">版本</th>
                <th class="p-3 text-center font-medium w-24">准确率</th>
                <th class="p-3 text-center font-medium w-24">精确率</th>
                <th class="p-3 text-center font-medium w-24">召回率</th>
                <th class="p-3 text-center font-medium w-24">F1分数</th>
                <th class="p-3 text-left font-medium w-24">状态</th>
                <th class="p-3 text-left font-medium w-52">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="row in tableData"
                :key="row.id"
                class="border-b hover:bg-muted/50 transition-colors"
              >
                <td class="p-3">
                  <div class="font-medium">{{ row.modelName }}</div>
                  <div class="text-sm text-muted-foreground">{{ row.description }}</div>
                </td>
                <td class="p-3">
                  <Badge variant="outline">{{ getModelTypeText(row.modelType) }}</Badge>
                </td>
                <td class="p-3 font-mono text-sm">{{ row.version }}</td>
                <td class="p-3 text-center">
                  <div class="flex items-center justify-center gap-2">
                    <Progress :value="row.accuracy * 100" class="w-16 h-2" />
                    <span class="text-sm">{{ (row.accuracy * 100).toFixed(0) }}%</span>
                  </div>
                </td>
                <td class="p-3 text-center">
                  <div class="flex items-center justify-center gap-2">
                    <Progress :value="row.precision * 100" class="w-16 h-2" />
                    <span class="text-sm">{{ (row.precision * 100).toFixed(0) }}%</span>
                  </div>
                </td>
                <td class="p-3 text-center">
                  <div class="flex items-center justify-center gap-2">
                    <Progress :value="row.recall * 100" class="w-16 h-2" />
                    <span class="text-sm">{{ (row.recall * 100).toFixed(0) }}%</span>
                  </div>
                </td>
                <td class="p-3 text-center">
                  <div class="flex items-center justify-center gap-2">
                    <Progress :value="row.f1Score * 100" class="w-16 h-2" />
                    <span class="text-sm">{{ (row.f1Score * 100).toFixed(0) }}%</span>
                  </div>
                </td>
                <td class="p-3">
                  <Badge :variant="getStatusTag(row.status)">
                    {{ getStatusText(row.status) }}
                  </Badge>
                </td>
                <td class="p-3">
                  <div class="flex gap-2">
                    <Button variant="link" size="sm" @click="handleEdit(row)">
                      <Edit class="w-4 h-4 mr-1" />
                      编辑
                    </Button>
                    <Button
                      variant="link"
                      size="sm"
                      :class="row.status === 'active' ? 'text-orange-600' : 'text-green-600'"
                      @click="handleDeploy(row)"
                    >
                      <component :is="row.status === 'active' ? Pause : Play" class="w-4 h-4 mr-1" />
                      {{ row.status === 'active' ? '下线' : '部署' }}
                    </Button>
                    <Button variant="link" size="sm" class="text-destructive" @click="handleDelete(row)">
                      <Trash2 class="w-4 h-4 mr-1" />
                      删除
                    </Button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="flex items-center justify-between p-4 border-t">
          <div class="text-sm text-muted-foreground">
            共 {{ pagination.total }} 条记录
          </div>
          <div class="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              :disabled="pagination.page === 1"
              @click="pagination.page--; fetchData()"
            >
              上一页
            </Button>
            <span class="text-sm">第 {{ pagination.page }} 页</span>
            <Button
              variant="outline"
              size="sm"
              :disabled="tableData.length < pagination.pageSize"
              @click="pagination.page++; fetchData()"
            >
              下一页
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="dialogVisible">
      <DialogContent class="max-w-xl">
        <DialogHeader>
          <DialogTitle>{{ dialogTitle }}</DialogTitle>
        </DialogHeader>
        <div class="space-y-4">
          <div class="space-y-2">
            <label class="text-sm font-medium">模型名称 <span class="text-destructive">*</span></label>
            <Input v-model="form.modelName" placeholder="请输入模型名称" />
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <label class="text-sm font-medium">模型类型 <span class="text-destructive">*</span></label>
              <Select v-model="form.modelType">
                <SelectTrigger>
                  <SelectValue placeholder="请选择模型类型" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem
                    v-for="item in modelTypeOptions"
                    :key="item.value"
                    :value="item.value"
                  >
                    {{ item.label }}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium">版本号</label>
              <Input v-model="form.version" placeholder="如: v1.0.0" />
            </div>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">描述</label>
            <textarea
              v-model="form.description"
              class="w-full h-20 p-2 border rounded-md resize-none"
              placeholder="请输入模型描述"
            ></textarea>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="dialogVisible = false">取消</Button>
          <Button :loading="formLoading" @click="handleSubmit">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
