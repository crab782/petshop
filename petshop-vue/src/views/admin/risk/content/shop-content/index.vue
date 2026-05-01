<template>
  <div class="shop-content-audit p-5">
    <Card class="filter-card mb-4">
      <form class="flex flex-wrap gap-4 p-4" @submit.prevent="handleSearch">
        <div class="flex items-center gap-2">
          <label class="text-sm font-medium whitespace-nowrap">店铺名称</label>
          <Input 
            v-model="filterForm.shopName" 
            placeholder="搜索店铺名称" 
            class="w-[200px]"
          />
        </div>
        <div class="flex items-center gap-2">
          <label class="text-sm font-medium whitespace-nowrap">状态</label>
          <Select v-model="filterForm.status" class="w-[150px]">
            <SelectValue placeholder="全部" />
            <SelectContent>
              <SelectItem value="pending">待审核</SelectItem>
              <SelectItem value="approved">已通过</SelectItem>
              <SelectItem value="rejected">已拒绝</SelectItem>
              <SelectItem value="needs_revision">需修改</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div class="flex items-center gap-2">
          <label class="text-sm font-medium whitespace-nowrap">违规类型</label>
          <Select v-model="filterForm.violationType" class="w-[150px]">
            <SelectValue placeholder="全部" />
            <SelectContent>
              <SelectItem value="image_violation">图片违规</SelectItem>
              <SelectItem value="false_advertising">虚假宣传</SelectItem>
              <SelectItem value="exaggerated">夸大宣传</SelectItem>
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
      <div class="statistics-bar flex justify-around items-center py-5 mb-4 border-b">
        <div class="text-center">
          <div class="text-3xl font-bold text-gray-900">{{ statistics.pending }}</div>
          <div class="text-sm text-gray-500 mt-1">待审核</div>
        </div>
        <div class="w-px h-10 bg-gray-200"></div>
        <div class="text-center">
          <div class="text-3xl font-bold text-green-600">{{ statistics.todayApproved }}</div>
          <div class="text-sm text-gray-500 mt-1">今日通过</div>
        </div>
        <div class="w-px h-10 bg-gray-200"></div>
        <div class="text-center">
          <div class="text-3xl font-bold text-red-600">{{ statistics.todayRejected }}</div>
          <div class="text-sm text-gray-500 mt-1">今日拒绝</div>
        </div>
        <div class="w-px h-10 bg-gray-200"></div>
        <div class="text-center">
          <div class="text-3xl font-bold text-yellow-600">{{ statistics.violationRate }}%</div>
          <div class="text-sm text-gray-500 mt-1">违规率</div>
        </div>
      </div>

      <div v-if="loading" class="flex justify-center items-center py-12">
        <div class="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
      </div>

      <div v-else class="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead class="w-[250px]">店铺信息</TableHead>
              <TableHead class="min-w-[280px]">宣传内容</TableHead>
              <TableHead class="w-[150px]">宣传图片</TableHead>
              <TableHead class="w-[180px]">AI 检测结果</TableHead>
              <TableHead class="w-[100px]">状态</TableHead>
              <TableHead class="w-[160px]">提交时间</TableHead>
              <TableHead class="w-[220px] text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="row in tableData" :key="row.id">
              <TableCell>
                <div class="shop-info flex items-center gap-3">
                  <img 
                    :src="row.shopLogo" 
                    class="w-12 h-12 rounded-md object-cover"
                  />
                  <div class="shop-detail">
                    <div class="font-semibold text-gray-900">{{ row.shopName }}</div>
                    <div class="text-xs text-gray-500">{{ row.shopAddress }}</div>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <div class="content-preview">
                  <div class="font-medium mb-1">{{ row.title }}</div>
                  <div class="text-sm text-gray-600 line-clamp-2">{{ row.description }}</div>
                </div>
              </TableCell>
              <TableCell>
                <div class="image-preview flex flex-wrap items-center">
                  <img
                    v-for="(img, index) in row.images?.slice(0, 3)"
                    :key="index"
                    :src="img"
                    class="w-10 h-10 mr-1 rounded-md cursor-pointer hover:opacity-80 transition-opacity object-cover"
                    @click="previewImage(img, row.images)"
                  />
                  <Badge v-if="row.images && row.images.length > 3" variant="secondary">
                    +{{ row.images.length - 3 }}
                  </Badge>
                </div>
              </TableCell>
              <TableCell>
                <div class="ai-result flex flex-col gap-1">
                  <div v-if="row.aiDetection?.imageViolation" class="flex items-center gap-2">
                    <Badge variant="destructive">图片违规</Badge>
                  </div>
                  <div v-if="row.aiDetection?.falseAdvertising" class="flex items-center gap-2">
                    <Badge variant="warning">虚假宣传</Badge>
                  </div>
                  <div v-if="row.aiDetection?.exaggerated" class="flex items-center gap-2">
                    <Badge>夸大宣传</Badge>
                  </div>
                  <div 
                    v-if="!row.aiDetection?.imageViolation && !row.aiDetection?.falseAdvertising && !row.aiDetection?.exaggerated"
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
                {{ formatTime(row.createdAt) }}
              </TableCell>
              <TableCell class="text-right">
                <div class="flex justify-end gap-2">
                  <Button variant="link" size="sm" @click="handleViewDetail(row)">详情</Button>
                  <Button variant="link" size="sm" class="text-green-600 hover:text-green-700" @click="handleViewShop(row.shopId)">店铺</Button>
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
                    v-if="row.status === 'pending'" 
                    variant="link" 
                    size="sm"
                    class="text-yellow-600 hover:text-yellow-700"
                    @click="handleRequestRevision(row)"
                  >
                    修改
                  </Button>
                  <Button 
                    v-if="row.status === 'pending'" 
                    variant="link" 
                    size="sm"
                    class="text-red-600 hover:text-red-700"
                    @click="handleReject(row)"
                  >
                    拒绝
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
      <DialogContent class="max-w-[900px]">
        <DialogHeader>
          <DialogTitle>{{ detailTitle }}</DialogTitle>
        </DialogHeader>
        
        <div v-if="detailLoading" class="flex justify-center items-center py-12">
          <div class="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
        </div>

        <div v-else class="detail-content">
          <div class="border rounded-md mb-4">
            <div class="grid grid-cols-2 gap-3 p-3">
              <div class="font-medium">店铺名称</div>
              <div>{{ currentDetail.shopName }}</div>
              
              <div class="font-medium">联系人</div>
              <div>{{ currentDetail.contactPerson }}</div>
              
              <div class="font-medium">联系电话</div>
              <div>{{ currentDetail.phone }}</div>
              
              <div class="font-medium">提交时间</div>
              <div>{{ formatTime(currentDetail.createdAt) }}</div>
            </div>
          </div>

          <div class="my-4 border-t pt-4">
            <h4 class="font-semibold mb-3">宣传内容</h4>
            <div class="space-y-4">
              <div class="flex items-start gap-4">
                <label class="font-medium mt-2">标题</label>
                <div class="flex-1 bg-gray-50 p-3 rounded-lg">{{ currentDetail.title }}</div>
              </div>
              <div class="flex items-start gap-4">
                <label class="font-medium mt-2">描述</label>
                <div class="flex-1 bg-gray-50 p-3 rounded-lg whitespace-pre-wrap">{{ currentDetail.description }}</div>
              </div>
            </div>
          </div>

          <div class="my-4 border-t pt-4">
            <h4 class="font-semibold mb-3">宣传图片</h4>
            <div class="image-gallery flex flex-wrap">
              <img
                v-for="(img, index) in currentDetail.images"
                :key="index"
                :src="img"
                class="w-[150px] h-[150px] mr-3 mb-3 rounded-lg cursor-pointer hover:opacity-90 transition-opacity object-cover"
                @click="previewImage(img, currentDetail.images)"
              />
            </div>
          </div>

          <div class="my-4 border-t pt-4">
            <h4 class="font-semibold mb-3">AI 违规检测</h4>
            <Alert v-if="currentDetail.aiDetection?.imageViolation" variant="destructive" class="mb-3">
              <AlertTitle>图片违规检测</AlertTitle>
              <AlertDescription class="mt-2">
                <div class="violation-detail space-y-1 text-sm">
                  <p>违规类型：{{ currentDetail.aiDetection.imageViolationTypes?.join('、') }}</p>
                  <p>置信度：{{ currentDetail.aiDetection.imageConfidence }}%</p>
                  <p>说明：{{ currentDetail.aiDetection.imageDescription }}</p>
                </div>
              </AlertDescription>
            </Alert>

            <Alert v-if="currentDetail.aiDetection?.falseAdvertising" variant="warning" class="mb-3">
              <AlertTitle>虚假宣传检测</AlertTitle>
              <AlertDescription class="mt-2">
                <div class="violation-detail space-y-1 text-sm">
                  <p>疑似虚假内容：{{ currentDetail.aiDetection.falseAdvertisingWords?.join('、') }}</p>
                  <p>说明：{{ currentDetail.aiDetection.falseAdvertisingDescription }}</p>
                </div>
              </AlertDescription>
            </Alert>

            <Alert v-if="currentDetail.aiDetection?.exaggerated" variant="info" class="mb-3">
              <AlertTitle>夸大宣传检测</AlertTitle>
              <AlertDescription class="mt-2">
                <div class="violation-detail space-y-1 text-sm">
                  <p>夸大词汇：{{ currentDetail.aiDetection.exaggeratedWords?.join('、') }}</p>
                </div>
              </AlertDescription>
            </Alert>

            <div 
              v-if="!currentDetail.aiDetection?.imageViolation && !currentDetail.aiDetection?.falseAdvertising && !currentDetail.aiDetection?.exaggerated"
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
                    <span>通过</span>
                  </label>
                  <label class="flex items-center gap-2 cursor-pointer">
                    <input type="radio" v-model="auditForm.result" value="needs_revision" class="w-4 h-4" />
                    <span>要求修改</span>
                  </label>
                  <label class="flex items-center gap-2 cursor-pointer">
                    <input type="radio" v-model="auditForm.result" value="rejected" class="w-4 h-4" />
                    <span>拒绝</span>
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
                  placeholder="请详细说明需要修改或拒绝的原因"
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
  Card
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

