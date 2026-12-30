// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/addresses/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, computed, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Search, Plus, Edit, Trash2, Star, MapPin } from '@/migration/compat/icons'
import { getAddresses, addAddress, updateAddress, deleteAddress, setDefaultAddress, type Address } from '@/api/user'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { Select } from '@/components/ui/select'
import { SelectTrigger } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select'
import { SelectItem } from '@/components/ui/select'
import { SelectValue } from '@/components/ui/select'
import { Dialog } from '@/components/ui/dialog'
import { DialogContent } from '@/components/ui/dialog'
import { DialogHeader } from '@/components/ui/dialog'
import { DialogTitle } from '@/components/ui/dialog'
import { DialogFooter } from '@/components/ui/dialog'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const loading = ref(false)
const addressList = ref<Address[]>([])
const dialogVisible = ref(false)
const dialogTitle = ref('添加地址')
const editingId = ref<number | null>(null)
const searchKeyword = ref('')

const addressForm = reactive({
  contactName: '',
  phone: '',
  province: '',
  city: '',
  district: '',
  detailAddress: '',
  isDefault: false
})

const formErrors = reactive({
  contactName: '',
  phone: '',
  province: '',
  city: '',
  district: '',
  detailAddress: ''
})

const provinceOptions = [
  { value: '北京市', label: '北京市' },
  { value: '上海市', label: '上海市' },
  { value: '广东省', label: '广东省' },
  { value: '浙江省', label: '浙江省' },
  { value: '江苏省', label: '江苏省' },
  { value: '四川省', label: '四川省' },
  { value: '湖北省', label: '湖北省' },
  { value: '湖南省', label: '湖南省' },
  { value: '河南省', label: '河南省' },
  { value: '山东省', label: '山东省' }
]

const cityOptions: Record<string, { value: string; label: string }[]> = {
  '北京市': [{ value: '北京市', label: '北京市' }],
  '上海市': [{ value: '上海市', label: '上海市' }],
  '广东省': [
    { value: '广州市', label: '广州市' },
    { value: '深圳市', label: '深圳市' },
    { value: '佛山市', label: '佛山市' },
    { value: '东莞市', label: '东莞市' }
  ],
  '浙江省': [
    { value: '杭州市', label: '杭州市' },
    { value: '宁波市', label: '宁波市' },
    { value: '温州市', label: '温州市' },
    { value: '嘉兴市', label: '嘉兴市' }
  ],
  '江苏省': [
    { value: '南京市', label: '南京市' },
    { value: '苏州市', label: '苏州市' },
    { value: '无锡市', label: '无锡市' }
  ],
  '四川省': [
    { value: '成都市', label: '成都市' },
    { value: '绵阳市', label: '绵阳市' }
  ],
  '湖北省': [{ value: '武汉市', label: '武汉市' }],
  '湖南省': [{ value: '长沙市', label: '长沙市' }],
  '河南省': [{ value: '郑州市', label: '郑州市' }],
  '山东省': [
    { value: '济南市', label: '济南市' },
    { value: '青岛市', label: '青岛市' }
  ]
}

