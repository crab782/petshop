<template>
  <div class="expiry-reminder p-6">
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
            <Label>到期状态</Label>
            <Select v-model="filterForm.expiryStatus">
              <SelectTrigger class="w-[150px]">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="expired">已过期</SelectItem>
                <SelectItem value="within_7_days">7 天内到期</SelectItem>
                <SelectItem value="within_15_days">15 天内到期</SelectItem>
                <SelectItem value="within_30_days">30 天内到期</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex items-center gap-2">
            <Label>提醒状态</Label>
            <Select v-model="filterForm.reminderStatus">
              <SelectTrigger class="w-[120px]">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="unreminded">未提醒</SelectItem>
                <SelectItem value="reminded">已提醒</SelectItem>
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
            <div class="text-sm text-red-600 font-medium mb-2">已过期</div>
            <div class="text-3xl font-bold text-red-700">{{ overview.expired }}</div>
            <div class="text-xs text-red-500 mt-1">个资质</div>
          </div>
          <div class="p-4 rounded-lg bg-red-50 border border-red-200">
            <div class="text-sm text-red-600 font-medium mb-2">7 天内到期</div>
            <div class="text-3xl font-bold text-red-700">{{ overview.within7Days }}</div>
            <div class="text-xs text-red-500 mt-1">个资质</div>
          </div>
          <div class="p-4 rounded-lg bg-amber-50 border border-amber-200">
            <div class="text-sm text-amber-600 font-medium mb-2">15 天内到期</div>
            <div class="text-3xl font-bold text-amber-700">{{ overview.within15Days }}</div>
            <div class="text-xs text-amber-500 mt-1">个资质</div>
          </div>
          <div class="p-4 rounded-lg bg-blue-50 border border-blue-200">
            <div class="text-sm text-blue-600 font-medium mb-2">30 天内到期</div>
            <div class="text-3xl font-bold text-blue-700">{{ overview.within30Days }}</div>
            <div class="text-xs text-blue-500 mt-1">个资质</div>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card class="table-card">
      <CardHeader>
        <div class="flex justify-between items-center">
          <div class="flex items-center gap-2">
            <Button 
              variant="warning" 
              :disabled="selectedRows.length === 0"
              @click="handleBatchRemind"
            >
              <Bell class="w-4 h-4 mr-2" />
              批量发送提醒
            </Button>
            <Button 
              variant="outline" 
              :disabled="selectedRows.length === 0"
              @click="handleBatchExtend"
            >
              <RefreshCw class="w-4 h-4 mr-2" />
              批量续期审核
            </Button>
            <span class="text-sm text-gray-500 ml-2">已选择 {{ selectedRows.length }} 项</span>
          </div>
          <div class="flex items-center gap-2">
            <Button variant="success" @click="handleSendAllReminders">
              <Bell class="w-4 h-4 mr-2" />
              全部提醒
            </Button>
            <Button variant="outline" @click="handleExportList">
              <Download class="w-4 h-4 mr-2" />
              导出列表
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div v-loading="loading" class="table-wrapper">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead class="w-[55px]"></TableHead>
                <TableHead>店铺信息</TableHead>
                <TableHead>资质信息</TableHead>
                <TableHead>到期时间</TableHead>
                <TableHead>提醒记录</TableHead>
                <TableHead>续期状态</TableHead>
                <TableHead class="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="row in tableData" :key="row.id">
                <TableCell>
                  <Checkbox 
                    :checked="selectedRows.some(s => s.id === row.id)"
                    @update:checked="(checked) => handleRowSelect(row, checked)"
                  />
                </TableCell>
                <TableCell>
                  <div class="flex items-center gap-3">
                    <Avatar>
                      <AvatarImage :src="row.shopLogo" />
                      <AvatarFallback>{{ row.shopName.charAt(0) }}</AvatarFallback>
                    </Avatar>
                    <div>
                      <div class="font-medium">{{ row.shopName }}</div>
                      <div class="text-xs text-gray-500">{{ row.contactPerson }} - {{ row.phone }}</div>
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
                  <div>
                    <div class="font-medium">{{ row.expiryDate }}</div>
                    <div :class="['text-xs flex items-center gap-1', getDaysClass(row.daysToExpiry)]">
                      <Clock class="w-3 h-3" />
                      {{ getDaysText(row.daysToExpiry) }}
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div v-if="row.reminderRecords && row.reminderRecords.length > 0">
                    <div class="flex flex-wrap gap-1 mb-1">
                      <Badge 
                        v-for="(record, index) in row.reminderRecords.slice(0, 2)" 
                        :key="index"
                        variant="outline"
                        class="mr-1"
                      >
                        {{ getReminderTypeLabel(record.type) }}
                      </Badge>
                      <Badge v-if="row.reminderRecords.length > 2" variant="outline">
                        +{{ row.reminderRecords.length - 2 }}
                      </Badge>
                    </div>
                    <div class="text-xs text-gray-500">
                      最近：{{ formatTime(row.reminderRecords[0].sendTime) }}
                    </div>
                  </div>
                  <div v-else class="text-xs text-gray-400">未发送提醒</div>
                </TableCell>
                <TableCell>
                  <Badge :variant="row.extendStatus === 'pending' ? 'warning' : 'success'">
                    {{ row.extendStatus === 'pending' ? '待续期' : '已续期' }}
                  </Badge>
                </TableCell>
                <TableCell class="text-right">
                  <Button variant="link" size="sm" @click="handleViewDetail(row)">详情</Button>
                  <Button variant="link" size="sm" @click="handleRemind(row)">
                    <Bell class="w-4 h-4 mr-1" />
                    提醒
                  </Button>
                  <Button variant="link" size="sm" @click="handleExtend(row)">续期</Button>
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
      <DialogContent class="max-w-[800px]">
        <DialogHeader>
          <DialogTitle>{{ detailTitle }}</DialogTitle>
          <DialogDescription>查看资质到期详细信息</DialogDescription>
        </DialogHeader>
        <div v-loading="detailLoading" class="detail-content">
          <div class="grid grid-cols-2 gap-4 mb-6">
            <div class="space-y-1">
              <Label class="text-gray-500">店铺名称</Label>
              <div class="font-medium">{{ currentDetail.shopName }}</div>
            </div>
            <div class="space-y-1">
              <Label class="text-gray-500">联系人</Label>
              <div class="font-medium">{{ currentDetail.contactPerson }} - {{ currentDetail.phone }}</div>
            </div>
            <div class="space-y-1">
              <Label class="text-gray-500">资质类型</Label>
              <div class="font-medium">{{ getQualificationTypeLabel(currentDetail.qualificationType) }}</div>
            </div>
            <div class="space-y-1">
              <Label class="text-gray-500">到期时间</Label>
              <div>
                <Badge :variant="getExpiryBadgeVariant(currentDetail.daysToExpiry)">
                  {{ currentDetail.expiryDate }} ({{ getDaysText(currentDetail.daysToExpiry) }})
                </Badge>
              </div>
            </div>
            <div class="space-y-1">
              <Label class="text-gray-500">续期状态</Label>
              <div>
                <Badge :variant="currentDetail.extendStatus === 'pending' ? 'warning' : 'success'">
                  {{ currentDetail.extendStatus === 'pending' ? '待续期' : '已续期' }}
                </Badge>
              </div>
            </div>
            <div class="space-y-1">
              <Label class="text-gray-500">提醒次数</Label>
              <div class="font-medium">{{ currentDetail.reminderCount || 0 }}次</div>
            </div>
          </div>

          <div class="border-t pt-4 mb-4">
            <h4 class="font-semibold mb-3">提醒记录</h4>
            <div v-if="currentDetail.reminderRecords && currentDetail.reminderRecords.length > 0" class="space-y-2">
              <div 
                v-for="(record, index) in currentDetail.reminderRecords"
                :key="index"
                class="p-3 bg-gray-50 rounded-lg"
              >
                <div class="flex justify-between items-center mb-2">
                  <Badge size="sm">{{ getReminderTypeLabel(record.type) }}</Badge>
                  <span class="text-xs text-gray-500">{{ formatTime(record.sendTime) }}</span>
                </div>
                <div class="text-sm text-gray-600">{{ record.content }}</div>
                <div class="text-xs mt-1">
                  <Badge :variant="record.status === 'sent' ? 'success' : 'destructive'">
                    {{ record.status === 'sent' ? '发送成功' : '发送失败' }}
                  </Badge>
                </div>
              </div>
            </div>
            <div v-else class="text-sm text-gray-400 py-4 text-center">暂无提醒记录</div>
          </div>

          <div class="border-t pt-4">
            <h4 class="font-semibold mb-3">发送提醒</h4>
            <div class="space-y-4">
              <div>
                <Label class="mb-2 block">提醒方式</Label>
                <div class="flex gap-4">
                  <div class="flex items-center gap-2">
                    <Checkbox id="detail-sms" :checked="reminderForm.types.includes('sms')" @update:checked="toggleReminderType('sms')" />
                    <Label for="detail-sms">短信</Label>
                  </div>
                  <div class="flex items-center gap-2">
                    <Checkbox id="detail-msg" :checked="reminderForm.types.includes('站内信')" @update:checked="toggleReminderType('站内信')" />
                    <Label for="detail-msg">站内信</Label>
                  </div>
                  <div class="flex items-center gap-2">
                    <Checkbox id="detail-email" :checked="reminderForm.types.includes('email')" @update:checked="toggleReminderType('email')" />
                    <Label for="detail-email">邮件</Label>
                  </div>
                </div>
              </div>
              <div>
                <Label class="mb-2 block">提醒内容</Label>
                <textarea
                  v-model="reminderForm.content"
                  class="w-full min-h-[100px] p-2 border rounded-md resize-none"
                  :placeholder="defaultReminderContent"
                />
              </div>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="detailVisible = false">取消</Button>
          <Button variant="warning" @click="sendReminder">
            <Bell class="w-4 h-4 mr-2" />
            发送提醒
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <!-- 批量提醒弹窗 -->
    <Dialog v-model:open="batchRemindVisible">
      <DialogContent class="max-w-[600px]">
        <DialogHeader>
          <DialogTitle>批量发送提醒</DialogTitle>
          <DialogDescription>为选中的资质发送到期提醒</DialogDescription>
        </DialogHeader>
        <div class="space-y-4">
          <div>
            <Label class="mb-2 block">提醒方式</Label>
            <div class="flex gap-4">
              <div class="flex items-center gap-2">
                <Checkbox id="batch-sms" :checked="batchReminderForm.types.includes('sms')" @update:checked="toggleBatchReminderType('sms')" />
                <Label for="batch-sms">短信</Label>
              </div>
              <div class="flex items-center gap-2">
                <Checkbox id="batch-msg" :checked="batchReminderForm.types.includes('站内信')" @update:checked="toggleBatchReminderType('站内信')" />
                <Label for="batch-msg">站内信</Label>
              </div>
              <div class="flex items-center gap-2">
                <Checkbox id="batch-email" :checked="batchReminderForm.types.includes('email')" @update:checked="toggleBatchReminderType('email')" />
                <Label for="batch-email">邮件</Label>
              </div>
            </div>
          </div>
          <div>
            <Label class="mb-2 block">提醒内容</Label>
            <textarea
              v-model="batchReminderForm.content"
              class="w-full min-h-[100px] p-2 border rounded-md resize-none"
              placeholder="请输入提醒内容"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="batchRemindVisible = false">取消</Button>
          <Button variant="warning" @click="submitBatchRemind">发送提醒</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { toast } from 'sonner'
