<template>
  <div class="p-5">
    <div class="flex border-b mb-5">
      <button
        v-for="tab in tabs"
        :key="tab.name"
        :class="[
          'px-4 py-2 text-sm font-medium border-b-2 transition-colors',
          activeTab === tab.name
            ? 'border-primary text-primary'
            : 'border-transparent text-muted-foreground hover:text-foreground'
        ]"
        @click="handleTabChange(tab.name)"
      >
        {{ tab.label }}
      </button>
    </div>

    <div v-if="activeTab === 'vaccine'">
      <div class="flex items-center gap-4 mb-5">
        <Select v-model="vaccineFilter.petType">
          <SelectTrigger class="w-40">
            <SelectValue placeholder="选择宠物类型" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="dog">狗</SelectItem>
            <SelectItem value="cat">猫</SelectItem>
            <SelectItem value="other">其他</SelectItem>
          </SelectContent>
        </Select>
        <Input
          v-model="vaccineFilter.age"
          placeholder="宠物年龄（月）"
          class="w-48"
        />
        <Button @click="loadVaccines">查询</Button>
      </div>

      <table class="w-full bg-white rounded-lg">
        <thead>
          <tr class="border-b">
            <th class="text-left py-3 px-4">疫苗名称</th>
            <th class="text-left py-3 px-4">疫苗类型</th>
            <th class="text-left py-3 px-4">接种年龄</th>
            <th class="text-left py-3 px-4">接种间隔</th>
            <th class="text-left py-3 px-4">说明</th>
            <th class="text-left py-3 px-4">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="vaccine in vaccines" :key="vaccine.name" class="border-b">
            <td class="py-3 px-4">{{ vaccine.name }}</td>
            <td class="py-3 px-4">{{ vaccine.type }}</td>
            <td class="py-3 px-4">{{ vaccine.age }}</td>
            <td class="py-3 px-4">{{ vaccine.interval }}</td>
            <td class="py-3 px-4">{{ vaccine.description }}</td>
            <td class="py-3 px-4">
              <Button variant="link" @click="showVaccineDetail(vaccine)">详情</Button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="activeTab === 'disease'">
      <div class="flex items-center gap-4 mb-5">
        <Input
          v-model="diseaseFilter.keyword"
          placeholder="搜索疾病关键词"
          class="w-64"
        />
        <Select v-model="diseaseFilter.petType">
          <SelectTrigger class="w-40">
            <SelectValue placeholder="选择宠物类型" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="dog">狗</SelectItem>
            <SelectItem value="cat">猫</SelectItem>
          </SelectContent>
        </Select>
        <Button @click="loadDiseases">查询</Button>
      </div>

      <table class="w-full bg-white rounded-lg">
        <thead>
          <tr class="border-b">
            <th class="text-left py-3 px-4">疾病名称</th>
            <th class="text-left py-3 px-4">疾病类型</th>
            <th class="text-left py-3 px-4">主要症状</th>
            <th class="text-left py-3 px-4">严重程度</th>
            <th class="text-left py-3 px-4">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="disease in diseases" :key="disease.name" class="border-b">
            <td class="py-3 px-4">{{ disease.name }}</td>
            <td class="py-3 px-4">{{ disease.category }}</td>
            <td class="py-3 px-4">{{ disease.symptoms }}</td>
            <td class="py-3 px-4">
              <Badge :variant="getSeverityVariant(disease.severity)">
                {{ disease.severity }}
              </Badge>
            </td>
            <td class="py-3 px-4">
              <Button variant="link" @click="showDiseaseDetail(disease)">详情</Button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="activeTab === 'drug'">
      <div class="flex items-center gap-4 mb-5">
        <Input
          v-model="drugFilter.keyword"
          placeholder="搜索药品关键词"
          class="w-64"
        />
        <Select v-model="drugFilter.category">
          <SelectTrigger class="w-40">
            <SelectValue placeholder="选择药品分类" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="antibiotic">抗生素</SelectItem>
            <SelectItem value="painkiller">止痛药</SelectItem>
            <SelectItem value="vitamin">维生素</SelectItem>
            <SelectItem value="other">其他</SelectItem>
          </SelectContent>
        </Select>
        <Button @click="loadDrugs">查询</Button>
      </div>

      <table class="w-full bg-white rounded-lg">
        <thead>
          <tr class="border-b">
            <th class="text-left py-3 px-4">药品名称</th>
            <th class="text-left py-3 px-4">药品分类</th>
            <th class="text-left py-3 px-4">用法用量</th>
            <th class="text-left py-3 px-4">参考价格</th>
            <th class="text-left py-3 px-4">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="drug in drugs" :key="drug.name" class="border-b">
            <td class="py-3 px-4">{{ drug.name }}</td>
            <td class="py-3 px-4">{{ drug.category }}</td>
            <td class="py-3 px-4">{{ drug.usage }}</td>
            <td class="py-3 px-4">¥{{ drug.price }}</td>
            <td class="py-3 px-4">
              <Button variant="link" @click="showDrugDetail(drug)">详情</Button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="activeTab === 'advice'">
      <Card class="max-w-xl">
        <CardContent class="pt-6">
          <div class="space-y-4">
            <div class="space-y-2">
              <Label>宠物类型</Label>
              <Select v-model="adviceForm.petType">
                <SelectTrigger>
                  <SelectValue placeholder="选择宠物类型" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="dog">狗</SelectItem>
                  <SelectItem value="cat">猫</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div class="space-y-2">
              <Label>宠物年龄</Label>
              <Input v-model="adviceForm.petAge" placeholder="输入宠物年龄（月）" />
            </div>
            <div class="space-y-2">
              <Label>症状描述</Label>
              <textarea
                v-model="adviceForm.symptoms"
                rows="4"
                placeholder="请详细描述宠物的症状"
                class="w-full px-3 py-2 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <Button :disabled="adviceLoading" @click="getMedicalAdvice">
              {{ adviceLoading ? '获取中...' : '获取建议' }}
            </Button>
          </div>

          <div v-if="medicalAdvice" class="mt-8 p-5 bg-muted rounded-lg">
            <h4 class="font-medium mb-4">医疗建议</h4>
            <div class="space-y-3">
              <p><strong>可能疾病：</strong>{{ medicalAdvice.possibleDiseases }}</p>
              <p><strong>建议措施：</strong>{{ medicalAdvice.suggestions }}</p>
              <p><strong>注意事项：</strong>{{ medicalAdvice.precautions }}</p>
              <p v-if="medicalAdvice.recommendedVaccines">
                <strong>推荐疫苗：</strong>{{ medicalAdvice.recommendedVaccines }}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <Dialog :open="showDetailDialog" @update:open="showDetailDialog = $event">
      <DialogContent class="max-w-lg">
        <DialogHeader>
          <DialogTitle>{{ detailTitle }}</DialogTitle>
        </DialogHeader>
        <div v-html="detailContent" class="leading-relaxed"></div>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { toast } from 'sonner'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import axios from 'axios'

