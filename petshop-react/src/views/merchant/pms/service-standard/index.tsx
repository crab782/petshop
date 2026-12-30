import { useRef } from 'react'
import React, { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, Plus } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { Card, CardContent } from '@/components/ui/Card'
import { Switch } from '@/components/ui/Switch'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/Dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Label } from '@/components/ui/Label'
import {
  updateServiceStandard,
  getServiceItemDetail,
  type PmsServiceStandard,
  type ServiceStandardUpdateRequest,
  type PmsServiceItem
} from '@/api/pms'

const standardTypes = [
  { value: 'quality', label: '质量标准' },
  { value: 'hygiene', label: '卫生标准' },
  { value: 'safety', label: '安全标准' },
  { value: 'service', label: '服务标准' },
  { value: 'technical', label: '技术标准' },
  { value: 'other', label: '其他标准' }
]

const ServiceStandardPage: React.FC = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const rawServiceItemId = searchParams.get('serviceItemId')
  const parsedServiceItemId = Number(rawServiceItemId)
  const serviceItemId = Number.isFinite(parsedServiceItemId) && parsedServiceItemId > 0 ? parsedServiceItemId : 0

  const [standard, setStandard] = useState<PmsServiceStandard | null>(null)
  const [loading, setLoading] = useState(false)
  const [dialogVisible, setDialogVisible] = useState(false)
  const [dialogTitle, setDialogTitle] = useState('编辑服务标准')
  const [serviceItem, setServiceItem] = useState<PmsServiceItem | null>(null)

  const [formData, setFormData] = useState<ServiceStandardUpdateRequest>({
    standardName: '',
    standardType: 'quality',
    standardContent: '',
    status: 1
  })

  const loadServiceItem = async () => {
    if (!serviceItemId) {
      toast.warning('未指定服务项目')
      navigate(-1)
      return
    }

    setLoading(true)
    try {
      const detail = await getServiceItemDetail(serviceItemId)
      setServiceItem((detail as any).data)
    } catch (error) {
      toast.error('获取服务项目信息失败')
      console.error('获取服务项目信息失败:', error)
    } finally {
      setLoading(false)
    }
  }
  const loadServiceItemRef = useRef(loadServiceItem)
  loadServiceItemRef.current = loadServiceItem

  useEffect(() => {
    setServiceItem(null)
    setStandard(null)
    loadServiceItemRef.current()
  }, [serviceItemId, loadServiceItemRef])

  const handleEdit = () => {
    if (standard) {
      setFormData({
        standardName: standard.standardName,
        standardType: standard.standardType,
        standardContent: standard.standardContent,
        status: standard.status
      })
    } else {
      setFormData({
        standardName: '',
        standardType: 'quality',
        standardContent: '',
        status: 1
      })
    }
    setDialogTitle(standard ? '编辑服务标准' : '添加服务标准')
    setDialogVisible(true)
  }

  const handleSave = async () => {
    if (!serviceItemId) {
      toast.error('未指定服务项目')
      return
    }
    if (!formData.standardName) {
      toast.error('请输入标准名称')
      return
    }
    if (!formData.standardContent) {
      toast.error('请输入标准要求')
      return
    }

    setLoading(true)
    try {
      await updateServiceStandard(serviceItemId, formData)
      toast.success('服务标准保存成功')
      setDialogVisible(false)
    } catch (error) {
      toast.error('保存服务标准失败')
      console.error('保存服务标准失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleBack = () => {
    navigate(-1)
  }

  const getStandardTypeLabel = (type: string) => {
    return standardTypes.find(t => t.value === type)?.label || type
  }

  return (
    <div className="pms-service-standard">
      <div className="flex justify-between items-center mb-5">
        <h2 className="text-xl font-semibold text-gray-900">服务标准管理</h2>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleBack}>
            <ArrowLeft className="w-4 h-4 mr-1" />
            返回
          </Button>
          <Button onClick={handleEdit}>
            <Plus className="w-4 h-4 mr-1" />
            {standard ? '编辑标准' : '添加标准'}
          </Button>
        </div>
      </div>

      {serviceItem && (
        <div className="service-info-card mb-4 p-4 rounded-lg border bg-card">
          <h3 className="text-base font-semibold mb-3">当前服务项目</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">服务名称：</span>
              <span className="font-medium">{serviceItem.name}</span>
            </div>
            <div>
              <span className="text-muted-foreground">服务编码：</span>
              <span className="font-medium">{serviceItem.code || '-'}</span>
            </div>
            <div>
              <span className="text-muted-foreground">服务价格：</span>
              <span className="font-medium">¥{serviceItem.price}</span>
            </div>
            <div>
              <span className="text-muted-foreground">服务时长：</span>
              <span className="font-medium">{serviceItem.duration}分钟</span>
            </div>
            <div>
              <span className="text-muted-foreground">服务类型：</span>
              <span className="font-medium">{serviceItem.type || '其他'}</span>
            </div>
            <div>
              <span className="text-muted-foreground">状态：</span>
              <Badge variant={serviceItem.status === 1 ? 'default' : 'secondary'}>
                {serviceItem.status === 1 ? '启用' : '禁用'}
              </Badge>
            </div>
          </div>
        </div>
      )}

      <div className="standard-card p-4 rounded-lg border bg-card">
        <div className="flex justify-between items-center mb-4">
          <span className="text-base font-semibold">质量标准</span>
        </div>

        {loading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : standard ? (
          <div className="standard-content">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="p-3 rounded-lg bg-gray-50/50">
                <span className="text-muted-foreground">标准名称：</span>
                <span className="font-medium">{standard.standardName}</span>
              </div>
              <div className="p-3 rounded-lg bg-gray-50/50">
                <span className="text-muted-foreground">标准类型：</span>
                <Badge variant="outline">{getStandardTypeLabel(standard.standardType)}</Badge>
              </div>
              <div className="p-3 rounded-lg bg-gray-50/50 md:col-span-2">
                <span className="text-muted-foreground">标准要求：</span>
                <p className="mt-1 whitespace-pre-wrap">{standard.standardContent}</p>
              </div>
              <div className="p-3 rounded-lg bg-gray-50/50">
                <span className="text-muted-foreground">状态：</span>
                <Badge variant={standard.status === 1 ? 'default' : 'secondary'}>
                  {standard.status === 1 ? '启用' : '禁用'}
                </Badge>
              </div>
              <div className="p-3 rounded-lg bg-gray-50/50">
                <span className="text-muted-foreground">更新时间：</span>
                <span>{standard.updatedAt ? new Date(standard.updatedAt).toLocaleString('zh-CN') : '-'}</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            暂无服务标准，请点击「添加标准」添加
          </div>
        )}
      </div>

      <Dialog open={dialogVisible} onOpenChange={setDialogVisible}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>{dialogTitle}</DialogTitle>
            <DialogDescription>请填写服务标准的详细信息</DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="standardName">标准名称</Label>
              <Input
                id="standardName"
                value={formData.standardName}
                onChange={(e) => setFormData(prev => ({ ...prev, standardName: e.target.value }))}
                placeholder="请输入标准名称"
                maxLength={100}
              />
            </div>

            <div className="grid gap-2">
              <Label>标准类型</Label>
              <div className="flex flex-wrap gap-4">
                {standardTypes.map(type => (
                  <label key={type.value} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      value={type.value}
                      checked={formData.standardType === type.value}
                      onChange={() => setFormData(prev => ({ ...prev, standardType: type.value as any }))}
                      className="h-4 w-4"
                    />
                    <span className="text-sm">{type.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="standardContent">标准要求</Label>
              <textarea
                id="standardContent"
                value={formData.standardContent}
                onChange={(e) => setFormData(prev => ({ ...prev, standardContent: e.target.value }))}
                placeholder="请输入标准要求的详细内容"
                maxLength={2000}
                rows={6}
                className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="status">启用状态</Label>
              <div className="flex items-center gap-2">
                <Switch
                  checked={formData.status === 1}
                  onCheckedChange={(v) => setFormData(prev => ({ ...prev, status: v ? 1 : 0 }))}
                />
                <span className="text-sm text-muted-foreground">
                  {formData.status === 1 ? '启用' : '禁用'}
                </span>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogVisible(false)}>取消</Button>
            <Button disabled={loading} onClick={handleSave}>保存</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default ServiceStandardPage