import { qualificationControlApi } from '@/api/risk/qualification-control'
import { Bell, RefreshCw, Download, Clock } from 'lucide-vue-next'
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
import Checkbox from '@/components/ui/checkbox/Checkbox.vue'
import Avatar from '@/components/ui/avatar/Avatar.vue'
import AvatarImage from '@/components/ui/avatar/AvatarImage.vue'
import AvatarFallback from '@/components/ui/avatar/AvatarFallback.vue'

interface QualificationItem {
  id: number
  shopId: number
  shopName: string
  shopLogo: string
  contactPerson: string
  phone: string
  qualificationType: string
  creditCode?: string
  expiryDate: string
  daysToExpiry: number
  extendStatus: string
  reminderCount: number
  reminderRecords?: {
    type: string
    sendTime: string
    status: string
    content: string
  }[]
}

interface Overview {
  expired: number
  within7Days: number
  within15Days: number
  within30Days: number
}

const loading = ref(false)
const detailVisible = ref(false)
const detailLoading = ref(false)
const detailTitle = ref('资质到期详情')
const batchRemindVisible = ref(false)
const selectedRows = ref<QualificationItem[]>([])

const filterForm = reactive({
  shopName: '',
  qualificationType: '',
  expiryStatus: '',
  reminderStatus: ''
})

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const overview = ref<Overview>({
  expired: 0,
  within7Days: 0,
  within15Days: 0,
  within30Days: 0
})

