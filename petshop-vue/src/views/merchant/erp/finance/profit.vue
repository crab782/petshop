<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { 
  TrendingUp, ArrowUp, ArrowDown, DollarSign, PieChart, HelpCircle, Download, Loader2
} from 'lucide-vue-next'

interface ProfitOverview {
  grossProfit: number
  netProfit: number
  grossMargin: number
  netMargin: number
  revenue: number
  cost: number
  monthOverMonth: number
  yearOverYear: number
}

interface ProfitTrend {
  month: string
  revenue: number
  cost: number
  grossProfit: number
  netProfit: number
}

interface ProfitComposition {
  name: string
  value: number
  percentage: number
  color: string
}

const loading = ref(false)
const timeType = ref<'month' | 'quarter' | 'year'>('month')
const profitData = ref<ProfitOverview | null>(null)
const profitTrendData = ref<ProfitTrend[]>([])
const profitCompositionData = ref<ProfitComposition[]>([])

const timeOptions = [
  { label: '月度', value: 'month' },
  { label: '季度', value: 'quarter' },
  { label: '年度', value: 'year' }
]

const fetchData = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    profitData.value = {
      grossProfit: 95600.00,
      netProfit: 83300.00,
      grossMargin: 74.4,
      netMargin: 64.8,
      revenue: 128500.00,
      cost: 32900.00,
      monthOverMonth: 8.5,
      yearOverYear: 23.6
    }
    
    profitTrendData.value = [
      { month: '1 月', revenue: 98500, cost: 28000, grossProfit: 70500, netProfit: 56500 },
      { month: '2 月', revenue: 105000, cost: 29500, grossProfit: 75500, netProfit: 66500 },
      { month: '3 月', revenue: 112000, cost: 31000, grossProfit: 81000, netProfit: 71000 },
      { month: '4 月', revenue: 108000, cost: 30200, grossProfit: 77800, netProfit: 68200 },
      { month: '5 月', revenue: 118000, cost: 32500, grossProfit: 85500, netProfit: 74800 },
      { month: '6 月', revenue: 125000, cost: 33800, grossProfit: 91200, netProfit: 80500 },
      { month: '7 月', revenue: 132000, cost: 35000, grossProfit: 97000, netProfit: 86000 },
      { month: '8 月', revenue: 128000, cost: 34500, grossProfit: 93500, netProfit: 82200 },
      { month: '9 月', revenue: 135000, cost: 36000, grossProfit: 99000, netProfit: 87800 },
      { month: '10 月', revenue: 142000, cost: 37500, grossProfit: 104500, netProfit: 93500 },
      { month: '11 月', revenue: 138000, cost: 36800, grossProfit: 101200, netProfit: 91200 },
      { month: '12 月', revenue: 148000, cost: 38500, grossProfit: 109500, netProfit: 98800 }
    ]
    
    profitCompositionData.value = [
      { name: '服务利润', value: 52000, percentage: 62.4, color: '#3b82f6' },
      { name: '商品利润', value: 21300, percentage: 25.6, color: '#22c55e' },
      { name: '其他利润', value: 10000, percentage: 12.0, color: '#f59e0b' }
    ]
  } catch (error) {
    toast.error('获取利润数据失败')
  } finally {
    loading.value = false
  }
}

const handleTimeTypeChange = () => {
  fetchData()
  toast.success('已切换时间维度')
}

const handleExport = async () => {
  try {
    await new Promise(resolve => setTimeout(resolve, 800))
    toast.success('利润分析报告已导出')
  } catch (error) {
    toast.error('导出失败')
  }
}

const maxProfit = computed(() => {
  if (profitTrendData.value.length === 0) return 1
  return Math.max(...profitTrendData.value.map(item => item.netProfit))
})

const suggestions = computed(() => {
  const list = []
  if (profitData.value && profitData.value.grossMargin < 70) {
    list.push('优化采购成本，提高毛利率')
  }
  if (profitData.value && profitData.value.netMargin < 60) {
    list.push('控制运营成本，提升净利率')
  }
  if (profitData.value && profitData.value.monthOverMonth < 5) {
    list.push('拓展高利润服务项目')
  }
  if (list.length === 0) {
    list.push('利润状况良好，继续保持')
  }
  return list
})

onMounted(() => {
  fetchData()
})
</script>