interface ShopContentItem {
  id: number
  shopId: number
  shopName: string
  shopLogo: string
  shopAddress: string
  contactPerson: string
  phone: string
  title: string
  description: string
  images?: string[]
  status: string
  aiDetection?: {
    imageViolation: boolean
    imageViolationTypes?: string[]
    imageConfidence?: number
    imageDescription?: string
    falseAdvertising: boolean
    falseAdvertisingWords?: string[]
    falseAdvertisingDescription?: string
    exaggerated: boolean
    exaggeratedWords?: string[]
  }
  createdAt: string
}

interface Statistics {
  pending: number
  todayApproved: number
  todayRejected: number
  violationRate: number
}

const router = useRouter()
const loading = ref(false)
const detailVisible = ref(false)
const detailLoading = ref(false)
const detailTitle = ref('店铺宣传详情')
const selectedRows = ref<ShopContentItem[]>([])

const filterForm = reactive({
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
  todayApproved: 0,
  todayRejected: 0,
  violationRate: 0
})

const tableData = ref<ShopContentItem[]>([])

const currentDetail = ref<ShopContentItem>({
  id: 0,
  shopId: 0,
  shopName: '',
  shopLogo: '',
  shopAddress: '',
  contactPerson: '',
  phone: '',
  title: '',
  description: '',
  status: '',
  createdAt: ''
})

