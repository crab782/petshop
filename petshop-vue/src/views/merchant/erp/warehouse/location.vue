<template>
  <div class="location-page">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>库存定位</span>
          <el-button type="primary" @click="openScanDialog">
            <el-icon><Scanner /></el-icon>
            扫码定位
          </el-button>
        </div>
      </template>

      <!-- 商品定位搜索 -->
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="商品名称/编码">
          <el-input 
            v-model="searchForm.keyword" 
            placeholder="请输入商品名称或编码"
            clearable
            @keyup.enter="searchLocation"
          />
        </el-form-item>
        <el-form-item label="仓库">
          <el-select v-model="searchForm.warehouse_id" placeholder="请选择仓库" clearable>
            <el-option label="主仓库" :value="1" />
            <el-option label="冷链仓库" :value="2" />
            <el-option label="副仓库" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="searchLocation">查询</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- 定位结果 -->
      <div v-if="locationResults.length > 0" class="location-results">
        <h3>定位结果</h3>
        <el-table :data="locationResults" stripe style="width: 100%">
          <el-table-column prop="product_name" label="商品名称" />
          <el-table-column prop="product_code" label="商品编码" />
          <el-table-column prop="warehouse_name" label="仓库" width="120" />
          <el-table-column prop="zone" label="区域" width="100" />
          <el-table-column prop="shelf_code" label="货架" width="120" />
          <el-table-column prop="layer" label="层数" width="80" />
          <el-table-column prop="quantity" label="库存数量" width="100" />
          <el-table-column label="操作" width="150" fixed="right">
            <template #default="{ row }">
              <el-button type="primary" size="small" @click="viewShelfDetail(row)">
                查看货架
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <!-- 可视化货架图 -->
      <div v-if="currentShelfData.shelf_code" class="shelf-visualization">
        <el-divider>货架可视化</el-divider>
        <div class="shelf-container">
          <div class="shelf-info">
            <h4>{{ currentShelfData.warehouse_name }} - {{ currentShelfData.shelf_code }}</h4>
            <p>层数：{{ currentShelfData.layers }} | 容量：{{ currentShelfData.capacity }} | 利用率：{{ currentShelfData.utilization }}%</p>
          </div>
          <div class="shelf-layers">
            <div 
              v-for="layer in currentShelfData.layers" 
              :key="layer"
              class="shelf-layer"
              :class="{ 'has-items': getLayerItems(layer).length > 0 }"
            >
              <div class="layer-label">第{{ layer }}层</div>
              <div class="layer-content">
                <el-tag 
                  v-for="(item, index) in getLayerItems(layer)" 
                  :key="index"
                  size="small"
                  class="product-tag"
                >
                  {{ item.product_name }} ({{ item.quantity }})
                </el-tag>
                <span v-if="getLayerItems(layer).length === 0" class="empty-layer">空闲</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 拣货路径优化建议 -->
      <div v-if="locationResults.length > 0" class="path-optimization">
        <el-divider>拣货路径优化建议</el-divider>
        <el-alert
          title="最优拣货路径"
          type="info"
          :closable="false"
          show-icon
        >
          <template #default>
            <div class="path-steps">
              <div 
                v-for="(step, index) in optimizedPath" 
                :key="index"
                class="path-step"
              >
                <el-icon><Position /></el-icon>
                <span>{{ step }}</span>
              </div>
            </div>
          </template>
        </el-alert>
      </div>
    </el-card>

    <!-- 扫码定位对话框 -->
    <el-dialog 
      v-model="scanDialogVisible" 
      title="扫码定位" 
      width="500px"
      destroy-on-close
    >
      <el-form label-width="100px">
        <el-form-item label="商品条码">
          <el-input 
            v-model="scanCode" 
            placeholder="请扫描或输入商品条码"
            autofocus
            @keyup.enter="scanSubmit"
          >
            <template #prefix>
              <el-icon><Scanner /></el-icon>
            </template>
          </el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="scanDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="scanSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { Scanner, Position } from '@element-plus/icons-vue'

// 搜索表单
const searchForm = reactive({
  keyword: '',
  warehouse_id: null as number | null
})

// 定位结果
const locationResults = ref<any[]>([])

// 当前货架数据
const currentShelfData = reactive({
  warehouse_name: '',
  shelf_code: '',
  layers: 0,
  capacity: 0,
  utilization: 0,
  items: [] as any[]
})

// 扫码对话框
const scanDialogVisible = ref(false)
const scanCode = ref('')

