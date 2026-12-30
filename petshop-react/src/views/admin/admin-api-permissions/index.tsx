import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Plus, RefreshCw, Search, ShieldCheck, Trash2 } from 'lucide-react'
import {
  getPermissionsByAppId,
  revokePermission,
  checkPermission,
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
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/Table'
import { DataPagination } from '@/components/business/DataPagination'

const typeMeta: Record<string, { label: string; variant: 'success' | 'warning' | 'destructive' | 'secondary' }> = {
  read: { label: '只读', variant: 'secondary' },
  write: { label: '读写', variant: 'warning' },
  admin: { label: '管理', variant: 'destructive' },
}

const formatDateTime = (value?: string) => (value ? value.replace('T', ' ').slice(0, 19) : '-')

export default function AdminApiPermissionsPage() {
  const navigate = useNavigate()
  const [applications, setApplications] = useState<ApiApplicationDTO[]>([])
  const [appId, setAppId] = useState('')
  const [loading, setLoading] = useState(false)
  const [list, setList] = useState<ApiPermission[]>([])
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [tick, setTick] = useState(0)

  const [revokeTarget, setRevokeTarget] = useState<ApiPermission | null>(null)
  const [revokeOpen, setRevokeOpen] = useState(false)
  const [revoking, setRevoking] = useState(false)

  const [checkOpen, setCheckOpen] = useState(false)
  const [checkPath, setCheckPath] = useState('')
  const [checking, setChecking] = useState(false)
  const [checkResult, setCheckResult] = useState<boolean | null>(null)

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

  const loadData = useCallback(async () => {
    if (!appId) {
      setList([])
      return
    }
    setLoading(true)
    try {
      const res = await getPermissionsByAppId(Number(appId))
      setList(Array.isArray(res) ? res : [])
    } catch {
      toast.error('加载权限列表失败')
      setList([])
    } finally {
      setLoading(false)
    }
  }, [appId, tick])

  useEffect(() => {
    setPage(1)
    loadData()
  }, [loadData])

  const pagedList = useMemo(() => {
    const start = (page - 1) * pageSize
    return list.slice(start, start + pageSize)
  }, [list, page, pageSize])

  const handleCreate = () => {
    if (!appId) {
      toast.warning('请先选择应用')
      return
    }
    navigate(`/admin/api-management/permissions/edit?action=create&appId=${appId}`)
  }

  const handleView = (row: ApiPermission) => {
    navigate(`/admin/api-management/permissions/edit?action=edit&id=${row.id}&appId=${row.appId}`)
  }

  const openRevoke = (row: ApiPermission) => {
    setRevokeTarget(row)
    setRevokeOpen(true)
  }

  const handleRevoke = async () => {
    if (!revokeTarget) return
    setRevoking(true)
    try {
      await revokePermission(revokeTarget.id)
      toast.success('权限已撤销')
      setRevokeOpen(false)
      setRevokeTarget(null)
      setTick((t) => t + 1)
    } catch {
      toast.error('撤销权限失败')
    } finally {
      setRevoking(false)
    }
  }

  const handleCheck = async () => {
    if (!appId) {
      toast.warning('请先选择应用')
      return
    }
    if (!checkPath.trim()) {
      toast.warning('请输入 API 路径')
      return
    }
    setChecking(true)
    setCheckResult(null)
    try {
      const res = await checkPermission({ appId: Number(appId), apiPath: checkPath.trim() })
      setCheckResult(!!res)
    } catch {
      toast.error('检查权限失败')
    } finally {
      setChecking(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="text-lg">权限配置</CardTitle>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setTick((t) => t + 1)}>
                <RefreshCw className="mr-2 h-4 w-4" /> 刷新
              </Button>
              <Button variant="outline" onClick={() => setCheckOpen(true)}>
                <ShieldCheck className="mr-2 h-4 w-4" /> 检查权限
              </Button>
              <Button onClick={handleCreate}>
                <Plus className="mr-2 h-4 w-4" /> 授予权限
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="max-w-md space-y-2">
            <Label>选择应用</Label>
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
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          {!appId ? (
            <div className="py-12 text-center text-muted-foreground">请先选择应用查看其 API 权限</div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>API 名称</TableHead>
                    <TableHead>API 路径</TableHead>
                    <TableHead>权限类型</TableHead>
                    <TableHead>状态</TableHead>
                    <TableHead>创建时间</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={7} className="py-8 text-center text-muted-foreground">
                        加载中...
                      </TableCell>
                    </TableRow>
                  ) : pagedList.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="py-8 text-center text-muted-foreground">
                        暂无权限配置
                      </TableCell>
                    </TableRow>
                  ) : (
                    pagedList.map((row) => (
                      <TableRow key={row.id}>
                        <TableCell>{row.id}</TableCell>
                        <TableCell>{row.apiName || '-'}</TableCell>
                        <TableCell className="font-mono text-xs">{row.apiPath || '-'}</TableCell>
                        <TableCell>
                          <Badge variant={typeMeta[row.permissionType]?.variant || 'outline'}>
                            {typeMeta[row.permissionType]?.label || row.permissionType || '-'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={row.enabled ? 'success' : 'secondary'}>
                            {row.enabled ? '启用' : '停用'}
                          </Badge>
                        </TableCell>
                        <TableCell>{formatDateTime(row.createdAt)}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button size="sm" variant="outline" onClick={() => handleView(row)}>
                              详情
                            </Button>
                            <Button size="sm" variant="destructive" onClick={() => openRevoke(row)}>
                              <Trash2 className="mr-1 h-4 w-4" /> 撤销
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
              <DataPagination
                className="mt-4"
                currentPage={page}
                pageSize={pageSize}
                total={list.length}
                onPageChange={setPage}
                onSizeChange={(size) => {
                  setPageSize(size)
                  setPage(1)
                }}
                showJumper
              />
            </>
          )}
        </CardContent>
      </Card>

      <Dialog open={revokeOpen} onOpenChange={setRevokeOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>撤销权限</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            确定撤销权限「{revokeTarget?.apiName || revokeTarget?.apiPath || revokeTarget?.id}」吗？
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRevokeOpen(false)}>
              取消
            </Button>
            <Button variant="destructive" onClick={handleRevoke} disabled={revoking}>
              {revoking ? '处理中...' : '确定撤销'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={checkOpen}
        onOpenChange={(open) => {
          setCheckOpen(open)
          if (!open) {
            setCheckResult(null)
            setCheckPath('')
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>检查权限</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-2">
              <Label>API 路径</Label>
              <Input
                value={checkPath}
                onChange={(e) => setCheckPath(e.target.value)}
                placeholder="如：/api/v1/products"
              />
            </div>
            {checkResult !== null ? (
              <div className="text-sm">
                检查结果：
                <Badge variant={checkResult ? 'success' : 'destructive'}>
                  {checkResult ? '有权限' : '无权限'}
                </Badge>
              </div>
            ) : null}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCheckOpen(false)}>
              关闭
            </Button>
            <Button onClick={handleCheck} disabled={checking}>
              <Search className="mr-1 h-4 w-4" />
              {checking ? '检查中...' : '检查'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
