<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { toast } from 'sonner'
import { getMembershipLevels, type MembershipLevel } from '@/api/medical'
import { Star, Ticket, Percent, Calendar, Gem, ArrowUpRight } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table'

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
  { icon: Gem, title: '专属客服', description: 'VIP 专属客服支持' },
  { icon: ArrowUpRight, title: '免费升级', description: '优先体验新服务' }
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
    membershipLevels.value = res || []
  } catch {
    toast.error('获取会员等级失败')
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
    toast.info('您已是最高等级会员')
  }
}

const confirmPurchase = async () => {
  if (!selectedLevel.value) return

  try {
    if (confirm(`确认购买${selectedLevel.value.name}？价格：¥${selectedLevel.value.name === '白银会员' ? '99' : selectedLevel.value.name === '黄金会员' ? '199' : '399'}`)) {
      toast.success('购买成功')
      purchaseDialogVisible.value = false
      selectedLevel.value = null
    }
  } catch (err: any) {
    if (err !== 'cancel') {
      toast.error('购买失败')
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

const getPrice = (level: MembershipLevel) => {
  if (level.name === '白银会员') return '99'
  if (level.name === '黄金会员') return '199'
  return '399'
}

onMounted(() => {
  fetchMembershipLevels()
})
</script>

<template>
  <div class="min-h-screen bg-gray-50 px-4 py-8">
    <div class="text-center mb-8 pt-4">
      <h1 class="text-3xl font-bold text-gray-900 mb-3">会员中心</h1>
      <p class="text-gray-600">尊享会员服务，享受更多优惠</p>
    </div>

    <div class="max-w-7xl mx-auto">
      <Tabs v-model="activeTab" class="space-y-6">
        <div class="bg-white rounded-lg p-2 inline-flex">
          <TabsList>
            <TabsTrigger value="my-membership">我的会员</TabsTrigger>
            <TabsTrigger value="levels">会员等级</TabsTrigger>
            <TabsTrigger value="history">会员历史</TabsTrigger>
          </TabsList>
        </div>

        <div v-if="loading" class="flex justify-center py-20">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>

        <TabsContent v-else value="my-membership">
          <div class="space-y-6">
            <Card v-if="userMembership" class="overflow-hidden bg-gradient-to-br from-indigo-500 to-purple-600 text-white border-0">
              <CardContent class="p-6">
                <div class="flex flex-col sm:flex-row justify-between items-start gap-4">
                  <div class="flex items-center gap-4">
                    <div class="w-20 h-20 rounded-full bg-white/20 flex items-center justify-center">
                      <Gem class="w-12 h-12" color="#FFD700" />
                    </div>
                    <div>
                      <h2 class="text-2xl font-bold">{{ userMembership.levelName }}</h2>
                      <p class="text-white/90">尊享{{ userMembership.discount * 100 }}折优惠</p>
                    </div>
                  </div>
                  <Badge :variant="userMembership.status === 'active' ? 'success' : 'secondary'" class="text-base px-4 py-1">
                    {{ userMembership.status === 'active' ? '生效中' : '已过期' }}
                  </Badge>
                </div>

                <div class="mt-6 bg-white/10 rounded-lg p-6 space-y-5">
                  <div class="grid grid-cols-3 gap-4">
                    <div class="text-center p-4 bg-white/15 rounded-lg">
                      <div class="text-sm text-white/80">当前积分</div>
                      <div class="text-2xl font-bold mt-2">{{ userMembership.points }}</div>
                    </div>
                    <div class="text-center p-4 bg-white/15 rounded-lg">
                      <div class="text-sm text-white/80">折扣率</div>
                      <div class="text-2xl font-bold mt-2">{{ userMembership.discount * 100 }}%</div>
                    </div>
                    <div class="text-center p-4 bg-white/15 rounded-lg">
                      <div class="text-sm text-white/80">剩余天数</div>
                      <div class="text-2xl font-bold mt-2">{{ daysUntilExpiry }}天</div>
                    </div>
                  </div>

                  <div>
                    <div class="flex justify-between text-sm mb-2">
                      <span>升级进度</span>
                      <span>{{ Math.round(progressToNextLevel) }}%</span>
                    </div>
                    <Progress :model-value="progressToNextLevel" class="h-3" />
                  </div>

                  <div class="flex flex-col sm:flex-row gap-6 text-sm text-white/90">
                    <div class="flex items-center gap-2">
                      <Calendar class="w-4 h-4" />
                      <span>生效日期：{{ userMembership.startDate }}</span>
                    </div>
                    <div class="flex items-center gap-2">
                      <Calendar class="w-4 h-4" />
                      <span>到期日期：{{ userMembership.endDate }}</span>
                    </div>
                  </div>

                  <div class="flex flex-col sm:flex-row gap-3 justify-center">
                    <Button size="lg" variant="secondary" @click="handleUpgrade">升级会员</Button>
                    <Button size="lg" variant="outline" class="bg-transparent border-white text-white hover:bg-white/20">查看权益</Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div v-else class="flex flex-col items-center justify-center py-20 bg-white rounded-lg">
              <p class="text-gray-500">您还不是会员</p>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>会员权益</CardTitle>
              </CardHeader>
              <CardContent>
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
                  <div
                    v-for="(benefit, index) in benefits"
                    :key="index"
                    class="flex items-center gap-3 p-4 bg-gray-50 rounded-lg hover:shadow-md transition-all hover:-translate-y-1"
                  >
                    <div class="w-12 h-12 rounded-full bg-green-500 flex items-center justify-center text-white">
                      <component :is="benefit.icon" class="w-6 h-6" />
                    </div>
                    <div>
                      <div class="font-medium text-gray-900">{{ benefit.title }}</div>
                      <div class="text-sm text-gray-500">{{ benefit.description }}</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent v-if="activeTab === 'levels'" value="levels">
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            <Card
              v-for="(level, index) in sortedLevels"
              :key="level.id"
              class="overflow-hidden hover:shadow-xl transition-all hover:-translate-y-2"
              :class="{ 'ring-2 ring-green-500': userMembership?.levelId === level.id }"
            >
              <div class="text-center p-6 text-white" :style="{ backgroundColor: getLevelColor(index) }">
                <div class="mb-3">
                  <component :is="getLevelIcon(index)" class="w-10 h-10 inline-block" />
                </div>
                <h3 class="text-xl font-bold">{{ level.name }}</h3>
                <div class="text-3xl font-bold mt-2">{{ level.discount * 100 }}折</div>
              </div>

              <CardContent class="p-6 space-y-4">
                <div class="flex justify-between">
                  <span class="text-gray-500">所需积分</span>
                  <span class="text-xl font-bold text-green-500">{{ level.minPoints }}</span>
                </div>

                <p class="text-sm text-gray-600 leading-relaxed">{{ level.description || '暂无描述' }}</p>

                <div class="border-t pt-4">
                  <div class="font-medium text-gray-900 mb-3">包含权益</div>
                  <ul class="space-y-2">
                    <li v-for="(benefit, i) in level.benefits" :key="i" class="flex items-center gap-2 text-sm text-gray-600">
                      <Star class="w-4 h-4 text-green-500" />
                      {{ benefit }}
                    </li>
                  </ul>
                </div>

                <Button
                  v-if="userMembership?.levelId !== level.id"
                  block
                  @click="handlePurchase(level)"
                >
                  {{ userMembership && level.minPoints > userMembership.points ? '购买' : '升级' }}
                </Button>
                <Badge v-else variant="success" block class="text-center py-2 text-base">
                  当前等级
                </Badge>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent v-if="activeTab === 'history'" value="history">
          <Card>
            <CardContent class="p-6">
              <Table v-if="userMembership">
                <TableHeader>
                  <TableRow>
                    <TableHead>会员等级</TableHead>
                    <TableHead>开始日期</TableHead>
                    <TableHead>结束日期</TableHead>
                    <TableHead>折扣率</TableHead>
                    <TableHead>积分</TableHead>
                    <TableHead>状态</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell>{{ userMembership.levelName }}</TableCell>
                    <TableCell>{{ userMembership.startDate }}</TableCell>
                    <TableCell>{{ userMembership.endDate }}</TableCell>
                    <TableCell>{{ userMembership.discount * 100 }}%</TableCell>
                    <TableCell>{{ userMembership.points }}</TableCell>
                    <TableCell>
                      <Badge :variant="userMembership.status === 'active' ? 'success' : 'secondary'">
                        {{ userMembership.status === 'active' ? '生效中' : '已过期' }}
                      </Badge>
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>

              <div v-else class="flex flex-col items-center justify-center py-20">
                <p class="text-gray-500">暂无会员记录</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>

    <Dialog v-model:open="purchaseDialogVisible">
      <DialogContent class="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>购买会员</DialogTitle>
        </DialogHeader>
        <div v-if="selectedLevel" class="space-y-4 py-4">
          <div class="text-center">
            <component :is="getLevelIcon(2)" class="w-12 h-12 inline-block" :color="getLevelColor(2)" />
            <h3 class="text-xl font-bold text-gray-900 mt-2">{{ selectedLevel.name }}</h3>
          </div>
          <div class="text-center">
            <span class="text-sm text-gray-500 block mb-2">价格</span>
            <span class="text-4xl font-bold text-red-500">¥{{ getPrice(selectedLevel) }}</span>
          </div>
          <div class="border-t pt-4">
            <div class="font-medium text-gray-900 mb-3">会员权益</div>
            <ul class="space-y-2">
              <li v-for="(benefit, i) in selectedLevel.benefits" :key="i" class="flex items-center gap-2 text-sm text-gray-600">
                <Star class="w-4 h-4 text-green-500" />
                {{ benefit }}
              </li>
            </ul>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="purchaseDialogVisible = false">取消</Button>
          <Button @click="confirmPurchase">确定购买</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
