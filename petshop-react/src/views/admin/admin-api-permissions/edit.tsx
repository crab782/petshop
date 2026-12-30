import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft } from 'lucide-react'
import {
  getPermissionsByAppId,
  grantPermission,
  type ApiPermission,
} from '@/api/open-api/permission'
import { getApplications, type ApiApplicationDTO } from '@/api/open-api/application'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Badge } from '@/components/ui/Badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select'

const permissionTypeOptions = [
  { value: 'read', label: '只读（read）' },
  { value: 'write', label: '读写（write）' },
  { value: 'admin', label: '管理（admin）' },
]

const formatDateTime = (value?: string) => (value ? value.replace('T', ' ').slice(0, 19) : '-')

function InfoItem({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="rounded-lg border p-3">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 break-all text-sm">{value}</div>
    </div>
  )
}

export default function AdminApiPermissionEditPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const idParam = searchParams.get('id') || ''
  const appIdParam = searchParams.get('appId') || ''
  const isEdit = !!idParam

  const [applications, setApplications] = useState<ApiApplicationDTO[]>([])
  const [appId, setAppId] = useState(appIdParam)
  const [apiPath, setApiPath] = useState('')
  const [apiName, setApiName] = useState('')
  const [permissionType, setPermissionType] = useState('read')
  const [submitting, setSubmitting] = useState(false)

  const [loading, setLoading] = useState(false)
  const [detail, setDetail] = useState<ApiPermission | null>(null)

  useEffect(() => {
    const loadApplications = async () => {
      try {
        const res = await getApplications()
        setApplications(Array.isArray(res) ? res : [])
      } catch {
        toast.error('加载应用列表失败')
        setApplications([])
      }
    }
    loadApplications()
  }, [])

  const loadDetail = useCallback(async () => {
    if (!isEdit || !appIdParam || !idParam) return
    setLoading(true)
    try {
      const res = await getPermissionsByAppId(Number(appIdParam))
      const target = (Array.isArray(res) ? res : []).find((item) => String(item.id) === idParam)
      if (!target) {
        toast.error('权限不存在')
        setDetail(null)
        return
      }
      setDetail(target)
    } catch {
      toast.error('获取权限详情失败')
      setDetail(null)
    } finally {
      setLoading(false)
    }
  }, [isEdit, appIdParam, idParam])

  useEffect(() => {
    loadDetail()
  }, [loadDetail])

  const handleBack = () => navigate('/admin/api-management/permissions')

  const handleSubmit = async () => {
    if (!appId) {
      toast.warning('请选择应用')
      return
    }
    if (!apiPath.trim()) {
      toast.warning('请输入 API 路径')
      return
    }
    if (!apiName.trim()) {
      toast.warning('请输入 API 名称')
      return
    }
    setSubmitting(true)
    try {
      await grantPermission({
        appId: Number(appId),
        apiPath: apiPath.trim(),
        apiName: apiName.trim(),
        permissionType,
      })
      toast.success('权限授予成功')
      handleBack()
    } catch {
      toast.error('权限授予失败')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm" onClick={handleBack}>
                <ArrowLeft className="mr-1 h-4 w-4" /> 返回
              </Button>
              <CardTitle className="text-lg">{isEdit ? '权限详情' : '授予权限'}</CardTitle>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isEdit ? (
            loading ? (
              <div className="py-8 text-center text-muted-foreground">加载中...</div>
            ) : !detail ? (
              <div className="py-8 text-center text-muted-foreground">权限不存在</div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                  <InfoItem label="权限 ID" value={detail.id} />
                  <InfoItem label="应用 ID" value={detail.appId} />
                  <InfoItem label="API 名称" value={detail.apiName || '-'} />
                  <InfoItem label="API 路径" value={<span className="font-mono">{detail.apiPath}</span>} />
                  <InfoItem label="权限类型" value={detail.permissionType || '-'} />
                  <InfoItem
                    label="状态"
                    value={
                      <Badge variant={detail.enabled ? 'success' : 'secondary'}>
                        {detail.enabled ? '启用' : '停用'}
                      </Badge>
                    }
                  />
                  <InfoItem label="创建时间" value={formatDateTime(detail.createdAt)} />
                  <InfoItem label="更新时间" value={formatDateTime(detail.updatedAt)} />
                </div>
                <p className="text-sm text-muted-foreground">
                  后端未提供权限更新接口，如需调整权限，请在权限配置页撤销后重新授予。
                </p>
              </div>
            )
          ) : (
            <div className="max-w-xl space-y-4">
              <div className="space-y-2">
                <Label>应用</Label>
                <Select value={appId} onValueChange={setAppId}>
                  <SelectTrigger>
                    <SelectValue placeholder="请选择应用" />
                  </SelectTrigger>
                  <SelectContent>
                    {applications.map((app) => (
                      <SelectItem key={app.id} value={String(app.id)}>
                        {app.name || `应用 ${app.id}`}（ID: {app.id}）
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="api-name">API 名称</Label>
                <Input
                  id="api-name"
                  value={apiName}
                  onChange={(e) => setApiName(e.target.value)}
                  placeholder="如：商品列表"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="api-path">API 路径</Label>
                <Input
                  id="api-path"
                  value={apiPath}
                  onChange={(e) => setApiPath(e.target.value)}
                  placeholder="如：/api/v1/products"
                />
              </div>
              <div className="space-y-2">
                <Label>权限类型</Label>
                <Select value={permissionType} onValueChange={setPermissionType}>
                  <SelectTrigger>
                    <SelectValue placeholder="请选择权限类型" />
                  </SelectTrigger>
                  <SelectContent>
                    {permissionTypeOptions.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex gap-2">
                <Button onClick={handleSubmit} disabled={submitting}>
                  {submitting ? '提交中...' : '确定授予'}
                </Button>
                <Button variant="outline" onClick={handleBack}>
                  取消
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