const tableData = ref<QualificationItem[]>([])

const currentDetail = ref<QualificationItem>({
  id: 0,
  shopId: 0,
  shopName: '',
  shopLogo: '',
  contactPerson: '',
  phone: '',
  qualificationType: '',
  expiryDate: '',
  daysToExpiry: 0,
  extendStatus: 'pending',
  reminderCount: 0
})

const reminderForm = reactive({
  types: ['站内信'] as string[],
  content: ''
})

const batchReminderForm = reactive({
  types: ['站内信'] as string[],
  content: ''
})

const defaultReminderContent = computed(() => {
  return `尊敬的${currentDetail.value.shopName}：
  
您店铺的${getQualificationTypeLabel(currentDetail.value.qualificationType)}将于${currentDetail.value.expiryDate}到期（剩余${currentDetail.value.daysToExpiry}天），请及时办理续期手续，以免影响正常经营。

如有疑问，请联系平台客服。`
})

const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      size: pagination.size,
      ...filterForm
    }
    const res = await qualificationControlApi.getExpiringQualifications(params)
    tableData.value = res.data || []
    pagination.total = res.total || 0
    
    const stats = await qualificationControlApi.getExpiryStatistics()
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
  filterForm.expiryStatus = ''
  filterForm.reminderStatus = ''
  pagination.page = 1
  fetchData()
}