const tabs = [
  { name: 'vaccine', label: '疫苗信息' },
  { name: 'disease', label: '疾病信息' },
  { name: 'drug', label: '药品信息' },
  { name: 'advice', label: '医疗建议' }
]

const activeTab = ref('vaccine')

const vaccineFilter = reactive({
  petType: '',
  age: ''
})

const diseaseFilter = reactive({
  keyword: '',
  petType: ''
})

const drugFilter = reactive({
  keyword: '',
  category: ''
})

const adviceForm = reactive({
  petType: '',
  petAge: '',
  symptoms: ''
})

const vaccines = ref<any[]>([])
const diseases = ref<any[]>([])
const drugs = ref<any[]>([])
const medicalAdvice = ref<any>(null)

const adviceLoading = ref(false)

const showDetailDialog = ref(false)
const detailTitle = ref('')
const detailContent = ref('')

const loadVaccines = async () => {
  try {
    const response = await axios.get('/api/integration/medical/vaccines', {
      params: vaccineFilter
    })
    if (response.data.success) {
      vaccines.value = response.data.dataList || []
    }
  } catch (error) {
    toast.error('加载疫苗信息失败')
    console.error('Failed to load vaccines:', error)
  }
}

const loadDiseases = async () => {
  try {
    const response = await axios.get('/api/integration/medical/diseases', {
      params: diseaseFilter
    })
    if (response.data.success) {
      diseases.value = response.data.dataList || []
    }
  } catch (error) {
    toast.error('加载疾病信息失败')
    console.error('Failed to load diseases:', error)
  }
}

