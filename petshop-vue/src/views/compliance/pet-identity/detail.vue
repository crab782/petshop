<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { toast } from 'sonner'
import {
  ArrowLeft,
  Edit,
  FileText,
  AlertTriangle,
  CircleUser,
  Plus,
  Trash2,
  QrCode,
  Info
} from 'lucide-vue-next'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card'
import Button from '@/components/ui/button/Button.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Input from '@/components/ui/input/Input.vue'
import Dialog from '@/components/ui/dialog/Dialog.vue'
import DialogContent from '@/components/ui/dialog/DialogContent.vue'
import DialogHeader from '@/components/ui/dialog/DialogHeader.vue'
import DialogTitle from '@/components/ui/dialog/DialogTitle.vue'
import DialogFooter from '@/components/ui/dialog/DialogFooter.vue'
import {
  getPetIdentityDetail,
  getChipInfo,
  generateArchive,
  registerLost,
  getVaccinationRecords,
  addVaccinationRecord
} from '@/api/compliance/pet-identity'

// 路由实例
const router = useRouter()
const route = useRoute()

// 加载状态
const loading = ref(false)

// 宠物详情数据
const petDetail = ref<any>({
  id: '',
  name: '',
  type: '',
  breed: '',
  age: 0,
  gender: '',
  color: '',
  weight: 0,
  healthStatus: '',
  neutered: false,
  description: '',
  avatar: '',
  chipCode: '',
  createdAt: ''
})

// 芯片信息
const chipInfo = ref<any>({
  chipCode: '',
  brand: '',
  implantTime: '',
  implantLocation: ''
})

// 免疫记录
const vaccinationRecords = ref<any[]>([])

// 免疫记录对话框
const vaccinationDialogVisible = ref(false)
const vaccinationForm = reactive({
  vaccineName: '',
  vaccinationTime: '',
  hospital: '',
  nextVaccinationTime: '',
  remark: ''
})

// 免疫记录验证错误
const vaccinationErrors = reactive<Record<string, string>>({})

// 丢失登记对话框
const lostDialogVisible = ref(false)
const lostForm = reactive({
  lostTime: '',
  lostLocation: '',
  contactPhone: '',
  description: ''
})

// 丢失登记验证错误
const lostErrors = reactive<Record<string, string>>({})

/**
 * 获取宠物类型标签颜色
 */
const getTypeVariant = (type: string): 'default' | 'warning' | 'secondary' => {
  const typeMap: Record<string, 'default' | 'warning' | 'secondary'> = {
    '猫': 'default',
    '狗': 'warning',
    '其他': 'secondary'
  }
  return typeMap[type] || 'default'
}

/**
 * 获取健康状态标签颜色
 */
const getHealthStatusVariant = (status: string): 'success' | 'destructive' | 'warning' => {
  const statusMap: Record<string, 'success' | 'destructive' | 'warning'> = {
    'healthy': 'success',
    'sick': 'destructive',
    'recovering': 'warning'
  }
  return statusMap[status] || 'default'
}

/**
 * 获取健康状态文本
 */
const getHealthStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    'healthy': '健康',
    'sick': '患病',
    'recovering': '康复中'
  }
  return statusMap[status] || status
}

/**
 * 加载宠物详情
 */
const loadPetDetail = async () => {
  const petId = route.query.id
  if (!petId) {
    toast.error('宠物 ID 不能为空')
    return
  }

  loading.value = true
  try {
    const res = await getPetIdentityDetail(petId)
    if (res.code === 0) {
      petDetail.value = res.data
    } else {
      toast.error(res.message || '获取宠物详情失败')
    }
  } catch (error) {
    console.error('获取宠物详情失败:', error)
    toast.error('获取宠物详情失败')
  } finally {
    loading.value = false
  }
}

/**
 * 加载芯片信息
 */
const loadChipInfo = async () => {
  const petId = route.query.id
  if (!petId) return

  try {
    const res = await getChipInfo(petId)
    if (res.code === 0) {
      chipInfo.value = res.data || {}
    }
  } catch (error) {
    console.error('获取芯片信息失败:', error)
  }
}

/**
 * 加载免疫记录
 */
