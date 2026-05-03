<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { toast } from 'sonner'
import { ArrowLeft, CircleUser, Info, QrCode } from 'lucide-vue-next'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card'
import Button from '@/components/ui/button/Button.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Input from '@/components/ui/input/Input.vue'
import Select from '@/components/ui/select/Select.vue'
import SelectTrigger from '@/components/ui/select/SelectTrigger.vue'
import SelectValue from '@/components/ui/select/SelectValue.vue'
import SelectContent from '@/components/ui/select/SelectContent.vue'
import SelectItem from '@/components/ui/select/SelectItem.vue'
import Label from '@/components/ui/label/Label.vue'
import Dialog from '@/components/ui/dialog/Dialog.vue'
import DialogContent from '@/components/ui/dialog/DialogContent.vue'
import DialogHeader from '@/components/ui/dialog/DialogHeader.vue'
import DialogTitle from '@/components/ui/dialog/DialogTitle.vue'
import DialogFooter from '@/components/ui/dialog/DialogFooter.vue'
import {
  getPetIdentityDetail,
  getChipInfo,
  saveChipInfo
} from '@/api/compliance/pet-identity'

// 路由实例
const router = useRouter()
const route = useRoute()

// 提交加载状态
const submitLoading = ref(false)

// 是否为编辑模式
const isEdit = computed(() => !!chipInfo.value.chipCode)

// 宠物信息
const petInfo = ref<any>({
  id: '',
  name: '',
  type: '',
  breed: '',
  gender: '',
  avatar: ''
})

// 芯片信息
const chipInfo = ref<any>({
  chipCode: '',
  brand: '',
  implantTime: '',
  implantLocation: '',
  remark: ''
})

// 表单数据
const formData = reactive({
  chipCode: '',
  brand: '',
  implantTime: '',
  implantLocation: '',
  remark: ''
})

// 表单错误
const formErrors = reactive<Record<string, string>>({})

// 扫码对话框
const scanDialogVisible = ref(false)
const scanInput = ref('')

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
 * 表单验证
 */
const validate = (): boolean => {
  formErrors.chipCode = ''
  formErrors.brand = ''
  formErrors.implantTime = ''
  formErrors.implantLocation = ''

  let isValid = true

  if (!formData.chipCode) {
    formErrors.chipCode = '请输入芯片编码'
    isValid = false
  } else if (!/^\d{15}$/.test(formData.chipCode)) {
    formErrors.chipCode = '芯片编码必须为15位数字'
    isValid = false
  }
  if (!formData.brand) {
    formErrors.brand = '请选择芯片品牌'
    isValid = false
  }
  if (!formData.implantTime) {
    formErrors.implantTime = '请选择植入时间'
    isValid = false
  }
  if (!formData.implantLocation) {
    formErrors.implantLocation = '请选择植入位置'
    isValid = false
  }

  return isValid
}

/**
 * 加载宠物信息
 */
const loadPetInfo = async () => {
  const petId = route.query.id
  if (!petId) {
    toast.error('宠物 ID 不能为空')
    return
  }

  try {
    const res = await getPetIdentityDetail(petId)
    if (res.code === 0) {
      petInfo.value = res.data
    }
  } catch (error) {
    console.error('获取宠物信息失败:', error)
    toast.error('获取宠物信息失败')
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
    if (res.code === 0 && res.data) {
      chipInfo.value = res.data
      formData.chipCode = res.data.chipCode || ''
      formData.brand = res.data.brand || ''
      formData.implantTime = res.data.implantTime || ''
      formData.implantLocation = res.data.implantLocation || ''
      formData.remark = res.data.remark || ''
    }
  } catch (error) {
    console.error('获取芯片信息失败:', error)
  }
}

/**
 * 扫码录入
 */
const handleScanChip = () => {
  scanDialogVisible.value = true
  scanInput.value = ''
}

/**
 * 确认扫码
 */
const handleScanConfirm = () => {
  const code = scanInput.value.trim()
  if (!code) {
    toast.warning('请输入芯片编码')
    return
  }

  if (!/^\d{15}$/.test(code)) {
    toast.error('芯片编码必须为15位数字')
    return
  }

  formData.chipCode = code
  scanDialogVisible.value = false
  toast.success('扫码成功')
}

/**
 * 提交表单
 */
const handleSubmit = async () => {
  if (!validate()) return

  submitLoading.value = true
  try {
    const petId = route.query.id
    const data = {
      chipCode: formData.chipCode,
      brand: formData.brand,
      implantTime: formData.implantTime,
      implantLocation: formData.implantLocation,
      remark: formData.remark
    }

    const res = await saveChipInfo(petId, data)
    if (res.code === 0) {
      toast.success(isEdit.value ? '修改成功' : '录入成功')
      handleBack()
    } else {
      toast.error(res.message || (isEdit.value ? '修改失败' : '录入失败'))
    }
  } catch (error) {
    console.error('提交失败:', error)
    toast.error(isEdit.value ? '修改失败' : '录入失败')
  } finally {
    submitLoading.value = false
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
  loadPetInfo()
  loadChipInfo()
})
</script>

