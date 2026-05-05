﻿<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { Printer, Download, RefreshCw, Plus, Eye, Edit, Trash2 } from 'lucide-vue-next'
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import Input from '@/components/ui/input/Input.vue'
import Label from '@/components/ui/label/Label.vue'
import Select from '@/components/ui/select/Select.vue'
import SelectTrigger from '@/components/ui/select/SelectTrigger.vue'
import SelectValue from '@/components/ui/select/SelectValue.vue'
import SelectContent from '@/components/ui/select/SelectContent.vue'
import SelectItem from '@/components/ui/select/SelectItem.vue'
import { getMerchantMedicalRecords, deleteMerchantMedicalRecord } from '@/api/merchant-medical'
import { useAsync } from '@/composables'

const router = useRouter()

const searchForm = reactive({
  keyword: '',
  status: '',
  startDate: '',
  endDate: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const {
  data: recordsData,
  loading: tableLoading,
  execute: fetchRecords
} = useAsync<any>(async () => {
  const params: any = {
    page: pagination.page,
    pageSize: pagination.pageSize,
    keyword: searchForm.keyword || undefined,
    status: searchForm.status || undefined,
    startDate: searchForm.startDate || undefined,
    endDate: searchForm.endDate || undefined
  }
  const res = await getMerchantMedicalRecords(params)
  pagination.total = res.total || 0
  return res.data || []
})

const statusMap: Record<string, { text: string; class: string }> = {
  initial: { text: '初诊', class: 'bg-blue-100 text-blue-800' },
  treatment: { text: '治疗中', class: 'bg-yellow-100 text-yellow-800' },
  completed: { text: '已完成', class: 'bg-green-100 text-green-800' },
  archived: { text: '已归档', class: 'bg-gray-100 text-gray-800' }
}

const handleView = (row: any) => {
  router.push(`/merchant/his/medical-record/detail/${row.id}`)
}

const handleEdit = (row: any) => {
  router.push(`/merchant/his/medical-record/edit/${row.id}`)
}

const handleCreate = () => {
  router.push('/merchant/his/medical-record/edit')
}

const handleDelete = (row: any) => {
  if (confirm('确定要删除该病历吗？')) {
    deleteMerchantMedicalRecord(row.id)
    toast.success('删除成功')
    fetchRecords()
  }
}

const handlePrint = (row: any) => {
  const printWindow = window.open('', '_blank')
  if (!printWindow) {
    toast.error('无法打开打印窗口，请检查浏览器设置')
    return
  }
  
  const printContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>病历打印 - ${row.petName}</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 20px; }
        h1 { text-align: center; color: #333; }
        .info { margin: 20px 0; }
        .info-item { margin: 10px 0; }
        .label { font-weight: bold; color: #666; }
        .section { margin-top: 30px; border-top: 2px solid #333; padding-top: 15px; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
        th { background-color: #f5f5f5; }
        @media print {
          .no-print { display: none; }
        }
      </style>
    </head>
    <body>
      <h1>宠物病历</h1>
      <div class="info">
        <div class="info-item"><span class="label">病历编号：</span>${row.id}</div>
        <div class="info-item"><span class="label">宠物名称：</span>${row.petName}</div>
        <div class="info-item"><span class="label">宠物类型：</span>${row.petType}</div>
        <div class="info-item"><span class="label">主人姓名：</span>${row.ownerName}</div>
        <div class="info-item"><span class="label">创建时间：</span>${row.createTime}</div>
        <div class="info-item"><span class="label">状态：</span>${statusMap[row.status]?.text || row.status}</div>
      </div>
      <div class="section">
        <h2>诊断信息</h2>
        <p><span class="label">诊断结果：</span>${row.diagnosis || '暂无'}</p>
      </div>
      <div class="section">
        <h2>治疗方案</h2>
        <p>${row.treatmentPlan || '暂无'}</p>
      </div>
      <div class="no-print" style="margin-top: 30px; text-align: center;">
        <button onclick="window.print()" style="padding: 10px 30px; font-size: 16px; cursor: pointer;">打印</button>
        <button onclick="window.close()" style="padding: 10px 30px; font-size: 16px; cursor: pointer; margin-left: 10px;">关闭</button>
      </div>
    </body>
    </html>
  `
  
  printWindow.document.write(printContent)
  printWindow.document.close()
}

const handleExport = () => {
  toast.info('导出功能开发中...')
}

const handleSearch = () => {
  pagination.page = 1
  fetchRecords()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.status = ''
  searchForm.startDate = ''
  searchForm.endDate = ''
  pagination.page = 1
  fetchRecords()
}

const handlePageChange = (page: number) => {
  pagination.page = page
  fetchRecords()
}

const totalPages = computed(() => Math.ceil(pagination.total / pagination.pageSize))

onMounted(() => {
  fetchRecords()
})
</script>

<template>
  <div class="p-6">
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-2xl font-bold text-gray-800">病历管理</h2>
      <div class="flex gap-2">
        <Button @click="handleCreate">
          <Plus class="h-4 w-4 mr-2" />
          新建病历
        </Button>
        <Button variant="outline" @click="handleExport">
          <Download class="h-4 w-4 mr-2" />
          导出
        </Button>
      </div>
    </div>
    
    <Card class="mb-6">
      <CardContent class="p-4">
        <div class="flex flex-wrap gap-4 items-end">
          <div class="space-y-2">
            <Label>关键字</Label>
            <Input
              v-model="searchForm.keyword"
              placeholder="宠物名称/主人姓名"
              class="w-48"
            />
          </div>
          
          <div class="space-y-2">
            <Label>状态</Label>
            <Select v-model="searchForm.status">
              <SelectTrigger class="w-32">
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="initial">初诊</SelectItem>
                <SelectItem value="treatment">治疗中</SelectItem>
                <SelectItem value="completed">已完成</SelectItem>
                <SelectItem value="archived">已归档</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div class="space-y-2">
            <Label>开始日期</Label>
            <Input
              v-model="searchForm.startDate"
              type="date"
              class="w-36"
            />
          </div>
          
          <div class="space-y-2">
            <Label>结束日期</Label>
            <Input
              v-model="searchForm.endDate"
              type="date"
              class="w-36"
            />
          </div>
          
          <div class="flex gap-2">
            <Button @click="handleSearch">搜索</Button>
            <Button variant="outline" @click="handleReset">
              <RefreshCw class="h-4 w-4 mr-2" />
              重置
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
    
    <Card>
      <CardContent class="p-0">
        <div v-if="tableLoading" class="flex items-center justify-center py-12">
          <RefreshCw class="h-6 w-6 animate-spin text-gray-400" />
          <span class="ml-2 text-gray-500">加载中...</span>
        </div>
        
        <table v-else class="w-full">
          <thead>
            <tr class="border-b bg-gray-50">
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">病历编号</th>
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">宠物名称</th>
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">宠物类型</th>
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">主人姓名</th>
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">主诉</th>
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">初步诊断</th>
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">状态</th>
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">创建时间</th>
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in recordsData" :key="row.id" class="border-b hover:bg-gray-50">
              <td class="px-4 py-3 text-sm">{{ row.id }}</td>
              <td class="px-4 py-3 text-sm">{{ row.petName }}</td>
              <td class="px-4 py-3 text-sm">{{ row.petType }}</td>
              <td class="px-4 py-3 text-sm">{{ row.ownerName }}</td>
              <td class="px-4 py-3 text-sm">{{ row.chiefComplaint }}</td>
              <td class="px-4 py-3 text-sm">{{ row.initialDiagnosis }}</td>
              <td class="px-4 py-3 text-sm">
                <span :class="`px-2 py-1 rounded text-xs font-medium ${statusMap[row.status]?.class}`">
                  {{ statusMap[row.status]?.text }}
                </span>
              </td>
              <td class="px-4 py-3 text-sm text-gray-500">{{ row.createTime }}</td>
              <td class="px-4 py-3 text-sm">
                <div class="flex gap-2">
                  <Button size="sm" variant="outline" @click="handleView(row)">
                    <Eye class="h-3 w-3 mr-1" />
                    查看
                  </Button>
                  <Button size="sm" @click="handleEdit(row)">
                    <Edit class="h-3 w-3 mr-1" />
                    编辑
                  </Button>
                  <Button size="sm" variant="secondary" @click="handlePrint(row)">
                    <Printer class="h-3 w-3 mr-1" />
                    打印
                  </Button>
                  <Button size="sm" variant="destructive" @click="handleDelete(row)">
                    <Trash2 class="h-3 w-3 mr-1" />
                    删除
                  </Button>
                </div>
              </td>
            </tr>
            <tr v-if="!recordsData?.length">
              <td colspan="9" class="px-4 py-12 text-center text-gray-500">
                暂无数据
              </td>
            </tr>
          </tbody>
        </table>
        
        <div class="flex items-center justify-between px-4 py-4 border-t">
          <div class="text-sm text-gray-500">
            共 {{ pagination.total }} 条记录
          </div>
          <div class="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              :disabled="pagination.page <= 1"
              @click="handlePageChange(pagination.page - 1)"
            >
              上一页
            </Button>
            <span class="text-sm text-gray-600">
              {{ pagination.page }} / {{ totalPages }}
            </span>
            <Button
              variant="outline"
              size="sm"
              :disabled="pagination.page >= totalPages"
              @click="handlePageChange(pagination.page + 1)"
            >
              下一页
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
