import { useState, useCallback, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Card, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { ArrowLeft } from 'lucide-react'
import { getHospitalizationDetail, admitHospitalization, updateHospitalization, type Hospitalization } from '@/api/his'
import { toast } from 'sonner'

const HospitalizationAdmit = () => {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const recordId = Number(id)
  const isEdit = Number.isFinite(recordId) && recordId > 0

  const [formData, setFormData] = useState<Partial<Hospitalization>>({
    petId: undefined,
    petName: '',
    petType: '',
    petBreed: '',
    petAge: undefined,
    petWeight: undefined,
    ownerName: '',
    ownerPhone: '',
    roomNumber: '',
    bedNumber: '',
    admissionDate: new Date().toISOString().split('T')[0],
    expectedDischargeDate: '',
    chiefComplaint: '',
    diagnosis: '',
    notes: '',
    status: 'hospitalized'
  })

  const [formErrors, setFormErrors] = useState<Record<string, string>>({})
  const [submitLoading, setSubmitLoading] = useState(false)
  const [detailLoading, setDetailLoading] = useState(false)

  // 房间号选项
  const roomOptions = [
    { label: 'A101', value: 'A101' },
    { label: 'A102', value: 'A102' },
    { label: 'A103', value: 'A103' },
    { label: 'B101', value: 'B101' },
    { label: 'B102', value: 'B102' },
    { label: 'B103', value: 'B103' },
    { label: 'ICU-1', value: 'ICU-1' },
    { label: 'ICU-2', value: 'ICU-2' }
  ]

  // 床位号选项
  const bedOptions = [
    { label: '01 床', value: '01' },
    { label: '02 床', value: '02' },
    { label: '03 床', value: '03' },
    { label: '04 床', value: '04' }
  ]

  const loadHospitalization = useCallback(async () => {
    if (!isEdit) return
    setDetailLoading(true)
    try {
      const res = await getHospitalizationDetail(recordId)
      const data = (res as any).data
      setFormData({
        petId: data.petId,
        petName: data.petName,
        petType: data.petType,
        petBreed: data.petBreed,
        petAge: data.petAge,
        petWeight: data.petWeight,
        ownerName: data.ownerName,
        ownerPhone: data.ownerPhone,
        roomNumber: data.roomNumber,
        bedNumber: data.bedNumber,
        admissionDate: data.admissionDate?.split('T')[0] || '',
        expectedDischargeDate: data.expectedDischargeDate?.split('T')[0] || '',
        chiefComplaint: data.chiefComplaint,
        diagnosis: data.diagnosis,
        notes: data.notes,
        status: data.status
      })
    } catch (error) {
      console.error('获取住院详情失败:', error)
      toast.error('获取住院详情失败')
    } finally {
      setDetailLoading(false)
    }
  }, [isEdit, recordId])

  useEffect(() => {
    loadHospitalization()
  }, [loadHospitalization])

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {}
    let isValid = true

    if (!formData.petName) {
      errors.petName = '请输入宠物名称'
      isValid = false
    }

    if (!formData.ownerName) {
      errors.ownerName = '请输入主人姓名'
      isValid = false
    }

    if (!formData.ownerPhone) {
      errors.ownerPhone = '请输入联系电话'
      isValid = false
    }

    if (!formData.roomNumber) {
      errors.roomNumber = '请选择房间号'
      isValid = false
    }

    if (!formData.bedNumber) {
      errors.bedNumber = '请选择床位号'
      isValid = false
    }

    if (!formData.admissionDate) {
      errors.admissionDate = '请选择入院日期'
      isValid = false
    }

    if (!formData.diagnosis) {
      errors.diagnosis = '请输入诊断结果'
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
        await updateHospitalization(recordId, formData)
        toast.success('住院信息更新成功')
      } else {
        await admitHospitalization(formData)
        toast.success('住院登记成功')
      }
      navigate('/merchant/his/hospitalization')
    } catch (error) {
      console.error('提交失败:', error)
      toast.error('提交失败，请重试')
    } finally {
      setSubmitLoading(false)
    }
  }

  const handleBack = () => navigate(-1)

  const renderInput = (label: string, value: string, key: keyof Hospitalization, placeholder?: string, type: string = 'text') => (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Input
        type={type}
        value={value}
        onChange={(e) => setFormData(prev => ({ ...prev, [key]: e.target.value }))}
        placeholder={placeholder || `请输入${label}`}
        className={formErrors[key] ? 'border-red-500' : ''}
      />
      {formErrors[key] && <p className="text-red-500 text-xs">{formErrors[key]}</p>}
    </div>
  )

  const renderSelect = (label: string, value: string, key: keyof Hospitalization, options: { label: string; value: string }[]) => (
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

  const renderTextarea = (label: string, value: string, key: keyof Hospitalization, rows: number = 3) => (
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
          {isEdit ? '编辑住院信息' : '住院登记'}
        </h2>
        <Button variant="outline" onClick={handleBack}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          返回
        </Button>
      </div>
      
      <Card>
        <CardContent className="p-6">
          <div className="space-y-6 max-w-4xl">
            {/* 宠物基本信息 */}
            <div>
              <h3 className="text-lg font-semibold mb-4 text-gray-700">宠物基本信息</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {renderInput('宠物名称', formData.petName || '', 'petName')}
                {renderInput('宠物类型', formData.petType || '', 'petType', '例如：猫、狗')}
                {renderInput('宠物品种', formData.petBreed || '', 'petBreed', '例如：金毛、英短')}
                {renderInput('年龄', String(formData.petAge || ''), 'petAge', '岁')}
                {renderInput('体重', String(formData.petWeight || ''), 'petWeight', 'kg')}
              </div>
            </div>

            {/* 主人信息 */}
            <div>
              <h3 className="text-lg font-semibold mb-4 text-gray-700">主人信息</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {renderInput('主人姓名', formData.ownerName || '', 'ownerName')}
                {renderInput('联系电话', formData.ownerPhone || '', 'ownerPhone', '手机号码')}
              </div>
            </div>

            {/* 住院信息 */}
            <div>
              <h3 className="text-lg font-semibold mb-4 text-gray-700">住院信息</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {renderSelect('房间号', formData.roomNumber || '', 'roomNumber', roomOptions)}
                {renderSelect('床位号', formData.bedNumber || '', 'bedNumber', bedOptions)}
                {renderInput('入院日期', formData.admissionDate || '', 'admissionDate', '', 'date')}
                {renderInput('预计出院日期', formData.expectedDischargeDate || '', 'expectedDischargeDate', '', 'date')}
              </div>
            </div>

            {/* 诊断信息 */}
            <div>
              <h3 className="text-lg font-semibold mb-4 text-gray-700">诊断信息</h3>
              <div className="space-y-4">
                {renderTextarea('主诉', formData.chiefComplaint || '', 'chiefComplaint', 2)}
                {renderTextarea('诊断结果', formData.diagnosis || '', 'diagnosis', 3)}
                {renderTextarea('备注', formData.notes || '', 'notes', 2)}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-6 border-t">
              <Button variant="outline" onClick={handleBack}>取消</Button>
              <Button
                onClick={handleSubmit}
                disabled={submitLoading}
                className="bg-blue-600 text-white hover:bg-blue-700"
              >
                {submitLoading ? '提交中...' : '确认登记'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default HospitalizationAdmit
