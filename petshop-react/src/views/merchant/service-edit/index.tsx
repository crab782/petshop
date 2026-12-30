import { useEffect, useState , useRef } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { addService, updateService, getServiceById, type MerchantService } from '@/api/merchant'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import styles from './index.module.css'

type ServiceType = NonNullable<MerchantService['serviceType']>

const serviceTypes: Array<{ value: ServiceType; label: string }> = [
  { value: 'grooming', label: '美容洗护' },
  { value: 'medical', label: '医疗服务' },
  { value: 'boarding', label: '寄养服务' },
  { value: 'training', label: '训练服务' },
  { value: 'transportation', label: '出行服务' },
  { value: 'funeral', label: '殡葬服务' },
  { value: 'other', label: '其他服务' },
]

interface ServiceFormData {
  name: string
  description: string
  price: number
  duration: number
  image: string
  serviceType: ServiceType
  maxCapacity: number
  availableCapacity: number
  distance: number
  requirements: string
  equipment: string
}

const initialFormData: ServiceFormData = {
  name: '',
  description: '',
  price: 0,
  duration: 0,
  image: '',
  serviceType: 'other',
  maxCapacity: 0,
  availableCapacity: 0,
  distance: 0,
  requirements: '',
  equipment: '',
}

const textareaClass =
  'flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50'

