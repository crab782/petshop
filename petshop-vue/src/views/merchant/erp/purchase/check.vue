<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import {
  ElCard, ElTable, ElTableColumn, ElTag, ElButton, ElInput, ElSelect, ElOption,
  ElDialog, ElForm, ElFormItem, ElMessage, ElDatePicker, ElUpload, ElUploadFile,
  ElDescriptions, ElDescriptionsItem, ElRate, ElInputNumber, ElCheckbox, ElCheckboxGroup
} from 'element-plus'
import { Search, View, Camera, Document, Check, Close, Upload } from '@element-plus/icons-vue'
import { usePagination } from '@/composables/usePagination'
import type { UploadUserFile } from 'element-plus'

interface PurchaseOrder {
  id: number
  orderNo: string
  supplierId: number
  supplierName: string
  totalAmount: number
  status: 'ordered' | 'partial_arrival' | 'completed'
  items: OrderItem[]
  arrivalDate?: string
  remark?: string
  createdAt: string
}

interface OrderItem {
  id: number
  productId: number
  productName: string
  quantity: number
  price: number
  receivedQuantity: number
  qualifiedQuantity: number
  unqualifiedQuantity: number
  unit: string
}

interface CheckForm {
  qualityCheck: string[]
  quantityCheck: boolean
  photos: UploadUserFile[]
  remark: string
  items: CheckItem[]
}

interface CheckItem {
  itemId: number
  receivedQuantity: number
  qualifiedQuantity: number
  unqualifiedQuantity: number
  unqualifiedReason?: string
}

const orders = ref<PurchaseOrder[]>([])
const dialogVisible = ref(false)
const detailVisible = ref(false)
const currentOrder = ref<PurchaseOrder | null>(null)
const searchKeyword = ref('')
const searchSupplier = ref<string>('')
const searchStatus = ref<string>('')
const searchDateRange = ref<[Date, Date] | null>(null)

const { page, pageSize, total, setPage, setTotal } = usePagination(1, 10)

const checkForm = ref<CheckForm>({
  qualityCheck: [],
  quantityCheck: false,
  photos: [],
  remark: '',
  items: []
})

const qualityCheckOptions = [
  { label: '包装完好', value: 'packaging_good' },
  { label: '标签清晰', value: 'label_clear' },
  { label: '生产日期清晰', value: 'production_date_clear' },
  { label: '保质期正常', value: 'expiry_date_normal' },
  { label: '无破损', value: 'no_damage' },
  { label: '无变质', value: 'no_spoilage' },
  { label: '规格符合', value: 'spec_match' },
  { label: '颜色正常', value: 'color_normal' }
]

