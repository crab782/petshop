import { useCallback, useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Edit, MapPin, Plus, Search, Star, Trash2 } from 'lucide-react'
import {
  addAddress,
  deleteAddress,
  getAddresses,
  setDefaultAddress,
  updateAddress,
  type Address,
} from '@/api/user'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Checkbox } from '@/components/ui/Checkbox'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { cn } from '@/lib/utils'

interface AddressForm {
  contactName: string
  phone: string
  province: string
  city: string
  district: string
  detailAddress: string
  isDefault: boolean
}

type FormErrors = Partial<Record<keyof AddressForm, string>>

const emptyForm: AddressForm = {
  contactName: '',
  phone: '',
  province: '',
  city: '',
  district: '',
  detailAddress: '',
  isDefault: false,
}

const provinceOptions = ['北京市', '上海市', '广东省', '浙江省', '江苏省', '四川省', '湖北省', '湖南省', '河南省', '山东省']

const cityOptions: Record<string, string[]> = {
  北京市: ['北京市'],
  上海市: ['上海市'],
  广东省: ['广州市', '深圳市', '佛山市', '东莞市'],
  浙江省: ['杭州市', '宁波市', '温州市', '嘉兴市'],
  江苏省: ['南京市', '苏州市', '无锡市'],
  四川省: ['成都市', '绵阳市'],
  湖北省: ['武汉市'],
  湖南省: ['长沙市'],
  河南省: ['郑州市'],
  山东省: ['济南市', '青岛市'],
}

const districtOptions: Record<string, string[]> = {
  北京市: ['东城区', '西城区', '朝阳区', '海淀区'],
  上海市: ['黄浦区', '徐汇区', '静安区', '浦东新区'],
  广州市: ['天河区', '白云区', '越秀区', '海珠区', '番禺区'],
  深圳市: ['福田区', '南山区', '宝安区', '龙岗区'],
  佛山市: ['禅城区', '南海区'],
  东莞市: ['莞城区', '南城区'],
  杭州市: ['西湖区', '上城区', '拱墅区', '滨江区'],
  宁波市: ['海曙区', '江北区'],
  温州市: ['鹿城区', '龙湾区'],
  嘉兴市: ['南湖区', '秀洲区'],
  南京市: ['玄武区', '秦淮区', '鼓楼区'],
  苏州市: ['姑苏区', '工业园区', '高新区'],
  无锡市: ['梁溪区', '新吴区'],
  成都市: ['锦江区', '青羊区', '武侯区', '高新区'],
  绵阳市: ['涪城区', '游仙区'],
  武汉市: ['江汉区', '武昌区', '洪山区'],
  长沙市: ['芙蓉区', '天心区', '岳麓区'],
  郑州市: ['金水区', '二七区', '中原区'],
  济南市: ['历下区', '市中区', '槐荫区'],
  青岛市: ['市南区', '市北区', '崂山区'],
}

const formatFullAddress = (address: Address) =>
  `${address.province || ''}${address.city || ''}${address.district || ''}${address.detailAddress || ''}`