/** 对应 Vue views/merchant/service-edit/index.vue：商家服务新增/编辑表单 */
const MerchantServiceEdit = () => {
  const navigate = useNavigate()
  const params = useParams()
  const [searchParams] = useSearchParams()
  const idParam = params.id || searchParams.get('id')
  const parsedId = idParam ? Number(idParam) : null
  const serviceId = parsedId !== null && Number.isFinite(parsedId) && parsedId > 0 ? parsedId : null
  const isEdit = !!serviceId
  const pageTitle = isEdit ? '编辑服务' : '添加服务'

  const [formData, setFormData] = useState<ServiceFormData>(initialFormData)
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})
  const [fetchLoading, setFetchLoading] = useState(false)
  const [submitLoading, setSubmitLoading] = useState(false)

  const loading = fetchLoading || submitLoading
  const showCapacityFields = formData.serviceType === 'boarding'
  const showDistanceField = formData.serviceType === 'transportation'
  const showRequirementsField =
    formData.serviceType === 'boarding' ||
    formData.serviceType === 'transportation' ||
    formData.serviceType === 'training' ||
    formData.serviceType === 'funeral'
  const showEquipmentField =
    formData.serviceType === 'transportation' ||
    formData.serviceType === 'training' ||
    formData.serviceType === 'funeral'

  const fetchServiceData = async (targetId: number) => {
    setFetchLoading(true)
    try {
      const result = await getServiceById(targetId)
      if (result) {
        setFormData({
          name: result.name || '',
          description: result.description || '',
          price: result.price || 0,
          duration: result.duration || 0,
          image: result.image || '',
          serviceType: result.serviceType || 'other',
          maxCapacity: result.maxCapacity || 0,
          availableCapacity: result.availableCapacity || 0,
          distance: result.distance || 0,
          requirements: result.requirements || '',
          equipment: result.equipment || '',
        })
      } else {
        navigate('/merchant/services')
      }
    } catch {
      toast.error('获取服务信息失败')
      navigate('/merchant/services')
    } finally {
      setFetchLoading(false)
    }
  }
  const fetchServiceDataRef = useRef(fetchServiceData)
  fetchServiceDataRef.current = fetchServiceData

  useEffect(() => {
    if (serviceId) void fetchServiceDataRef.current(serviceId)
    else setFormData(initialFormData)
  }, [serviceId, fetchServiceDataRef])

  const updateField = <K extends keyof ServiceFormData>(key: K, value: ServiceFormData[K]) => {
    setFormData((prev) => ({ ...prev, [key]: value }))
    setFormErrors((prev) => ({ ...prev, [key]: '' }))
  }

  const validate = (): boolean => {
    const errors: Record<string, string> = {}
    if (!formData.name || !formData.name.trim()) errors.name = '请输入服务名称'
    else if (formData.name.length > 100) errors.name = '服务名称最多 100 个字符'
    if (formData.price < 0) errors.price = '价格最小为 0'
    if (!formData.duration || formData.duration < 1) errors.duration = '时长最少 1 分钟'
    if (!formData.serviceType) errors.serviceType = '请选择服务类型'
    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!validate()) {
      toast.error('请检查表单填写是否正确')
      return
    }

    const data: Partial<MerchantService> = {
      name: formData.name,
      description: formData.description,
      price: formData.price,
      duration: formData.duration,
      image: formData.image,
      serviceType: formData.serviceType,
      maxCapacity: formData.maxCapacity,
      availableCapacity: formData.availableCapacity,
      distance: formData.distance,
      requirements: formData.requirements,
      equipment: formData.equipment,
    }

    setSubmitLoading(true)
    try {
      if (isEdit && serviceId) await updateService(serviceId, data)
      else await addService(data as Omit<MerchantService, 'id'>)
      toast.success(isEdit ? '更新成功' : '添加成功')
      navigate('/merchant/services')
    } catch {
      toast.error(isEdit ? '更新失败' : '添加失败')
    } finally {
      setSubmitLoading(false)
    }
  }

  const handleCancel = () => navigate('/merchant/services')

  return (
    <div className={styles.serviceEdit}>
      <h1 className={styles.pageTitle}>{pageTitle}</h1>

      <Card>
        <CardContent>
          {fetchLoading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className={`${styles.serviceForm} space-y-6 max-w-[600px]`}
              noValidate
            >
              <div className="space-y-2">
                <Label htmlFor="name">服务名称 <span className="text-red-500">*</span></Label>
                <Input
                  id="name"
                  maxLength={100}
                  placeholder="请输入服务名称"
                  value={formData.name}
                  onChange={(event) => updateField('name', event.target.value)}
                  disabled={loading}
                  className={formErrors.name ? 'border-red-500' : ''}
                />
                {formErrors.name && <p className="text-sm text-red-500">{formErrors.name}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="serviceType">服务类型 <span className="text-red-500">*</span></Label>
                <select
                  id="serviceType"
                  value={formData.serviceType}
                  onChange={(event) => updateField('serviceType', event.target.value as ServiceType)}
                  disabled={loading}
                  className={`flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
                    formErrors.serviceType ? 'border-red-500' : ''
                  }`}
                >
                  {serviceTypes.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
                {formErrors.serviceType && (
                  <p className="text-sm text-red-500">{formErrors.serviceType}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">服务描述</Label>
                <textarea
                  id="description"
                  rows={4}
                  placeholder="请输入服务描述（选填）"
                  value={formData.description}
                  onChange={(event) => updateField('description', event.target.value)}
                  disabled={loading}
                  className={textareaClass}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="price">价格 <span className="text-red-500">*</span></Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="price"
                    type="number"
                    min={0}
                    step={0.01}
                    placeholder="请输入价格"
                    className={`w-[200px] ${formErrors.price ? 'border-red-500' : ''}`}
                    value={formData.price}
                    onChange={(event) => updateField('price', Number(event.target.value))}
                    disabled={loading}
                  />
                  <span className="text-sm text-gray-500">元</span>
                </div>
                {formErrors.price && <p className="text-sm text-red-500">{formErrors.price}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="duration">时长 <span className="text-red-500">*</span></Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="duration"
                    type="number"
                    min={1}
                    step={1}
                    placeholder="请输入时长"
                    className={`w-[200px] ${formErrors.duration ? 'border-red-500' : ''}`}
                    value={formData.duration}
                    onChange={(event) => updateField('duration', Number(event.target.value))}
                    disabled={loading}
                  />
                  <span className="text-sm text-gray-500">分钟</span>
                </div>
                {formErrors.duration && <p className="text-sm text-red-500">{formErrors.duration}</p>}
              </div>

              {showCapacityFields && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="maxCapacity">最大容量</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        id="maxCapacity"
                        type="number"
                        min={0}
                        step={1}
                        placeholder="请输入最大容量"
                        className="w-[200px]"
                        value={formData.maxCapacity}
                        onChange={(event) => updateField('maxCapacity', Number(event.target.value))}
                        disabled={loading}
                      />
                      <span className="text-sm text-gray-500">个</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="availableCapacity">可用容量</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        id="availableCapacity"
                        type="number"
                        min={0}
                        step={1}
                        max={formData.maxCapacity}
                        placeholder="请输入可用容量"
                        className="w-[200px]"
                        value={formData.availableCapacity}
                        onChange={(event) =>
                          updateField('availableCapacity', Number(event.target.value))
                        }
                        disabled={loading}
                      />
                      <span className="text-sm text-gray-500">个</span>
                    </div>
                  </div>
                </>
              )}

              {showDistanceField && (
                <div className="space-y-2">
                  <Label htmlFor="distance">服务距离</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      id="distance"
                      type="number"
                      min={0}
                      step={0.1}
                      placeholder="请输入服务距离"
                      className="w-[200px]"
                      value={formData.distance}
                      onChange={(event) => updateField('distance', Number(event.target.value))}
                      disabled={loading}
                    />
                    <span className="text-sm text-gray-500">公里</span>
                  </div>
                </div>
              )}

              {showRequirementsField && (
                <div className="space-y-2">
                  <Label htmlFor="requirements">服务要求</Label>
                  <textarea
                    id="requirements"
                    rows={3}
                    placeholder="请输入服务要求（选填）"
                    value={formData.requirements}
                    onChange={(event) => updateField('requirements', event.target.value)}
                    disabled={loading}
                    className={`${textareaClass} min-h-[80px]`}
                  />
                </div>
              )}

              {showEquipmentField && (
                <div className="space-y-2">
                  <Label htmlFor="equipment">服务设备</Label>
                  <textarea
                    id="equipment"
                    rows={3}
                    placeholder="请输入服务设备（选填）"
                    value={formData.equipment}
                    onChange={(event) => updateField('equipment', event.target.value)}
                    disabled={loading}
                    className={`${textareaClass} min-h-[80px]`}
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="image">服务图片</Label>
                <Input
                  id="image"
                  placeholder="请输入图片 URL"
                  value={formData.image}
                  onChange={(event) => updateField('image', event.target.value)}
                  disabled={loading}
                />
                {formData.image && (
                  <div className="mt-3">
                    <div className="w-[200px] h-[150px] rounded-lg border overflow-hidden bg-gray-100 flex items-center justify-center">
                      <img src={formData.image} className="w-full h-full object-cover" alt="服务图片" />
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-2 pt-4">
                <Button type="button" variant="outline" disabled={loading} onClick={handleCancel}>
                  取消
                </Button>
                <Button type="submit" loading={submitLoading} disabled={loading}>
                  {isEdit ? '更新' : '保存'}
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default MerchantServiceEdit
