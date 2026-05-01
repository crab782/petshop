<template>
  <div class="fake-detection p-6">
    <Card class="filter-card mb-4">
      <CardHeader>
        <CardTitle>筛选条件</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap gap-4">
          <div class="flex items-center gap-2">
            <Label>店铺名称</Label>
            <Input 
              v-model="filterForm.shopName" 
              placeholder="搜索店铺名称" 
              class="w-[200px]" 
            />
          </div>
          <div class="flex items-center gap-2">
            <Label>资质类型</Label>
            <Select v-model="filterForm.qualificationType">
              <SelectTrigger class="w-[150px]">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="business_license">营业执照</SelectItem>
                <SelectItem value="food_license">食品经营许可证</SelectItem>
                <SelectItem value="animal_epidemic">动物防疫合格证</SelectItem>
                <SelectItem value="pet_clinic">宠物诊疗许可证</SelectItem>
                <SelectItem value="other">其他资质</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex items-center gap-2">
            <Label>嫌疑类型</Label>
            <Select v-model="filterForm.suspectType">
              <SelectTrigger class="w-[150px]">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ocr_failed">OCR 识别失败</SelectItem>
                <SelectItem value="info_mismatch">信息不一致</SelectItem>
                <SelectItem value="no_record">工商系统无记录</SelectItem>
                <SelectItem value="photoshopped">图片疑似 PS</SelectItem>
                <SelectItem value="reported">已被举报</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex items-center gap-2">
            <Label>处理状态</Label>
            <Select v-model="filterForm.processStatus">
              <SelectTrigger class="w-[120px]">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">待处理</SelectItem>
                <SelectItem value="processing">处理中</SelectItem>
                <SelectItem value="processed">已处理</SelectItem>
                <SelectItem value="excluded">已排除</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex items-center gap-2 ml-auto">
            <Button @click="handleSearch">查询</Button>
            <Button variant="outline" @click="handleReset">重置</Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card class="overview-card mb-4">
      <CardContent class="pt-6">
        <div class="grid grid-cols-4 gap-4">
          <div class="p-4 rounded-lg bg-red-50 border border-red-200">
            <div class="text-sm text-red-600 font-medium mb-2">待处理嫌疑</div>
            <div class="text-3xl font-bold text-red-700">{{ overview.pending }}</div>
            <div class="text-xs text-red-500 mt-1">个资质</div>
          </div>
          <div class="p-4 rounded-lg bg-amber-50 border border-amber-200">
            <div class="text-sm text-amber-600 font-medium mb-2">处理中</div>
            <div class="text-3xl font-bold text-amber-700">{{ overview.processing }}</div>
            <div class="text-xs text-amber-500 mt-1">个资质</div>
          </div>
          <div class="p-4 rounded-lg bg-red-50 border border-red-200">
            <div class="text-sm text-red-600 font-medium mb-2">确认虚假</div>
            <div class="text-3xl font-bold text-red-700">{{ overview.confirmed }}</div>
            <div class="text-xs text-red-500 mt-1">个资质</div>
          </div>
          <div class="p-4 rounded-lg bg-green-50 border border-green-200">
            <div class="text-sm text-green-600 font-medium mb-2">已排除嫌疑</div>
            <div class="text-3xl font-bold text-green-700">{{ overview.excluded }}</div>
            <div class="text-xs text-green-500 mt-1">个资质</div>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card class="table-card">
      <CardHeader>
        <div class="flex justify-between items-center">
          <div class="flex items-center gap-2">
            <Badge variant="destructive">高风险：{{ overview.highRisk }}</Badge>
            <Badge variant="warning">中风险：{{ overview.mediumRisk }}</Badge>
            <Badge variant="outline">低风险：{{ overview.lowRisk }}</Badge>
          </div>
          <div class="flex items-center gap-2">
            <Button variant="destructive" @click="handleBatchPunish">
              <AlertTriangle class="w-4 h-4 mr-2" />
              批量处罚
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div v-loading="loading" class="table-wrapper">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>店铺信息</TableHead>
                <TableHead>资质信息</TableHead>
                <TableHead>嫌疑原因</TableHead>
                <TableHead>证据材料</TableHead>
                <TableHead>处理状态</TableHead>
                <TableHead>举报次数</TableHead>
                <TableHead class="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="row in tableData" :key="row.id">
                <TableCell>
                  <div class="flex items-center gap-3">
                    <Avatar>
                      <AvatarImage :src="row.shopLogo" />
                      <AvatarFallback>{{ row.shopName.charAt(0) }}</AvatarFallback>
                    </Avatar>
                    <div>
                      <div class="font-medium">{{ row.shopName }}</div>
                      <Badge :variant="getRiskBadgeVariant(row.riskLevel)" size="sm">
                        {{ getRiskLabel(row.riskLevel) }}
                      </Badge>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div>
                    <div class="font-medium">{{ getQualificationTypeLabel(row.qualificationType) }}</div>
                    <div class="text-xs text-gray-500">信用代码：{{ row.creditCode || '-' }}</div>
                  </div>
                </TableCell>
                <TableCell>
                  <div class="flex flex-wrap gap-1">
                    <Badge
                      v-for="(reason, index) in row.suspectReasons"
                      :key="index"
                      :variant="getReasonBadgeVariant(reason.type)"
                      size="sm"
                      class="mr-1 mb-1"
                    >
                      {{ getReasonLabel(reason.type) }}
                    </Badge>
                  </div>
                  <div v-if="row.suspectDetail" class="text-xs text-gray-500 mt-1">{{ row.suspectDetail }}</div>
                </TableCell>
                <TableCell>
                  <div class="flex items-center gap-1 flex-wrap">
                    <div
                      v-for="(img, index) in row.evidenceImages?.slice(0, 2)"
                      :key="index"
                      class="w-[60px] h-[60px] rounded cursor-pointer overflow-hidden border"
                      @click="previewImage(img, row.evidenceImages)"
                    >
                      <img :src="img" class="w-full h-full object-cover" />
                    </div>
                    <Badge v-if="row.evidenceImages && row.evidenceImages.length > 2" variant="outline" size="sm">
                      +{{ row.evidenceImages.length - 2 }}
                    </Badge>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge :variant="getStatusBadgeVariant(row.processStatus)">
                    {{ getStatusLabel(row.processStatus) }}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div v-if="row.reportCount > 0" class="flex items-center gap-1">
                    <Badge variant="destructive">{{ row.reportCount }}</Badge>
                  </div>
                  <span v-else class="text-gray-400">{{ row.reportCount }}</span>
                </TableCell>
                <TableCell class="text-right">
                  <Button variant="link" size="sm" @click="handleViewDetail(row)">详情</Button>
                  <Button 
                    v-if="row.processStatus === 'pending'" 
                    variant="link" 
                    size="sm"
                    @click="handleExclude(row)"
                  >
                    排除
                  </Button>
                  <Button 
                    v-if="row.processStatus === 'pending'" 
                    variant="link" 
                    size="sm"
                    @click="handleWarn(row)"
                  >
                    警告
                  </Button>
                  <Button 
                    v-if="row.processStatus === 'pending'" 
                    variant="link" 
                    size="sm"
                    @click="handlePunish(row)"
                  >
                    处罚
                  </Button>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>

        <div class="flex justify-end items-center gap-4 mt-4">
          <div class="text-sm text-gray-600">
            共 {{ pagination.total }} 条
          </div>
          <div class="flex items-center gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              :disabled="pagination.page === 1"
              @click="pagination.page--; fetchData()"
            >
              上一页
            </Button>
            <span class="text-sm">{{ pagination.page }}</span>
            <Button 
              variant="outline" 
              size="sm"
              :disabled="pagination.page * pagination.size >= pagination.total"
              @click="pagination.page++; fetchData()"
            >
              下一页
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- 详情弹窗 -->
    <Dialog v-model:open="detailVisible">
      <DialogContent class="max-w-[1100px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{{ detailTitle }}</DialogTitle>
          <DialogDescription>查看虚假资质详细信息</DialogDescription>
        </DialogHeader>
        <div v-loading="detailLoading" class="detail-content">
          <div class="grid grid-cols-3 gap-6">
            <div class="col-span-2">
              <div class="grid grid-cols-2 gap-4 mb-6">
                <div class="space-y-1">
                  <Label class="text-gray-500">店铺名称</Label>
                  <div class="font-medium">{{ currentDetail.shopName }}</div>
                </div>
                <div class="space-y-1">
                  <Label class="text-gray-500">风险等级</Label>
                  <div>
                    <Badge :variant="getRiskBadgeVariant(currentDetail.riskLevel)">
                      {{ getRiskLabel(currentDetail.riskLevel) }}
                    </Badge>
                  </div>
                </div>
                <div class="space-y-1">
                  <Label class="text-gray-500">资质类型</Label>
                  <div class="font-medium">{{ getQualificationTypeLabel(currentDetail.qualificationType) }}</div>
                </div>
                <div class="space-y-1">
                  <Label class="text-gray-500">处理状态</Label>
                  <div>
                    <Badge :variant="getStatusBadgeVariant(currentDetail.processStatus)">
                      {{ getStatusLabel(currentDetail.processStatus) }}
                    </Badge>
                  </div>
                </div>
                <div class="space-y-1">
                  <Label class="text-gray-500">信用代码</Label>
                  <div class="font-medium">{{ currentDetail.creditCode || '-' }}</div>
                </div>
                <div class="space-y-1">
                  <Label class="text-gray-500">举报次数</Label>
                  <div>
                    <Badge variant="destructive">{{ currentDetail.reportCount }} 次</Badge>
                  </div>
                </div>
              </div>

              <div class="border-t pt-4 mb-4">
                <h4 class="font-semibold mb-3">嫌疑原因</h4>
                <div class="space-y-2">
                  <div
                    v-for="(reason, index) in currentDetail.suspectReasons"
                    :key="index"
                    :class="['p-3 rounded-lg border', getReasonAlertClass(reason.type)]"
                  >
                    <div class="flex items-center gap-2 mb-1">
                      <AlertCircle class="w-4 h-4" />
                      <span class="font-medium">{{ getReasonLabel(reason.type) }}</span>
                    </div>
                    <div class="text-sm text-gray-600">{{ reason.detail }}</div>
                  </div>
                  <div v-if="currentDetail.suspectDetail" class="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700">
                    {{ currentDetail.suspectDetail }}
                  </div>
                </div>
              </div>

              <div class="border-t pt-4 mb-4">
                <h4 class="font-semibold mb-3">证据材料</h4>
                <div class="grid grid-cols-3 gap-3">
                  <div
                    v-for="(img, index) in currentDetail.evidenceImages"
                    :key="index"
                    class="w-full h-[200px] rounded-lg overflow-hidden cursor-pointer border"
                    @click="previewImage(img, currentDetail.evidenceImages)"
                  >
                    <img :src="img" class="w-full h-full object-contain bg-gray-100" />
                  </div>
                </div>
              </div>

              <div class="border-t pt-4">
                <h4 class="font-semibold mb-3">处理流程记录</h4>
                <div v-if="currentDetail.processRecords && currentDetail.processRecords.length > 0" class="space-y-3">
                  <div
                    v-for="(record, index) in currentDetail.processRecords"
                    :key="index"
                    class="p-3 bg-gray-50 rounded-lg"
                  >
                    <div class="flex justify-between items-center mb-2">
                      <div class="font-medium">{{ record.actionName }}</div>
                      <Badge size="sm">{{ record.operator }}</Badge>
                    </div>
                    <div class="text-sm text-gray-600 mb-1">{{ record.remark }}</div>
                    <div class="text-xs text-gray-400">{{ formatTime(record.time) }}</div>
                  </div>
                </div>
                <div v-else class="text-sm text-gray-400 py-4 text-center">暂无处理记录</div>
              </div>
            </div>

            <div class="col-span-1">
              <Card>
                <CardHeader>
                  <CardTitle>处罚管理</CardTitle>
                </CardHeader>
                <CardContent>
                  <div class="space-y-4">
                    <div>
                      <Label class="mb-2 block">处罚类型</Label>
                      <Select v-model="punishForm.type">
                        <SelectTrigger>
                          <SelectValue placeholder="请选择" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="warning">警告</SelectItem>
                          <SelectItem value="rectification">限期整改</SelectItem>
                          <SelectItem value="fine">罚款</SelectItem>
                          <SelectItem value="remove_products">下架商品</SelectItem>
                          <SelectItem value="closure">关店整顿</SelectItem>
                          <SelectItem value="permanent_ban">永久封店</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div v-if="punishForm.type === 'fine'">
                      <Label class="mb-2 block">罚款金额</Label>
                      <Input 
                        type="number" 
                        v-model="punishForm.fineAmount" 
                        :min="0" 
                        step="100"
                      />
                    </div>
                    <div v-if="['rectification', 'closure'].includes(punishForm.type)">
                      <Label class="mb-2 block">期限 (天)</Label>
                      <Input 
                        type="number" 
                        v-model="punishForm.deadline" 
                        :min="1" 
                        :max="365"
                      />
                    </div>
                    <div>
                      <Label class="mb-2 block">处罚说明</Label>
                      <textarea
                        v-model="punishForm.reason"
                        class="w-full min-h-[100px] p-2 border rounded-md resize-none"
                        placeholder="详细说明处罚原因和依据"
                      />
                    </div>
                    <div>
                      <Label class="mb-2 block">上传证据</Label>
                      <div class="border-2 border-dashed rounded-lg p-4 text-center text-gray-400">
                        <Plus class="w-8 h-8 mx-auto mb-2" />
                        <div class="text-sm">点击或拖拽上传证据图片</div>
                        <div class="text-xs">最多上传 5 张图片</div>
                      </div>
                    </div>
                    <Button 
                      variant="destructive" 
                      class="w-full" 
                      :loading="punishing"
                      @click="handleSubmitPunish"
                    >
                      提交处罚决定
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="detailVisible = false">关闭</Button>
          <Button variant="success" @click="handleExclude(currentDetail)">排除嫌疑</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <!-- 图片预览弹窗 -->
    <Dialog v-model:open="previewVisible">
      <DialogContent class="max-w-[800px]">
        <img :src="currentPreviewImage" class="w-full h-auto" />
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { toast } from 'sonner'
import { qualificationControlApi } from '@/api/risk/qualification-control'
import { AlertTriangle, AlertCircle, Plus } from 'lucide-vue-next'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import Card from '@/components/ui/card/Card.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import Label from '@/components/ui/label/Label.vue'
import Avatar from '@/components/ui/avatar/Avatar.vue'
import AvatarImage from '@/components/ui/avatar/AvatarImage.vue'
import AvatarFallback from '@/components/ui/avatar/AvatarFallback.vue'

