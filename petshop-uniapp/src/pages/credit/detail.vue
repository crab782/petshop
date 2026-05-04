<template>
  <view class="credit-detail">
    <view class="credit-overview">
      <van-circle
        v-model:current-rate="currentRate"
        :rate="creditScore"
        :speed="100"
        :text="creditScoreText"
        size="160px"
        :stroke-width="50"
        color="#07c160"
        layer-color="#ebedf0"
      />
      
      <view class="credit-info">
        <view class="info-item">
          <text class="info-label">信用等级</text>
          <van-tag :type="getCreditLevelType(creditLevel)" size="large">
            {{ creditLevel }}
          </van-tag>
        </view>
        <view class="info-item">
          <text class="info-label">评估时间</text>
          <text class="info-value">{{ evaluationDate }}</text>
        </view>
      </view>
    </view>
    
    <van-cell-group inset title="评估详情">
      <van-cell
        v-for="detail in evaluationDetails"
        :key="detail.name"
        :title="detail.name"
      >
        <template #value>
          <view class="detail-value">
            <text class="score">{{ detail.score }}</text>
            <text class="max">/100</text>
          </view>
        </template>
        <template #label>
          <view class="detail-label">
            <text>{{ detail.description }}</text>
            <van-progress
              :percentage="detail.score"
              :show-pivot="false"
              :color="getProgressColor(detail.score)"
            />
          </view>
        </template>
      </van-cell>
    </van-cell-group>
    
    <van-cell-group inset title="信用构成">
      <van-grid :column-num="2" :border="false">
        <van-grid-item
          v-for="item in creditComposition"
          :key="item.name"
        >
          <template #text>
            <view class="composition-item">
              <text class="composition-name">{{ item.name }}</text>
              <text class="composition-weight">权重 {{ item.weight }}%</text>
              <van-progress
                :percentage="item.score"
                :show-pivot="false"
                :color="getProgressColor(item.score)"
              />
            </view>
          </template>
        </van-grid-item>
      </van-grid>
    </van-cell-group>
    
    <van-cell-group inset title="信用历史记录">
      <van-steps direction="vertical" :active="creditHistory.length">
        <van-step
          v-for="record in creditHistory"
          :key="record.id"
        >
          <template #active-icon>
            <van-icon :name="record.change > 0 ? 'arrow-up' : 'arrow-down'" :color="record.change > 0 ? '#07c160' : '#ee0a24'" />
          </template>
          <text>{{ record.title }}</text>
          <text>{{ record.date }}</text>
          <text :class="record.change > 0 ? 'positive' : 'negative'">
            {{ record.change > 0 ? '+' : '' }}{{ record.change }}分
          </text>
        </van-step>
      </van-steps>
    </van-cell-group>
    
    <van-cell-group inset title="提升建议">
      <van-cell
        v-for="(suggestion, index) in improveSuggestions"
        :key="index"
        :title="suggestion.title"
        :label="suggestion.description"
        icon="info-o"
      />
    </van-cell-group>
    
    <van-loading v-if="loading" class="loading-overlay" />
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { showFailToast } from 'vant'

interface EvaluationDetail {
  name: string
  score: number
  description: string
}

interface CreditComposition {
  name: string
  weight: number
  score: number
}

interface CreditRecord {
  id: number
  title: string
  date: string
  change: number
}

interface ImproveSuggestion {
  title: string
  description: string
}

const loading = ref(false)
const creditScore = ref(0)
const currentRate = ref(0)
const evaluationDate = ref('')

const evaluationDetails = ref<EvaluationDetail[]>([])
const creditComposition = ref<CreditComposition[]>([])
const creditHistory = ref<CreditRecord[]>([])
const improveSuggestions = ref<ImproveSuggestion[]>([])

const creditScoreText = computed(() => {
  return `${creditScore.value}分`
})

const creditLevel = computed(() => {
  if (creditScore.value >= 800) return '优秀'
  if (creditScore.value >= 700) return '良好'
  if (creditScore.value >= 600) return '中等'
  if (creditScore.value >= 500) return '一般'
  return '较差'
})

