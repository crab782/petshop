<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import {
  ElCard, ElTable, ElTableColumn, ElTag, ElButton, ElInput, ElSelect, ElOption,
  ElDialog, ElForm, ElFormItem, ElMessage, ElMessageBox, ElPagination, ElSteps, ElStep,
  ElDescriptions, ElDescriptionsItem, ElDatePicker, ElInputNumber
} from 'element-plus'
import { Search, Plus, View, Edit, Delete, Document } from '@element-plus/icons-vue'
import { usePagination } from '@/composables/usePagination'
import { useForm } from '@/composables/useForm'

interface PurchaseOrder {
  id: number
  orderNo: string
  supplierId: number
  supplierName: string
  totalAmount: number
  status: 'pending_approval' | 'ordered' | 'partial_arrival' | 'completed'
  items: OrderItem[]
  remark?: string
  createdAt: string
  approvedAt?: string
  orderedAt?: string
  completedAt?: string
}

interface OrderItem {
  id: number
  productId: number
  productName: string
  quantity: number
  price: number
  subtotal: number
  receivedQuantity?: number
}

interface OrderForm {
  supplierId: number
  items: OrderItem[]
  remark: string
}

const route = useRoute()
const orders = ref<PurchaseOrder[]>([])
const dialogVisible = ref(false)
const detailVisible = ref(false)
const currentOrder = ref<PurchaseOrder | null>(null)
const searchKeyword = ref('')
const searchSupplier = ref<string>('')
const searchStatus = ref<string>('')
const searchDateRange = ref<[Date, Date] | null>(null)

const { page, pageSize, total, setPage, setTotal } = usePagination(1, 10)

const initialFormData: OrderForm = {
  supplierId: 0,
  items: [{ id: 0, productId: 0, productName: '', quantity: 1, price: 0, subtotal: 0 }],
  remark: ''
}

const { formData, errors, setFieldValue, validate, handleSubmit, reset } = useForm<OrderForm>(initialFormData)

const isEdit = ref(false)

const suppliers = ref([
  { id: 1, name: '宠物食品有限公司' },
  { id: 2, name: '宠物用品批发商' },
  { id: 3, name: '宠物玩具供应商' },
  { id: 4, name: '宠物医疗器材公司' },
  { id: 5, name: '宠物服装供应商' }
])

