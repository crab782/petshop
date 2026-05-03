<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { toast } from 'sonner'
import { Plus, Eye, Check, X } from 'lucide-vue-next'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import Button from '@/components/ui/button/Button.vue'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import Badge from '@/components/ui/badge/Badge.vue'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

interface TransferOrder {
  id: string
  fromWarehouse: string
  toWarehouse: string
  status: 'pending' | 'approved' | 'in_transfer' | 'completed' | 'rejected'
  createTime: string
  operator: string
  totalItems: number
}

const orders = ref<TransferOrder[]>([])
const createDialogVisible = ref(false)
const selectedOrder = ref<TransferOrder | null>(null)

const createForm = ref({
  fromWarehouse: '',
  toWarehouse: '',
  products: [] as Array<{ id: number; name: string; quantity: number }>
})

const loading = ref(false)

const statusMap: Record<string, { label: string; variant: 'default' | 'success' | 'warning' | 'destructive' | 'secondary' }> = {
  pending: { label: '待审批', variant: 'warning' },
  approved: { label: '已审批', variant: 'success' },
  in_transfer: { label: '调拨中', variant: 'default' },
  completed: { label: '已完成', variant: 'secondary' },
  rejected: { label: '已拒绝', variant: 'destructive' }
}

const fetchOrders = async () => {
  orders.value = Array.from({ length: 10 }, (_, i) => ({
    id: `DB${new Date().getFullYear()}${String(i + 1).padStart(4, '0')}`,
    fromWarehouse: ['主仓库', '分仓库 A', '分仓库 B'][Math.floor(Math.random() * 3)],
    toWarehouse: ['主仓库', '分仓库 A', '分仓库 B'][Math.floor(Math.random() * 3)],
    status: ['pending', 'approved', 'in_transfer', 'completed', 'rejected'][Math.floor(Math.random() * 5)] as any,
    createTime: new Date(Date.now() - Math.floor(Math.random() * 10) * 86400000).toISOString().split('T')[0],
    operator: `操作员${String.fromCharCode(65 + Math.floor(Math.random() * 26))}`,
    totalItems: Math.floor(Math.random() * 20) + 1
  }))
}

const handleCreate = () => {
  createDialogVisible.value = true
}

const handleApprove = (row: TransferOrder, approve: boolean) => {
  toast.success(approve ? '审批通过' : '已拒绝')
  fetchOrders()
}

const handleSubmitCreate = () => {
  toast.success('调拨申请提交成功')
  createDialogVisible.value = false
  fetchOrders()
}

onMounted(() => {
  fetchOrders()
})
</script>

