import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Card, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { ArrowLeft } from 'lucide-react'
import { getExaminationDetail, createExamination, updateExamination, type Examination } from '@/api/his'
import { toast } from 'sonner'

const ExaminationEdit = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const recordId = Number(id)
  const isEdit = Number.isFinite(recordId) && recordId > 0

  const [formData, setFormData] = useState<Partial<Examination>>({
    petId: undefined,
    petName: '',
    petType: '',
    ownerId: undefined,
    ownerName: '',
    examinationType: '',
    examinationName: '',
    result: '',
    reportUrl: '',
    status: 'pending'
  })

  const [formErrors, setFormErrors] = useState<Record<string, string>>({})
  const [submitLoading, setSubmitLoading] = useState(false)
  const [detailLoading, setDetailLoading] = useState(false)

  const examinationTypeOptions = [
    { label: '血液检查', value: 'blood' },
    { label: 'X 光检查', value: 'xray' },
    { label: 'B 超检查', value: 'ultrasound' },
    { label: '生化检查', value: 'biochemistry' },
    { label: '尿液检查', value: 'urine' },
    { label: '粪便检查', value: 'feces' },
    { label: '皮肤检查', value: 'skin' },
    { label: '其他检查', value: 'other' }
  ]

  const statusOptions = [
    { label: '待检查', value: 'pending' },
    { label: '检查中', value: 'in_progress' },
    { label: '已完成', value: 'completed' },
    { label: '已取消', value: 'cancelled' }
  ]

  const loadExamination = useCallback(async () => {
    if (!isEdit) return
    setDetailLoading(true)
    try {
      const res = await getExaminationDetail(recordId)
      const data = (res as any).data
      setFormData({
        petId: data.petId,
        petName: data.petName,
        petType: data.petType,
        ownerId: data.ownerId,
        ownerName: data.ownerName,
        examinationType: data.examinationType,
        examinationName: data.examinationName,
        result: data.result,
        reportUrl: data.reportUrl,
        status: data.status || 'pending'
      })
    } catch (error) {
      console.error('获取检查详情失败:', error)
      toast.error('获取检查详情失败')
    } finally {
      setDetailLoading(false)
    }
  }, [isEdit, recordId])

  useEffect(() => {
    loadExamination()
  }, [loadExamination])

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {}
    let isValid = true

    if (!formData.examinationType) {
      errors.examinationType = '请选择检查类型'
      isValid = false
    }

    if (!formData.examinationName) {
      errors.examinationName = '请输入检查项目名称'
      isValid = false
    } else if (formData.examinationName.length > 100) {
      errors.examinationName = '长度不能超过 100 个字符'
      isValid = false
    }

    if (!formData.result) {
      errors.result = '请输入检查结果'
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
        await updateExamination(recordId, formData)
        toast.success('检查信息更新成功')
      } else {
        await createExamination(formData)
        toast.success('检查新建成功')
      }
      navigate('/merchant/his/examination')
    } catch (error) {
      console.error('提交失败:', error)
      toast.error('提交失败，请重试')
    } finally {
      setSubmitLoading(false)
    }
  }

  const handleBack = () => navigate(-1)

  const renderInput = (label: string, value: string | number | undefined, key: keyof Examination, placeholder?: string, type: string = 'text') => (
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

  const renderSelect = (label: string, value: string, key: keyof Examination, options: { label: string; value: string }[]) => (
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

  const renderTextarea = (label: string, value: string, key: keyof Examination, rows: number = 3) => (
    <div className="space-y-2">
      <Label>{label}</Label>
      <textarea
        value={value}
        onChange={(e) => setFormData(prev => ({ ...prev, [key]: e.target.value }))}
        className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
        rows={rows}
        placeholder={`请输入${label}`}
      />
      {formErrors[key] && <p className="text-red-500 text-xs">{formErrors[key]}</p>}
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
          {isEdit ? '编辑检查' : '新建检查'}
        </h2>
        <Button variant="outline" onClick={handleBack}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          返回
        </Button>
      </div>
      
      <Card>
        <CardContent className="p-6">
          <div className="space-y-6 max-w-4xl">
            {/* 基本信息 */}
            <div>
              <h3 className="text-lg font-semibold mb-4 text-gray-700">基本信息</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {renderInput('宠物名称', formData.petName || '', 'petName', '请输入宠物名称')}
                {renderInput('宠物类型', formData.petType || '', 'petType', '例如：猫、狗')}
                {renderInput('主人姓名', formData.ownerName || '', 'ownerName', '请输入主人姓名')}
                {renderSelect('检查类型', formData.examinationType || '', 'examinationType', examinationTypeOptions)}
              </div>
            </div>

            {/* 检查信息 */}
            <div>
              <h3 className="text-lg font-semibold mb-4 text-gray-700">检查信息</h3>
              <div className="space-y-4">
                {renderInput('检查项目名称', formData.examinationName || '', 'examinationName', '例如：血常规、X 光胸片')}
                {renderTextarea('检查结果', formData.result || '', 'result', 6)}
                {renderInput('报告单链接', formData.reportUrl || '', 'reportUrl', 'http://...')}
                {renderSelect('状态', formData.status || '', 'status', statusOptions)}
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

export default ExaminationEdit
