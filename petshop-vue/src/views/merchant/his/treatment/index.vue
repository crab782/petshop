﻿<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { RefreshCw, Plus, Eye, Edit, Check, X, Play } from 'lucide-vue-next'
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
import Badge from '@/components/ui/badge/Badge.vue'
import { getMerchantTreatmentOrders } from '@/api/merchant-medical'
import { useAsync } from '@/composables'

const router = useRouter()

const searchForm = reactive({
  keyword: '',
  treatmentType: '',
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
  data: treatmentsData,
  loading: tableLoading,
  execute: fetchTreatments
} = useAsync<any>(async () => {
  const params: any = {
    page: pagination.page,
    pageSize: pagination.pageSize,
    keyword: searchForm.keyword || undefined,
    treatmentType: searchForm.treatmentType || undefined,
    status: searchForm.status || undefined,
    startDate: searchForm.startDate || undefined,
    endDate: searchForm.endDate || undefined
  }
  const res = await getMerchantTreatmentOrders(params)
  pagination.total = res.total || 0
  return res.data || []
})

const statusMap: Record<string, { text: string; class: string }> = {
  pending: { text: '待接诊', class: 'bg-blue-100 text-blue-800' },
  in_progress: { text: '治疗中', class: 'bg-yellow-100 text-yellow-800' },
  completed: { text: '已完成', class: 'bg-green-100 text-green-800' },
  cancelled: { text: '已取消', class: 'bg-red-100 text-red-800' }
}

const handleView = (row: any) => {
  router.push(`/merchant/his/treatment/detail/${row.id}`)
}

const handleEdit = (row: any) => {
  router.push(`/merchant/his/treatment/edit/${row.id}`)
}

const handleCreate = () => {
  router.push('/merchant/his/treatment/edit')
}

const handleAdmit = (row: any) => {
  if (confirm('确定要接诊该病例吗？')) {
    toast.success('接诊成功')
    fetchTreatments()
  }
}

const handleComplete = (row: any) => {
  if (confirm('确定要完成该诊疗吗？')) {
    toast.success('完成诊疗')
    fetchTreatments()
  }
}

const handleCancel = (row: any) => {
  if (confirm('确定要取消该诊疗吗？')) {
    toast.success('取消诊疗')
    fetchTreatments()
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchTreatments()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.treatmentType = ''
  searchForm.status = ''
  searchForm.startDate = ''
  searchForm.endDate = ''
  pagination.page = 1
  fetchTreatments()
}

const handlePageChange = (page: number) => {
  pagination.page = page
  fetchTreatments()
}

const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.page = 1
  fetchTreatments()
}

const totalPages = computed(() => Math.ceil(pagination.total / pagination.pageSize))

onMounted(() => {
  fetchTreatments()
})
</script>

<template>
  <div class="p-6">
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-2xl font-bold text-gray-800">诊疗管理</h2>
      <Button @click="handleCreate">
        <Plus class="h-4 w-4 mr-2" />
        新建诊疗
      </Button>
    </div>
    
    <Card class="mb-6">
      <CardContent class="p-4">
        <div class="flex flex-wrap gap-4 items-end">
          <div class="space-y-2">
            <Label>关键字</Label>
            <Input
              v-model="searchForm.keyword"
              placeholder="宠物名称/诊断"
              class="w-48"
            />
          </div>
          
          <div class="space-y-2">
            <Label>治疗类型</Label>
            <Select v-model="searchForm.treatmentType">
              <SelectTrigger class="w-36">
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="internal">内科治疗</SelectItem>
                <SelectItem value="surgical">外科治疗</SelectItem>
                <SelectItem value="rehabilitation">康复治疗</SelectItem>
                <SelectItem value="other">其他</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div class="space-y-2">
            <Label>状态</Label>
            <Select v-model="searchForm.status">
              <SelectTrigger class="w-32">
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">待接诊</SelectItem>
                <SelectItem value="in_progress">治疗中</SelectItem>
                <SelectItem value="completed">已完成</SelectItem>
                <SelectItem value="cancelled">已取消</SelectItem>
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
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">诊疗编号</th>
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">宠物名称</th>
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">类型</th>
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">主人</th>
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">治疗类型</th>
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">诊断</th>
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">状态</th>
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">创建时间</th>
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in treatmentsData" :key="row.id" class="border-b hover:bg-gray-50">
              <td class="px-4 py-3 text-sm">{{ row.id }}</td>
              <td class="px-4 py-3 text-sm">{{ row.petName }}</td>
              <td class="px-4 py-3 text-sm">{{ row.petType }}</td>
              <td class="px-4 py-3 text-sm">{{ row.ownerName }}</td>
              <td class="px-4 py-3 text-sm">
                {{ row.treatmentType === 'internal' ? '内科治疗' : 
                   row.treatmentType === 'surgical' ? '外科治疗' : 
                   row.treatmentType === 'rehabilitation' ? '康复治疗' : '其他' }}
              </td>
              <td class="px-4 py-3 text-sm">{{ row.diagnosis }}</td>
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
                  <Button
                    v-if="row.status === 'pending'"
                    size="sm"
                    variant="secondary"
                    @click="handleAdmit(row)"
                  >
                    <Play class="h-3 w-3 mr-1" />
                    接诊
                  </Button>
                  <Button
                    v-if="row.status === 'in_progress'"
                    size="sm"
                    variant="secondary"
                    @click="handleComplete(row)"
                  >
                    <Check class="h-3 w-3 mr-1" />
                    完成
                  </Button>
                  <Button
                    v-if="row.status !== 'completed' && row.status !== 'cancelled'"
                    size="sm"
                    variant="destructive"
                    @click="handleCancel(row)"
                  >
                    <X class="h-3 w-3 mr-1" />
                    取消
                  </Button>
                </div>
              </td>
            </tr>
            <tr v-if="!treatmentsData?.length">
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
