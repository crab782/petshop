<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getMembershipLevels, type MembershipLevel } from '@/api/medical'
import { Star, Ticket, Discount, Calendar, Orange, ArrowUp } from '@element-plus/icons-vue'

interface UserMembership {
  levelId: number
  levelName: string
  discount: number
  startDate: string
  endDate: string
  points: number
  status: 'active' | 'expired'
}

const loading = ref(false)
const membershipLevels = ref<MembershipLevel[]>([])
const activeTab = ref('my-membership')

const userMembership = ref<UserMembership | null>({
  levelId: 2,
  levelName: '黄金会员',
  discount: 0.88,
  startDate: '2025-01-01',
  endDate: '2026-12-31',
  points: 2580,
  status: 'active'
})

const purchaseDialogVisible = ref(false)
const selectedLevel = ref<MembershipLevel | null>(null)

const benefits = [
  { icon: Percent, title: '会员折扣', description: '享受专属折扣优惠' },
  { icon: Ticket, title: '积分加倍', description: '消费积分翻倍累计' },
  { icon: Star, title: '优先服务', description: '预约服务优先安排' },
  { icon: Calendar, title: '生日礼包', description: '会员生日专属礼包' },
  { icon: Diamond, title: '专属客服', description: 'VIP 专属客服支持' },
  { icon: ArrowUp, title: '免费升级', description: '优先体验新服务' }
]

const sortedLevels = computed(() => {
  return [...membershipLevels.value].sort((a, b) => b.discount - a.discount)
})

const daysUntilExpiry = computed(() => {
  if (!userMembership.value || userMembership.value.status === 'expired') return 0
  const endDate = new Date(userMembership.value.endDate)
  const now = new Date()
  const diff = endDate.getTime() - now.getTime()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
})

const progressToNextLevel = computed(() => {
  if (!userMembership.value) return 0
  const currentLevel = membershipLevels.value.find(l => l.id === userMembership.value?.levelId)
  const nextLevel = membershipLevels.value.find(l => l.minPoints > (currentLevel?.minPoints || 0))
  if (!nextLevel) return 100
  const progress = ((userMembership.value.points - (currentLevel?.minPoints || 0)) / (nextLevel.minPoints - (currentLevel?.minPoints || 0))) * 100
  return Math.min(100, Math.max(0, progress))
})

const fetchMembershipLevels = async () => {
  loading.value = true
  try {
    const res = await getMembershipLevels()
    // request.ts拦截器已解包，res直接是数据数组
    membershipLevels.value = res || []
  } catch {
    ElMessage.error('获取会员等级失败')
  } finally {
    loading.value = false
  }
}

const handlePurchase = (level: MembershipLevel) => {
  selectedLevel.value = level
  purchaseDialogVisible.value = true
}

const handleUpgrade = () => {
  if (!userMembership.value) return
  const currentLevel = membershipLevels.value.find(l => l.id === userMembership.value?.levelId)
  const nextLevel = membershipLevels.value.find(l => l.minPoints > (currentLevel?.minPoints || 0))
  if (nextLevel) {
    handlePurchase(nextLevel)
  } else {
    ElMessage.info('您已是最高等级会员')
  }
}