const auditForm = reactive({
  result: 'approved' as 'approved' | 'needs_revision' | 'rejected',
  reason: ''
})

const previewImage = (url: string, allImages?: string[]) => {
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
    const res = await contentControlApi.getShopContentList(params)
    tableData.value = res.data || []
    pagination.total = res.total || 0
    
    const stats = await contentControlApi.getShopContentStatistics()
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
  filterForm.shopName = ''
  filterForm.status = ''
  filterForm.violationType = ''
  pagination.page = 1
  fetchData()
}

const handleViewDetail = async (row: ShopContentItem) => {
  detailLoading.value = true
  detailVisible.value = true
  detailTitle.value = '店铺宣传详情'
  
  try {
    const detail = await contentControlApi.getShopContentDetail(row.id)
    currentDetail.value = detail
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

const handleApprove = async (row: ShopContentItem) => {
  try {
    if (!confirm('确认通过该店铺宣传内容？')) return
    await contentControlApi.auditShopContent(row.id, { result: 'approved' })
    toast.success('审核通过')
    fetchData()
  } catch (error: any) {
    toast.error(error.message || '操作失败')
  }
}

const handleRequestRevision = async (row: ShopContentItem) => {
  try {
    const value = prompt('请填写需要修改的内容')
    if (!value) {
      toast.error('请填写说明')
      return
    }
    await contentControlApi.auditShopContent(row.id, { 
      result: 'needs_revision', 
      reason: value 
    })
    toast.success('已要求修改')
    fetchData()
  } catch (error: any) {
    toast.error(error.message || '操作失败')
  }
}

const handleReject = async (row: ShopContentItem) => {
  try {
    const value = prompt('请填写拒绝原因')
    if (!value) {
      toast.error('请填写原因')
      return
    }
    await contentControlApi.auditShopContent(row.id, { 
      result: 'rejected', 
      reason: value 
    })
    toast.success('已拒绝')
    fetchData()
  } catch (error: any) {
    toast.error(error.message || '操作失败')
  }
}

const submitAudit = async () => {
  try {
    await contentControlApi.auditShopContent(currentDetail.value.id, {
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
    approved: '已通过',
    rejected: '已拒绝',
    needs_revision: '需修改'
  }
  return map[status] || status
}

const getStatusBadgeVariant = (status: string) => {
  const map: Record<string, any> = {
    pending: 'warning',
    approved: 'success',
    rejected: 'destructive',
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
.shop-content-audit {
  .filter-card {
    :deep(.card-content) {
      padding: 0;
    }
  }

  .table-card {
    .statistics-bar {
      display: flex;
      align-items: center;
      justify-content: space-around;
      padding: 20px 0;
      margin-bottom: 16px;
      border-bottom: 1px solid #ebeef5;
    }

    .shop-info {
      display: flex;
      align-items: center;
      gap: 12px;

      .shop-detail {
        .shop-name {
          font-weight: 600;
          color: #303133;
          margin-bottom: 4px;
        }

        .shop-address {
          font-size: 12px;
          color: #909399;
        }
      }
    }

    .content-preview {
      .title {
        font-weight: 500;
        color: #303133;
        margin-bottom: 8px;
      }

      .desc {
        font-size: 13px;
        color: #606266;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
    }

    .image-preview {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
    }

    .ai-result {
      .violation-tag {
        margin-bottom: 4px;
      }
    }
  }

  .detail-content {
    .content-text {
      padding: 12px;
      background: #f5f7fa;
      border-radius: 4px;
      line-height: 1.6;

      &.desc {
        white-space: pre-wrap;
      }
    }

    .image-gallery {
      display: flex;
      flex-wrap: wrap;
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
</style>
