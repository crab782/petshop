import { useCallback, useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { RefreshCw, Plus, Save, Trash2 } from 'lucide-react'
import {
  getPlatformSettings,
  createPlatformSetting,
  updatePlatformSetting,
  deletePlatformSetting,
  type PlatformSetting,
} from '@/api/admin/platformSetting'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Textarea } from '@/components/ui/Textarea'
import { Badge } from '@/components/ui/Badge'
import { Switch } from '@/components/ui/Switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog'

const DEFAULT_GROUP = '默认设置'

interface SettingForm {
  settingKey: string
  settingName: string
  settingValue: string
  settingType: string
  settingGroup: string
  settingDescription: string
  isPublic: boolean
}

const emptyForm: SettingForm = {
  settingKey: '',
  settingName: '',
  settingValue: '',
  settingType: 'string',
  settingGroup: '',
  settingDescription: '',
  isPublic: false,
}

const typeOptions = [
  { value: 'string', label: '字符串' },
  { value: 'number', label: '数字' },
  { value: 'boolean', label: '布尔值' },
  { value: 'json', label: 'JSON' },
  { value: 'array', label: '数组' },
]

const extractList = (res: any): PlatformSetting[] => {
  if (Array.isArray(res)) return res
  return res?.records ?? res?.list ?? []
}

const groupOf = (item: PlatformSetting) => item.settingGroup?.trim() || DEFAULT_GROUP

