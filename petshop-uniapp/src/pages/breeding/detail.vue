<template>
  <view class="breeding-detail-page">
    <scroll-view scroll-y class="scroll-content">
      <!-- 基本信息 -->
      <view class="info-section">
        <view class="title-row">
          <text class="title">{{ breeding.title }}</text>
          <view class="status-tag" :class="breeding.status">
            {{ getStatusText(breeding.status) }}
          </view>
        </view>

        <view class="pet-type-row">
          <text class="pet-type-icon">{{ getPetTypeIcon(breeding.petType) }}</text>
          <text class="pet-type-text">{{ getPetTypeText(breeding.petType) }}</text>
        </view>

        <view class="description">
          <text class="desc-text">{{ breeding.description }}</text>
        </view>
      </view>

      <!-- 宠物信息 -->
      <view class="pets-section">
        <view class="section-title">🐾 宠物信息</view>

        <!-- 父本宠物 -->
        <view class="pet-card father">
          <view class="pet-header">
            <text class="pet-label">父本</text>
            <text class="pet-name">{{ breeding.fatherPet.name }}</text>
          </view>
          <view class="pet-body">
            <image :src="breeding.fatherPet.coverImage" mode="aspectFill" class="pet-image" />
            <view class="pet-details">
              <view class="detail-row">
                <text class="detail-label">品种:</text>
                <text class="detail-value">{{ breeding.fatherPet.breed }}</text>
              </view>
              <view class="detail-row">
                <text class="detail-label">年龄:</text>
                <text class="detail-value">{{ breeding.fatherPet.age }}岁</text>
              </view>
              <view class="detail-row">
                <text class="detail-label">体重:</text>
                <text class="detail-value">{{ breeding.fatherPet.weight }}kg</text>
              </view>
              <view class="detail-row">
                <text class="detail-label">颜色:</text>
                <text class="detail-value">{{ breeding.fatherPet.color }}</text>
              </view>
            </view>
          </view>
        </view>

        <!-- 母本宠物 -->
        <view v-if="breeding.motherPet" class="pet-card mother">
          <view class="pet-header">
            <text class="pet-label">母本</text>
            <text class="pet-name">{{ breeding.motherPet.name }}</text>
          </view>
          <view class="pet-body">
            <image :src="breeding.motherPet.coverImage" mode="aspectFill" class="pet-image" />
            <view class="pet-details">
              <view class="detail-row">
                <text class="detail-label">品种:</text>
                <text class="detail-value">{{ breeding.motherPet.breed }}</text>
              </view>
              <view class="detail-row">
                <text class="detail-label">年龄:</text>
                <text class="detail-value">{{ breeding.motherPet.age }}岁</text>
              </view>
              <view class="detail-row">
                <text class="detail-label">体重:</text>
                <text class="detail-value">{{ breeding.motherPet.weight }}kg</text>
              </view>
              <view class="detail-row">
                <text class="detail-label">颜色:</text>
                <text class="detail-value">{{ breeding.motherPet.color }}</text>
              </view>
            </view>
          </view>
        </view>

        <view v-else class="match-pending">
          <text class="pending-icon">🔍</text>
          <text class="pending-text">待匹配</text>
        </view>
      </view>

      <!-- 基因预测 -->
      <view v-if="breeding.geneticsPrediction" class="genetics-section">
        <view class="section-title">🧬 基因组合预测</view>

        <view class="prediction-cards">
          <view class="prediction-card">
            <view class="card-title">父本基因</view>
            <view class="gene-list">
              <view
                v-for="(gene, index) in breeding.geneticsPrediction.fatherGenes"
                :key="index"
                class="gene-item"
              >
                <text class="gene-name">{{ gene.gene }}</text>
                <text class="gene-prob">{{ gene.probability }}%</text>
              </view>
            </view>
          </view>

          <view class="prediction-card">
            <view class="card-title">母本基因</view>
            <view class="gene-list">
              <view
                v-for="(gene, index) in breeding.geneticsPrediction.motherGenes"
                :key="index"
                class="gene-item"
              >
                <text class="gene-name">{{ gene.gene }}</text>
                <text class="gene-prob">{{ gene.probability }}%</text>
              </view>
            </view>
          </view>

          <view class="prediction-card offspring">
            <view class="card-title">后代基因</view>
            <view class="gene-list">
              <view
                v-for="(gene, index) in breeding.geneticsPrediction.offspringGenes"
                :key="index"
                class="gene-item"
              >
                <text class="gene-name">{{ gene.gene }}</text>
                <text class="gene-prob">{{ gene.probability }}%</text>
              </view>
            </view>
          </view>
        </view>

        <view class="health-risks">
          <view class="subtitle">⚠️ 健康风险</view>
          <view class="risk-list">
            <view
              v-for="(risk, index) in breeding.geneticsPrediction.healthRisks"
              :key="index"
              class="risk-item"
            >
              <text class="risk-text">{{ risk }}</text>
            </view>
          </view>
        </view>

        <view class="recommendations">
          <view class="subtitle">💡 建议</view>
          <view class="recommend-list">
            <view
              v-for="(rec, index) in breeding.geneticsPrediction.recommendations"
              :key="index"
              class="recommend-item"
            >
              <text class="recommend-text">{{ rec }}</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 繁殖结果 -->
      <view v-if="breeding.result" class="result-section">
        <view class="section-title">🎉 繁殖结果</view>

        <view :class="['result-card', breeding.result.success ? 'success' : 'failed']">
          <view class="result-status">
            <text class="status-icon">{{ breeding.result.success ? '✅' : '❌' }}</text>
            <text class="status-text">{{ breeding.result.success ? '成功' : '失败' }}</text>
          </view>

          <view v-if="breeding.result.success" class="result-details">
            <view class="detail-item">
              <text class="detail-label">后代数量:</text>
              <text class="detail-value">{{ breeding.result.offspringCount }}只</text>
            </view>
            <view class="detail-item">
              <text class="detail-label">健康状况:</text>
              <text class="detail-value">{{ breeding.result.healthStatus }}</text>
            </view>
            <view v-if="breeding.result.notes" class="detail-item notes">
              <text class="detail-label">备注:</text>
              <text class="detail-value">{{ breeding.result.notes }}</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 资源消耗 -->
      <view class="resource-section">
        <view class="section-title">📊 资源消耗</view>

        <view class="resource-cards">
          <view class="resource-card">
            <view class="resource-icon">⏰</view>
            <view class="resource-info">
              <text class="resource-value">{{ breeding.resourceCost.time }}</text>
              <text class="resource-label">天 (时间)</text>
            </view>
          </view>

          <view class="resource-card">
            <view class="resource-icon">💰</view>
            <view class="resource-info">
              <text class="resource-value">¥{{ breeding.resourceCost.money }}</text>
              <text class="resource-label">费用</text>
            </view>
          </view>

          <view class="resource-card">
            <view class="resource-icon">❤️</view>
            <view class="resource-info">
              <text class="resource-value">{{ breeding.resourceCost.care }}</text>
              <text class="resource-label">精力点</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 其他信息 -->
      <view class="other-info-section">
        <view class="info-item">
          <text class="info-label">服务费</text>
          <text class="info-value">¥{{ breeding.serviceFee }}</text>
        </view>
        <view class="info-item">
          <text class="info-label">保证金</text>
          <text class="info-value">¥{{ breeding.deposit }}</text>
        </view>
        <view class="info-item">
          <text class="info-label">预期后代</text>
          <text class="info-value">{{ breeding.expectedOffspring }}只</text>
        </view>
        <view v-if="breeding.expectedDueDate" class="info-item">
          <text class="info-label">预产期</text>
          <text class="info-value">{{ formatDate(breeding.expectedDueDate) }}</text>
        </view>
        <view v-if="breeding.actualDueDate" class="info-item">
          <text class="info-label">实际生产</text>
          <text class="info-value">{{ formatDate(breeding.actualDueDate) }}</text>
        </view>
      </view>
    </scroll-view>

    <!-- 底部操作栏 -->
    <view v-if="canOperate" class="bottom-bar">
      <button v-if="breeding.status === 'pending'" class="action-button match" @click="handleMatch">
        开始匹配
      </button>
      <button
        v-if="breeding.status === 'matched'"
        class="action-button pregnant"
        @click="handleUpdateStatus('pregnant')"
      >
        确认怀孕
      </button>
      <button
        v-if="breeding.status === 'pregnant'"
        class="action-button complete"
        @click="handleComplete"
      >
        完成繁殖
      </button>
      <button class="action-button cancel" @click="handleCancel">取消计划</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import {
  getBreedingDetail,
  updateBreedingStatus,
  submitBreedingResult,
  type BreedingPlan,
  type BreedingStatus
} from '@/api/breeding'

