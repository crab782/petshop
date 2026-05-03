<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { toast } from 'sonner'
import {
  ArrowLeft,
  Download,
  Printer,
  CircleUser,
  QrCode,
  Info
} from 'lucide-vue-next'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card'
import Button from '@/components/ui/button/Button.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import {
  getPetIdentityDetail,
  getChipInfo,
  generateArchive,
  getVaccinationRecords,
  downloadArchive
} from '@/api/compliance/pet-identity'

// 路由实例
const router = useRouter()
const route = useRoute()

// 加载状态
const loading = ref(false)
const downloading = ref(false)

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
  avatar: ''
})

// 芯片信息
const chipInfo = ref<any>({
  chipCode: '',
  brand: '',
  implantTime: ''
})

// 档案数据
const archiveData = ref<any>({
  archiveNumber: '',
  qrCode: '',
  generatedAt: ''
})

// 免疫记录
const vaccinationRecords = ref<any[]>([])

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
    if (res.code === 0 && res.data) {
      chipInfo.value = res.data
    }
  } catch (error) {
    console.error('获取芯片信息失败:', error)
  }
}

/**
 * 加载档案数据
 */
const loadArchive = async () => {
  const petId = route.query.id
  if (!petId) return

  try {
    const res = await generateArchive(petId)
    if (res.code === 0) {
      archiveData.value = res.data
    }
  } catch (error) {
    console.error('获取档案数据失败:', error)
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
 * 下载档案（PDF）
 */
const handleDownload = async () => {
  const petId = route.query.id
  if (!petId) {
    toast.error('宠物 ID 不能为空')
    return
  }

  downloading.value = true
  try {
    const blob = await downloadArchive(petId)
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `宠物档案_${petDetail.value.name}_${petId}.pdf`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
    toast.success('档案下载成功')
  } catch (error) {
    console.error('下载档案失败:', error)
    toast.error('下载档案失败')
  } finally {
    downloading.value = false
  }
}

/**
 * 打印档案
 */
const handlePrint = () => {
  window.print()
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
  loadArchive()
  loadVaccinationRecords()
})
</script>

<template>
  <div class="p-6">
    <!-- 页面标题 -->
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-2xl font-semibold text-foreground">宠物电子档案</h2>
      <div class="flex gap-2">
        <Button variant="default" class="bg-green-500 hover:bg-green-600" :loading="downloading" @click="handleDownload">
          <Download class="w-4 h-4 mr-2" />
          下载档案（PDF）
        </Button>
        <Button variant="default" @click="handlePrint">
          <Printer class="w-4 h-4 mr-2" />
          打印档案
        </Button>
        <Button variant="outline" @click="handleBack">
          <ArrowLeft class="w-4 h-4 mr-2" />
          返回详情
        </Button>
      </div>
    </div>

    <div v-if="loading" class="flex justify-center items-center py-24">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
    </div>

    <div v-else class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- 左侧：二维码/条形码和头像 -->
      <div class="lg:col-span-1 space-y-6">
        <!-- 二维码卡片 -->
        <Card>
          <CardHeader>
            <CardTitle>档案二维码</CardTitle>
          </CardHeader>
          <CardContent>
            <div class="flex justify-center py-5">
              <div v-if="archiveData.qrCode" class="w-[200px] h-[200px]">
                <img :src="archiveData.qrCode" alt="档案二维码" class="w-full h-full object-contain" />
              </div>
              <div v-else class="flex flex-col items-center gap-2 text-muted-foreground">
                <QrCode class="w-[100px] h-[100px] opacity-50" />
                <p class="text-sm">二维码生成中</p>
              </div>
            </div>
            <div class="text-center py-4 border-t mt-4">
              <p class="text-sm font-semibold text-foreground">档案编号：{{ archiveData.archiveNumber || '暂无' }}</p>
            </div>
          </CardContent>
        </Card>

        <!-- 宠物头像卡片 -->
        <Card>
          <CardHeader>
            <CardTitle>宠物照片</CardTitle>
          </CardHeader>
          <CardContent>
            <div class="flex justify-center py-2">
              <img
                v-if="petDetail.avatar"
                :src="petDetail.avatar"
                class="w-[180px] h-[180px] rounded-lg object-cover"
              />
              <CircleUser v-else class="w-[100px] h-[100px] text-muted-foreground" />
            </div>
          </CardContent>
        </Card>

        <!-- 芯片信息卡片 -->
        <Card>
          <CardHeader>
            <CardTitle>芯片信息</CardTitle>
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
              <div class="flex justify-between items-center py-2">
                <span class="text-sm text-muted-foreground">植入时间</span>
                <span class="text-sm">{{ chipInfo.implantTime || '未知' }}</span>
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
            <div class="flex justify-between items-center">
              <CardTitle>基本信息</CardTitle>
              <Badge variant="success">电子档案</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div class="grid grid-cols-2 gap-4">
              <div class="col-span-2 flex flex-col py-2">
                <span class="text-sm text-muted-foreground">宠物名称</span>
                <span class="text-xl font-semibold">{{ petDetail.name }}</span>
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
                <span class="text-sm text-muted-foreground">档案生成时间</span>
                <span class="text-sm">{{ archiveData.generatedAt || '暂无' }}</span>
              </div>
            </div>

            <!-- 宠物描述 -->
            <div v-if="petDetail.description" class="mt-6">
              <div class="font-medium text-sm text-muted-foreground mb-2">宠物描述</div>
              <div class="p-4 bg-muted rounded-md text-sm text-foreground">
                {{ petDetail.description }}
              </div>
            </div>
          </CardContent>
        </Card>

        <!-- 免疫记录 -->
        <Card>
          <CardHeader>
            <CardTitle>免疫记录</CardTitle>
          </CardHeader>
          <CardContent>
            <div v-if="vaccinationRecords.length > 0" class="overflow-x-auto">
              <table class="w-full">
                <thead>
                  <tr class="border-b bg-muted/50">
                    <th class="px-4 py-3 text-left text-sm font-medium w-[150px]">疫苗名称</th>
                    <th class="px-4 py-3 text-left text-sm font-medium w-[160px]">接种时间</th>
                    <th class="px-4 py-3 text-left text-sm font-medium w-[180px]">接种医院</th>
                    <th class="px-4 py-3 text-left text-sm font-medium w-[160px]">下次接种时间</th>
                    <th class="px-4 py-3 text-left text-sm font-medium">备注</th>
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
                  </tr>
                </tbody>
              </table>
            </div>
            <div v-else class="py-6 text-center text-muted-foreground">
              <p class="text-sm">暂无免疫记录</p>
            </div>
          </CardContent>
        </Card>

        <!-- 档案说明 -->
        <Card>
          <CardHeader>
            <CardTitle>档案说明</CardTitle>
          </CardHeader>
          <CardContent>
            <div class="space-y-3">
              <div class="flex items-start gap-2 text-sm text-muted-foreground">
                <Info class="w-4 h-4 mt-0.5 shrink-0" />
                <p>本电子档案包含宠物的基本信息、芯片信息和免疫记录，是宠物身份的重要证明。</p>
              </div>
              <div class="flex items-start gap-2 text-sm text-muted-foreground">
                <Info class="w-4 h-4 mt-0.5 shrink-0" />
                <p>请妥善保管档案文件，建议定期更新免疫记录。</p>
              </div>
              <div class="flex items-start gap-2 text-sm text-muted-foreground">
                <Info class="w-4 h-4 mt-0.5 shrink-0" />
                <p>扫描二维码可快速查看宠物电子档案信息。</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  </div>
</template>

<style scoped>
@media print {
  .flex.justify-between.items-center.mb-6 {
    display: none !important;
  }
}
</style>
