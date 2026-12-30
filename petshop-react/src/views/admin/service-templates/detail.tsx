import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import {
  ArrowLeft,
  Edit,
  Copy,
  Eye,
  Trash2,
  Store,
  Stethoscope,
  GraduationCap,
  Home,
  Camera,
  HelpCircle
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from '@/components/ui/Dialog'
import {
  getServiceTemplateDetail,
  getServiceTemplateUsageStats,
  deleteServiceTemplate,
  toggleServiceTemplate,
  copyServiceTemplate,
  type ServiceTemplateItem
} from '@/api/serviceTemplate'

type TemplateVariant = 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning'

interface TemplateData {
  id: number | string
  name: string
  description: string
  category: string
  status: 'enabled' | 'disabled'
  serviceItems: ServiceTemplateItem[]
  serviceItemCount: number
  usageCount: number
  createdAt: string
  updatedAt: string
}

interface UsageStats {
  usageCount: number
  serviceCount: number
  merchantCount: number
  lastUsedAt: string
  merchants: Array<{
    merchantName: string
    serviceCount: number
    appliedAt: string
  }>
}

const categoryMap: Record<
  string,
  { label: string; variant: TemplateVariant; icon: any; color: string }
> = {
  grooming: { label: '宠物美容', variant: 'default', icon: Store, color: '#3b82f6' },
  medical: { label: '宠物医疗', variant: 'destructive', icon: Stethoscope, color: '#ef4444' },
  training: { label: '宠物训练', variant: 'warning', icon: GraduationCap, color: '#f59e0b' },
  boarding: { label: '宠物寄养', variant: 'secondary', icon: Home, color: '#6b7280' },
  photography: { label: '宠物摄影', variant: 'success', icon: Camera, color: '#22c55e' },
  other: { label: '其他', variant: 'outline', icon: HelpCircle, color: '#6b7280' }
}

const getCategoryLabel = (category: string) => categoryMap[category]?.label || category
const getCategoryVariant = (category: string): TemplateVariant =>
  categoryMap[category]?.variant || 'outline'
const getCategoryIcon = (category: string) => categoryMap[category]?.icon || HelpCircle
const getCategoryColor = (category: string) => categoryMap[category]?.color || '#6b7280'

const formatDate = (dateString?: string) => {
  if (!dateString) return '暂无数据'
  return new Date(dateString).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const formatRelativeTime = (dateString?: string) => {
  if (!dateString) return '暂无数据'
  const days = Math.floor((new Date().getTime() - new Date(dateString).getTime()) / (1000 * 60 * 60 * 24))
  if (days === 0) return '今天'
  if (days === 1) return '1 天前'
  if (days < 7) return `${days}天前`
  if (days < 30) return `${Math.floor(days / 7)}周前`
  if (days < 365) return `${Math.floor(days / 30)}月前`
  return `${Math.floor(days / 365)}年前`
}

const formatDuration = (minutes: number) => {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return hours > 0 ? `${hours}小时${mins}分钟` : `${mins}分钟`
}

const ServiceTemplateDetail = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const idParam = searchParams.get('id') || ''
  const templateId = Number(idParam)
  const hasValidId = !!idParam && Number.isFinite(templateId) && templateId > 0
  const [loading, setLoading] = useState(false)
  const [previewVisible, setPreviewVisible] = useState(false)
  const [templateData, setTemplateData] = useState<TemplateData>({
    id: '',
    name: '',
    description: '',
    category: '',
    status: 'enabled',
    serviceItems: [],
    serviceItemCount: 0,
    usageCount: 0,
    createdAt: '',
    updatedAt: ''
  })
  const [usageStats, setUsageStats] = useState<UsageStats>({
    usageCount: 0,
    serviceCount: 0,
    merchantCount: 0,
    lastUsedAt: '',
    merchants: []
  })

  useEffect(() => {
    if (!hasValidId) {
      toast.error('模板 ID 不能为空或无效')
      navigate(-1)
      return
    }

    let active = true
    setLoading(true)
    getServiceTemplateDetail(templateId)
      .then((res: any) => {
        if (!active) return
        const data = res?.data || res
        setTemplateData((prev) => ({ ...prev, ...data, serviceItems: data.serviceItems || [] }))
      })
      .catch(() => {
        if (active) toast.error('加载模板详情失败')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    getServiceTemplateUsageStats(templateId)
      .then((res: any) => {
        if (!active) return
        const data = res?.data || res
        setUsageStats((prev) => ({ ...prev, ...data, merchants: data?.merchants || [] }))
      })
      .catch((error) => console.error('加载使用统计失败', error))

    return () => {
      active = false
    }
  }, [hasValidId, templateId, navigate])

  const totalDuration = (templateData.serviceItems || []).reduce((sum, item) => sum + item.duration, 0)
  const totalPrice = (templateData.serviceItems || []).reduce((sum, item) => sum + item.price, 0)

  const handleBack = () => navigate(-1)
  const handleEditTemplate = () => navigate(`/admin/service-templates/edit?id=${templateData.id}`)

  const handleCopyTemplate = async () => {
    if (!window.confirm('确定要复制该模板吗？')) return
    try {
      await copyServiceTemplate(templateData.id)
      toast.success('复制成功')
    } catch {
      toast.error('复制失败')
    }
  }

  const handleToggleStatus = async () => {
    const newStatus = templateData.status === 'enabled' ? 'disabled' : 'enabled'
    const action = newStatus === 'enabled' ? '启用' : '禁用'
    if (!window.confirm(`确定要${action}该模板吗？`)) return
    try {
      await toggleServiceTemplate(templateData.id, { status: newStatus })
      setTemplateData((prev) => ({ ...prev, status: newStatus }))
      toast.success(`${action}成功`)
    } catch {
      toast.error(`${action}失败`)
    }
  }

  const handleDelete = async () => {
    if (!window.confirm('确定要删除该模板吗？此操作不可恢复！')) return
    try {
      await deleteServiceTemplate(templateData.id)
      toast.success('删除成功')
      navigate('/admin/service-templates')
    } catch {
      toast.error('删除失败')
    }
  }

  const CategoryIcon = getCategoryIcon(templateData.category)

  return (
    <div className="p-6">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" onClick={handleBack}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          返回
        </Button>
        <h2 className="text-xl font-semibold">服务模板详情</h2>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
              <div className="flex items-center justify-between p-6 pb-2">
                <h3 className="text-lg font-semibold">基本信息</h3>
                <Badge variant={templateData.status === 'enabled' ? 'success' : 'secondary'}>
                  {templateData.status === 'enabled' ? '已启用' : '已禁用'}
                </Badge>
              </div>
              <div className="p-6 pt-2">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <span className="text-sm text-muted-foreground">模板 ID</span>
                    <div className="font-medium">{templateData.id}</div>
                  </div>
                  <div className="space-y-1">
                    <span className="text-sm text-muted-foreground">模板名称</span>
                    <div className="font-medium">{templateData.name}</div>
                  </div>
                  <div className="space-y-1 col-span-2">
                    <span className="text-sm text-muted-foreground">适用类目</span>
                    <div>
                      <Badge variant={getCategoryVariant(templateData.category)}>
                        {getCategoryLabel(templateData.category)}
                      </Badge>
                    </div>
                  </div>
                  <div className="space-y-1 col-span-2">
                    <span className="text-sm text-muted-foreground">模板描述</span>
                    <div>{templateData.description || '暂无描述'}</div>
                  </div>
                  <div className="space-y-1">
                    <span className="text-sm text-muted-foreground">创建时间</span>
                    <div>{formatDate(templateData.createdAt)}</div>
                  </div>
                  <div className="space-y-1">
                    <span className="text-sm text-muted-foreground">更新时间</span>
                    <div>{formatDate(templateData.updatedAt)}</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
              <div className="flex justify-between items-center p-6 pb-2">
                <h3 className="text-lg font-semibold">服务项列表</h3>
                <Button size="sm" onClick={handleEditTemplate}>
                  编辑模板
                </Button>
              </div>
              <div className="p-6 pt-2">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="py-3 px-4 text-left text-sm font-medium text-muted-foreground w-16">序号</th>
                        <th className="py-3 px-4 text-left text-sm font-medium text-muted-foreground">服务名称</th>
                        <th className="py-3 px-4 text-left text-sm font-medium text-muted-foreground">服务描述</th>
                        <th className="py-3 px-4 text-right text-sm font-medium text-muted-foreground w-28">价格 (元)</th>
                        <th className="py-3 px-4 text-right text-sm font-medium text-muted-foreground w-28">时长 (分钟)</th>
                        <th className="py-3 px-4 text-center text-sm font-medium text-muted-foreground w-20">排序</th>
                      </tr>
                    </thead>
                    <tbody>
                      {templateData.serviceItems.map((item, index) => (
                        <tr key={index} className="border-b last:border-0 hover:bg-muted/50">
                          <td className="py-3 px-4 text-sm text-center">{index + 1}</td>
                          <td className="py-3 px-4 text-sm font-medium">{item.name}</td>
                          <td className="py-3 px-4 text-sm text-muted-foreground">{item.description || '-'}</td>
                          <td className="py-3 px-4 text-sm text-right text-red-500 font-medium">
                            ¥{(item.price || 0).toFixed(2)}
                          </td>
                          <td className="py-3 px-4 text-sm text-right">{item.duration}</td>
                          <td className="py-3 px-4 text-sm text-center">{item.sort}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="grid grid-cols-3 gap-4 mt-4 p-4 bg-muted/50 rounded-lg">
                  <div className="text-center">
                    <div className="text-xl font-bold">{templateData.serviceItems.length}</div>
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
            </div>

            <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
              <div className="p-6 pb-2">
                <h3 className="text-lg font-semibold">使用统计</h3>
              </div>
              <div className="p-6 pt-2">
                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div className="text-center">
                    <div className="text-2xl font-bold">{usageStats.usageCount}</div>
                    <div className="text-sm text-muted-foreground">使用次数</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">{usageStats.serviceCount}</div>
                    <div className="text-sm text-muted-foreground">创建服务数</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">{formatRelativeTime(usageStats.lastUsedAt)}</div>
                    <div className="text-sm text-muted-foreground">最近使用时间</div>
                  </div>
                </div>

                <hr className="border-border mb-4" />

                <h4 className="font-medium mb-4">使用商家列表</h4>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="py-3 px-4 text-left text-sm font-medium text-muted-foreground">商家名称</th>
                        <th className="py-3 px-4 text-center text-sm font-medium text-muted-foreground w-28">创建服务数</th>
                        <th className="py-3 px-4 text-center text-sm font-medium text-muted-foreground w-36">应用时间</th>
                      </tr>
                    </thead>
                    <tbody>
                      {usageStats.merchants.map((merchant, index) => (
                        <tr key={index} className="border-b last:border-0 hover:bg-muted/50">
                          <td className="py-3 px-4 text-sm">{merchant.merchantName}</td>
                          <td className="py-3 px-4 text-sm text-center">{merchant.serviceCount}</td>
                          <td className="py-3 px-4 text-sm text-center">{formatDate(merchant.appliedAt)}</td>
                        </tr>
                      ))}
                      {usageStats.merchants.length === 0 && (
                        <tr>
                          <td colSpan={3} className="py-8 text-center text-muted-foreground">
                            暂无数据
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
              <div className="p-6 pb-2">
                <h3 className="text-lg font-semibold">快捷操作</h3>
              </div>
              <div className="p-6 space-y-3">
                <Button className="w-full" onClick={handleEditTemplate}>
                  <Edit className="h-4 w-4 mr-2" />
                  编辑模板
                </Button>
                <Button variant="outline" className="w-full" onClick={handleCopyTemplate}>
                  <Copy className="h-4 w-4 mr-2" />
                  复制模板
                </Button>
                <Button variant="outline" className="w-full" onClick={() => setPreviewVisible(true)}>
                  <Eye className="h-4 w-4 mr-2" />
                  预览模板
                </Button>
                <Button
                  variant={templateData.status === 'enabled' ? 'secondary' : 'default'}
                  className="w-full"
                  onClick={handleToggleStatus}
                >
                  {templateData.status === 'enabled' ? '禁用模板' : '启用模板'}
                </Button>
                <hr className="border-border" />
                <Button variant="destructive" className="w-full" onClick={handleDelete}>
                  <Trash2 className="h-4 w-4 mr-2" />
                  删除模板
                </Button>
              </div>
            </div>

            <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
              <div className="p-6 pb-2">
                <h3 className="text-lg font-semibold">类目信息</h3>
              </div>
              <div className="p-6 pt-2">
                <div className="flex items-center gap-4">
                  <CategoryIcon className="h-12 w-12" style={{ color: getCategoryColor(templateData.category) }} />
                  <div>
                    <h4 className="font-medium">{getCategoryLabel(templateData.category)}</h4>
                    <p className="text-sm text-muted-foreground">
                      适用商家数量：{usageStats.merchantCount || 0}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <Dialog open={previewVisible} onOpenChange={setPreviewVisible}>
        <DialogContent className="max-w-[700px]">
          <DialogHeader>
            <DialogTitle>模板预览</DialogTitle>
            <DialogDescription className="sr-only">服务模板内容预览</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">{templateData.name}</h3>
            <p className="text-muted-foreground">{templateData.description}</p>
            <hr className="border-border" />
            <div className="flex flex-wrap gap-4 text-sm">
              <span>类目：{getCategoryLabel(templateData.category)}</span>
              <span>服务项：{templateData.serviceItems.length} 个</span>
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
                  {templateData.serviceItems.map((item, index) => (
                    <tr key={index} className="border-b last:border-0">
                      <td className="py-3 px-4 text-sm">{item.name}</td>
                      <td className="py-3 px-4 text-sm text-muted-foreground">{item.description || '-'}</td>
                      <td className="py-3 px-4 text-sm text-right">¥{(item.price || 0).toFixed(2)}</td>
                      <td className="py-3 px-4 text-sm text-right">{item.duration}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPreviewVisible(false)}>
              关闭
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default ServiceTemplateDetail