// 优化路径
const optimizedPath = computed(() => {
  if (locationResults.value.length === 0) return []
  
  // 简单的路径优化逻辑：按仓库和货架排序
  const sorted = [...locationResults.value].sort((a, b) => {
    if (a.warehouse_id !== b.warehouse_id) {
      return a.warehouse_id - b.warehouse_id
    }
    return a.shelf_code.localeCompare(b.shelf_code)
  })
  
  return sorted.map(item => 
    `${item.warehouse_name} → ${item.zone}区 → ${item.shelf_code} → 第${item.layer}层`
  )
})

// 搜索定位
const searchLocation = async () => {
  if (!searchForm.keyword && !searchForm.warehouse_id) {
    return
  }
  
  try {
    // 模拟数据
    locationResults.value = [
      {
        id: 1,
        product_name: '狗粮 10kg',
        product_code: 'P001',
        warehouse_id: 1,
        warehouse_name: '主仓库',
        zone: 'A',
        shelf_code: 'SH-A-001',
        layer: 1,
        quantity: 50
      },
      {
        id: 2,
        product_name: '狗粮 10kg',
        product_code: 'P001',
        warehouse_id: 1,
        warehouse_name: '主仓库',
        zone: 'B',
        shelf_code: 'SH-B-002',
        layer: 2,
        quantity: 30
      },
      {
        id: 3,
        product_name: '猫粮 10kg',
        product_code: 'P002',
        warehouse_id: 1,
        warehouse_name: '主仓库',
        zone: 'A',
        shelf_code: 'SH-A-001',
        layer: 2,
        quantity: 40
      }
    ]
    
    // 如果有搜索结果，自动显示第一个货架详情
    if (locationResults.value.length > 0) {
      viewShelfDetail(locationResults.value[0])
    }
  } catch (error) {
    console.error('搜索定位失败:', error)
  }
}

// 重置搜索
const resetSearch = () => {
  searchForm.keyword = ''
  searchForm.warehouse_id = null
  locationResults.value = []
  currentShelfData.shelf_code = ''
}

// 查看货架详情
const viewShelfDetail = (row: any) => {
  currentShelfData.warehouse_name = row.warehouse_name
  currentShelfData.shelf_code = row.shelf_code
  currentShelfData.layers = 4
  currentShelfData.capacity = 200
  currentShelfData.utilization = 75
  currentShelfData.items = [
    { product_name: '狗粮 10kg', product_code: 'P001', layer: 1, quantity: 50 },
    { product_name: '猫粮 10kg', product_code: 'P002', layer: 2, quantity: 40 },
    { product_name: '宠物零食', product_code: 'P003', layer: 3, quantity: 60 },
    { product_name: '宠物玩具', product_code: 'P004', layer: 1, quantity: 30 }
  ]
}

// 获取指定层的商品
const getLayerItems = (layer: number) => {
  return currentShelfData.items.filter(item => item.layer === layer)
}

// 打开扫码对话框
const openScanDialog = () => {
  scanCode.value = ''
  scanDialogVisible.value = true
}

// 扫码提交
const scanSubmit = async () => {
  if (!scanCode.value) {
    return
  }
  
  try {
    // 模拟扫码搜索
    searchForm.keyword = scanCode.value
    await searchLocation()
    scanDialogVisible.value = false
  } catch (error) {
    console.error('扫码失败:', error)
  }
}
</script>

<style scoped>
.location-page {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.search-form {
  margin-bottom: 20px;
}

.location-results {
  margin-top: 20px;
}

.location-results h3 {
  margin-bottom: 15px;
  color: #303133;
}

.shelf-visualization {
  margin-top: 30px;
}

.shelf-container {
  background: #f5f7fa;
  padding: 20px;
  border-radius: 4px;
}

.shelf-info {
  margin-bottom: 20px;
}

.shelf-info h4 {
  margin: 0 0 10px 0;
  color: #303133;
}

.shelf-info p {
  margin: 0;
  color: #606266;
}

.shelf-layers {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.shelf-layer {
  display: flex;
  align-items: center;
  background: #fff;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  padding: 10px;
  min-height: 60px;
}

.shelf-layer.has-items {
  border-color: #409eff;
  background: #ecf5ff;
}

.layer-label {
  width: 80px;
  font-weight: bold;
  color: #606266;
}

.layer-content {
  flex: 1;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.product-tag {
  margin-right: 5px;
}

.empty-layer {
  color: #909399;
  font-style: italic;
}

.path-optimization {
  margin-top: 30px;
}

.path-steps {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.path-step {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 0;
}

.path-step .el-icon {
  color: #409eff;
  font-size: 16px;
}
</style>
