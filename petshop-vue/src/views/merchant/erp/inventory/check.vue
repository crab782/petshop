<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { toast } from 'sonner'
import { Plus, Eye } from 'lucide-vue-next'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import Button from '@/components/ui/button/Button.vue'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import Badge from '@/components/ui/badge/Badge.vue'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import Input from '@/components/ui/input/Input.vue'

interface CheckTask {
  id: string
  warehouse: string
  checkDate: string
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled'
  operator: string
  totalItems: number
  completedItems: number
}

const tasks = ref<CheckTask[]>([])
const createDialogVisible = ref(false)
const detailDialogVisible = ref(false)
const selectedTask = ref<CheckTask | null>(null)

const createForm = ref({
  warehouse: '',
  checkScope: 'all',
  operators: [] as string[],
  checkDate: ''
})

const loading = ref(false)

const statusMap: Record<string, { label: string; variant: 'default' | 'success' | 'warning' | 'destructive' | 'secondary' }> = {
  pending: { label: '待开始', variant: 'secondary' },
  in_progress: { label: '进行中', variant: 'warning' },
  completed: { label: '已完成', variant: 'success' },
  cancelled: { label: '已取消', variant: 'destructive' }
}

const fetchTasks = async () => {
  tasks.value = Array.from({ length: 10 }, (_, i) => ({
    id: `CP${new Date().getFullYear()}${String(i + 1).padStart(4, '0')}`,
    warehouse: ['主仓库', '分仓库 A', '分仓库 B'][Math.floor(Math.random() * 3)],
    checkDate: new Date(Date.now() - Math.floor(Math.random() * 10) * 86400000).toISOString().split('T')[0],
    status: ['pending', 'in_progress', 'completed', 'cancelled'][Math.floor(Math.random() * 4)] as any,
    operator: `操作员${String.fromCharCode(65 + Math.floor(Math.random() * 26))}`,
    totalItems: Math.floor(Math.random() * 100) + 20,
    completedItems: Math.floor(Math.random() * 80) + 10
  }))
}

const handleCreate = () => {
  createDialogVisible.value = true
}

const handleViewDetail = (row: CheckTask) => {
  selectedTask.value = row
  detailDialogVisible.value = true
}

const handleSubmitCreate = async () => {
  toast.success('盘点任务创建成功')
  createDialogVisible.value = false
  fetchTasks()
}

const handleExecute = (row: CheckTask) => {
  toast.info('进入盘点执行页面')
}

const handleExport = () => {
  toast.success('导出成功')
}

onMounted(() => {
  fetchTasks()
})
</script>