const handleRowSelect = (row: QualificationItem, checked: boolean) => {
  if (checked) {
    selectedRows.value.push(row)
  } else {
    selectedRows.value = selectedRows.value.filter(item => item.id !== row.id)
  }
}

const handleViewDetail = async (row: QualificationItem) => {
  detailLoading.value = true
  detailVisible.value = true
  detailTitle.value = '资质到期详情'
  
  try {
    const detail = await qualificationControlApi.getQualificationDetail(row.id)
    currentDetail.value = detail
    reminderForm.types = ['站内信']
    reminderForm.content = ''
  } catch {
    toast.error('获取详情失败')
  } finally {
    detailLoading.value = false
  }
}

const handleRemind = async (row: QualificationItem) => {
  try {
    if (!confirm(`确认向"${row.shopName}"发送到期提醒？`)) {
      return
    }
    await qualificationControlApi.sendReminder(row.id, {
      types: ['sms', '站内信'],
      content: ''
    })
    toast.success('提醒发送成功')
    fetchData()
  } catch (error: any) {
    toast.error(error.message || '操作失败')
  }
}

const handleExtend = async (row: QualificationItem) => {
  try {
    if (!confirm(`确认发起"${row.shopName}"的资质续期审核？`)) {
      return
    }
    await qualificationControlApi.initiateExtend(row.id)
    toast.success('续期审核已发起')
    fetchData()
  } catch (error: any) {
    toast.error(error.message || '操作失败')
  }
}

