// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/adoption-pets/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElCard, ElCol, ElDialog, ElForm, ElFormItem, ElImage, ElInput, ElInputNumber, ElOption, ElPagination, ElRow, ElSelect, ElSwitch, ElTable, ElTableColumn, ElTag } from '@/migration/compat/element'
import { ref, reactive, onMounted } from '@/migration/compat'
import { ElMessage, ElMessageBox } from '@/migration/compat/element'
import { Plus, Search, RefreshCw } from '@/migration/compat/icons'
import {
  adminGetAdoptionPets,
  adminCreateAdoptionPet,
  adminUpdateAdoptionPet,
  adminDeleteAdoptionPet,
  adminUpdateAdoptionPetStatus,
} from '@/api/adoption'
import type { AdoptionPet } from '@/api/adoption'
import './index.migrated.css'
import { defineOptions } from '@/migration/compat'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
defineOptions({ name: 'AdminAdoptionPets' })

const loading = ref(false)
const submitting = ref(false)
const petList = ref<AdoptionPet[]>([])
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)
const dialogVisible = ref(false)
const editingId = ref<number | null>(null)

const filters = reactive({
  keyword: '',
  type: '',
  status: '',
})

const form = reactive({
  name: '',
  type: 'cat' as AdoptionPet['type'],
  breed: '',
  age: 0,
  gender: 'male' as AdoptionPet['gender'],
  image: '',
  imagesText: '',
  description: '',
  adoptionRequirements: '',
  healthStatus: '',
  vaccinationStatus: '',
  sterilized: false,
  location: '',
  contactPhone: '',
  status: 'available' as AdoptionPet['status'],
  personality: '',
  specialNeeds: '',
  story: '',
})

const typeLabels: Record<string, string> = {
  cat: '猫',
  dog: '狗',
  other: '其他',
}

const genderLabels: Record<string, string> = {
  male: '公',
  female: '母',
}

const statusLabels: Record<string, string> = {
  available: '可领养',
  pending: '审核中',
  adopted: '已领养',
  offline: '已下架',
}

const statusTypes: Record<string, 'success' | 'warning' | 'info' | 'danger'> = {
  available: 'success',
  pending: 'warning',
  adopted: 'info',
  offline: 'danger',
}