<template>
  <div class="p-6">
    <!-- 页面标题 -->
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-2xl font-semibold text-foreground">{{ isEdit ? '编辑芯片信息' : '录入芯片信息' }}</h2>
      <Button variant="outline" @click="handleBack">
        <ArrowLeft class="w-4 h-4 mr-2" />
        返回详情
      </Button>
    </div>

    <!-- 宠物信息概览 -->
    <Card class="mb-6">
      <CardContent class="pt-6">
        <div class="flex items-center gap-5">
          <img
            v-if="petInfo.avatar"
            :src="petInfo.avatar"
            class="w-[60px] h-[60px] rounded-lg object-cover"
          />
          <CircleUser v-else class="w-[60px] h-[60px] text-muted-foreground" />
          <div>
            <h3 class="text-lg font-semibold text-foreground">{{ petInfo.name }}</h3>
            <div class="flex items-center gap-2 mt-1">
              <Badge :variant="getTypeVariant(petInfo.type)" class="text-xs">{{ petInfo.type }}</Badge>
              <span class="text-sm text-muted-foreground">{{ petInfo.breed }}</span>
              <Badge :variant="petInfo.gender === 'male' ? 'default' : 'secondary'" class="text-xs">
                {{ petInfo.gender === 'male' ? '公' : '母' }}
              </Badge>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- 芯片信息表单 -->
    <Card>
      <CardHeader>
        <CardTitle>芯片信息</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="max-w-lg space-y-6">
          <!-- 芯片编码 -->
          <div class="flex flex-col gap-1.5">
            <Label>芯片编码 <span class="text-red-500">*</span></Label>
            <div class="flex gap-2">
              <Input
                v-model="formData.chipCode"
                placeholder="请输入15位数字芯片编码"
                maxlength="15"
                class="flex-1"
                :class="{ 'border-red-500': formErrors.chipCode }"
              />
              <Button variant="outline" @click="handleScanChip">
                <QrCode class="w-4 h-4 mr-2" />
                扫码录入
              </Button>
            </div>
            <span v-if="formErrors.chipCode" class="text-sm text-red-500">{{ formErrors.chipCode }}</span>
            <div class="flex items-center gap-1 text-xs text-muted-foreground mt-1">
              <Info class="w-3 h-3" />
              <span>芯片编码为15位数字，可通过扫描芯片二维码自动录入</span>
            </div>
          </div>

          <!-- 芯片品牌 -->
          <div class="flex flex-col gap-1.5">
            <Label>芯片品牌 <span class="text-red-500">*</span></Label>
            <Select v-model="formData.brand">
              <SelectTrigger :class="{ 'border-red-500': formErrors.brand }">
                <SelectValue placeholder="请选择芯片品牌" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="瑞沃德">瑞沃德</SelectItem>
                <SelectItem value="英诺特">英诺特</SelectItem>
                <SelectItem value="达尔文">达尔文</SelectItem>
                <SelectItem value="其他">其他</SelectItem>
              </SelectContent>
            </Select>
            <span v-if="formErrors.brand" class="text-sm text-red-500">{{ formErrors.brand }}</span>
          </div>

          <!-- 植入时间 -->
          <div class="flex flex-col gap-1.5">
            <Label>植入时间 <span class="text-red-500">*</span></Label>
            <Input
              type="datetime-local"
              v-model="formData.implantTime"
              :class="{ 'border-red-500': formErrors.implantTime }"
            />
            <span v-if="formErrors.implantTime" class="text-sm text-red-500">{{ formErrors.implantTime }}</span>
          </div>

          <!-- 植入位置 -->
          <div class="flex flex-col gap-1.5">
            <Label>植入位置 <span class="text-red-500">*</span></Label>
            <Select v-model="formData.implantLocation">
              <SelectTrigger :class="{ 'border-red-500': formErrors.implantLocation }">
                <SelectValue placeholder="请选择植入位置" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="颈部皮下">颈部皮下</SelectItem>
                <SelectItem value="背部皮下">背部皮下</SelectItem>
                <SelectItem value="左耳后">左耳后</SelectItem>
                <SelectItem value="右耳后">右耳后</SelectItem>
                <SelectItem value="其他位置">其他位置</SelectItem>
              </SelectContent>
            </Select>
            <span v-if="formErrors.implantLocation" class="text-sm text-red-500">{{ formErrors.implantLocation }}</span>
          </div>

          <!-- 备注说明 -->
          <div class="flex flex-col gap-1.5">
            <Label>备注说明</Label>
            <textarea
              v-model="formData.remark"
              placeholder="请输入备注说明（可选）"
              maxlength="200"
              rows="3"
              class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
            />
            <span class="text-xs text-muted-foreground">{{ formData.remark.length }}/200</span>
          </div>

          <!-- 表单操作按钮 -->
          <div class="flex gap-4 pt-4">
            <Button :loading="submitLoading" @click="handleSubmit">
              {{ isEdit ? '保存修改' : '立即录入' }}
            </Button>
            <Button variant="outline" @click="handleBack">取消</Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- 扫码录入对话框 -->
    <Dialog :open="scanDialogVisible" @update:open="scanDialogVisible = $event">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>扫描芯片二维码</DialogTitle>
        </DialogHeader>
        <div class="py-6">
          <div class="flex flex-col items-center gap-4 text-center">
            <QrCode class="w-16 h-16 text-muted-foreground opacity-50" />
            <div>
              <p class="text-sm font-medium mb-1">扫码设备连接中</p>
              <p class="text-xs text-muted-foreground">请使用扫码枪扫描芯片二维码，或手动输入芯片编码</p>
            </div>
            <Input
              v-model="scanInput"
              placeholder="或手动输入芯片编码"
              maxlength="15"
              @keyup.enter="handleScanConfirm"
              class="w-full"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="scanDialogVisible = false">取消</Button>
          <Button @click="handleScanConfirm">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
