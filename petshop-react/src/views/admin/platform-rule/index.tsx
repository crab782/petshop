import { useCallback, useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { RefreshCw, Save, Send, RotateCcw } from 'lucide-react'
import {
  getPlatformRules,
  updatePlatformRule,
  publishPlatformRule,
  type PlatformRule,
} from '@/api/admin/platformInfo'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Textarea } from '@/components/ui/Textarea'
import { Badge } from '@/components/ui/Badge'

interface RuleForm {
  title: string
  description: string
  content: string
}

const emptyForm: RuleForm = {
  title: '',
  description: '',
  content: '',
}

const ruleTabs = [
  { value: 'platform_rule', label: '平台规则' },
  { value: 'privacy_policy', label: '隐私政策' },
  { value: 'user_agreement', label: '用户协议' },
]

const statusLabel: Record<string, string> = {
  draft: '草稿',
  published: '已发布',
}

const extractList = (res: any): PlatformRule[] => {
  if (Array.isArray(res)) return res
  return res?.records ?? res?.list ?? []
}

const formatDateTime = (value?: string | null) => {
  if (!value) return '-'
  return String(value).replace('T', ' ').slice(0, 19)
}

export default function PlatformRulePage() {
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [publishing, setPublishing] = useState(false)
  const [rules, setRules] = useState<PlatformRule[]>([])
  const [activeTab, setActiveTab] = useState('platform_rule')
  const [form, setForm] = useState<RuleForm>(emptyForm)

  const loadRules = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getPlatformRules()
      setRules(extractList(res))
    } catch {
      toast.error('加载平台规则失败')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadRules()
  }, [loadRules])

  const currentRule = useMemo(
    () => rules.find((r) => r.ruleType === activeTab) ?? null,
    [rules, activeTab],
  )

  useEffect(() => {
    if (currentRule) {
      setForm({
        title: currentRule.title ?? '',
        description: currentRule.description ?? '',
        content: currentRule.content ?? '',
      })
    } else {
      setForm({ ...emptyForm })
    }
  }, [currentRule])

  const currentTabLabel = ruleTabs.find((t) => t.value === activeTab)?.label ?? activeTab

  const handleSave = async () => {
    if (!form.title.trim()) {
      toast.warning('请输入标题')
      return
    }
    if (!form.content.trim()) {
      toast.warning('请输入内容')
      return
    }
    setSaving(true)
    try {
      await updatePlatformRule(activeTab, {
        title: form.title.trim(),
        content: form.content,
        description: form.description.trim(),
      })
      toast.success('规则保存成功')
      await loadRules()
    } catch {
      toast.error('规则保存失败')
    } finally {
      setSaving(false)
    }
  }

  const handlePublish = async () => {
    if (!window.confirm(`确定发布「${currentTabLabel}」吗？`)) return
    setPublishing(true)
    try {
      await publishPlatformRule(activeTab)
      toast.success('已发布')
      await loadRules()
    } catch {
      toast.error('发布失败')
    } finally {
      setPublishing(false)
    }
  }

  const handleReset = () => {
    if (currentRule) {
      setForm({
        title: currentRule.title ?? '',
        description: currentRule.description ?? '',
        content: currentRule.content ?? '',
      })
    } else {
      setForm({ ...emptyForm })
    }
    toast.success('已重置为当前加载值')
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle className="text-lg">平台规则管理</CardTitle>
          <Button variant="outline" onClick={loadRules} disabled={loading}>
            <RefreshCw className="mr-2 h-4 w-4" /> 刷新
          </Button>
        </CardHeader>
        <CardContent>
          <div className="mb-4 flex flex-wrap items-center gap-2">
            {ruleTabs.map((tab) => (
              <Button
                key={tab.value}
                variant={activeTab === tab.value ? 'default' : 'outline'}
                onClick={() => setActiveTab(tab.value)}
              >
                {tab.label}
              </Button>
            ))}
          </div>

          {loading ? (
            <div className="py-8 text-center text-sm text-muted-foreground">加载中...</div>
          ) : (
            <div className="space-y-4">
              {currentRule ? (
                <div className="flex flex-wrap items-center gap-4 rounded-md border bg-muted/30 px-4 py-3 text-sm">
                  <span>
                    版本：<span className="font-medium">{currentRule.version || '-'}</span>
                  </span>
                  <span className="flex items-center gap-1">
                    状态：
                    <Badge variant={currentRule.status === 'published' ? 'success' : 'secondary'}>
                      {statusLabel[currentRule.status] ?? currentRule.status ?? '-'}
                    </Badge>
                  </span>
                  <span>
                    更新时间：<span className="font-medium">{formatDateTime(currentRule.updatedAt)}</span>
                  </span>
                </div>
              ) : (
                <div className="rounded-md border bg-muted/30 px-4 py-3 text-sm text-muted-foreground">
                  当前类型暂无已配置规则，保存后将创建。
                </div>
              )}

              <div className="grid grid-cols-1 gap-4">
                <div className="space-y-2">
                  <Label>
                    标题 <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder={`请输入${currentTabLabel}标题`}
                  />
                </div>
                <div className="space-y-2">
                  <Label>描述</Label>
                  <Input
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder={`请输入${currentTabLabel}描述`}
                  />
                </div>
                <div className="space-y-2">
                  <Label>
                    内容 <span className="text-destructive">*</span>
                  </Label>
                  <Textarea
                    rows={12}
                    value={form.content}
                    onChange={(e) => setForm({ ...form, content: e.target.value })}
                    placeholder={`请输入${currentTabLabel}内容`}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2">
                <Button variant="outline" onClick={handleReset} disabled={saving || publishing}>
                  <RotateCcw className="mr-2 h-4 w-4" /> 重置
                </Button>
                <Button variant="outline" onClick={handlePublish} disabled={saving || publishing}>
                  <Send className="mr-2 h-4 w-4" /> {publishing ? '发布中...' : '发布'}
                </Button>
                <Button onClick={handleSave} disabled={saving || publishing}>
                  <Save className="mr-2 h-4 w-4" /> {saving ? '保存中...' : '保存'}
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