const fetchPets = async () => {
  loading.value = true
  try {
    const res = await adminGetAdoptionPets({
      keyword: filters.keyword.trim() || undefined,
      type: filters.type || undefined,
      status: filters.status || undefined,
      page: currentPage.value,
      pageSize: pageSize.value,
    })
    petList.value = res?.data || []
    total.value = res?.total || 0
  } catch {
    ElMessage.error('获取领养宠物列表失败')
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

const handlePageChange = (page: number) => {
  currentPage.value = page
  fetchPets()
}

const handleSizeChange = () => {
  currentPage.value = 1
  fetchPets()
}

const resetFilters = () => {
  filters.keyword = ''
  filters.type = ''
  filters.status = ''
  currentPage.value = 1
  fetchPets()
}

const resetForm = () => {
  editingId.value = null
  form.name = ''
  form.type = 'cat'
  form.breed = ''
  form.age = 0
  form.gender = 'male'
  form.image = ''
  form.imagesText = ''
  form.description = ''
  form.adoptionRequirements = ''
  form.healthStatus = ''
  form.vaccinationStatus = ''
  form.sterilized = false
  form.location = ''
  form.contactPhone = ''
  form.status = 'available'
  form.personality = ''
  form.specialNeeds = ''
  form.story = ''
}

const openCreateDialog = () => {
  resetForm()
  dialogVisible.value = true
}

const openEditDialog = (pet: AdoptionPet) => {
  resetForm()
  editingId.value = pet.id
  form.name = pet.name
  form.type = pet.type
  form.breed = pet.breed || ''
  form.age = pet.age || 0
  form.gender = pet.gender || 'male'
  form.image = pet.image || ''
  form.imagesText = (pet.images || []).join('\n')
  form.description = pet.description || ''
  form.adoptionRequirements = pet.adoptionRequirements || ''
  form.healthStatus = pet.healthStatus || ''
  form.vaccinationStatus = pet.vaccinationStatus || ''
  form.sterilized = Boolean(pet.sterilized)
  form.location = pet.location || ''
  form.contactPhone = pet.contactPhone || ''
  form.status = pet.status
  form.personality = pet.personality || ''
  form.specialNeeds = pet.specialNeeds || ''
  form.story = pet.story || ''
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (!form.name.trim()) {
    ElMessage.warning('请输入宠物名称')
    return
  }
  const images = form.imagesText
    .split(/[\n,]/)
    .map(item => item.trim())
    .filter(Boolean)

  const payload = {
    name: form.name.trim(),
    type: form.type,
    breed: form.breed.trim(),
    age: form.age,
    gender: form.gender,
    image: form.image.trim(),
    images,
    description: form.description.trim(),
    adoptionRequirements: form.adoptionRequirements.trim(),
    healthStatus: form.healthStatus.trim(),
    vaccinationStatus: form.vaccinationStatus.trim(),
    sterilized: form.sterilized,
    location: form.location.trim(),
    contactPhone: form.contactPhone.trim(),
    status: form.status,
    personality: form.personality.trim(),
    specialNeeds: form.specialNeeds.trim(),
    story: form.story.trim(),
  }

  submitting.value = true
  try {
    if (editingId.value) {
      await adminUpdateAdoptionPet(editingId.value, payload)
      ElMessage.success('领养宠物更新成功')
    } else {
      await adminCreateAdoptionPet(payload)
      ElMessage.success('领养宠物创建成功')
    }
    dialogVisible.value = false
    fetchPets()
  } catch {
    ElMessage.error(editingId.value ? '更新领养宠物失败' : '创建领养宠物失败')
  } finally {
    submitting.value = false
  }
}

const handleToggleStatus = async (pet: AdoptionPet) => {
  const nextStatus = pet.status === 'available' ? 'offline' : 'available'
  const actionLabel = nextStatus === 'offline' ? '下架' : '上架'
  try {
    await ElMessageBox.confirm(`确认${actionLabel}“${pet.name}”吗？`, '提示', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: nextStatus === 'offline' ? 'warning' : 'info',
    })
    await adminUpdateAdoptionPetStatus(pet.id, nextStatus)
    ElMessage.success(`${actionLabel}成功`)
    fetchPets()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(`${actionLabel}失败`)
    }
  }
}

