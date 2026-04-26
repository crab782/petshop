<template>
  <div class="location-page">
    <el-row :gutter="20">
      <!-- 左侧搜索和结果 -->
      <el-col :span="16">
        <el-card shadow="never">
          <!-- 搜索区域 -->
          <div class="search-area">
            <el-form :model="searchForm" inline>
              <el-form-item label="商品搜索">
                <el-radio-group v-model="searchType">
                  <el-radio label="name">商品名称</el-radio>
                  <el-radio label="sku">SKU 编码</el-radio>
                </el-radio-group>
              </el-form-item>
              <el-form-item label="关键字">
                <el-input
                  v-model="searchForm.keyword"
                  :placeholder="`请输入${searchType === 'name' ? '商品名称' : 'SKU 编码'}`"
                  clearable
                  style="width: 300px"
                  @keyup.enter="handleSearch"
                >
                  <template #append>
                    <el-button @click="handleSearch">
                      <el-icon><Search /></el-icon>
                      搜索
                    </el-button>
                  </template>
                </el-input>
              </el-form-item>
              <el-form-item>
                <el-button @click="handleScan">
                  <el-icon><Camera /></el-icon>
                  扫码定位
                </el-button>
              </el-form-item>
            </el-form>
          </div>

          <!-- 定位结果 -->
          <div v-if="searchResult.length > 0" class="result-section">
            <div class="result-header">
              <h3>定位结果 (共{{ searchResult.length }}条)</h3>
              <el-button type="primary" size="small" @click="handleExport">
                <el-icon><Download /></el-icon>
                导出结果
              </el-button>
            </div>

            <el-table :data="searchResult" border>
              <el-table-column prop="productCode" label="商品编码" width="120" />
              <el-table-column prop="productName" label="商品名称" min-width="180" />
              <el-table-column prop="sku" label="SKU 编码" width="150" />
              <el-table-column prop="warehouseName" label="仓库" width="100" />
              <el-table-column prop="zoneName" label="区域" width="80" />
              <el-table-column prop="shelfCode" label="货架" width="100" />
              <el-table-column prop="layer" label="层" width="60" align="center" />
              <el-table-column prop="quantity" label="库存数量" width="100" align="right" />
              <el-table-column label="操作" width="180" fixed="right">
                <template #default="{ row }">
                  <el-button link type="primary" @click="handleViewLocation(row)">
                    <el-icon><Location /></el-icon>
                    查看库位
                  </el-button>
                  <el-button link type="success" @click="handleOptimizePath(row)">
                    <el-icon><Guide /></el-icon>
                    拣货路径
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>

          <!-- 空状态 -->
          <el-empty
            v-else
            description="请输入商品名称或 SKU 编码进行搜索"
            :image-size="200"
          >
            <template #image>
              <el-icon :size="100" color="#909399"><Search /></el-icon>
            </template>
          </el-empty>
        </el-card>
      </el-col>

      <!-- 右侧库位图和路径优化 -->
      <el-col :span="8">
        <!-- 库位图可视化 -->
        <el-card shadow="never" class="map-card">
          <template #header>
            <div class="card-header">
              <span class="card-title">库位可视化</span>
            </div>
          </template>
          <div ref="locationMapRef" class="map-container"></div>
        </el-card>

        <!-- 拣货路径优化 -->
        <el-card shadow="never" class="path-card" style="margin-top: 20px;">
          <template #header>
            <div class="card-header">
              <span class="card-title">拣货路径优化</span>
            </div>
          </template>
          <div v-if="selectedProduct" class="path-info">
            <div class="product-info">
              <div class="product-name">{{ selectedProduct.productName }}</div>
              <div class="product-sku">SKU: {{ selectedProduct.sku }}</div>
            </div>
            <el-divider />
            <div class="path-steps">
              <el-steps direction="vertical" :active="3">
                <el-step title="起点" description="仓库入口" />
                <el-step :title="selectedProduct.warehouseName" :description="`进入${selectedProduct.zoneName}区`" />
                <el-step :title="`找到货架${selectedProduct.shelfCode}`" description="定位到具体层" />
                <el-step title="终点" :description="`第${selectedProduct.layer}层，库存${selectedProduct.quantity}件`" />
              </el-steps>
            </div>
            <div class="path-tips">
              <el-alert
                title="优化建议"
                type="info"
                :closable="false"
                show-icon
              >
                <p>推荐路线：最短路径约 120 米，预计耗时 3 分钟</p>
                <p>提示：{{ selectedProduct.zoneName }}区当前人流量较少，建议优先拣货</p>
              </el-alert>
            </div>
          </div>
          <el-empty v-else description="请选择商品查看拣货路径" />
        </el-card>
      </el-col>
    </el-row>

    <!-- 扫码对话框 -->
    <el-dialog
      v-model="scanDialogVisible"
      title="扫码定位"
      width="500px"
    >
      <div class="scan-section">
        <el-alert
          title="请使用扫码枪或手动输入条形码"
          type="info"
          :closable="false"
          show-icon
          style="margin-bottom: 20px;"
        />
        <el-form>
          <el-form-item label="条形码">
            <el-input
              ref="scanInputRef"
              v-model="scanCode"
              placeholder="请使用扫码枪扫描或手动输入"
              @keyup.enter="handleScanConfirm"
            >
              <template #append>
                <el-button @click="handleScanConfirm">确定</el-button>
              </template>
            </el-input>
          </el-form-item>
        </el-form>
        <div class="scan-tips">
          <p>支持扫描的条码类型：</p>
          <el-tag size="small" style="margin-right: 8px;">商品条形码</el-tag>
          <el-tag size="small" style="margin-right: 8px;">库位码</el-tag>
          <el-tag size="small">货架二维码</el-tag>
        </div>
      </div>
      <template #footer>
        <el-button @click="scanDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleScanConfirm">确定</el-button>
      </template>
    </el-dialog>

    <!-- 库位详情对话框 -->
    <el-dialog
      v-model="locationDetailVisible"
      title="库位详情"
      width="700px"
    >
      <el-descriptions :column="2" border v-if="currentLocation">
        <el-descriptions-item label="商品编码">{{ currentLocation.productCode }}</el-descriptions-item>
        <el-descriptions-item label="商品名称" :span="2">{{ currentLocation.productName }}</el-descriptions-item>
        <el-descriptions-item label="SKU 编码">{{ currentLocation.sku }}</el-descriptions-item>
        <el-descriptions-item label="规格型号">{{ currentLocation.spec || '-' }}</el-descriptions-item>
        <el-descriptions-item label="仓库">{{ currentLocation.warehouseName }}</el-descriptions-item>
        <el-descriptions-item label="区域">{{ currentLocation.zoneName }}</el-descriptions-item>
        <el-descriptions-item label="货架编号">{{ currentLocation.shelfCode }}</el-descriptions-item>
        <el-descriptions-item label="层号">第{{ currentLocation.layer }}层</el-descriptions-item>
        <el-descriptions-item label="库位编码">{{ currentLocation.locationCode }}</el-descriptions-item>
        <el-descriptions-item label="库存数量">{{ currentLocation.quantity }} 件</el-descriptions-item>
        <el-descriptions-item label="锁定数量">{{ currentLocation.lockedQuantity || 0 }} 件</el-descriptions-item>
        <el-descriptions-item label="可用数量">{{ currentLocation.availableQuantity || currentLocation.quantity }} 件</el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="locationDetailVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import { Search, Camera, Download, Location, Guide } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import type { ECharts } from 'echarts'