// 获取参数
const query = ref<any>({})
onLoad((options) => {
  query.value = options
})

// 繁殖详情
const breeding = ref<BreedingPlan>({
  id: 0,
  title: '',
  description: '',
  petType: 'other',
  fatherPet: {
    id: 0,
    name: '',
    petType: 'other',
    breed: '',
    gender: 'male',
    age: 0,
    weight: 0,
    color: '',
    images: [],
    coverImage: '',
    geneticTraits: [],
    healthStatus: '',
    vaccinationStatus: '',
    sterilized: false,
    location: '',
    ownerId: 0,
    ownerName: '',
    ownerPhone: ''
  },
  serviceFee: 0,
  deposit: 0,
  expectedOffspring: 0,
  status: 'pending',
  resourceCost: {
    time: 0,
    money: 0,
    care: 0
  },
  createdAt: '',
  updatedAt: ''
})

// 是否可以操作
const canOperate = computed(() => {
  return ['pending', 'matched', 'pregnant'].includes(breeding.value.status)
})

/**
 * 加载繁殖详情
 */
const loadBreedingDetail = async () => {
  try {
    const id = parseInt(query.value.id)
    if (!id) {
      uni.showToast({
        title: '参数错误',
        icon: 'none'
      })
      return
    }

    const res = await getBreedingDetail(id)
    breeding.value = res
  } catch (error) {
    console.error('加载繁殖详情失败:', error)
    uni.showToast({
      title: '加载失败',
      icon: 'none'
    })
  }
}

