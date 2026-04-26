<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  ElCard, ElRow, ElCol, ElButton, ElTable, ElTableColumn, ElTag, ElIcon, ElEmpty, ElStatistic,
  ElDialog, ElForm, ElFormItem, ElInput, ElSelect, ElOption, ElDatePicker, ElMessage
} from 'element-plus'
import {
  ShoppingCart, Money, User, TrendCharts, Plus, Download, Timer, Goods, Document
} from '@element-plus/icons-vue'
import type { EChartsOption } from 'echarts'
import * as echarts from 'echarts'
import { useAsync } from '@/composables/useAsync'

const router = useRouter()

interface PurchaseStats {
  pendingOrderCount: number
  monthPurchaseAmount: number
  supplierCount: number
  monthInStockAmount: number
  trendData: {
    date: string
    amount: number
  }[]
  pendingOrders: PendingOrder[]
}

interface PendingOrder {
  id: number
  orderNo: string
  supplierName: string
  amount: number
  status: 'pending_approval' | 'ordered' | 'partial_arrival' | 'completed'
  createTime: string
}

interface Supplier {
  id: number
  name: string
  contactPerson: string
  phone: string
  level: 'A' | 'B' | 'C' | 'D'
  rating: number
  status: 'active' | 'inactive'
}

const stats = ref<PurchaseStats | null>(null)
const chartRef = ref<HTMLElement | null>(null)
let chartInstance: echarts.ECharts | null = null

const dialogVisible = ref(false)
const orderForm = ref({
  supplierId: 0,
  products: [{ productId: '', productName: '', quantity: 1, price: 0 }],
  remark: ''
})

const suppliers = ref<Supplier[]>([])

const { loading, error, execute } = useAsync<PurchaseStats>(
  () => Promise.resolve({
    pendingOrderCount: 8,
    monthPurchaseAmount: 125600,
    supplierCount: 24,
    monthInStockAmount: 98500,
    trendData: [
      { date: '2024-01-01', amount: 3200 },
      { date: '2024-01-02', amount: 4500 },
      { date: '2024-01-03', amount: 2800 },
      { date: '2024-01-04', amount: 5600 },
      { date: '2024-01-05', amount: 4200 },
      { date: '2024-01-06', amount: 3800 },
      { date: '2024-01-07', amount: 6100 },
      { date: '2024-01-08', amount: 4900 },
      { date: '2024-01-09', amount: 5300 },
      { date: '2024-01-10', amount: 4700 },
      { date: '2024-01-11', amount: 6800 },
      { date: '2024-01-12', amount: 5200 },
      { date: '2024-01-13', amount: 4100 },
      { date: '2024-01-14', amount: 7200 },
      { date: '2024-01-15', amount: 5900 },
      { date: '2024-01-16', amount: 4600 },
      { date: '2024-01-17', amount: 6300 },
      { date: '2024-01-18', amount: 5100 },
      { date: '2024-01-19', amount: 4800 },
      { date: '2024-01-20', amount: 7500 },
      { date: '2024-01-21', amount: 6200 },
      { date: '2024-01-22', amount: 5400 },
      { date: '2024-01-23', amount: 6900 },
      { date: '2024-01-24', amount: 5700 },
      { date: '2024-01-25', amount: 4300 },
      { date: '2024-01-26', amount: 7800 },
      { date: '2024-01-27', amount: 6500 },
      { date: '2024-01-28', amount: 5800 },
      { date: '2024-01-29', amount: 7100 },
      { date: '2024-01-30', amount: 6400 }
    ],
    pendingOrders: [
      { id: 1, orderNo: 'PO202401001', supplierName: '宠物食品有限公司', amount: 12500, status: 'pending_approval', createTime: '2024-01-25 10:30' },
      { id: 2, orderNo: 'PO202401002', supplierName: '宠物用品批发商', amount: 8600, status: 'ordered', createTime: '2024-01-25 14:20' },
      { id: 3, orderNo: 'PO202401003', supplierName: '宠物玩具供应商', amount: 5400, status: 'pending_approval', createTime: '2024-01-26 09:15' },
      { id: 4, orderNo: 'PO202401004', supplierName: '宠物医疗器材公司', amount: 18900, status: 'partial_arrival', createTime: '2024-01-26 11:45' },
      { id: 5, orderNo: 'PO202401005', supplierName: '宠物服装供应商', amount: 6700, status: 'ordered', createTime: '2024-01-26 15:30' },
      { id: 6, orderNo: 'PO202401006', supplierName: '宠物食品有限公司', amount: 9200, status: 'pending_approval', createTime: '2024-01-27 08:50' },
      { id: 7, orderNo: 'PO202401007', supplierName: '宠物清洁用品商', amount: 4300, status: 'ordered', createTime: '2024-01-27 10:20' },
      { id: 8, orderNo: 'PO202401008', supplierName: '宠物零食供应商', amount: 7800, status: 'pending_approval', createTime: '2024-01-27 13:40' },
      { id: 9, orderNo: 'PO202401009', supplierName: '宠物用品批发商', amount: 11500, status: 'partial_arrival', createTime: '2024-01-27 16:10' },
      { id: 10, orderNo: 'PO202401010', supplierName: '宠物医疗器材公司', amount: 15600, status: 'ordered', createTime: '2024-01-28 09:30' }
    ]
  })
)