const loadOrders = async () => {
  orders.value = [
    {
      id: 1,
      orderNo: 'PO202401001',
      supplierId: 1,
      supplierName: '宠物食品有限公司',
      totalAmount: 12500,
      status: 'pending_approval',
      remark: '急需补货',
      createdAt: '2024-01-25 10:30',
      items: [
        { id: 1, productId: 1, productName: '猫粮 - 皇家成猫粮 2kg', quantity: 50, price: 150, subtotal: 7500, receivedQuantity: 0 },
        { id: 2, productId: 2, productName: '狗粮 - 渴望鸡肉味 1kg', quantity: 50, price: 100, subtotal: 5000, receivedQuantity: 0 }
      ]
    },
    {
      id: 2,
      orderNo: 'PO202401002',
      supplierId: 2,
      supplierName: '宠物用品批发商',
      totalAmount: 8600,
      status: 'ordered',
      remark: '',
      createdAt: '2024-01-25 14:20',
      orderedAt: '2024-01-25 16:00',
      items: [
        { id: 3, productId: 3, productName: '猫砂 - 豆腐猫砂 6L', quantity: 100, price: 35, subtotal: 3500, receivedQuantity: 0 },
        { id: 4, productId: 4, productName: '宠物沐浴露 - 除臭杀菌', quantity: 60, price: 85, subtotal: 5100, receivedQuantity: 0 }
      ]
    },
    {
      id: 3,
      orderNo: 'PO202401003',
      supplierId: 3,
      supplierName: '宠物玩具供应商',
      totalAmount: 5400,
      status: 'pending_approval',
      remark: '新品采购',
      createdAt: '2024-01-26 09:15',
      items: [
        { id: 5, productId: 5, productName: '猫抓板 - 瓦楞纸', quantity: 80, price: 25, subtotal: 2000, receivedQuantity: 0 },
        { id: 6, productId: 6, productName: '逗猫棒 - 羽毛款', quantity: 100, price: 15, subtotal: 1500, receivedQuantity: 0 },
        { id: 7, productId: 7, productName: '宠物球 - 发声球', quantity: 95, price: 20, subtotal: 1900, receivedQuantity: 0 }
      ]
    },
    {
      id: 4,
      orderNo: 'PO202401004',
      supplierId: 4,
      supplierName: '宠物医疗器材公司',
      totalAmount: 18900,
      status: 'partial_arrival',
      remark: '分批到货',
      createdAt: '2024-01-26 11:45',
      orderedAt: '2024-01-26 15:00',
      items: [
        { id: 8, productId: 8, productName: '体温计 - 电子', quantity: 50, price: 80, subtotal: 4000, receivedQuantity: 50 },
        { id: 9, productId: 9, productName: '听诊器 - 宠物专用', quantity: 20, price: 350, subtotal: 7000, receivedQuantity: 10 },
        { id: 10, productId: 10, productName: '注射器 - 一次性', quantity: 500, price: 2, subtotal: 1000, receivedQuantity: 500 },
        { id: 11, productId: 11, productName: '纱布 - 医用', quantity: 200, price: 5, subtotal: 1000, receivedQuantity: 200 },
        { id: 12, productId: 12, productName: '消毒水 - 500ml', quantity: 100, price: 59, subtotal: 5900, receivedQuantity: 0 }
      ]
    },
    {
      id: 5,
      orderNo: 'PO202401005',
      supplierId: 5,
      supplierName: '宠物服装供应商',
      totalAmount: 6700,
      status: 'ordered',
      remark: '春季新款',
      createdAt: '2024-01-26 15:30',
      orderedAt: '2024-01-27 09:00',
      items: [
        { id: 13, productId: 13, productName: '宠物 T 恤 - 小号', quantity: 50, price: 45, subtotal: 2250, receivedQuantity: 0 },
        { id: 14, productId: 14, productName: '宠物 T 恤 - 中号', quantity: 50, price: 50, subtotal: 2500, receivedQuantity: 0 },
        { id: 15, productId: 15, productName: '宠物 T 恤 - 大号', quantity: 39, price: 50, subtotal: 1950, receivedQuantity: 0 }
      ]
    },
    {
      id: 6,
      orderNo: 'PO202401006',
      supplierId: 1,
      supplierName: '宠物食品有限公司',
      totalAmount: 9200,
      status: 'pending_approval',
      remark: '',
      createdAt: '2024-01-27 08:50',
      items: [
        { id: 16, productId: 16, productName: '猫罐头 - 混合口味', quantity: 100, price: 12, subtotal: 1200, receivedQuantity: 0 },
        { id: 17, productId: 17, productName: '狗罐头 - 牛肉味', quantity: 100, price: 15, subtotal: 1500, receivedQuantity: 0 },
        { id: 18, productId: 18, productName: '宠物营养膏', quantity: 80, price: 81.25, subtotal: 6500, receivedQuantity: 0 }
      ]
    },
    {
      id: 7,
      orderNo: 'PO202401007',
      supplierId: 2,
      supplierName: '宠物用品批发商',
      totalAmount: 4300,
      status: 'ordered',
      remark: '常规补货',
      createdAt: '2024-01-27 10:20',
      orderedAt: '2024-01-27 14:30',
      items: [
        { id: 19, productId: 19, productName: '宠物食盆 - 不锈钢', quantity: 60, price: 25, subtotal: 1500, receivedQuantity: 0 },
        { id: 20, productId: 20, productName: '宠物水盆 - 陶瓷', quantity: 40, price: 35, subtotal: 1400, receivedQuantity: 0 },
        { id: 21, productId: 21, productName: '宠物碗架 - 双层', quantity: 20, price: 70, subtotal: 1400, receivedQuantity: 0 }
      ]
    },
    {
      id: 8,
      orderNo: 'PO202401008',
      supplierId: 3,
      supplierName: '宠物玩具供应商',
      totalAmount: 7800,
      status: 'pending_approval',
      remark: '促销活动备货',
      createdAt: '2024-01-27 13:40',
      items: [
        { id: 22, productId: 22, productName: '宠物帐篷 - 小型', quantity: 30, price: 80, subtotal: 2400, receivedQuantity: 0 },
        { id: 23, productId: 23, productName: '宠物帐篷 - 中型', quantity: 30, price: 100, subtotal: 3000, receivedQuantity: 0 },
        { id: 24, productId: 24, productName: '宠物帐篷 - 大型', quantity: 24, price: 100, subtotal: 2400, receivedQuantity: 0 }
      ]
    },
    {
      id: 9,
      orderNo: 'PO202401009',
      supplierId: 2,
      supplierName: '宠物用品批发商',
      totalAmount: 11500,
      status: 'partial_arrival',
      remark: '',
      createdAt: '2024-01-27 16:10',
      orderedAt: '2024-01-28 09:00',
      items: [
        { id: 25, productId: 25, productName: '宠物牵引绳 - 小型犬', quantity: 50, price: 35, subtotal: 1750, receivedQuantity: 50 },
        { id: 26, productId: 26, productName: '宠物牵引绳 - 中型犬', quantity: 50, price: 45, subtotal: 2250, receivedQuantity: 30 },
        { id: 27, productId: 27, productName: '宠物牵引绳 - 大型犬', quantity: 50, price: 55, subtotal: 2750, receivedQuantity: 20 },
        { id: 28, productId: 28, productName: '宠物项圈 - 可调节', quantity: 100, price: 20, subtotal: 2000, receivedQuantity: 100 },
        { id: 29, productId: 29, productName: '宠物胸背带', quantity: 55, price: 50, subtotal: 2750, receivedQuantity: 0 }
      ]
    },
    {
      id: 10,
      orderNo: 'PO202401010',
      supplierId: 4,
      supplierName: '宠物医疗器材公司',
      totalAmount: 15600,
      status: 'ordered',
      remark: '医疗设备更新',
      createdAt: '2024-01-28 09:30',
      orderedAt: '2024-01-28 11:00',
      items: [
        { id: 30, productId: 30, productName: '宠物体重秤 - 电子', quantity: 10, price: 450, subtotal: 4500, receivedQuantity: 0 },
        { id: 31, productId: 31, productName: '宠物美容台', quantity: 5, price: 1200, subtotal: 6000, receivedQuantity: 0 },
        { id: 32, productId: 32, productName: '宠物吹风机 - 专业', quantity: 10, price: 380, subtotal: 3800, receivedQuantity: 0 },
        { id: 33, productId: 33, productName: '指甲剪 - 宠物专用', quantity: 26, price: 50, subtotal: 1300, receivedQuantity: 0 }
      ]
    }
  ]
  setTotal(orders.value.length)
}