/**
 * 开始匹配
 */
const handleMatch = () => {
  uni.showToast({
    title: '功能开发中',
    icon: 'none'
  })
}

/**
 * 更新状态
 */
const handleUpdateStatus = async (status: BreedingStatus) => {
  try {
    await updateBreedingStatus(breeding.value.id, status)
    uni.showToast({
      title: '操作成功',
      icon: 'success'
    })
    loadBreedingDetail()
  } catch (error) {
    console.error('更新状态失败:', error)
    uni.showToast({
      title: '操作失败',
      icon: 'none'
    })
  }
}

/**
 * 完成繁殖
 */
const handleComplete = () => {
  uni.showModal({
    title: '完成繁殖',
    content: '请输入繁殖结果',
    editable: true,
    placeholderText: '输入后代数量',
    success: async (res) => {
      if (res.confirm && res.content) {
        try {
          const offspringCount = parseInt(res.content)
          await submitBreedingResult(breeding.value.id, {
            offspringCount: offspringCount,
            healthStatus: '健康',
            notes: '一切正常'
          })
          uni.showToast({
            title: '提交成功',
            icon: 'success'
          })
          loadBreedingDetail()
        } catch (error) {
          console.error('提交结果失败:', error)
          uni.showToast({
            title: '提交失败',
            icon: 'none'
          })
        }
      }
    }
  })
}

/**
 * 取消计划
 */
const handleCancel = () => {
  uni.showModal({
    title: '取消计划',
    content: '确定要取消这个繁殖计划吗？',
    success: async (res) => {
      if (res.confirm) {
        try {
          await updateBreedingStatus(breeding.value.id, 'cancelled')
          uni.showToast({
            title: '已取消',
            icon: 'success'
          })
          loadBreedingDetail()
        } catch (error) {
          console.error('取消失败:', error)
          uni.showToast({
            title: '取消失败',
            icon: 'none'
          })
        }
      }
    }
  })
}

/**
 * 获取状态文本
 */
const getStatusText = (status: BreedingStatus) => {
  const map: any = {
    pending: '待匹配',
    matching: '匹配中',
    matched: '已匹配',
    pregnant: '怀孕中',
    completed: '已完成',
    cancelled: '已取消'
  }
  return map[status]
}

/**
 * 获取宠物类型文本
 */
const getPetTypeText = (petType: string) => {
  const map: any = {
    cat: '🐱 猫咪',
    dog: '🐶 狗狗',
    other: '🐦 其他'
  }
  return map[petType]
}

/**
 * 获取宠物类型图标
 */
const getPetTypeIcon = (petType: string) => {
  const map: any = {
    cat: '🐱',
    dog: '🐶',
    other: '🐦'
  }
  return map[petType]
}

/**
 * 格式化日期
 */
