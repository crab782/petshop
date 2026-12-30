import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Badge } from '@/components/ui/Badge'
import { Dropzone } from '@/components/ui/Dropzone'
import { ArrowLeft, Plus, Trash2, Upload, FileText, X } from 'lucide-react'
import { createApproval, type ApprovalProcessNode } from '@/api/merchant/oa/approval'
import { toast } from 'sonner'

// Zod Schema 定义
const approvalFormSchema = z.object({
  type: z.string({
    required_error: '请选择审批类型'
  }),
  name: z.string({
    required_error: '请填写审批名称'
  }).min(1, '审批名称不能为空').max(100, '审批名称不能超过 100 字'),
  reason: z.string({
    required_error: '请填写申请原因'
  }).min(1, '申请原因不能为空').max(1000, '申请原因不能超过 1000 字'),
  attachments: z.array(z.string()).optional(),
  nodes: z.array(
    z.object({
      nodeId: z.number().optional(),
      name: z.string().optional(),
      type: z.string().optional(),
      approverId: z.number().min(1, '请选择审批人'),
      sort: z.number().optional()
    })
  ).min(1, '至少需要一个审批节点')
})

type ApprovalFormData = z.infer<typeof approvalFormSchema>

const typeOptions = [
  { value: 'leave', label: '请假审批' },
  { value: 'expense', label: '费用报销' },
  { value: 'purchase', label: '采购申请' },
  { value: 'contract', label: '合同审批' },
  { value: 'overtime', label: '加班申请' },
  { value: 'trip', label: '出差申请' },
  { value: 'other', label: '其他' }
]