interface SuspectItem {
  id: number
  shopId: number
  shopName: string
  shopLogo: string
  qualificationType: string
  creditCode?: string
  riskLevel: string
  suspectReasons: {
    type: string
    detail: string
  }[]
  suspectDetail?: string
  evidenceImages?: string[]
  processStatus: string
  reportCount: number
  processRecords?: {
    action: string
    actionName: string
    time: string
    operator: string
    remark: string
  }[]
}

interface Overview {
  pending: number
  processing: number
  confirmed: number
  excluded: number
  highRisk: number
  mediumRisk: number
  lowRisk: number
}

const loading = ref(false)
const detailVisible = ref(false)
const detailLoading = ref(false)
const detailTitle = ref('虚假资质详情')
const punishing = ref(false)
const previewVisible = ref(false)
const currentPreviewImage = ref('')

const filterForm = reactive({
  shopName: '',
  qualificationType: '',
  suspectType: '',
  processStatus: ''
})

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const overview = ref<Overview>({
  pending: 0,
  processing: 0,
  confirmed: 0,
  excluded: 0,
  highRisk: 0,
  mediumRisk: 0,
  lowRisk: 0
})

const tableData = ref<SuspectItem[]>([])

const currentDetail = ref<SuspectItem>({
  id: 0,
  shopId: 0,
  shopName: '',
  shopLogo: '',
  qualificationType: '',
  riskLevel: 'medium',
  suspectReasons: [],
  processStatus: 'pending',
  reportCount: 0
})