const formatDate = (dateStr: string) => {
  const date = new Date(dateStr)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// 页面加载
onMounted(() => {
  loadBreedingDetail()
})

// 定义页面样式
definePageConfig({
  navigationBarTitleText: '繁殖详情',
  navigationBarBackgroundColor: '#1989fa',
  navigationBarTextStyle: 'white'
})
</script>

<style lang="scss" scoped>
.breeding-detail-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f7f8fa;
}

.scroll-content {
  flex: 1;
  overflow-y: auto;
  padding-bottom: 160rpx;
}

// 基本信息
.info-section {
  margin: 20rpx;
  padding: 32rpx;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 16rpx;
  color: #fff;

  .title-row {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 20rpx;

    .title {
      flex: 1;
      font-size: 36rpx;
      font-weight: bold;
    }

    .status-tag {
      padding: 8rpx 20rpx;
      font-size: 24rpx;
      color: #fff;
      background-color: rgba(255, 255, 255, 0.3);
      border-radius: 20rpx;
      margin-left: 16rpx;

      &.pending {
        background-color: #ff976a;
      }

      &.matching {
        background-color: #1989fa;
      }

      &.matched {
        background-color: #07c160;
      }

      &.pregnant {
        background-color: #ff6b81;
      }

      &.completed {
        background-color: #52c41a;
      }

      &.cancelled {
        background-color: rgba(255, 255, 255, 0.5);
      }
    }
  }

  .pet-type-row {
    display: flex;
    align-items: center;
    margin-bottom: 16rpx;

    .pet-type-icon {
      font-size: 40rpx;
      margin-right: 12rpx;
    }

    .pet-type-text {
      font-size: 28rpx;
    }
  }

  .description {
    .desc-text {
      font-size: 28rpx;
      line-height: 1.6;
      opacity: 0.9;
    }
  }
}

// 宠物信息
.pets-section {
  margin: 20rpx;
  padding: 32rpx;
  background-color: #fff;
  border-radius: 16rpx;

  .section-title {
    font-size: 32rpx;
    font-weight: bold;
    color: #333;
    margin-bottom: 24rpx;
  }

  .pet-card {
    margin-bottom: 24rpx;
    padding: 24rpx;
    background-color: #f9f9f9;
    border-radius: 12rpx;

    &.father {
      border-left: 4rpx solid #667eea;
    }

    &.mother {
      border-left: 4rpx solid #ff6b81;
    }

    .pet-header {
      display: flex;
      align-items: center;
      margin-bottom: 16rpx;

      .pet-label {
        font-size: 28rpx;
        color: #999;
        margin-right: 12rpx;
      }

      .pet-name {
        font-size: 32rpx;
        font-weight: bold;
        color: #333;
      }
    }

    .pet-body {
      display: flex;

      .pet-image {
        width: 160rpx;
        height: 160rpx;
        border-radius: 12rpx;
        margin-right: 20rpx;
      }

      .pet-details {
        flex: 1;
        display: flex;
        flex-direction: column;
        justify-content: center;

        .detail-row {
          display: flex;
          align-items: center;
          margin-bottom: 12rpx;
          font-size: 26rpx;

          .detail-label {
            color: #999;
            margin-right: 12rpx;
            min-width: 100rpx;
          }

          .detail-value {
            color: #333;
          }
        }
      }
    }
  }

  .match-pending {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 80rpx 0;

    .pending-icon {
      font-size: 80rpx;
      margin-bottom: 16rpx;
    }

    .pending-text {
      font-size: 28rpx;
      color: #999;
    }
  }
}

