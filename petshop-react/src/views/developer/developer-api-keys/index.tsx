import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Eye, Loader2, Plus, RefreshCw, RotateCw, Trash2 } from 'lucide-react'
import {
  getDeveloperApiKeysByAppId,
  getDeveloperApplications,
  resolveDeveloperId,
  revokeDeveloperApiKey,
  rotateDeveloperApiKey,
  type DeveloperApiKey,
  type DeveloperApplication,
} from '@/api/developer'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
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
import { DataPagination } from '@/components/business/DataPagination'

const statusText: Record<string, string> = {
  active: '启用中',
  inactive: '已禁用',
  revoked: '已撤销',
}

const formatDateTime = (value?: string) => {
  if (!value) return '-'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('zh-CN', { hour12: false })
}

export function DeveloperApiKeys() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [keys, setKeys] = useState<DeveloperApiKey[]>([])
  const [apps, setApps] = useState<DeveloperApplication[]>([])
  const [appId, setAppId] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [detailKey, setDetailKey] = useState<DeveloperApiKey | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [secretInfo, setSecretInfo] = useState<DeveloperApiKey | null>(null)
  const [secretOpen, setSecretOpen] = useState(false)
  const [revokeTarget, setRevokeTarget] = useState<DeveloperApiKey | null>(null)
  const [revoking, setRevoking] = useState(false)
  const [rotatingId, setRotatingId] = useState<number | null>(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const developerId = await resolveDeveloperId()
      const appList = await getDeveloperApplications(developerId, 'user')
      const safeApps = Array.isArray(appList) ? appList : []
      setApps(safeApps)
      const results = await Promise.all(
        safeApps.map(async (app) => {
          try {
            const list = await getDeveloperApiKeysByAppId(app.id)
            return (Array.isArray(list) ? list : []).map((key) => ({
              ...key,
              appName: app.name,
            }))
          } catch {
            return []
          }
        })
      )
      setKeys(results.flat())
    } catch {
      toast.error('加载 API 密钥失败')
      setKeys([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadData()
  }, [loadData])

  const filtered = useMemo(() => {
    return keys.filter((key) => {
      const matchApp = !appId || String(key.appId) === appId
      const matchStatus = !status || key.status === status
      return matchApp && matchStatus
    })
  }, [keys, appId, status])

  const pageData = useMemo(() => {
    const start = (page - 1) * pageSize
    return filtered.slice(start, start + pageSize)
  }, [filtered, page, pageSize])

  const handleRotate = async (key: DeveloperApiKey) => {
    setRotatingId(key.id)
    try {
      const rotated = await rotateDeveloperApiKey(key.id)
      if (rotated) {
        setSecretInfo(rotated)
        setSecretOpen(true)
      }
      toast.success('密钥已轮换，请妥善保存新的 Secret Key')
      await loadData()
    } catch {
      toast.error('轮换密钥失败')
    } finally {
      setRotatingId(null)
    }
  }

  const handleRevoke = async () => {
    if (!revokeTarget) return
    setRevoking(true)
    try {
      await revokeDeveloperApiKey(revokeTarget.id)
      toast.success('密钥已撤销')
      setRevokeTarget(null)
      await loadData()
    } catch {
      toast.error('撤销密钥失败')
    } finally {
      setRevoking(false)
    }
  }

  return (
    <div className="space-y-5 p-5">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>API 密钥</CardTitle>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={loadData} disabled={loading}>
                <RefreshCw className="mr-1 h-4 w-4" />
                刷新
              </Button>
              <Button size="sm" onClick={() => navigate('/developer/api-keys/create')}>
                <Plus className="mr-1 h-4 w-4" />
                创建密钥
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="mb-4 flex flex-wrap items-center gap-4">
            <Select
              value={appId}
              onValueChange={(value) => {
                setAppId(value)
                setPage(1)
              }}
            >
              <SelectTrigger className="w-[220px]">
                <SelectValue placeholder="全部应用" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部应用</SelectItem>
                {apps.map((app) => (
                  <SelectItem key={app.id} value={String(app.id)}>
                    {app.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={status}
              onValueChange={(value) => {
                setStatus(value)
                setPage(1)
              }}
            >
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="全部状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部状态</SelectItem>
                <SelectItem value="active">启用中</SelectItem>
                <SelectItem value="inactive">已禁用</SelectItem>
                <SelectItem value="revoked">已撤销</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {loading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="h-8 w-8 animate-spin text-green-500" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-10 text-center text-muted-foreground">暂无 API 密钥</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="p-3 text-left text-sm font-medium">密钥名称</th>
                    <th className="p-3 text-left text-sm font-medium">所属应用</th>
                    <th className="p-3 text-left text-sm font-medium">Access Key</th>
                    <th className="p-3 text-left text-sm font-medium">状态</th>
                    <th className="p-3 text-left text-sm font-medium">每日限额</th>
                    <th className="p-3 text-left text-sm font-medium">速率限制</th>
                    <th className="p-3 text-left text-sm font-medium">过期时间</th>
                    <th className="p-3 text-left text-sm font-medium">最近使用</th>
                    <th className="w-56 p-3 text-left text-sm font-medium">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {pageData.map((key) => (
                    <tr key={key.id} className="border-b hover:bg-muted/50">
                      <td className="p-3 text-sm font-medium">{key.keyName}</td>
                      <td className="p-3 text-sm">
                        {apps.find((app) => app.id === key.appId)?.name || `应用#${key.appId}`}
                      </td>
                      <td className="p-3 text-xs break-all">{key.accessKey}</td>
                      <td className="p-3">
                        <Badge
                          variant={
                            key.status === 'active'
                              ? 'default'
                              : key.status === 'revoked'
                                ? 'destructive'
                                : 'secondary'
                          }
                        >
                          {statusText[key.status] || key.status}
                        </Badge>
                      </td>
                      <td className="p-3 text-sm">{key.dailyLimit ?? '-'}</td>
                      <td className="p-3 text-sm">{key.rateLimit ?? '-'}</td>
                      <td className="p-3 text-sm">{formatDateTime(key.expiresAt)}</td>
                      <td className="p-3 text-sm">{formatDateTime(key.lastUsedAt)}</td>
                      <td className="p-3">
                        <div className="flex flex-wrap items-center gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setDetailKey(key)
                              setDetailOpen(true)
                            }}
                          >
                            <Eye className="mr-1 h-4 w-4" />
                            查看
                          </Button>
                          {key.status !== 'revoked' ? (
                            <>
                              <Button
                                variant="ghost"
                                size="sm"
                                loading={rotatingId === key.id}
                                onClick={() => handleRotate(key)}
                              >
                                <RotateCw className="mr-1 h-4 w-4" />
                                轮换
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-red-600"
                                onClick={() => setRevokeTarget(key)}
                              >
                                <Trash2 className="mr-1 h-4 w-4" />
                                撤销
                              </Button>
                            </>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {filtered.length > 0 ? (
            <div className="mt-4">
              <DataPagination
                currentPage={page}
                pageSize={pageSize}
                total={filtered.length}
                pageSizes={[10, 20, 50]}
                onPageChange={setPage}
                onSizeChange={(size) => {
                  setPageSize(size)
                  setPage(1)
                }}
              />
            </div>
          ) : null}
        </CardContent>
      </Card>

      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>密钥详情</DialogTitle>
          </DialogHeader>
          {detailKey ? (
            <div className="grid grid-cols-2 gap-4 py-2">
              {[
                ['密钥名称', detailKey.keyName],
                ['所属应用', apps.find((app) => app.id === detailKey.appId)?.name || `应用#${detailKey.appId}`],
                ['状态', statusText[detailKey.status] || detailKey.status],
                ['Access Key', detailKey.accessKey],
                ['每日限额', detailKey.dailyLimit ?? '-'],
                ['速率限制', detailKey.rateLimit ?? '-'],
                ['过期时间', formatDateTime(detailKey.expiresAt)],
                ['最近使用', formatDateTime(detailKey.lastUsedAt)],
                ['创建时间', formatDateTime(detailKey.createdAt)],
              ].map(([label, value]) => (
                <div key={label} className="flex rounded-md border">
                  <div className="w-28 shrink-0 border-r bg-muted px-4 py-3 text-sm text-muted-foreground">{label}</div>
                  <div className="flex-1 px-4 py-3 text-sm break-all">{value}</div>
                </div>
              ))}
              <div className="col-span-2 flex rounded-md border">
                <div className="w-28 shrink-0 border-r bg-muted px-4 py-3 text-sm text-muted-foreground">IP 白名单</div>
                <div className="flex-1 px-4 py-3 text-sm break-all">{detailKey.ipWhitelist || '-'}</div>
              </div>
              <div className="col-span-2 flex rounded-md border">
                <div className="w-28 shrink-0 border-r bg-muted px-4 py-3 text-sm text-muted-foreground">备注</div>
                <div className="flex-1 px-4 py-3 text-sm whitespace-pre-wrap">{detailKey.remark || '-'}</div>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog open={secretOpen} onOpenChange={setSecretOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>新的密钥信息</DialogTitle>
          </DialogHeader>
          {secretInfo ? (
            <div className="space-y-4 py-2">
              <div className="rounded-md bg-yellow-50 p-3 text-sm text-yellow-800">
                Secret Key 仅在此时展示，请妥善保存。
              </div>
              <div className="space-y-3">
                <div>
                  <div className="mb-1 text-xs text-muted-foreground">Access Key</div>
                  <div className="break-all rounded-md border bg-muted px-3 py-2 text-sm">
                    {secretInfo.accessKey}
                  </div>
                </div>
                <div>
                  <div className="mb-1 text-xs text-muted-foreground">Secret Key</div>
                  <div className="break-all rounded-md border bg-muted px-3 py-2 text-sm">
                    {secretInfo.secretKey || '-'}
                  </div>
                </div>
              </div>
            </div>
          ) : null}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                if (secretInfo) {
                  void navigator.clipboard.writeText(`AccessKey: ${secretInfo.accessKey}\nSecretKey: ${secretInfo.secretKey || ''}`)
                    .then(() => toast.success('已复制到剪贴板'))
                    .catch(() => toast.error('复制失败'))
                }
              }}
            >
              复制
            </Button>
            <Button onClick={() => setSecretOpen(false)}>我已保存</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(revokeTarget)} onOpenChange={(open) => { if (!open) setRevokeTarget(null) }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>撤销密钥</DialogTitle>
          </DialogHeader>
          <div className="py-2 text-sm">
            确定要撤销密钥「{revokeTarget?.keyName}」吗？撤销后使用该密钥的调用将立即失败。
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRevokeTarget(null)}>
              取消
            </Button>
            <Button variant="destructive" loading={revoking} onClick={handleRevoke}>
              确认撤销
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default DeveloperApiKeys