const confirmPurchase = async () => {
  if (!selectedLevel.value) return

  try {
    await ElMessageBox.confirm(
      `确认购买${selectedLevel.value.name}？价格：¥${selectedLevel.value.name === '白银会员' ? '99' : selectedLevel.value.name === '黄金会员' ? '199' : '399'}`,
      '购买确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    ElMessage.success('购买成功')
    purchaseDialogVisible.value = false
    selectedLevel.value = null
  } catch (err: any) {
    if (err !== 'cancel') {
      ElMessage.error('购买失败')
    }
  }
}

const getLevelIcon = (index: number) => {
  const icons = ['Bronze', 'Silver', 'Gold', 'Diamond']
  return icons[index] || 'Star'
}

const getLevelColor = (index: number) => {
  const colors = ['#CD7F32', '#C0C0C0', '#FFD700', '#b9f2ff']
  return colors[index] || '#999999'
}

onMounted(() => {
  fetchMembershipLevels()
})
</script>

<template>
  <div class="membership-page">
    <div class="page-header">
      <h1 class="page-title">会员中心</h1>
      <p class="page-description">尊享会员服务，享受更多优惠</p>
    </div>

    <div class="container">
      <el-tabs v-model="activeTab" class="membership-tabs">
        <el-tab-pane label="我的会员" name="my-membership" />
        <el-tab-pane label="会员等级" name="levels" />
        <el-tab-pane label="会员历史" name="history" />
      </el-tabs>

      <div v-loading="loading" class="tab-content">
        <template v-if="activeTab === 'my-membership'">
          <div class="my-membership">
            <el-card class="membership-card" v-if="userMembership">
              <div class="membership-header">
                <div class="membership-info">
                  <div class="membership-badge">
                    <el-icon :size="48" color="#FFD700"><Diamond /></el-icon>
                  </div>
                  <div class="membership-details">
                    <h2 class="membership-level">{{ userMembership.levelName }}</h2>
                    <p class="membership-description">尊享{{ userMembership.discount * 100 }}折优惠</p>
                  </div>
                </div>
                <el-tag
                  :type="userMembership.status === 'active' ? 'success' : 'info'"
                  size="large"
                  class="status-tag"
                >
                  {{ userMembership.status === 'active' ? '生效中' : '已过期' }}
                </el-tag>
              </div>

              <div class="membership-body">
                <div class="membership-stats">
                  <div class="stat-item">
                    <div class="stat-label">当前积分</div>
                    <div class="stat-value">{{ userMembership.points }}</div>
                  </div>
                  <div class="stat-item">
                    <div class="stat-label">折扣率</div>
                    <div class="stat-value">{{ userMembership.discount * 100 }}%</div>
                  </div>
                  <div class="stat-item">
                    <div class="stat-label">剩余天数</div>
                    <div class="stat-value">{{ daysUntilExpiry }}天</div>
                  </div>
                </div>

                <el-progress
                  :percentage="progressToNextLevel"
                  :format="() => `升级进度 ${Math.round(progressToNextLevel)}%`"
                  class="upgrade-progress"
                />

                <div class="membership-dates">
                  <div class="date-item">
                    <el-icon><Calendar /></el-icon>
                    <span>生效日期：{{ userMembership.startDate }}</span>
                  </div>
                  <div class="date-item">
                    <el-icon><Calendar /></el-icon>
                    <span>到期日期：{{ userMembership.endDate }}</span>
                  </div>
                </div>

                <div class="membership-actions">
                  <el-button type="primary" size="large" round @click="handleUpgrade">
                    升级会员
                  </el-button>
                  <el-button size="large" round>
                    查看权益
                  </el-button>
                </div>
              </div>
            </el-card>

            <el-empty v-else description="您还不是会员" />

            <el-card class="benefits-card">
              <template #header>
                <h3 class="card-title">会员权益</h3>
              </template>

              <div class="benefits-grid">
                <div
                  v-for="(benefit, index) in benefits"
                  :key="index"
                  class="benefit-item"
                >
                  <div class="benefit-icon">
                    <el-icon :size="32"><component :is="benefit.icon" /></el-icon>
                  </div>
                  <div class="benefit-info">
                    <div class="benefit-title">{{ benefit.title }}</div>
                    <div class="benefit-description">{{ benefit.description }}</div>
                  </div>
                </div>
              </div>
            </el-card>
          </div>
        </template>

        <template v-if="activeTab === 'levels'">
          <div class="levels-comparison">
            <el-row :gutter="24">
              <el-col
                v-for="(level, index) in sortedLevels"
                :key="level.id"
                :xs="24"
                :sm="12"
                :md="8"
                :lg="6"
              >
                <el-card
                  class="level-card"
                  :class="{ 'current-level': userMembership?.levelId === level.id }"
                >
                  <div class="level-header" :style="{ backgroundColor: getLevelColor(index) }">
                    <div class="level-icon">
                      <el-icon :size="40" color="white"><component :is="getLevelIcon(index)" /></el-icon>
                    </div>
                    <h3 class="level-name">{{ level.name }}</h3>
                    <div class="level-discount">{{ level.discount * 100 }}折</div>
                  </div>

                  <div class="level-body">
                    <div class="level-points">
                      <span class="points-label">所需积分</span>
                      <span class="points-value">{{ level.minPoints }}</span>
                    </div>

                    <div class="level-description">
                      {{ level.description || '暂无描述' }}
                    </div>

                    <el-divider />

                    <div class="level-benefits">
                      <div class="benefits-title">包含权益</div>
                      <ul class="benefits-list">
                        <li v-for="(benefit, i) in level.benefits" :key="i">
                          <el-icon color="#4CAF50"><Star /></el-icon>
                          {{ benefit }}
                        </li>
                      </ul>
                    </div>

                    <el-button
                      v-if="userMembership?.levelId !== level.id"
                      type="primary"
                      block
                      round
                      @click="handlePurchase(level)"
                    >
                      {{ userMembership && level.minPoints > userMembership.points ? '购买' : '升级' }}
                    </el-button>
                    <el-tag v-else type="success" block>
                      当前等级
                    </el-tag>
                  </div>
                </el-card>
              </el-col>
            </el-row>
          </div>
        </template>

        <template v-if="activeTab === 'history'">
          <div class="membership-history">
            <el-table :data="userMembership ? [userMembership] : []" style="width: 100%">
              <el-table-column prop="levelName" label="会员等级" width="150" />
              <el-table-column prop="startDate" label="开始日期" width="150" />
              <el-table-column prop="endDate" label="结束日期" width="150" />
              <el-table-column label="折扣率" width="100">
                <template #default="{ row }">
                  {{ row.discount * 100 }}%
                </template>
              </el-table-column>
              <el-table-column prop="points" label="积分" width="100" />
              <el-table-column label="状态" width="100">
                <template #default="{ row }">
                  <el-tag :type="row.status === 'active' ? 'success' : 'info'">
                    {{ row.status === 'active' ? '生效中' : '已过期' }}
                  </el-tag>
                </template>
              </el-table-column>
            </el-table>

            <el-empty v-if="!userMembership" description="暂无会员记录" />
          </div>
        </template>
      </div>
    </div>

    <el-dialog
      v-model="purchaseDialogVisible"
      title="购买会员"
      width="500px"
    >
      <div v-if="selectedLevel" class="purchase-dialog">
        <div class="purchase-info">
          <div class="purchase-level">
            <el-icon :size="48" :color="getLevelColor(2)"><Diamond /></el-icon>
            <h3>{{ selectedLevel.name }}</h3>
          </div>
          <div class="purchase-price">
            <span class="price-label">价格</span>
            <span class="price-value">
              ¥{{ selectedLevel.name === '白银会员' ? '99' : selectedLevel.name === '黄金会员' ? '199' : '399' }}
            </span>
          </div>
          <el-divider />
          <div class="purchase-benefits">
            <div class="benefits-title">会员权益</div>
            <ul class="benefits-list">
              <li v-for="(benefit, i) in selectedLevel.benefits" :key="i">
                <el-icon color="#4CAF50"><Star /></el-icon>
                {{ benefit }}
              </li>
            </ul>
          </div>
        </div>
      </div>

      <template #footer>
        <el-button @click="purchaseDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmPurchase">确定购买</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.membership-page {
  min-height: 100vh;
  padding: 20px;
}

.page-header {
  text-align: center;
  margin-bottom: 30px;
  padding-top: 20px;
}

.page-title {
  font-size: 32px;
  font-weight: bold;
  color: #333333;
  margin: 0 0 12px 0;
}

.page-description {
  font-size: 16px;
  color: #666666;
  margin: 0;
}

.container {
  max-width: 1400px;
  margin: 0 auto;
}

.membership-tabs {
  margin-bottom: 24px;
  background-color: #fff;
  padding: 0 20px;
  border-radius: 8px;
}

.tab-content {
  min-height: 400px;
}

.my-membership {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.membership-card {
  border-radius: 12px;
  overflow: hidden;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.membership-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px;
}

.membership-info {
  display: flex;
  align-items: center;
  gap: 16px;
}

.membership-badge {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
}

.membership-details {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.membership-level {
  font-size: 28px;
  font-weight: bold;
  margin: 0;
}

.membership-description {
  font-size: 16px;
  opacity: 0.9;
  margin: 0;
}

.status-tag {
  font-size: 16px;
  padding: 8px 16px;
}

.membership-body {
  padding: 24px;
  background-color: rgba(255, 255, 255, 0.1);
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.membership-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.stat-item {
  text-align: center;
  padding: 16px;
  background-color: rgba(255, 255, 255, 0.15);
  border-radius: 8px;
}

.stat-label {
  font-size: 14px;
  opacity: 0.8;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
}

.upgrade-progress {
  margin: 8px 0;
}

.membership-dates {
  display: flex;
  gap: 24px;
  font-size: 14px;
  opacity: 0.9;
}

.date-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.membership-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
}

.benefits-card {
  border-radius: 8px;
}

.card-title {
  font-size: 18px;
  font-weight: bold;
  color: #333333;
  margin: 0;
}

.benefits-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 16px;
  padding: 16px;
}

.benefit-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background-color: #f9f9f9;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.benefit-item:hover {
  transform: translateY(-3px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.benefit-icon {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background-color: #4CAF50;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.benefit-info {
  flex: 1;
}

.benefit-title {
  font-size: 16px;
  font-weight: 500;
  color: #333333;
  margin-bottom: 4px;
}

.benefit-description {
  font-size: 14px;
  color: #666666;
}

.levels-comparison {
  padding: 20px 0;
}

.level-card {
  margin-bottom: 24px;
  border-radius: 12px;
  overflow: hidden;
  transition: all 0.3s ease;
}

.level-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.level-card.current-level {
  border: 2px solid #4CAF50;
}

.level-header {
  padding: 24px;
  text-align: center;
  color: white;
}

.level-icon {
  margin-bottom: 12px;
}

.level-name {
  font-size: 20px;
  font-weight: bold;
  margin: 0 0 8px 0;
}

.level-discount {
  font-size: 28px;
  font-weight: bold;
}

.level-body {
  padding: 24px;
}

.level-points {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.points-label {
  font-size: 14px;
  color: #666666;
}

.points-value {
  font-size: 20px;
  font-weight: bold;
  color: #4CAF50;
}

.level-description {
  font-size: 14px;
  color: #666666;
  margin-bottom: 16px;
  line-height: 1.6;
}

.level-benefits {
  margin-bottom: 20px;
}

.benefits-title {
  font-size: 16px;
  font-weight: 500;
  color: #333333;
  margin-bottom: 12px;
}

.benefits-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.benefits-list li {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #666666;
}

.membership-history {
  padding: 20px;
}

.purchase-dialog {
  padding: 20px;
}

.purchase-info {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.purchase-level {
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.purchase-level h3 {
  font-size: 24px;
  font-weight: bold;
  color: #333333;
  margin: 0;
}

.purchase-price {
  text-align: center;
}

.price-label {
  font-size: 14px;
  color: #666666;
  display: block;
  margin-bottom: 8px;
}

.price-value {
  font-size: 36px;
  font-weight: bold;
  color: #f44336;
}

.purchase-benefits {
  margin-top: 16px;
}

.purchase-benefits .benefits-title {
  font-size: 16px;
  font-weight: 500;
  color: #333333;
  margin-bottom: 12px;
}

.purchase-benefits .benefits-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

@media (max-width: 768px) {
  .membership-page {
    padding: 16px;
  }

  .page-title {
    font-size: 24px;
  }

  .membership-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }

  .membership-stats {
    grid-template-columns: 1fr;
  }

  .membership-dates {
    flex-direction: column;
    gap: 12px;
  }

  .membership-actions {
    flex-direction: column;
  }

  .benefits-grid {
    grid-template-columns: 1fr;
  }
}
</style>
