<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { toast } from 'sonner'
import { Search, Plus, Edit, Trash2, RefreshCw, FileText } from 'lucide-vue-next'
import { getInventoryLedgers, addInventoryLedger, updateInventoryLedger, deleteInventoryLedger } from '@/api/merchant/erp/inventory'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import dayjs from 'dayjs'

interface Ledger {
  id: number
  productName: string
  type: 'in' | 'out'
  quantity: number
  operatorName: string
  remark: string
  createTime: string
}

const ledgerList = ref<Ledger[]>([])
const loading = ref(false)
const searchQuery = ref('')
const filterType = ref('')
const page = ref(1)
const size = ref(10)
const total = ref(0)
const dialogVisible = ref(false)
const isEdit = ref(false)
const currentLedger = ref<Ledger | null>(null)
const formRef = ref()

const form = ref({
  productName: '',
  type: 'in' as 'in' | 'out',
  quantity: 0,
  remark: ''
})

const formRules = {
  productName: [
    { required: true, message: '请输入产品名称', trigger: 'blur' }
  ],
  type: [
    { required: true, message: '请选择类型', trigger: 'change' }
  ],
  quantity: [
    { required: true, message: '请输入数量', trigger: 'blur' },
    { type: 'number', min: 1, message: '数量必须大于0', trigger: 'blur' }
  ]
}

const filteredLedgerList = computed(() => {
  let list = ledgerList.value
  
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    list = list.filter(item =>
      item.productName.toLowerCase().includes(query) ||
      item.operatorName.toLowerCase().includes(query) ||
      item.remark.toLowerCase().includes(query)
    )
  }
  
  if (filterType.value) {
    list = list.filter(item => item.type === filterType.value)
  }
  
  return list
})

const paginatedList = computed(() => {
  const start = (page.value - 1) * size.value
  return filteredLedgerList.value.slice(start, start + size.value)
})

const fetchLedgerList = async () => {
  loading.value = true
  try {
    const res = await getInventoryLedgers()
    ledgerList.value = res || []
    total.value = ledgerList.value.length
  } catch (error) {
    console.error('获取库存台账失败:', error)
    toast.error('获取库存台账失败，请稍后重试')
    ledgerList.value = []
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  page.value = 1
}

const handleAdd = () => {
  isEdit.value = false
  currentLedger.value = null
  form.value = {
    productName: '',
    type: 'in',
    quantity: 0,
    remark: ''
  }
  dialogVisible.value = true
}

const handleEdit = (row: Ledger) => {
  isEdit.value = true
  currentLedger.value = row
  form.value = {
    productName: row.productName,
    type: row.type,
    quantity: row.quantity,
    remark: row.remark
  }
  dialogVisible.value = true
}

const handleDelete = async (row: Ledger) => {
  try {
    await deleteInventoryLedger(row.id)
    toast.success('删除成功')
    fetchLedgerList()
  } catch (error) {
    console.error('删除失败:', error)
    toast.error('删除失败，请稍后重试')
  }
}

const submitForm = async () => {
  try {
    if (isEdit.value && currentLedger.value) {
      await updateInventoryLedger(currentLedger.value.id, form.value)
      toast.success('更新成功')
    } else {
      await addInventoryLedger(form.value)
      toast.success('添加成功')
    }
    dialogVisible.value = false
    fetchLedgerList()
  } catch (error) {
    console.error('提交失败:', error)
    toast.error('操作失败，请稍后重试')
  }
}

const closeDialog = () => {
  dialogVisible.value = false
  currentLedger.value = null
}

const getTypeLabel = (type: string) => {
  return type === 'in' ? '入库' : '出库'
}

const getTypeColor = (type: string) => {
  return type === 'in' 
    ? { bg: 'bg-green-100', text: 'text-green-800' } 
    : { bg: 'bg-red-100', text: 'text-red-800' }
}

onMounted(() => {
  fetchLedgerList()
})
</script>

<template>
  <div class="p-6 space-y-6">
    <Card>
      <CardContent class="pt-6">
        <div class="flex justify-between items-center mb-4">
          <h3 class="text-lg font-semibold text-gray-900">库存台账</h3>
          <Button @click="handleAdd">
            <Plus class="h-4 w-4 mr-2" />
            新增台账
          </Button>
        </div>

        <div class="flex gap-4 mb-4">
          <div class="relative flex-1">
            <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              v-model="searchQuery"
              placeholder="搜索产品名称、操作人..."
              class="pl-10"
              @keyup.enter="handleSearch"
            />
          </div>
          <Select v-model="filterType">
            <SelectTrigger class="w-[180px]">
              <SelectValue placeholder="类型筛选" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">全部类型</SelectItem>
              <SelectItem value="in">入库</SelectItem>
              <SelectItem value="out">出库</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" @click="handleSearch">搜索</Button>
          <Button variant="outline" @click="fetchLedgerList">
            <RefreshCw class="h-4 w-4 mr-1" />
            刷新
          </Button>
        </div>

        <div class="border rounded-lg overflow-hidden">
          <table class="w-full">
            <thead class="bg-gray-50 border-b">
              <tr>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500 w-16">ID</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500">产品名称</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500 w-24">类型</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500 w-24">数量</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500 w-32">操作人</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500">备注</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500 w-44">创建时间</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500 w-40">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="paginatedList.length === 0 && !loading">
                <td colspan="8" class="px-4 py-8 text-center text-gray-500">暂无台账数据</td>
              </tr>
              <tr v-for="row in paginatedList" :key="row.id" class="border-b hover:bg-gray-50">
                <td class="px-4 py-3 text-sm text-gray-500">{{ row.id }}</td>
                <td class="px-4 py-3 text-sm">{{ row.productName }}</td>
                <td class="px-4 py-3">
                  <span
                    class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                    :class="[getTypeColor(row.type).bg, getTypeColor(row.type).text]"
                  >
                    {{ getTypeLabel(row.type) }}
                  </span>
                </td>
                <td class="px-4 py-3 text-sm">{{ row.quantity }}</td>
                <td class="px-4 py-3 text-sm">{{ row.operatorName }}</td>
                <td class="px-4 py-3 text-sm max-w-[200px] truncate">{{ row.remark }}</td>
                <td class="px-4 py-3 text-sm">{{ dayjs(row.createTime).format('YYYY-MM-DD HH:mm') }}</td>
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
            <Button
              variant="outline"
              size="sm"
              :disabled="page <= 1"
              @click="page--"
            >
              上一页
            </Button>
            <span class="px-3 py-1 text-sm">{{ page }} / {{ Math.ceil(total / size) || 1 }}</span>
            <Button
              variant="outline"
              size="sm"
              :disabled="page >= Math.ceil(total / size)"
              @click="page++"
            >
              下一页
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog :open="dialogVisible" @update:open="dialogVisible = $event">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{{ isEdit ? '编辑台账' : '新增台账' }}</DialogTitle>
        </DialogHeader>
        <div class="space-y-4 py-4">
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">产品名称</label>
            <Input v-model="form.productName" placeholder="请输入产品名称" />
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">类型</label>
            <Select v-model="form.type">
              <SelectTrigger>
                <SelectValue placeholder="请选择类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="in">入库</SelectItem>
                <SelectItem value="out">出库</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">数量</label>
            <Input v-model.number="form.quantity" type="number" placeholder="请输入数量" />
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">备注</label>
            <textarea
              v-model="form.remark"
              placeholder="请输入备注"
              rows="3"
              class="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            ></textarea>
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