const filteredOrders = ref<PurchaseOrder[]>([])

const handleSearch = () => {
  filteredOrders.value = orders.value.filter(order => {
    const matchKeyword = !searchKeyword.value || 
      order.orderNo.includes(searchKeyword.value) ||
      order.supplierName.includes(searchKeyword.value)
    
    const matchSupplier = !searchSupplier.value || order.supplierId.toString() === searchSupplier.value
    const matchStatus = !searchStatus.value || order.status === searchStatus.value
    
    let matchDate = true
    if (searchDateRange.value) {
      const orderDate = new Date(order.createdAt)
      matchDate = orderDate >= searchDateRange.value[0] && orderDate <= searchDateRange.value[1]
    }
    
    return matchKeyword && matchSupplier && matchStatus && matchDate
  })
  setTotal(filteredOrders.value.length)
  setPage(1)
}

const handleReset = () => {
  searchKeyword.value = ''
  searchSupplier.value = ''
  searchStatus.value = ''
  searchDateRange.value = null
  handleSearch()
}

const handleAdd = () => {
  isEdit.value = false
  reset(initialFormData)
  dialogVisible.value = true
}

const handleEdit = (row: PurchaseOrder) => {
  if (row.status !== 'pending_approval') {
    ElMessage.warning('只有待审批状态的订单才能编辑')
    return
  }
  isEdit.value = true
  currentOrder.value = row
  reset({
    supplierId: row.supplierId,
    items: JSON.parse(JSON.stringify(row.items)),
    remark: row.remark || ''
  })
  dialogVisible.value = true
}

