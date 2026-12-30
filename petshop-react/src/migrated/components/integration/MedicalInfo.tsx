// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/integration/MedicalInfo.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive } from '@/migration/compat'
import { toast } from 'sonner'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import axios from 'axios'

export const MedicalInfo = MedicalInfoPage
export default function MedicalInfoPage() {
  const __vm = useCompatSetup(() => {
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

    return { __jsx: () => (
<div className={"vs-zcxomi p-5"}><div className={"flex border-b mb-5"}>{(tabs)?.map((tab) => (<button key={tab.name} onClick={(e) => { handleTabChange(tab.name) }} className={cn("", [
          'px-4 py-2 text-sm font-medium border-b-2 transition-colors',
          activeTab.value === tab.name
            ? 'border-primary text-primary'
            : 'border-transparent text-muted-foreground hover:text-foreground'
        ])}>{tab.label}</button>))}</div>
{activeTab.value === 'vaccine' ? (<div ><div className={"flex items-center gap-4 mb-5"}><Select value={vaccineFilter.petType} onValueChange={(v) => { vaccineFilter.petType = v }}><SelectTrigger className={"w-40"}><SelectValue placeholder={"选择宠物类型"} /></SelectTrigger>
<SelectContent ><SelectItem value={"dog"}>狗</SelectItem>
<SelectItem value={"cat"}>猫</SelectItem>
<SelectItem value={"other"}>其他</SelectItem></SelectContent></Select>
<Input className={"w-48"} value={vaccineFilter.age ?? ''} onChange={(e) => { vaccineFilter.age = e.target?.value ?? e }} placeholder={"宠物年龄（月）"} />
<Button onClick={loadVaccines}>查询</Button></div>
<table className={"w-full bg-white rounded-lg"}><thead ><tr className={"border-b"}><th className={"text-left py-3 px-4"}>疫苗名称</th>
<th className={"text-left py-3 px-4"}>疫苗类型</th>
<th className={"text-left py-3 px-4"}>接种年龄</th>
<th className={"text-left py-3 px-4"}>接种间隔</th>
<th className={"text-left py-3 px-4"}>说明</th>
<th className={"text-left py-3 px-4"}>操作</th></tr></thead>
<tbody >{(vaccines.value)?.map((vaccine) => (<tr className={"border-b"} key={vaccine.name}><td className={"py-3 px-4"}>{vaccine.name}</td>
<td className={"py-3 px-4"}>{vaccine.type}</td>
<td className={"py-3 px-4"}>{vaccine.age}</td>
<td className={"py-3 px-4"}>{vaccine.interval}</td>
<td className={"py-3 px-4"}>{vaccine.description}</td>
<td className={"py-3 px-4"}><Button variant={"link"} onClick={(e) => { showVaccineDetail(vaccine) }}>详情</Button></td></tr>))}</tbody></table></div>) : null}
{activeTab.value === 'disease' ? (<div ><div className={"flex items-center gap-4 mb-5"}><Input className={"w-64"} value={diseaseFilter.keyword ?? ''} onChange={(e) => { diseaseFilter.keyword = e.target?.value ?? e }} placeholder={"搜索疾病关键词"} />
<Select value={diseaseFilter.petType} onValueChange={(v) => { diseaseFilter.petType = v }}><SelectTrigger className={"w-40"}><SelectValue placeholder={"选择宠物类型"} /></SelectTrigger>
<SelectContent ><SelectItem value={"dog"}>狗</SelectItem>
<SelectItem value={"cat"}>猫</SelectItem></SelectContent></Select>
<Button onClick={loadDiseases}>查询</Button></div>
<table className={"w-full bg-white rounded-lg"}><thead ><tr className={"border-b"}><th className={"text-left py-3 px-4"}>疾病名称</th>
<th className={"text-left py-3 px-4"}>疾病类型</th>
<th className={"text-left py-3 px-4"}>主要症状</th>
<th className={"text-left py-3 px-4"}>严重程度</th>
<th className={"text-left py-3 px-4"}>操作</th></tr></thead>
<tbody >{(diseases.value)?.map((disease) => (<tr className={"border-b"} key={disease.name}><td className={"py-3 px-4"}>{disease.name}</td>
<td className={"py-3 px-4"}>{disease.category}</td>
<td className={"py-3 px-4"}>{disease.symptoms}</td>
<td className={"py-3 px-4"}><Badge variant={getSeverityVariant(disease.severity)}>{disease.severity}</Badge></td>
<td className={"py-3 px-4"}><Button variant={"link"} onClick={(e) => { showDiseaseDetail(disease) }}>详情</Button></td></tr>))}</tbody></table></div>) : null}
{activeTab.value === 'drug' ? (<div ><div className={"flex items-center gap-4 mb-5"}><Input className={"w-64"} value={drugFilter.keyword ?? ''} onChange={(e) => { drugFilter.keyword = e.target?.value ?? e }} placeholder={"搜索药品关键词"} />
<Select value={drugFilter.category} onValueChange={(v) => { drugFilter.category = v }}><SelectTrigger className={"w-40"}><SelectValue placeholder={"选择药品分类"} /></SelectTrigger>
<SelectContent ><SelectItem value={"antibiotic"}>抗生素</SelectItem>
<SelectItem value={"painkiller"}>止痛药</SelectItem>
<SelectItem value={"vitamin"}>维生素</SelectItem>
<SelectItem value={"other"}>其他</SelectItem></SelectContent></Select>
<Button onClick={loadDrugs}>查询</Button></div>
<table className={"w-full bg-white rounded-lg"}><thead ><tr className={"border-b"}><th className={"text-left py-3 px-4"}>药品名称</th>
<th className={"text-left py-3 px-4"}>药品分类</th>
<th className={"text-left py-3 px-4"}>用法用量</th>
<th className={"text-left py-3 px-4"}>参考价格</th>
<th className={"text-left py-3 px-4"}>操作</th></tr></thead>
<tbody >{(drugs.value)?.map((drug) => (<tr className={"border-b"} key={drug.name}><td className={"py-3 px-4"}>{drug.name}</td>
<td className={"py-3 px-4"}>{drug.category}</td>
<td className={"py-3 px-4"}>{drug.usage}</td>
<td className={"py-3 px-4"}>¥
{drug.price}</td>
<td className={"py-3 px-4"}><Button variant={"link"} onClick={(e) => { showDrugDetail(drug) }}>详情</Button></td></tr>))}</tbody></table></div>) : null}
{activeTab.value === 'advice' ? (<div ><Card className={"max-w-xl"}><CardContent className={"pt-6"}><div className={"space-y-4"}><div className={"space-y-2"}><Label >宠物类型</Label>
<Select value={adviceForm.petType} onValueChange={(v) => { adviceForm.petType = v }}><SelectTrigger ><SelectValue placeholder={"选择宠物类型"} /></SelectTrigger>
<SelectContent ><SelectItem value={"dog"}>狗</SelectItem>
<SelectItem value={"cat"}>猫</SelectItem></SelectContent></Select></div>
<div className={"space-y-2"}><Label >宠物年龄</Label>
<Input value={adviceForm.petAge ?? ''} onChange={(e) => { adviceForm.petAge = e.target?.value ?? e }} placeholder={"输入宠物年龄（月）"} /></div>
<div className={"space-y-2"}><Label >症状描述</Label>
<textarea className={"w-full px-3 py-2 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-primary"} value={adviceForm.symptoms ?? ''} onChange={(e) => { adviceForm.symptoms = e.target.value }} rows={"4"} placeholder={"请详细描述宠物的症状"} /></div>
<Button disabled={adviceLoading.value} onClick={getMedicalAdvice}>{adviceLoading.value ? '获取中...' : '获取建议'}</Button></div>
{medicalAdvice.value ? (<div className={"mt-8 p-5 bg-muted rounded-lg"}><h4 className={"font-medium mb-4"}>医疗建议</h4>
<div className={"space-y-3"}><p ><strong >可能疾病：</strong>
{medicalAdvice.value?.possibleDiseases}</p>
<p ><strong >建议措施：</strong>
{medicalAdvice.value?.suggestions}</p>
<p ><strong >注意事项：</strong>
{medicalAdvice.value?.precautions}</p>
{medicalAdvice.value?.recommendedVaccines ? (<p ><strong >推荐疫苗：</strong>
{medicalAdvice.value?.recommendedVaccines}</p>) : null}</div></div>) : null}</CardContent></Card></div>) : null}
<Dialog open={showDetailDialog.value} onOpenChange={(e) => { showDetailDialog.value = e }}><DialogContent className={"max-w-lg"}><DialogHeader ><DialogTitle >{detailTitle.value}</DialogTitle></DialogHeader>
<div className={"leading-relaxed"} /></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
