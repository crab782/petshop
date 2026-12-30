import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, Plus, Trash2, Eye } from 'lucide-react'
import {
  getServiceTemplateDetail,
  createServiceTemplate,
  updateServiceTemplate,
  type ServiceTemplateItem,
} from '@/api/serviceTemplate'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select'

interface FormData {
  name: string
  description: string
  category: string
  serviceItems: ServiceTemplateItem[]
}

const categoryOptions = [
  { value: 'grooming', label: '宠物美容' },
  { value: 'medical', label: '宠物医疗' },
  { value: 'training', label: '宠物训练' },
  { value: 'boarding', label: '宠物寄养' },
  { value: 'photography', label: '宠物摄影' },
  { value: 'other', label: '其他' },
]

const emptyServiceItem = (sort = 0): ServiceTemplateItem => ({
  name: '',
  description: '',
  price: 0,
  duration: 30,
  sort,
})

const textareaClass =
  'flex min-h-[100px] w-full max-w-[600px] rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50'

const getCategoryLabel = (category: string) =>
  categoryOptions.find((option) => option.value === category)?.label || category

const formatDuration = (minutes: number) => {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return hours > 0 ? `${hours}小时${mins}分钟` : `${mins}分钟`
}

/** 对应 Vue views/admin/service-templates/edit.vue：动态服务项表单 */
const ServiceTemplateEdit = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const idParam = searchParams.get('id')
  const templateId = Number(idParam)
  const hasValidId = !!idParam && Number.isFinite(templateId) && templateId > 0
  const isEdit = hasValidId

  const [submitLoading, setSubmitLoading] = useState(false)
  const [previewVisible, setPreviewVisible] = useState(false)
  const [formData, setFormData] = useState<FormData>({
    name: '',
    description: '',
    category: '',
    serviceItems: [],
  })

  const totalDuration = useMemo(
    () => formData.serviceItems.reduce((sum, item) => sum + (Number(item.duration) || 0), 0),
    [formData.serviceItems]
  )
  const totalPrice = useMemo(
    () => formData.serviceItems.reduce((sum, item) => sum + (Number(item.price) || 0), 0),
    [formData.serviceItems]
  )

  useEffect(() => {
    if (!idParam) {
      setFormData((prev) => ({ ...prev, serviceItems: [emptyServiceItem(0)] }))
      return
    }
    if (!hasValidId) {
      toast.error('模板ID无效')
      navigate('/admin/service-templates')
      return
    }

    let active = true
    const loadTemplate = async () => {
      try {
<<<<<<< HEAD
        const res = await getServiceTemplateDetail(idParam!)
=======
        const res = await getServiceTemplateDetail(idParam)
>>>>>>> 1ba9b4b44a04b0e048f5ee1139ed8942d77f01b4
        if (!active) return
        const template = res?.data ?? (res as unknown as FormData)
        setFormData({
          name: template.name || '',
          description: template.description || '',
          category: template.category || '',
          serviceItems: template.serviceItems || [],
        })
      } catch {
        if (active) toast.error('加载模板详情失败')
      }
    }
    void loadTemplate()
    return () => {
      active = false
    }
  }, [idParam, hasValidId, navigate, templateId])

  const updateField = <K extends keyof FormData>(key: K, value: FormData[K]) => {
    setFormData((prev) => ({ ...prev, [key]: value }))
  }

  const updateItem = (index: number, key: keyof ServiceTemplateItem, value: string | number) => {
    setFormData((prev) => ({
      ...prev,
      serviceItems: prev.serviceItems.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [key]: value } : item
      ),
    }))
  }

  const handleAddServiceItem = () => {
    setFormData((prev) => ({
      ...prev,
      serviceItems: [...prev.serviceItems, emptyServiceItem(prev.serviceItems.length)],
    }))
  }

  const handleDeleteServiceItem = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      serviceItems: prev.serviceItems.filter((_, itemIndex) => itemIndex !== index),
    }))
  }

  const validateServiceItems = (): boolean => {
    if (formData.serviceItems.length === 0) {
      toast.warning('请至少添加一个服务项')
      return false
    }
    for (let i = 0; i < formData.serviceItems.length; i++) {
      const item = formData.serviceItems[i]
      if (!item.name || !item.name.trim()) {
        toast.warning(`第${i + 1}个服务项的名称不能为空`)
        return false
      }
      if (item.price < 0) {
        toast.warning(`第${i + 1}个服务项的价格不能为负数`)
        return false
      }
      if (item.duration < 1) {
        toast.warning(`第${i + 1}个服务项的时长不能小于 1 分钟`)
        return false
      }
    }
    return true
  }

  const handleSubmit = async () => {
    if (!formData.name) {
      toast.warning('请输入模板名称')
      return
    }
    if (!formData.category) {
      toast.warning('请选择适用类目')
      return
    }
    if (!validateServiceItems()) return

    setSubmitLoading(true)
    try {
      const data: FormData = {
        ...formData,
        serviceItems: formData.serviceItems.map((item, index) => ({ ...item, sort: index })),
      }
      if (isEdit && hasValidId) {
<<<<<<< HEAD
        await updateServiceTemplate(idParam!, data)
=======
        await updateServiceTemplate(idParam, data)
>>>>>>> 1ba9b4b44a04b0e048f5ee1139ed8942d77f01b4
        toast.success('更新成功')
      } else {
        await createServiceTemplate(data)
        toast.success('创建成功')
      }
      navigate('/admin/service-templates')
    } catch {
      toast.error(isEdit ? '更新失败' : '创建失败')
    } finally {
      setSubmitLoading(false)
    }
  }

  const handlePreview = () => {
    if (!validateServiceItems()) return
    setPreviewVisible(true)
  }

  const handleBack = () => navigate(-1)

  return (
    <div className="p-6">
      <div className="flex items-center gap-4 mb-6">
        <Button type="button" variant="ghost" onClick={handleBack}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          返回
        </Button>
        <h2 className="text-xl font-semibold">{isEdit ? '编辑服务模板' : '新建服务模板'}</h2>
      </div>

      <Card>
        <CardContent className="pt-6">
          <form className="space-y-6 max-w-[1200px]" onSubmit={(event) => event.preventDefault()}>
            <div className="space-y-2">
              <Label>模板名称 <span className="text-red-500">*</span></Label>
              <Input
                aria-label="模板名称"
                maxLength={100}
                placeholder="请输入模板名称"
                className="max-w-[500px]"
                value={formData.name}
                onChange={(event) => updateField('name', event.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>模板描述</Label>
              <textarea
                aria-label="模板描述"
                rows={4}
                maxLength={500}
                placeholder="请输入模板描述"
                value={formData.description}
                onChange={(event) => updateField('description', event.target.value)}
                className={textareaClass}
              />
            </div>

            <div className="space-y-2">
              <Label>适用类目 <span className="text-red-500">*</span></Label>
              <Select
                value={formData.category}
                onValueChange={(value) => updateField('category', value)}
              >
                <SelectTrigger className="max-w-[300px]" aria-label="适用类目">
                  <SelectValue placeholder="请选择适用类目" />
                </SelectTrigger>
                <SelectContent>
                  {categoryOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <hr className="border-border" />

            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <Label className="text-base">服务项列表 <span className="text-red-500">*</span></Label>
                <Button type="button" size="sm" onClick={handleAddServiceItem}>
                  <Plus className="h-4 w-4 mr-2" />
                  添加服务项
                </Button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="py-3 px-4 text-left text-sm font-medium text-muted-foreground w-16">序号</th>
                      <th className="py-3 px-4 text-left text-sm font-medium text-muted-foreground min-w-[180px]">服务名称</th>
                      <th className="py-3 px-4 text-left text-sm font-medium text-muted-foreground min-w-[200px]">服务描述</th>
                      <th className="py-3 px-4 text-left text-sm font-medium text-muted-foreground w-32">价格 (元)</th>
                      <th className="py-3 px-4 text-left text-sm font-medium text-muted-foreground w-32">时长 (分钟)</th>
                      <th className="py-3 px-4 text-left text-sm font-medium text-muted-foreground w-24">排序</th>
                      <th className="py-3 px-4 text-center text-sm font-medium text-muted-foreground w-20">操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {formData.serviceItems.map((item, index) => (
                      <tr key={index} className="border-b last:border-0">
                        <td className="py-3 px-4 text-sm text-center">{index + 1}</td>
                        <td className="py-3 px-4">
                          <Input
                            aria-label={`服务名称 ${index + 1}`}
                            placeholder="服务名称"
                            value={item.name}
                            onChange={(event) => updateItem(index, 'name', event.target.value)}
                          />
                        </td>
                        <td className="py-3 px-4">
                          <Input
                            aria-label={`服务描述 ${index + 1}`}
                            placeholder="服务描述"
                            value={item.description}
                            onChange={(event) => updateItem(index, 'description', event.target.value)}
                          />
                        </td>
                        <td className="py-3 px-4">
                          <Input
                            aria-label={`价格 ${index + 1}`}
                            type="number"
                            placeholder="0.00"
                            min={0}
                            step={0.01}
                            value={item.price}
                            onChange={(event) => updateItem(index, 'price', Number(event.target.value))}
                          />
                        </td>
                        <td className="py-3 px-4">
                          <Input
                            aria-label={`时长 ${index + 1}`}
                            type="number"
                            placeholder="分钟"
                            min={1}
                            value={item.duration}
                            onChange={(event) => updateItem(index, 'duration', Number(event.target.value))}
                          />
                        </td>
                        <td className="py-3 px-4">
                          <Input
                            aria-label={`排序 ${index + 1}`}
                            type="number"
                            placeholder="0"
                            min={0}
                            value={item.sort}
                            onChange={(event) => updateItem(index, 'sort', Number(event.target.value))}
                          />
                        </td>
                        <td className="py-3 px-4 text-center">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            aria-label={`删除服务项 ${index + 1}`}
                            className="text-destructive hover:text-destructive"
                            onClick={() => handleDeleteServiceItem(index)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="grid grid-cols-3 gap-4 p-4 bg-muted/50 rounded-lg">
                <div className="text-center">
                  <div className="text-xl font-bold">{formData.serviceItems.length}</div>
                  <div className="text-sm text-muted-foreground">服务项数量</div>
                </div>
                <div className="text-center">
                  <div className="text-xl font-bold">{totalDuration}</div>
                  <div className="text-sm text-muted-foreground">总时长 (分钟)</div>
                </div>
                <div className="text-center">
                  <div className="text-xl font-bold text-red-500">¥{totalPrice.toFixed(2)}</div>
                  <div className="text-sm text-muted-foreground">总价 (元)</div>
                </div>
              </div>
            </div>

            <hr className="border-border" />

            <div className="flex gap-3">
              <Button type="button" disabled={submitLoading} onClick={handleSubmit}>
                {submitLoading ? '保存中...' : '保存模板'}
              </Button>
              <Button type="button" variant="outline" onClick={handlePreview}>
                <Eye className="h-4 w-4 mr-2" />
                预览模板
              </Button>
              <Button type="button" variant="outline" onClick={handleBack}>
                取消
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Dialog open={previewVisible} onOpenChange={setPreviewVisible}>
        <DialogContent className="max-w-[700px]">
          <DialogHeader>
            <DialogTitle>模板预览</DialogTitle>
            <DialogDescription className="sr-only">预览服务模板的服务项与汇总信息</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">{formData.name || '未命名模板'}</h3>
            <p className="text-muted-foreground">{formData.description || '暂无描述'}</p>
            <hr className="border-border" />
            <div className="flex flex-wrap gap-4 text-sm">
              <span>类目：{getCategoryLabel(formData.category) || '未选择'}</span>
              <span>服务项：{formData.serviceItems.length} 个</span>
              <span>总时长：{formatDuration(totalDuration)}</span>
              <span>总价：¥{totalPrice.toFixed(2)}</span>
            </div>
            <hr className="border-border" />
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="py-3 px-4 text-left text-sm font-medium text-muted-foreground">服务名称</th>
                    <th className="py-3 px-4 text-left text-sm font-medium text-muted-foreground">描述</th>
                    <th className="py-3 px-4 text-right text-sm font-medium text-muted-foreground">价格 (元)</th>
                    <th className="py-3 px-4 text-right text-sm font-medium text-muted-foreground">时长 (分钟)</th>
                  </tr>
                </thead>
                <tbody>
                  {formData.serviceItems.map((item, index) => (
                    <tr key={index} className="border-b last:border-0">
                      <td className="py-3 px-4 text-sm">{item.name || '-'}</td>
                      <td className="py-3 px-4 text-sm text-muted-foreground">{item.description || '-'}</td>
                      <td className="py-3 px-4 text-sm text-right">¥{(Number(item.price) || 0).toFixed(2)}</td>
                      <td className="py-3 px-4 text-sm text-right">{item.duration}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setPreviewVisible(false)}>
              关闭
            </Button>
            <Button type="button" onClick={() => setPreviewVisible(false)}>
              确认使用此模板
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default ServiceTemplateEdit