<template>
  <div class="p-6">
    <Card>
      <CardHeader>
        <div class="flex items-center justify-between">
          <CardTitle>库存盘点</CardTitle>
          <Button @click="handleCreate">
            <Plus class="w-4 h-4 mr-2" />
            创建盘点任务
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead class="w-[180px]">盘点单号</TableHead>
              <TableHead class="w-[120px]">仓库</TableHead>
              <TableHead class="w-[120px]">盘点日期</TableHead>
              <TableHead class="w-[120px]">操作人</TableHead>
              <TableHead class="w-[200px]">盘点进度</TableHead>
              <TableHead class="w-[120px]">状态</TableHead>
              <TableHead class="w-[220px]">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="row in tasks" :key="row.id">
              <TableCell class="font-medium">{{ row.id }}</TableCell>
              <TableCell>{{ row.warehouse }}</TableCell>
              <TableCell>{{ row.checkDate }}</TableCell>
              <TableCell>{{ row.operator }}</TableCell>
              <TableCell>
                <div class="flex items-center gap-2">
                  <div class="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      class="h-full bg-blue-500 rounded-full"
                      :style="{ width: `${row.totalItems > 0 ? (row.completedItems / row.totalItems) * 100 : 0}%` }"
                    ></div>
                  </div>
                  <span class="text-sm whitespace-nowrap">{{ row.completedItems }} / {{ row.totalItems }}</span>
                </div>
              </TableCell>
              <TableCell>
                <Badge :variant="statusMap[row.status].variant">
                  {{ statusMap[row.status].label }}
                </Badge>
              </TableCell>
              <TableCell>
                <div class="flex items-center gap-2">
                  <Button
                    v-if="row.status === 'in_progress'"
                    variant="default"
                    size="sm"
                    @click="handleExecute(row)"
                  >
                    执行盘点
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    @click="handleViewDetail(row)"
                  >
                    <Eye class="w-4 h-4 mr-1" />
                    详情
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </CardContent>
    </Card>

    <Dialog v-model:open="createDialogVisible">
      <DialogContent class="max-w-[600px]">
        <DialogHeader>
          <DialogTitle>创建盘点任务</DialogTitle>
        </DialogHeader>
        <div class="grid gap-4 py-4">
          <div class="grid grid-cols-4 items-center gap-4">
            <Label class="text-right">盘点仓库</Label>
            <Select v-model="createForm.warehouse">
              <SelectTrigger class="col-span-3">
                <SelectValue placeholder="请选择仓库" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="main">主仓库</SelectItem>
                <SelectItem value="sub_a">分仓库 A</SelectItem>
                <SelectItem value="sub_b">分仓库 B</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="grid grid-cols-4 items-center gap-4">
            <Label class="text-right">盘点范围</Label>
            <Select v-model="createForm.checkScope">
              <SelectTrigger class="col-span-3">
                <SelectValue placeholder="请选择盘点范围" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部商品</SelectItem>
                <SelectItem value="category">指定分类</SelectItem>
                <SelectItem value="product">指定商品</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="grid grid-cols-4 items-start gap-4">
            <Label class="text-right pt-2">盘点人员</Label>
            <div class="col-span-3 space-y-2">
              <div class="flex items-center gap-2">
                <Checkbox
                  id="zhangsan"
                  :checked="createForm.operators.includes('zhangsan')"
                  @update:checked="(checked: boolean) => {
                    if (checked) createForm.operators.push('zhangsan')
                    else createForm.operators = createForm.operators.filter(o => o !== 'zhangsan')
                  }"
                />
                <label for="zhangsan" class="text-sm">张三</label>
              </div>
              <div class="flex items-center gap-2">
                <Checkbox
                  id="lisi"
                  :checked="createForm.operators.includes('lisi')"
                  @update:checked="(checked: boolean) => {
                    if (checked) createForm.operators.push('lisi')
                    else createForm.operators = createForm.operators.filter(o => o !== 'lisi')
                  }"
                />
                <label for="lisi" class="text-sm">李四</label>
              </div>
              <div class="flex items-center gap-2">
                <Checkbox
                  id="wangwu"
                  :checked="createForm.operators.includes('wangwu')"
                  @update:checked="(checked: boolean) => {
                    if (checked) createForm.operators.push('wangwu')
                    else createForm.operators = createForm.operators.filter(o => o !== 'wangwu')
                  }"
                />
                <label for="wangwu" class="text-sm">王五</label>
              </div>
            </div>
          </div>
          <div class="grid grid-cols-4 items-center gap-4">
            <Label class="text-right">盘点日期</Label>
            <div class="col-span-3">
              <Input v-model="createForm.checkDate" type="date" />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="createDialogVisible = false">取消</Button>
          <Button @click="handleSubmitCreate">创建</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="detailDialogVisible" @update:open="(open: boolean) => { if (!open) selectedTask = null }">
      <DialogContent class="max-w-[800px]">
        <DialogHeader>
          <DialogTitle>盘点任务详情</DialogTitle>
        </DialogHeader>
        <div v-if="selectedTask" class="grid gap-4">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <span class="text-sm font-medium text-muted-foreground">盘点单号</span>
              <p class="mt-1">{{ selectedTask.id }}</p>
            </div>
            <div>
              <span class="text-sm font-medium text-muted-foreground">仓库</span>
              <p class="mt-1">{{ selectedTask.warehouse }}</p>
            </div>
            <div>
              <span class="text-sm font-medium text-muted-foreground">盘点日期</span>
              <p class="mt-1">{{ selectedTask.checkDate }}</p>
            </div>
            <div>
              <span class="text-sm font-medium text-muted-foreground">操作人</span>
              <p class="mt-1">{{ selectedTask.operator }}</p>
            </div>
            <div>
              <span class="text-sm font-medium text-muted-foreground">状态</span>
              <div class="mt-1">
                <Badge :variant="statusMap[selectedTask.status].variant">
                  {{ statusMap[selectedTask.status].label }}
                </Badge>
              </div>
            </div>
            <div>
              <span class="text-sm font-medium text-muted-foreground">盘点进度</span>
              <p class="mt-1">{{ selectedTask.completedItems }} / {{ selectedTask.totalItems }}</p>
            </div>
          </div>
          <div class="border-t pt-4">
            <h3 class="text-sm font-medium mb-3">盘点明细</h3>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>商品名称</TableHead>
                  <TableHead>系统库存</TableHead>
                  <TableHead>实际库存</TableHead>
                  <TableHead>差异</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell colspan="4" class="text-center text-muted-foreground">暂无盘点明细</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  </div>
</template>