const formatCurrency = (value: number) => {
  return `¥${value.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

const getStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    pending_approval: '待审批',
    ordered: '已下单',
    partial_arrival: '部分到货',
    completed: '已完成'
  }
  return labels[status] || status
}

const getStatusType = (status: string) => {
  const types: Record<string, string> = {
    pending_approval: 'warning',
    ordered: 'primary',
    partial_arrival: 'success',
    completed: 'info'
  }
  return types[status] || 'info'
}

const initChart = () => {
  if (!chartRef.value || !stats.value?.trendData) return
  
  chartInstance = echarts.init(chartRef.value)
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: stats.value.trendData.map((item, index) => {
        if (index % 5 === 0) {
          const date = new Date(item.date)
          return `${date.getMonth() + 1}/${date.getDate()}`
        }
        return ''
      }),
      axisTick: {
        alignWithLabel: true
      }
    },
    yAxis: {
      type: 'value',
      name: '金额',
      axisLabel: {
        formatter: (value) => `¥${(value / 1000).toFixed(0)}k`
      }
    },
    series: [
      {
        name: '采购金额',
        type: 'line',
        smooth: true,
        data: stats.value.trendData.map(item => item.amount),
        itemStyle: {
          color: '#409eff'
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(64, 158, 255, 0.3)' },
            { offset: 1, color: 'rgba(64, 158, 255, 0.05)' }
          ])
        },
        lineStyle: {
          width: 3
        }
      }
    ]
  }
  
  chartInstance.setOption(option)
  
  window.addEventListener('resize', handleResize)
}

const handleResize = () => {
  chartInstance?.resize()
}

const handleCreateOrder = () => {
  dialogVisible.value = true
  loadSuppliers()
}

const handleSupplierManage = () => {
  router.push('/merchant/erp/purchase/supplier-list')
}

const handleCheck = () => {
  router.push('/merchant/erp/purchase/check')
}

const handleOrderList = () => {
  router.push('/merchant/erp/purchase/order-list')
}

const handlePlan = () => {
  router.push('/merchant/erp/purchase/plan')
}

const handleReport = () => {
  router.push('/merchant/erp/purchase/report')
}

const handleViewDetail = (id: number) => {
  router.push(`/merchant/erp/purchase/order-list?orderId=${id}`)
}

const loadSuppliers = async () => {
  suppliers.value = [
    { id: 1, name: '宠物食品有限公司', contactPerson: '张三', phone: '13800138001', level: 'A', rating: 4.8, status: 'active' },
    { id: 2, name: '宠物用品批发商', contactPerson: '李四', phone: '13800138002', level: 'B', rating: 4.5, status: 'active' },
    { id: 3, name: '宠物玩具供应商', contactPerson: '王五', phone: '13800138003', level: 'A', rating: 4.9, status: 'active' }
  ]
}

const handleSubmitOrder = () => {
  ElMessage.success('采购订单创建成功')
  dialogVisible.value = false
}

const addProduct = () => {
  orderForm.value.products.push({ productId: '', productName: '', quantity: 1, price: 0 })
}

const removeProduct = (index: number) => {
  orderForm.value.products.splice(index, 1)
}

onMounted(async () => {
  const result = await execute()
  if (result) {
    stats.value = result
    setTimeout(() => {
      initChart()
    }, 100)
  }
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  chartInstance?.dispose()
})
</script>

<template>
  <div class="purchase-home">
    <el-row :gutter="16" class="stats-row">
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon pending-icon">
            <el-icon><Timer /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-label">待处理订单数</div>
            <el-statistic :value="stats?.pendingOrderCount || 0">
              <template #suffix>
                <span class="suffix-text">单</span>
              </template>
            </el-statistic>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon money-icon">
            <el-icon><Money /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-label">本月采购金额</div>
            <el-statistic 
              :value="stats?.monthPurchaseAmount || 0" 
              :precision="2"
              :formatter="formatCurrency"
            />
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon supplier-icon">
            <el-icon><User /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-label">供应商数量</div>
            <el-statistic :value="stats?.supplierCount || 0">
              <template #suffix>
                <span class="suffix-text">家</span>
              </template>
            </el-statistic>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon instock-icon">
            <el-icon><Goods /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-label">本月入库金额</div>
            <el-statistic 
              :value="stats?.monthInStockAmount || 0" 
              :precision="2"
              :formatter="formatCurrency"
            />
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16" class="content-row">
      <el-col :span="16">
        <el-card shadow="hover" class="chart-card">
          <template #header>
            <div class="card-header">
              <span class="card-title">
                <el-icon><TrendCharts /></el-icon>
                近 30 天采购金额趋势
              </span>
            </div>
          </template>
          <div ref="chartRef" class="trend-chart" v-loading="loading"></div>
          <el-empty v-if="!loading && !stats?.trendData?.length" description="暂无趋势数据" />
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card shadow="hover" class="quick-actions-card">
          <template #header>
            <span class="card-title">
              <el-icon><ShoppingCart /></el-icon>
              快捷入口
            </span>
          </template>
          <div class="quick-actions">
            <el-button type="primary" @click="handleCreateOrder" block>
              <el-icon><Plus /></el-icon>
              创建采购订单
            </el-button>
            <el-button type="success" @click="handleSupplierManage" block>
              <el-icon><User /></el-icon>
              供应商管理
            </el-button>
            <el-button type="warning" @click="handleCheck" block>
              <el-icon><Document /></el-icon>
              采购验收
            </el-button>
            <el-button type="info" @click="handlePlan" block>
              <el-icon><ShoppingCart /></el-icon>
              采购计划
            </el-button>
            <el-button @click="handleReport" block>
              <el-icon><TrendCharts /></el-icon>
              采购报表
            </el-button>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="hover" class="orders-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">
            <el-icon><ShoppingCart /></el-icon>
            待处理采购订单 Top 10
          </span>
          <el-button type="primary" link @click="handleOrderList">
            查看全部
          </el-button>
        </div>
      </template>
      <el-table :data="stats?.pendingOrders || []" v-loading="loading" style="width: 100%">
        <el-table-column prop="orderNo" label="订单号" width="140" />
        <el-table-column prop="supplierName" label="供应商" min-width="150" />
        <el-table-column label="订单金额" width="120">
          <template #default="{ row }">
            <span class="amount-text">¥{{ row.amount.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusLabel(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="160" />
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleViewDetail(row.id)">
              详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-empty v-if="!loading && !stats?.pendingOrders?.length" description="暂无待处理订单" />
    </el-card>

    <el-dialog v-model="dialogVisible" title="创建采购订单" width="800px">
      <el-form :model="orderForm" label-width="120px">
        <el-form-item label="供应商">
          <el-select v-model="orderForm.supplierId" placeholder="请选择供应商" style="width: 100%">
            <el-option
              v-for="supplier in suppliers"
              :key="supplier.id"
              :label="supplier.name"
              :value="supplier.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="商品列表">
          <div v-for="(product, index) in orderForm.products" :key="index" class="product-item">
            <el-input
              v-model="product.productName"
              placeholder="商品名称"
              style="width: 200px"
            />
            <el-input-number
              v-model="product.quantity"
              :min="1"
              placeholder="数量"
              style="width: 120px"
            />
            <el-input-number
              v-model="product.price"
              :min="0"
              :precision="2"
              placeholder="单价"
              style="width: 120px"
            />
            <el-button
              v-if="index === 0"
              type="primary"
              :icon="Plus"
              circle
              @click="addProduct"
            />
            <el-button
              v-else
              type="danger"
              :icon="Plus"
              circle
              @click="removeProduct(index)"
            />
          </div>
        </el-form-item>
        <el-form-item label="备注">
          <el-input
            v-model="orderForm.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入备注"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitOrder">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.purchase-home {
  padding: 0;
}

.stats-row {
  margin-bottom: 16px;
}

.stat-card {
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 8px;
  height: 100%;
}

.stat-icon {
  width: 64px;
  height: 64px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-icon .el-icon {
  font-size: 32px;
  color: #fff;
}

.pending-icon {
  background: linear-gradient(135deg, #e6a23c 0%, #ebb563 100%);
}

.money-icon {
  background: linear-gradient(135deg, #67c23a 0%, #85ce61 100%);
}

.supplier-icon {
  background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);
}

.instock-icon {
  background: linear-gradient(135deg, #909399 0%, #a6a9ad 100%);
}

.stat-content {
  flex: 1;
  min-width: 0;
}

.stat-label {
  font-size: 13px;
  color: #909399;
  margin-bottom: 8px;
}

.stat-content :deep(.el-statistic__content) {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
}

.suffix-text {
  font-size: 14px;
  color: #909399;
  margin-left: 4px;
}

.content-row {
  margin-bottom: 16px;
}

.chart-card,
.quick-actions-card {
  border-radius: 12px;
  height: 100%;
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
  display: flex;
  align-items: center;
  gap: 8px;
}

.card-title .el-icon {
  color: #409eff;
}

.trend-chart {
  height: 320px;
  width: 100%;
}

.quick-actions {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.quick-actions .el-button {
  height: 44px;
  font-size: 15px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.orders-card {
  border-radius: 12px;
}

.amount-text {
  color: #f56c6c;
  font-weight: 600;
  font-size: 15px;
}

.product-item {
  display: flex;
  gap: 12px;
  margin-bottom: 12px;
  align-items: center;
}
</style>