const loadOrders = async () => {
  orders.value = [
    {
      id: 2,
      orderNo: 'PO202401002',
      supplierId: 2,
      supplierName: '宠物用品批发商',
      totalAmount: 8600,
      status: 'ordered',
      createdAt: '2024-01-25 14:20',
      arrivalDate: '2024-01-28',
      items: [
        { id: 3, productId: 3, productName: '猫砂 - 豆腐猫砂 6L', quantity: 100, price: 35, receivedQuantity: 0, qualifiedQuantity: 0, unqualifiedQuantity: 0, unit: '袋' },
        { id: 4, productId: 4, productName: '宠物沐浴露 - 除臭杀菌', quantity: 60, price: 85, receivedQuantity: 0, qualifiedQuantity: 0, unqualifiedQuantity: 0, unit: '瓶' }
      ]
    },
    {
      id: 4,
      orderNo: 'PO202401004',
      supplierId: 4,
      supplierName: '宠物医疗器材公司',
      totalAmount: 18900,
      status: 'partial_arrival',
      createdAt: '2024-01-26 11:45',
      arrivalDate: '2024-01-28',
      remark: '第一批已验收',
      items: [
        { id: 8, productId: 8, productName: '体温计 - 电子', quantity: 50, price: 80, receivedQuantity: 50, qualifiedQuantity: 48, unqualifiedQuantity: 2, unit: '个' },
        { id: 9, productId: 9, productName: '听诊器 - 宠物专用', quantity: 20, price: 350, receivedQuantity: 10, qualifiedQuantity: 10, unqualifiedQuantity: 0, unit: '个' },
        { id: 10, productId: 10, productName: '注射器 - 一次性', quantity: 500, price: 2, receivedQuantity: 500, qualifiedQuantity: 500, unqualifiedQuantity: 0, unit: '支' },
        { id: 11, productId: 11, productName: '纱布 - 医用', quantity: 200, price: 5, receivedQuantity: 200, qualifiedQuantity: 200, unqualifiedQuantity: 0, unit: '包' },
        { id: 12, productId: 12, productName: '消毒水 - 500ml', quantity: 100, price: 59, receivedQuantity: 0, qualifiedQuantity: 0, unqualifiedQuantity: 0, unit: '瓶' }
      ]
    },
    {
      id: 5,
      orderNo: 'PO202401005',
      supplierId: 5,
      supplierName: '宠物服装供应商',
      totalAmount: 6700,
      status: 'ordered',
      createdAt: '2024-01-26 15:30',
      arrivalDate: '2024-01-29',
      items: [
        { id: 13, productId: 13, productName: '宠物 T 恤 - 小号', quantity: 50, price: 45, receivedQuantity: 0, qualifiedQuantity: 0, unqualifiedQuantity: 0, unit: '件' },
        { id: 14, productId: 14, productName: '宠物 T 恤 - 中号', quantity: 50, price: 50, receivedQuantity: 0, qualifiedQuantity: 0, unqualifiedQuantity: 0, unit: '件' },
        { id: 15, productId: 15, productName: '宠物 T 恤 - 大号', quantity: 39, price: 50, receivedQuantity: 0, qualifiedQuantity: 0, unqualifiedQuantity: 0, unit: '件' }
      ]
    },
    {
      id: 7,
      orderNo: 'PO202401007',
      supplierId: 2,
      supplierName: '宠物用品批发商',
      totalAmount: 4300,
      status: 'ordered',
      createdAt: '2024-01-27 10:20',
      arrivalDate: '2024-01-30',
      items: [
        { id: 19, productId: 19, productName: '宠物食盆 - 不锈钢', quantity: 60, price: 25, receivedQuantity: 0, qualifiedQuantity: 0, unqualifiedQuantity: 0, unit: '个' },
        { id: 20, productId: 20, productName: '宠物水盆 - 陶瓷', quantity: 40, price: 35, receivedQuantity: 0, qualifiedQuantity: 0, unqualifiedQuantity: 0, unit: '个' },
        { id: 21, productId: 21, productName: '宠物碗架 - 双层', quantity: 20, price: 70, receivedQuantity: 0, qualifiedQuantity: 0, unqualifiedQuantity: 0, unit: '个' }
      ]
    },
    {
      id: 9,
      orderNo: 'PO202401009',
      supplierId: 2,
      supplierName: '宠物用品批发商',
      totalAmount: 11500,
      status: 'partial_arrival',
      createdAt: '2024-01-27 16:10',
      arrivalDate: '2024-01-29',
      remark: '部分到货，待继续验收',
      items: [
        { id: 25, productId: 25, productName: '宠物牵引绳 - 小型犬', quantity: 50, price: 35, receivedQuantity: 50, qualifiedQuantity: 50, unqualifiedQuantity: 0, unit: '条' },
        { id: 26, productId: 26, productName: '宠物牵引绳 - 中型犬', quantity: 50, price: 45, receivedQuantity: 30, qualifiedQuantity: 28, unqualifiedQuantity: 2, unit: '条' },
        { id: 27, productId: 27, productName: '宠物牵引绳 - 大型犬', quantity: 50, price: 55, receivedQuantity: 20, qualifiedQuantity: 20, unqualifiedQuantity: 0, unit: '条' },
        { id: 28, productId: 28, productName: '宠物项圈 - 可调节', quantity: 100, price: 20, receivedQuantity: 100, qualifiedQuantity: 100, unqualifiedQuantity: 0, unit: '个' },
        { id: 29, productId: 29, productName: '宠物胸背带', quantity: 55, price: 50, receivedQuantity: 0, qualifiedQuantity: 0, unqualifiedQuantity: 0, unit: '个' }
      ]
    },
    {
      id: 10,
      orderNo: 'PO202401010',
      supplierId: 4,
      supplierName: '宠物医疗器材公司',
      totalAmount: 15600,
      status: 'ordered',
      createdAt: '2024-01-28 09:30',
      arrivalDate: '2024-01-31',
      items: [
        { id: 30, productId: 30, productName: '宠物体重秤 - 电子', quantity: 10, price: 450, receivedQuantity: 0, qualifiedQuantity: 0, unqualifiedQuantity: 0, unit: '台' },
        { id: 31, productId: 31, productName: '宠物美容台', quantity: 5, price: 1200, receivedQuantity: 0, qualifiedQuantity: 0, unqualifiedQuantity: 0, unit: '张' },
        { id: 32, productId: 32, productName: '宠物吹风机 - 专业', quantity: 10, price: 380, receivedQuantity: 0, qualifiedQuantity: 0, unqualifiedQuantity: 0, unit: '台' },
        { id: 33, productId: 33, productName: '指甲剪 - 宠物专用', quantity: 26, price: 50, receivedQuantity: 0, qualifiedQuantity: 0, unqualifiedQuantity: 0, unit: '把' }
      ]
    }
  ]
  
  const pendingCheckOrders = orders.value.filter(o => ['ordered', 'partial_arrival'].includes(o.status))
  setTotal(pendingCheckOrders.length)
}

