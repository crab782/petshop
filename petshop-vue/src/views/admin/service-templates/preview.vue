<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'sonner'
import { Edit, Check, FileText, ArrowLeft, Clock, DollarSign, BarChart3, Info, Store, Percent, MessageSquare } from 'lucide-vue-next'
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import Input from '@/components/ui/input/Input.vue'
import Label from '@/components/ui/label/Label.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Switch from '@/components/ui/switch/Switch.vue'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  getServiceTemplateDetail,
  applyServiceTemplate
} from '@/api/serviceTemplate'

interface ServiceItem {
  name: string
  description: string
  price: number
  duration: number
  sort: number
}

interface TemplateData {
  id: number | string
  name: string
  description: string
  category: string
  status: 'enabled' | 'disabled'
  serviceItems: ServiceItem[]
  serviceItemCount: number
  usageCount: number
  createdAt: string
  updatedAt: string
}

interface Merchant {
  id: number | string
  name: string
}

interface ApplyForm {
  merchantId: string
  priceAdjustment: number
  remark: string
}

const route = useRoute()
const router = useRouter()
const loading = ref(false)
const applyLoading = ref(false)
const applyDialogVisible = ref(false)

const templateData = reactive<TemplateData>({
  id: '',
  name: '',
  description: '',
  category: '',
  status: 'enabled',
  serviceItems: [],
  serviceItemCount: 0,
  usageCount: 0,
  createdAt: '',
  updatedAt: ''
})

const merchantList = ref<Merchant[]>([
  { id: '1', name: '测试店铺 1' },
  { id: '2', name: '测试店铺 2' }
])

const applyForm = reactive<ApplyForm>({
  merchantId: '',
  priceAdjustment: 1,
  remark: ''
})

const totalDuration = computed(() => {
  return templateData.serviceItems.reduce((sum, item) => sum + item.duration, 0)
})

const totalPrice = computed(() => {
  return templateData.serviceItems.reduce((sum, item) => sum + item.price, 0)
})

const sortedServiceItems = computed(() => {
  return [...templateData.serviceItems].sort((a, b) => a.sort - b.sort)
})

const categoryMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning' }> = {
  grooming: { label: '宠物美容', variant: 'default' },
  medical: { label: '宠物医疗', variant: 'destructive' },
  training: { label: '宠物训练', variant: 'warning' },
  boarding: { label: '宠物寄养', variant: 'secondary' },
  photography: { label: '宠物摄影', variant: 'success' },
  other: { label: '其他', variant: 'outline' }
}

const getCategoryLabel = (category: string): string => {
  return categoryMap[category]?.label || category
}

const getCategoryVariant = (category: string): 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning' => {
  return categoryMap[category]?.variant || 'outline'
}

const formatDuration = (minutes: number): string => {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  if (hours > 0) {
    return `${hours}小时${mins}分钟`
  }
  return `${mins}分钟`
}

const loadTemplateDetail = async () => {
  loading.value = true
  try {
    const res = await getServiceTemplateDetail(route.query.id)
    const data = res.data
    Object.assign(templateData, data)
  } catch (error) {
    toast.error('加载模板详情失败')
  } finally {
    loading.value = false
  }
}

const handleBack = () => {
  router.back()
}

const handleEdit = () => {
  router.push(`/admin/service-templates/edit?id=${templateData.id}`)
}

const handleApply = () => {
  if (templateData.status !== 'enabled') {
    toast.warning('该模板已禁用，无法应用')
    return
  }
  applyDialogVisible.value = true
}

const confirmApply = async () => {
  if (!applyForm.merchantId) {
    toast.warning('请选择要应用的店铺')
    return
  }

  applyLoading.value = true
  try {
    await applyServiceTemplate(templateData.id, {
      merchantId: applyForm.merchantId,
      customization: {
        priceAdjustment: applyForm.priceAdjustment,
        remark: applyForm.remark
      }
    })
    
    toast.success('模板应用成功')
    applyDialogVisible.value = false
    router.push('/admin/service-templates')
  } catch (error) {
    toast.error('模板应用失败')
  } finally {
    applyLoading.value = false
  }
}

onMounted(() => {
  if (route.query.id) {
    loadTemplateDetail()
  } else {
    toast.error('模板 ID 不能为空')
    router.back()
  }
})
</script>

