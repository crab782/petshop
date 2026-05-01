<template>
  <div class="product-content-audit p-5">
    <Card class="filter-card mb-4">
      <form class="flex flex-wrap gap-4 p-4" @submit.prevent="handleSearch">
        <div class="flex items-center gap-2">
          <label class="text-sm font-medium whitespace-nowrap">商品名称</label>
          <Input 
            v-model="filterForm.productName" 
            placeholder="搜索商品名称" 
            class="w-[200px]"
          />
        </div>
        <div class="flex items-center gap-2">
          <label class="text-sm font-medium whitespace-nowrap">店铺</label>
          <Input 
            v-model="filterForm.shopName" 
            placeholder="店铺名称" 
            class="w-[150px]"
          />
        </div>
        <div class="flex items-center gap-2">
          <label class="text-sm font-medium whitespace-nowrap">状态</label>
          <Select v-model="filterForm.status" class="w-[150px]">
            <SelectValue placeholder="全部" />
            <SelectContent>
              <SelectItem value="pending">待审核</SelectItem>
              <SelectItem value="on_sale">已上架</SelectItem>
              <SelectItem value="off_sale">已下架</SelectItem>
              <SelectItem value="needs_revision">需修改</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div class="flex items-center gap-2">
          <label class="text-sm font-medium whitespace-nowrap">违规类型</label>
          <Select v-model="filterForm.violationType" class="w-[150px]">
            <SelectValue placeholder="全部" />
            <SelectContent>
              <SelectItem value="contraband">违禁品</SelectItem>
              <SelectItem value="price_fraud">价格欺诈</SelectItem>
              <SelectItem value="false_description">虚假描述</SelectItem>
              <SelectItem value="other">其他</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div class="flex gap-2">
          <Button type="button" @click="handleSearch">查询</Button>
          <Button variant="outline" type="button" @click="handleReset">重置</Button>
        </div>
      </form>
    </Card>

    <Card class="table-card">
      <div class="flex justify-between items-center mb-4">
        <div class="flex items-center gap-2">
          <Badge variant="warning">待审核：{{ statistics.pending }}</Badge>
          <Badge variant="success">已上架：{{ statistics.onSale }}</Badge>
          <Badge variant="destructive">已下架：{{ statistics.offSale }}</Badge>
          <Badge>需修改：{{ statistics.needsRevision }}</Badge>
        </div>
        <div class="w-[200px]">
          <div class="relative h-4 bg-gray-200 rounded-full overflow-hidden">
            <div 
              class="absolute top-0 left-0 h-full bg-red-500 transition-all duration-300"
              :style="{ width: `${statistics.contrabandDetected}%` }"
            ></div>
          </div>
          <div class="text-xs text-gray-600 mt-1">
            违禁品检测 {{ statistics.contrabandDetected }} 件
          </div>
        </div>
      </div>

      <div v-if="loading" class="flex justify-center items-center py-12">
        <div class="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
      </div>

      <div v-else class="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead class="w-[100px]">商品图片</TableHead>
              <TableHead class="min-w-[250px]">商品信息</TableHead>
              <TableHead class="w-[150px]">价格/库存</TableHead>
              <TableHead class="w-[200px]">违规检测</TableHead>
              <TableHead class="w-[100px]">状态</TableHead>
              <TableHead class="w-[160px]">审核时间</TableHead>
              <TableHead class="w-[220px] text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="row in tableData" :key="row.id">
              <TableCell>
                <img
                  :src="row.mainImage"
                  class="w-[60px] h-[60px] rounded-md object-cover cursor-pointer hover:opacity-80 transition-opacity"
                  @click="previewImage(row.mainImage)"
                />
              </TableCell>
              <TableCell>
                <div class="product-info">
                  <div class="font-semibold text-gray-900 mb-1">{{ row.productName }}</div>
                  <div class="text-sm text-gray-500 mb-1">{{ row.shopName }}</div>
                  <div class="text-xs text-gray-600 line-clamp-2">{{ row.shortDescription }}</div>
                </div>
              </TableCell>
              <TableCell>
                <div class="price-stock">
                  <div class="mb-2">
                    <span class="text-gray-500 text-sm mr-1">价格：</span>
                    <span 
                      class="font-semibold text-red-500 text-base"
                      :class="{ 'text-yellow-500': row.priceWarning }"
                    >
                      ¥{{ row.price.toFixed(2) }}
                    </span>
                  </div>
                  <div>
                    <span class="text-gray-500 text-sm mr-1">库存：</span>
                    <span 
                      class="text-gray-700"
                      :class="{ 'text-red-500 font-semibold': row.stock < 10 }"
                    >
                      {{ row.stock }}件
                    </span>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <div class="violation-detection flex flex-col gap-1">
                  <div v-if="row.violations?.contraband" class="flex items-center gap-2">
                    <Badge variant="destructive" class="flex items-center gap-1">
                      <Icon name="alert-triangle" class="w-3 h-3" />
                      违禁品
                    </Badge>
                    <span class="text-xs text-gray-500">{{ row.violations.contrabandWords?.join('、') }}</span>
                  </div>
                  <div v-if="row.violations?.priceFraud" class="flex items-center gap-2">
                    <Badge variant="warning" class="flex items-center gap-1">
                      <Icon name="dollar-sign" class="w-3 h-3" />
                      价格异常
                    </Badge>
                    <span class="text-xs text-gray-500">{{ row.violations.priceFraudReason }}</span>
                  </div>
                  <div v-if="row.violations?.falseDescription" class="flex items-center gap-2">
                    <Badge class="flex items-center gap-1">
                      <Icon name="file-text" class="w-3 h-3" />
                      描述存疑
                    </Badge>
                  </div>
                  <div 
                    v-if="!row.violations || (!row.violations.contraband && !row.violations.priceFraud && !row.violations.falseDescription)"
                    class="text-xs text-gray-400"
                  >
                    正常
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <Badge :variant="getStatusBadgeVariant(row.status)">
                  {{ getStatusLabel(row.status) }}
                </Badge>
              </TableCell>
              <TableCell>
                {{ row.auditTime ? formatTime(row.auditTime) : '-' }}
              </TableCell>
              <TableCell class="text-right">
                <div class="flex justify-end gap-2">
                  <Button variant="link" size="sm" @click="handleViewDetail(row)">详情</Button>
                  <Button 
                    v-if="row.status === 'pending'" 
                    variant="link" 
                    size="sm"
                    class="text-green-600 hover:text-green-700"
                    @click="handleApprove(row)"
                  >
                    通过
                  </Button>
                  <Button 
                    v-if="row.status === 'pending' || row.status === 'needs_revision'" 
                    variant="link" 
                    size="sm"
                    class="text-yellow-600 hover:text-yellow-700"
                    @click="handleRequestRevision(row)"
                  >
                    修改
                  </Button>
                  <Button 
                    v-if="row.status === 'on_sale'" 
                    variant="link" 
                    size="sm"
                    class="text-red-600 hover:text-red-700"
                    @click="handleTakeDown(row)"
                  >
                    下架
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>

      <div class="flex justify-end mt-5">
        <div class="flex items-center gap-2">
          <Button 
            variant="outline" 
            size="sm"
            :disabled="pagination.page === 1"
            @click="pagination.page > 1 && pagination.page--"
          >
            上一页
          </Button>
          <span class="text-sm">
            第 {{ pagination.page }} 页 / 共 {{ Math.ceil(pagination.total / pagination.size) }} 页
          </span>
          <Button 
            variant="outline" 
            size="sm"
            :disabled="pagination.page >= Math.ceil(pagination.total / pagination.size)"
            @click="pagination.page < Math.ceil(pagination.total / pagination.size) && pagination.page++"
          >
            下一页
          </Button>
          <Select v-model="pagination.size" class="w-[100px]">
            <SelectValue />
            <SelectContent>
              <SelectItem value="10">10 条/页</SelectItem>
              <SelectItem value="20">20 条/页</SelectItem>
              <SelectItem value="50">50 条/页</SelectItem>
              <SelectItem value="100">100 条/页</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </Card>

    <!-- 详情弹窗 -->
    <Dialog v-model:open="detailVisible">
      <DialogContent class="max-w-[1000px]">
        <DialogHeader>
          <DialogTitle>{{ detailTitle }}</DialogTitle>
        </DialogHeader>
        
        <div v-if="detailLoading" class="flex justify-center items-center py-12">
          <div class="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
        </div>

        <div v-else class="detail-content">
          <div class="grid grid-cols-3 gap-5">
            <div class="col-span-1">
              <div class="product-image-section">
                <img
                  :src="currentDetail.mainImage"
                  class="w-full rounded-lg cursor-pointer hover:opacity-90 transition-opacity"
                  @click="previewImage(currentDetail.mainImage)"
                />
                <div class="thumbnail-list flex flex-wrap mt-3">
                  <img
                    v-for="(img, index) in currentDetail.images"
                    :key="index"
                    :src="img"
                    class="w-[60px] h-[60px] mr-2 mb-2 rounded-md cursor-pointer hover:opacity-80 transition-opacity object-cover"
                    @click="previewImage(img)"
                  />
                </div>
              </div>
            </div>
            <div class="col-span-2">
              <div class="border rounded-md">
                <div class="grid grid-cols-2 gap-3 p-3">
                  <div class="font-medium">商品名称</div>
                  <div class="col-span-1">{{ currentDetail.productName }}</div>
                  
                  <div class="font-medium">店铺名称</div>
                  <div class="flex items-center gap-2">
                    {{ currentDetail.shopName }}
                    <Button variant="link" size="sm" class="h-auto p-0" @click="handleViewShop(currentDetail.shopId)">
                      查看店铺
                    </Button>
                  </div>
                  
                  <div class="font-medium">商品分类</div>
                  <div>{{ currentDetail.category }}</div>
                  
                  <div class="font-medium">价格</div>
                  <div>
                    <span :class="{ 'text-yellow-500': currentDetail.priceWarning }">
                      ¥{{ currentDetail.price.toFixed(2) }}
                    </span>
                  </div>
                  
                  <div class="font-medium">库存</div>
                  <div>
                    <span :class="{ 'text-red-500 font-semibold': currentDetail.stock < 10 }">
                      {{ currentDetail.stock }}件
                    </span>
                  </div>
                  
                  <div class="font-medium">销量</div>
                  <div>{{ currentDetail.sales }}件</div>
                  
                  <div class="font-medium">上架时间</div>
                  <div>{{ formatTime(currentDetail.createdAt) }}</div>
                </div>
              </div>

              <div class="my-4 border-t pt-4">
                <h4 class="font-semibold mb-2">商品描述</h4>
                <div class="description-box bg-gray-50 p-4 rounded-lg">
                  <h5 class="font-medium mb-2">商品详情</h5>
                  <p class="text-sm text-gray-700 whitespace-pre-wrap mb-4">{{ currentDetail.description }}</p>
                  
                  <h5 class="font-medium mb-2">规格参数</h5>
                  <div class="border rounded-md mt-2">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead class="w-[150px]">参数名</TableHead>
                          <TableHead>参数值</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow v-for="spec in currentDetail.specifications" :key="spec.name">
                          <TableCell class="font-medium">{{ spec.name }}</TableCell>
                          <TableCell>{{ spec.value }}</TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="my-4 border-t pt-4">
            <h4 class="font-semibold mb-3">违规检测详情</h4>
            <Alert v-if="currentDetail.violations?.contraband" variant="destructive" class="mb-3">
              <AlertTitle>违禁品检测</AlertTitle>
              <AlertDescription class="mt-2">
                <div class="violation-detail space-y-1 text-sm">
                  <p>命中关键词：{{ currentDetail.violations.contrabandWords?.join('、') }}</p>
                  <p>匹配规则：{{ currentDetail.violations.contrabandRules?.join('、') }}</p>
                  <p>建议：该商品可能属于违禁品，建议下架处理</p>
                </div>
              </AlertDescription>
            </Alert>

            <Alert v-if="currentDetail.violations?.priceFraud" variant="warning" class="mb-3">
              <AlertTitle>价格欺诈检测</AlertTitle>
              <AlertDescription class="mt-2">
                <div class="violation-detail space-y-1 text-sm">
                  <p>检测类型：{{ currentDetail.violations.priceFraudType }}</p>
                  <p>原因：{{ currentDetail.violations.priceFraudReason }}</p>
                  <p>市场参考价：¥{{ currentDetail.violations.marketPrice?.toFixed(2) }}</p>
                  <p>同类商品均价：¥{{ currentDetail.violations.averagePrice?.toFixed(2) }}</p>
                </div>
              </AlertDescription>
            </Alert>

            <Alert v-if="currentDetail.violations?.falseDescription" variant="info" class="mb-3">
              <AlertTitle>虚假描述检测</AlertTitle>
              <AlertDescription class="mt-2">
                <div class="violation-detail space-y-1 text-sm">
                  <p>疑似虚假词汇：{{ currentDetail.violations.falseWords?.join('、') }}</p>
                  <p>说明：{{ currentDetail.violations.falseDescriptionReason }}</p>
                </div>
              </AlertDescription>
            </Alert>

            <div 
              v-if="!currentDetail.violations || (!currentDetail.violations.contraband && !currentDetail.violations.priceFraud && !currentDetail.violations.falseDescription)"
              class="flex flex-col items-center justify-center py-8 text-gray-400"
            >
              <Icon name="check-circle" class="w-12 h-12 mb-2" />
              <p class="text-sm">未检测到违规行为</p>
            </div>
          </div>

          <div class="my-4 border-t pt-4">
            <h4 class="font-semibold mb-3">审核操作</h4>
            <div class="space-y-4">
              <div class="flex items-center gap-4">
                <label class="font-medium">审核结果</label>
                <div class="flex gap-4">
                  <label class="flex items-center gap-2 cursor-pointer">
                    <input type="radio" v-model="auditForm.result" value="approved" class="w-4 h-4" />
                    <span>通过上架</span>
                  </label>
                  <label class="flex items-center gap-2 cursor-pointer">
                    <input type="radio" v-model="auditForm.result" value="needs_revision" class="w-4 h-4" />
                    <span>要求修改</span>
                  </label>
                  <label class="flex items-center gap-2 cursor-pointer">
                    <input type="radio" v-model="auditForm.result" value="off_sale" class="w-4 h-4" />
                    <span>下架</span>
                  </label>
                </div>
              </div>
              <div 
                v-if="auditForm.result !== 'approved'" 
                class="flex items-start gap-4"
              >
                <label class="font-medium mt-2">原因说明</label>
                <textarea
                  v-model="auditForm.reason"
                  class="flex-1 min-h-[100px] p-2 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="请详细说明原因"
                />
              </div>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="detailVisible = false">取消</Button>
          <Button @click="submitAudit">提交审核</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { toast } from 'sonner'