const loadDrugs = async () => {
  try {
    const response = await axios.get('/api/integration/medical/drugs', {
      params: drugFilter
    })
    if (response.data.success) {
      drugs.value = response.data.dataList || []
    }
  } catch (error) {
    toast.error('加载药品信息失败')
    console.error('Failed to load drugs:', error)
  }
}

const getMedicalAdvice = async () => {
  if (!adviceForm.symptoms) {
    toast.warning('请输入症状描述')
    return
  }

  adviceLoading.value = true
  try {
    const response = await axios.post('/api/integration/medical/advice', adviceForm)
    if (response.data.success) {
      medicalAdvice.value = response.data.data
      toast.success('获取医疗建议成功')
    }
  } catch (error) {
    toast.error('获取医疗建议失败')
    console.error('Failed to get medical advice:', error)
  } finally {
    adviceLoading.value = false
  }
}

const showVaccineDetail = (vaccine: any) => {
  detailTitle.value = vaccine.name
  detailContent.value = `
    <p class="mb-2"><strong>疫苗类型：</strong>${vaccine.type}</p>
    <p class="mb-2"><strong>接种年龄：</strong>${vaccine.age}</p>
    <p class="mb-2"><strong>接种间隔：</strong>${vaccine.interval}</p>
    <p class="mb-2"><strong>说明：</strong>${vaccine.description}</p>
    <p class="mb-2"><strong>注意事项：</strong>${vaccine.precautions || '无'}</p>
  `
  showDetailDialog.value = true
}

const showDiseaseDetail = (disease: any) => {
  detailTitle.value = disease.name
  detailContent.value = `
    <p class="mb-2"><strong>疾病类型：</strong>${disease.category}</p>
    <p class="mb-2"><strong>主要症状：</strong>${disease.symptoms}</p>
    <p class="mb-2"><strong>治疗方法：</strong>${disease.treatment || '请咨询专业兽医'}</p>
    <p class="mb-2"><strong>预防措施：</strong>${disease.prevention || '无'}</p>
  `
  showDetailDialog.value = true
}

const showDrugDetail = (drug: any) => {
  detailTitle.value = drug.name
  detailContent.value = `
    <p class="mb-2"><strong>药品分类：</strong>${drug.category}</p>
    <p class="mb-2"><strong>用法用量：</strong>${drug.usage}</p>
    <p class="mb-2"><strong>参考价格：</strong>¥${drug.price}</p>
    <p class="mb-2"><strong>适应症：</strong>${drug.indications || '无'}</p>
    <p class="mb-2"><strong>注意事项：</strong>${drug.precautions || '无'}</p>
  `
  showDetailDialog.value = true
}

const handleTabChange = (tabName: string) => {
  activeTab.value = tabName
  if (tabName === 'vaccine' && vaccines.value.length === 0) {
    loadVaccines()
  } else if (tabName === 'disease' && diseases.value.length === 0) {
    loadDiseases()
  } else if (tabName === 'drug' && drugs.value.length === 0) {
    loadDrugs()
  }
}

const getSeverityVariant = (severity: string) => {
  const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    '轻度': 'default',
    '中度': 'secondary',
    '重度': 'destructive'
  }
  return variants[severity] || 'secondary'
}
</script>
