import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { Save, ArrowLeft } from 'lucide-react'
import { createReport, getReportDetail, updateReport } from '@/api/bi/reports'
import type { Report } from '@/api/bi/reports'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Textarea } from '@/components/ui/Textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'

const reportTypeOptions = [
  { value: 'daily', label: '日报' },
  { value: 'weekly', label: '周报' },
  { value: 'monthly', label: '月报' },
  { value: 'quarterly', label: '季报' },
  { value: 'yearly', label: '年报' },
  { value: 'custom', label: '自定义' },
]

const statusOptions = [
  { value: 'draft', label: '草稿' },
  { value: 'published', label: '已发布' },
  { value: 'archived', label: '已归档' },
]

const domainOptions = [
  { value: 'sales', label: '销售' },
  { value: 'user', label: '用户' },
  { value: 'product', label: '商品' },
  { value: 'operation', label: '运营' },
  { value: 'finance', label: '财务' },
]

interface FormState {
  reportName: string
  reportType: string
  businessDomain: string
  description: string
  status: string
  sqlContent: string
  paramsConfig: string
  columnsConfig: string
  chartConfig: string
  remark: string
}

const initialForm: FormState = {
  reportName: '',
  reportType: 'daily',
  businessDomain: 'sales',
  description: '',
  status: 'draft',
  sqlContent: '',
  paramsConfig: '',
  columnsConfig: '',
  chartConfig: '',
  remark: '',
}

export default function BiReportCreatePage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const idParam = searchParams.get('id')
  const reportId = idParam ? Number(idParam) : null
  const isEdit = reportId !== null && Number.isFinite(reportId)

  const [form, setForm] = useState<FormState>(initialForm)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!isEdit || reportId === null) return
    setLoading(true)
    getReportDetail(reportId)
      .then((res: any) => {
        const data: Partial<Report> = res || {}
        setForm({
          reportName: data.reportName ?? '',
          reportType: data.reportType ?? 'daily',
          businessDomain: data.businessDomain ?? 'sales',
          description: data.description ?? '',
          status: data.status ?? 'draft',
          sqlContent: data.sqlContent ?? '',
          paramsConfig: data.paramsConfig ?? '',
          columnsConfig: data.columnsConfig ?? '',
          chartConfig: data.chartConfig ?? '',
          remark: data.remark ?? '',
        })
      })
      .catch(() => toast.error('加载报表详情失败'))
      .finally(() => setLoading(false))
  }, [isEdit, reportId])

  const updateField = (key: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const handleSave = async () => {
    if (!form.reportName.trim()) {
      toast.warning('请输入报表名称')
      return
    }
    setSaving(true)
    try {
      const payload: Partial<Report> = {
        reportName: form.reportName.trim(),
        reportType: form.reportType,
        businessDomain: form.businessDomain,
        description: form.description,
        status: form.status,
        sqlContent: form.sqlContent,
        paramsConfig: form.paramsConfig,
        columnsConfig: form.columnsConfig,
        chartConfig: form.chartConfig,
        remark: form.remark,
      }
      if (isEdit && reportId !== null) {
        await updateReport(reportId, payload)
        toast.success('保存成功')
      } else {
        await createReport(payload)
        toast.success('创建成功')
      }
      navigate('/admin/bi/reports')
    } catch {
      toast.error(isEdit ? '保存失败' : '创建失败')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="bi-report-create space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>{isEdit ? '编辑报表' : '新建报表'}</CardTitle>
            <Button variant="outline" onClick={() => navigate('/admin/bi/reports')}>
              <ArrowLeft className="mr-2 h-4 w-4" /> 返回列表
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="py-8 text-center text-muted-foreground">加载中...</div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>报表名称 *</Label>
                <Input
                  value={form.reportName}
                  onChange={(e) => updateField('reportName', e.target.value)}
                  placeholder="请输入报表名称"
                />
              </div>
              <div className="space-y-2">
                <Label>报表类型</Label>
                <Select value={form.reportType} onValueChange={(v) => updateField('reportType', v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {reportTypeOptions.map((o) => (
                      <SelectItem key={o.value} value={o.value}>
                        {o.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>业务域</Label>
                <Select value={form.businessDomain} onValueChange={(v) => updateField('businessDomain', v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {domainOptions.map((o) => (
                      <SelectItem key={o.value} value={o.value}>
                        {o.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>状态</Label>
                <Select value={form.status} onValueChange={(v) => updateField('status', v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {statusOptions.map((o) => (
                      <SelectItem key={o.value} value={o.value}>
                        {o.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label>描述</Label>
                <Textarea
                  value={form.description}
                  onChange={(e) => updateField('description', e.target.value)}
                  placeholder="请输入报表描述"
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label>SQL 内容</Label>
                <Textarea
                  value={form.sqlContent}
                  onChange={(e) => updateField('sqlContent', e.target.value)}
                  placeholder="SELECT ..."
                  rows={5}
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label>参数配置</Label>
                <Textarea
                  value={form.paramsConfig}
                  onChange={(e) => updateField('paramsConfig', e.target.value)}
                  placeholder="JSON 格式参数配置"
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label>列配置</Label>
                <Textarea
                  value={form.columnsConfig}
                  onChange={(e) => updateField('columnsConfig', e.target.value)}
                  placeholder="JSON 格式列配置"
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label>图表配置</Label>
                <Textarea
                  value={form.chartConfig}
                  onChange={(e) => updateField('chartConfig', e.target.value)}
                  placeholder="JSON 格式图表配置"
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label>备注</Label>
                <Textarea
                  value={form.remark}
                  onChange={(e) => updateField('remark', e.target.value)}
                  placeholder="请输入备注"
                />
              </div>
            </div>
          )}
          <div className="mt-6 flex justify-end gap-2">
            <Button variant="outline" onClick={() => navigate('/admin/bi/reports')}>
              取消
            </Button>
            <Button onClick={handleSave} disabled={saving || loading}>
              <Save className="mr-2 h-4 w-4" /> {saving ? '保存中...' : '保存'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
