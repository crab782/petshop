<template>
  <div class="shop-qualification-audit p-6">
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
            <Label>状态</Label>
            <Select v-model="filterForm.status">
              <SelectTrigger class="w-[150px]">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">待审核</SelectItem>
                <SelectItem value="approved">已通过</SelectItem>
                <SelectItem value="rejected">已拒绝</SelectItem>
                <SelectItem value="expired">已过期</SelectItem>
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

    <Card class="table-card">
      <CardHeader>
        <div class="grid grid-cols-4 gap-4">
          <div class="text-center p-4 border rounded-lg">
            <div class="text-sm text-gray-500 mb-1">待审核</div>
            <div class="text-2xl font-bold text-primary">{{ statistics.pending }}</div>
            <div class="text-xs text-gray-400">个</div>
          </div>
          <div class="text-center p-4 border rounded-lg">
            <div class="text-sm text-gray-500 mb-1">已通过</div>
            <div class="text-2xl font-bold text-green-600">{{ statistics.approved }}</div>
            <div class="text-xs text-gray-400">个</div>
          </div>
          <div class="text-center p-4 border rounded-lg">
            <div class="text-sm text-gray-500 mb-1">已拒绝</div>
            <div class="text-2xl font-bold text-red-600">{{ statistics.rejected }}</div>
            <div class="text-xs text-gray-400">个</div>
          </div>
          <div class="text-center p-4 border rounded-lg">
            <div class="text-sm text-gray-500 mb-1">今日审核</div>
            <div class="text-2xl font-bold text-blue-600">{{ statistics.todayAudit }}</div>
            <div class="text-xs text-gray-400">个</div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div v-loading="loading" class="table-wrapper">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>店铺信息</TableHead>
                <TableHead>资质类型</TableHead>
                <TableHead>资质图片</TableHead>
                <TableHead>资质信息</TableHead>
                <TableHead>核验结果</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>上传时间</TableHead>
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
                      <div class="text-xs text-gray-500">{{ row.shopAddress }}</div>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div class="flex items-center gap-2">
                    <FileText class="w-[18px] h-[18px]" />
                    <span>{{ getQualificationTypeLabel(row.qualificationType) }}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <div class="flex items-center gap-1 flex-wrap">
                    <div
                      v-for="(img, index) in row.qualificationImages?.slice(0, 2)"
                      :key="index"
                      class="w-[60px] h-[60px] rounded cursor-pointer overflow-hidden border"
                      @click="previewImage(img, row.qualificationImages)"
                    >
                      <img :src="img" class="w-full h-full object-cover" />
                    </div>
                    <Badge v-if="row.qualificationImages && row.qualificationImages.length > 2" variant="outline" size="sm">
                      +{{ row.qualificationImages.length - 2 }}
                    </Badge>
                  </div>
                </TableCell>
                <TableCell>
                  <div class="space-y-2">
                    <div class="flex items-center gap-2 text-sm">
                      <span class="text-gray-500">统一社会信用代码：</span>
                      <span>{{ row.creditCode || '-' }}</span>
                    </div>
                    <div class="flex items-center gap-2 text-sm">
                      <span class="text-gray-500">有效期：</span>
                      <span :class="{ 'text-red-600 font-semibold': row.daysToExpiry && row.daysToExpiry <= 30 }">
                        {{ row.validDate }}
                      </span>
                    </div>
                    <div v-if="row.daysToExpiry" class="flex items-center gap-2">
                      <span class="text-gray-500 text-sm">剩余天数：</span>
                      <Badge :variant="getExpiryBadgeVariant(row.daysToExpiry)" size="sm">
                        {{ row.daysToExpiry }}天
                      </Badge>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div v-if="row.verification?.verified">
                    <Badge variant="success" class="flex items-center gap-1">
                      <CircleCheck class="w-3 h-3" />
                      工商核验通过
                    </Badge>
                  </div>
                  <div v-else-if="row.verification?.failed">
                    <Badge variant="destructive" class="flex items-center gap-1">
                      <CircleX class="w-3 h-3" />
                      核验失败
                    </Badge>
                    <div class="text-xs text-gray-500 mt-1">{{ row.verification.failReason }}</div>
                  </div>
                  <div v-else>
                    <Badge variant="outline">未核验</Badge>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge :variant="getStatusBadgeVariant(row.status)">
                    {{ getStatusLabel(row.status) }}
                  </Badge>
                </TableCell>
                <TableCell>
                  {{ formatTime(row.uploadTime) }}
                </TableCell>
                <TableCell class="text-right">
                  <Button variant="link" size="sm" @click="handleViewDetail(row)">详情</Button>
                  <Button 
                    v-if="row.status === 'pending'" 
                    variant="link" 
                    size="sm"
                    @click="handleApprove(row)"
                  >
                    通过
                  </Button>
                  <Button 
                    v-if="row.status === 'pending'" 
                    variant="link" 
                    size="sm"
                    @click="handleReject(row)"
                  >
                    拒绝
                  </Button>
                  <Button variant="link" size="sm" @click="handleVerify(row)">核验</Button>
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
      <DialogContent class="max-w-[1000px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{{ detailTitle }}</DialogTitle>
          <DialogDescription>查看资质详细信息</DialogDescription>
        </DialogHeader>
        <div v-loading="detailLoading" class="detail-content">
          <div class="grid grid-cols-2 gap-6">
            <div>
              <div class="space-y-4">
                <div class="grid grid-cols-2 gap-4">
                  <div class="space-y-1">
                    <Label class="text-gray-500">店铺名称</Label>
                    <div class="font-medium">{{ currentDetail.shopName }}</div>
                  </div>
                  <div class="space-y-1">
                    <Label class="text-gray-500">资质类型</Label>
                    <div class="font-medium">{{ getQualificationTypeLabel(currentDetail.qualificationType) }}</div>
                  </div>
                  <div class="space-y-1">
                    <Label class="text-gray-500">统一社会信用代码</Label>
                    <div class="font-medium">{{ currentDetail.creditCode || '-' }}</div>
                  </div>
                  <div class="space-y-1">
                    <Label class="text-gray-500">法定代表人</Label>
                    <div class="font-medium">{{ currentDetail.legalPerson || '-' }}</div>
                  </div>
                  <div class="space-y-1">
                    <Label class="text-gray-500">注册资本</Label>
                    <div class="font-medium">{{ currentDetail.registeredCapital || '-' }}</div>
                  </div>
                  <div class="space-y-1">
                    <Label class="text-gray-500">成立日期</Label>
                    <div class="font-medium">{{ currentDetail.establishDate || '-' }}</div>
                  </div>
                  <div class="space-y-1">
                    <Label class="text-gray-500">营业期限</Label>
                    <div class="font-medium">{{ currentDetail.businessTerm || '-' }}</div>
                  </div>
                  <div class="space-y-1 col-span-2">
                    <Label class="text-gray-500">注册地址</Label>
                    <div class="font-medium">{{ currentDetail.registerAddress || '-' }}</div>
                  </div>
                  <div class="space-y-1 col-span-2">
                    <Label class="text-gray-500">经营范围</Label>
                    <div class="text-sm whitespace-pre-wrap">{{ currentDetail.businessScope || '-' }}</div>
                  </div>
                </div>
              </div>
            </div>
            <div>
              <h4 class="font-semibold mb-3">资质图片</h4>
              <div class="space-y-3">
                <div
                  v-for="(img, index) in currentDetail.qualificationImages"
                  :key="index"
                  class="w-full rounded-lg overflow-hidden cursor-pointer border"
                  @click="previewImage(img, currentDetail.qualificationImages)"
                >
                  <img :src="img" class="w-full h-auto" />
                </div>
              </div>
            </div>
          </div>

          <div class="border-t pt-4 mt-6">
            <h4 class="font-semibold mb-3">工商核验信息</h4>
            <div v-if="currentDetail.verification?.verified" class="p-4 bg-green-50 border border-green-200 rounded-lg">
              <div class="flex items-center gap-2 mb-2">
                <CircleCheck class="w-5 h-5 text-green-600" />
                <span class="font-semibold text-green-700">工商核验通过</span>
              </div>
              <div class="text-sm space-y-1 text-green-600">
                <p>核验时间：{{ formatTime(currentDetail.verification.verifiedTime) }}</p>
                <p>企业名称：{{ currentDetail.verification.companyName }}</p>
                <p>统一社会信用代码：{{ currentDetail.verification.creditCode }}</p>
                <p>登记状态：{{ currentDetail.verification.registrationStatus }}</p>
              </div>
            </div>

            <div v-else-if="currentDetail.verification?.failed" class="p-4 bg-red-50 border border-red-200 rounded-lg">
              <div class="flex items-center gap-2 mb-2">
                <CircleX class="w-5 h-5 text-red-600" />
                <span class="font-semibold text-red-700">工商核验失败</span>
              </div>
              <div class="text-sm space-y-1 text-red-600">
                <p>失败原因：{{ currentDetail.verification.failReason }}</p>
                <p>建议：请核实资质信息是否准确，或联系店铺经营者重新提交</p>
              </div>
            </div>

            <div v-else class="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div class="flex items-center gap-2 mb-2">
                <Info class="w-5 h-5 text-blue-600" />
                <span class="font-semibold text-blue-700">尚未进行工商核验</span>
              </div>
              <p class="text-sm text-blue-600">点击"工商核验"按钮，系统将自动对接工商系统核验资质真伪</p>
            </div>
          </div>

          <div class="border-t pt-4 mt-6">
            <h4 class="font-semibold mb-3">审核操作</h4>
            <div class="space-y-4">
              <div>
                <Label class="mb-2 block">审核结果</Label>
                <div class="flex gap-4">
                  <div class="flex items-center gap-2">
                    <Radio id="audit-approve" :checked="auditForm.result === 'approved'" @update:checked="auditForm.result = 'approved'" />
                    <Label for="audit-approve">通过</Label>
                  </div>
                  <div class="flex items-center gap-2">
                    <Radio id="audit-reject" :checked="auditForm.result === 'rejected'" @update:checked="auditForm.result = 'rejected'" />
                    <Label for="audit-reject">拒绝</Label>
                  </div>
                </div>
              </div>
              <div v-if="auditForm.result === 'rejected'">
                <Label class="mb-2 block">拒绝原因</Label>
                <Select v-model="auditForm.reason">
                  <SelectTrigger>
                    <SelectValue placeholder="请选择原因" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="unclear_image">资质图片不清晰</SelectItem>
                    <SelectItem value="expired">资质已过期</SelectItem>
                    <SelectItem value="info_mismatch">信息与工商不符</SelectItem>
                    <SelectItem value="fake">资质造假</SelectItem>
                    <SelectItem value="other">其他</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label class="mb-2 block">备注说明</Label>
                <textarea
                  v-model="auditForm.remark"
                  class="w-full min-h-[100px] p-2 border rounded-md resize-none"
                  placeholder="填写审核备注（选填）"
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

    <!-- 核验弹窗 -->
    <Dialog v-model:open="verifyVisible">
      <DialogContent class="max-w-[600px]">
        <DialogHeader>
          <DialogTitle>工商核验</DialogTitle>
          <DialogDescription>正在对接工商系统核验资质真伪</DialogDescription>
        </DialogHeader>
        <div v-loading="verifying" class="py-8">
          <div v-if="verifyResult" class="text-center">
            <div v-if="verifyResult.verified" class="mb-4">
              <CircleCheck class="w-16 h-16 text-green-600 mx-auto mb-4" />
              <h3 class="text-xl font-semibold text-green-700 mb-2">核验通过</h3>
            </div>
            <div v-else class="mb-4">
              <CircleX class="w-16 h-16 text-red-600 mx-auto mb-4" />
              <h3 class="text-xl font-semibold text-red-700 mb-2">核验失败</h3>
            </div>
            <div class="text-sm space-y-2 text-gray-600">
              <p>企业名称：{{ verifyResult.companyName }}</p>
              <p>统一社会信用代码：{{ verifyResult.creditCode }}</p>
              <p>登记状态：{{ verifyResult.registrationStatus }}</p>
              <p v-if="verifyResult.failReason" class="text-red-600">失败原因：{{ verifyResult.failReason }}</p>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="verifyVisible = false">关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <!-- 图片预览弹窗 -->
    <Dialog v-model:open="previewVisible">
      <DialogContent class="max-w-[800px]">
        <div class="space-y-2">
          <img :src="currentPreviewImage" class="w-full h-auto" />
          <div class="flex justify-center gap-2">
            <Button 
              variant="outline" 
              size="sm"
              v-for="(img, index) in currentPreviewImages"
              :key="index"
              :class="{ 'bg-primary text-primary-foreground': img === currentPreviewImage }"
              @click="currentPreviewImage = img"
            >
              <img :src="img" class="w-12 h-12 object-cover rounded" />
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { toast } from 'sonner'
import { qualificationControlApi } from '@/api/risk/qualification-control'
import { FileText, CircleCheck, CircleX, Info } from 'lucide-vue-next'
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