const districtOptions: Record<string, { value: string; label: string }[]> = {
  '广州市': [
    { value: '天河区', label: '天河区' },
    { value: '白云区', label: '白云区' },
    { value: '越秀区', label: '越秀区' },
    { value: '海珠区', label: '海珠区' },
    { value: '番禺区', label: '番禺区' }
  ],
  '深圳市': [
    { value: '福田区', label: '福田区' },
    { value: '南山区', label: '南山区' },
    { value: '宝安区', label: '宝安区' },
    { value: '龙岗区', label: '龙岗区' }
  ],
  '杭州市': [
    { value: '西湖区', label: '西湖区' },
    { value: '上城区', label: '上城区' },
    { value: '拱墅区', label: '拱墅区' },
    { value: '滨江区', label: '滨江区' }
  ],
  '成都市': [
    { value: '锦江区', label: '锦江区' },
    { value: '青羊区', label: '青羊区' },
    { value: '武侯区', label: '武侯区' },
    { value: '高新区', label: '高新区' }
  ],
  '武汉市': [
    { value: '江汉区', label: '江汉区' },
    { value: '武昌区', label: '武昌区' },
    { value: '洪山区', label: '洪山区' }
  ],
  '南京市': [
    { value: '玄武区', label: '玄武区' },
    { value: '秦淮区', label: '秦淮区' },
    { value: '鼓楼区', label: '鼓楼区' }
  ],
  '苏州市': [
    { value: '姑苏区', label: '姑苏区' },
    { value: '工业园区', label: '工业园区' },
    { value: '高新区', label: '高新区' }
  ],
  '长沙市': [
    { value: '芙蓉区', label: '芙蓉区' },
    { value: '天心区', label: '天心区' },
    { value: '岳麓区', label: '岳麓区' }
  ],
  '郑州市': [
    { value: '金水区', label: '金水区' },
    { value: '二七区', label: '二七区' },
    { value: '中原区', label: '中原区' }
  ],
  '济南市': [
    { value: '历下区', label: '历下区' },
    { value: '市中区', label: '市中区' },
    { value: '槐荫区', label: '槐荫区' }
  ],
  '青岛市': [
    { value: '市南区', label: '市南区' },
    { value: '市北区', label: '市北区' },
    { value: '崂山区', label: '崂山区' }
  ],
  '北京市': [{ value: '东城区', label: '东城区' }, { value: '西城区', label: '西城区' }, { value: '朝阳区', label: '朝阳区' }],
  '上海市': [{ value: '黄浦区', label: '黄浦区' }, { value: '徐汇区', label: '徐汇区' }, { value: '静安区', label: '静安区' }],
  '佛山市': [{ value: '禅城区', label: '禅城区' }, { value: '南海区', label: '南海区' }],
  '东莞市': [{ value: '莞城区', label: '莞城区' }, { value: '南城区', label: '南城区' }],
  '宁波市': [{ value: '海曙区', label: '海曙区' }, { value: '江北区', label: '江北区' }],
  '温州市': [{ value: '鹿城区', label: '鹿城区' }, { value: '龙湾区', label: '龙湾区' }],
  '嘉兴市': [{ value: '南湖区', label: '南湖区' }, { value: '秀洲区', label: '秀洲区' }],
  '无锡市': [{ value: '梁溪区', label: '梁溪区' }, { value: '新吴区', label: '新吴区' }],
  '绵阳市': [{ value: '涪城区', label: '涪城区' }, { value: '游仙区', label: '游仙区' }]
}

const selectedProvince = ref('')
const selectedCity = ref('')

const currentCityOptions = ref<{ value: string; label: string }[]>([])
const currentDistrictOptions = ref<{ value: string; label: string }[]>([])

const filteredAddressList = computed(() => {
  if (!searchKeyword.value) {
    return addressList.value
  }
  const keyword = searchKeyword.value.toLowerCase()
  return addressList.value.filter(item =>
    item.contactName.toLowerCase().includes(keyword) ||
    item.phone.includes(keyword) ||
    getFullAddress(item).toLowerCase().includes(keyword)
  )
})

const handleProvinceChange = (value: string) => {
  selectedProvince.value = value
  selectedCity.value = ''
  addressForm.city = ''
  addressForm.district = ''
  currentCityOptions.value = cityOptions[value] || []
  currentDistrictOptions.value = []
}

const handleCityChange = (value: string) => {
  selectedCity.value = value
  addressForm.district = ''
  currentDistrictOptions.value = districtOptions[value] || []
}

const fetchAddresses = async () => {
  loading.value = true
  try {
    const res = await getAddresses()
    addressList.value = res || []
  } catch (error) {
    console.error('获取地址列表失败:', error)
    toast.error('获取地址列表失败，请稍后重试')
  } finally {
    loading.value = false
  }
}

const openAddDialog = () => {
  dialogTitle.value = '添加地址'
  editingId.value = null
  resetForm()
  dialogVisible.value = true
}

const openEditDialog = (row: Address) => {
  dialogTitle.value = '编辑地址'
  editingId.value = row.id ?? null
  addressForm.contactName = row.contactName
  addressForm.phone = row.phone
  addressForm.province = row.province
  addressForm.city = row.city
  addressForm.district = row.district
  addressForm.detailAddress = row.detailAddress
  addressForm.isDefault = row.isDefault
  selectedProvince.value = row.province
  selectedCity.value = row.city
  currentCityOptions.value = cityOptions[row.province] || []
  currentDistrictOptions.value = districtOptions[row.city] || []
  dialogVisible.value = true
}

const resetForm = () => {
  addressForm.contactName = ''
  addressForm.phone = ''
  addressForm.province = ''
  addressForm.city = ''
  addressForm.district = ''
  addressForm.detailAddress = ''
  addressForm.isDefault = false
  selectedProvince.value = ''
  selectedCity.value = ''
  currentCityOptions.value = []
  currentDistrictOptions.value = []
  formErrors.contactName = ''
  formErrors.phone = ''
  formErrors.province = ''
  formErrors.city = ''
  formErrors.district = ''
  formErrors.detailAddress = ''
}

