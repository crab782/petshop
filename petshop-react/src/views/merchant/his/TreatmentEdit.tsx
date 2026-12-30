import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Card, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { ArrowLeft } from 'lucide-react'
import { getTreatmentDetail, createTreatment, updateTreatment, type Treatment } from '@/api/his'
import { toast } from 'sonner'

const TreatmentEdit = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const recordId = Number(id)
  const isEdit = Number.isFinite(recordId) && recordId > 0

  const [formData, setFormData] = useState<Partial<Treatment>>({
    petId: undefined,
    petName: '',
    petType: '',
    petBreed: '',
    petAge: undefined,
    petGender: '',
    petWeight: undefined,
    ownerName: '',
    ownerPhone: '',
    doctorName: '',
    diagnosis: '',
    treatmentPlan: '',
    prescription: '',
    treatmentType: 'internal',
    status: 'pending'
  })

  const [formErrors, setFormErrors] = useState<Record<string, string>>({})
  const [submitLoading, setSubmitLoading] = useState(false)
  const [detailLoading, setDetailLoading] = useState(false)

  const treatmentTypeOptions = [
    { label: '内科治疗', value: 'internal' },
    { label: '外科治疗', value: 'surgical' },
    { label: '康复治疗', value: 'rehabilitation' },
    { label: '其他', value: 'other' }
  ]

  const petTypeOptions = [
    { label: '猫', value: 'cat' },
    { label: '狗', value: 'dog' },
    { label: '兔', value: 'rabbit' },
    { label: '鸟', value: 'bird' },
    { label: '其他', value: 'other' }
  ]

  const genderOptions = [
    { label: '公', value: 'male' },
    { label: '母', value: 'female' }
  ]

  const statusOptions = [
    { label: '待接诊', value: 'pending' },
    { label: '治疗中', value: 'in_progress' },
    { label: '已完成', value: 'completed' }
  ]

  const loadTreatment = useCallback(async () => {
    if (!isEdit) return
    setDetailLoading(true)
    try {
      const res = await getTreatmentDetail(recordId)
      const data = (res as any).data
      setFormData({
        petId: data.petId,
        petName: data.petName,
        petType: data.petType,
        petBreed: data.petBreed,
        petAge: data.petAge,
        petGender: data.petGender,
        petWeight: data.petWeight,
        ownerName: data.ownerName,
        ownerPhone: data.ownerPhone,
        doctorName: data.doctorName,
        diagnosis: data.diagnosis,
        treatmentPlan: data.treatmentPlan,
        prescription: data.prescription,
        treatmentType: data.treatmentType,
        status: data.status
      })
    } catch (error) {
      console.error('获取诊疗详情失败:', error)
      toast.error('获取诊疗详情失败')
    } finally {
      setDetailLoading(false)
    }
  }, [isEdit, recordId])

  useEffect(() => {
    loadTreatment()
  }, [loadTreatment])

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {}
    let isValid = true

    if (!formData.petName) {
      errors.petName = '请输入宠物名称'
      isValid = false
    } else if (formData.petName.length > 50) {
      errors.petName = '长度不能超过 50 个字符'
      isValid = false
    }

    if (!formData.petType) {
      errors.petType = '请选择宠物类型'
      isValid = false
    }

    if (!formData.ownerName) {
      errors.ownerName = '请输入主人姓名'
      isValid = false
    }

    if (!formData.ownerPhone) {
      errors.ownerPhone = '请输入主人联系电话'
      isValid = false
    }

    if (!formData.doctorName) {
      errors.doctorName = '请输入诊疗医生'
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
        await updateTreatment(recordId, formData)
        toast.success('诊疗更新成功')
      } else {
        await createTreatment(formData)
        toast.success('诊疗新建成功')
      }
      navigate(-1)
    } catch (error) {
      console.error('提交失败:', error)
      toast.error('提交失败，请重试')
    } finally {
      setSubmitLoading(false)
    }
  }

  const handleBack = () => navigate(-1)

  const renderInput = (label: string, value: string, key: keyof Treatment, placeholder?: string) => (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Input
        value={value}
        onChange={(e) => setFormData(prev => ({ ...prev, [key]: e.target.value }))}
        placeholder={placeholder || `请输入${label}`}
        className={formErrors[key] ? 'border-red-500' : ''}
      />
      {formErrors[key] && <p className="text-red-500 text-xs">{formErrors[key]}</p>}
    </div>
  )

  const renderSelect = (label: string, value: string, key: keyof Treatment, options: { label: string; value: string }[]) => (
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

  const renderTextarea = (label: string, value: string, key: keyof Treatment, rows: number = 3) => (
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
          {isEdit ? '编辑诊疗' : '新建诊疗'}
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
                {renderSelect('宠物类型', formData.petType || '', 'petType', petTypeOptions)}
                {renderInput('宠物品种', formData.petBreed || '', 'petBreed', '例如：金毛、英短')}
                {renderInput('年龄', String(formData.petAge || ''), 'petAge', '岁')}
                {renderSelect('性别', formData.petGender || '', 'petGender', genderOptions)}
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

            {/* 诊疗信息 */}
            <div>
              <h3 className="text-lg font-semibold mb-4 text-gray-700">诊疗信息</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {renderInput('诊疗医生', formData.doctorName || '', 'doctorName')}
                {renderSelect('治疗类型', formData.treatmentType || '', 'treatmentType', treatmentTypeOptions)}
                {renderSelect('状态', formData.status || '', 'status', statusOptions)}
              </div>
            </div>

            {/* 诊断与治疗方案 */}
            <div>
              <h3 className="text-lg font-semibold mb-4 text-gray-700">诊断与治疗方案</h3>
              <div className="space-y-4">
                {renderTextarea('诊断结果', formData.diagnosis || '', 'diagnosis', 4)}
                {renderTextarea('治疗方案', formData.treatmentPlan || '', 'treatmentPlan', 4)}
                {renderTextarea('处方', formData.prescription || '', 'prescription', 4)}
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

export default TreatmentEdit