const punishForm = reactive({
  type: 'warning' as string,
  fineAmount: 0,
  deadline: 7,
  reason: '',
  evidence: [] as string[]
})

const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      size: pagination.size,
      ...filterForm
    }
    const res = await qualificationControlApi.getFakeQualifications(params)
    tableData.value = res.data || []
    pagination.total = res.total || 0
    
    const stats = await qualificationControlApi.getFakeDetectionStatistics()
    overview.value = stats
  } catch {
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
  filterForm.qualificationType = ''
  filterForm.suspectType = ''
  filterForm.processStatus = ''
  pagination.page = 1
  fetchData()
}

const handleViewDetail = async (row: SuspectItem) => {
  detailLoading.value = true
  detailVisible.value = true
  detailTitle.value = '虚假资质详情'
  
  try {
    const detail = await qualificationControlApi.getFakeQualificationDetail(row.id)
    currentDetail.value = detail
    punishForm.type = 'warning'
    punishForm.fineAmount = 0
    punishForm.deadline = 7
    punishForm.reason = ''
    punishForm.evidence = []
  } catch {
    toast.error('获取详情失败')
  } finally {
    detailLoading.value = false
  }
}

const handleExclude = async (row: SuspectItem) => {
  try {
    const reason = prompt('请填写排除嫌疑的原因')
    if (!reason) {
      toast.warning('请填写原因')
      return
    }
    await qualificationControlApi.excludeSuspect(row.id, { reason })
    toast.success('已排除嫌疑')
    fetchData()
  } catch (error: any) {
    toast.error(error.message || '操作失败')
  }
}

