import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, Download, FileText } from 'lucide-react'
import { exportReport, getReportDetail } from '@/api/bi/reports'
import type { Report } from '@/api/bi/reports'
import { downloadBlob, formatDateTime, StatusBadge } from '../../components/utils'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'

const exportExt: Record<string, string> = { excel: 'xlsx', pdf: 'pdf', csv: 'csv' }

const typeLabels: Record<string, string> = {
  daily: '日报',
  weekly: '周报',
  monthly: '月报',
  quarterly: '季报',
  yearly: '年报',
  custom: '自定义',
}

export default function BiReportViewPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const idParam = searchParams.get('id')
  const reportId = idParam ? Number(idParam) : null

  const [loading, setLoading] = useState(false)
  const [report, setReport] = useState<Report | null>(null)
  const [exporting, setExporting] = useState<string>('')

  const loadData = useCallback(async () => {
    if (reportId === null || !Number.isFinite(reportId)) {
      setReport(null)
      return
    }
    setLoading(true)
    try {
      const res: any = await getReportDetail(reportId)
      setReport(res || null)
    } catch {
      toast.error('加载报表详情失败')
      setReport(null)
    } finally {
      setLoading(false)
    }
  }, [reportId])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleExport = async (format: 'excel' | 'pdf' | 'csv') => {
    if (!report) return
    setExporting(format)
    try {
      const blob: any = await exportReport(report.id, format)
      downloadBlob(blob, `${report.reportName || `report_${report.id}`}.${exportExt[format]}`)
      toast.success('导出成功')
    } catch {
      toast.error('导出失败')
    } finally {
      setExporting('')
    }
  }

  const fields: Array<{ label: string; value: any; mono?: boolean }> = report
    ? [
        { label: '报表名称', value: report.reportName || '-' },
        { label: '报表编号', value: report.reportCode || '-' },
        { label: '报表类型', value: typeLabels[report.reportType || ''] || report.reportType || '-' },
        { label: '业务域', value: report.businessDomain || '-' },
        { label: '描述', value: report.description || '-' },
        { label: '备注', value: report.remark || '-' },
        { label: 'SQL 内容', value: report.sqlContent || '-', mono: true },
        { label: '参数配置', value: report.paramsConfig || '-', mono: true },
        { label: '列配置', value: report.columnsConfig || '-', mono: true },
        { label: '图表配置', value: report.chartConfig || '-', mono: true },
        { label: '创建时间', value: formatDateTime(report.createdAt) },
        { label: '更新时间', value: formatDateTime(report.updatedAt) },
      ]
    : []

  return (
    <div className="bi-report-view space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              <CardTitle>{report?.reportName || '报表详情'}</CardTitle>
              {report?.status && <StatusBadge value={report.status} />}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="outline" disabled={!report || exporting === 'excel'} onClick={() => handleExport('excel')}>
                <Download className="mr-2 h-4 w-4" /> 导出 Excel
              </Button>
              <Button variant="outline" disabled={!report || exporting === 'pdf'} onClick={() => handleExport('pdf')}>
                <Download className="mr-2 h-4 w-4" /> 导出 PDF
              </Button>
              <Button variant="outline" disabled={!report || exporting === 'csv'} onClick={() => handleExport('csv')}>
                <Download className="mr-2 h-4 w-4" /> 导出 CSV
              </Button>
              <Button variant="outline" onClick={() => navigate('/admin/bi/reports')}>
                <ArrowLeft className="mr-2 h-4 w-4" /> 返回列表
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="py-8 text-center text-muted-foreground">加载中...</div>
          ) : !report ? (
            <div className="py-8 text-center text-muted-foreground">暂无数据</div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {fields.map((f) => (
                <div
                  key={f.label}
                  className={`rounded-lg border p-3 ${f.mono ? 'md:col-span-2' : ''}`}
                >
                  <div className="text-xs text-muted-foreground">{f.label}</div>
                  <div className={`mt-1 break-all text-sm ${f.mono ? 'whitespace-pre-wrap font-mono' : ''}`}>{f.value}</div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