import { contentControlApi } from '@/api/risk/content-control'
import { useRouter } from 'vue-router'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Icon } from 'lucide-vue-next'

interface ProductContentItem {
  id: number
  productId: number
  shopId: number
  productName: string
  shopName: string
  mainImage: string
  images?: string[]
  shortDescription: string
  description: string
  price: number
  stock: number
  sales: number
  status: string
  priceWarning: boolean
  violations?: {
    contraband: boolean
    contrabandWords?: string[]
    contrabandRules?: string[]
    priceFraud: boolean
    priceFraudType?: string
    priceFraudReason?: string
    marketPrice?: number
    averagePrice?: number
    falseDescription: boolean
    falseWords?: string[]
    falseDescriptionReason?: string
  }
  auditTime?: string
  createdAt: string
}

interface Statistics {
  pending: number
  onSale: number
  offSale: number
  needsRevision: number
  contrabandDetected: number
}

interface Specification {
  name: string
  value: string
}

const router = useRouter()
const loading = ref(false)
const detailVisible = ref(false)
const detailLoading = ref(false)
const detailTitle = ref('商品详情')

const filterForm = reactive({
  productName: '',
  shopName: '',
  status: '',
  violationType: ''
})

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const statistics = ref<Statistics>({
  pending: 0,
  onSale: 0,
  offSale: 0,
  needsRevision: 0,
  contrabandDetected: 0
})

