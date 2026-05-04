<template>
  <view class="my-credit">
    <view class="credit-score-section">
      <van-circle
        v-model:current-rate="currentRate"
        :rate="creditScore"
        :speed="100"
        :text="creditScoreText"
        size="200px"
        :stroke-width="60"
        color="#07c160"
        layer-color="#ebedf0"
      />
      
      <view class="credit-level">
        <van-tag :type="getCreditLevelType(creditLevel)" size="large">
          {{ creditLevel }}
        </van-tag>
      </view>
      
      <view class="credit-description">
        <text>{{ creditDescription }}</text>
      </view>
    </view>
    
    <van-cell-group inset title="信用详情">
      <van-cell title="信用评分" :value="creditScore" />
      <van-cell title="信用等级" :value="creditLevel" />
      <van-cell title="评估时间" :value="evaluationDate" />
      <van-cell title="下次评估" :value="nextEvaluationDate" />
    </van-cell-group>
    
    <van-cell-group inset title="信用因素">
      <van-cell
        v-for="factor in creditFactors"
        :key="factor.name"
        :title="factor.name"
        :value="factor.score"
        :label="factor.description"
        icon="star-o"
      />
    </van-cell-group>
    
    <van-cell-group inset title="信用权益">
      <van-grid :column-num="2" :border="false">
        <van-grid-item
          v-for="(benefit, index) in creditBenefits"
          :key="index"
          :icon="benefit.icon"
          :text="benefit.text"
        />
      </van-grid>
    </van-cell-group>
    
    <van-cell-group inset title="信用历史">
      <van-cell
        v-for="record in creditHistory"
        :key="record.id"
        :title="record.title"
        :label="record.date"
        :value="record.change"
      />
    </van-cell-group>
    
    <view class="action-buttons">
      <van-button type="primary" round block @click="viewDetail">
        查看详细评估
      </van-button>
      <van-button round block @click="improveCredit">
        提升信用
      </van-button>
    </view>
    
    <van-loading v-if="loading" class="loading-overlay" />
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { showSuccessToast, showFailToast } from 'vant'

interface CreditFactor {
  name: string
  score: number
  description: string
}

interface CreditRecord {
  id: number
  title: string
  date: string
  change: string
}

const loading = ref(false)
const creditScore = ref(0)
const currentRate = ref(0)
const evaluationDate = ref('')
const nextEvaluationDate = ref('')

const creditFactors = ref<CreditFactor[]>([])
const creditHistory = ref<CreditRecord[]>([])

const creditBenefits = [
  { icon: 'gold-coin-o', text: '分期优惠' },
  { icon: 'coupon-o', text: '专属折扣' },
  { icon: 'service-o', text: '优先客服' },
  { icon: 'gift-o', text: '生日礼品' }
]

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

const creditDescription = computed(() => {
  if (creditScore.value >= 800) return '信用优秀，享受最高权益'
  if (creditScore.value >= 700) return '信用良好，可享受多项权益'
  if (creditScore.value >= 600) return '信用中等，建议提升信用'
  if (creditScore.value >= 500) return '信用一般，部分功能受限'
  return '信用较差，建议尽快提升'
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

const viewDetail = () => {
  uni.navigateTo({
    url: '/pages/credit/detail'
  })
}

const improveCredit = () => {
  showSuccessToast('查看提升信用建议')
}

const loadCreditInfo = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    
    creditScore.value = 750
    currentRate.value = 750
    evaluationDate.value = '2025-01-15'
    nextEvaluationDate.value = '2025-02-15'
    
    creditFactors.value = [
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
      }
    ]
    
    creditHistory.value = [
      {
        id: 1,
        title: '按时还款',
        date: '2025-01-15',
        change: '+5分'
      },
      {
        id: 2,
        title: '完成订单',
        date: '2025-01-10',
        change: '+3分'
      },
      {
        id: 3,
        title: '信息完善',
        date: '2025-01-05',
        change: '+2分'
      }
    ]
  } catch (error) {
    showFailToast('加载信用信息失败')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadCreditInfo()
})
</script>

<style scoped lang="scss">
.my-credit {
  min-height: 100vh;
  background-color: #f7f8fa;
  padding: 16px;
  padding-bottom: 100px;
}

.credit-score-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 40px 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 16px;
  margin-bottom: 16px;
}

.credit-level {
  margin-top: 20px;
}

.credit-description {
  margin-top: 12px;
  text-align: center;
  
  text {
    font-size: 14px;
    color: rgba(255, 255, 255, 0.9);
  }
}

.action-buttons {
  margin-top: 24px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.loading-overlay {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 999;
}
</style>