const filteredOrders = ref<PurchaseOrder[]>([])

const handleSearch = () => {
  const pendingCheckOrders = orders.value.filter(o => ['ordered', 'partial_arrival'].includes(o.status))
  
  filteredOrders.value = pendingCheckOrders.filter(order => {
    const matchKeyword = !searchKeyword.value || 
      order.orderNo.includes(searchKeyword.value) ||
      order.supplierName.includes(searchKeyword.value)
    
    const matchSupplier = !searchSupplier.value || order.supplierId.toString() === searchSupplier.value
    const matchStatus = !searchStatus.value || order.status === searchStatus.value
    
    let matchDate = true
    if (searchDateRange.value) {
      const arrivalDate = new Date(order.arrivalDate || '')
      matchDate = arrivalDate >= searchDateRange.value[0] && arrivalDate <= searchDateRange.value[1]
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

const handleCheck = (row: PurchaseOrder) => {
  currentOrder.value = row
  checkForm.value = {
    qualityCheck: [],
    quantityCheck: false,
    photos: [],
    remark: '',
    items: row.items.map(item => ({
      itemId: item.id,
      receivedQuantity: item.quantity - item.receivedQuantity,
      qualifiedQuantity: 0,
      unqualifiedQuantity: 0,
      unqualifiedReason: ''
    }))
  }
  dialogVisible.value = true
}

const handleView = (row: PurchaseOrder) => {
  currentOrder.value = row
  detailVisible.value = true
}

const handleUploadPhoto = (file: UploadUserFile) => {
  checkForm.value.photos.push(file)
}

const handleRemovePhoto = (file: UploadUserFile) => {
  const index = checkForm.value.photos.findIndex(f => f.uid === file.uid)
  if (index !== -1) {
    checkForm.value.photos.splice(index, 1)
  }
}

const handleSubmitCheck = async () => {
  if (checkForm.value.qualityCheck.length === 0) {
    ElMessage.warning('请选择质量检验项目')
    return
  }

  if (!checkForm.value.quantityCheck) {
    ElMessage.warning('请确认数量核对')
    return
  }

  const hasUnqualified = checkForm.value.items.some(item => item.unqualifiedQuantity > 0)
  
  if (hasUnqualified) {
    const hasReason = checkForm.value.items
      .filter(item => item.unqualifiedQuantity > 0)
      .every(item => item.unqualifiedReason && item.unqualifiedReason.trim())
    
    if (!hasReason) {
      ElMessage.warning('请填写不合格商品的 reason')
      return
    }
  }

  if (currentOrder.value) {
    currentOrder.value.remark = checkForm.value.remark
    currentOrder.value.arrivalDate = new Date().toLocaleDateString('zh-CN')
    
    const allReceived = checkForm.value.items.every((item, index) => {
      const originalItem = currentOrder.value!.items[index]
      return item.receivedQuantity >= (originalItem.quantity - originalItem.receivedQuantity)
    })
    
    if (allReceived) {
      currentOrder.value.status = 'completed'
    } else {
      currentOrder.value.status = 'partial_arrival'
    }
    
    checkForm.value.items.forEach((checkItem, index) => {
      const originalItem = currentOrder.value!.items[index]
      originalItem.receivedQuantity += checkItem.receivedQuantity
      originalItem.qualifiedQuantity += checkItem.qualifiedQuantity
      originalItem.unqualifiedQuantity += checkItem.unqualifiedQuantity
    })
    
    ElMessage.success('验收完成')
  }
  
  dialogVisible.value = false
  handleSearch()
}

const getStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    ordered: '待验收',
    partial_arrival: '部分验收',
    completed: '已验收'
  }
  return labels[status] || status
}

const getStatusType = (status: string) => {
  const types: Record<string, string> = {
    ordered: 'warning',
    partial_arrival: 'primary',
    completed: 'success'
  }
  return types[status] || 'info'
}

const getReceptionRate = (order: PurchaseOrder) => {
  const totalQuantity = order.items.reduce((sum, item) => sum + item.quantity, 0)
  const receivedQuantity = order.items.reduce((sum, item) => sum + item.receivedQuantity, 0)
  if (totalQuantity === 0) return 0
  return Math.round((receivedQuantity / totalQuantity) * 100)
}

const updateItemQuantities = (index: number) => {
  const item = checkForm.value.items[index]
  if (item.qualifiedQuantity + item.unqualifiedQuantity > item.receivedQuantity) {
    item.unqualifiedQuantity = item.receivedQuantity - item.qualifiedQuantity
  }
}

const paginatedData = ref<PurchaseOrder[]>([])

onMounted(() => {
  loadOrders()
  handleSearch()
})

watch([page, pageSize], () => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  paginatedData.value = filteredOrders.value.slice(start, end)
}, { immediate: true })
</script>

<template>
  <div class="purchase-check">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <span class="card-title">采购验收管理</span>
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
            <el-option label="宠物用品有限公司" value="1" />
            <el-option label="宠物用品批发商" value="2" />
            <el-option label="宠物玩具供应商" value="3" />
            <el-option label="宠物医疗器材公司" value="4" />
            <el-option label="宠物服装供应商" value="5" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchStatus" placeholder="全部状态" clearable style="width: 120px">
            <el-option label="待验收" value="ordered" />
            <el-option label="部分验收" value="partial_arrival" />
          </el-select>
        </el-form-item>
        <el-form-item label="到货日期">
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
        <el-table-column label="到货日期" width="120">
          <template #default="{ row }">
            {{ row.arrivalDate || '未定' }}
          </template>
        </el-table-column>
        <el-table-column label="验收进度" width="180">
          <template #default="{ row }">
            <div class="progress-cell">
              <el-progress 
                :percentage="getReceptionRate(row)" 
                :status="row.status === 'completed' ? 'success' : undefined"
                :stroke-width="18"
              >
                <template #default="{ percentage }">
                  <span class="progress-text">{{ percentage }}%</span>
                </template>
              </el-progress>
            </div>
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
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="row.status !== 'completed'"
              type="primary"
              :icon="Check"
              @click="handleCheck(row)"
            >
              验收
            </el-button>
            <el-button type="primary" link :icon="View" @click="handleView(row)">
              详情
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

    <el-dialog v-model="dialogVisible" title="采购验收" width="1000px" :close-on-click-modal="false">
      <el-form :model="checkForm" label-width="120px">
        <el-alert
          v-if="currentOrder"
          title="验收说明"
          type="info"
          :closable="false"
          show-icon
          class="mb-4"
        >
          <p>订单号：{{ currentOrder.orderNo }}</p>
          <p>供应商：{{ currentOrder.supplierName }}</p>
          <p>请对照订单商品进行质量检验和数量核对</p>
        </el-alert>

        <el-divider>质量检验</el-divider>
        <el-form-item label="检验项目" required>
          <el-checkbox-group v-model="checkForm.qualityCheck">
            <el-checkbox
              v-for="option in qualityCheckOptions"
              :key="option.value"
              :label="option.value"
            >
              {{ option.label }}
            </el-checkbox>
          </el-checkbox-group>
        </el-form-item>

        <el-divider>数量核对</el-divider>
        <el-table :data="checkForm.items" style="width: 100%; margin-bottom: 16px">
          <el-table-column prop="productName" label="商品名称" min-width="200">
            <template #default="{ $index }">
              {{ currentOrder?.items[$index].productName }}
            </template>
          </el-table-column>
          <el-table-column label="单位" width="80">
            <template #default="{ $index }">
              {{ currentOrder?.items[$index].unit }}
            </template>
          </el-table-column>
          <el-table-column label="订购数量" width="100">
            <template #default="{ $index }">
              {{ currentOrder?.items[$index].quantity }}
            </template>
          </el-table-column>
          <el-table-column label="已收数量" width="100">
            <template #default="{ $index }">
              {{ currentOrder?.items[$index].receivedQuantity }}
            </template>
          </el-table-column>
          <el-table-column label="本次收货" width="120">
            <template #default="{ $index }">
              <el-input-number
                v-model="checkForm.items[$index].receivedQuantity"
                :min="0"
                :max="currentOrder?.items[$index].quantity! - currentOrder?.items[$index].receivedQuantity!"
                @change="updateItemQuantities($index)"
              />
            </template>
          </el-table-column>
          <el-table-column label="合格数量" width="120">
            <template #default="{ $index }">
              <el-input-number
                v-model="checkForm.items[$index].qualifiedQuantity"
                :min="0"
                :max="checkForm.items[$index].receivedQuantity"
                @change="updateItemQuantities($index)"
              />
            </template>
          </el-table-column>
          <el-table-column label="不合格数量" width="120">
            <template #default="{ $index }">
              <el-input-number
                v-model="checkForm.items[$index].unqualifiedQuantity"
                :min="0"
                :max="checkForm.items[$index].receivedQuantity"
                disabled
              />
            </template>
          </el-table-column>
          <el-table-column label="不合格原因" min-width="150">
            <template #default="{ $index }">
              <el-input
                v-model="checkForm.items[$index].unqualifiedReason"
                placeholder="不合格原因"
                :disabled="checkForm.items[$index].unqualifiedQuantity === 0"
              />
            </template>
          </el-table-column>
        </el-table>

        <el-form-item label="数量确认" required>
          <el-checkbox v-model="checkForm.quantityCheck">
            我已核对实物数量与记录一致
          </el-checkbox>
        </el-form-item>

        <el-divider>拍照上传</el-divider>
        <el-form-item label="验收照片">
          <el-upload
            action="#"
            list-type="picture-card"
            :auto-upload="false"
            :on-change="handleUploadPhoto"
            :on-remove="handleRemovePhoto"
            :file-list="checkForm.photos"
          >
            <el-icon><Camera /></el-icon>
          </el-upload>
        </el-form-item>

        <el-form-item label="验收备注">
          <el-input
            v-model="checkForm.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入验收备注"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitCheck">提交验收</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="detailVisible" title="验收详情" width="900px">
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
        <el-descriptions-item label="到货日期">{{ currentOrder.arrivalDate || '-' }}</el-descriptions-item>
        <el-descriptions-item label="备注">{{ currentOrder.remark || '-' }}</el-descriptions-item>
      </el-descriptions>

      <el-divider>商品验收明细</el-divider>
      <el-table v-if="currentOrder" :data="currentOrder.items" style="width: 100%">
        <el-table-column prop="productName" label="商品名称" min-width="200" />
        <el-table-column label="单位" width="80">
          <template #default="{ row }">
            {{ row.unit }}
          </template>
        </el-table-column>
        <el-table-column label="订购数量" width="100">
          <template #default="{ row }">
            {{ row.quantity }}
          </template>
        </el-table-column>
        <el-table-column label="已收数量" width="100">
          <template #default="{ row }">
            {{ row.receivedQuantity }}
          </template>
        </el-table-column>
        <el-table-column label="合格数量" width="100">
          <template #default="{ row }">
            <span class="qualified-text">{{ row.qualifiedQuantity }}</span>
          </template>
        </el-table-column>
        <el-table-column label="不合格数量" width="100">
          <template #default="{ row }">
            <span :class="row.unqualifiedQuantity > 0 ? 'unqualified-text' : ''">{{ row.unqualifiedQuantity }}</span>
          </template>
        </el-table-column>
        <el-table-column label="验收率" width="100">
          <template #default="{ row }">
            <el-progress 
              :percentage="row.quantity > 0 ? Math.round((row.receivedQuantity / row.quantity) * 100) : 0" 
              :stroke-width="16"
              :status="row.receivedQuantity >= row.quantity ? 'success' : undefined"
            />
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
.purchase-check {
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

.progress-cell {
  display: flex;
  align-items: center;
}

.progress-text {
  font-weight: 600;
}

.mb-4 {
  margin-bottom: 16px;
}

.qualified-text {
  color: #67c23a;
  font-weight: 600;
}

.unqualified-text {
  color: #f56c6c;
  font-weight: 600;
}
</style>
