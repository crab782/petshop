// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/adoption-list/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElCard, ElCol, ElEmpty, ElForm, ElFormItem, ElImage, ElInput, ElOption, ElPagination, ElRow, ElSelect, ElSlider, ElTag } from '@/migration/compat/element'
import { ref, onMounted } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { Search } from '@/migration/compat/icons'
import { ElMessage } from '@/migration/compat/element'
import { getAdoptionPets } from '@/api/adoption'
import './index.migrated.css'
import { defineOptions } from '@/migration/compat'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
defineOptions({ name: 'UserAdoptionList' })

interface AdoptionPet {
  id: number
  name: string
  type: 'cat' | 'dog' | 'other'
  breed: string
  age: number
  gender: 'male' | 'female'
  image: string
  description: string
  adoptionRequirements: string
  healthStatus: string
  vaccinationStatus: string
  sterilized: boolean
  location: string
  contactPhone: string
  status: 'available' | 'adopted' | 'pending' | 'offline'
  createdAt: string
}

const router = useRouter()
const petList = ref<AdoptionPet[]>([])
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(8)
const total = ref(0)

const searchKeyword = ref('')
const petTypeFilter = ref<'all' | 'cat' | 'dog' | 'other'>('all')
const genderFilter = ref<'all' | 'male' | 'female'>('all')
const ageRange = ref<[number, number]>([0, 15])
const statusFilter = ref<'all' | 'available' | 'adopted'>('available')

const showFilterPanel = ref(false)

