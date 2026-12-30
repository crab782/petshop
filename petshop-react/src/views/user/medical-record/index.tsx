import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, FileText, Inbox, Loader2, Search } from 'lucide-react'
import { getUserMedicalRecords } from '@/api/user-medical'
import type { MedicalRecord } from '@/api/medical'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/Table'
import { DataPagination } from '@/components/business/DataPagination'

const statusLabels: Record<string, string> = {
  in_treatment: '治疗中',
  hospitalized: '住院中',
  discharged: '已出院',
  referred: '已转诊',
  completed: '已完成',
}

const statusVariants: Record<string, 'default' | 'success' | 'warning' | 'secondary' | 'destructive'> = {
  in_treatment: 'default',
  hospitalized: 'warning',
  discharged: 'success',
  referred: 'secondary',
  completed: 'success',
}

const parsePage = (raw: unknown): { list: MedicalRecord[]; total: number } => {
  if (Array.isArray(raw)) return { list: raw as MedicalRecord[], total: raw.length }
  const source = raw as { data?: unknown; records?: unknown; total?: unknown } | null
  if (Array.isArray(source?.data)) {
    return { list: source.data as MedicalRecord[], total: Number(source.total) || source.data.length }
  }
  if (Array.isArray(source?.records)) {
    return {
      list: source.records as MedicalRecord[],
      total: Number(source.total) || source.records.length,
    }
  }
  return { list: [], total: 0 }
}

const formatDate = (value?: string) => {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString('zh-CN')
}

const MedicalRecordListPage = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [records, setRecords] = useState<MedicalRecord[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [status, setStatus] = useState('all')
  const [keyword, setKeyword] = useState('')

  const loadRecords = useCallback(
    async (nextPage: number, nextPageSize: number, nextStatus: string) => {
      setLoading(true)
      try {
        const res = await getUserMedicalRecords({
          page: nextPage,
          pageSize: nextPageSize,
          status: nextStatus === 'all' ? undefined : nextStatus,
        })
        const parsed = parsePage(res)
        setRecords(parsed.list)
        setTotal(parsed.total)
      } catch {
        toast.error('获取医疗记录失败')
        setRecords([])
        setTotal(0)
      } finally {
        setLoading(false)
      }
    },
    []
  )

  useEffect(() => {
    void loadRecords(page, pageSize, status)
  }, [loadRecords, page, pageSize, status])

  const filteredRecords = useMemo(() => {
    const kw = keyword.trim().toLowerCase()
    if (!kw) return records
    return records.filter((item) => {
      const text = [
        item.petName,
        item.recordNo,
        item.chiefComplaint,
        item.initialDiagnosis,
        item.departmentName,
        item.veterinarianName,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return text.includes(kw)
    })
  }, [records, keyword])

  const handleStatusChange = (value: string) => {
    setStatus(value)
    setPage(1)
  }

  const handlePageSizeChange = (size: number) => {
    setPageSize(size)
    setPage(1)
  }

  return (
    <div className="min-h-screen bg-muted/30 px-4 py-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="返回"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="flex items-center gap-2 text-2xl font-bold">
                <FileText className="h-6 w-6 text-primary" />
                医疗记录
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">查看爱宠的历次就诊病历</p>
            </div>
          </div>
          <Button type="button" variant="outline" onClick={() => navigate('/user')}>
            返回个人中心
          </Button>
        </div>

        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <CardTitle className="text-lg">病历列表</CardTitle>
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={keyword}
                    onChange={(event) => setKeyword(event.target.value)}
                    placeholder="搜索宠物、诊断、医生"
                    className="w-56 pl-9"
                    aria-label="搜索病历"
                  />
                </div>
                <Select value={status} onValueChange={handleStatusChange}>
                  <SelectTrigger className="w-36" aria-label="病历状态">
                    <SelectValue placeholder="病历状态" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">全部状态</SelectItem>
                    <SelectItem value="in_treatment">治疗中</SelectItem>
                    <SelectItem value="hospitalized">住院中</SelectItem>
                    <SelectItem value="discharged">已出院</SelectItem>
                    <SelectItem value="referred">已转诊</SelectItem>
                    <SelectItem value="completed">已完成</SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setKeyword('')
                    setStatus('all')
                    setPage(1)
                  }}
                >
                  重置
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-16 text-muted-foreground">
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                加载中...
              </div>
            ) : filteredRecords.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
                <Inbox className="mb-3 h-12 w-12 opacity-40" />
                <p>暂无病历记录</p>
              </div>
            ) : (
              <>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>病历编号</TableHead>
                      <TableHead>宠物</TableHead>
                      <TableHead>科室</TableHead>
                      <TableHead>主治医生</TableHead>
                      <TableHead>初诊</TableHead>
                      <TableHead>就诊时间</TableHead>
                      <TableHead>状态</TableHead>
                      <TableHead className="text-right">操作</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredRecords.map((record) => (
                      <TableRow key={record.id}>
                        <TableCell className="font-mono text-xs">
                          {record.recordNo || `#${record.id}`}
                        </TableCell>
                        <TableCell>
                          <div className="font-medium">{record.petName || '-'}</div>
                          <div className="text-xs text-muted-foreground">
                            {[record.petType, record.petBreed].filter(Boolean).join(' / ') || '-'}
                          </div>
                        </TableCell>
                        <TableCell>{record.departmentName || '-'}</TableCell>
                        <TableCell>{record.veterinarianName || '-'}</TableCell>
                        <TableCell className="max-w-[180px] truncate">
                          {record.initialDiagnosis || record.chiefComplaint || '-'}
                        </TableCell>
                        <TableCell>{formatDate(record.createdAt)}</TableCell>
                        <TableCell>
                          <Badge variant={statusVariants[record.status] || 'secondary'}>
                            {statusLabels[record.status] || record.status || '-'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => navigate(`/user/medical-record/detail/${record.id}`)}
                          >
                            查看详情
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                <div className="mt-4">
                  <DataPagination
                    currentPage={page}
                    pageSize={pageSize}
                    total={total}
                    onPageChange={setPage}
                    onSizeChange={handlePageSizeChange}
                  />
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default MedicalRecordListPage