const ApprovalCreate = () => {
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([])

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    watch,
    setValue
  } = useForm<ApprovalFormData>({
    resolver: zodResolver(approvalFormSchema),
    defaultValues: {
      type: '',
      name: '',
      reason: '',
      attachments: [],
      nodes: [{ approverId: 0 }]
    }
  })

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'nodes'
  })

  const watchedReason = watch('reason')
  const watchedName = watch('name')

  const handleAddNode = () => {
    append({ approverId: 0 })
  }

  const handleRemoveNode = (index: number) => {
    if (fields.length > 1) {
      remove(index)
    } else {
      toast.warning('至少需要一个审批节点')
    }
  }

  const handleFileUpload = useCallback((files: File[]) => {
    setUploadedFiles(prev => [...prev, ...files])
    setValue('attachments', [...(watch('attachments') || []), ...files.map(f => f.name)])
    toast.success(`已添加 ${files.length} 个文件`)
  }, [watch, setValue])

  const removeAttachment = (index: number) => {
    const currentAttachments = watch('attachments') || []
    const newAttachments = currentAttachments.filter((_, i) => i !== index)
    setValue('attachments', newAttachments)
    setUploadedFiles(prev => prev.filter((_, i) => i !== index))
  }

  const onSubmit = async (data: ApprovalFormData) => {
    setSubmitting(true)
    try {
      const submitData: any = {
        ...data,
        nodes: data.nodes.map((node, index) => ({
          ...node,
          sort: index + 1,
          type: 'approver',
          name: `审批节点 ${index + 1}`
        }))
      }
      
      await createApproval(submitData)
      toast.success('创建审批成功')
      navigate('/merchant/oa/approvals')
    } catch (error: any) {
      console.error('创建审批失败:', error)
      toast.error(error.message || '创建审批失败')
    } finally {
      setSubmitting(false)
    }
  }

  const goBack = () => {
    navigate(-1)
  }

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={goBack} className="flex items-center gap-2">
              <ArrowLeft className="w-4 h-4" />
              返回
            </Button>
            <h2 className="text-xl font-semibold flex-1">创建审批</h2>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-xl">
            {/* 审批类型 */}
            <div className="space-y-2">
              <Label>
                审批类型 <span className="text-red-500">*</span>
              </Label>
              <select
                {...register('type')}
                className={`w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring ${
                  errors.type ? 'border-red-500' : 'border-input'
                }`}
              >
                <option value="">请选择审批类型</option>
                {typeOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              {errors.type && (
                <p className="text-sm text-red-500">{errors.type.message}</p>
              )}
            </div>

            {/* 审批名称 */}
            <div className="space-y-2">
              <Label>
                审批名称 <span className="text-red-500">*</span>
              </Label>
              <Input
                {...register('name')}
                placeholder="请输入审批名称"
                maxLength={100}
                className={errors.name ? 'border-red-500' : ''}
              />
              <div className="text-xs text-muted-foreground text-right">
                {watchedName?.length || 0}/100
              </div>
              {errors.name && (
                <p className="text-sm text-red-500">{errors.name.message}</p>
              )}
            </div>

            {/* 申请原因 */}
            <div className="space-y-2">
              <Label>
                申请原因 <span className="text-red-500">*</span>
              </Label>
              <textarea
                {...register('reason')}
                className={`w-full rounded-md border bg-background px-3 py-2 text-sm min-h-[120px] focus:outline-none focus:ring-2 focus:ring-ring ${
                  errors.reason ? 'border-red-500' : 'border-input'
                }`}
                placeholder="请输入申请原因"
                maxLength={1000}
              />
              <div className="text-xs text-muted-foreground text-right">
                {watchedReason?.length || 0}/1000
              </div>
              {errors.reason && (
                <p className="text-sm text-red-500">{errors.reason.message}</p>
              )}
            </div>

            {/* 附件上传 */}
            <div className="space-y-2">
              <Label>附件</Label>
              <Dropzone
                onDrop={handleFileUpload}
                accept={{
                  'application/pdf': ['.pdf'],
                  'image/*': ['.png', '.jpg', '.jpeg'],
                  'application/msword': ['.doc'],
                  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
                }}
                maxFiles={10}
              >
                <div className="flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-md">
                  <Upload className="w-8 h-8 text-muted-foreground mb-2" />
                  <p className="text-sm text-muted-foreground">点击或拖拽文件到此处上传</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    支持 PDF、图片、Word 文档，最多 10 个文件
                  </p>
                </div>
              </Dropzone>
              {(watch('attachments') || []).length > 0 && (
                <div className="space-y-2 mt-2">
                  {watch('attachments')?.map((fileName, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-2 bg-muted rounded-md"
                    >
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm">{fileName}</span>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeAttachment(index)}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 审批节点 */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <Label>
                  审批节点 <span className="text-red-500">*</span>
                </Label>
                <Button type="button" variant="outline" size="sm" onClick={handleAddNode}>
                  <Plus className="w-4 h-4 mr-1" />
                  添加节点
                </Button>
              </div>
              <div className="space-y-3">
                {fields.map((field, index) => (
                  <div
                    key={field.id}
                    className="flex items-center gap-3 p-3 border rounded-md bg-card"
                  >
                    <Badge variant="outline" className="flex-shrink-0">
                      节点 {index + 1}
                    </Badge>
                    <div className="flex-1">
                      <select
                        {...register(`nodes.${index}.approverId`, { valueAsNumber: true })}
                        className={`w-full rounded-md border bg-background px-3 py-2 text-sm ${
                          errors.nodes?.[index]?.approverId ? 'border-red-500' : 'border-input'
                        }`}
                      >
                        <option value={0}>请选择审批人</option>
                        {/* TODO: 从 API 获取员工列表 */}
                        <option value={1}>张三 (示例)</option>
                        <option value={2}>李四 (示例)</option>
                        <option value={3}>王五 (示例)</option>
                      </select>
                      {errors.nodes?.[index]?.approverId && (
                        <p className="text-xs text-red-500 mt-1">
                          {errors.nodes[index]?.approverId?.message}
                        </p>
                      )}
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleRemoveNode(index)}
                    >
                      <Trash2 className="w-4 h-4 text-red-600" />
                    </Button>
                  </div>
                ))}
              </div>
              {errors.nodes && (
                <p className="text-sm text-red-500">{errors.nodes.message}</p>
              )}
            </div>

            {/* 提交按钮 */}
            <div className="flex gap-3 pt-4">
              <Button type="button" variant="outline" onClick={goBack}>
                取消
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? '提交中...' : '创建审批'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

export default ApprovalCreate