const loadVaccinationRecords = async () => {
  const petId = route.query.id
  if (!petId) return

  try {
    const res = await getVaccinationRecords(petId)
    if (res.code === 0) {
      vaccinationRecords.value = res.data || []
    }
  } catch (error) {
    console.error('获取免疫记录失败:', error)
  }
}

/**
 * 编辑宠物信息
 */
const handleEdit = () => {
  router.push(`/compliance/pet-identity/create?id=${route.query.id}`)
}

/**
 * 编辑芯片信息
 */
const handleEditChip = () => {
  router.push(`/compliance/pet-identity/chip?id=${route.query.id}`)
}

/**
 * 生成电子档案
 */
const handleGenerateArchive = async () => {
  try {
    const res = await generateArchive(route.query.id)
    if (res.code === 0) {
      toast.success('档案生成成功')
      router.push(`/compliance/pet-identity/archive?id=${route.query.id}`)
    } else {
      toast.error(res.message || '档案生成失败')
    }
  } catch (error) {
    console.error('档案生成失败:', error)
    toast.error('档案生成失败')
  }
}

/**
 * 标记丢失
 */
const handleMarkLost = () => {
  lostErrors.lostTime = ''
  lostErrors.lostLocation = ''
  lostErrors.contactPhone = ''
  lostDialogVisible.value = true
}

/**
 * 验证丢失登记表
 */
const validateLostForm = (): boolean => {
  lostErrors.lostTime = ''
  lostErrors.lostLocation = ''
  lostErrors.contactPhone = ''

  let isValid = true

  if (!lostForm.lostTime) {
    lostErrors.lostTime = '请选择丢失时间'
    isValid = false
  }
  if (!lostForm.lostLocation) {
    lostErrors.lostLocation = '请输入丢失地点'
    isValid = false
  }
  if (!lostForm.contactPhone) {
    lostErrors.contactPhone = '请输入联系电话'
    isValid = false
  } else if (!/^1[3-9]\d{9}$/.test(lostForm.contactPhone)) {
    lostErrors.contactPhone = '请输入正确的手机号码'
    isValid = false
  }

  return isValid
}

/**
 * 提交丢失登记
 */
const handleSubmitLost = async () => {
  if (!validateLostForm()) return

  try {
    const res = await registerLost(route.query.id, lostForm)
    if (res.code === 0) {
      toast.success('丢失登记成功')
      lostDialogVisible.value = false
      loadPetDetail()
    } else {
      toast.error(res.message || '丢失登记失败')
    }
  } catch (error) {
    console.error('丢失登记失败:', error)
    toast.error('丢失登记失败')
  }
}

/**
 * 添加免疫记录
 */
const handleAddVaccination = () => {
  vaccinationErrors.vaccineName = ''
  vaccinationErrors.vaccinationTime = ''
  vaccinationErrors.hospital = ''
  vaccinationForm.vaccineName = ''
  vaccinationForm.vaccinationTime = ''
  vaccinationForm.hospital = ''
  vaccinationForm.nextVaccinationTime = ''
  vaccinationForm.remark = ''
  vaccinationDialogVisible.value = true
}

/**
 * 验证免疫记录表单
 */
const validateVaccinationForm = (): boolean => {
  vaccinationErrors.vaccineName = ''
  vaccinationErrors.vaccinationTime = ''
  vaccinationErrors.hospital = ''

  let isValid = true

  if (!vaccinationForm.vaccineName) {
    vaccinationErrors.vaccineName = '请输入疫苗名称'
    isValid = false
  }
  if (!vaccinationForm.vaccinationTime) {
    vaccinationErrors.vaccinationTime = '请选择接种时间'
    isValid = false
  }
  if (!vaccinationForm.hospital) {
    vaccinationErrors.hospital = '请输入接种医院'
    isValid = false
  }

  return isValid
}

/**
 * 提交免疫记录
 */
const handleSubmitVaccination = async () => {
  if (!validateVaccinationForm()) return

  try {
    const res = await addVaccinationRecord(route.query.id, vaccinationForm)
    if (res.code === 0) {
      toast.success('免疫记录添加成功')
      vaccinationDialogVisible.value = false
      loadVaccinationRecords()
    } else {
      toast.error(res.message || '免疫记录添加失败')
    }
  } catch (error) {
    console.error('免疫记录添加失败:', error)
    toast.error('免疫记录添加失败')
  }
}

