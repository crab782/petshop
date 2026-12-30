import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Card, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { ArrowLeft } from 'lucide-react'
import { getMedicineDetail, createMedicine, updateMedicine, type Medicine } from '@/api/his'
import { toast } from 'sonner'

const MedicineEdit = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const recordId = Number(id)
  const isEdit = Number.isFinite(recordId) && recordId > 0

  const [formData, setFormData] = useState<Partial<Medicine>>({
    name: '',
    type: '',
    specification: '',
    unit: '盒',
    price: undefined,
    costPrice: undefined,
    stock: 0,
    minStock: 20,
    maxStock: 500,
    manufacturer: '',
    approvalNumber: '',
    expiryDate: '',
    storageCondition: '',
    usage: '',
    dosage: '',
    contraindications: '',
    sideEffects: '',
    status: 'available'
  })

  const [formErrors, setFormErrors] = useState<Record<string, string>>({})
  const [submitLoading, setSubmitLoading] = useState(false)
  const [detailLoading, setDetailLoading] = useState(false)

  const medicineTypeOptions = [
    { label: '抗生素', value: 'antibiotic' },
    { label: '止痛药', value: 'painkiller' },
    { label: '消炎药', value: 'antiinflammatory' },
    { label: '疫苗', value: 'vaccine' },
    { label: '驱虫药', value: 'antiparasitic' },
    { label: '营养补充剂', value: 'supplement' },
    { label: '外用药', value: 'topical' },
    { label: '中药', value: 'traditional' },
    { label: '其他', value: 'other' }
  ]

  const unitOptions = [
    { label: '盒', value: '盒' },
    { label: '瓶', value: '瓶' },
    { label: '支', value: '支' },
    { label: '袋', value: '袋' },
    { label: '片', value: '片' },
    { label: '粒', value: '粒' },
    { label: 'ml', value: 'ml' },
    { label: 'g', value: 'g' }
  ]

  const statusOptions = [
    { label: '可用', value: 'available' },
    { label: '缺货', value: 'out_of_stock' },
    { label: '停用', value: 'discontinued' }
  ]

  const loadMedicine = useCallback(async () => {
    if (!isEdit) return
    setDetailLoading(true)
    try {
      const res = await getMedicineDetail(recordId)
      const data = (res as any).data
      setFormData({
        name: data.name,
        type: data.type,
        specification: data.specification,
        unit: data.unit || '盒',
        price: data.price,
        costPrice: data.costPrice,
        stock: data.stock || 0,
        minStock: data.minStock || 20,
        maxStock: data.maxStock || 500,
        manufacturer: data.manufacturer,
        approvalNumber: data.approvalNumber,
        expiryDate: data.expiryDate?.split('T')[0] || '',
        storageCondition: data.storageCondition,
        usage: data.usage,
        dosage: data.dosage,
        contraindications: data.contraindications,
        sideEffects: data.sideEffects,
        status: data.status || 'available'
      })
    } catch (error) {
      console.error('获取药品详情失败:', error)
      toast.error('获取药品详情失败')
    } finally {
      setDetailLoading(false)
    }
  }, [isEdit, recordId])

  useEffect(() => {
    loadMedicine()
  }, [loadMedicine])

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {}
    let isValid = true

    if (!formData.name) {
      errors.name = '请输入药品名称'
      isValid = false
    } else if (formData.name.length > 100) {
      errors.name = '长度不能超过 100 个字符'
      isValid = false
    }

    if (!formData.type) {
      errors.type = '请选择药品类型'
      isValid = false
    }

    if (!formData.specification) {
      errors.specification = '请输入规格'
      isValid = false
    }

    if (!formData.price || formData.price <= 0) {
      errors.price = '请输入有效的售价'
      isValid = false
    }

    if (formData.stock !== undefined && formData.stock < 0) {
      errors.stock = '库存不能为负数'
      isValid = false
    }

    if (formData.minStock !== undefined && formData.minStock < 0) {
      errors.minStock = '最低库存不能为负数'
      isValid = false
    }

    if (formData.maxStock !== undefined && formData.maxStock <= 0) {
      errors.maxStock = '最高库存必须大于 0'
      isValid = false
    }

    if (formData.minStock !== undefined && formData.maxStock !== undefined && formData.minStock > formData.maxStock) {
      errors.minStock = '最低库存不能大于最高库存'
      isValid = false
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors)
      return false
    }
    return true
  }

  const handleSubmit = async () => {
    if (!validateForm()) return

    setSubmitLoading(true)
    try {
      if (isEdit) {
        await updateMedicine(recordId, formData)
        toast.success('药品信息更新成功')
      } else {
        await createMedicine(formData)
        toast.success('药品新建成功')
      }
      navigate('/merchant/his/medicine')
    } catch (error) {
      console.error('提交失败:', error)
      toast.error('提交失败，请重试')
    } finally {
      setSubmitLoading(false)
    }
  }

  const handleBack = () => navigate(-1)

  const renderInput = (label: string, value: string | number | undefined, key: keyof Medicine, placeholder?: string, type: string = 'text') => (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Input
        type={type}
        value={value ?? ''}
        onChange={(e) => setFormData(prev => ({ ...prev, [key]: type === 'number' ? Number(e.target.value) : e.target.value }))}
        placeholder={placeholder || `请输入${label}`}
        className={formErrors[key] ? 'border-red-500' : ''}
      />
      {formErrors[key] && <p className="text-red-500 text-xs">{formErrors[key]}</p>}
    </div>
  )

  const renderSelect = (label: string, value: string, key: keyof Medicine, options: { label: string; value: string }[]) => (
    <div className="space-y-2">
      <Label>{label}</Label>
      <select
        value={value}
        onChange={(e) => setFormData(prev => ({ ...prev, [key]: e.target.value }))}
        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <option value="">请选择</option>
        {options.map(opt => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
      {formErrors[key] && <p className="text-red-500 text-xs">{formErrors[key]}</p>}
    </div>
  )

  const renderTextarea = (label: string, value: string, key: keyof Medicine, rows: number = 3) => (
    <div className="space-y-2">
      <Label>{label}</Label>
      <textarea
        value={value}
        onChange={(e) => setFormData(prev => ({ ...prev, [key]: e.target.value }))}
        className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
        rows={rows}
        placeholder={`请输入${label}`}
      />
    </div>
  )

  if (detailLoading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-3 text-gray-500">加载中...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">
          {isEdit ? '编辑药品' : '新建药品'}
        </h2>
        <Button variant="outline" onClick={handleBack}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          返回
        </Button>
      </div>
      
      <Card>
        <CardContent className="p-6">
          <div className="space-y-6 max-w-6xl">
            {/* 基本信息 */}
            <div>
              <h3 className="text-lg font-semibold mb-4 text-gray-700">基本信息</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {renderInput('药品名称', formData.name || '', 'name', '例如：阿莫西林')}
                {renderSelect('药品类型', formData.type || '', 'type', medicineTypeOptions)}
                {renderInput('规格', formData.specification || '', 'specification', '例如：0.5g*24 粒')}
                {renderSelect('单位', formData.unit || '', 'unit', unitOptions)}
                {renderInput('售价', formData.price || 0, 'price', '元', 'number')}
                {renderInput('成本价', formData.costPrice || 0, 'costPrice', '元', 'number')}
              </div>
            </div>

            {/* 库存信息 */}
            <div>
              <h3 className="text-lg font-semibold mb-4 text-gray-700">库存信息</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {renderInput('当前库存', formData.stock || 0, 'stock', '', 'number')}
                {renderInput('最低库存', formData.minStock || 0, 'minStock', '警戒线', 'number')}
                {renderInput('最高库存', formData.maxStock || 0, 'maxStock', '上限', 'number')}
                {renderSelect('状态', formData.status || '', 'status', statusOptions)}
              </div>
            </div>

            {/* 生产信息 */}
            <div>
              <h3 className="text-lg font-semibold mb-4 text-gray-700">生产信息</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {renderInput('生产厂家', formData.manufacturer || '', 'manufacturer', '请输入厂家名称')}
                {renderInput('批准文号', formData.approvalNumber || '', 'approvalNumber', '例如：国药准字 H12345678')}
                {renderInput('有效期至', formData.expiryDate || '', 'expiryDate', '', 'date')}
                {renderInput('储存条件', formData.storageCondition || '', 'storageCondition', '例如：密封、避光、阴凉处')}
              </div>
            </div>

            {/* 使用说明 */}
            <div>
              <h3 className="text-lg font-semibold mb-4 text-gray-700">使用说明</h3>
              <div className="space-y-4">
                {renderTextarea('用法', formData.usage || '', 'usage', 2)}
                {renderTextarea('用量', formData.dosage || '', 'dosage', 2)}
                {renderTextarea('禁忌', formData.contraindications || '', 'contraindications', 2)}
                {renderTextarea('不良反应', formData.sideEffects || '', 'sideEffects', 2)}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-6 border-t">
              <Button variant="outline" onClick={handleBack}>取消</Button>
              <Button
                onClick={handleSubmit}
                disabled={submitLoading}
                className="bg-blue-600 text-white hover:bg-blue-700"
              >
                {submitLoading ? '保存中...' : '保存'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default MedicineEdit