// 基因预测
.genetics-section {
  margin: 20rpx;
  padding: 32rpx;
  background-color: #fff;
  border-radius: 16rpx;

  .section-title {
    font-size: 32rpx;
    font-weight: bold;
    color: #333;
    margin-bottom: 24rpx;
  }

  .prediction-cards {
    display: flex;
    flex-direction: column;
    gap: 20rpx;
    margin-bottom: 24rpx;

    .prediction-card {
      padding: 24rpx;
      background-color: #f5f5f5;
      border-radius: 12rpx;

      &.offspring {
        background: linear-gradient(135deg, #667eea15 0%, #764ba215 100%);
        border: 1rpx solid #764ba230;
      }

      .card-title {
        font-size: 28rpx;
        font-weight: bold;
        color: #333;
        margin-bottom: 16rpx;
      }

      .gene-list {
        display: flex;
        flex-wrap: wrap;
        gap: 12rpx;

        .gene-item {
          display: flex;
          align-items: center;
          padding: 12rpx 20rpx;
          background-color: #fff;
          border-radius: 20rpx;
          box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);

          .gene-name {
            font-size: 26rpx;
            color: #333;
            margin-right: 12rpx;
          }

          .gene-prob {
            font-size: 24rpx;
            font-weight: bold;
            color: #1989fa;
          }
        }
      }
    }
  }

  .health-risks,
  .recommendations {
    margin-top: 24rpx;
    padding: 20rpx;
    background-color: #f9f9f9;
    border-radius: 12rpx;

    .subtitle {
      font-size: 28rpx;
      font-weight: bold;
      color: #333;
      margin-bottom: 16rpx;
    }

    .risk-list,
    .recommend-list {
      .risk-item,
      .recommend-item {
        padding: 12rpx 0;
        font-size: 26rpx;
        color: #666;
        line-height: 1.6;
        border-bottom: 1rpx solid #eee;

        &:last-child {
          border-bottom: none;
        }
      }
    }
  }
}

// 繁殖结果
.result-section {
  margin: 20rpx;
  padding: 32rpx;
  background-color: #fff;
  border-radius: 16rpx;

  .section-title {
    font-size: 32rpx;
    font-weight: bold;
    color: #333;
    margin-bottom: 24rpx;
  }

  .result-card {
    padding: 32rpx;
    border-radius: 12rpx;

    &.success {
      background-color: #f0f9ff;
      border: 1rpx solid #07c160;
    }

    &.failed {
      background-color: #fff5f5;
      border: 1rpx solid #ee0a24;
    }

    .result-status {
      display: flex;
      align-items: center;
      margin-bottom: 20rpx;

      .status-icon {
        font-size: 48rpx;
        margin-right: 16rpx;
      }

      .status-text {
        font-size: 32rpx;
        font-weight: bold;
        color: #333;
      }
    }

    .result-details {
      .detail-item {
        display: flex;
        align-items: center;
        margin-bottom: 12rpx;
        font-size: 28rpx;

        &.notes {
          margin-top: 16rpx;
          padding-top: 16rpx;
          border-top: 1rpx solid #eee;
        }

        .detail-label {
          color: #999;
          margin-right: 12rpx;
        }

        .detail-value {
          color: #333;
        }
      }
    }
  }
}

// 资源消耗
.resource-section {
  margin: 20rpx;
  padding: 32rpx;
  background-color: #fff;
  border-radius: 16rpx;

  .section-title {
    font-size: 32rpx;
    font-weight: bold;
    color: #333;
    margin-bottom: 24rpx;
  }

  .resource-cards {
    display: flex;
    justify-content: space-around;

    .resource-card {
      display: flex;
      align-items: center;
      padding: 20rpx;
      background-color: #f5f5f5;
      border-radius: 12rpx;

      .resource-icon {
        font-size: 48rpx;
        margin-right: 16rpx;
      }

      .resource-info {
        display: flex;
        flex-direction: column;

        .resource-value {
          font-size: 32rpx;
          font-weight: bold;
          color: #333;
        }

        .resource-label {
          font-size: 24rpx;
          color: #999;
          margin-top: 4rpx;
        }
      }
    }
  }
}

// 其他信息
.other-info-section {
  margin: 20rpx;
  padding: 32rpx;
  background-color: #fff;
  border-radius: 16rpx;

  .info-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 20rpx 0;
    border-bottom: 1rpx solid #f5f5f5;

    &:last-child {
      border-bottom: none;
    }

    .info-label {
      font-size: 28rpx;
      color: #999;
    }

    .info-value {
      font-size: 28rpx;
      font-weight: bold;
      color: #333;
    }
  }
}

// 底部操作栏
.bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  gap: 20rpx;
  padding: 20rpx;
  background-color: #fff;
  border-top: 1rpx solid #eee;
  box-shadow: 0 -2rpx 12rpx rgba(0, 0, 0, 0.05);

  .action-button {
    flex: 1;
    height: 80rpx;
    line-height: 80rpx;
    font-size: 28rpx;
    color: #fff;
    border-radius: 40rpx;
    border: none;

    &.match {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }

    &.pregnant {
      background-color: #ff6b81;
    }

    &.complete {
      background-color: #07c160;
    }

    &.cancel {
      background-color: #999;
    }
  }
}
</style>