const fetchPets = async () => {
  loading.value = true
  try {
    const data = await getAdoptionPets({
      keyword: searchKeyword.value.trim() || undefined,
      type: petTypeFilter.value === 'all' ? undefined : petTypeFilter.value,
      gender: genderFilter.value === 'all' ? undefined : genderFilter.value,
      minAge: ageRange.value[0],
      maxAge: ageRange.value[1],
      status: statusFilter.value === 'all' ? undefined : statusFilter.value,
      page: currentPage.value,
      pageSize: pageSize.value
    })
    petList.value = data?.data || []
    total.value = data?.total || 0
  } catch {
    ElMessage.error('获取领养列表失败')
    petList.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  fetchPets()
}

const handleFilterChange = () => {
  currentPage.value = 1
  fetchPets()
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  fetchPets()
}

const handleSizeChange = () => {
  currentPage.value = 1
  fetchPets()
}

const resetFilters = () => {
  searchKeyword.value = ''
  petTypeFilter.value = 'all'
  genderFilter.value = 'all'
  ageRange.value = [0, 15]
  statusFilter.value = 'available'
  currentPage.value = 1
  fetchPets()
}

const handleViewDetail = (id: number) => {
  router.push(`/user/adoption/${id}`)
}

const getGenderLabel = (gender: string) => {
  return gender === 'male' ? '公' : '母'
}

const getTypeIcon = (type: string) => {
  const icons: Record<string, string> = {
    cat: '🐱',
    dog: '🐶',
    other: '🐹'
  }
  return icons[type] || '🐾'
}

onMounted(() => {
  fetchPets()
})

    return { __jsx: () => (
<div className={"vs-k0jjo2 adoption-list-page"}><div className={"page-header"}><h1 className={"page-title"}>宠物领养</h1>
<div className={"header-actions"}><ElButton type={showFilterPanel.value ? 'primary' : 'default'} icon={Search} onClick={(e) => { showFilterPanel.value = !showFilterPanel.value }}>{showFilterPanel.value ? '收起筛选' : '高级筛选'}</ElButton></div></div>
{showFilterPanel.value ? (<ElCard className={"filter-card"}><ElForm className={"filter-form"} label-width={"80px"}><ElRow gutter={20}><ElCol xs={24} sm={12} md={8}><ElFormItem label={"关键词"}><ElInput modelValue={searchKeyword.value} onUpdate={(v) => { searchKeyword.value = v }} placeholder={"搜索宠物名称、品种"} clearable={true} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} vSlotAppend={() => (<><ElButton icon={Search} onClick={handleSearch} /></>)} /></ElFormItem></ElCol>
<ElCol xs={24} sm={12} md={8}><ElFormItem label={"宠物类型"}><ElSelect modelValue={petTypeFilter.value} onUpdate={(v) => { petTypeFilter.value = v }} placeholder={"请选择类型"} onChange={handleFilterChange} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElOption label={"全部"} value={"all"} />
<ElOption label={"猫"} value={"cat"} />
<ElOption label={"狗"} value={"dog"} />
<ElOption label={"其他"} value={"other"} /></ElSelect></ElFormItem></ElCol>
<ElCol xs={24} sm={12} md={8}><ElFormItem label={"性别"}><ElSelect modelValue={genderFilter.value} onUpdate={(v) => { genderFilter.value = v }} placeholder={"请选择性别"} onChange={handleFilterChange} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElOption label={"全部"} value={"all"} />
<ElOption label={"公"} value={"male"} />
<ElOption label={"母"} value={"female"} /></ElSelect></ElFormItem></ElCol>
<ElCol xs={24} sm={12} md={8}><ElFormItem label={"年龄范围"}><ElSlider modelValue={ageRange.value} onUpdate={(v) => { ageRange.value = v }} range={true} min={0} max={15} step={1} formatTooltip={(val: number) => `${val}岁`} onChange={handleFilterChange} /></ElFormItem></ElCol>
<ElCol xs={24} sm={12} md={8}><ElFormItem label={"状态"}><ElSelect modelValue={statusFilter.value} onUpdate={(v) => { statusFilter.value = v }} placeholder={"请选择状态"} onChange={handleFilterChange} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElOption label={"可领养"} value={"available"} />
<ElOption label={"已领养"} value={"adopted"} />
<ElOption label={"全部"} value={"all"} /></ElSelect></ElFormItem></ElCol>
<ElCol xs={24} sm={12} md={8}><ElFormItem label={" "}><ElButton onClick={resetFilters}>重置筛选</ElButton></ElFormItem></ElCol></ElRow></ElForm></ElCard>) : null}
<div className={"result-info"}><span >共找到 
<strong >{total.value}</strong>
 只待领养宠物</span></div>
<div className={"pets-content"} loading={loading.value}>{petList.value?.length === 0 && !loading.value ? (<ElEmpty description={"暂无领养宠物"} />) : (<><ElRow gutter={20}>{(petList.value)?.map((pet) => (<ElCol key={pet.id} xs={24} sm={12} md={8} lg={6}><ElCard className={"pet-card"} shadow={"hover"}><div className={"pet-image-wrapper"}><ElImage className={"card-image"} src={pet.image || 'https://placeholder.com/300x300'} fit={"cover"} />
<div className={"type-badge"}>{getTypeIcon(pet.type)}</div>
{pet.status === 'available' ? (<ElTag className={"status-tag"} type={"success"} size={"small"}> 可领养 </ElTag>) : ((pet.status === 'pending' ? (<ElTag className={"status-tag"} type={"warning"} size={"small"}> 审核中 </ElTag>) : (<ElTag className={"status-tag"} type={"info"} size={"small"}> 已领养 </ElTag>)))}
{pet.status === 'pending' ? (<ElTag className={"status-tag"} type={"warning"} size={"small"}> 审核中 </ElTag>) : (<ElTag className={"status-tag"} type={"info"} size={"small"}> 已领养 </ElTag>)}
null</div>
<div className={"pet-info"}><h3 className={"pet-name"}>{pet.name}
 
<span className={"gender-badge"}>{getGenderLabel(pet.gender)}</span></h3>
<p className={"pet-breed"}>{pet.breed}</p>
<div className={"pet-meta"}><div className={"meta-item"}><span className={"meta-label"}>年龄</span>
<span className={"meta-value"}>{pet.age}
岁</span></div>
<div className={"meta-item"}><span className={"meta-label"}>位置</span>
<span className={"meta-value"}>{pet.location}</span></div></div>
<div className={"pet-tags"}><ElTag size={"small"} type={pet.sterilized ? 'success' : 'info'}>{pet.sterilized ? '已绝育' : '未绝育'}</ElTag>
<ElTag size={"small"} type={"success"}>已疫苗</ElTag></div>
<p className={"pet-description"}>{pet.description}</p>
<ElButton className={"adopt-button"} type={"primary"} disabled={pet.status !== 'available'} onClick={(e) => { handleViewDetail(pet.id) }}>{pet.status === 'available' ? '申请领养' : '查看详情'}</ElButton></div></ElCard></ElCol>))}</ElRow>
<div className={"pagination-container"}><ElPagination currentPage={currentPage.value} onUpdateCurrentPage={(v) => { currentPage.value = v }} pageSize={pageSize.value} onUpdatePageSize={(v) => { pageSize.value = v }} pageSizes={[8, 16, 24, 32]} total={total.value} layout={"total, sizes, prev, pager, next, jumper"} onCurrentChange={handlePageChange} onSizeChange={handleSizeChange} /></div></>)}
<><ElRow gutter={20}>{(petList.value)?.map((pet) => (<ElCol key={pet.id} xs={24} sm={12} md={8} lg={6}><ElCard className={"pet-card"} shadow={"hover"}><div className={"pet-image-wrapper"}><ElImage className={"card-image"} src={pet.image || 'https://placeholder.com/300x300'} fit={"cover"} />
<div className={"type-badge"}>{getTypeIcon(pet.type)}</div>
{pet.status === 'available' ? (<ElTag className={"status-tag"} type={"success"} size={"small"}> 可领养 </ElTag>) : ((pet.status === 'pending' ? (<ElTag className={"status-tag"} type={"warning"} size={"small"}> 审核中 </ElTag>) : (<ElTag className={"status-tag"} type={"info"} size={"small"}> 已领养 </ElTag>)))}
{pet.status === 'pending' ? (<ElTag className={"status-tag"} type={"warning"} size={"small"}> 审核中 </ElTag>) : (<ElTag className={"status-tag"} type={"info"} size={"small"}> 已领养 </ElTag>)}
null</div>
<div className={"pet-info"}><h3 className={"pet-name"}>{pet.name}
 
<span className={"gender-badge"}>{getGenderLabel(pet.gender)}</span></h3>
<p className={"pet-breed"}>{pet.breed}</p>
<div className={"pet-meta"}><div className={"meta-item"}><span className={"meta-label"}>年龄</span>
<span className={"meta-value"}>{pet.age}
岁</span></div>
<div className={"meta-item"}><span className={"meta-label"}>位置</span>
<span className={"meta-value"}>{pet.location}</span></div></div>
<div className={"pet-tags"}><ElTag size={"small"} type={pet.sterilized ? 'success' : 'info'}>{pet.sterilized ? '已绝育' : '未绝育'}</ElTag>
<ElTag size={"small"} type={"success"}>已疫苗</ElTag></div>
<p className={"pet-description"}>{pet.description}</p>
<ElButton className={"adopt-button"} type={"primary"} disabled={pet.status !== 'available'} onClick={(e) => { handleViewDetail(pet.id) }}>{pet.status === 'available' ? '申请领养' : '查看详情'}</ElButton></div></ElCard></ElCol>))}</ElRow>
<div className={"pagination-container"}><ElPagination currentPage={currentPage.value} onUpdateCurrentPage={(v) => { currentPage.value = v }} pageSize={pageSize.value} onUpdatePageSize={(v) => { pageSize.value = v }} pageSizes={[8, 16, 24, 32]} total={total.value} layout={"total, sizes, prev, pager, next, jumper"} onCurrentChange={handlePageChange} onSizeChange={handleSizeChange} /></div></></div></div>
    ) }
  })
  return __vm.__jsx()
}
