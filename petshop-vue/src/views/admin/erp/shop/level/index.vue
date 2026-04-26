<script setup lang="ts">
defineOptions({
  name: 'ShopLevel'
})

import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getShopLevelList, getShopLevelStatistics, updateShopLevel, type ShopLevel } from '@/api/erp/shop-level'
import { TrendCharts, Medal, Search } from '@element-plus/icons-vue'

const loading = ref(false)
const levels = ref<ShopLevel[]>([])
const statistics = ref<any>({})
const detailDialogVisible = ref(false)
const adjustDialogVisible = ref(false)
const benefitsDialogVisible = ref(false)
const selectedLevel = ref<ShopLevel | null>(null)
const searchKeyword = ref('')
const selectedRows = ref<ShopLevel[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 状态筛选
const statusFilter = ref('')

// 统计数据
const statsCards = ref([
  { title: '总等级数', value: 0, icon: 'fa fa-layer-group', iconColor: 'primary' },
  { title: '普通店铺', value: 0, icon: 'fa fa-store', iconColor: 'info' },
  { title: '优质店铺', value: 0, icon: 'fa fa-star', iconColor: 'warning' },
  { title: '金牌店铺', value: 0, icon: 'fa fa-medal', iconColor: 'yellow-600' },
  { title: '钻石店铺', value: 0, icon: 'fa fa-gem', iconColor: 'cyan-600' }
])

const fetchLevelList = async () => {
  loading.value = true
  try {
    const params: any = {
      page: currentPage.value,
      pageSize: pageSize.value,
      keyword: searchKeyword.value
    }
    
    if (statusFilter.value) {
      params.status = statusFilter.value
    }
    
    const res = await getShopLevelList(params)
    levels.value = res.data || []
    total.value = res.total || 0
  } catch {
    ElMessage.error('获取店铺等级列表失败')
  } finally {
    loading.value = false
  }
}

const fetchStatistics = async () => {
  try {
    const res = await getShopLevelStatistics()
    statistics.value = res.data || {}
    updateStatsCards()
  } catch (error) {
    console.error('获取统计数据失败:', error)
  }
}

const updateStatsCards = () => {
  if (statistics.value) {
    statsCards.value[0].value = statistics.value.total || 0
    statsCards.value[1].value = statistics.value.normal || 0
    statsCards.value[2].value = statistics.value.quality || 0
    statsCards.value[3].value = statistics.value.gold || 0
    statsCards.value[4].value = statistics.value.diamond || 0
  }
}

const handleSearch = () => {
  currentPage.value = 1
  fetchLevelList()
}

const handleReset = () => {
  searchKeyword.value = ''
  statusFilter.value = ''
  currentPage.value = 1
  fetchLevelList()
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  fetchLevelList()
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  fetchLevelList()
}

const handleSelectionChange = (rows: ShopLevel[]) => {
  selectedRows.value = rows
}

const handleViewDetail = (row: ShopLevel) => {
  selectedLevel.value = row
  detailDialogVisible.value = true
}

const handleAdjustLevel = (row: ShopLevel) => {
  selectedLevel.value = row
  adjustDialogVisible.value = true
}

const handleViewBenefits = (row: ShopLevel) => {
  selectedLevel.value = row
  benefitsDialogVisible.value = true
}

const handleSaveAdjustment = async () => {
  if (!selectedLevel.value) return
  try {
    await ElMessageBox.confirm('确认保存等级调整？', '确认提示', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await updateShopLevel(selectedLevel.value.id, selectedLevel.value)
    ElMessage.success('等级调整成功')
    adjustDialogVisible.value = false
    fetchLevelList()
    fetchStatistics()
  } catch (err: unknown) {
    if (err !== 'cancel') {
      ElMessage.error('操作失败')
    }
  }
}

// 状态标签颜色
const getStatusTagType = (status: string) => {
  switch (status) {
    case 'enabled':
      return 'success'
    case 'disabled':
      return 'info'
    default:
      return 'info'
  }
}

// 状态文本转换
const getStatusText = (status: string) => {
  switch (status) {
    case 'enabled':
      return '启用'
    case 'disabled':
      return '禁用'
    default:
      return status
  }
}

// 等级徽章样式
const getLevelBadgeClass = (levelCode: string) => {
  switch (levelCode) {
    case 'normal':
      return 'level-normal'
    case 'quality':
      return 'level-quality'
    case 'gold':
      return 'level-gold'
    case 'diamond':
      return 'level-diamond'
    default:
      return 'level-normal'
  }
}

// 等级文本
const getLevelText = (levelCode: string) => {
  switch (levelCode) {
    case 'normal':
      return '普通'
    case 'quality':
      return '优质'
    case 'gold':
      return '金牌'
    case 'diamond':
      return '钻石'
    default:
      return levelCode
  }
}

onMounted(() => {
  fetchLevelList()
  fetchStatistics()
})
</script>

<template>
  <div class="level-page">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>店铺管理</el-breadcrumb-item>
      <el-breadcrumb-item>店铺等级</el-breadcrumb-item>
    </el-breadcrumb>

    <!-- 统计卡片 -->
    <div class="stats-section">
      <el-row :gutter="16">
        <el-col :xs="24" :sm="12" :md="8" :lg="4" v-for="(stat, index) in statsCards" :key="index">
          <el-card shadow="hover" class="stat-card">
            <div class="stat-content">
              <div class="stat-icon" :class="`bg-${stat.iconColor}/20`">
                <i :class="`${stat.icon} text-${stat.iconColor} text-2xl`"></i>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ stat.value }}</div>
                <div class="stat-title">{{ stat.title }}</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 搜索栏 -->
    <el-card shadow="hover" class="search-card">
      <div class="search-bar">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索等级名称"
          :prefix-icon="Search"
          clearable
          style="max-width: 300px"
          @keyup.enter="handleSearch"
        />
        
        <el-select
          v-model="statusFilter"
          placeholder="状态"
          clearable
          style="max-width: 120px"
        >
          <el-option label="启用" value="enabled" />
          <el-option label="禁用" value="disabled" />
        </el-select>

        <el-button type="primary" :icon="Search" @click="handleSearch">搜索</el-button>
        <el-button :icon="Search" @click="handleReset">重置</el-button>
      </div>
    </el-card>

    <!-- 表格 -->
    <el-card shadow="hover" class="table-card">
      <template #header>
        <div class="card-header">
          <span class="title">店铺等级列表</span>
          <el-button type="primary" @click="fetchLevelList" :loading="loading">
            刷新列表
          </el-button>
        </div>
      </template>

      <el-table
        :data="levels"
        v-loading="loading"
        stripe
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="等级 ID" width="80" />
        <el-table-column prop="levelName" label="等级名称" min-width="120" />
        <el-table-column prop="levelCode" label="等级代码" width="120">
          <template #default="{ row }">
            <span :class="['level-badge', getLevelBadgeClass(row.levelCode)]">
              {{ getLevelText(row.levelCode) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="minScore" label="最低评分" width="100" />
        <el-table-column prop="minTransactionAmount" label="最低交易额" width="120">
          <template #default="{ row }">
            ¥{{ row.minTransactionAmount }}
          </template>
        </el-table-column>
        <el-table-column prop="minOrderCount" label="最低订单数" width="100" />
        <el-table-column prop="sortOrder" label="排序" width="80" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              :icon="Medal"
              @click="handleAdjustLevel(row)"
            >
              调整等级
            </el-button>
            <el-button
              type="success"
              size="small"
              @click="handleViewBenefits(row)"
            >
              查看权益
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-if="total > 0"
        :current-page="currentPage"
        :page-size="pageSize"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handlePageChange"
        style="margin-top: 20px; justify-content: flex-end;"
      />

      <el-empty v-if="!loading && levels.length === 0" description="暂无店铺等级记录" />
    </el-card>

    <!-- 详情对话框 -->
    <el-dialog v-model="detailDialogVisible" title="等级详情" width="600px">
      <div v-if="selectedLevel" class="level-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="等级 ID">{{ selectedLevel.id }}</el-descriptions-item>
          <el-descriptions-item label="等级名称">{{ selectedLevel.levelName }}</el-descriptions-item>
          <el-descriptions-item label="等级代码">{{ selectedLevel.levelCode }}</el-descriptions-item>
          <el-descriptions-item label="最低评分">{{ selectedLevel.minScore }}</el-descriptions-item>
          <el-descriptions-item label="最低交易额">¥{{ selectedLevel.minTransactionAmount }}</el-descriptions-item>
          <el-descriptions-item label="最低订单数">{{ selectedLevel.minOrderCount }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusTagType(selectedLevel.status)">
              {{ getStatusText(selectedLevel.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="排序">{{ selectedLevel.sortOrder }}</el-descriptions-item>
          <el-descriptions-item label="描述" :span="2">{{ selectedLevel.description || '-' }}</el-descriptions-item>
        </el-descriptions>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="detailDialogVisible = false">关闭</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 调整等级对话框 -->
    <el-dialog v-model="adjustDialogVisible" title="调整等级" width="600px">
      <div v-if="selectedLevel" class="adjust-content">
        <el-form label-width="120px">
          <el-form-item label="等级名称">
            <el-input v-model="selectedLevel.levelName" />
          </el-form-item>
          <el-form-item label="最低评分">
            <el-input-number
              v-model="selectedLevel.minScore"
              :min="0"
              :max="100"
              style="width: 100%"
            />
          </el-form-item>
          <el-form-item label="最低交易额">
            <el-input-number
              v-model="selectedLevel.minTransactionAmount"
              :min="0"
              style="width: 100%"
            />
          </el-form-item>
          <el-form-item label="最低订单数">
            <el-input-number
              v-model="selectedLevel.minOrderCount"
              :min="0"
              style="width: 100%"
            />
          </el-form-item>
          <el-form-item label="排序">
            <el-input-number
              v-model="selectedLevel.sortOrder"
              :min="0"
              style="width: 100%"
            />
          </el-form-item>
          <el-form-item label="状态">
            <el-switch
              v-model="selectedLevel.status"
              active-value="enabled"
              inactive-value="disabled"
              active-text="启用"
              inactive-text="禁用"
            />
          </el-form-item>
          <el-form-item label="描述">
            <el-input
              v-model="selectedLevel.description"
              type="textarea"
              :rows="3"
            />
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="adjustDialogVisible = false">取消</el-button>
          <el-button type="primary" :loading="loading" @click="handleSaveAdjustment">
            保存
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 查看权益对话框 -->
    <el-dialog v-model="benefitsDialogVisible" title="等级权益" width="700px">
      <div v-if="selectedLevel" class="benefits-content">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="等级名称">{{ selectedLevel.levelName }}</el-descriptions-item>
          <el-descriptions-item label="等级描述">{{ selectedLevel.description || '-' }}</el-descriptions-item>
        </el-descriptions>

        <div class="benefits-section">
          <h4>平台权益</h4>
          <el-tag
            v-for="(benefit, index) in selectedLevel.benefits"
            :key="index"
            type="success"
            style="margin-right: 8px; margin-bottom: 8px;"
          >
            {{ benefit }}
          </el-tag>
          <el-empty v-if="!selectedLevel.benefits || selectedLevel.benefits.length === 0" description="暂无权益" />
        </div>

        <div class="privileges-section">
          <h4>特权说明</h4>
          <el-tag
            v-for="(privilege, index) in selectedLevel.privileges"
            :key="index"
            type="warning"
            style="margin-right: 8px; margin-bottom: 8px;"
          >
            {{ privilege }}
          </el-tag>
          <el-empty v-if="!selectedLevel.privileges || selectedLevel.privileges.length === 0" description="暂无特权" />
        </div>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="benefitsDialogVisible = false">关闭</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.level-page {
  padding: 0;
}

.stats-section {
  margin-top: 20px;
  margin-bottom: 20px;
}

.stat-card {
  margin-bottom: 16px;
  border-radius: 8px;
  overflow: hidden;
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  line-height: 1;
}

.stat-title {
  font-size: 14px;
  color: #666;
  margin-top: 4px;
}

.search-card {
  margin-bottom: 20px;
}

.search-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.table-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title {
  font-size: 16px;
  font-weight: 600;
}

.level-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.level-normal {
  background-color: #f5f5f5;
  color: #666;
}

.level-quality {
  background-color: #ffecb3;
  color: #ff8f00;
}

.level-gold {
  background-color: #ffe082;
  color: #ffa000;
}

.level-diamond {
  background-color: #b2ebf2;
  color: #0097a7;
}

.level-detail {
  padding: 10px 0;
}

.adjust-content {
  padding: 10px 0;
}

.benefits-content {
  padding: 10px 0;
}

.benefits-section,
.privileges-section {
  margin-top: 20px;
}

.benefits-section h4,
.privileges-section h4 {
  margin-bottom: 10px;
  font-size: 14px;
  color: #606266;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
