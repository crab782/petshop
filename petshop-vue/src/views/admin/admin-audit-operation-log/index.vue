<template>
  <div class="p-5">
    <Card>
      <CardHeader>
        <div class="flex justify-between items-center">
          <CardTitle class="font-bold">操作日志</CardTitle>
          <Button variant="secondary" @click="handleExport">
            <Download class="w-4 h-4 mr-2" />
            导出
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap gap-4 mb-4">
          <div class="flex items-center gap-2">
            <Label class="whitespace-nowrap">操作人员</Label>
            <Input v-model="queryParams.operatorName" placeholder="请输入操作人员" class="w-40" />
          </div>
          <div class="flex items-center gap-2">
            <Label class="whitespace-nowrap">操作模块</Label>
            <Select v-model="queryParams.operationModule">
              <SelectTrigger class="w-32">
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="USER">用户管理</SelectItem>
                <SelectItem value="MERCHANT">商家管理</SelectItem>
                <SelectItem value="PRODUCT">商品管理</SelectItem>
                <SelectItem value="SERVICE">服务管理</SelectItem>
                <SelectItem value="ORDER">订单管理</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex items-center gap-2">
            <Label class="whitespace-nowrap">操作类型</Label>
            <Select v-model="queryParams.operationType">
              <SelectTrigger class="w-32">
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="CREATE">创建</SelectItem>
                <SelectItem value="UPDATE">修改</SelectItem>
                <SelectItem value="DELETE">删除</SelectItem>
                <SelectItem value="QUERY">查询</SelectItem>
                <SelectItem value="EXPORT">导出</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex items-center gap-2">
            <Label class="whitespace-nowrap">状态</Label>
            <Select v-model="queryParams.status">
              <SelectTrigger class="w-32">
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="success">成功</SelectItem>
                <SelectItem value="failure">失败</SelectItem>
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
                <TableHead class="w-28">操作人员</TableHead>
                <TableHead class="w-28">模块</TableHead>
                <TableHead class="w-24">类型</TableHead>
                <TableHead class="min-w-48">描述</TableHead>
                <TableHead class="w-32">IP 地址</TableHead>
                <TableHead class="w-20">状态</TableHead>
                <TableHead class="w-20">耗时 (ms)</TableHead>
                <TableHead class="w-40">操作时间</TableHead>
                <TableHead class="w-24">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-if="loading">
                <TableCell colspan="10" class="text-center py-8 text-muted-foreground">
                  加载中...
                </TableCell>
              </TableRow>
              <TableRow v-else-if="tableData.length === 0">
                <TableCell colspan="10" class="text-center py-8 text-muted-foreground">
                  暂无数据
                </TableCell>
              </TableRow>
              <TableRow v-for="row in tableData" :key="row.id">
                <TableCell>{{ row.id }}</TableCell>
                <TableCell>{{ row.operatorName }}</TableCell>
                <TableCell>{{ row.operationModule }}</TableCell>
                <TableCell>{{ row.operationType }}</TableCell>
                <TableCell class="max-w-48 truncate" :title="row.operationDescription">{{ row.operationDescription }}</TableCell>
                <TableCell>{{ row.ipAddress }}</TableCell>
                <TableCell>
                  <Badge :variant="row.status === 'success' ? 'success' : 'destructive'">
                    {{ row.status === 'success' ? '成功' : '失败' }}
                  </Badge>
                </TableCell>
                <TableCell>{{ row.executionTime }}</TableCell>
                <TableCell>{{ row.createdAt }}</TableCell>
                <TableCell>
                  <Button size="sm" variant="outline" @click="handleDetail(row)">详情</Button>
                </TableCell>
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

    <Dialog :open="detailVisible" @update:open="detailVisible = $event">
      <DialogContent class="max-w-2xl">
        <DialogHeader>
          <DialogTitle>操作日志详情</DialogTitle>
        </DialogHeader>
        <div v-if="currentRow" class="grid grid-cols-2 gap-4">
          <div class="space-y-1">
            <Label class="text-muted-foreground">操作人员</Label>
            <div class="text-sm">{{ currentRow.operatorName }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">操作模块</Label>
            <div class="text-sm">{{ currentRow.operationModule }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">操作类型</Label>
            <div class="text-sm">{{ currentRow.operationType }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">请求 URL</Label>
            <div class="text-sm break-all">{{ currentRow.requestUrl }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">请求方法</Label>
            <div class="text-sm">{{ currentRow.requestMethod }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">IP 地址</Label>
            <div class="text-sm">{{ currentRow.ipAddress }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">状态</Label>
            <div class="text-sm">{{ currentRow.status }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">耗时</Label>
            <div class="text-sm">{{ currentRow.executionTime }}ms</div>
          </div>
          <div class="space-y-1 col-span-2">
            <Label class="text-muted-foreground">操作描述</Label>
            <div class="text-sm">{{ currentRow.operationDescription }}</div>
          </div>
          <div class="space-y-1 col-span-2">
            <Label class="text-muted-foreground">请求参数</Label>
            <textarea
              :value="currentRow.requestParams"
              readonly
              class="w-full h-32 p-2 text-sm border rounded-md bg-muted resize-none"
            ></textarea>
          </div>
        </div>
        <DialogFooter>
          <Button @click="detailVisible = false">关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { Download } from 'lucide-vue-next'
import { toast } from 'sonner'
import { getOperationLogPage, exportOperationLog } from '@/api/audit'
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

const loading = ref(false)
const detailVisible = ref(false)
const total = ref(0)
const currentRow = ref<any>(null)

const queryParams = reactive({
  operatorName: '',
  operationModule: '',
  operationType: '',
  status: '',
  pageNum: 1,
  pageSize: '10',
})

const tableData = ref<any[]>([])

const handleQuery = async () => {
  loading.value = true
  try {
    const params = {
      ...queryParams,
      pageSize: parseInt(queryParams.pageSize),
    }
    const res = await getOperationLogPage(params)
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
  queryParams.operatorName = ''
  queryParams.operationModule = ''
  queryParams.operationType = ''
  queryParams.status = ''
  queryParams.pageNum = 1
  handleQuery()
}

const handlePageChange = (page: number) => {
  queryParams.pageNum = page
  handleQuery()
}

const handleExport = async () => {
  try {
    const res = await exportOperationLog(queryParams)
    if (res.code === 200) {
      toast.success('导出成功')
    }
  } catch (error) {
    toast.error('导出失败')
  }
}

const handleDetail = (row: any) => {
  currentRow.value = row
  detailVisible.value = true
}

onMounted(() => {
  handleQuery()
})
</script>
