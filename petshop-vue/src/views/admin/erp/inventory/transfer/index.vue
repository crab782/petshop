<template>
  <div class="p-5">
    <Card>
      <template #header>
        <div class="flex justify-between items-center">
          <span class="text-lg font-semibold">库存调拨管理</span>
          <Button @click="handleCreate">
            <Plus class="w-4 h-4 mr-2" />
            创建调拨单
          </Button>
        </div>
      </template>

      <div class="overflow-x-auto">
        <table class="w-full border-collapse">
          <thead>
            <tr class="bg-muted/50">
              <th class="px-4 py-3 text-left text-sm font-medium border-b">调拨单号</th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">调出仓库</th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">调入仓库</th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">商品名称</th>
              <th class="px-4 py-3 text-center text-sm font-medium border-b">调拨数量</th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">申请日期</th>
              <th class="px-4 py-3 text-center text-sm font-medium border-b">状态</th>
              <th class="px-4 py-3 text-left text-sm font-medium border-b">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td colspan="8" class="px-4 py-8 text-center text-muted-foreground">
                <div class="flex items-center justify-center">
                  <svg class="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" fill="none" />
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  加载中...
                </div>
              </td>
            </tr>
            <tr v-else-if="tableData.length === 0">
              <td colspan="8" class="px-4 py-8 text-center text-muted-foreground">暂无数据</td>
            </tr>
            <tr v-else v-for="row in tableData" :key="row.id" class="hover:bg-muted/30 transition-colors">
              <td class="px-4 py-3 text-sm border-b">{{ row.transferNo }}</td>
              <td class="px-4 py-3 text-sm border-b">{{ row.fromWarehouse }}</td>
              <td class="px-4 py-3 text-sm border-b">{{ row.toWarehouse }}</td>
              <td class="px-4 py-3 text-sm border-b">{{ row.productName }}</td>
              <td class="px-4 py-3 text-sm text-center border-b">{{ row.quantity }}</td>
              <td class="px-4 py-3 text-sm border-b">{{ row.applyDate }}</td>
              <td class="px-4 py-3 text-sm text-center border-b">
                <Badge v-if="row.status === 'pending'" variant="secondary">待审核</Badge>
                <Badge v-else-if="row.status === 'approved'" variant="default">已完成</Badge>
                <Badge v-else variant="outline">已取消</Badge>
              </td>
              <td class="px-4 py-3 text-sm border-b">
                <div class="flex gap-2">
                  <Button variant="ghost" size="sm" @click="handleViewDetail(row)">详情</Button>
                  <Button v-if="row.status === 'pending'" variant="ghost" size="sm" class="text-green-600 hover:text-green-700" @click="handleApprove(row)">审核</Button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="flex items-center justify-between mt-4 pt-4 border-t">
        <div class="text-sm text-muted-foreground">
          共 {{ pagination.total }} 条记录
        </div>
        <div class="flex items-center gap-2">
          <select v-model="pagination.size" class="h-9 rounded-md border border-input bg-background px-3 text-sm" @change="fetchData">
            <option :value="10">10条/页</option>
            <option :value="20">20条/页</option>
            <option :value="50">50条/页</option>
            <option :value="100">100条/页</option>
          </select>
          <div class="flex gap-1">
            <Button variant="outline" size="sm" :disabled="pagination.page <= 1" @click="pagination.page--; fetchData()">上一页</Button>
            <Button variant="outline" size="sm" :disabled="pagination.page * pagination.size >= pagination.total" @click="pagination.page++; fetchData()">下一页</Button>
          </div>
        </div>
      </div>
    </Card>

    <Dialog v-model:open="dialogVisible">
      <DialogContent class="max-w-2xl">
        <DialogHeader>
          <DialogTitle>库存调拨详情</DialogTitle>
        </DialogHeader>
        <div class="grid grid-cols-2 gap-4">
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">调拨单号</label>
            <p class="text-sm font-medium">{{ currentTransfer.transferNo }}</p>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">申请日期</label>
            <p class="text-sm font-medium">{{ currentTransfer.applyDate }}</p>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">调出仓库</label>
            <p class="text-sm font-medium">{{ currentTransfer.fromWarehouse }}</p>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">调入仓库</label>
            <p class="text-sm font-medium">{{ currentTransfer.toWarehouse }}</p>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">商品名称</label>
            <p class="text-sm font-medium">{{ currentTransfer.productName }}</p>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">调拨数量</label>
            <p class="text-sm font-medium">{{ currentTransfer.quantity }}</p>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">状态</label>
            <p>
              <Badge v-if="currentTransfer.status === 'pending'" variant="secondary">待审核</Badge>
              <Badge v-else-if="currentTransfer.status === 'approved'" variant="default">已完成</Badge>
              <Badge v-else variant="outline">已取消</Badge>
            </p>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">备注</label>
            <p class="text-sm font-medium">{{ currentTransfer.remark || '-' }}</p>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="dialogVisible = false">关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { toast } from 'sonner'
import { Plus } from 'lucide-vue-next'
import { getInventoryTransferList, approveTransfer } from '@/api/erp/inventory-transfer'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'

const searchForm = reactive({ transferNo: '', status: '', dateRange: [] })
const tableData = ref([])
const loading = ref(false)
const pagination = reactive({ page: 1, size: 10, total: 0 })
const dialogVisible = ref(false)
const currentTransfer = ref({ transferNo: '', fromWarehouse: '', toWarehouse: '', productName: '', quantity: 0, applyDate: '', status: '', remark: '' })

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getInventoryTransferList({ page: pagination.page, size: pagination.size, ...searchForm })
    if (res.code === 0) {
      tableData.value = res.data.records
      pagination.total = res.data.total
    }
  } catch (error) {
    toast.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

const handleApprove = async (row: any) => {
  try {
    const res = await approveTransfer({ id: row.id })
    if (res.code === 0) {
      toast.success('审核成功')
      fetchData()
    }
  } catch (error) {
    toast.error('审核失败')
  }
}

const handleCreate = () => { toast.info('创建调拨单功能待实现') }
const handleViewDetail = (row: any) => { currentTransfer.value = { ...row }; dialogVisible.value = true }

onMounted(() => { fetchData() })
</script>
