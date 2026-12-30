import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft } from 'lucide-react'
import {
  getSdkVersionById,
  publishSdkVersion,
  type SdkVersionDTO,
} from '@/api/open-api/sdk'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Textarea } from '@/components/ui/Textarea'
import { Badge } from '@/components/ui/Badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select'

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

function InfoItem({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="rounded-lg border p-3">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 break-all text-sm">{value}</div>
    </div>
  )
}

export default function AdminSdkVersionEditPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const idParam = searchParams.get('id') || ''
  const isEdit = !!idParam

  const [loading, setLoading] = useState(false)
  const [detail, setDetail] = useState<SdkVersionDTO | null>(null)

  const [sdkName, setSdkName] = useState('')
  const [version, setVersion] = useState('')
  const [language, setLanguage] = useState('javascript')
  const [downloadUrl, setDownloadUrl] = useState('')
  const [docUrl, setDocUrl] = useState('')
  const [changelog, setChangelog] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const loadDetail = useCallback(async () => {
    if (!isEdit) return
    const id = Number(idParam)
    if (!id || Number.isNaN(id)) {
      toast.error('版本 ID 无效')
      setDetail(null)
      return
    }
    setLoading(true)
    try {
      const res = await getSdkVersionById(id)
      setDetail(res || null)
    } catch {
      toast.error('获取 SDK 版本详情失败')
      setDetail(null)
    } finally {
      setLoading(false)
    }
  }, [isEdit, idParam])

  useEffect(() => {
    loadDetail()
  }, [loadDetail])

  const handleBack = () => navigate('/admin/api-management/sdk-versions')

  const handleSubmit = async () => {
    if (!sdkName.trim()) {
      toast.warning('请输入 SDK 名称')
      return
    }
    if (!version.trim()) {
      toast.warning('请输入版本号')
      return
    }
    if (!language) {
      toast.warning('请选择编程语言')
      return
    }
    setSubmitting(true)
    try {
      await publishSdkVersion({
        sdkName: sdkName.trim(),
        version: version.trim(),
        language,
        downloadUrl: downloadUrl.trim() || undefined,
        docUrl: docUrl.trim() || undefined,
        changelog: changelog.trim() || undefined,
      })
      toast.success('版本发布成功')
      handleBack()
    } catch {
      toast.error('版本发布失败')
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
              <CardTitle className="text-lg">{isEdit ? 'SDK 版本详情' : '发布 SDK 版本'}</CardTitle>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isEdit ? (
            loading ? (
              <div className="py-8 text-center text-muted-foreground">加载中...</div>
            ) : !detail ? (
              <div className="py-8 text-center text-muted-foreground">版本不存在</div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                  <InfoItem label="版本 ID" value={detail.id} />
                  <InfoItem label="SDK 名称" value={detail.sdkName || '-'} />
                  <InfoItem label="版本号" value={<span className="font-mono">{detail.version || '-'}</span>} />
                  <InfoItem label="编程语言" value={languageLabel(detail.language)} />
                  <InfoItem
                    label="最新版本"
                    value={
                      <Badge variant={detail.isLatest ? 'success' : 'secondary'}>
                        {detail.isLatest ? '是' : '否'}
                      </Badge>
                    }
                  />
                  <InfoItem
                    label="状态"
                    value={
                      <Badge variant={detail.enabled === false ? 'secondary' : 'default'}>
                        {detail.enabled === false ? '已停用' : '启用'}
                      </Badge>
                    }
                  />
                  <InfoItem label="下载地址" value={detail.downloadUrl || '-'} />
                  <InfoItem label="文档地址" value={detail.docUrl || '-'} />
                  <InfoItem label="发布时间" value={formatDateTime(detail.releasedAt)} />
                  <InfoItem label="创建时间" value={formatDateTime(detail.createdAt)} />
                  <InfoItem label="更新时间" value={formatDateTime(detail.updatedAt)} />
                </div>
                <div className="rounded-lg border p-3">
                  <div className="text-xs text-muted-foreground">更新日志</div>
                  <div className="mt-1 whitespace-pre-wrap break-all text-sm">
                    {detail.changelog || '-'}
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">
                  后端未提供 SDK 版本更新接口，如需调整请在列表中标记最新版本或弃用后重新发布。
                </p>
              </div>
            )
          ) : (
            <div className="max-w-xl space-y-4">
              <div className="space-y-2">
                <Label htmlFor="sdk-name">SDK 名称</Label>
                <Input
                  id="sdk-name"
                  value={sdkName}
                  onChange={(e) => setSdkName(e.target.value)}
                  placeholder="如：petshop-sdk"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sdk-version">版本号</Label>
                <Input
                  id="sdk-version"
                  value={version}
                  onChange={(e) => setVersion(e.target.value)}
                  placeholder="如：1.0.0"
                />
              </div>
              <div className="space-y-2">
                <Label>编程语言</Label>
                <Select value={language} onValueChange={setLanguage}>
                  <SelectTrigger>
                    <SelectValue placeholder="请选择编程语言" />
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
              <div className="space-y-2">
                <Label htmlFor="sdk-download">下载地址</Label>
                <Input
                  id="sdk-download"
                  value={downloadUrl}
                  onChange={(e) => setDownloadUrl(e.target.value)}
                  placeholder="请输入下载地址（可选）"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sdk-doc">文档地址</Label>
                <Input
                  id="sdk-doc"
                  value={docUrl}
                  onChange={(e) => setDocUrl(e.target.value)}
                  placeholder="请输入文档地址（可选）"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sdk-changelog">更新日志</Label>
                <Textarea
                  id="sdk-changelog"
                  rows={5}
                  value={changelog}
                  onChange={(e) => setChangelog(e.target.value)}
                  placeholder="请输入更新日志（可选）"
                />
              </div>
              <div className="flex gap-2">
                <Button onClick={handleSubmit} disabled={submitting}>
                  {submitting ? '发布中...' : '发布'}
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
