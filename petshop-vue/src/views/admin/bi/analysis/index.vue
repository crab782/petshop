<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { DataAnalysis, TrendCharts as TrendChartsIcon, User, Shop as StoreIcon, ShoppingCart, Promotion, DataLine } from '@element-plus/icons-vue'

const router = useRouter()
const loading = ref(false)

const analysisPages = [
  {
    title: '用户行为分析',
    description: '用户路径桑基图、转化漏斗、留存率曲线、行为画像雷达图',
    icon: User,
    color: '#409EFF',
    path: '/admin/bi/analysis/users'
  },
  {
    title: '店铺运营分析',
    description: '店铺活动趋势、服务质量评分、健康度仪表盘、店铺对比',
    icon: StoreIcon,
    color: '#67C23A',
    path: '/admin/bi/analysis/shops'
  },
  {
    title: '商品销售分析',
    description: '销售趋势、库存周转热力图、利润分析、ABC 分类',
    icon: ShoppingCart,
    color: '#E6A23C',
    path: '/admin/bi/analysis/products'
  },
  {
    title: '营销效果分析',
    description: '活动参与统计、转化漏斗、ROI 对比、渠道效果雷达图',
    icon: Promotion,
    color: '#F56C6C',
    path: '/admin/bi/analysis/marketing'
  },
  {
    title: '多维度分析',
    description: '自定义维度组合、动态图表展示、方案保存、数据钻取',
    icon: DataLine,
    color: '#909399',
    path: '/admin/bi/analysis/multi-dimension'
  }
]

const handleNavigate = (path: string) => {
  router.push(path)
}
</script>

<template>
  <div class="bi-analysis">
    <h2 class="page-title">数据分析中心</h2>
    
    <el-row :gutter="24" class="page-grid">
      <el-col :span="24">
        <el-alert
          title="BI 分析中心"
          description="提供 5 个维度的数据分析页面，包含用户行为、店铺运营、商品销售、营销效果和多维度分析"
          type="info"
          :closable="false"
          show-icon
          style="margin-bottom: 24px;"
        />
      </el-col>
      
      <el-col :span="24">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>分析页面导航</span>
              <el-tag type="info">共 5 个分析页面</el-tag>
            </div>
          </template>
          
          <el-row :gutter="20">
            <el-col :span="8" v-for="(page, index) in analysisPages" :key="index">
              <el-card
                shadow="hover"
                class="page-card"
                @click="handleNavigate(page.path)"
                :body-style="{ padding: '20px' }"
              >
                <div class="page-card-content">
                  <div class="page-icon" :style="{ backgroundColor: page.color }">
                    <el-icon :size="32">
                      <component :is="page.icon" />
                    </el-icon>
                  </div>
                  <h3 class="page-title-inner">{{ page.title }}</h3>
                  <p class="page-description">{{ page.description }}</p>
                  <el-button type="primary" link class="navigate-btn">
                    进入分析 <el-icon><DataLine /></el-icon>
                  </el-button>
                </div>
              </el-card>
            </el-col>
          </el-row>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<style scoped>
.bi-analysis {
  padding: 20px;
}

.page-title {
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 24px;
  color: #333;
}

.page-grid {
  margin-top: 24px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-card {
  margin-bottom: 20px;
  cursor: pointer;
  transition: all 0.3s;
}

.page-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
}

.page-card-content {
  text-align: center;
}

.page-icon {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 16px;
  color: #fff;
}

.page-title-inner {
  font-size: 18px;
  font-weight: bold;
  color: #333;
  margin: 0 0 12px;
}

.page-description {
  font-size: 14px;
  color: #666;
  line-height: 1.6;
  margin-bottom: 16px;
  min-height: 42px;
}

.navigate-btn {
  font-size: 14px;
}
</style>


