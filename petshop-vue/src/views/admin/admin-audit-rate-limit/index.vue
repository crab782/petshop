<template>
  <div class="p-5">
    <Card>
      <CardHeader>
        <div class="flex justify-between items-center">
          <CardTitle class="font-bold">限流配置管理</CardTitle>
          <Button @click="handleAdd">
            <Plus class="w-4 h-4 mr-2" />
            添加
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap gap-4 mb-4">
          <div class="flex items-center gap-2">
            <Label class="whitespace-nowrap">规则名称</Label>
            <Input v-model="queryParams.ruleName" placeholder="请输入规则名称" class="w-48" />
          </div>
          <div class="flex items-center gap-2">
            <Label class="whitespace-nowrap">规则类型</Label>
            <Select v-model="queryParams.ruleType">
              <SelectTrigger class="w-32">
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="API">API 限流</SelectItem>
                <SelectItem value="IP">IP 限流</SelectItem>
                <SelectItem value="USER">用户限流</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex items-center gap-2">
            <Label class="whitespace-nowrap">状态</Label>
            <Select v-model="queryParams.enabled">
              <SelectTrigger class="w-32">
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="true">启用</SelectItem>
                <SelectItem value="false">禁用</SelectItem>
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
                <TableHead class="w-36">规则名称</TableHead>
                <TableHead class="w-24">类型</TableHead>
                <TableHead class="min-w-36">API 路径</TableHead>
                <TableHead class="w-24">时间窗口 (秒)</TableHead>
                <TableHead class="w-20">限制次数</TableHead>
                <TableHead class="w-24">动作</TableHead>
                <TableHead class="w-20">状态</TableHead>
                <TableHead class="w-20">优先级</TableHead>
                <TableHead class="w-36">操作</TableHead>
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
                <TableCell>{{ row.ruleName }}</TableCell>
                <TableCell>{{ row.ruleType }}</TableCell>
                <TableCell class="max-w-48 truncate" :title="row.apiPattern">{{ row.apiPattern }}</TableCell>
                <TableCell>{{ row.limitWindow }}</TableCell>
                <TableCell>{{ row.limitCount }}</TableCell>
                <TableCell>{{ row.limitAction }}</TableCell>
                <TableCell>
                  <Switch :model-value="row.enabled" @update:model-value="toggleStatus(row, $event)" />
                </TableCell>
                <TableCell>{{ row.priority }}</TableCell>
                <TableCell>
                  <div class="flex gap-2">
                    <Button size="sm" variant="outline" @click="handleEdit(row)">编辑</Button>
                    <Button size="sm" variant="destructive" @click="handleDelete(row)">删除</Button>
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
              <Button variant="outline" size="sm" :disabled="queryParams.pageNum * queryParams.pageSize >= total" @click="handlePageChange(queryParams.pageNum + 1)">
                下一页
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog :open="deleteDialogOpen" @update:open="deleteDialogOpen = $event">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>确认删除</DialogTitle>
          <DialogDescription>确定要删除此限流配置吗？此操作不可撤销。</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" @click="deleteDialogOpen = false">取消</Button>
          <Button variant="destructive" @click="confirmDelete">确定删除</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { Plus } from 'lucide-vue-next'
import { toast } from 'sonner'
import { getRateLimitConfigPage, toggleRateLimitConfig, deleteRateLimitConfig } from '@/api/audit'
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
import Switch from '@/components/ui/switch/Switch.vue'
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
const deleteDialogOpen = ref(false)
const rowToDelete = ref<any>(null)

const queryParams = reactive({
  ruleName: '',
  ruleType: '',
  enabled: null as string | null,
  pageNum: 1,
  pageSize: '10',
})

const tableData = ref<any[]>([])

const handleQuery = async () => {
  loading.value = true
  try {
    const params = {
      ...queryParams,
      enabled: queryParams.enabled === 'true' ? true : queryParams.enabled === 'false' ? false : null,
      pageSize: parseInt(queryParams.pageSize),
    }
    const res = await getRateLimitConfigPage(params)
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
  queryParams.ruleName = ''
  queryParams.ruleType = ''
  queryParams.enabled = null
  queryParams.pageNum = 1
  handleQuery()
}

const handlePageChange = (page: number) => {
  queryParams.pageNum = page
  handleQuery()
}

const toggleStatus = async (row: any, value: boolean) => {
  try {
    await toggleRateLimitConfig(row.id, value)
    row.enabled = value
    toast.success('操作成功')
  } catch (error) {
    toast.error('操作失败')
  }
}

const handleAdd = () => {
  toast.info('添加功能待实现')
}

const handleEdit = (row: any) => {
  toast.info('编辑功能待实现')
}

const handleDelete = (row: any) => {
  rowToDelete.value = row
  deleteDialogOpen.value = true
}

const confirmDelete = async () => {
  if (!rowToDelete.value) return
  try {
    await deleteRateLimitConfig(rowToDelete.value.id)
    toast.success('删除成功')
    deleteDialogOpen.value = false
    handleQuery()
  } catch (error) {
    toast.error('删除失败')
  }
}

onMounted(() => {
  handleQuery()
})
</script>