// 类型定义
interface ProductLocation {
  productCode: string
  productName: string
  sku: string
  spec?: string
  warehouseName: string
  zoneName: string
  shelfCode: string
  layer: number
  quantity: number
  locationCode: string
  lockedQuantity?: number
  availableQuantity?: number
}

// 搜索类型
const searchType = ref<'name' | 'sku'>('name')

// 搜索表单
const searchForm = reactive({
  keyword: ''
})

// 搜索结果
const searchResult = ref<ProductLocation[]>([])

// 当前选中的商品
const selectedProduct = ref<ProductLocation | null>(null)

// 当前库位详情
const currentLocation = ref<ProductLocation | null>(null)

// 对话框
const scanDialogVisible = ref(false)
const locationDetailVisible = ref(false)
const scanCode = ref('')

// 图表
const locationMapRef = ref<HTMLElement | null>(null)
let locationMapChart: ECharts | null = null

// 搜索
const handleSearch = async () => {
  if (!searchForm.keyword.trim()) {
    ElMessage.warning('请输入搜索关键字')
    return
  }

  try {
    // TODO: 调用后端 API
    // 模拟数据
    searchResult.value = [
      {
        productCode: 'P001',
        productName: '宠物粮食 5kg',
        sku: 'SKU-001-5KG',
        spec: '5kg/袋',
        warehouseName: '一号仓库',
        zoneName: 'A 区',
        shelfCode: 'SH-001',
        layer: 2,
        quantity: 150,
        locationCode: 'LOC-A-001-2',
        lockedQuantity: 20,
        availableQuantity: 130
      },
      {
        productCode: 'P001',
        productName: '宠物粮食 5kg',
        sku: 'SKU-001-5KG',
        spec: '5kg/袋',
        warehouseName: '一号仓库',
        zoneName: 'B 区',
        shelfCode: 'SH-005',
        layer: 3,
        quantity: 80,
        locationCode: 'LOC-B-005-3',
        lockedQuantity: 10,
        availableQuantity: 70
      },
      {
        productCode: 'P002',
        productName: '宠物零食礼盒',
        sku: 'SKU-002-GIFT',
        spec: '礼盒装',
        warehouseName: '二号仓库',
        zoneName: 'C 区',
        shelfCode: 'SH-010',
        layer: 1,
        quantity: 200,
        locationCode: 'LOC-C-010-1'
      }
    ]

    if (searchResult.value.length > 0) {
      selectedProduct.value = searchResult.value[0]
      initLocationMap()
    }
  } catch (error) {
    ElMessage.error('搜索失败')
  }
}

