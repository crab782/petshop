<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElTableV2, ElAutoResizer } from 'element-plus'
import type { Column } from 'element-plus'
import { TrendCharts, DataAnalysis, Warning } from '@element-plus/icons-vue'

// 加载状态
const loading = ref(false)

// 表格数据
const tableData = ref<any[]>([])

// 表格列配置
const columns: Column[] = [
  {
    key: 'rank',
    title: '排名',
    width: 80,
    fixed: 'left',
    cellRenderer: ({ rowData }: any) => {
      const rank = rowData.rank
      const type = rank === 1 ? 'warning' : rank === 2 ? 'primary' : rank === 3 ? 'success' : ''
      return h('el-tag', { type, size: 'small', effect: 'dark' }, () => rank)
    }
  },
  {
    key: 'name',
    title: '名称',
    width: 200,
    flexGrow: 1
  },
  {
    key: 'value',
    title: '数值',
    width: 150,
    align: 'right',
    cellRenderer: ({ rowData }: any) => `${rowData.value.toLocaleString()} ${rowData.unit || ''}`
  },
  {
    key: 'revenue',
    title: '营收',
    width: 150,
    align: 'right',
    cellRenderer: ({ rowData }: any) => `¥${rowData.revenue?.toLocaleString() || '-'}`
  },
  {
    key: 'trend',
    title: '趋势',
    width: 100,
    align: 'center',
    cellRenderer: ({ rowData }: any) => {
      const trend = rowData.trend
      const color = trend === 'up' ? '#67C23A' : trend === 'down' ? '#F56C6C' : '#909399'
      return h('el-icon', { color }, () => h(TrendCharts))
    }
  },
  {
    key: 'actions',
    title: '操作',
    width: 120,
    align: 'center',
    cellRenderer: ({ rowData }: any) => {
      return h('div', { style: { display: 'flex', gap: '8px', justifyContent: 'center' } }, [
        h('el-button', { 
          type: 'primary', 
          size: 'small', 
          link: true,
          onClick: () => handleView(rowData)
        }, '查看'),
        h('el-button', { 
          type: 'danger', 
          size: 'small', 
          link: true,
          onClick: () => handleDelete(rowData)
        }, '删除')
      ])
    }
  }
]

// 表格高度
const tableHeight = ref(500)

// 分页配置
const pagination = ref({
  currentPage: 1,
  pageSize: 50,
  total: 0
})

// 加载数据
const loadData = async () => {
  loading.value = true
  try {
    // 模拟加载大数据
    await new Promise(resolve => setTimeout(resolve, 500))
    
    const mockData = Array.from({ length: 1000 }, (_, index) => ({
      id: index + 1,
      rank: index + 1,
      name: `商品/服务 ${index + 1}`,
      value: Math.floor(Math.random() * 10000),
      revenue: Math.floor(Math.random() * 100000),
      unit: '单',
      trend: Math.random() > 0.5 ? 'up' : Math.random() > 0.5 ? 'down' : 'stable'
    }))
    
    tableData.value = mockData
    pagination.value.total = mockData.length
  } catch (error) {
    console.error('加载数据失败:', error)
  } finally {
    loading.value = false
  }
}

// 处理查看
const handleView = (row: any) => {
  console.log('查看:', row)
}

// 处理删除
const handleDelete = (row: any) => {
  console.log('删除:', row)
}

// 处理分页变化
const handlePageChange = (page: number) => {
  pagination.value.currentPage = page
  // 虚拟滚动会自动处理数据切片
}

onMounted(() => {
  loadData()
})
</script>

<template>
  <div class="virtual-scroll-demo">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <span><el-icon><DataAnalysis /></el-icon> 虚拟滚动演示 ({{ tableData.length }}条数据)</span>
          <el-button type="primary" size="small" @click="loadData" :loading="loading">
            刷新数据
          </el-button>
        </div>
      </template>
      
      <div class="table-container">
        <el-auto-resizer>
          <el-table-v2
            :columns="columns"
            :data="tableData"
            :width="1000"
            :height="tableHeight"
            :row-height="50"
            :loading="loading"
            @scroll="onScroll"
          />
        </el-auto-resizer>
      </div>
      
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.currentPage"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[20, 50, 100, 200]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="handlePageChange"
          @size-change="loadData"
        />
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.virtual-scroll-demo {
  padding: 24px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.table-container {
  margin-top: 16px;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
}

.pagination-container {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}
</style>
