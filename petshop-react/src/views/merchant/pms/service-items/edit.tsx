import { useRef } from 'react'
import React, { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, Upload, Sparkles, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Switch } from '@/components/ui/Switch'
import {
  getServiceItemDetail,
  createServiceItem,
  updateServiceItem,
  type ServiceItemCreateRequest,
  type ServiceItemUpdateRequest
} from '@/api/pms'

const serviceTypes = [
  { value: 'grooming', label: '美容洗护' },
  { value: 'medical', label: '医疗服务' },
  { value: 'boarding', label: '寄养服务' },
  { value: 'training', label: '训练服务' },
  { value: 'transportation', label: '出行服务' },
  { value: 'funeral', label: '殡葬服务' },
  { value: 'other', label: '其他服务' }
]

const unitOptions = [
  { value: '次', label: '次' },
  { value: '小时', label: '小时' },
  { value: '天', label: '天' },
  { value: '套餐', label: '套餐' }
]

const ServiceItemEditPage: React.FC = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const editIdParam = searchParams.get('id')
  const editId = Number(editIdParam)
  const hasValidEditId = !!editIdParam && Number.isFinite(editId) && editId > 0
  const isEdit = hasValidEditId

  const [formData, setFormData] = useState<ServiceItemCreateRequest & { id?: number; status?: 0 | 1 }>({
    name: '',
    code: '',
    description: '',
    type: 'other',
    duration: 60,
    price: 0,
    costPrice: 0,
    unit: '次',
    categoryId: undefined,
    icon: '',
    images: '',
    isPopular: 0,
    sortOrder: 0,
    status: 1
  })

  const [formErrors, setFormErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [imageUrl, setImageUrl] = useState('')

  const updateField = <K extends keyof typeof formData>(field: K, value: typeof formData[K]) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {}
    let isValid = true

    if (!formData.name) {
      errors.name = '请输入服务名称'
      isValid = false
    } else if (formData.name.length < 2 || formData.name.length > 100) {
      errors.name = '长度在 2 到 100 个字符'
      isValid = false
    }
    if (formData.price < 0) {
      errors.price = '价格必须大于等于 0'
      isValid = false
    }
    if (formData.duration < 1) {
      errors.duration = '时长必须大于 0'
      isValid = false
    }
    if (formData.code && formData.code.length > 50) {
      errors.code = '编码长度不能超过 50 个字符'
      isValid = false
    }

    setFormErrors(errors)
    return isValid
  }

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      const result = e.target?.result as string
      setImageUrl(result)
      updateField('images', result)
    }
    reader.readAsDataURL(file)
  }

  const handleImageRemove = () => {
    setImageUrl('')
    updateField('images', '')
  }

  const generateCode = () => {
    if (!formData.name) {
      toast.warning('请先输入服务名称')
      return
    }
    const prefix = formData.type ? formData.type.substring(0, 3).toUpperCase() : 'SVC'
    const timestamp = Date.now().toString().slice(-6)
    const random = Math.random().toString(36).substring(2, 5).toUpperCase()
    updateField('code', `${prefix}-${timestamp}-${random}`)
  }

  const handleSave = async () => {
    if (!validateForm()) return

    setLoading(true)
    try {
      const data = {
        ...formData,
        images: formData.images || undefined,
        icon: formData.icon || undefined,
        categoryId: formData.categoryId || undefined
      }

      if (isEdit && hasValidEditId) {
        await updateServiceItem(editId, data as ServiceItemUpdateRequest)
        toast.success('服务项目更新成功')
      } else {
        await createServiceItem(data as ServiceItemCreateRequest)
        toast.success('服务项目创建成功')
      }

      navigate('/merchant/pms/service-items')
    } catch (error) {
      toast.error(isEdit ? '更新服务项目失败' : '创建服务项目失败')
      console.error('保存服务项目失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = () => {
    navigate(-1)
  }

  const loadServiceItemDetail = async () => {
    if (!hasValidEditId) return

    setLoading(true)
    try {
      const detail = await getServiceItemDetail(editId)
      const raw = detail as any
      const data = raw?.data ?? raw
      if (!data) throw new Error('服务项目详情为空')
      setFormData({
        id: data.id,
        name: data.name,
        code: data.code || '',
        description: data.description || '',
        type: data.type || 'other',
        duration: data.duration,
        price: Number(data.price),
        costPrice: data.costPrice ? Number(data.costPrice) : 0,
        unit: data.unit || '次',
        categoryId: data.categoryId || undefined,
        icon: data.icon || '',
        images: data.images || '',
        isPopular: data.isPopular || 0,
        sortOrder: data.sortOrder || 0,
        status: data.status
      })

      if (data.images) {
        setImageUrl(data.images.split(',')[0])
      }
    } catch (error) {
      toast.error('获取服务项目详情失败')
      console.error('获取服务项目详情失败:', error)
    } finally {
      setLoading(false)
    }
  }
  const loadServiceItemDetailRef = useRef(loadServiceItemDetail)
  loadServiceItemDetailRef.current = loadServiceItemDetail

  useEffect(() => {
    if (hasValidEditId) {
      setFormData({ name: '', code: '', description: '', type: 'other', duration: 60, price: 0, costPrice: 0, unit: '次', categoryId: undefined, icon: '', images: '', isPopular: 0, sortOrder: 0, status: 1 })
      setImageUrl('')
      loadServiceItemDetailRef.current()
    } else {
      setFormData({ name: '', code: '', description: '', type: 'other', duration: 60, price: 0, costPrice: 0, unit: '次', categoryId: undefined, icon: '', images: '', isPopular: 0, sortOrder: 0, status: 1 })
      setImageUrl('')
    }
  }, [editId, hasValidEditId, loadServiceItemDetailRef])

  return (
    <div className="pms-service-item-edit p-6">
      <div className="flex justify-between items-center mb-5">
        <h2 className="text-xl font-semibold text-gray-900">{isEdit ? '编辑服务项目' : '添加服务项目'}</h2>
        <Button variant="outline" onClick={handleCancel}>
          <ArrowLeft className="h-4 w-4 mr-1" />
          返回列表
        </Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          {loading && !formData.name ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : (
            <form onSubmit={(e) => { e.preventDefault(); handleSave(); }} className="space-y-6">
              <div>
                <h3 className="text-base font-semibold text-gray-900 mb-4 pl-2.5 border-l-4 border-blue-500">基本信息</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">服务名称 <span className="text-red-500">*</span></label>
                    <Input
                      value={formData.name}
                      onChange={(e) => updateField('name', e.target.value)}
                      placeholder="请输入服务名称"
                      maxLength={100}
                      className={formErrors.name ? 'border-red-500' : ''}
                    />
                    {formErrors.name && <p className="text-xs text-red-500">{formErrors.name}</p>}
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">服务编码</label>
                    <div className="flex gap-2">
                      <Input
                        value={formData.code}
                        onChange={(e) => updateField('code', e.target.value)}
                        placeholder="请输入服务编码或点击生成"
                        maxLength={50}
                        className={`flex-1 ${formErrors.code ? 'border-red-500' : ''}`}
                      />
                      <Button variant="outline" type="button" onClick={generateCode}>
                        <Sparkles className="h-4 w-4 mr-1" />
                        生成编码
                      </Button>
                    </div>
                    {formErrors.code && <p className="text-xs text-red-500">{formErrors.code}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mt-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">服务类型 <span className="text-red-500">*</span></label>
                    <Select value={formData.type} onValueChange={(v) => updateField('type', v)}>
                      <SelectTrigger>
                        <SelectValue placeholder="请选择服务类型" />
                      </SelectTrigger>
                      <SelectContent>
                        {serviceTypes.map(item => (
                          <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">计量单位 <span className="text-red-500">*</span></label>
                    <Select value={formData.unit} onValueChange={(v) => updateField('unit', v)}>
                      <SelectTrigger>
                        <SelectValue placeholder="请选择计量单位" />
                      </SelectTrigger>
                      <SelectContent>
                        {unitOptions.map(item => (
                          <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2 mt-4">
                  <label className="text-sm font-medium text-gray-700">服务描述</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => updateField('description', e.target.value)}
                    placeholder="请输入服务描述"
                    maxLength={1000}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>

              <div>
                <h3 className="text-base font-semibold text-gray-900 mb-4 pl-2.5 border-l-4 border-blue-500">价格和时间</h3>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">服务价格 <span className="text-red-500">*</span></label>
                    <Input
                      value={formData.price}
                      onChange={(e) => updateField('price', Number(e.target.value))}
                      type="number"
                      min={0}
                      step={1}
                      className={formErrors.price ? 'border-red-500' : ''}
                    />
                    {formErrors.price && <p className="text-xs text-red-500">{formErrors.price}</p>}
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">成本价格</label>
                    <Input
                      value={formData.costPrice}
                      onChange={(e) => updateField('costPrice', Number(e.target.value))}
                      type="number"
                      min={0}
                      step={1}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">服务时长(分钟) <span className="text-red-500">*</span></label>
                    <Input
                      value={formData.duration}
                      onChange={(e) => updateField('duration', Number(e.target.value))}
                      type="number"
                      min={1}
                      step={5}
                      className={formErrors.duration ? 'border-red-500' : ''}
                    />
                    {formErrors.duration && <p className="text-xs text-red-500">{formErrors.duration}</p>}
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-base font-semibold text-gray-900 mb-4 pl-2.5 border-l-4 border-blue-500">图片和展示</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">服务图标</label>
                    <Input
                      value={formData.icon}
                      onChange={(e) => updateField('icon', e.target.value)}
                      placeholder="请输入图标 URL"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">服务图片</label>
                    <div className="flex items-center gap-4">
                      <label className="w-[200px] h-[150px] border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center cursor-pointer hover:border-blue-400 transition relative overflow-hidden">
                        <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                        {imageUrl ? (
                          <img src={imageUrl} alt="服务图片" className="w-full h-full object-cover rounded-lg" />
                        ) : (
                          <Upload className="h-12 w-12 text-gray-400" />
                        )}
                      </label>
                      {imageUrl && (
                        <Button variant="outline" size="sm" type="button" onClick={handleImageRemove}>
                          <X className="h-4 w-4 mr-1" />
                          移除
                        </Button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 mt-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">是否热门</label>
                    <div className="flex gap-4">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" value={1} checked={formData.isPopular === 1} onChange={() => updateField('isPopular', 1)} className="text-primary" />
                        <span className="text-sm text-gray-700">是</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" value={0} checked={formData.isPopular === 0} onChange={() => updateField('isPopular', 0)} className="text-primary" />
                        <span className="text-sm text-gray-700">否</span>
                      </label>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">状态</label>
                    <div className="flex items-center gap-2">
                      <Switch checked={formData.status === 1} onCheckedChange={(v) => updateField('status', v ? 1 : 0)} />
                      <span className="text-sm text-gray-600">{formData.status === 1 ? '启用' : '禁用'}</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">排序</label>
                    <Input
                      value={formData.sortOrder}
                      onChange={(e) => updateField('sortOrder', Number(e.target.value))}
                      type="number"
                      min={0}
                      step={1}
                      placeholder="数字越小越靠前"
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t">
                <Button className="bg-primary" disabled={loading} type="submit">
                  保存
                </Button>
                <Button variant="outline" type="button" onClick={handleCancel}>
                  取消
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default ServiceItemEditPage