interface QualificationItem {
  id: number
  shopId: number
  shopName: string
  shopLogo: string
  shopAddress: string
  qualificationType: string
  qualificationImages: string[]
  creditCode?: string
  validDate: string
  daysToExpiry?: number
  status: string
  uploadTime: string
  verification?: {
    verified: boolean
    failed: boolean
    failReason?: string
    verifiedTime?: string
    companyName?: string
    creditCode?: string
    registrationStatus?: string
  }
}

interface Statistics {
  pending: number
  approved: number
  rejected: number
  todayAudit: number
}

const loading = ref(false)
const detailVisible = ref(false)
const detailLoading = ref(false)
const detailTitle = ref('资质详情')
const verifyVisible = ref(false)
const verifying = ref(false)
const verifyResult = ref<any>(null)
const previewVisible = ref(false)
const currentPreviewImage = ref('')
const currentPreviewImages = ref<string[]>([])

const filterForm = reactive({
  shopName: '',
  qualificationType: '',
  status: ''
})

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const statistics = ref<Statistics>({
  pending: 0,
  approved: 0,
  rejected: 0,
  todayAudit: 0
})

const tableData = ref<QualificationItem[]>([])

const currentDetail = ref<QualificationItem & {
  legalPerson?: string
  registeredCapital?: string
  establishDate?: string
  businessTerm?: string
  registerAddress?: string
  businessScope?: string
}>({
  id: 0,
  shopId: 0,
  shopName: '',
  shopLogo: '',
  shopAddress: '',
  qualificationType: '',
  qualificationImages: [],
  validDate: '',
  status: '',
  uploadTime: ''
})