const AddressesPage = () => {
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [addressList, setAddressList] = useState<Address[]>([])
  const [keyword, setKeyword] = useState('')

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [form, setForm] = useState<AddressForm>(emptyForm)
  const [errors, setErrors] = useState<FormErrors>({})

  const [deleteTarget, setDeleteTarget] = useState<Address | null>(null)
  const [deleting, setDeleting] = useState(false)

  const fetchAddresses = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getAddresses()
      setAddressList(Array.isArray(res) ? res : [])
    } catch (error) {
      console.error('获取地址列表失败:', error)
      toast.error('获取地址列表失败，请稍后重试')
      setAddressList([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void fetchAddresses()
  }, [fetchAddresses])

  const filteredList = useMemo(() => {
    if (!keyword.trim()) return addressList
    const kw = keyword.trim().toLowerCase()
    return addressList.filter(
      (item) =>
        (item.contactName || '').toLowerCase().includes(kw) ||
        (item.phone || '').includes(kw) ||
        formatFullAddress(item).toLowerCase().includes(kw)
    )
  }, [addressList, keyword])

  const cityList = form.province ? cityOptions[form.province] || [] : []
  const districtList = form.city ? districtOptions[form.city] || [] : []

  const openAddDialog = () => {
    setEditingId(null)
    setForm(emptyForm)
    setErrors({})
    setDialogOpen(true)
  }

  const openEditDialog = (row: Address) => {
    setEditingId(row.id ?? null)
    setForm({
      contactName: row.contactName || '',
      phone: row.phone || '',
      province: row.province || '',
      city: row.city || '',
      district: row.district || '',
      detailAddress: row.detailAddress || '',
      isDefault: Boolean(row.isDefault),
    })
    setErrors({})
    setDialogOpen(true)
  }

  const validateForm = () => {
    const nextErrors: FormErrors = {}
    if (!form.contactName.trim()) {
      nextErrors.contactName = '请输入收货人姓名'
    } else if (form.contactName.trim().length < 2 || form.contactName.trim().length > 20) {
      nextErrors.contactName = '姓名长度在 2 到 20 个字符'
    }
    if (!form.phone.trim()) {
      nextErrors.phone = '请输入联系电话'
    } else if (!/^1[3-9]\d{9}$/.test(form.phone.trim())) {
      nextErrors.phone = '请输入正确的手机号'
    }
    if (!form.province) nextErrors.province = '请选择省份'
    if (!form.city) nextErrors.city = '请选择城市'
    if (!form.district) nextErrors.district = '请选择区县'
    if (!form.detailAddress.trim()) {
      nextErrors.detailAddress = '请输入详细地址'
    } else if (form.detailAddress.trim().length < 5 || form.detailAddress.trim().length > 100) {
      nextErrors.detailAddress = '详细地址长度在 5 到 100 个字符'
    }
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return
    setSaving(true)
    try {
      const payload = {
        contactName: form.contactName.trim(),
        phone: form.phone.trim(),
        province: form.province,
        city: form.city,
        district: form.district,
        detailAddress: form.detailAddress.trim(),
        isDefault: form.isDefault,
      }
      if (editingId) {
        const original = addressList.find((item) => item.id === editingId)
        await updateAddress(editingId, payload)
        if (form.isDefault && !original?.isDefault) {
          await setDefaultAddress(editingId)
        }
        toast.success('修改地址成功')
      } else {
        await addAddress(payload)
        toast.success('添加地址成功')
      }
      setDialogOpen(false)
      await fetchAddresses()
    } catch (error) {
      console.error('保存地址失败:', error)
      toast.error(editingId ? '修改地址失败，请稍后重试' : '添加地址失败，请稍后重试')
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteConfirm = async () => {
    if (!deleteTarget?.id) return
    setDeleting(true)
    try {
      await deleteAddress(deleteTarget.id)
      toast.success('删除成功')
      setDeleteTarget(null)
      await fetchAddresses()
    } catch (error) {
      console.error('删除地址失败:', error)
      toast.error('删除地址失败，请稍后重试')
    } finally {
      setDeleting(false)
    }
  }

  const handleSetDefault = async (row: Address) => {
    if (!row.id) return
    if (row.isDefault) {
      toast.info('该地址已是默认地址')
      return
    }
    try {
      await setDefaultAddress(row.id)
      toast.success('已设为默认地址')
      await fetchAddresses()
    } catch (error) {
      console.error('设置默认地址失败:', error)
      toast.error('设置默认地址失败，请稍后重试')
    }
  }

  return (
    <div className="addresses-page mx-auto max-w-[1200px] p-5">
      <Card>
        <CardHeader className="border-b">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-bold">收货地址管理</CardTitle>
            <Button onClick={openAddDialog}>
              <Plus className="mr-2 h-4 w-4" />
              添加新地址
            </Button>
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                className="w-[300px] pl-9"
                placeholder="搜索收货人、电话或地址"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
              />
            </div>
            <span className="text-sm text-gray-500">共 {filteredList.length} 个地址</span>
          </div>

          {loading ? (
            <div className="flex min-h-[200px] items-center justify-center">
              <div className="flex items-center gap-2 text-gray-500">
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                加载中...
              </div>
            </div>
          ) : filteredList.length === 0 ? (
            <div className="flex min-h-[200px] flex-col items-center justify-center gap-4">
              <div className="text-center text-gray-400">
                <MapPin className="mx-auto mb-2 h-12 w-12" />
                <p>{addressList.length === 0 ? '暂无收货地址' : '未找到匹配的地址'}</p>
              </div>
              {addressList.length === 0 && <Button onClick={openAddDialog}>添加地址</Button>}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-[repeat(auto-fill,minmax(350px,1fr))]">
              {filteredList.map((item) => (
                <div
                  key={item.id}
                  className={cn(
                    'relative rounded-lg border-2 p-4 transition-all hover:-translate-y-0.5 hover:shadow-md',
                    item.isDefault
                      ? 'border-green-500 bg-gradient-to-r from-green-50 to-white'
                      : 'border-transparent bg-gray-50'
                  )}
                >
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-col gap-2.5">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="text-base font-bold text-gray-800">{item.contactName}</span>
                        <span className="text-sm text-gray-600">{item.phone}</span>
                        {item.isDefault && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
                            <Star className="h-3 w-3" />
                            默认
                          </span>
                        )}
                      </div>
                      <div className="flex items-start gap-1 text-sm text-gray-600">
                        <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-gray-400" />
                        <span>{formatFullAddress(item)}</span>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2 border-t border-gray-200 pt-3">
                      <Button variant="outline" size="sm" onClick={() => openEditDialog(item)}>
                        <Edit className="mr-1 h-4 w-4" />
                        编辑
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="border-red-300 text-red-600 hover:bg-red-50"
                        onClick={() => setDeleteTarget(item)}
                      >
                        <Trash2 className="mr-1 h-4 w-4" />
                        删除
                      </Button>
                      {!item.isDefault && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-yellow-300 text-yellow-600 hover:bg-yellow-50"
                          onClick={() => handleSetDefault(item)}
                        >
                          <Star className="mr-1 h-4 w-4" />
                          设为默认
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open)
          if (!open) setErrors({})
        }}
      >
        <DialogContent className="max-w-[550px]">
          <DialogHeader>
            <DialogTitle>{editingId ? '编辑地址' : '添加地址'}</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-4 py-4">
            <div className="flex flex-col gap-1.5">
              <Label>
                收货人 <span className="text-red-500">*</span>
              </Label>
              <Input
                placeholder="请输入收货人姓名"
                maxLength={20}
                value={form.contactName}
                className={cn(errors.contactName && 'border-red-500')}
                onChange={(e) => setForm({ ...form, contactName: e.target.value })}
              />
              {errors.contactName && <span className="text-xs text-red-500">{errors.contactName}</span>}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>
                联系电话 <span className="text-red-500">*</span>
              </Label>
              <Input
                placeholder="请输入联系电话"
                maxLength={11}
                value={form.phone}
                className={cn(errors.phone && 'border-red-500')}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
              {errors.phone && <span className="text-xs text-red-500">{errors.phone}</span>}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>
                省份 <span className="text-red-500">*</span>
              </Label>
              <Select
                value={form.province || undefined}
                onValueChange={(value) =>
                  setForm({ ...form, province: value, city: '', district: '' })
                }
              >
                <SelectTrigger className={cn(errors.province && 'border-red-500')}>
                  <SelectValue placeholder="请选择省份" />
                </SelectTrigger>
                <SelectContent>
                  {provinceOptions.map((item) => (
                    <SelectItem key={item} value={item}>
                      {item}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.province && <span className="text-xs text-red-500">{errors.province}</span>}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>
                城市 <span className="text-red-500">*</span>
              </Label>
              <Select
                disabled={!form.province}
                value={form.city || undefined}
                onValueChange={(value) => setForm({ ...form, city: value, district: '' })}
              >
                <SelectTrigger className={cn(errors.city && 'border-red-500')}>
                  <SelectValue placeholder="请选择城市" />
                </SelectTrigger>
                <SelectContent>
                  {cityList.map((item) => (
                    <SelectItem key={item} value={item}>
                      {item}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.city && <span className="text-xs text-red-500">{errors.city}</span>}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>
                区县 <span className="text-red-500">*</span>
              </Label>
              <Select
                disabled={!form.city}
                value={form.district || undefined}
                onValueChange={(value) => setForm({ ...form, district: value })}
              >
                <SelectTrigger className={cn(errors.district && 'border-red-500')}>
                  <SelectValue placeholder="请选择区县" />
                </SelectTrigger>
                <SelectContent>
                  {districtList.map((item) => (
                    <SelectItem key={item} value={item}>
                      {item}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.district && <span className="text-xs text-red-500">{errors.district}</span>}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>
                详细地址 <span className="text-red-500">*</span>
              </Label>
              <Textarea
                placeholder="请输入详细地址（如街道、楼栋、门牌号等）"
                maxLength={100}
                rows={3}
                value={form.detailAddress}
                className={cn('resize-none', errors.detailAddress && 'border-red-500')}
                onChange={(e) => setForm({ ...form, detailAddress: e.target.value })}
              />
              <div className="flex justify-between">
                {errors.detailAddress ? (
                  <span className="text-xs text-red-500">{errors.detailAddress}</span>
                ) : (
                  <span />
                )}
                <span className="ml-auto text-xs text-gray-400">{form.detailAddress.length}/100</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                id="address-is-default"
                checked={form.isDefault}
                onCheckedChange={(checked) => setForm({ ...form, isDefault: checked === true })}
              />
              <Label htmlFor="address-is-default" className="cursor-pointer">
                设为默认地址
              </Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              取消
            </Button>
            <Button loading={saving} onClick={handleSubmit}>
              保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent className="max-w-[400px]">
          <DialogHeader>
            <DialogTitle>删除地址</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-gray-600">
            确定要删除收货人「{deleteTarget?.contactName}」的地址吗？删除后无法恢复。
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              取消
            </Button>
            <Button variant="destructive" loading={deleting} onClick={handleDeleteConfirm}>
              确定删除
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default AddressesPage
