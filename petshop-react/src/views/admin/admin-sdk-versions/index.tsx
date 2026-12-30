import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Eye, Plus, RefreshCw, Star, Trash2 } from 'lucide-react'
import {
  getSdkVersionsByLanguage,
  markSdkAsLatest,
  deprecateSdkVersion,
  type SdkVersionDTO,
} from '@/api/open-api/sdk'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Label } from '@/components/ui/Label'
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

const languageOptions = [
  { value: 'javascript', label: 'JavaScript/TypeScript' },
  { value: 'python', label: 'Python' },
  { value: 'java', label: 'Java' },
  { value: 'go', label: 'Go' },
  { value: 'php', label: 'PHP' },
  { value: 'csharp', label: 'C#' },
]

const languageLabel = (value?: string) =>
  languageOptions.find((item) => item.value === value)?.label || value || '-'

const formatDateTime = (value?: string) => (value ? value.replace('T', ' ').slice(0, 19) : '-')

type PendingAction = { type: 'latest' | 'deprecate'; row: SdkVersionDTO }

export default function AdminSdkVersionsPage() {
  const navigate = useNavigate()
  const [language, setLanguage] = useState('javascript')
  const [loading, setLoading] = useState(false)
  const [list, setList] = useState<SdkVersionDTO[]>([])
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [tick, setTick] = useState(0)
  const [pending, setPending] = useState<PendingAction | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [saving, setSaving] = useState(false)

  const loadData = useCallback(async () => {
    if (!language) {
      setList([])
      return
    }
    setLoading(true)
    try {
      const res = await getSdkVersionsByLanguage(language)
      setList(Array.isArray(res) ? res : [])
    } catch {
      toast.error('加载 SDK 版本列表失败')
      setList([])
    } finally {
      setLoading(false)
    }
  }, [language, tick])

  useEffect(() => {
    setPage(1)
    loadData()
  }, [loadData])

  const pagedList = useMemo(() => {
    const start = (page - 1) * pageSize
    return list.slice(start, start + pageSize)
  }, [list, page, pageSize])

  const handleCreate = () => {
    navigate('/admin/api-management/sdk-versions/edit?action=create')
  }

  const handleView = (row: SdkVersionDTO) => {
    navigate(`/admin/api-management/sdk-versions/edit?action=edit&id=${row.id}`)
  }

  const openConfirm = (type: 'latest' | 'deprecate', row: SdkVersionDTO) => {
    setPending({ type, row })
    setConfirmOpen(true)
  }

  const handleConfirm = async () => {
    if (!pending) return
    setSaving(true)
    try {
      if (pending.type === 'latest') {
        await markSdkAsLatest(pending.row.id, pending.row.language || language)
        toast.success('已设为最新版本')
      } else {
        await deprecateSdkVersion(pending.row.id)
        toast.success('版本已弃用')
      }
      setConfirmOpen(false)
      setPending(null)
      setTick((t) => t + 1)
    } catch {
      toast.error(pending.type === 'latest' ? '设置最新版本失败' : '弃用版本失败')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="text-lg">SDK 版本管理</CardTitle>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setTick((t) => t + 1)}>
                <RefreshCw className="mr-2 h-4 w-4" /> 刷新
              </Button>
              <Button onClick={handleCreate}>
                <Plus className="mr-2 h-4 w-4" /> 发布新版本
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="max-w-xs space-y-2">
            <Label>编程语言</Label>
            <Select value={language} onValueChange={setLanguage}>
              <SelectTrigger>
                <SelectValue placeholder="请选择语言" />
              </SelectTrigger>
              <SelectContent>
                {languageOptions.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>SDK 名称</TableHead>
                <TableHead>语言</TableHead>
                <TableHead>版本号</TableHead>
                <TableHead>最新</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>发布时间</TableHead>
                <TableHead>创建时间</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={9} className="py-8 text-center text-muted-foreground">
                    加载中...
                  </TableCell>
                </TableRow>
              ) : pagedList.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="py-8 text-center text-muted-foreground">
                    暂无数据
                  </TableCell>
                </TableRow>
              ) : (
                pagedList.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell>{row.id}</TableCell>
                    <TableCell>{row.sdkName || '-'}</TableCell>
                    <TableCell>{languageLabel(row.language)}</TableCell>
                    <TableCell className="font-mono">{row.version || '-'}</TableCell>
                    <TableCell>
                      {row.isLatest ? <Badge variant="success">最新</Badge> : <span className="text-muted-foreground">-</span>}
                    </TableCell>
                    <TableCell>
                      <Badge variant={row.enabled === false ? 'secondary' : 'default'}>
                        {row.enabled === false ? '已停用' : '启用'}
                      </Badge>
                    </TableCell>
                    <TableCell>{formatDateTime(row.releasedAt)}</TableCell>
                    <TableCell>{formatDateTime(row.createdAt)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button size="sm" variant="outline" onClick={() => handleView(row)}>
                          <Eye className="mr-1 h-4 w-4" /> 详情
                        </Button>
                        {!row.isLatest ? (
                          <Button size="sm" variant="outline" onClick={() => openConfirm('latest', row)}>
                            <Star className="mr-1 h-4 w-4" /> 设为最新
                          </Button>
                        ) : null}
                        <Button size="sm" variant="destructive" onClick={() => openConfirm('deprecate', row)}>
                          <Trash2 className="mr-1 h-4 w-4" /> 弃用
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
        </CardContent>
      </Card>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{pending?.type === 'latest' ? '设为最新版本' : '弃用版本'}</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            {pending?.type === 'latest'
              ? `确定将版本「${pending?.row.version}」设为最新版本吗？`
              : `确定要弃用版本「${pending?.row.version}」吗？`}
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              取消
            </Button>
            <Button
              variant={pending?.type === 'deprecate' ? 'destructive' : 'default'}
              onClick={handleConfirm}
              disabled={saving}
            >
              {saving ? '处理中...' : '确定'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