const validateForm = () => {
  let isValid = true
  formErrors.contactName = ''
  formErrors.phone = ''
  formErrors.province = ''
  formErrors.city = ''
  formErrors.district = ''
  formErrors.detailAddress = ''

  if (!addressForm.contactName.trim()) {
    formErrors.contactName = '请输入收货人姓名'
    isValid = false
  } else if (addressForm.contactName.length < 2 || addressForm.contactName.length > 20) {
    formErrors.contactName = '姓名长度在 2 到 20 个字符'
    isValid = false
  }

  if (!addressForm.phone.trim()) {
    formErrors.phone = '请输入联系电话'
    isValid = false
  } else if (!/^1[3-9]\d{9}$/.test(addressForm.phone)) {
    formErrors.phone = '请输入正确的手机号'
    isValid = false
  }

  if (!addressForm.province) {
    formErrors.province = '请选择省份'
    isValid = false
  }

  if (!addressForm.city) {
    formErrors.city = '请选择城市'
    isValid = false
  }

  if (!addressForm.district) {
    formErrors.district = '请选择区县'
    isValid = false
  }

  if (!addressForm.detailAddress.trim()) {
    formErrors.detailAddress = '请输入详细地址'
    isValid = false
  } else if (addressForm.detailAddress.length < 5 || addressForm.detailAddress.length > 100) {
    formErrors.detailAddress = '详细地址长度在 5 到 100 个字符'
    isValid = false
  }

  return isValid
}

const handleSubmit = async () => {
  if (!validateForm()) return

  try {
    loading.value = true
    if (editingId.value) {
      await updateAddress(editingId.value, addressForm)
      toast.success('修改地址成功')
    } else {
      await addAddress(addressForm as Omit<Address, 'id'>)
      toast.success('添加地址成功')
    }
    dialogVisible.value = false
    fetchAddresses()
  } catch (error) {
    console.error('保存地址失败:', error)
    toast.error(editingId.value ? '修改地址失败，请稍后重试' : '添加地址失败，请稍后重试')
  } finally {
    loading.value = false
  }
}

const handleDelete = async (row: Address) => {
  if (!confirm('确定要删除该地址吗？删除后无法恢复')) return
  
  try {
    await deleteAddress(row.id!)
    toast.success('删除成功')
    fetchAddresses()
  } catch (error) {
    console.error('删除地址失败:', error)
    toast.error('删除地址失败，请稍后重试')
  }
}

const handleSetDefault = async (row: Address) => {
  if (row.isDefault) {
    toast.info('该地址已是默认地址')
    return
  }
  try {
    await setDefaultAddress(row.id!)
    toast.success('已设为默认地址')
    fetchAddresses()
  } catch (error) {
    console.error('设置默认地址失败:', error)
    toast.error('设置默认地址失败，请稍后重试')
  }
}

const getFullAddress = (row: Address) => {
  return `${row.province}${row.city}${row.district}${row.detailAddress}`
}

const handleSearch = () => {
}