const handleBatchRemind = () => {
  if (selectedRows.value.length === 0) {
    toast.warning('请选择要提醒的项目')
    return
  }
  batchRemindVisible.value = true
  batchReminderForm.types = ['站内信']
  batchReminderForm.content = ''
}

const handleBatchExtend = async () => {
  try {
    if (!confirm(`确认批量发起 ${selectedRows.value.length} 个资质的续期审核？`)) {
      return
    }
    const ids = selectedRows.value.map(item => item.id)
    await qualificationControlApi.batchInitiateExtend(ids)
    toast.success('批量续期审核已发起')
    selectedRows.value = []
    fetchData()
  } catch (error: any) {
    toast.error(error.message || '操作失败')
  }
}

const handleSendAllReminders = async () => {
  try {
    if (!confirm('确认向所有即将到期的店铺发送提醒？')) {
      return
    }
    await qualificationControlApi.sendAllReminders({
      types: ['sms', '站内信'],
      content: ''
    })
    toast.success('已全部发送提醒')
    fetchData()
  } catch (error: any) {
    toast.error(error.message || '操作失败')
  }
}

const handleExportList = () => {
  toast.info('导出功能开发中')
}

const sendReminder = async () => {
  try {
    await qualificationControlApi.sendReminder(currentDetail.value.id, {
      types: reminderForm.types,
      content: reminderForm.content || undefined
    })
    toast.success('提醒发送成功')
    detailVisible.value = false
    fetchData()
  } catch (error: any) {
    toast.error(error.message || '操作失败')
  }
}

const submitBatchRemind = async () => {
  try {
    const ids = selectedRows.value.map(item => item.id)
    await qualificationControlApi.batchSendReminder(ids, {
      types: batchReminderForm.types,
      content: batchReminderForm.content || undefined
    })
    toast.success('批量提醒发送成功')
    batchRemindVisible.value = false
    selectedRows.value = []
    fetchData()
  } catch (error: any) {
    toast.error(error.message || '操作失败')
  }
}

const toggleReminderType = (type: string) => {
  const index = reminderForm.types.indexOf(type)
  if (index > -1) {
    reminderForm.types.splice(index, 1)
  } else {
    reminderForm.types.push(type)
  }
}

const toggleBatchReminderType = (type: string) => {
  const index = batchReminderForm.types.indexOf(type)
  if (index > -1) {
    batchReminderForm.types.splice(index, 1)
  } else {
    batchReminderForm.types.push(type)
  }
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

const getDaysText = (days: number) => {
  if (days < 0) return '已过期'
  if (days === 0) return '今天到期'
  return `剩余${days}天`
}

const getDaysClass = (days: number) => {
  if (days < 0) return 'text-red-600 font-semibold'
  if (days <= 7) return 'text-red-500'
  if (days <= 15) return 'text-amber-500'
  return 'text-green-600'
}

const getExpiryBadgeVariant = (days: number) => {
  if (days < 0) return 'destructive'
  if (days <= 7) return 'destructive'
  if (days <= 15) return 'warning'
  if (days <= 30) return 'default'
  return 'success'
}

const getReminderTypeLabel = (type: string) => {
  const map: Record<string, string> = {
    sms: '短信',
    '站内信': '站内信',
    email: '邮件'
  }
  return map[type] || type
}

const formatTime = (time: string) => {
  return new Date(time).toLocaleString('zh-CN')
}

onMounted(() => {
  fetchData()
})
</script>

<style lang="scss" scoped>
.expiry-reminder {
  .filter-card {
    :deep(.card-header) {
      padding-bottom: 16px;
    }
  }

  .table-wrapper {
    overflow-x: auto;
  }

  .detail-content {
    max-height: 60vh;
    overflow-y: auto;
  }
}
</style>