<template>
  <div class="space-y-4">
    <Card class="rounded-xl">
      <CardHeader class="flex flex-row items-center justify-between">
        <CardTitle class="text-xl font-semibold">利润分析</CardTitle>
        <div class="flex gap-3 items-center">
          <div class="flex rounded-lg border overflow-hidden">
            <button
              v-for="opt in timeOptions"
              :key="opt.value"
              @click="timeType = opt.value as 'month' | 'quarter' | 'year'; handleTimeTypeChange()"
              :class="[
                'px-4 py-2 text-sm transition-colors',
                timeType === opt.value 
                  ? 'bg-primary text-primary-foreground' 
                  : 'bg-background hover:bg-muted'
              ]"
            >
              {{ opt.label }}
            </button>
          </div>
          <Button variant="default" class="bg-green-600 hover:bg-green-700" @click="handleExport">
            <Download class="w-4 h-4 mr-2" />
            导出报告
          </Button>
        </div>
      </CardHeader>
    </Card>

    <div class="grid grid-cols-1 md:grid-cols-4 gap-4" v-if="!loading">
      <Card class="rounded-xl">
        <CardContent class="pt-6">
          <div class="flex items-center gap-2 text-muted-foreground mb-2">
            <span class="text-sm">毛利润</span>
            <div class="relative group">
              <HelpCircle class="w-4 h-4 cursor-help" />
              <div class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-popover text-popover-foreground text-xs rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                毛利润 = 营业收入 - 营业成本
              </div>
            </div>
          </div>
          <div class="text-2xl font-semibold">¥{{ (profitData?.grossProfit || 0).toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</div>
          <div class="text-sm text-muted-foreground mt-1">毛利率 {{ profitData?.grossMargin || 0 }}%</div>
        </CardContent>
      </Card>
      
      <Card class="rounded-xl bg-gradient-to-br from-blue-50 to-sky-100 dark:from-blue-950 dark:to-sky-900">
        <CardContent class="pt-6">
          <div class="flex items-center gap-2 text-muted-foreground mb-2">
            <span class="text-sm">净利润</span>
            <div class="relative group">
              <HelpCircle class="w-4 h-4 cursor-help" />
              <div class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-popover text-popover-foreground text-xs rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                净利润 = 毛利润 - 费用 - 税金
              </div>
            </div>
          </div>
          <div class="text-2xl font-semibold">¥{{ (profitData?.netProfit || 0).toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</div>
          <div class="text-sm text-muted-foreground mt-1">净利率 {{ profitData?.netMargin || 0 }}%</div>
        </CardContent>
      </Card>
      
      <Card class="rounded-xl">
        <CardContent class="pt-6">
          <div class="flex items-center gap-2 text-muted-foreground mb-2">
            <span class="text-sm">营业收入</span>
            <div class="relative group">
              <HelpCircle class="w-4 h-4 cursor-help" />
              <div class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-popover text-popover-foreground text-xs rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                企业经营活动取得的总收入
              </div>
            </div>
          </div>
          <div class="text-2xl font-semibold">¥{{ (profitData?.revenue || 0).toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</div>
        </CardContent>
      </Card>
      
      <Card class="rounded-xl">
        <CardContent class="pt-6">
          <div class="flex items-center gap-2 text-muted-foreground mb-2">
            <span class="text-sm">营业成本</span>
            <div class="relative group">
              <HelpCircle class="w-4 h-4 cursor-help" />
              <div class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-popover text-popover-foreground text-xs rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                与营业收入直接相关的成本
              </div>
            </div>
          </div>
          <div class="text-2xl font-semibold">¥{{ (profitData?.cost || 0).toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</div>
        </CardContent>
      </Card>
    </div>

    <div v-else class="flex justify-center py-12">
      <Loader2 class="w-8 h-8 animate-spin text-muted-foreground" />
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <Card class="rounded-xl">
        <CardContent class="pt-6">
          <div class="flex items-center justify-around">
            <div class="text-center">
              <div class="flex items-center justify-center gap-2 text-muted-foreground mb-2">
                <ArrowUp class="w-4 h-4 text-blue-500" />
                <span class="text-sm">环比增长</span>
              </div>
              <div class="text-3xl font-semibold" :class="profitData?.monthOverMonth && profitData.monthOverMonth > 0 ? 'text-green-500' : 'text-red-500'">
                {{ profitData?.monthOverMonth && profitData.monthOverMonth > 0 ? '+' : '' }}{{ profitData?.monthOverMonth || 0 }}%
              </div>
              <div class="text-xs text-muted-foreground mt-1">较上月</div>
            </div>
            <div class="w-px h-16 bg-border"></div>
            <div class="text-center">
              <div class="flex items-center justify-center gap-2 text-muted-foreground mb-2">
                <TrendingUp class="w-4 h-4 text-blue-500" />
                <span class="text-sm">同比增长</span>
              </div>
              <div class="text-3xl font-semibold" :class="profitData?.yearOverYear && profitData.yearOverYear > 0 ? 'text-green-500' : 'text-red-500'">
                {{ profitData?.yearOverYear && profitData.yearOverYear > 0 ? '+' : '' }}{{ profitData?.yearOverYear || 0 }}%
              </div>
              <div class="text-xs text-muted-foreground mt-1">较去年同期</div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card class="rounded-xl">
        <CardHeader>
          <CardTitle class="text-base font-semibold flex items-center gap-2">
            <DollarSign class="w-5 h-5 text-blue-500" />
            利润率提升建议
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div class="space-y-3">
            <div v-for="(item, index) in suggestions" :key="index" class="flex items-center gap-3">
              <Badge :variant="index === 0 ? 'destructive' : 'secondary'">
                {{ index + 1 }}
              </Badge>
              <span class="text-sm">{{ item }}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <Card class="rounded-xl lg:col-span-2">
        <CardHeader>
          <CardTitle class="text-base font-semibold flex items-center gap-2">
            <TrendingUp class="w-5 h-5 text-blue-500" />
            利润趋势分析
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div v-if="loading" class="flex justify-center py-12">
            <Loader2 class="w-8 h-8 animate-spin text-muted-foreground" />
          </div>
          <div v-else-if="profitTrendData.length > 0" class="space-y-4">
            <div class="flex flex-wrap gap-6 justify-center">
              <div class="flex items-center gap-2">
                <div class="w-3 h-3 rounded bg-blue-500"></div>
                <span class="text-sm text-muted-foreground">营业收入</span>
              </div>
              <div class="flex items-center gap-2">
                <div class="w-3 h-3 rounded bg-red-400"></div>
                <span class="text-sm text-muted-foreground">营业成本</span>
              </div>
              <div class="flex items-center gap-2">
                <div class="w-3 h-3 rounded bg-green-500"></div>
                <span class="text-sm text-muted-foreground">毛利润</span>
              </div>
              <div class="flex items-center gap-2">
                <div class="w-3 h-3 rounded bg-amber-500"></div>
                <span class="text-sm text-muted-foreground">净利润</span>
              </div>
            </div>
            <div class="flex items-end justify-around h-40 pt-4">
              <div v-for="(item, index) in profitTrendData" :key="index" class="flex flex-col items-center flex-1 max-w-[60px]">
                <div class="flex gap-[3px] items-end h-32">
                  <div 
                    class="w-3 rounded-t bg-gradient-to-t from-blue-600 to-blue-400 transition-all hover:opacity-80"
                    :style="{ height: `${(item.revenue / 150000) * 120}px`, minHeight: '4px' }"
                    :title="`营收：¥${item.revenue.toLocaleString()}`"
                  ></div>
                  <div 
                    class="w-3 rounded-t bg-gradient-to-t from-red-500 to-red-400 transition-all hover:opacity-80"
                    :style="{ height: `${(item.cost / 150000) * 120}px`, minHeight: '4px' }"
                    :title="`成本：¥${item.cost.toLocaleString()}`"
                  ></div>
                  <div 
                    class="w-3 rounded-t bg-gradient-to-t from-green-600 to-green-400 transition-all hover:opacity-80"
                    :style="{ height: `${(item.grossProfit / 150000) * 120}px`, minHeight: '4px' }"
                    :title="`毛利润：¥${item.grossProfit.toLocaleString()}`"
                  ></div>
                  <div 
                    class="w-3 rounded-t bg-gradient-to-t from-amber-600 to-amber-400 transition-all hover:opacity-80"
                    :style="{ height: `${(item.netProfit / 150000) * 120}px`, minHeight: '4px' }"
                    :title="`净利润：¥${item.netProfit.toLocaleString()}`"
                  ></div>
                </div>
                <div class="text-xs text-muted-foreground mt-2">{{ item.month }}</div>
              </div>
            </div>
          </div>
          <div v-else class="text-center py-12 text-muted-foreground">暂无趋势数据</div>
        </CardContent>
      </Card>

      <div class="space-y-4">
        <Card class="rounded-xl">
          <CardHeader>
            <CardTitle class="text-base font-semibold flex items-center gap-2">
              <PieChart class="w-5 h-5 text-blue-500" />
              利润构成分析
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div v-if="profitCompositionData.length > 0" class="space-y-4">
              <div class="flex items-center gap-4">
                <div class="relative w-32 h-32">
                  <svg viewBox="0 0 36 36" class="w-full h-full transform -rotate-90">
                    <circle
                      v-for="(item, index) in profitCompositionData"
                      :key="index"
                      cx="18"
                      cy="18"
                      r="15.9"
                      fill="none"
                      :stroke="item.color"
                      stroke-width="3"
                      :stroke-dasharray="`${item.percentage} ${100 - item.percentage}`"
                      :stroke-dashoffset="index === 0 ? 0 : -profitCompositionData.slice(0, index).reduce((sum, i) => sum + i.percentage, 0)"
                    />
                  </svg>
                </div>
                <div class="flex-1 space-y-2">
                  <div v-for="item in profitCompositionData" :key="item.name" class="flex items-center gap-2">
                    <div class="w-3 h-3 rounded" :style="{ backgroundColor: item.color }"></div>
                    <span class="text-sm flex-1">{{ item.name }}</span>
                    <span class="text-sm font-medium">¥{{ item.value.toLocaleString() }}</span>
                    <span class="text-xs text-muted-foreground w-10 text-right">{{ item.percentage }}%</span>
                  </div>
                </div>
              </div>
            </div>
            <div v-else class="text-center py-8 text-muted-foreground">暂无构成数据</div>
          </CardContent>
        </Card>

        <Card class="rounded-xl">
          <CardHeader>
            <CardTitle class="text-base font-semibold">利润率指标</CardTitle>
          </CardHeader>
          <CardContent class="space-y-6">
            <div class="space-y-2">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-2">
                  <span class="text-sm">毛利率</span>
                  <div class="relative group">
                    <HelpCircle class="w-4 h-4 cursor-help text-muted-foreground" />
                    <div class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-popover text-popover-foreground text-xs rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                      毛利润占营业收入的比例
                    </div>
                  </div>
                </div>
                <span class="text-sm font-medium">{{ profitData?.grossMargin || 0 }}%</span>
              </div>
              <div class="h-3 bg-muted rounded-full overflow-hidden">
                <div 
                  class="h-full rounded-full transition-all"
                  :class="(profitData?.grossMargin || 0) >= 70 ? 'bg-green-500' : 'bg-amber-500'"
                  :style="{ width: `${profitData?.grossMargin || 0}%` }"
                ></div>
              </div>
              <div class="text-xs text-muted-foreground">目标：70%</div>
            </div>
            <div class="space-y-2">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-2">
                  <span class="text-sm">净利率</span>
                  <div class="relative group">
                    <HelpCircle class="w-4 h-4 cursor-help text-muted-foreground" />
                    <div class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-popover text-popover-foreground text-xs rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                      净利润占营业收入的比例
                    </div>
                  </div>
                </div>
                <span class="text-sm font-medium">{{ profitData?.netMargin || 0 }}%</span>
              </div>
              <div class="h-3 bg-muted rounded-full overflow-hidden">
                <div 
                  class="h-full rounded-full transition-all"
                  :class="(profitData?.netMargin || 0) >= 60 ? 'bg-green-500' : 'bg-amber-500'"
                  :style="{ width: `${profitData?.netMargin || 0}%` }"
                ></div>
              </div>
              <div class="text-xs text-muted-foreground">目标：60%</div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>

    <Card class="rounded-xl">
      <CardHeader>
        <CardTitle class="text-base font-semibold">利润明细</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="border-b">
                <th class="text-left py-3 px-4 font-medium text-muted-foreground">期间</th>
                <th class="text-right py-3 px-4 font-medium text-muted-foreground">营业收入</th>
                <th class="text-right py-3 px-4 font-medium text-muted-foreground">营业成本</th>
                <th class="text-right py-3 px-4 font-medium text-muted-foreground">毛利润</th>
                <th class="text-right py-3 px-4 font-medium text-muted-foreground">毛利率</th>
                <th class="text-right py-3 px-4 font-medium text-muted-foreground">净利润</th>
                <th class="text-right py-3 px-4 font-medium text-muted-foreground">净利率</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="loading">
                <td colspan="7" class="text-center py-8">
                  <Loader2 class="w-6 h-6 animate-spin mx-auto text-muted-foreground" />
                </td>
              </tr>
              <tr v-else v-for="(row, index) in profitTrendData" :key="index" class="border-b hover:bg-muted/50">
                <td class="py-3 px-4">{{ row.month }}</td>
                <td class="py-3 px-4 text-right font-medium text-blue-500">¥{{ row.revenue.toLocaleString() }}</td>
                <td class="py-3 px-4 text-right font-medium text-red-400">¥{{ row.cost.toLocaleString() }}</td>
                <td class="py-3 px-4 text-right font-medium text-green-500">¥{{ row.grossProfit.toLocaleString() }}</td>
                <td class="py-3 px-4 text-right font-medium" :class="((row.grossProfit / row.revenue) * 100) >= 70 ? 'text-green-500' : 'text-amber-500'">
                  {{ ((row.grossProfit / row.revenue) * 100).toFixed(1) }}%
                </td>
                <td class="py-3 px-4 text-right font-medium text-amber-500">¥{{ row.netProfit.toLocaleString() }}</td>
                <td class="py-3 px-4 text-right font-medium" :class="((row.netProfit / row.revenue) * 100) >= 60 ? 'text-green-500' : 'text-amber-500'">
                  {{ ((row.netProfit / row.revenue) * 100).toFixed(1) }}%
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