export default function PlatformSettingsPage() {
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [creating, setCreating] = useState(false)
  const [list, setList] = useState<PlatformSetting[]>([])
  const [activeGroup, setActiveGroup] = useState('')
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const [dialogOpen, setDialogOpen] = useState(false)
  const [form, setForm] = useState<SettingForm>(emptyForm)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getPlatformSettings()
      const nextList = extractList(res)
      const nextDrafts: Record<string, string> = {}
      nextList.forEach((item) => {
        nextDrafts[item.settingKey] = String(item.settingValue ?? '')
      })
      setList(nextList)
      setDrafts(nextDrafts)
    } catch {
      toast.error('加载平台设置失败')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  const grouped = useMemo(() => {
    const map = new Map<string, PlatformSetting[]>()
    list.forEach((item) => {
      const g = groupOf(item)
      const arr = map.get(g)
      if (arr) {
        arr.push(item)
      } else {
        map.set(g, [item])
      }
    })
    return Array.from(map.entries())
  }, [list])

  const groupNames = useMemo(() => grouped.map(([name]) => name), [grouped])

  useEffect(() => {
    if (groupNames.length === 0) {
      setActiveGroup('')
      return
    }
    if (!groupNames.includes(activeGroup)) {
      setActiveGroup(groupNames[0])
    }
  }, [groupNames, activeGroup])

  const currentItems = useMemo(() => {
    const found = grouped.find(([name]) => name === activeGroup)
    return found ? found[1] : []
  }, [grouped, activeGroup])

  const dirtyItems = useMemo(
    () =>
      currentItems.filter(
        (item) => (drafts[item.settingKey] ?? '') !== String(item.settingValue ?? ''),
      ),
    [currentItems, drafts],
  )

  const setDraft = (key: string, value: string) => {
    setDrafts((prev) => ({ ...prev, [key]: value }))
  }

  const validateValue = (item: PlatformSetting, value: string): string | null => {
    const type = (item.settingType || 'string').toLowerCase()
    if (type === 'number') {
      if (value.trim() === '' || Number.isNaN(Number(value))) {
        return `「${item.settingName || item.settingKey}」必须为数字`
      }
    }
    if (type === 'json' || type === 'array') {
      if (value.trim() !== '') {
        try {
          const parsed = JSON.parse(value)
          if (type === 'array' && !Array.isArray(parsed)) {
            return `「${item.settingName || item.settingKey}」必须为数组格式`
          }
        } catch {
          return `「${item.settingName || item.settingKey}」不是合法的 JSON`
        }
      }
    }
    return null
  }

  const handleSaveGroup = async () => {
    if (dirtyItems.length === 0) {
      toast.info('当前分组没有需要保存的修改')
      return
    }
    for (const item of dirtyItems) {
      const err = validateValue(item, drafts[item.settingKey] ?? '')
      if (err) {
        toast.warning(err)
        return
      }
    }
    setSaving(true)
    try {
      for (const item of dirtyItems) {
        const type = (item.settingType || 'string').toLowerCase()
        let value = drafts[item.settingKey] ?? ''
        if (type === 'number') {
          value = String(Number(value))
        }
        await updatePlatformSetting({
          settingKey: item.settingKey,
          settingValue: value,
          settingType: item.settingType,
          settingGroup: item.settingGroup,
          settingName: item.settingName,
          settingDescription: item.settingDescription,
          isPublic: item.isPublic,
        })
      }
      toast.success('保存成功')
      await loadData()
    } catch {
      toast.error('保存平台设置失败')
    } finally {
      setSaving(false)
    }
  }

  const openCreate = () => {
    setForm({ ...emptyForm, settingGroup: activeGroup || DEFAULT_GROUP })
    setDialogOpen(true)
  }

  const handleCreate = async () => {
    if (!form.settingKey.trim()) {
      toast.warning('请输入设置键')
      return
    }
    if (form.settingType === 'number' && (form.settingValue.trim() === '' || Number.isNaN(Number(form.settingValue)))) {
      toast.warning('设置值必须为数字')
      return
    }
    if (form.settingType === 'json' || form.settingType === 'array') {
      if (form.settingValue.trim() !== '') {
        try {
          const parsed = JSON.parse(form.settingValue)
          if (form.settingType === 'array' && !Array.isArray(parsed)) {
            toast.warning('设置值必须为数组格式')
            return
          }
        } catch {
          toast.warning('设置值不是合法的 JSON')
          return
        }
      }
    }
    const groupName = form.settingGroup.trim() || DEFAULT_GROUP
    setCreating(true)
    try {
      await createPlatformSetting({
        settingKey: form.settingKey.trim(),
        settingValue: form.settingType === 'number' ? String(Number(form.settingValue)) : form.settingValue,
        settingType: form.settingType,
        settingGroup: groupName,
        settingName: form.settingName.trim(),
        settingDescription: form.settingDescription.trim(),
        isPublic: form.isPublic,
      })
      toast.success('设置创建成功')
      setDialogOpen(false)
      setActiveGroup(groupName)
      await loadData()
    } catch {
      toast.error('创建设置失败')
    } finally {
      setCreating(false)
    }
  }

  const handleDelete = async (item: PlatformSetting) => {
    if (!window.confirm(`确定删除设置「${item.settingName || item.settingKey}」吗？`)) return
    try {
      await deletePlatformSetting(item.id)
      toast.success('删除成功')
      await loadData()
    } catch {
      toast.error('删除设置失败')
    }
  }

  const renderControl = (item: PlatformSetting) => {
    const type = (item.settingType || 'string').toLowerCase()
    const value = drafts[item.settingKey] ?? ''
    if (type === 'boolean') {
      return (
        <Switch
          checked={value === 'true' || value === '1'}
          onCheckedChange={(checked) => setDraft(item.settingKey, checked ? 'true' : 'false')}
        />
      )
    }
    if (type === 'number') {
      return (
        <Input
          type="number"
          value={value}
          onChange={(e) => setDraft(item.settingKey, e.target.value)}
          placeholder="请输入数字"
        />
      )
    }
    if (type === 'json' || type === 'array') {
      return (
        <Textarea
          rows={3}
          value={value}
          onChange={(e) => setDraft(item.settingKey, e.target.value)}
          placeholder={type === 'array' ? '如 ["a","b"]' : '如 {"key":"value"}'}
          className="font-mono text-xs"
        />
      )
    }
    return (
      <Input
        value={value}
        onChange={(e) => setDraft(item.settingKey, e.target.value)}
        placeholder="请输入设置值"
      />
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 space-y-0">
          <CardTitle className="text-lg">平台设置</CardTitle>
          <div className="flex items-center gap-2">
            <Button onClick={openCreate}>
              <Plus className="mr-2 h-4 w-4" /> 新增设置
            </Button>
            <Button variant="outline" onClick={loadData} disabled={loading}>
              <RefreshCw className="mr-2 h-4 w-4" /> 刷新
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="py-8 text-center text-sm text-muted-foreground">加载中...</div>
          ) : list.length === 0 ? (
            <div className="py-8 text-center text-sm text-muted-foreground">暂无平台设置</div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                {groupNames.map((name) => (
                  <Button
                    key={name}
                    variant={activeGroup === name ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setActiveGroup(name)}
                  >
                    {name}
                  </Button>
                ))}
              </div>

              <div className="space-y-3">
                {currentItems.map((item) => {
                  const type = (item.settingType || 'string').toLowerCase()
                  const dirty = (drafts[item.settingKey] ?? '') !== String(item.settingValue ?? '')
                  return (
                    <div key={item.id ?? item.settingKey} className="rounded-lg border p-4">
                      <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-medium">{item.settingName || item.settingKey}</span>
                            <Badge variant="outline">{item.settingKey}</Badge>
                            <Badge variant="secondary">{type}</Badge>
                            {item.isPublic ? <Badge variant="success">公开</Badge> : null}
                            {dirty ? <Badge variant="warning">已修改</Badge> : null}
                          </div>
                          {item.settingDescription ? (
                            <p className="text-xs text-muted-foreground">{item.settingDescription}</p>
                          ) : null}
                        </div>
                        <Button size="sm" variant="destructive" onClick={() => handleDelete(item)}>
                          <Trash2 className="mr-1 h-4 w-4" /> 删除
                        </Button>
                      </div>
                      <div className="max-w-xl">{renderControl(item)}</div>
                    </div>
                  )
                })}
              </div>

              <div className="flex items-center justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    const next: Record<string, string> = {}
                    currentItems.forEach((item) => {
                      next[item.settingKey] = String(item.settingValue ?? '')
                    })
                    setDrafts((prev) => ({ ...prev, ...next }))
                  }}
                  disabled={saving}
                >
                  重置
                </Button>
                <Button onClick={handleSaveGroup} disabled={saving || dirtyItems.length === 0}>
                  <Save className="mr-2 h-4 w-4" /> {saving ? '保存中...' : '保存当前分组'}
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>新增设置</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 gap-4 py-2 md:grid-cols-2">
            <div className="space-y-2">
              <Label>
                设置键 <span className="text-destructive">*</span>
              </Label>
              <Input
                value={form.settingKey}
                onChange={(e) => setForm({ ...form, settingKey: e.target.value })}
                placeholder="如 site.title"
              />
            </div>
            <div className="space-y-2">
              <Label>设置名称</Label>
              <Input
                value={form.settingName}
                onChange={(e) => setForm({ ...form, settingName: e.target.value })}
                placeholder="请输入设置名称"
              />
            </div>
            <div className="space-y-2">
              <Label>设置类型</Label>
              <Select
                value={form.settingType || 'string'}
                onValueChange={(v) => setForm({ ...form, settingType: v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="请选择设置类型" />
                </SelectTrigger>
                <SelectContent>
                  {typeOptions.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>设置分组</Label>
              <Input
                value={form.settingGroup}
                onChange={(e) => setForm({ ...form, settingGroup: e.target.value })}
                placeholder={DEFAULT_GROUP}
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label>设置值</Label>
              {form.settingType === 'boolean' ? (
                <div className="flex items-center gap-2 pt-1">
                  <Switch
                    checked={form.settingValue === 'true'}
                    onCheckedChange={(checked) =>
                      setForm({ ...form, settingValue: checked ? 'true' : 'false' })
                    }
                  />
                  <span className="text-sm text-muted-foreground">
                    {form.settingValue === 'true' ? 'true' : 'false'}
                  </span>
                </div>
              ) : form.settingType === 'json' || form.settingType === 'array' ? (
                <Textarea
                  rows={3}
                  value={form.settingValue}
                  onChange={(e) => setForm({ ...form, settingValue: e.target.value })}
                  placeholder={form.settingType === 'array' ? '如 ["a","b"]' : '如 {"key":"value"}'}
                  className="font-mono text-xs"
                />
              ) : (
                <Input
                  type={form.settingType === 'number' ? 'number' : 'text'}
                  value={form.settingValue}
                  onChange={(e) => setForm({ ...form, settingValue: e.target.value })}
                  placeholder="请输入设置值"
                />
              )}
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label>设置说明</Label>
              <Input
                value={form.settingDescription}
                onChange={(e) => setForm({ ...form, settingDescription: e.target.value })}
                placeholder="请输入设置说明"
              />
            </div>
            <div className="flex items-center gap-2 md:col-span-2">
              <Switch
                checked={form.isPublic}
                onCheckedChange={(checked) => setForm({ ...form, isPublic: Boolean(checked) })}
              />
              <Label>是否公开</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleCreate} disabled={creating}>
              保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