const auditForm = reactive({
  result: 'approved' as 'approved' | 'rejected',
  reason: '',
  remark: ''
})

const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      size: pagination.size,
      ...filterForm
    }
    const res = await qualificationControlApi.getShopQualificationList(params)
    tableData.value = res.data || []
    pagination.total = res.total || 0
    
    const stats = await qualificationControlApi.getQualificationStatistics()
    statistics.value = stats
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
  filterForm.status = ''
  pagination.page = 1
  fetchData()
}

const handleViewDetail = async (row: QualificationItem) => {
  detailLoading.value = true
  detailVisible.value = true
  detailTitle.value = '资质详情'
  
  try {
    const detail = await qualificationControlApi.getQualificationDetail(row.id)
    currentDetail.value = detail
    auditForm.result = 'approved'
    auditForm.reason = ''
    auditForm.remark = ''
  } catch {
    toast.error('获取详情失败')
  } finally {
    detailLoading.value = false
  }
}

const handleVerify = async (row: QualificationItem) => {
  verifyVisible.value = true
  verifying.value = true
  verifyResult.value = null
  
  try {
    const result = await qualificationControlApi.verifyQualification(row.id)
    verifyResult.value = result
  } catch {
    toast.error('核验失败')
  } finally {
    verifying.value = false
  }
}