const getCreditLevelType = (level: string) => {
  switch (level) {
    case '优秀':
      return 'success'
    case '良好':
      return 'primary'
    case '中等':
      return 'warning'
    case '一般':
      return 'default'
    case '较差':
      return 'danger'
    default:
      return 'default'
  }
}

const getProgressColor = (score: number) => {
  if (score >= 90) return '#07c160'
  if (score >= 80) return '#1989fa'
  if (score >= 70) return '#ff976a'
  if (score >= 60) return '#ff976a'
  return '#ee0a24'
}

const loadCreditDetail = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    
    creditScore.value = 750
    currentRate.value = 750
    evaluationDate.value = '2025-01-15'
    
    evaluationDetails.value = [
      {
        name: '还款记录',
        score: 95,
        description: '按时还款，无逾期记录'
      },
      {
        name: '消费行为',
        score: 88,
        description: '消费稳定，无异常行为'
      },
      {
        name: '账户信息',
        score: 92,
        description: '信息完整，已实名认证'
      },
      {
        name: '使用时长',
        score: 85,
        description: '使用平台 2 年以上'
      },
      {
        name: '社交行为',
        score: 78,
        description: '互动积极，评价良好'
      }
    ]
    
    creditComposition.value = [
      { name: '还款记录', weight: 30, score: 95 },
      { name: '消费行为', weight: 25, score: 88 },
      { name: '账户信息', weight: 20, score: 92 },
      { name: '使用时长', weight: 15, score: 85 },
      { name: '社交行为', weight: 10, score: 78 }
    ]
    
    creditHistory.value = [
      {
        id: 1,
        title: '按时还款',
        date: '2025-01-15',
        change: 5
      },
      {
        id: 2,
        title: '完成订单',
        date: '2025-01-10',
        change: 3
      },
      {
        id: 3,
        title: '信息完善',
        date: '2025-01-05',
        change: 2
      },
      {
        id: 4,
        title: '逾期还款',
        date: '2024-12-20',
        change: -10
      }
    ]
    
    improveSuggestions.value = [
      {
        title: '保持按时还款',
        description: '按时还款是提升信用的最重要因素，建议设置还款提醒'
      },
      {
        title: '完善个人信息',
        description: '完善个人资料可以提高信用评分，建议补充工作信息'
      },
      {
        title: '增加使用频率',
        description: '多使用平台服务可以提升活跃度，有助于信用提升'
      },
      {
        title: '保持良好互动',
        description: '积极评价和参与社区活动可以提升社交信用'
      }
    ]
  } catch (error) {
    showFailToast('加载信用详情失败')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadCreditDetail()
})
</script>

<style scoped lang="scss">
.credit-detail {
  min-height: 100vh;
  background-color: #f7f8fa;
  padding: 16px;
  padding-bottom: 100px;
}

.credit-overview {
  display: flex;
  align-items: center;
  gap: 24px;
  padding: 24px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 16px;
  margin-bottom: 16px;
}

.credit-info {
  flex: 1;
}

.info-item {
  margin-bottom: 16px;
  
  &:last-child {
    margin-bottom: 0;
  }
}

.info-label {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.8);
  display: block;
  margin-bottom: 8px;
}

.info-value {
  font-size: 16px;
  color: #ffffff;
  font-weight: 500;
}

.detail-value {
  display: flex;
  align-items: baseline;
  
  .score {
    font-size: 18px;
    font-weight: bold;
    color: #07c160;
  }
  
  .max {
    font-size: 14px;
    color: #999999;
    margin-left: 4px;
  }
}

.detail-label {
  margin-top: 8px;
  
  text {
    font-size: 13px;
    color: #666666;
    display: block;
    margin-bottom: 8px;
  }
}

.composition-item {
  padding: 12px;
  text-align: center;
}

.composition-name {
  font-size: 14px;
  color: #333333;
  display: block;
  margin-bottom: 4px;
}

.composition-weight {
  font-size: 12px;
  color: #999999;
  display: block;
  margin-bottom: 8px;
}

.positive {
  color: #07c160;
  font-weight: bold;
}

.negative {
  color: #ee0a24;
  font-weight: bold;
}

.loading-overlay {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 999;
}
</style>
