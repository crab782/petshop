<template>
  <div class="p-5">
    <Card>
      <CardHeader>
        <CardTitle class="font-bold">安全告警管理</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap gap-4 mb-4">
          <div class="flex items-center gap-2">
            <Label class="whitespace-nowrap">告警类型</Label>
            <Select v-model="queryParams.alertType">
              <SelectTrigger class="w-36">
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ABNORMAL_LOCATION">异地登录</SelectItem>
                <SelectItem value="FREQUENT_REQUEST">频繁请求</SelectItem>
                <SelectItem value="ABNORMAL_OPERATION">异常操作</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex items-center gap-2">
            <Label class="whitespace-nowrap">告警级别</Label>
            <Select v-model="queryParams.alertLevel">
              <SelectTrigger class="w-32">
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="LOW">低</SelectItem>
                <SelectItem value="MEDIUM">中</SelectItem>
                <SelectItem value="HIGH">高</SelectItem>
                <SelectItem value="CRITICAL">严重</SelectItem>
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
                <SelectItem value="PENDING">待处理</SelectItem>
                <SelectItem value="PROCESSING">处理中</SelectItem>
                <SelectItem value="RESOLVED">已解决</SelectItem>
                <SelectItem value="IGNORED">已忽略</SelectItem>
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
                <TableHead class="w-32">类型</TableHead>
                <TableHead class="w-20">级别</TableHead>
                <TableHead class="min-w-48">标题</TableHead>
                <TableHead class="w-24">状态</TableHead>
                <TableHead class="w-40">时间</TableHead>
                <TableHead class="w-48">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-if="loading">
                <TableCell colspan="7" class="text-center py-8 text-muted-foreground">
                  加载中...
                </TableCell>
              </TableRow>
              <TableRow v-else-if="tableData.length === 0">
                <TableCell colspan="7" class="text-center py-8 text-muted-foreground">
                  暂无数据
                </TableCell>
              </TableRow>
              <TableRow v-for="row in tableData" :key="row.id">
                <TableCell>{{ row.id }}</TableCell>
                <TableCell>{{ row.alertType }}</TableCell>
                <TableCell>
                  <Badge :variant="getLevelVariant(row.alertLevel)">{{ row.alertLevel }}</Badge>
                </TableCell>
                <TableCell>{{ row.alertTitle }}</TableCell>
                <TableCell>
                  <Badge :variant="getStatusVariant(row.status)">{{ row.status }}</Badge>
                </TableCell>
                <TableCell>{{ row.createdAt }}</TableCell>
                <TableCell>
                  <div class="flex gap-2">
                    <Button size="sm" variant="outline" @click="handleDetail(row)">详情</Button>
                    <Button v-if="row.status === 'PENDING'" size="sm" variant="default" @click="handleProcess(row)">
                      处理
                    </Button>
                    <Button v-if="row.status === 'PENDING'" size="sm" variant="secondary" @click="handleIgnore(row)">
                      忽略
                    </Button>
                  </div>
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

    <Dialog :open="detailDialogOpen" @update:open="detailDialogOpen = $event">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>告警详情</DialogTitle>
        </DialogHeader>
        <div class="p-4 bg-muted rounded-md text-sm">
          {{ currentAlert?.alertContent || '暂无详情' }}
        </div>
        <DialogFooter>
          <Button @click="detailDialogOpen = false">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog :open="processDialogOpen" @update:open="processDialogOpen = $event">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>处理告警</DialogTitle>
          <DialogDescription>请输入处理结果</DialogDescription>
        </DialogHeader>
        <textarea
          v-model="processResult"
          class="w-full h-24 p-2 border rounded-md resize-none"
          placeholder="请输入处理结果..."
        ></textarea>
        <DialogFooter>
          <Button variant="outline" @click="processDialogOpen = false">取消</Button>
          <Button @click="confirmProcess">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog :open="ignoreDialogOpen" @update:open="ignoreDialogOpen = $event">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>确认忽略</DialogTitle>
          <DialogDescription>确定要忽略此告警吗？</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" @click="ignoreDialogOpen = false">取消</Button>
          <Button variant="destructive" @click="confirmIgnore">确定忽略</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { toast } from 'sonner'
import { getSecurityAlertPage, handleSecurityAlert, ignoreSecurityAlert } from '@/api/audit'
import Card from '@/components/ui/card/Card.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import Button from '@/components/ui/button/Button.vue'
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
const total = ref(0)
const detailDialogOpen = ref(false)
const processDialogOpen = ref(false)
const ignoreDialogOpen = ref(false)
const currentAlert = ref<any>(null)
const processResult = ref('')

const queryParams = reactive({
  alertType: '',
  alertLevel: '',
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
    const res = await getSecurityAlertPage(params)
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
  queryParams.alertType = ''
  queryParams.alertLevel = ''
  queryParams.status = ''
  queryParams.pageNum = 1
  handleQuery()
}

const handlePageChange = (page: number) => {
  queryParams.pageNum = page
  handleQuery()
}

const getLevelVariant = (level: string) => {
  const map: Record<string, any> = { LOW: 'secondary', MEDIUM: 'warning', HIGH: 'destructive', CRITICAL: 'destructive' }
  return map[level] || 'secondary'
}

const getStatusVariant = (status: string) => {
  const map: Record<string, any> = { PENDING: 'warning', PROCESSING: 'default', RESOLVED: 'success', IGNORED: 'secondary' }
  return map[status] || 'secondary'
}

const handleDetail = (row: any) => {
  currentAlert.value = row
  detailDialogOpen.value = true
}

const handleProcess = (row: any) => {
  currentAlert.value = row
  processResult.value = ''
  processDialogOpen.value = true
}

const confirmProcess = async () => {
  if (!currentAlert.value) return
  try {
    await handleSecurityAlert(currentAlert.value.id, processResult.value)
    toast.success('处理成功')
    processDialogOpen.value = false
    handleQuery()
  } catch (error) {
    toast.error('处理失败')
  }
}

const handleIgnore = (row: any) => {
  currentAlert.value = row
  ignoreDialogOpen.value = true
}

const confirmIgnore = async () => {
  if (!currentAlert.value) return
  try {
    await ignoreSecurityAlert(currentAlert.value.id)
    toast.success('忽略成功')
    ignoreDialogOpen.value = false
    handleQuery()
  } catch (error) {
    toast.error('忽略失败')
  }
}

onMounted(() => {
  handleQuery()
})
</script>