<template>
  <div class="p-6">
    <Card>
      <CardHeader>
        <div class="flex items-center justify-between">
          <CardTitle>库存调拨</CardTitle>
          <Button @click="handleCreate">
            <Plus class="w-4 h-4 mr-2" />
            创建调拨申请
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead class="w-[180px]">调拨单号</TableHead>
              <TableHead class="w-[120px]">调出仓库</TableHead>
              <TableHead class="w-[120px]">调入仓库</TableHead>
              <TableHead class="w-[120px]">创建时间</TableHead>
              <TableHead class="w-[100px]">操作人</TableHead>
              <TableHead class="w-[100px]">商品数量</TableHead>
              <TableHead class="w-[120px]">状态</TableHead>
              <TableHead class="w-[220px]">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="row in orders" :key="row.id">
              <TableCell class="font-medium">{{ row.id }}</TableCell>
              <TableCell>{{ row.fromWarehouse }}</TableCell>
              <TableCell>{{ row.toWarehouse }}</TableCell>
              <TableCell>{{ row.createTime }}</TableCell>
              <TableCell>{{ row.operator }}</TableCell>
              <TableCell>{{ row.totalItems }} 项</TableCell>
              <TableCell>
                <Badge :variant="statusMap[row.status].variant">
                  {{ statusMap[row.status].label }}
                </Badge>
              </TableCell>
              <TableCell>
                <div class="flex items-center gap-2">
                  <Button
                    v-if="row.status === 'pending'"
                    variant="success"
                    size="sm"
                    @click="handleApprove(row, true)"
                  >
                    <Check class="w-4 h-4 mr-1" />
                    通过
                  </Button>
                  <Button
                    v-if="row.status === 'pending'"
                    variant="destructive"
                    size="sm"
                    @click="handleApprove(row, false)"
                  >
                    拒绝
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    @click="selectedOrder = row"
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
      <DialogContent class="max-w-[700px]">
        <DialogHeader>
          <DialogTitle>创建调拨申请</DialogTitle>
        </DialogHeader>
        <div class="grid gap-4 py-4">
          <div class="grid grid-cols-4 items-center gap-4">
            <label class="text-right text-sm font-medium">调出仓库</label>
            <Select v-model="createForm.fromWarehouse">
              <SelectTrigger class="col-span-3">
                <SelectValue placeholder="请选择调出仓库" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="main">主仓库</SelectItem>
                <SelectItem value="sub_a">分仓库 A</SelectItem>
                <SelectItem value="sub_b">分仓库 B</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="grid grid-cols-4 items-center gap-4">
            <label class="text-right text-sm font-medium">调入仓库</label>
            <Select v-model="createForm.toWarehouse">
              <SelectTrigger class="col-span-3">
                <SelectValue placeholder="请选择调入仓库" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="main">主仓库</SelectItem>
                <SelectItem value="sub_a">分仓库 A</SelectItem>
                <SelectItem value="sub_b">分仓库 B</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="grid grid-cols-4 items-start gap-4">
            <label class="text-right text-sm font-medium pt-2">调拨商品</label>
            <div class="col-span-3">
              <Table class="mb-4">
                <TableHeader>
                  <TableRow>
                    <TableHead>商品名称</TableHead>
                    <TableHead class="w-[150px]">调拨数量</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow v-for="(product, index) in createForm.products" :key="index">
                    <TableCell>{{ product.name }}</TableCell>
                    <TableCell>
                      <input
                        v-model="product.quantity"
                        type="number"
                        min="1"
                        class="w-[120px] px-3 py-2 border rounded-md"
                      />
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
              <Button size="sm" @click="createForm.products.push({ id: Date.now(), name: '新商品', quantity: 1 })">
                <Plus class="w-4 h-4 mr-1" />
                添加商品
              </Button>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="createDialogVisible = false">取消</Button>
          <Button @click="handleSubmitCreate">提交</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="!!selectedOrder" @update:open="(open: boolean) => { if (!open) selectedOrder = null }">
      <DialogContent class="max-w-[800px]">
        <DialogHeader>
          <DialogTitle>调拨单详情</DialogTitle>
        </DialogHeader>
        <div v-if="selectedOrder" class="grid gap-4">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <span class="text-sm font-medium text-muted-foreground">调拨单号</span>
              <p class="mt-1">{{ selectedOrder.id }}</p>
            </div>
            <div>
              <span class="text-sm font-medium text-muted-foreground">调出仓库</span>
              <p class="mt-1">{{ selectedOrder.fromWarehouse }}</p>
            </div>
            <div>
              <span class="text-sm font-medium text-muted-foreground">调入仓库</span>
              <p class="mt-1">{{ selectedOrder.toWarehouse }}</p>
            </div>
            <div>
              <span class="text-sm font-medium text-muted-foreground">创建时间</span>
              <p class="mt-1">{{ selectedOrder.createTime }}</p>
            </div>
            <div>
              <span class="text-sm font-medium text-muted-foreground">操作人</span>
              <p class="mt-1">{{ selectedOrder.operator }}</p>
            </div>
            <div>
              <span class="text-sm font-medium text-muted-foreground">状态</span>
              <div class="mt-1">
                <Badge :variant="statusMap[selectedOrder.status].variant">
                  {{ statusMap[selectedOrder.status].label }}
                </Badge>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  </div>
</template>
