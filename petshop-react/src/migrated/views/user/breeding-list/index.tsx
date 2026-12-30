// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/breeding-list/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElCard, ElCol, ElCompat, ElEmpty, ElForm, ElFormItem, ElIcon, ElImage, ElInput, ElOption, ElPagination, ElRow, ElSelect, ElSlider, ElTag } from '@/migration/compat/element'
import { ref, computed, onMounted } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { Search, Star } from '@/migration/compat/icons'
import { toast } from 'sonner'
import './index.migrated.css'
import { ElMessage } from '@/migration/compat/element'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
interface BreedingPet {
  id: number
  name: string
  type: 'cat' | 'dog' | 'other'
  breed: string
  age: number
  gender: 'male' | 'female'
  image: string
  images?: string[]
  bloodline: string
  bloodlineCertificate: boolean
  studFee: number
  location: string
  contactPhone: string
  merchantId: number
  merchantName: string
  description: string
  achievements?: string
  offspringCount?: number
  healthChecks: string[]
  status: 'available' | 'unavailable'
  createdAt: string
}

const router = useRouter()
const petList = ref<BreedingPet[]>([])
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(8)
const total = ref(0)

const searchKeyword = ref('')
const petTypeFilter = ref<'all' | 'cat' | 'dog' | 'other'>('all')
const genderFilter = ref<'all' | 'male' | 'female'>('all')
const breedFilter = ref('all')
const priceRange = ref<[number, number]>([0, 10000])
const ageRange = ref<[number, number]>([0, 10])

const showFilterPanel = ref(false)

const filteredAndSortedList = computed(() => {
  let list = [...petList.value]

  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    list = list.filter(pet =>
      pet.name.toLowerCase().includes(keyword) ||
      pet.breed.toLowerCase().includes(keyword) ||
      pet.description.toLowerCase().includes(keyword) ||
      pet.merchantName.toLowerCase().includes(keyword)
    )
  }

  if (petTypeFilter.value !== 'all') {
    list = list.filter(pet => pet.type === petTypeFilter.value)
  }

  if (genderFilter.value !== 'all') {
    list = list.filter(pet => pet.gender === genderFilter.value)
  }

  if (breedFilter.value !== 'all') {
    list = list.filter(pet => pet.breed === breedFilter.value)
  }

  list = list.filter(pet => {
    return pet.age >= ageRange.value[0] && pet.age <= ageRange.value[1]
  })

  list = list.filter(pet => {
    return pet.studFee >= priceRange.value[0] && pet.studFee <= priceRange.value[1]
  })

  return list
})

const paginatedList = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  total.value = filteredAndSortedList.value.length
  return filteredAndSortedList.value.slice(start, end)
})