// 扫码
const handleScan = () => {
  scanCode.value = ''
  scanDialogVisible.value = true
  nextTick(() => {
    // 聚焦输入框
  })
}

// 确认扫码
const handleScanConfirm = async () => {
  if (!scanCode.value.trim()) {
    ElMessage.warning('请输入条码')
    return
  }

  try {
    // TODO: 调用后端 API
    // 模拟扫码结果
    searchResult.value = [
      {
        productCode: 'P001',
        productName: '宠物粮食 5kg',
        sku: 'SKU-001-5KG',
        spec: '5kg/袋',
        warehouseName: '一号仓库',
        zoneName: 'A 区',
        shelfCode: 'SH-001',
        layer: 2,
        quantity: 150,
        locationCode: 'LOC-A-001-2',
        lockedQuantity: 20,
        availableQuantity: 130
      }
    ]

    if (searchResult.value.length > 0) {
      selectedProduct.value = searchResult.value[0]
      initLocationMap()
    }

    scanDialogVisible.value = false
    ElMessage.success('扫码成功')
  } catch (error) {
    ElMessage.error('扫码失败')
  }
}

// 查看库位
const handleViewLocation = (row: ProductLocation) => {
  currentLocation.value = row
  locationDetailVisible.value = true
}

// 优化路径
const handleOptimizePath = (row: ProductLocation) => {
  selectedProduct.value = row
  ElMessage.success('已生成最优拣货路径')
}

// 导出结果
const handleExport = () => {
  ElMessage.info('导出功能开发中')
  // TODO: 导出为 Excel
}

// 初始化库位图
const initLocationMap = () => {
  if (!locationMapRef.value || !selectedProduct.value) return

  locationMapChart = echarts.init(locationMapRef.value)

  // 模拟库位图数据
  const option = {
    tooltip: {
      formatter: '{b}'
    },
    series: [
      {
        type: 'heatmap',
        data: [
          [0, 0, 10], [1, 0, 20], [2, 0, 30],
          [0, 1, 40], [1, 1, 50], [2, 1, 60],
          [0, 2, 70], [1, 2, 80], [2, 2, 90]
        ],
        itemStyle: {
          emphasis: {
            shadowBlur: 10,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        },
        label: {
          show: true,
          formatter: '{c}%'
        }
      }
    ]
  }

  locationMapChart.setOption(option)
}

// 窗口大小变化时重新渲染图表
const handleResize = () => {
  if (locationMapChart) {
    locationMapChart.resize()
  }
}

onMounted(async () => {
  await nextTick()
  window.addEventListener('resize', handleResize)
})
</script>

<style scoped lang="scss">
.location-page {
  padding: 20px;
  
  .search-area {
    margin-bottom: 20px;
  }
  
  .result-section {
    .result-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
      
      h3 {
        margin: 0;
        font-size: 16px;
        color: #303133;
      }
    }
  }
  
  .map-card,
  .path-card {
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      
      .card-title {
        font-size: 16px;
        font-weight: bold;
      }
    }
    
    .map-container {
      height: 300px;
      width: 100%;
    }
  }
  
  .path-info {
    .product-info {
      .product-name {
        font-size: 16px;
        font-weight: bold;
        color: #303133;
        margin-bottom: 8px;
      }
      
      .product-sku {
        font-size: 14px;
        color: #909399;
      }
    }
    
    .path-steps {
      margin: 20px 0;
    }
    
    .path-tips {
      .el-alert {
        p {
          margin: 8px 0;
          font-size: 13px;
          line-height: 1.6;
        }
      }
    }
  }
  
  .scan-section {
    .scan-tips {
      margin-top: 16px;
      padding: 12px;
      background: #f5f7fa;
      border-radius: 4px;
      
      p {
        margin: 0 0 8px 0;
        font-size: 13px;
        color: #606266;
      }
    }
  }
}
</style>