<template>
  <div class="p-6">
    <div class="flex justify-between items-center mb-6">
      <div class="flex items-center gap-4">
        <Button variant="ghost" @click="handleBack">
          <ArrowLeft class="h-4 w-4 mr-2" />
          返回
        </Button>
        <h2 class="text-xl font-semibold">模板预览</h2>
      </div>
      <div class="flex gap-3">
        <Button variant="outline" @click="handleEdit">
          <Edit class="h-4 w-4 mr-2" />
          编辑模板
        </Button>
        <Button @click="handleApply">
          <Check class="h-4 w-4 mr-2" />
          应用此模板
        </Button>
      </div>
    </div>

    <div v-if="loading" class="flex items-center justify-center py-20">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
    </div>

    <div v-else class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="lg:col-span-2 space-y-6">
        <Card>
          <CardHeader>
            <div class="flex items-center gap-4">
              <h2 class="text-xl font-semibold">{{ templateData.name }}</h2>
              <Badge :variant="getCategoryVariant(templateData.category)">
                {{ getCategoryLabel(templateData.category) }}
              </Badge>
            </div>
          </CardHeader>
          <CardContent class="space-y-6">
            <div class="flex items-start gap-3 p-4 bg-muted/50 rounded-lg">
              <FileText class="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
              <span class="text-muted-foreground">{{ templateData.description || '暂无描述' }}</span>
            </div>

            <div class="grid grid-cols-2 md:grid-cols-4 gap-4 py-4">
              <div class="text-center">
                <div class="text-2xl font-bold text-foreground">{{ templateData.serviceItems.length }}</div>
                <div class="text-sm text-muted-foreground">服务项数量</div>
              </div>
              <div class="text-center">
                <div class="text-2xl font-bold text-foreground">{{ formatDuration(totalDuration) }}</div>
                <div class="text-sm text-muted-foreground">总时长</div>
              </div>
              <div class="text-center">
                <div class="text-2xl font-bold text-red-500">¥{{ totalPrice.toFixed(2) }}</div>
                <div class="text-sm text-muted-foreground">总价格</div>
              </div>
              <div class="text-center">
                <div class="text-2xl font-bold text-foreground">{{ templateData.usageCount }}</div>
                <div class="text-sm text-muted-foreground">使用次数</div>
              </div>
            </div>

            <hr class="border-border" />

            <div>
              <h3 class="text-lg font-semibold mb-4">服务项明细</h3>
              <div class="overflow-x-auto">
                <table class="w-full">
                  <thead>
                    <tr class="border-b">
                      <th class="py-3 px-4 text-left text-sm font-medium text-muted-foreground w-16">序号</th>
                      <th class="py-3 px-4 text-left text-sm font-medium text-muted-foreground">服务名称</th>
                      <th class="py-3 px-4 text-left text-sm font-medium text-muted-foreground">服务描述</th>
                      <th class="py-3 px-4 text-right text-sm font-medium text-muted-foreground w-28">价格</th>
                      <th class="py-3 px-4 text-right text-sm font-medium text-muted-foreground w-28">时长</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(item, index) in sortedServiceItems" :key="index" class="border-b last:border-0 hover:bg-muted/50">
                      <td class="py-3 px-4 text-sm text-center">{{ index + 1 }}</td>
                      <td class="py-3 px-4 text-sm font-medium">{{ item.name }}</td>
                      <td class="py-3 px-4 text-sm text-muted-foreground">{{ item.description || '-' }}</td>
                      <td class="py-3 px-4 text-sm text-right text-red-500 font-medium">¥{{ item.price.toFixed(2) }}</td>
                      <td class="py-3 px-4 text-sm text-right">{{ item.duration }}分钟</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <hr class="border-border" />

            <div>
              <h4 class="text-base font-semibold mb-4">价格明细</h4>
              <div class="space-y-2">
                <div class="flex justify-between py-2 border-b">
                  <span class="text-muted-foreground">服务项数量</span>
                  <span>{{ templateData.serviceItems.length }} 个</span>
                </div>
                <div class="flex justify-between py-2 border-b">
                  <span class="text-muted-foreground">总时长</span>
                  <span>{{ formatDuration(totalDuration) }}</span>
                </div>
                <div class="flex justify-between py-2 border-b">
                  <span class="text-muted-foreground">原价总计</span>
                  <span class="line-through text-muted-foreground">¥{{ totalPrice.toFixed(2) }}</span>
                </div>
                <div class="flex justify-between py-2 border-b">
                  <span class="text-muted-foreground">优惠</span>
                  <span class="text-red-500">-¥0.00</span>
                </div>
                <div class="flex justify-between py-2 font-semibold">
                  <span>应付总额</span>
                  <span class="text-red-500 text-lg">¥{{ totalPrice.toFixed(2) }}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>模板使用说明</CardTitle>
          </CardHeader>
          <CardContent>
            <div class="space-y-4">
              <div class="flex gap-4">
                <div class="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-medium">1</div>
                <div>
                  <h4 class="font-medium">确认模板信息</h4>
                  <p class="text-sm text-muted-foreground">仔细查看模板包含的服务项、价格和时长，确保符合您的需求。</p>
                </div>
              </div>
              <div class="flex gap-4">
                <div class="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-medium">2</div>
                <div>
                  <h4 class="font-medium">点击应用模板</h4>
                  <p class="text-sm text-muted-foreground">点击右上角"应用此模板"按钮，开始创建服务。</p>
                </div>
              </div>
              <div class="flex gap-4">
                <div class="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-medium">3</div>
                <div>
                  <h4 class="font-medium">自定义配置</h4>
                  <p class="text-sm text-muted-foreground">根据实际需求调整服务项的价格、时长等信息。</p>
                </div>
              </div>
              <div class="flex gap-4">
                <div class="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-medium">4</div>
                <div>
                  <h4 class="font-medium">完成创建</h4>
                  <p class="text-sm text-muted-foreground">确认信息无误后保存，模板将自动应用到您的店铺。</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div class="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>应用模板</CardTitle>
          </CardHeader>
          <CardContent class="space-y-4">
            <div class="space-y-2">
              <Label>模板名称</Label>
              <div class="text-sm">{{ templateData.name }}</div>
            </div>
            <div class="space-y-2">
              <Label>适用类目</Label>
              <Badge :variant="getCategoryVariant(templateData.category)">
                {{ getCategoryLabel(templateData.category) }}
              </Badge>
            </div>
            <div class="space-y-2">
              <Label>服务项数量</Label>
              <div class="text-sm">{{ templateData.serviceItems.length }} 个</div>
            </div>
            <div class="space-y-2">
              <Label>总时长</Label>
              <div class="text-sm">{{ formatDuration(totalDuration) }}</div>
            </div>
            <div class="space-y-2">
              <Label>总价格</Label>
              <div class="text-lg font-bold text-red-500">¥{{ totalPrice.toFixed(2) }}</div>
            </div>
            <div class="space-y-2">
              <Label>使用次数</Label>
              <div class="text-sm">{{ templateData.usageCount }} 次</div>
            </div>

            <hr class="border-border" />

            <div class="flex items-start gap-3 p-3 bg-blue-50 dark:bg-blue-950 rounded-lg">
              <Info class="h-4 w-4 text-blue-500 flex-shrink-0 mt-0.5" />
              <p class="text-sm text-blue-700 dark:text-blue-300">应用模板后，您可以根据实际需求对服务项进行个性化调整。</p>
            </div>

            <Button class="w-full" size="lg" @click="handleApply">
              <Check class="h-4 w-4 mr-2" />
              立即应用
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>温馨提示</CardTitle>
          </CardHeader>
          <CardContent>
            <ul class="space-y-2 text-sm text-muted-foreground">
              <li class="flex items-start gap-2">
                <span class="text-primary">•</span>
                模板应用后会自动创建相应的服务项目
              </li>
              <li class="flex items-start gap-2">
                <span class="text-primary">•</span>
                您可以根据实际需求调整价格和服务内容
              </li>
              <li class="flex items-start gap-2">
                <span class="text-primary">•</span>
                同一模板可以多次应用创建不同服务
              </li>
              <li class="flex items-start gap-2">
                <span class="text-primary">•</span>
                模板使用次数越多，说明越受商家欢迎
              </li>
              <li class="flex items-start gap-2">
                <span class="text-primary">•</span>
                如有疑问，可联系客服获取帮助
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>

    <Dialog v-model:open="applyDialogVisible">
      <DialogContent class="max-w-[500px]">
        <DialogHeader>
          <DialogTitle>应用模板</DialogTitle>
        </DialogHeader>
        <div class="space-y-4 py-4">
          <div class="space-y-2">
            <Label required>选择店铺</Label>
            <Select v-model="applyForm.merchantId">
              <SelectTrigger>
                <SelectValue placeholder="请选择要应用的店铺" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="merchant in merchantList"
                  :key="merchant.id"
                  :value="String(merchant.id)"
                >
                  {{ merchant.name }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <Label>价格调整</Label>
            <div class="flex flex-col gap-2">
              <label class="flex items-center gap-2 cursor-pointer">
                <input type="radio" v-model="applyForm.priceAdjustment" :value="1" class="h-4 w-4" />
                <span class="text-sm">不调整</span>
              </label>
              <label class="flex items-center gap-2 cursor-pointer">
                <input type="radio" v-model="applyForm.priceAdjustment" :value="0.9" class="h-4 w-4" />
                <span class="text-sm">9 折</span>
              </label>
              <label class="flex items-center gap-2 cursor-pointer">
                <input type="radio" v-model="applyForm.priceAdjustment" :value="0.85" class="h-4 w-4" />
                <span class="text-sm">85 折</span>
              </label>
              <label class="flex items-center gap-2 cursor-pointer">
                <input type="radio" v-model="applyForm.priceAdjustment" :value="0.8" class="h-4 w-4" />
                <span class="text-sm">8 折</span>
              </label>
            </div>
          </div>
          <div class="space-y-2">
            <Label>备注说明</Label>
            <textarea
              v-model="applyForm.remark"
              placeholder="请输入备注说明（选填）"
              rows="3"
              class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="applyDialogVisible = false">取消</Button>
          <Button :disabled="applyLoading" @click="confirmApply">
            {{ applyLoading ? '应用中...' : '确定应用' }}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