const tableData = ref<ProductContentItem[]>([])

const currentDetail = ref<ProductContentItem & {
  category: string
  specifications: Specification[]
}>({
  id: 0,
  productId: 0,
  shopId: 0,
  productName: '',
  shopName: '',
  mainImage: '',
  shortDescription: '',
  description: '',
  price: 0,
  stock: 0,
  sales: 0,
  status: '',
  priceWarning: false,
  createdAt: '',
  category: '',
  specifications: []
})

const auditForm = reactive({
  result: 'approved' as 'approved' | 'needs_revision' | 'off_sale',
  reason: ''
})

const previewImage = (url: string) => {
  const img = document.createElement('img')
  img.src = url
  img.style.position = 'fixed'
  img.style.top = '50%'
  img.style.left = '50%'
  img.style.transform = 'translate(-50%, -50%)'
  img.style.maxWidth = '90vw'
  img.style.maxHeight = '90vh'
  img.style.zIndex = '9999'
  img.style.cursor = 'pointer'
  img.onclick = () => img.remove()
  document.body.appendChild(img)
}

const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      size: pagination.size,
      ...filterForm
    }
    const res = await contentControlApi.getProductContentList(params)
    tableData.value = res.data || []
    pagination.total = res.total || 0
    
    const stats = await contentControlApi.getProductContentStatistics()
    statistics.value = stats
  } catch (error) {
    toast.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  filterForm.productName = ''
  filterForm.shopName = ''
  filterForm.status = ''
  filterForm.violationType = ''
  pagination.page = 1
  fetchData()
}