const handleApprove = async (row: QualificationItem) => {
  try {
    if (!confirm('确认通过该资质审核？')) {
      return
    }
    await qualificationControlApi.auditQualification(row.id, { result: 'approved' })
    toast.success('审核通过')
    fetchData()
  } catch (error: any) {
    toast.error(error.message || '操作失败')
  }
}

const handleReject = async (row: QualificationItem) => {
  try {
    const reason = prompt('请填写拒绝原因')
    if (!reason) {
      toast.warning('请填写原因')
      return
    }
    await qualificationControlApi.auditQualification(row.id, { 
      result: 'rejected', 
      reason 
    })
    toast.success('已拒绝')
    fetchData()
  } catch (error: any) {
    toast.error(error.message || '操作失败')
  }
}

const submitAudit = async () => {
  try {
    await qualificationControlApi.auditQualification(currentDetail.value.id, {
      result: auditForm.result,
      reason: auditForm.result === 'rejected' ? auditForm.reason : '',
      remark: auditForm.remark
    })
    toast.success('审核成功')
    detailVisible.value = false
    fetchData()
  } catch (error: any) {
    toast.error(error.message || '操作失败')
  }
}

const previewImage = (img: string, images?: string[]) => {
  currentPreviewImage.value = img
  currentPreviewImages.value = images || []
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

const getStatusLabel = (status: string) => {
  const map: Record<string, string> = {
    pending: '待审核',
    approved: '已通过',
    rejected: '已拒绝',
    expired: '已过期'
  }
  return map[status] || status
}

const getStatusBadgeVariant = (status: string) => {
  const map: Record<string, any> = {
    pending: 'warning',
    approved: 'success',
    rejected: 'destructive',
    expired: 'outline'
  }
  return map[status] || 'outline'
}

const getExpiryBadgeVariant = (days: number) => {
  if (days <= 0) return 'destructive'
  if (days <= 7) return 'destructive'
  if (days <= 15) return 'warning'
  if (days <= 30) return 'default'
  return 'success'
}

const formatTime = (time: string) => {
  return new Date(time).toLocaleString('zh-CN')
}

onMounted(() => {
  fetchData()
})
</script>

<style lang="scss" scoped>
.shop-qualification-audit {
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
