<template>
  <view class="api-test-page">
    <view class="header">
      <text class="title">API 测试工具</text>
      <view class="stats">
        <text class="stat-item success">成功: {{ successCount }}</text>
        <text class="stat-item error">失败: {{ errorCount }}</text>
        <text class="stat-item timeout">超时: {{ timeoutCount }}</text>
      </view>
    </view>
    
    <view class="actions">
      <button class="btn-primary" @click="runAllTests" :disabled="isRunning">
        {{ isRunning ? '测试中...' : '运行所有测试' }}
      </button>
      <button class="btn-secondary" @click="clearResults">清空结果</button>
      <button class="btn-secondary" @click="exportReport">导出报告</button>
    </view>
    
    <view v-if="isRunning" class="loading">
      <text>{{ currentTest }}</text>
    </view>
    
    <view class="results">
      <view v-for="(result, index) in testResults" :key="index" class="result-item">
        <view class="result-header">
          <text class="method" :class="result.method.toLowerCase()">{{ result.method }}</text>
          <text class="endpoint">{{ result.endpoint }}</text>
          <text class="status" :class="result.status">{{ getStatusText(result.status) }}</text>
        </view>
        <view class="result-body">
          <text class="response-time">响应时间: {{ result.responseTime }}ms</text>
          <text v-if="result.statusCode" class="status-code">状态码: {{ result.statusCode }}</text>
          <text class="message">{{ result.message }}</text>
        </view>
      </view>
    </view>
    
    <view v-if="testResults.length > 0" class="summary">
      <text class="summary-title">测试摘要</text>
      <text>平均响应时间: {{ averageResponseTime }}ms</text>
      <text>总测试数: {{ testResults.length }}</text>
      <text>成功率: {{ successRate }}%</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useApiTest } from '@/composables/useApiTest'

const {
  testResults,
  isRunning,
  currentTest,
  successCount,
  errorCount,
  timeoutCount,
  averageResponseTime,
  runAllTests,
  clearResults,
  exportReport
} = useApiTest()

const successRate = computed(() => {
  if (testResults.value.length === 0) return 0
  return Math.round((successCount.value / testResults.value.length) * 100)
})

const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    success: '成功',
    error: '失败',
    timeout: '超时'
  }
  return statusMap[status] || status
}
</script>

<style lang="scss" scoped>
.api-test-page {
  padding: 16px;
  background-color: #f7f8fa;
  min-height: 100vh;
}

.header {
  margin-bottom: 20px;
  
  .title {
    font-size: 20px;
    font-weight: bold;
    color: #333;
    display: block;
    margin-bottom: 10px;
  }
  
  .stats {
    display: flex;
    gap: 15px;
    
    .stat-item {
      font-size: 14px;
      padding: 4px 12px;
      border-radius: 4px;
      
      &.success {
        background-color: #f0f9ff;
        color: #1989fa;
      }
      
      &.error {
        background-color: #fff1f0;
        color: #ee0a24;
      }
      
      &.timeout {
        background-color: #fff7e6;
        color: #ff976a;
      }
    }
  }
}

.actions {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
  
  button {
    flex: 1;
    padding: 10px;
    border-radius: 8px;
    font-size: 14px;
    
    &.btn-primary {
      background-color: #1989fa;
      color: white;
      
      &:disabled {
        background-color: #a0cfff;
      }
    }
    
    &.btn-secondary {
      background-color: white;
      color: #333;
      border: 1px solid #ebedf0;
    }
  }
}

.loading {
  padding: 20px;
  text-align: center;
  background-color: white;
  border-radius: 8px;
  margin-bottom: 20px;
  color: #1989fa;
}

.results {
  .result-item {
    background-color: white;
    border-radius: 8px;
    padding: 12px;
    margin-bottom: 10px;
    
    .result-header {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 8px;
      
      .method {
        padding: 2px 8px;
        border-radius: 4px;
        font-size: 12px;
        font-weight: bold;
        
        &.get {
          background-color: #e8f5e9;
          color: #4caf50;
        }
        
        &.post {
          background-color: #e3f2fd;
          color: #2196f3;
        }
        
        &.put {
          background-color: #fff3e0;
          color: #ff9800;
        }
        
        &.delete {
          background-color: #ffebee;
          color: #f44336;
        }
      }
      
      .endpoint {
        flex: 1;
        font-size: 14px;
        color: #333;
      }
      
      .status {
        padding: 2px 8px;
        border-radius: 4px;
        font-size: 12px;
        
        &.success {
          background-color: #f0f9ff;
          color: #1989fa;
        }
        
        &.error {
          background-color: #fff1f0;
          color: #ee0a24;
        }
        
        &.timeout {
          background-color: #fff7e6;
          color: #ff976a;
        }
      }
    }
    
    .result-body {
      font-size: 12px;
      color: #969799;
      
      text {
        display: block;
        margin-bottom: 4px;
      }
      
      .response-time {
        color: #333;
      }
    }
  }
}

.summary {
  background-color: white;
  border-radius: 8px;
  padding: 16px;
  margin-top: 20px;
  
  .summary-title {
    font-size: 16px;
    font-weight: bold;
    color: #333;
    display: block;
    margin-bottom: 10px;
  }
  
  text {
    display: block;
    margin-bottom: 6px;
    font-size: 14px;
    color: #666;
  }
}
</style>
