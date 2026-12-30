import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Card, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { ArrowLeft } from 'lucide-react'
import { getMedicalRecordDetail, createMedicalRecord, updateMedicalRecord, type MedicalRecord } from '@/api/his'
import { toast } from 'sonner'

const MedicalRecordEdit = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const recordId = Number(id)
  const isEdit = Number.isFinite(recordId) && recordId > 0

  const [formData, setFormData] = useState<Partial<MedicalRecord>>({
    petId: undefined,
    petName: '',
    petType: '',
    petBreed: '',
    petAge: undefined,
    petGender: '',
    petWeight: undefined,
    ownerName: '',
    ownerPhone: '',
    chiefComplaint: '',
    presentIllnessHistory: '',
    pastMedicalHistory: '',
    temperature: undefined,
    heartRate: undefined,
    respiratoryRate: undefined,
    physicalExamination: '',
    initialDiagnosis: '',
    finalDiagnosis: '',
    treatmentPlan: '',
    advice: '',
    status: 'initial'
  })

  const [formErrors, setFormErrors] = useState<Record<string, string>>({})
  const [detailLoading, setDetailLoading] = useState(false)
  const [submitLoading, setSubmitLoading] = useState(false)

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
    { label: '初诊', value: 'initial' },
    { label: '治疗中', value: 'treatment' },
    { label: '已完成', value: 'completed' },
    { label: '已归档', value: 'archived' }
  ]

  const fetchDetail = useCallback(async () => {
    if (!isEdit) return
    setDetailLoading(true)
    try {
      const res = await getMedicalRecordDetail(recordId)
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
        chiefComplaint: data.chiefComplaint,
        presentIllnessHistory: data.presentIllnessHistory,
        pastMedicalHistory: data.pastMedicalHistory,
        temperature: data.temperature,
        heartRate: data.heartRate,
        respiratoryRate: data.respiratoryRate,
        physicalExamination: data.physicalExamination,
        initialDiagnosis: data.initialDiagnosis,
        finalDiagnosis: data.finalDiagnosis,
        treatmentPlan: data.treatmentPlan,
        advice: data.advice,
        status: data.status
      })
    } catch (error) {
      console.error('获取病历详情失败:', error)
      toast.error('获取病历详情失败')
    } finally {
      setDetailLoading(false)
    }
  }, [isEdit, recordId])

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
    } else if (formData.ownerName.length > 50) {
      errors.ownerName = '长度不能超过 50 个字符'
      isValid = false
    }

    if (!formData.chiefComplaint) {
      errors.chiefComplaint = '请输入主诉'
      isValid = false
    }

    if (!formData.initialDiagnosis) {
      errors.initialDiagnosis = '请输入初步诊断'
      isValid = false
    }

    setFormErrors(errors)
    return isValid
  }

  const handleSubmit = async () => {
    if (!validateForm()) return

    setSubmitLoading(true)
    try {
      const submitData: any = {
        petId: formData.petId || 1,
        chiefComplaint: formData.chiefComplaint,
        presentIllnessHistory: (formData as any).presentIllnessHistory || undefined,
        pastMedicalHistory: (formData as any).pastMedicalHistory || undefined,
        temperature: (formData as any).temperature || undefined,
        heartRate: (formData as any).heartRate || undefined,
        respiratoryRate: (formData as any).respiratoryRate || undefined,
        weight: (formData as any).petWeight || undefined
      }

      if (isEdit) {
        await updateMedicalRecord(recordId, {
          chiefComplaint: formData.chiefComplaint,
          presentIllnessHistory: (formData as any).presentIllnessHistory,
          pastMedicalHistory: (formData as any).pastMedicalHistory,
          physicalExamination: (formData as any).physicalExamination,
          initialDiagnosis: formData.initialDiagnosis,
          finalDiagnosis: formData.finalDiagnosis,
          treatmentPlan: formData.treatmentPlan,
          advice: (formData as any).advice,
          status: formData.status,
          temperature: (formData as any).temperature,
          heartRate: (formData as any).heartRate,
          respiratoryRate: (formData as any).respiratoryRate,
          weight: (formData as any).petWeight
        })
        toast.success('更新成功')
      } else {
        await createMedicalRecord(submitData)
        toast.success('创建成功')
      }

      navigate('/merchant/his/medical-record')
    } catch (error) {
      toast.error(isEdit ? '更新失败' : '创建失败')
    } finally {
      setSubmitLoading(false)
    }
  }

  const handleCancel = () => {
    navigate(-1)
  }

  useEffect(() => {
    if (isEdit && recordId) {
      void fetchDetail()
    }
  }, [isEdit, recordId, fetchDetail])

  const updateField = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  if (detailLoading) {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="p-12 text-center text-gray-500">
            加载中...
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">{isEdit ? '编辑病历' : '新建病历'}</h2>
        <Button variant="outline" onClick={handleCancel}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          返回
        </Button>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="space-y-6">
            <div className="border-b pb-3">
              <h3 className="text-lg font-semibold text-gray-800">基本信息</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">宠物名称 <span className="text-red-500">*</span></label>
                <Input
                  value={formData.petName}
                  onChange={(e) => updateField('petName', e.target.value)}
                  placeholder="请输入宠物名称"
                  className={formErrors.petName ? 'border-red-500' : ''}
                />
                {formErrors.petName && <p className="text-red-500 text-sm">{formErrors.petName}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">宠物类型 <span className="text-red-500">*</span></label>
                <select
                  value={formData.petType}
                  onChange={(e) => updateField('petType', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-md ${formErrors.petType ? 'border-red-500' : ''}`}
                >
                  <option value="">请选择宠物类型</option>
                  {petTypeOptions.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
                {formErrors.petType && <p className="text-red-500 text-sm">{formErrors.petType}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">宠物品种</label>
                <Input
                  value={(formData as any).petBreed}
                  onChange={(e) => updateField('petBreed', e.target.value)}
                  placeholder="请输入宠物品种"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">宠物年龄 (岁)</label>
                <Input
                  value={(formData as any).petAge}
                  onChange={(e) => updateField('petAge', e.target.value ? Number(e.target.value) : undefined)}
                  type="number"
                  min="0"
                  max="50"
                  step="0.1"
                  placeholder="请输入年龄"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">宠物性别</label>
                <div className="flex gap-4 pt-2">
                  {genderOptions.map(opt => (
                    <label key={opt.value} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        value={opt.value}
                        checked={(formData as any).petGender === opt.value}
                        onChange={(e) => updateField('petGender', e.target.value)}
                        className="h-4 w-4"
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">宠物体重 (kg)</label>
                <Input
                  value={(formData as any).petWeight}
                  onChange={(e) => updateField('petWeight', e.target.value ? Number(e.target.value) : undefined)}
                  type="number"
                  min="0"
                  max="500"
                  step="0.01"
                  placeholder="请输入体重"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">主人姓名 <span className="text-red-500">*</span></label>
                <Input
                  value={formData.ownerName}
                  onChange={(e) => updateField('ownerName', e.target.value)}
                  placeholder="请输入主人姓名"
                  className={formErrors.ownerName ? 'border-red-500' : ''}
                />
                {formErrors.ownerName && <p className="text-red-500 text-sm">{formErrors.ownerName}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">联系电话</label>
                <Input
                  value={formData.ownerPhone}
                  onChange={(e) => updateField('ownerPhone', e.target.value)}
                  placeholder="请输入联系电话"
                />
              </div>
            </div>

            <div className="border-b pb-3 mt-6">
              <h3 className="text-lg font-semibold text-gray-800">病情信息</h3>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">主诉 <span className="text-red-500">*</span></label>
              <textarea
                value={formData.chiefComplaint}
                onChange={(e) => updateField('chiefComplaint', e.target.value)}
                rows={3}
                className="flex h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
                placeholder="请输入主诉内容"
              />
              {formErrors.chiefComplaint && <p className="text-red-500 text-sm">{formErrors.chiefComplaint}</p>}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">现病史</label>
              <textarea
                value={(formData as any).presentIllnessHistory}
                onChange={(e) => updateField('presentIllnessHistory', e.target.value)}
                rows={3}
                className="flex h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
                placeholder="请输入现病史"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">既往病史</label>
              <textarea
                value={(formData as any).pastMedicalHistory}
                onChange={(e) => updateField('pastMedicalHistory', e.target.value)}
                rows={3}
                className="flex h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
                placeholder="请输入既往病史"
              />
            </div>

            <div className="border-b pb-3 mt-6">
              <h3 className="text-lg font-semibold text-gray-800">体格检查</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">体温 (℃)</label>
                <Input
                  value={(formData as any).temperature}
                  onChange={(e) => updateField('temperature', e.target.value ? Number(e.target.value) : undefined)}
                  type="number"
                  min="30"
                  max="45"
                  step="0.1"
                  placeholder="请输入体温"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">心率 (次/分)</label>
                <Input
                  value={(formData as any).heartRate}
                  onChange={(e) => updateField('heartRate', e.target.value ? Number(e.target.value) : undefined)}
                  type="number"
                  min="0"
                  max="500"
                  placeholder="请输入心率"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">呼吸 (次/分)</label>
                <Input
                  value={(formData as any).respiratoryRate}
                  onChange={(e) => updateField('respiratoryRate', e.target.value ? Number(e.target.value) : undefined)}
                  type="number"
                  min="0"
                  max="200"
                  placeholder="请输入呼吸频率"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">检查描述</label>
              <textarea
                value={(formData as any).physicalExamination}
                onChange={(e) => updateField('physicalExamination', e.target.value)}
                rows={3}
                className="flex h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
                placeholder="请输入体格检查描述"
              />
            </div>

            <div className="border-b pb-3 mt-6">
              <h3 className="text-lg font-semibold text-gray-800">诊断信息</h3>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">初步诊断 <span className="text-red-500">*</span></label>
              <textarea
                value={formData.initialDiagnosis}
                onChange={(e) => updateField('initialDiagnosis', e.target.value)}
                rows={3}
                className="flex h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
                placeholder="请输入初步诊断"
              />
              {formErrors.initialDiagnosis && <p className="text-red-500 text-sm">{formErrors.initialDiagnosis}</p>}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">确诊诊断</label>
              <textarea
                value={formData.finalDiagnosis}
                onChange={(e) => updateField('finalDiagnosis', e.target.value)}
                rows={3}
                className="flex h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
                placeholder="请输入确诊诊断（可选）"
              />
            </div>

            <div className="border-b pb-3 mt-6">
              <h3 className="text-lg font-semibold text-gray-800">治疗方案</h3>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">治疗方案</label>
              <textarea
                value={formData.treatmentPlan}
                onChange={(e) => updateField('treatmentPlan', e.target.value)}
                rows={4}
                className="flex h-24 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
                placeholder="请输入治疗方案"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">医嘱建议</label>
              <textarea
                value={(formData as any).advice}
                onChange={(e) => updateField('advice', e.target.value)}
                rows={3}
                className="flex h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
                placeholder="请输入医嘱建议"
              />
            </div>

            <div className="border-b pb-3 mt-6">
              <h3 className="text-lg font-semibold text-gray-800">病历状态</h3>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">状态</label>
              <div className="flex flex-wrap gap-4 pt-2">
                {statusOptions.map(opt => (
                  <label key={opt.value} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      value={opt.value}
                      checked={formData.status === opt.value}
                      onChange={(e) => updateField('status', e.target.value)}
                      className="h-4 w-4"
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-6">
              <Button variant="outline" onClick={handleCancel}>取消</Button>
              <Button onClick={handleSubmit} disabled={submitLoading}>
                {submitLoading ? '提交中...' : (isEdit ? '保存' : '创建')}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default MedicalRecordEdit