const handleWarn = async (row: SuspectItem) => {
  try {
    const reason = prompt('请填写警告原因')
    if (!reason) {
      toast.warning('请填写原因')
      return
    }
    await qualificationControlApi.warnShop(row.id, { reason })
    toast.success('已发出警告')
    fetchData()
  } catch (error: any) {
    toast.error(error.message || '操作失败')
  }
}

const handlePunish = async (row: SuspectItem) => {
  await handleViewDetail(row)
}

const handleBatchPunish = () => {
  toast.warning('批量处罚功能开发中')
}

const handleSubmitPunish = async () => {
  if (!punishForm.reason) {
    toast.warning('请填写处罚说明')
    return
  }
  
  punishing.value = true
  try {
    await qualificationControlApi.punishShop(currentDetail.value.id, {
      type: punishForm.type,
      fineAmount: punishForm.type === 'fine' ? punishForm.fineAmount : undefined,
      deadline: ['rectification', 'closure'].includes(punishForm.type) ? punishForm.deadline : undefined,
      reason: punishForm.reason,
      evidence: punishForm.evidence
    })
    toast.success('处罚决定已提交')
    detailVisible.value = false
    fetchData()
  } catch (error: any) {
    toast.error(error.message || '操作失败')
  } finally {
    punishing.value = false
  }
}