const handleView = (row: PurchaseOrder) => {
  currentOrder.value = row
  detailVisible.value = true
}

const handleDelete = (row: PurchaseOrder) => {
  if (row.status !== 'pending_approval') {
    ElMessage.warning('只有待审批状态的订单才能删除')
    return
  }
  ElMessageBox.confirm(
    `确定要删除订单"${row.orderNo}"吗？`,
    '警告',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  ).then(() => {
    const index = orders.value.findIndex(o => o.id === row.id)
    if (index !== -1) {
      orders.value.splice(index, 1)
      handleSearch()
      ElMessage.success('删除成功')
    }
  }).catch(() => {})
}

const handleSubmitOrder = async () => {
  const rules: Record<keyof OrderForm, (value: any) => string | null> = {
    supplierId: (v) => !v ? '请选择供应商' : null,
    items: (v) => !v || v.length === 0 ? '请至少添加一个商品' : null,
    remark: () => null
  }

  if (!validate(rules)) {
    return
  }

  await handleSubmit(async (data) => {
    if (isEdit.value && currentOrder.value) {
      Object.assign(currentOrder.value, {
        ...data,
        totalAmount: data.items.reduce((sum, item) => sum + item.subtotal, 0)
      })
      ElMessage.success('更新成功')
    } else {
      const newOrder: PurchaseOrder = {
        id: Date.now(),
        orderNo: `PO${new Date().toISOString().replace(/[-:]/g, '').slice(0, 14)}`,
        ...data,
        supplierName: suppliers.value.find(s => s.id === data.supplierId)?.name || '',
        totalAmount: data.items.reduce((sum, item) => sum + item.subtotal, 0),
        status: 'pending_approval',
        createdAt: new Date().toLocaleString('zh-CN')
      }
      orders.value.unshift(newOrder)
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    handleSearch()
  })
}

const handleApprove = (row: PurchaseOrder) => {
  ElMessageBox.confirm(
    `确定要批准订单"${row.orderNo}"吗？`,
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'info',
    }
  ).then(() => {
    row.status = 'ordered'
    row.approvedAt = new Date().toLocaleString('zh-CN')
    ElMessage.success('批准成功')
    handleSearch()
  }).catch(() => {})
}

const handleCancel = (row: PurchaseOrder) => {
  if (row.status === 'completed') {
    ElMessage.warning('已完成的订单不能取消')
    return
  }
  ElMessageBox.confirm(
    `确定要取消订单"${row.orderNo}"吗？`,
    '警告',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  ).then(() => {
    row.status = 'cancelled'
    ElMessage.success('取消成功')
    handleSearch()
  }).catch(() => {})
}

const getStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    pending_approval: '待审批',
    ordered: '已下单',
    partial_arrival: '部分到货',
    completed: '已完成',
    cancelled: '已取消'
  }
  return labels[status] || status
}

const getStatusType = (status: string) => {
  const types: Record<string, string> = {
    pending_approval: 'warning',
    ordered: 'primary',
    partial_arrival: 'success',
    completed: 'info',
    cancelled: 'danger'
  }
  return types[status] || 'info'
}

const getStepStatus = (order: PurchaseOrder) => {
  const steps = {
    pending_approval: 0,
    ordered: 1,
    partial_arrival: 2,
    completed: 3
  }
  return steps[order.status as keyof typeof steps] ?? 0
}

