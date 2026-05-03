<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { toast } from 'sonner'
import { Search, Plus, Edit, Trash2, RefreshCw, Package } from 'lucide-vue-next'
import { getOutboundRecords, addOutboundRecord, updateOutboundRecord, deleteOutboundRecord } from '@/api/merchant/erp/inventory'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import dayjs from 'dayjs'

interface OutboundRecord {
  id: number
  productName: string
  quantity: number
  unit: string
  operatorName: string
  purpose: string
  outboundTime: string
  remark: string
}

const recordList = ref<OutboundRecord[]>([])
const loading = ref(false)
const searchQuery = ref('')
const page = ref(1)
const size = ref(10)
const total = ref(0)
const dialogVisible = ref(false)
const isEdit = ref(false)
const currentRecord = ref<OutboundRecord | null>(null)

const form = ref({
  productName: '',
  quantity: 0,
  unit: '件',
  purpose: '',
  remark: ''
})

const filteredRecords = computed(() => {
  if (!searchQuery.value) return recordList.value
  const query = searchQuery.value.toLowerCase()
  return recordList.value.filter(item =>
    item.productName.toLowerCase().includes(query) ||
    item.operatorName.toLowerCase().includes(query) ||
    item.purpose.toLowerCase().includes(query)
  )
})

const paginatedList = computed(() => {
  const start = (page.value - 1) * size.value
  return filteredRecords.value.slice(start, start + size.value)
})

const fetchRecords = async () => {
  loading.value = true
  try {
    const res = await getOutboundRecords()
    recordList.value = res || []
    total.value = recordList.value.length
  } catch (error) {
    console.error('获取出库记录失败:', error)
    toast.error('获取出库记录失败')
    recordList.value = []
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  page.value = 1
}

const handleAdd = () => {
  isEdit.value = false
  currentRecord.value = null
  form.value = {
    productName: '',
    quantity: 0,
    unit: '件',
    purpose: '',
    remark: ''
  }
  dialogVisible.value = true
}

const handleEdit = (row: OutboundRecord) => {
  isEdit.value = true
  currentRecord.value = row
  form.value = {
    productName: row.productName,
    quantity: row.quantity,
    unit: row.unit,
    purpose: row.purpose,
    remark: row.remark
  }
  dialogVisible.value = true
}

const handleDelete = async (row: OutboundRecord) => {
  try {
    await deleteOutboundRecord(row.id)
    toast.success('删除成功')
    fetchRecords()
  } catch (error) {
    console.error('删除失败:', error)
    toast.error('删除失败')
  }
}

const submitForm = async () => {
  try {
    if (isEdit.value && currentRecord.value) {
      await updateOutboundRecord(currentRecord.value.id, form.value)
      toast.success('更新成功')
    } else {
      await addOutboundRecord(form.value)
      toast.success('添加成功')
    }
    dialogVisible.value = false
    fetchRecords()
  } catch (error) {
    console.error('提交失败:', error)
    toast.error('操作失败')
  }
}

const closeDialog = () => {
  dialogVisible.value = false
  currentRecord.value = null
}

onMounted(() => {
  fetchRecords()
})
</script>

<template>
  <div class="p-6 space-y-6">
    <Card>
      <CardContent class="pt-6">
        <div class="flex justify-between items-center mb-4">
          <h3 class="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Package class="h-5 w-5 text-orange-500" />
            商品出库记录
          </h3>
          <Button @click="handleAdd">
            <Plus class="h-4 w-4 mr-2" />
            新增出库
          </Button>
        </div>

        <div class="flex gap-4 mb-4">
          <div class="relative flex-1">
            <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              v-model="searchQuery"
              placeholder="搜索商品名称、操作人..."
              class="pl-10"
              @keyup.enter="handleSearch"
            />
          </div>
          <Button variant="outline" @click="handleSearch">搜索</Button>
          <Button variant="outline" @click="fetchRecords">
            <RefreshCw class="h-4 w-4 mr-1" />
            刷新
          </Button>
        </div>

        <div class="border rounded-lg overflow-hidden">
          <table class="w-full">
            <thead class="bg-gray-50 border-b">
              <tr>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500 w-16">ID</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500">商品名称</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500 w-24">数量</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500 w-20">单位</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500 w-32">操作人</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500">用途</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500 w-44">出库时间</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500 w-40">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="paginatedList.length === 0 && !loading">
                <td colspan="8" class="px-4 py-8 text-center text-gray-500">暂无出库记录</td>
              </tr>
              <tr v-for="row in paginatedList" :key="row.id" class="border-b hover:bg-gray-50">
                <td class="px-4 py-3 text-sm text-gray-500">{{ row.id }}</td>
                <td class="px-4 py-3 text-sm">{{ row.productName }}</td>
                <td class="px-4 py-3 text-sm font-medium text-orange-600">{{ row.quantity }}</td>
                <td class="px-4 py-3 text-sm">{{ row.unit }}</td>
                <td class="px-4 py-3 text-sm">{{ row.operatorName }}</td>
                <td class="px-4 py-3 text-sm">{{ row.purpose }}</td>
                <td class="px-4 py-3 text-sm">{{ dayjs(row.outboundTime).format('YYYY-MM-DD HH:mm') }}</td>
                <td class="px-4 py-3">
                  <div class="flex gap-2">
                    <Button variant="outline" size="sm" @click="handleEdit(row)">
                      <Edit class="h-4 w-4 mr-1" />
                      编辑
                    </Button>
                    <Button variant="destructive" size="sm" @click="handleDelete(row)">
                      <Trash2 class="h-4 w-4 mr-1" />
                      删除
                    </Button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="flex justify-between items-center mt-4">
          <span class="text-sm text-gray-500">共 {{ total }} 条记录</span>
          <div class="flex gap-2">
            <Button variant="outline" size="sm" :disabled="page <= 1" @click="page--">上一页</Button>
            <span class="px-3 py-1 text-sm">{{ page }} / {{ Math.ceil(total / size) || 1 }}</span>
            <Button variant="outline" size="sm" :disabled="page >= Math.ceil(total / size)" @click="page++">下一页</Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog :open="dialogVisible" @update:open="dialogVisible = $event">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{{ isEdit ? '编辑出库记录' : '新增出库记录' }}</DialogTitle>
        </DialogHeader>
        <div class="space-y-4 py-4">
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">商品名称</label>
            <Input v-model="form.productName" placeholder="请输入商品名称" />
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <label class="text-sm font-medium text-gray-700">数量</label>
              <Input v-model.number="form.quantity" type="number" placeholder="请输入数量" />
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium text-gray-700">单位</label>
              <Input v-model="form.unit" placeholder="请输入单位" />
            </div>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">用途</label>
            <Input v-model="form.purpose" placeholder="请输入用途" />
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">备注</label>
            <textarea v-model="form.remark" placeholder="请输入备注" rows="3" class="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary"></textarea>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="closeDialog">取消</Button>
          <Button variant="default" @click="submitForm">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