const fetchPets = async () => {
  loading.value = true
  try {
    const res = await fetch('/api/breeding/pets')
    const data = await res.json()
    petList.value = data.data || data || []
  } catch {
    ElMessage.error('获取配对列表失败')
    petList.value = []
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
}

const handlePageChange = (page: number) => {
  currentPage.value = page
}

const resetFilters = () => {
  searchKeyword.value = ''
  petTypeFilter.value = 'all'
  genderFilter.value = 'all'
  breedFilter.value = 'all'
  priceRange.value = [0, 10000]
  ageRange.value = [0, 10]
  currentPage.value = 1
}

const handleViewDetail = (id: number) => {
  router.push(`/user/breeding/${id}`)
}

const handleViewMerchant = (merchantId: number) => {
  router.push(`/user/merchant/${merchantId}`)
}

const getTypeLabel = (type: string) => {
  const labels: Record<string, string> = {
    cat: '🐱 猫',
    dog: '🐶 狗',
    other: '🐹 其他'
  }
  return labels[type] || type
}

const getGenderLabel = (gender: string) => {
  return gender === 'male' ? '种公' : '种母'
}

const getTypeIcon = (type: string) => {
  const icons: Record<string, string> = {
    cat: '🐱',
    dog: '🐶',
    other: '🐹'
  }
  return icons[type] || '🐾'
}

const uniqueBreeds = computed(() => {
  const breeds = new Set(petList.value.map(pet => pet.breed))
  return Array.from(breeds)
})

onMounted(() => {
  fetchPets()
})

    return { __jsx: () => (
<div className={"vs-adpfjw breeding-list-page"}><div className={"page-header"}><h1 className={"page-title"}>宠物配对/借配服务</h1>
<div className={"header-actions"}><ElButton type={showFilterPanel.value ? 'primary' : 'default'} icon={Search} onClick={(e) => { showFilterPanel.value = !showFilterPanel.value }}>{showFilterPanel.value ? '收起筛选' : '高级筛选'}</ElButton></div></div>
{showFilterPanel.value ? (<ElCard className={"filter-card"}><ElForm className={"filter-form"} label-width={"80px"}><ElRow gutter={20}><ElCol xs={24} sm={12} md={8}><ElFormItem label={"关键词"}><ElInput modelValue={searchKeyword.value} onUpdate={(v) => { searchKeyword.value = v }} placeholder={"搜索宠物名称、品种、商家"} clearable={true} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} vSlotAppend={() => (<><ElButton icon={Search} onClick={handleSearch} /></>)} /></ElFormItem></ElCol>
<ElCol xs={24} sm={12} md={8}><ElFormItem label={"宠物类型"}><ElSelect modelValue={petTypeFilter.value} onUpdate={(v) => { petTypeFilter.value = v }} placeholder={"请选择类型"} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElOption label={"全部"} value={"all"} />
<ElOption label={"猫"} value={"cat"} />
<ElOption label={"狗"} value={"dog"} />
<ElOption label={"其他"} value={"other"} /></ElSelect></ElFormItem></ElCol>
<ElCol xs={24} sm={12} md={8}><ElFormItem label={"性别"}><ElSelect modelValue={genderFilter.value} onUpdate={(v) => { genderFilter.value = v }} placeholder={"请选择性别"} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElOption label={"全部"} value={"all"} />
<ElOption label={"种公"} value={"male"} />
<ElOption label={"种母"} value={"female"} /></ElSelect></ElFormItem></ElCol>
<ElCol xs={24} sm={12} md={8}><ElFormItem label={"品种"}><ElSelect modelValue={breedFilter.value} onUpdate={(v) => { breedFilter.value = v }} placeholder={"请选择品种"} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElOption label={"全部"} value={"all"} />
{(uniqueBreeds.value)?.map((breed) => (<ElOption key={breed} label={breed} value={breed} />))}</ElSelect></ElFormItem></ElCol>
<ElCol xs={24} sm={12} md={8}><ElFormItem label={"价格区间"}><ElSlider modelValue={priceRange.value} onUpdate={(v) => { priceRange.value = v }} range={true} min={0} max={10000} step={100} formatTooltip={(val: number) => `¥${val}`} /></ElFormItem></ElCol>
<ElCol xs={24} sm={12} md={8}><ElFormItem label={"年龄范围"}><ElSlider modelValue={ageRange.value} onUpdate={(v) => { ageRange.value = v }} range={true} min={0} max={10} step={1} formatTooltip={(val: number) => `${val}岁`} /></ElFormItem></ElCol>
<ElCol xs={24} sm={12} md={8}><ElFormItem label={" "}><ElButton onClick={resetFilters}>重置筛选</ElButton></ElFormItem></ElCol></ElRow></ElForm></ElCard>) : null}
<div className={"result-info"}><span >共找到 
<strong >{total.value}</strong>
 只种宠</span></div>
<div className={"pets-content"} loading={loading.value}>{paginatedList.value?.length === 0 && !loading.value ? (<ElEmpty description={"暂无配对宠物"} />) : (<><ElRow gutter={20}>{(paginatedList.value)?.map((pet) => (<ElCol key={pet.id} xs={24} sm={12} md={8} lg={6}><ElCard className={"pet-card"} shadow={"hover"}><div className={"pet-image-wrapper"}><ElImage className={"card-image"} src={pet.image || 'https://placeholder.com/300x300'} fit={"cover"} />
<div className={"type-badge"}>{getTypeIcon(pet.type)}</div>
<ElTag className={"gender-tag"} type={pet.gender === 'male' ? 'primary' : 'danger'} size={"small"}>{getGenderLabel(pet.gender)}</ElTag></div>
<div className={"pet-info"}><h3 className={"pet-name"}>{pet.name}</h3>
<p className={"pet-breed"}>{pet.breed}</p>
<p className={"merchant-name"} onClick={(e) => { e.stopPropagation(); handleViewMerchant(pet.merchantId) }}>{pet.merchantName}</p>
<div className={"pet-meta"}><div className={"meta-item"}><span className={"meta-label"}>年龄</span>
<span className={"meta-value"}>{pet.age}
岁</span></div>
<div className={"meta-item"}><span className={"meta-label"}>位置</span>
<span className={"meta-value"}>{pet.location}</span></div></div>
<div className={"pet-tags"}>{pet.bloodlineCertificate ? (<ElTag type={"success"} size={"small"}> 血统证书 </ElTag>) : null}
<ElTag type={"primary"} size={"small"}>{pet.offspringCount || 0}
后代 </ElTag></div>
{pet.achievements ? (<div className={"achievements"}><ElIcon className={"achievement-icon"}><ElCompat __tag="Love"></ElCompat></ElIcon>
<span className={"achievements-text"}>{pet.achievements}</span></div>) : null}
<div className={"price-row"}><span className={"price-label"}>配种费用</span>
<span className={"price-value"}>¥
{pet.studFee}</span></div>
<ElButton className={"breeding-button"} type={"primary"} disabled={pet.status !== 'available'} onClick={(e) => { handleViewDetail(pet.id) }}>{pet.status === 'available' ? '预约配对' : '查看详情'}</ElButton></div></ElCard></ElCol>))}</ElRow>
<div className={"pagination-container"}><ElPagination currentPage={currentPage.value} onUpdateCurrentPage={(v) => { currentPage.value = v }} pageSize={pageSize.value} onUpdatePageSize={(v) => { pageSize.value = v }} pageSizes={[8, 16, 24, 32]} total={total.value} layout={"total, sizes, prev, pager, next, jumper"} onCurrentChange={handlePageChange} onSizeChange={(e) => { currentPage.value = 1 }} /></div></>)}
<><ElRow gutter={20}>{(paginatedList.value)?.map((pet) => (<ElCol key={pet.id} xs={24} sm={12} md={8} lg={6}><ElCard className={"pet-card"} shadow={"hover"}><div className={"pet-image-wrapper"}><ElImage className={"card-image"} src={pet.image || 'https://placeholder.com/300x300'} fit={"cover"} />
<div className={"type-badge"}>{getTypeIcon(pet.type)}</div>
<ElTag className={"gender-tag"} type={pet.gender === 'male' ? 'primary' : 'danger'} size={"small"}>{getGenderLabel(pet.gender)}</ElTag></div>
<div className={"pet-info"}><h3 className={"pet-name"}>{pet.name}</h3>
<p className={"pet-breed"}>{pet.breed}</p>
<p className={"merchant-name"} onClick={(e) => { e.stopPropagation(); handleViewMerchant(pet.merchantId) }}>{pet.merchantName}</p>
<div className={"pet-meta"}><div className={"meta-item"}><span className={"meta-label"}>年龄</span>
<span className={"meta-value"}>{pet.age}
岁</span></div>
<div className={"meta-item"}><span className={"meta-label"}>位置</span>
<span className={"meta-value"}>{pet.location}</span></div></div>
<div className={"pet-tags"}>{pet.bloodlineCertificate ? (<ElTag type={"success"} size={"small"}> 血统证书 </ElTag>) : null}
<ElTag type={"primary"} size={"small"}>{pet.offspringCount || 0}
后代 </ElTag></div>
{pet.achievements ? (<div className={"achievements"}><ElIcon className={"achievement-icon"}><ElCompat __tag="Love"></ElCompat></ElIcon>
<span className={"achievements-text"}>{pet.achievements}</span></div>) : null}
<div className={"price-row"}><span className={"price-label"}>配种费用</span>
<span className={"price-value"}>¥
{pet.studFee}</span></div>
<ElButton className={"breeding-button"} type={"primary"} disabled={pet.status !== 'available'} onClick={(e) => { handleViewDetail(pet.id) }}>{pet.status === 'available' ? '预约配对' : '查看详情'}</ElButton></div></ElCard></ElCol>))}</ElRow>
<div className={"pagination-container"}><ElPagination currentPage={currentPage.value} onUpdateCurrentPage={(v) => { currentPage.value = v }} pageSize={pageSize.value} onUpdatePageSize={(v) => { pageSize.value = v }} pageSizes={[8, 16, 24, 32]} total={total.value} layout={"total, sizes, prev, pager, next, jumper"} onCurrentChange={handlePageChange} onSizeChange={(e) => { currentPage.value = 1 }} /></div></></div></div>
    ) }
  })
  return __vm.__jsx()
}