const previewImage = (img: string, images?: string[]) => {
  currentPreviewImage.value = img
  previewVisible.value = true
}

const getQualificationTypeLabel = (type: string) => {
  const map: Record<string, string> = {
    business_license: '营业执照',
    food_license: '食品经营许可证',
    animal_epidemic: '动物防疫合格证',
    pet_clinic: '宠物诊疗许可证',
    other: '其他资质'
  }
  return map[type] || type
}

const getRiskLabel = (level: string) => {
  const map: Record<string, string> = {
    high: '高风险',
    medium: '中风险',
    low: '低风险'
  }
  return map[level] || level
}

const getRiskBadgeVariant = (level: string) => {
  const map: Record<string, any> = {
    high: 'destructive',
    medium: 'warning',
    low: 'outline'
  }
  return map[level] || 'outline'
}

const getStatusLabel = (status: string) => {
  const map: Record<string, string> = {
    pending: '待处理',
    processing: '处理中',
    processed: '已处理',
    excluded: '已排除'
  }
  return map[status] || status
}

const getStatusBadgeVariant = (status: string) => {
  const map: Record<string, any> = {
    pending: 'warning',
    processing: 'default',
    processed: 'success',
    excluded: 'outline'
  }
  return map[status] || 'outline'
}

const getReasonLabel = (type: string) => {
  const map: Record<string, string> = {
    ocr_failed: 'OCR 识别失败',
    info_mismatch: '信息不一致',
    no_record: '工商系统无记录',
    photoshopped: '图片疑似 PS',
    reported: '已被举报'
  }
  return map[type] || type
}

const getReasonBadgeVariant = (type: string) => {
  const map: Record<string, any> = {
    ocr_failed: 'outline',
    info_mismatch: 'warning',
    no_record: 'destructive',
    photoshopped: 'destructive',
    reported: 'warning'
  }
  return map[type] || 'outline'
}

const getReasonAlertClass = (type: string) => {
  const map: Record<string, string> = {
    ocr_failed: 'border-blue-200 bg-blue-50',
    info_mismatch: 'border-amber-200 bg-amber-50',
    no_record: 'border-red-200 bg-red-50',
    photoshopped: 'border-red-200 bg-red-50',
    reported: 'border-amber-200 bg-amber-50'
  }
  return map[type] || 'border-gray-200 bg-gray-50'
}

const formatTime = (time: string) => {
  return new Date(time).toLocaleString('zh-CN')
}

onMounted(() => {
  fetchData()
})
</script>

<style lang="scss" scoped>
.fake-detection {
  .filter-card {
    :deep(.card-header) {
      padding-bottom: 16px;
    }
  }

  .table-wrapper {
    overflow-x: auto;
  }

  .detail-content {
    max-height: 70vh;
  }
}
</style>