/**
 * 删除免疫记录
 */
const handleDeleteVaccination = (row: any) => {
  if (confirm('确定要删除这条免疫记录吗？')) {
    // TODO: 调用删除免疫记录 API
    toast.success('删除成功')
    loadVaccinationRecords()
  }
}

/**
 * 返回上一页
 */
const handleBack = () => {
  router.back()
}

// 组件挂载时加载数据
onMounted(() => {
  loadPetDetail()
  loadChipInfo()
  loadVaccinationRecords()
})
</script>

<template>
  <div class="p-6">
    <!-- 页面标题 -->
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-2xl font-semibold text-foreground">宠物身份详情</h2>
      <div class="flex gap-2">
        <Button @click="handleEdit">
          <Edit class="w-4 h-4 mr-2" />
          编辑
        </Button>
        <Button variant="default" @click="handleGenerateArchive">
          <FileText class="w-4 h-4 mr-2" />
          生成电子档案
        </Button>
        <Button variant="default" class="bg-yellow-500 hover:bg-yellow-600" @click="handleMarkLost">
          <AlertTriangle class="w-4 h-4 mr-2" />
          标记丢失
        </Button>
        <Button variant="outline" @click="handleBack">
          <ArrowLeft class="w-4 h-4 mr-2" />
          返回列表
        </Button>
      </div>
    </div>

    <div v-if="loading" class="flex justify-center items-center py-24">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
    </div>

    <div v-else class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- 左侧：宠物基本信息 -->
      <div class="lg:col-span-1 space-y-6">
        <!-- 宠物头像卡片 -->
        <Card>
          <CardHeader>
            <CardTitle>宠物头像</CardTitle>
          </CardHeader>
          <CardContent>
            <div class="flex justify-center py-6">
              <img
                v-if="petDetail.avatar"
                :src="petDetail.avatar"
                class="w-[200px] h-[200px] rounded-lg object-cover"
              />
              <CircleUser v-else class="w-[100px] h-[100px] text-muted-foreground" />
            </div>
            <div class="text-center mt-2">
              <h3 class="text-xl font-semibold text-foreground">{{ petDetail.name }}</h3>
              <div class="flex justify-center gap-2 mt-2">
                <Badge :variant="petDetail.gender === 'male' ? 'default' : 'secondary'">
                  {{ petDetail.gender === 'male' ? '公' : '母' }}
                </Badge>
                <Badge :variant="getTypeVariant(petDetail.type)">
                  {{ petDetail.type }}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <!-- 芯片信息卡片 -->
        <Card>
          <CardHeader>
            <div class="flex justify-between items-center">
              <CardTitle>芯片信息</CardTitle>
              <Button variant="link" class="h-auto p-0" @click="handleEditChip">
                <Edit class="w-4 h-4 mr-1" />
                修改
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div class="space-y-3">
              <div class="flex justify-between items-center py-2 border-b">
                <span class="text-sm text-muted-foreground">芯片编码</span>
                <span class="text-sm font-mono font-medium text-primary">{{ chipInfo.chipCode || '未录入' }}</span>
              </div>
              <div class="flex justify-between items-center py-2 border-b">
                <span class="text-sm text-muted-foreground">芯片品牌</span>
                <span class="text-sm">{{ chipInfo.brand || '未知' }}</span>
              </div>
              <div class="flex justify-between items-center py-2 border-b">
                <span class="text-sm text-muted-foreground">植入时间</span>
                <span class="text-sm">{{ chipInfo.implantTime || '未知' }}</span>
              </div>
              <div class="flex justify-between items-center py-2">
                <span class="text-sm text-muted-foreground">植入位置</span>
                <span class="text-sm">{{ chipInfo.implantLocation || '未知' }}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <!-- 右侧：详细信息 -->
      <div class="lg:col-span-2 space-y-6">
        <!-- 基本信息 -->
        <Card>
          <CardHeader>
            <CardTitle>基本信息</CardTitle>
          </CardHeader>
          <CardContent>
            <div class="grid grid-cols-2 gap-4">
              <div class="flex flex-col py-2">
                <span class="text-sm text-muted-foreground">宠物名称</span>
                <span class="text-lg font-semibold">{{ petDetail.name }}</span>
              </div>
              <div class="flex flex-col py-2">
                <span class="text-sm text-muted-foreground">宠物类型</span>
                <Badge :variant="getTypeVariant(petDetail.type)" class="w-fit">{{ petDetail.type }}</Badge>
              </div>
              <div class="flex flex-col py-2">
                <span class="text-sm text-muted-foreground">宠物品种</span>
                <span class="text-sm">{{ petDetail.breed }}</span>
              </div>
              <div class="flex flex-col py-2">
                <span class="text-sm text-muted-foreground">宠物年龄</span>
                <span class="text-sm">{{ petDetail.age }}岁</span>
              </div>
              <div class="flex flex-col py-2">
                <span class="text-sm text-muted-foreground">宠物性别</span>
                <Badge :variant="petDetail.gender === 'male' ? 'default' : 'secondary'" class="w-fit">
                  {{ petDetail.gender === 'male' ? '雄性' : '雌性' }}
                </Badge>
              </div>
              <div class="flex flex-col py-2">
                <span class="text-sm text-muted-foreground">宠物颜色</span>
                <span class="text-sm">{{ petDetail.color }}</span>
              </div>
              <div class="flex flex-col py-2">
                <span class="text-sm text-muted-foreground">宠物体重</span>
                <span class="text-sm">{{ petDetail.weight }}kg</span>
              </div>
              <div class="flex flex-col py-2">
                <span class="text-sm text-muted-foreground">健康状态</span>
                <Badge :variant="getHealthStatusVariant(petDetail.healthStatus)" class="w-fit">
                  {{ getHealthStatusText(petDetail.healthStatus) }}
                </Badge>
              </div>
              <div class="flex flex-col py-2">
                <span class="text-sm text-muted-foreground">是否绝育</span>
                <Badge :variant="petDetail.neutered ? 'success' : 'secondary'" class="w-fit">
                  {{ petDetail.neutered ? '已绝育' : '未绝育' }}
                </Badge>
              </div>
              <div class="flex flex-col py-2">
                <span class="text-sm text-muted-foreground">创建时间</span>
                <span class="text-sm">{{ petDetail.createdAt }}</span>
              </div>
            </div>

            <!-- 宠物描述 -->
            <div class="mt-6">
              <div class="font-medium text-sm text-muted-foreground mb-2">宠物描述</div>
              <div class="p-4 bg-muted rounded-md text-sm text-foreground">
                {{ petDetail.description || '暂无描述' }}
              </div>
            </div>
          </CardContent>
        </Card>

        <!-- 免疫记录 -->
        <Card>
          <CardHeader>
            <div class="flex justify-between items-center">
              <CardTitle>免疫记录</CardTitle>
              <Button @click="handleAddVaccination">
                <Plus class="w-4 h-4 mr-2" />
                添加记录
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div v-if="vaccinationRecords.length > 0" class="overflow-x-auto">
              <table class="w-full">
                <thead>
                  <tr class="border-b bg-muted/50">
                    <th class="px-4 py-3 text-left text-sm font-medium">疫苗名称</th>
                    <th class="px-4 py-3 text-left text-sm font-medium">接种时间</th>
                    <th class="px-4 py-3 text-left text-sm font-medium">接种医院</th>
                    <th class="px-4 py-3 text-left text-sm font-medium">下次接种时间</th>
                    <th class="px-4 py-3 text-left text-sm font-medium">备注</th>
                    <th class="px-4 py-3 text-left text-sm font-medium w-[100px]">操作</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="record in vaccinationRecords"
                    :key="record.id"
                    class="border-b hover:bg-muted/50"
                  >
                    <td class="px-4 py-3 text-sm">{{ record.vaccineName }}</td>
                    <td class="px-4 py-3 text-sm">{{ record.vaccinationTime }}</td>
                    <td class="px-4 py-3 text-sm">{{ record.hospital }}</td>
                    <td class="px-4 py-3 text-sm">{{ record.nextVaccinationTime }}</td>
                    <td class="px-4 py-3 text-sm">{{ record.remark }}</td>
                    <td class="px-4 py-3">
                      <Button variant="link" class="h-auto p-0 text-red-600" @click="handleDeleteVaccination(record)">
                        <Trash2 class="w-4 h-4" />
                      </Button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div v-else class="py-12 text-center text-muted-foreground">
              <QrCode class="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>暂无免疫记录</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>

    <!-- 添加免疫记录对话框 -->
    <Dialog :open="vaccinationDialogVisible" @update:open="vaccinationDialogVisible = $event">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>添加免疫记录</DialogTitle>
        </DialogHeader>
        <div class="space-y-4 py-4">
          <div class="flex flex-col gap-1.5">
            <label class="text-sm font-medium">疫苗名称 <span class="text-red-500">*</span></label>
            <Input
              v-model="vaccinationForm.vaccineName"
              placeholder="请输入疫苗名称"
              :class="{ 'border-red-500': vaccinationErrors.vaccineName }"
            />
            <span v-if="vaccinationErrors.vaccineName" class="text-xs text-red-500">{{ vaccinationErrors.vaccineName }}</span>
          </div>
          <div class="flex flex-col gap-1.5">
            <label class="text-sm font-medium">接种时间 <span class="text-red-500">*</span></label>
            <Input
              type="datetime-local"
              v-model="vaccinationForm.vaccinationTime"
              :class="{ 'border-red-500': vaccinationErrors.vaccinationTime }"
            />
            <span v-if="vaccinationErrors.vaccinationTime" class="text-xs text-red-500">{{ vaccinationErrors.vaccinationTime }}</span>
          </div>
          <div class="flex flex-col gap-1.5">
            <label class="text-sm font-medium">接种医院 <span class="text-red-500">*</span></label>
            <Input
              v-model="vaccinationForm.hospital"
              placeholder="请输入接种医院"
              :class="{ 'border-red-500': vaccinationErrors.hospital }"
            />
            <span v-if="vaccinationErrors.hospital" class="text-xs text-red-500">{{ vaccinationErrors.hospital }}</span>
          </div>
          <div class="flex flex-col gap-1.5">
            <label class="text-sm font-medium">下次接种时间</label>
            <Input
              type="datetime-local"
              v-model="vaccinationForm.nextVaccinationTime"
            />
          </div>
          <div class="flex flex-col gap-1.5">
            <label class="text-sm font-medium">备注</label>
            <textarea
              v-model="vaccinationForm.remark"
              placeholder="请输入备注（可选）"
              rows="3"
              class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 resize-none"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="vaccinationDialogVisible = false">取消</Button>
          <Button @click="handleSubmitVaccination">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <!-- 标记丢失对话框 -->
    <Dialog :open="lostDialogVisible" @update:open="lostDialogVisible = $event">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>宠物丢失登记</DialogTitle>
        </DialogHeader>
        <div class="space-y-4 py-4">
          <div class="flex flex-col gap-1.5">
            <label class="text-sm font-medium">丢失时间 <span class="text-red-500">*</span></label>
            <Input
              type="datetime-local"
              v-model="lostForm.lostTime"
              :class="{ 'border-red-500': lostErrors.lostTime }"
            />
            <span v-if="lostErrors.lostTime" class="text-xs text-red-500">{{ lostErrors.lostTime }}</span>
          </div>
          <div class="flex flex-col gap-1.5">
            <label class="text-sm font-medium">丢失地点 <span class="text-red-500">*</span></label>
            <Input
              v-model="lostForm.lostLocation"
              placeholder="请输入丢失地点"
              :class="{ 'border-red-500': lostErrors.lostLocation }"
            />
            <span v-if="lostErrors.lostLocation" class="text-xs text-red-500">{{ lostErrors.lostLocation }}</span>
          </div>
          <div class="flex flex-col gap-1.5">
            <label class="text-sm font-medium">联系电话 <span class="text-red-500">*</span></label>
            <Input
              v-model="lostForm.contactPhone"
              placeholder="请输入联系电话"
              :class="{ 'border-red-500': lostErrors.contactPhone }"
            />
            <span v-if="lostErrors.contactPhone" class="text-xs text-red-500">{{ lostErrors.contactPhone }}</span>
          </div>
          <div class="flex flex-col gap-1.5">
            <label class="text-sm font-medium">丢失描述</label>
            <textarea
              v-model="lostForm.description"
              placeholder="请详细描述丢失情况"
              rows="4"
              class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 resize-none"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="lostDialogVisible = false">取消</Button>
          <Button @click="handleSubmitLost">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
