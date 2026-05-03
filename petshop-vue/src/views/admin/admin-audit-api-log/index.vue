<template>
  <div class="p-5">
    <Card>
      <CardHeader>
        <div class="flex justify-between items-center">
          <CardTitle class="font-bold">API 审计日志</CardTitle>
          <Button variant="secondary" @click="handleExport">
            <Download class="w-4 h-4 mr-2" />
            导出
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap gap-4 mb-4">
          <div class="flex items-center gap-2">
            <Label class="whitespace-nowrap">请求 URL</Label>
            <Input v-model="queryParams.requestUrl" placeholder="请输入 URL" class="w-48" />
          </div>
          <div class="flex items-center gap-2">
            <Label class="whitespace-nowrap">请求方法</Label>
            <Select v-model="queryParams.requestMethod">
              <SelectTrigger class="w-32">
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="GET">GET</SelectItem>
                <SelectItem value="POST">POST</SelectItem>
                <SelectItem value="PUT">PUT</SelectItem>
                <SelectItem value="DELETE">DELETE</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex items-center gap-2">
            <Label class="whitespace-nowrap">是否拦截</Label>
            <Select v-model="queryParams.isBlocked">
              <SelectTrigger class="w-32">
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="true">是</SelectItem>
                <SelectItem value="false">否</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex gap-2">
            <Button @click="handleQuery">查询</Button>
            <Button variant="outline" @click="resetQuery">重置</Button>
          </div>
        </div>

        <div class="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead class="w-20">ID</TableHead>
                <TableHead class="w-48">请求 ID</TableHead>
                <TableHead class="min-w-48">请求 URL</TableHead>
                <TableHead class="w-20">方法</TableHead>
                <TableHead class="w-20">状态码</TableHead>
                <TableHead class="w-20">耗时 (ms)</TableHead>
                <TableHead class="w-32">IP 地址</TableHead>
                <TableHead class="w-20">拦截</TableHead>
                <TableHead class="w-40">请求时间</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-if="loading">
                <TableCell colspan="9" class="text-center py-8 text-muted-foreground">
                  加载中...
                </TableCell>
              </TableRow>
              <TableRow v-else-if="tableData.length === 0">
                <TableCell colspan="9" class="text-center py-8 text-muted-foreground">
                  暂无数据
                </TableCell>
              </TableRow>
              <TableRow v-for="row in tableData" :key="row.id">
                <TableCell>{{ row.id }}</TableCell>
                <TableCell class="font-mono text-xs">{{ row.requestId }}</TableCell>
                <TableCell class="max-w-48 truncate" :title="row.requestUrl">{{ row.requestUrl }}</TableCell>
                <TableCell>
                  <Badge :variant="getMethodVariant(row.requestMethod)">
                    {{ row.requestMethod }}
                  </Badge>
                </TableCell>
                <TableCell>{{ row.responseCode }}</TableCell>
                <TableCell>{{ row.executionTime }}</TableCell>
                <TableCell>{{ row.ipAddress }}</TableCell>
                <TableCell>
                  <Badge :variant="row.isBlocked ? 'destructive' : 'success'">
                    {{ row.isBlocked ? '是' : '否' }}
                  </Badge>
                </TableCell>
                <TableCell>{{ row.requestTime }}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>

        <div class="flex items-center justify-between mt-4">
          <div class="text-sm text-muted-foreground">
            共 {{ total }} 条记录
          </div>
          <div class="flex items-center gap-4">
            <div class="flex items-center gap-2">
              <span class="text-sm">每页</span>
              <Select v-model="queryParams.pageSize" @update:model-value="handleQuery">
                <SelectTrigger class="w-20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="20">20</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                  <SelectItem value="100">100</SelectItem>
                </SelectContent>
              </Select>
              <span class="text-sm">条</span>
            </div>
            <div class="flex items-center gap-2">
              <Button variant="outline" size="sm" :disabled="queryParams.pageNum === 1" @click="handlePageChange(1)">
                首页
              </Button>
              <Button variant="outline" size="sm" :disabled="queryParams.pageNum === 1" @click="handlePageChange(queryParams.pageNum - 1)">
                上一页
              </Button>
              <span class="text-sm">第 {{ queryParams.pageNum }} 页</span>
              <Button variant="outline" size="sm" :disabled="queryParams.pageNum * parseInt(queryParams.pageSize) >= total" @click="handlePageChange(queryParams.pageNum + 1)">
                下一页
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { Download } from 'lucide-vue-next'
import { toast } from 'sonner'
import { getApiLogPage, exportApiLog } from '@/api/audit'
import Card from '@/components/ui/card/Card.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import Label from '@/components/ui/label/Label.vue'
import Select from '@/components/ui/select/Select.vue'
import SelectTrigger from '@/components/ui/select/SelectTrigger.vue'
import SelectValue from '@/components/ui/select/SelectValue.vue'
import SelectContent from '@/components/ui/select/SelectContent.vue'
import SelectItem from '@/components/ui/select/SelectItem.vue'
import Table from '@/components/ui/table/Table.vue'
import TableHeader from '@/components/ui/table/TableHeader.vue'
import TableBody from '@/components/ui/table/TableBody.vue'
import TableRow from '@/components/ui/table/TableRow.vue'
import TableHead from '@/components/ui/table/TableHead.vue'
import TableCell from '@/components/ui/table/TableCell.vue'
import Badge from '@/components/ui/badge/Badge.vue'

const loading = ref(false)
const total = ref(0)

const queryParams = reactive({
  requestUrl: '',
  requestMethod: '',
  isBlocked: null as string | null,
  pageNum: 1,
  pageSize: '10',
})

const tableData = ref<any[]>([])

const handleQuery = async () => {
  loading.value = true
  try {
    const params = {
      ...queryParams,
      isBlocked: queryParams.isBlocked === 'true' ? true : queryParams.isBlocked === 'false' ? false : null,
      pageSize: parseInt(queryParams.pageSize),
    }
    const res = await getApiLogPage(params)
    if (res.code === 200) {
      tableData.value = res.data.records || []
      total.value = res.data.total || 0
    }
  } catch (error) {
    toast.error('查询失败')
  } finally {
    loading.value = false
  }
}

const resetQuery = () => {
  queryParams.requestUrl = ''
  queryParams.requestMethod = ''
  queryParams.isBlocked = null
  queryParams.pageNum = 1
  handleQuery()
}

const handlePageChange = (page: number) => {
  queryParams.pageNum = page
  handleQuery()
}

const handleExport = async () => {
  try {
    const res = await exportApiLog(queryParams)
    if (res.code === 200) {
      toast.success('导出成功')
    }
  } catch (error) {
    toast.error('导出失败')
  }
}

const getMethodVariant = (method: string) => {
  const map: Record<string, any> = {
    GET: 'default',
    POST: 'success',
    PUT: 'warning',
    DELETE: 'destructive',
  }
  return map[method] || 'secondary'
}

onMounted(() => {
  handleQuery()
})
</script>