const addProduct = () => {
  formData.items.push({ id: 0, productId: 0, productName: '', quantity: 1, price: 0, subtotal: 0 })
}

const removeProduct = (index: number) => {
  formData.items.splice(index, 1)
}

const calculateSubtotal = (item: OrderItem) => {
  return item.quantity * item.price
}

const updateItemSubtotal = (index: number) => {
  const item = formData.items[index]
  item.subtotal = item.quantity * item.price
}

const paginatedData = ref<PurchaseOrder[]>([])

onMounted(() => {
  loadOrders()
  handleSearch()
  
  if (route.query.orderId) {
    const orderId = Number(route.query.orderId)
    const order = orders.value.find(o => o.id === orderId)
    if (order) {
      handleView(order)
    }
  }
})

watch([page, pageSize], () => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  paginatedData.value = filteredOrders.value.slice(start, end)
}, { immediate: true })
</script>

<template>
  <div class="order-list">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <span class="card-title">采购订单管理</span>
          <el-button type="primary" :icon="Plus" @click="handleAdd">
            创建采购订单
          </el-button>
        </div>
      </template>

      <el-form :inline="true" class="search-form">
        <el-form-item label="关键字">
          <el-input
            v-model="searchKeyword"
            placeholder="订单号/供应商名称"
            clearable
            style="width: 220px"
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="供应商">
          <el-select v-model="searchSupplier" placeholder="全部供应商" clearable style="width: 180px">
            <el-option
              v-for="supplier in suppliers"
              :key="supplier.id"
              :label="supplier.name"
              :value="supplier.id.toString()"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchStatus" placeholder="全部状态" clearable style="width: 120px">
            <el-option label="待审批" value="pending_approval" />
            <el-option label="已下单" value="ordered" />
            <el-option label="部分到货" value="partial_arrival" />
            <el-option label="已完成" value="completed" />
          </el-select>
        </el-form-item>
        <el-form-item label="日期范围">
          <el-date-picker
            v-model="searchDateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="width: 240px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="paginatedData" v-loading="!orders.length" style="width: 100%">
        <el-table-column prop="orderNo" label="订单号" width="140" />
        <el-table-column prop="supplierName" label="供应商" min-width="150" />
        <el-table-column label="订单金额" width="120">
          <template #default="{ row }">
            <span class="amount-text">¥{{ row.totalAmount.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusLabel(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="160" />
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link :icon="View" @click="handleView(row)">
              详情
            </el-button>
            <el-button
              v-if="row.status === 'pending_approval'"
              type="success"
              link
              :icon="Edit"
              @click="handleEdit(row)"
            >
              编辑
            </el-button>
            <el-button
              v-if="row.status === 'pending_approval'"
              type="success"
              link
              @click="handleApprove(row)"
            >
              批准
            </el-button>
            <el-button
              v-if="['pending_approval', 'ordered'].includes(row.status)"
              type="danger"
              link
              @click="handleCancel(row)"
            >
              取消
            </el-button>
            <el-button
              v-if="row.status === 'pending_approval'"
              type="danger"
              link
              :icon="Delete"
              @click="handleDelete(row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="page"
        v-model:page-size="pageSize"
        :total="total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      />
    </el-card>

    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑采购订单' : '创建采购订单'" width="900px">
      <el-form :model="formData" label-width="120px">
        <el-form-item label="供应商" required>
          <el-select v-model="formData.supplierId" placeholder="请选择供应商" style="width: 100%">
            <el-option
              v-for="supplier in suppliers"
              :key="supplier.id"
              :label="supplier.name"
              :value="supplier.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="商品列表" required>
          <el-table :data="formData.items" style="width: 100%">
            <el-table-column label="商品名称" min-width="200">
              <template #default="{ $index }">
                <el-input v-model="formData.items[$index].productName" placeholder="商品名称" />
              </template>
            </el-table-column>
            <el-table-column label="数量" width="120">
              <template #default="{ $index }">
                <el-input-number
                  v-model="formData.items[$index].quantity"
                  :min="1"
                  @change="updateItemSubtotal($index)"
                />
              </template>
            </el-table-column>
            <el-table-column label="单价" width="120">
              <template #default="{ $index }">
                <el-input-number
                  v-model="formData.items[$index].price"
                  :min="0"
                  :precision="2"
                  @change="updateItemSubtotal($index)"
                />
              </template>
            </el-table-column>
            <el-table-column label="小计" width="120">
              <template #default="{ $index }">
                <span class="subtotal-text">
                  ¥{{ formData.items[$index].subtotal.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}
                </span>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="80">
              <template #default="{ $index }">
                <el-button
                  v-if="$index === 0"
                  type="primary"
                  :icon="Plus"
                  circle
                  @click="addProduct"
                />
                <el-button
                  v-else
                  type="danger"
                  :icon="Delete"
                  circle
                  @click="removeProduct($index)"
                />
              </template>
            </el-table-column>
          </el-table>
        </el-form-item>
        <el-form-item label="备注">
          <el-input
            v-model="formData.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入备注"
          />
        </el-form-item>
        <el-form-item label="订单总额">
          <span class="total-amount">
            ¥{{ formData.items.reduce((sum, item) => sum + item.subtotal, 0).toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}
          </span>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitOrder">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="detailVisible" title="采购订单详情" width="900px">
      <el-descriptions v-if="currentOrder" :column="2" border>
        <el-descriptions-item label="订单号">{{ currentOrder.orderNo }}</el-descriptions-item>
        <el-descriptions-item label="供应商">{{ currentOrder.supplierName }}</el-descriptions-item>
        <el-descriptions-item label="订单总额">
          <span class="amount-text">¥{{ currentOrder.totalAmount.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(currentOrder.status)" size="small">
            {{ getStatusLabel(currentOrder.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ currentOrder.createdAt }}</el-descriptions-item>
        <el-descriptions-item label="备注">{{ currentOrder.remark || '-' }}</el-descriptions-item>
      </el-descriptions>

      <el-divider>订单进度</el-divider>
      <el-steps v-if="currentOrder && currentOrder.status !== 'cancelled'" :active="getStepStatus(currentOrder)" finish-status="success" align-center>
        <el-step title="待审批" :description="currentOrder.createdAt" />
        <el-step title="已下单" :description="currentOrder.approvedAt || '-'" />
        <el-step title="部分到货" :description="currentOrder.orderedAt || '-'" />
        <el-step title="已完成" :description="currentOrder.completedAt || '-'" />
      </el-steps>

      <el-divider>商品明细</el-divider>
      <el-table v-if="currentOrder" :data="currentOrder.items" style="width: 100%">
        <el-table-column prop="productName" label="商品名称" min-width="200" />
        <el-table-column label="单价" width="100">
          <template #default="{ row }">
            ¥{{ row.price.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}
          </template>
        </el-table-column>
        <el-table-column label="订购数量" width="100">
          <template #default="{ row }">
            {{ row.quantity }}
          </template>
        </el-table-column>
        <el-table-column label="已收数量" width="100">
          <template #default="{ row }">
            {{ row.receivedQuantity || 0 }}
          </template>
        </el-table-column>
        <el-table-column label="小计" width="120">
          <template #default="{ row }">
            ¥{{ row.subtotal.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}
          </template>
        </el-table-column>
      </el-table>

      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.order-list {
  padding: 0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.search-form {
  margin-bottom: 16px;
}

.pagination {
  margin-top: 16px;
  justify-content: flex-end;
}

.amount-text {
  color: #f56c6c;
  font-weight: 600;
  font-size: 15px;
}

.subtotal-text {
  color: #67c23a;
  font-weight: 600;
}

.total-amount {
  font-size: 18px;
  font-weight: 600;
  color: #f56c6c;
}
</style>
