﻿﻿﻿<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { RefreshCw, Plus, Eye, Edit, FileInput } from 'lucide-vue-next'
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
import { getMerchantExaminations, updateMerchantExamination } from '@/api/merchant-medical'
import { useAsync } from '@/composables'

const router = useRouter()

const searchForm = reactive({
  keyword: '',
  examinationType: '',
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
  data: examinationsData,
  loading: tableLoading,
  execute: fetchExaminations
} = useAsync<any>(async () => {
  const params: any = {
    page: pagination.page,
    pageSize: pagination.pageSize,
    keyword: searchForm.keyword || undefined,
    examinationType: searchForm.examinationType || undefined,
    status: searchForm.status || undefined,
    startDate: searchForm.startDate || undefined,
    endDate: searchForm.endDate || undefined
  }
  const res = await getMerchantExaminations(params)
  pagination.total = res.total || 0
  return res.data || []
})

const statusMap: Record<string, { text: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  pending: { text: '待检查', variant: 'outline' },
  in_progress: { text: '检查中', variant: 'secondary' },
  completed: { text: '已完成', variant: 'default' },
  cancelled: { text: '已取消', variant: 'destructive' }
}

const getStatus = (status: string) => {
  return statusMap[status] || { text: status, variant: 'outline' as const }
}

const examinationTypeMap: Record<string, string> = {
  blood: '血液检查',
  xray: 'X 光',
  ultrasound: 'B 超',
  biochemistry: '生化检查',
  other: '其他'
}

const handleView = (row: any) => {
  router.push(`/merchant/his/examination/detail/${row.id}`)
}

const handleEdit = (row: any) => {
  router.push(`/merchant/his/examination/edit/${row.id}`)
}

const handleCreate = () => {
  router.push('/merchant/his/examination/edit')
}

const handleRecord = (row: any) => {
  router.push(`/merchant/his/examination/edit/${row.id}?action=record`)
}

const handleSearch = () => {
  pagination.page = 1
  fetchExaminations()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.examinationType = ''
  searchForm.status = ''
  searchForm.startDate = ''
  searchForm.endDate = ''
  pagination.page = 1
  fetchExaminations()
}

const handlePageChange = (page: number) => {
  pagination.page = page
  fetchExaminations()
}

const totalPages = computed(() => Math.ceil(pagination.total / pagination.pageSize))

onMounted(() => {
  fetchExaminations()
})
</script>

<template>
  <div class="p-6">
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-2xl font-bold text-gray-800">检查检验管理</h2>
      <Button @click="handleCreate">
        <Plus class="h-4 w-4 mr-2" />
        新建检查
      </Button>
    </div>

    <Card class="mb-6">
      <CardContent class="p-4">
        <div class="flex flex-wrap gap-4 items-end">
          <div class="space-y-2">
            <Label>关键字</Label>
            <Input
              v-model="searchForm.keyword"
              placeholder="宠物名称/检查项目"
              class="w-48"
            />
          </div>

          <div class="space-y-2">
            <Label>检查类型</Label>
            <Select v-model="searchForm.examinationType">
              <SelectTrigger class="w-36">
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="blood">血液检查</SelectItem>
                <SelectItem value="xray">X 光</SelectItem>
                <SelectItem value="ultrasound">B 超</SelectItem>
                <SelectItem value="biochemistry">生化检查</SelectItem>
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
                <SelectItem value="pending">待检查</SelectItem>
                <SelectItem value="in_progress">检查中</SelectItem>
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
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">检查编号</th>
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">宠物名称</th>
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">类型</th>
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">主人</th>
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">检查类型</th>
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">检查项目</th>
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">状态</th>
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">创建时间</th>
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in examinationsData" :key="row.id" class="border-b hover:bg-gray-50">
              <td class="px-4 py-3 text-sm">{{ row.id }}</td>
              <td class="px-4 py-3 text-sm">{{ row.petName }}</td>
              <td class="px-4 py-3 text-sm">{{ row.petType }}</td>
              <td class="px-4 py-3 text-sm">{{ row.ownerName }}</td>
              <td class="px-4 py-3 text-sm">{{ examinationTypeMap[row.examinationType] || '其他' }}</td>
              <td class="px-4 py-3 text-sm">{{ row.examinationName }}</td>
              <td class="px-4 py-3 text-sm">
                <Badge :variant="getStatus(row.status).variant">
                  {{ getStatus(row.status).text }}
                </Badge>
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
                    v-if="row.status === 'pending' || row.status === 'in_progress'"
                    size="sm"
                    variant="secondary"
                    @click="handleRecord(row)"
                  >
                    <FileInput class="h-3 w-3 mr-1" />
                    录入结果
                  </Button>
                </div>
              </td>
            </tr>
            <tr v-if="!examinationsData?.length">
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
