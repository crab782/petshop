import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Download, Loader2, RefreshCw } from 'lucide-react'
import {
  getDeveloperSdkVersions,
  recordDeveloperSdkDownload,
  type DeveloperSdkVersion,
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
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog'

const languages = [
  { value: 'java', label: 'Java' },
  { value: 'python', label: 'Python' },
  { value: 'javascript', label: 'JavaScript' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'go', label: 'Go' },
  { value: 'php', label: 'PHP' },
  { value: 'csharp', label: 'C#' },
  { value: 'ruby', label: 'Ruby' },
]

const languageText = (value: string) => {
  const matched = languages.find((item) => item.value === value)
  return matched ? matched.label : value
}

const formatDateTime = (value?: string) => {
  if (!value) return '-'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('zh-CN', { hour12: false })
}

export function DeveloperSdks() {
  const [language, setLanguage] = useState('java')
  const [loading, setLoading] = useState(false)
  const [versions, setVersions] = useState<DeveloperSdkVersion[]>([])
  const [downloadingId, setDownloadingId] = useState<number | null>(null)
  const [changelogTarget, setChangelogTarget] = useState<DeveloperSdkVersion | null>(null)

  const loadVersions = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getDeveloperSdkVersions(language)
      setVersions(Array.isArray(data) ? data : [])
    } catch {
      toast.error('加载 SDK 版本失败')
      setVersions([])
    } finally {
      setLoading(false)
    }
  }, [language])

  useEffect(() => {
    void loadVersions()
  }, [loadVersions])

  const latestVersion = versions.find((item) => item.isLatest) || versions[0] || null

  const handleDownload = async (item: DeveloperSdkVersion) => {
    if (!item.downloadUrl) {
      toast.error('该版本暂未提供下载地址')
      return
    }
    setDownloadingId(item.id)
    try {
      await recordDeveloperSdkDownload(item.id)
      window.open(item.downloadUrl, '_blank', 'noopener,noreferrer')
      toast.success('下载已开始')
      await loadVersions()
    } catch {
      toast.error('获取下载失败')
    } finally {
      setDownloadingId(null)
    }
  }

  return (
    <div className="space-y-5 p-5">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>SDK 下载</CardTitle>
            <div className="flex items-center gap-2">
              <Select value={language} onValueChange={setLanguage}>
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder="选择语言" />
                </SelectTrigger>
                <SelectContent>
                  {languages.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button variant="outline" size="sm" onClick={loadVersions} disabled={loading}>
                <RefreshCw className="mr-1 h-4 w-4" />
                刷新
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {latestVersion ? (
            <Card className="mb-5 border-green-200 bg-green-50/50">
              <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5">
                <div>
                  <div className="mb-1 flex items-center gap-2">
                    <span className="text-lg font-bold">{languageText(language)} SDK</span>
                    <Badge>最新版本 {latestVersion.version}</Badge>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {latestVersion.sdkName || 'Petshop OpenAPI SDK'} · 发布时间：
                    {formatDateTime(latestVersion.releasedAt)}
                    {latestVersion.downloadCount !== undefined
                      ? ` · 下载 ${latestVersion.downloadCount} 次`
                      : ''}
                  </div>
                </div>
                <Button
                  loading={downloadingId === latestVersion.id}
                  onClick={() => handleDownload(latestVersion)}
                >
                  <Download className="mr-2 h-4 w-4" />
                  下载最新版本
                </Button>
              </CardContent>
            </Card>
          ) : null}

          {loading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="h-8 w-8 animate-spin text-green-500" />
            </div>
          ) : versions.length === 0 ? (
            <div className="py-10 text-center text-muted-foreground">
              暂无 {languageText(language)} SDK 版本
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="p-3 text-left text-sm font-medium">版本</th>
                    <th className="p-3 text-left text-sm font-medium">SDK 名称</th>
                    <th className="p-3 text-left text-sm font-medium">语言</th>
                    <th className="p-3 text-left text-sm font-medium">状态</th>
                    <th className="p-3 text-left text-sm font-medium">下载次数</th>
                    <th className="p-3 text-left text-sm font-medium">发布时间</th>
                    <th className="w-56 p-3 text-left text-sm font-medium">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {versions.map((item) => (
                    <tr key={item.id} className="border-b hover:bg-muted/50">
                      <td className="p-3 text-sm font-medium">{item.version}</td>
                      <td className="p-3 text-sm">{item.sdkName || '-'}</td>
                      <td className="p-3 text-sm">{languageText(item.language)}</td>
                      <td className="p-3">
                        <div className="flex items-center gap-1">
                          {item.isLatest ? <Badge>最新</Badge> : null}
                          <Badge variant={item.enabled ? 'secondary' : 'outline'}>
                            {item.enabled ? '可用' : '已弃用'}
                          </Badge>
                        </div>
                      </td>
                      <td className="p-3 text-sm">{item.downloadCount ?? 0}</td>
                      <td className="p-3 text-sm">{formatDateTime(item.releasedAt)}</td>
                      <td className="p-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <Button
                            variant="link"
                            className="h-auto p-0"
                            loading={downloadingId === item.id}
                            onClick={() => handleDownload(item)}
                          >
                            <Download className="mr-1 h-4 w-4" />
                            下载
                          </Button>
                          <Button
                            variant="link"
                            className="h-auto p-0"
                            onClick={() => setChangelogTarget(item)}
                          >
                            更新日志
                          </Button>
                          {item.docUrl ? (
                            <a
                              className="text-sm text-primary underline-offset-4 hover:underline"
                              href={item.docUrl}
                              target="_blank"
                              rel="noreferrer"
                            >
                              文档
                            </a>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={Boolean(changelogTarget)} onOpenChange={(open) => { if (!open) setChangelogTarget(null) }}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>版本 {changelogTarget?.version} 更新日志</DialogTitle>
          </DialogHeader>
          <div className="max-h-[50vh] overflow-y-auto whitespace-pre-wrap rounded-md bg-muted p-4 text-sm">
            {changelogTarget?.changelog || '暂无更新日志'}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default DeveloperSdks