const handleViewDetail = async (row: ProductContentItem) => {
  detailLoading.value = true
  detailVisible.value = true
  detailTitle.value = '商品详情'
  
  try {
    const detail = await contentControlApi.getProductContentDetail(row.id)
    currentDetail.value = {
      ...detail,
      category: detail.category || '未分类',
      specifications: detail.specifications || []
    }
    auditForm.result = 'approved'
    auditForm.reason = ''
  } catch (error) {
    toast.error('获取详情失败')
  } finally {
    detailLoading.value = false
  }
}

const handleViewShop = (shopId: number) => {
  router.push(`/admin/merchant-detail?id=${shopId}`)
}

const handleApprove = async (row: ProductContentItem) => {
  try {
    if (!confirm('确认通过该商品审核审核？')) return
    await contentControlApi.auditProductContent(row.id, { result: 'approved' })
    toast.success('审核通过')
    fetchData()
  } catch (error: any) {
    toast.error(error.message || '操作失败')
  }
}

const handleRequestRevision = async (row: ProductContentItem) => {
  try {
    const value = prompt('请填写需要修改的内容')
    if (!value) {
      toast.error('请填写说明')
      return
    }
    await contentControlApi.auditProductContent(row.id, { 
      result: 'needs_revision', 
      reason: value 
    })
    toast.success('已要求修改')
    fetchData()
  } catch (error: any) {
    toast.error(error.message || '操作失败')
  }
}