onMounted(() => {
  fetchAddresses()
})

    return { __jsx: () => (
<div className={"vs-s16ocf addresses-page p-5 max-w-[1200px] mx-auto"}><Card ><CardHeader className={"border-b"}><div className={"flex justify-between items-center"}><CardTitle className={"text-lg font-bold"}>收货地址管理</CardTitle>
<Button onClick={openAddDialog}><Plus className={"h-4 w-4 mr-2"} />
 添加新地址 </Button></div></CardHeader>
<CardContent className={"pt-6"}><div className={"flex justify-between items-center mb-5 flex-wrap gap-3"}><div className={"relative"}><Input className={"w-[300px] pl-9"} value={searchKeyword.value ?? ''} onChange={(e) => { searchKeyword.value = e.target?.value ?? e }} placeholder={"搜索收货人、电话或地址"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} />
<Search className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400"} /></div>
<span className={"text-sm text-gray-500"}> 共 
{filteredAddressList.value?.length}
 个地址 </span></div>
{loading.value ? (<div className={"min-h-[200px] flex items-center justify-center"}><div className={"flex items-center gap-2 text-gray-500"}><div className={"animate-spin h-5 w-5 border-2 border-primary border-t-transparent rounded-full"} />
 加载中... </div></div>) : ((filteredAddressList.value?.length === 0 ? (<div className={"min-h-[200px] flex flex-col items-center justify-center gap-4"}><div className={"text-gray-400 text-center"}><MapPin className={"h-12 w-12 mx-auto mb-2"} />
<p >暂无收货地址</p></div>
<Button onClick={openAddDialog}>添加地址</Button></div>) : (<div className={"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[repeat(auto-fill,minmax(350px,1fr))] gap-5"}>{(filteredAddressList.value)?.map((item) => (<div key={item.id} className={cn("", [
              'relative p-4 bg-white border-2 rounded-lg transition-all hover:-translate-y-0.5 hover:shadow-md',
              item.isDefault ? 'border-green-500 bg-gradient-to-r from-green-50 to-white' : 'border-transparent bg-gray-50'
            ])}><div className={"flex flex-col gap-4"}><div className={"flex flex-col gap-2.5"}><div className={"flex items-center gap-3 flex-wrap"}><span className={"text-base font-bold text-gray-800"}>{item.contactName}</span>
<span className={"text-sm text-gray-600"}>{item.phone}</span>
{item.isDefault ? (<span className={"inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium text-green-700 bg-green-100 rounded-full"}><Star className={"h-3 w-3"} />
 默认 </span>) : null}</div>
<div className={"flex items-start gap-1 text-sm text-gray-600"}><MapPin className={"h-4 w-4 mt-0.5 text-gray-400 flex-shrink-0"} />
<span >{getFullAddress(item)}</span></div></div>
<div className={"flex gap-2 pt-3 border-t border-gray-200 flex-wrap"}><Button variant={"outline"} size={"sm"} onClick={(e) => { openEditDialog(item) }}><Edit className={"h-4 w-4 mr-1"} />
 编辑 </Button>
<Button className={"text-red-600 border-red-300 hover:bg-red-50"} variant={"outline"} size={"sm"} onClick={(e) => { handleDelete(item) }}><Trash2 className={"h-4 w-4 mr-1"} />
 删除 </Button>
{!item.isDefault ? (<Button className={"text-yellow-600 border-yellow-300 hover:bg-yellow-50"} variant={"outline"} size={"sm"} onClick={(e) => { handleSetDefault(item) }}><Star className={"h-4 w-4 mr-1"} />
 设为默认 </Button>) : null}</div></div></div>))}</div>)))}
{filteredAddressList.value?.length === 0 ? (<div className={"min-h-[200px] flex flex-col items-center justify-center gap-4"}><div className={"text-gray-400 text-center"}><MapPin className={"h-12 w-12 mx-auto mb-2"} />
<p >暂无收货地址</p></div>
<Button onClick={openAddDialog}>添加地址</Button></div>) : (<div className={"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[repeat(auto-fill,minmax(350px,1fr))] gap-5"}>{(filteredAddressList.value)?.map((item) => (<div key={item.id} className={cn("", [
              'relative p-4 bg-white border-2 rounded-lg transition-all hover:-translate-y-0.5 hover:shadow-md',
              item.isDefault ? 'border-green-500 bg-gradient-to-r from-green-50 to-white' : 'border-transparent bg-gray-50'
            ])}><div className={"flex flex-col gap-4"}><div className={"flex flex-col gap-2.5"}><div className={"flex items-center gap-3 flex-wrap"}><span className={"text-base font-bold text-gray-800"}>{item.contactName}</span>
<span className={"text-sm text-gray-600"}>{item.phone}</span>
{item.isDefault ? (<span className={"inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium text-green-700 bg-green-100 rounded-full"}><Star className={"h-3 w-3"} />
 默认 </span>) : null}</div>
<div className={"flex items-start gap-1 text-sm text-gray-600"}><MapPin className={"h-4 w-4 mt-0.5 text-gray-400 flex-shrink-0"} />
<span >{getFullAddress(item)}</span></div></div>
<div className={"flex gap-2 pt-3 border-t border-gray-200 flex-wrap"}><Button variant={"outline"} size={"sm"} onClick={(e) => { openEditDialog(item) }}><Edit className={"h-4 w-4 mr-1"} />
 编辑 </Button>
<Button className={"text-red-600 border-red-300 hover:bg-red-50"} variant={"outline"} size={"sm"} onClick={(e) => { handleDelete(item) }}><Trash2 className={"h-4 w-4 mr-1"} />
 删除 </Button>
{!item.isDefault ? (<Button className={"text-yellow-600 border-yellow-300 hover:bg-yellow-50"} variant={"outline"} size={"sm"} onClick={(e) => { handleSetDefault(item) }}><Star className={"h-4 w-4 mr-1"} />
 设为默认 </Button>) : null}</div></div></div>))}</div>)}
null</CardContent></Card>
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }}><DialogContent className={"max-w-[550px]"} onClose={resetForm}><DialogHeader ><DialogTitle >{dialogTitle.value}</DialogTitle></DialogHeader>
<div className={"flex flex-col gap-4 py-4"}><div className={"flex flex-col gap-1.5"}><label className={"text-sm font-medium text-gray-700"}>收货人 
<span className={"text-red-500"}>*</span></label>
<Input value={addressForm.contactName ?? ''} onChange={(e) => { addressForm.contactName = e.target?.value ?? e }} placeholder={"请输入收货人姓名"} maxLength={"20"} className={cn("", formErrors.contactName ? 'border-red-500' : '')} />
{formErrors.contactName ? (<span className={"text-xs text-red-500"}>{formErrors.contactName}</span>) : null}</div>
<div className={"flex flex-col gap-1.5"}><label className={"text-sm font-medium text-gray-700"}>联系电话 
<span className={"text-red-500"}>*</span></label>
<Input value={addressForm.phone ?? ''} onChange={(e) => { addressForm.phone = e.target?.value ?? e }} placeholder={"请输入联系电话"} maxLength={"11"} className={cn("", formErrors.phone ? 'border-red-500' : '')} />
{formErrors.phone ? (<span className={"text-xs text-red-500"}>{formErrors.phone}</span>) : null}</div>
<div className={"flex flex-col gap-1.5"}><label className={"text-sm font-medium text-gray-700"}>省份 
<span className={"text-red-500"}>*</span></label>
<Select value={addressForm.province} onValueChange={(v) => { addressForm.province = v }} onValueChange={(v) => { handleProvinceChange }}><SelectTrigger className={cn("", formErrors.province ? 'border-red-500' : '')}><SelectValue placeholder={"请选择省份"} /></SelectTrigger>
<SelectContent >{(provinceOptions)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select>
{formErrors.province ? (<span className={"text-xs text-red-500"}>{formErrors.province}</span>) : null}</div>
<div className={"flex flex-col gap-1.5"}><label className={"text-sm font-medium text-gray-700"}>城市 
<span className={"text-red-500"}>*</span></label>
<Select value={addressForm.city} onValueChange={(v) => { addressForm.city = v }} disabled={!addressForm.province} onValueChange={(v) => { handleCityChange }}><SelectTrigger disabled={!addressForm.province} className={cn("", formErrors.city ? 'border-red-500' : '')}><SelectValue placeholder={"请选择城市"} /></SelectTrigger>
<SelectContent >{(currentCityOptions.value)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select>
{formErrors.city ? (<span className={"text-xs text-red-500"}>{formErrors.city}</span>) : null}</div>
<div className={"flex flex-col gap-1.5"}><label className={"text-sm font-medium text-gray-700"}>区县 
<span className={"text-red-500"}>*</span></label>
<Select value={addressForm.district} onValueChange={(v) => { addressForm.district = v }} disabled={!addressForm.city}><SelectTrigger disabled={!addressForm.city} className={cn("", formErrors.district ? 'border-red-500' : '')}><SelectValue placeholder={"请选择区县"} /></SelectTrigger>
<SelectContent >{(currentDistrictOptions.value)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select>
{formErrors.district ? (<span className={"text-xs text-red-500"}>{formErrors.district}</span>) : null}</div>
<div className={"flex flex-col gap-1.5"}><label className={"text-sm font-medium text-gray-700"}>详细地址 
<span className={"text-red-500"}>*</span></label>
<textarea value={addressForm.detailAddress ?? ''} onChange={(e) => { addressForm.detailAddress = e.target.value }} placeholder={"请输入详细地址（如街道、楼栋、门牌号等）"} maxLength={"100"} rows={"3"} className={cn("", [
                'flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none',
                formErrors.detailAddress ? 'border-red-500' : ''
              ])} />
<div className={"flex justify-between"}>{formErrors.detailAddress ? (<span className={"text-xs text-red-500"}>{formErrors.detailAddress}</span>) : null}
<span className={"text-xs text-gray-400 ml-auto"}>{addressForm.detailAddress.length}
/100</span></div></div>
<div className={"flex items-center gap-2"}><Checkbox modelValue={addressForm.isDefault} onUpdate={(v) => { addressForm.isDefault = v }} id={"isDefault"} />
<label className={"text-sm text-gray-700 cursor-pointer"} htmlFor={"isDefault"}>设为默认地址</label></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>取消</Button>
<Button onClick={handleSubmit}>保存</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