const handleDelete = async (pet: AdoptionPet) => {
  try {
    await ElMessageBox.confirm(`确认删除“${pet.name}”吗？该操作不可恢复。`, '删除确认', {
      confirmButtonText: '删除',
      cancelButtonText: '取消',
      type: 'warning',
    })
    await adminDeleteAdoptionPet(pet.id)
    ElMessage.success('删除成功')
    if (petList.value.length === 1 && currentPage.value > 1) {
      currentPage.value -= 1
    }
    fetchPets()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

onMounted(() => {
  fetchPets()
})

    return { __jsx: () => (
<div className={"vs-4c3mk adoption-pets-page"}><div className={"page-header"}><div ><h1 className={"page-title"}>领养宠物管理</h1>
<p className={"page-subtitle"}>维护领养宠物资料、上下架状态和领养展示信息</p></div>
<ElButton type={"primary"} icon={Plus} onClick={openCreateDialog}>新增领养宠物</ElButton></div>
<ElCard className={"filter-card"}><ElForm inline={true}><ElFormItem label={"关键词"}><ElInput modelValue={filters.keyword} onUpdate={(v) => { filters.keyword = v }} placeholder={"名称/品种/描述"} clearable={true} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></ElFormItem>
<ElFormItem label={"类型"}><ElSelect modelValue={filters.type} onUpdate={(v) => { filters.type = v }} placeholder={"全部类型"} clearable={true} onChange={handleSearch} style={["width: 140px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElOption label={"猫"} value={"cat"} />
<ElOption label={"狗"} value={"dog"} />
<ElOption label={"其他"} value={"other"} /></ElSelect></ElFormItem>
<ElFormItem label={"状态"}><ElSelect modelValue={filters.status} onUpdate={(v) => { filters.status = v }} placeholder={"全部状态"} clearable={true} onChange={handleSearch} style={["width: 140px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElOption label={"可领养"} value={"available"} />
<ElOption label={"审核中"} value={"pending"} />
<ElOption label={"已领养"} value={"adopted"} />
<ElOption label={"已下架"} value={"offline"} /></ElSelect></ElFormItem>
<ElFormItem ><ElButton type={"primary"} icon={Search} onClick={handleSearch}>查询</ElButton>
<ElButton icon={RefreshCw} onClick={resetFilters}>重置</ElButton></ElFormItem></ElForm></ElCard>
<ElCard ><ElTable loading={loading.value} data={petList.value} border={true}><ElTableColumn label={"图片"} width={"90"} vSlotDefault={({ row }) => (<>{row.image ? (<ElImage className={"pet-thumb"} src={row.image} fit={"cover"} previewSrcList={[row.image]} />) : (<span className={"empty-text"}>无</span>)}
null</>)} />
<ElTableColumn prop={"name"} label={"名称"} min-width={"120"} />
<ElTableColumn label={"类型"} width={"80"} vSlotDefault={({ row }) => (<>{typeLabels[row.type] || row.type}</>)} />
<ElTableColumn prop={"breed"} label={"品种"} min-width={"100"} />
<ElTableColumn prop={"age"} label={"年龄"} width={"70"} vSlotDefault={({ row }) => (<>{row.age}
岁</>)} />
<ElTableColumn label={"性别"} width={"70"} vSlotDefault={({ row }) => (<>{genderLabels[row.gender] || '-'}</>)} />
<ElTableColumn prop={"location"} label={"位置"} min-width={"100"} />
<ElTableColumn label={"状态"} width={"100"} vSlotDefault={({ row }) => (<><ElTag type={statusTypes[row.status] || 'info'}>{statusLabels[row.status] || row.status}</ElTag></>)} />
<ElTableColumn label={"图片数量"} width={"90"} vSlotDefault={({ row }) => (<>{row.images?.length || 0}</>)} />
<ElTableColumn label={"操作"} width={"220"} fixed={"right"} vSlotDefault={({ row }) => (<><ElButton link={true} type={"primary"} onClick={(e) => { openEditDialog(row) }}>编辑</ElButton>
<ElButton link={true} type={"warning"} onClick={(e) => { handleToggleStatus(row) }}>{row.status === 'available' ? '下架' : '上架'}</ElButton>
<ElButton link={true} type={"danger"} onClick={(e) => { handleDelete(row) }}>删除</ElButton></>)} /></ElTable>
<div className={"pagination-container"}><ElPagination currentPage={currentPage.value} onUpdateCurrentPage={(v) => { currentPage.value = v }} pageSize={pageSize.value} onUpdatePageSize={(v) => { pageSize.value = v }} pageSizes={[10, 20, 50]} total={total.value} layout={"total, sizes, prev, pager, next, jumper"} onCurrentChange={handlePageChange} onSizeChange={handleSizeChange} /></div></ElCard>
<ElDialog modelValue={dialogVisible.value} onUpdate={(v) => { dialogVisible.value = v }} title={editingId.value ? '编辑领养宠物' : '新增领养宠物'} width={"760px"} destroy-on-close={true} vSlotFooter={() => (<><ElButton onClick={(e) => { dialogVisible.value = false }}>取消</ElButton>
<ElButton type={"primary"} loading={submitting.value} onClick={handleSubmit}>保存</ElButton></>)}><ElForm model={form} label-width={"100px"}><ElRow gutter={16}><ElCol span={12}><ElFormItem label={"名称"} required={true}><ElInput modelValue={form.name} onUpdate={(v) => { form.name = v }} maxLength={"100"} placeholder={"请输入宠物名称"} /></ElFormItem></ElCol>
<ElCol span={12}><ElFormItem label={"类型"} required={true}><ElSelect modelValue={form.type} onUpdate={(v) => { form.type = v }} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElOption label={"猫"} value={"cat"} />
<ElOption label={"狗"} value={"dog"} />
<ElOption label={"其他"} value={"other"} /></ElSelect></ElFormItem></ElCol>
<ElCol span={12}><ElFormItem label={"品种"}><ElInput modelValue={form.breed} onUpdate={(v) => { form.breed = v }} maxLength={"100"} placeholder={"请输入品种"} /></ElFormItem></ElCol>
<ElCol span={12}><ElFormItem label={"性别"}><ElSelect modelValue={form.gender} onUpdate={(v) => { form.gender = v }} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElOption label={"公"} value={"male"} />
<ElOption label={"母"} value={"female"} /></ElSelect></ElFormItem></ElCol>
<ElCol span={12}><ElFormItem label={"年龄"}><ElInputNumber modelValue={form.age} onUpdate={(v) => { form.age = v }} min={0} max={50} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElFormItem></ElCol>
<ElCol span={12}><ElFormItem label={"状态"}><ElSelect modelValue={form.status} onUpdate={(v) => { form.status = v }} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElOption label={"可领养"} value={"available"} />
<ElOption label={"审核中"} value={"pending"} />
<ElOption label={"已领养"} value={"adopted"} />
<ElOption label={"已下架"} value={"offline"} /></ElSelect></ElFormItem></ElCol>
<ElCol span={12}><ElFormItem label={"位置"}><ElInput modelValue={form.location} onUpdate={(v) => { form.location = v }} maxLength={"255"} placeholder={"所在城市或区域"} /></ElFormItem></ElCol>
<ElCol span={12}><ElFormItem label={"联系电话"}><ElInput modelValue={form.contactPhone} onUpdate={(v) => { form.contactPhone = v }} maxLength={"50"} placeholder={"送养人联系电话"} /></ElFormItem></ElCol>
<ElCol span={12}><ElFormItem label={"主图 URL"}><ElInput modelValue={form.image} onUpdate={(v) => { form.image = v }} placeholder={"例如 /uploads/adoption/a.png"} /></ElFormItem></ElCol>
<ElCol span={12}><ElFormItem label={"是否绝育"}><ElSwitch modelValue={form.sterilized} onUpdate={(v) => { form.sterilized = v }} /></ElFormItem></ElCol>
<ElCol span={24}><ElFormItem label={"图片列表"}><ElInput modelValue={form.imagesText} onUpdate={(v) => { form.imagesText = v }} type={"textarea"} rows={2} placeholder={"每行或逗号分隔一个图片 URL"} /></ElFormItem></ElCol>
<ElCol span={24}><ElFormItem label={"描述"}><ElInput modelValue={form.description} onUpdate={(v) => { form.description = v }} type={"textarea"} rows={2} placeholder={"宠物简介"} /></ElFormItem></ElCol>
<ElCol span={24}><ElFormItem label={"领养要求"}><ElInput modelValue={form.adoptionRequirements} onUpdate={(v) => { form.adoptionRequirements = v }} type={"textarea"} rows={2} placeholder={"领养条件"} /></ElFormItem></ElCol>
<ElCol span={12}><ElFormItem label={"健康状态"}><ElInput modelValue={form.healthStatus} onUpdate={(v) => { form.healthStatus = v }} maxLength={"255"} placeholder={"例如 良好"} /></ElFormItem></ElCol>
<ElCol span={12}><ElFormItem label={"疫苗情况"}><ElInput modelValue={form.vaccinationStatus} onUpdate={(v) => { form.vaccinationStatus = v }} maxLength={"255"} placeholder={"例如 已接种"} /></ElFormItem></ElCol>
<ElCol span={12}><ElFormItem label={"性格特点"}><ElInput modelValue={form.personality} onUpdate={(v) => { form.personality = v }} maxLength={"255"} placeholder={"例如 亲人、活泼"} /></ElFormItem></ElCol>
<ElCol span={12}><ElFormItem label={"特殊需求"}><ElInput modelValue={form.specialNeeds} onUpdate={(v) => { form.specialNeeds = v }} maxLength={"500"} placeholder={"无则留空"} /></ElFormItem></ElCol>
<ElCol span={24}><ElFormItem label={"宠物故事"}><ElInput modelValue={form.story} onUpdate={(v) => { form.story = v }} type={"textarea"} rows={2} placeholder={"宠物故事或救助背景"} /></ElFormItem></ElCol></ElRow></ElForm></ElDialog></div>
    ) }
  })
  return __vm.__jsx()
}