const handleTakeDown = async (row: ProductContentItem) => {
  try {
    const value = prompt('请填写下架原因')
    if (!value) {
      toast.error('请填写原因')
      return
    }
    await contentControlApi.auditProductContent(row.id, { 
      result: 'off_sale', 
      reason: value 
    })
    toast.success('已下架')
    fetchData()
  } catch (error: any) {
    toast.error(error.message || '操作失败')
  }
}

const submitAudit = async () => {
  try {
    await contentControlApi.auditProductContent(currentDetail.value.id, {
      result: auditForm.result,
      reason: auditForm.reason
    })
    toast.success('审核成功')
    detailVisible.value = false
    fetchData()
  } catch (error: any) {
    toast.error(error.message || '操作失败')
  }
}

const getStatusLabel = (status: string) => {
  const map: Record<string, string> = {
    pending: '待审核',
    on_sale: '已上架',
    off_sale: '已下架',
    needs_revision: '需修改'
  }
  return map[status] || status
}

const getStatusBadgeVariant = (status: string) => {
  const map: Record<string, any> = {
    pending: 'warning',
    on_sale: 'success',
    off_sale: 'secondary',
    needs_revision: 'secondary'
  }
  return map[status] || 'secondary'
}

const formatTime = (time: string) => {
  return new Date(time).toLocaleString('zh-CN')
}

onMounted(() => {
  fetchData()
})
</script>

<style lang="scss" scoped>
.product-content-audit {
  .filter-card {
    :deep(.card-content) {
      padding: 0;
    }
  }

  .table-card {
    .product-info {
      .product-name {
        font-weight: 600;
        color: #303133;
        margin-bottom: 4px;
      }

      .shop-name {
        font-size: 13px;
        color: #909399;
        margin-bottom: 4px;
      }

      .description {
        font-size: 12px;
        color: #606266;
      }
    }

    .price-stock {
      .price {
        margin-bottom: 8px;

        .label {
          color: #909399;
          font-size: 13px;
        }

        .value {
          font-weight: 600;
          color: #f56c6c;
          font-size: 16px;

          &.price-warning {
            color: #e6a23c;
          }
        }
      }

      .stock {
        .label {
          color: #909399;
          font-size: 13px;
        }

        .value {
          color: #606266;

          &.stock-warning {
            color: #f56c6c;
            font-weight: 600;
          }
        }
      }
    }

    .violation-detection {
      .violation-item {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 4px;

        .violation-words,
        .violation-desc {
          font-size: 12px;
          color: #909399;
        }
      }
    }
  }

  .detail-content {
    .product-image-section {
      .thumbnail-list {
        display: flex;
        flex-wrap: wrap;
        margin-top: 12px;
      }
    }

    .description-box {
      h4 {
        margin: 16px 0 8px;
        color: #303133;
        font-size: 14px;
      }

      .desc-text {
        background: #f5f7fa;
        padding: 16px;
        border-radius: 4px;
        line-height: 1.8;
        white-space: pre-wrap;
      }
    }

    .violation-detail {
      p {
        margin: 8px 0;
        font-size: 14px;
        
        &:first-child {
          font-weight: 500;
        }
      }
    }
  }
}

.price-warning {
  color: #e6a23c !important;
}

.stock-warning {
  color: #f56c6c !important;
  font-weight: 600 !important;
}
</style>
