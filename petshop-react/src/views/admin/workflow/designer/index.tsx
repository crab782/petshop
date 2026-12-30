import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, CheckCircle2, Download, Save } from 'lucide-react'
import {
  workflowApi,
  type ProcessDefinitionCreateRequest,
  type ProcessDefinitionDTO,
} from '@/api/workflow'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Textarea } from '@/components/ui/Textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select'
import { downloadText, formatDateTime } from '../utils'

const categoryOptions = [
  { value: 'approval', label: '审批流程' },
  { value: 'business', label: '业务流程' },
  { value: 'management', label: '管理流程' },
]

const buildDefaultBpmn = (processKey: string, processName: string) => `<?xml version="1.0" encoding="UTF-8"?>
<definitions xmlns="http://www.omg.org/spec/BPMN/20100524/MODEL"
             xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
             targetNamespace="http://petshop.com/workflow">
  <process id="${processKey}" name="${processName}" isExecutable="true">
    <startEvent id="startEvent" name="开始"/>
    <endEvent id="endEvent" name="结束"/>
  </process>
</definitions>`

function validateBpmnXml(xml: string): string | null {
  if (!xml.trim()) return 'BPMN XML 不能为空'
  try {
    const parser = new DOMParser()
    const doc = parser.parseFromString(xml, 'application/xml')
    if (doc.getElementsByTagName('parsererror').length > 0) {
      return 'BPMN XML 格式错误，请检查标签是否闭合'
    }
    if (!doc.getElementsByTagName('process').length) {
      return 'BPMN XML 缺少 process 节点'
    }
  } catch {
    return 'BPMN XML 解析失败'
  }
  return null
}

export default function WorkflowDesignerPage() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const isNew = !id

  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [definition, setDefinition] = useState<ProcessDefinitionDTO | null>(null)

  const [processKey, setProcessKey] = useState('')
  const [processName, setProcessName] = useState('')
  const [category, setCategory] = useState('')
  const [description, setDescription] = useState('')
  const [bpmnXml, setBpmnXml] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})

  const loadDefinition = useCallback(async () => {
    if (!id) {
      setDefinition(null)
      setProcessKey('')
      setProcessName('')
      setCategory('')
      setDescription('')
      setBpmnXml('')
      setErrors({})
      return
    }
    setLoading(true)
    try {
      const res = await workflowApi.getProcessDefinition(id)
      if (!res) {
        toast.error('流程定义不存在')
        setDefinition(null)
        return
      }
      setDefinition(res)
      setProcessKey(res.processKey || '')
      setProcessName(res.processName || '')
      setCategory(res.category || '')
      setDescription(res.description || '')
      setBpmnXml(res.bpmnXml || '')
      setErrors({})
    } catch (error: any) {
      toast.error(error?.message || '加载流程定义失败')
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    loadDefinition()
  }, [loadDefinition])

  const xmlStats = useMemo(() => {
    const lines = bpmnXml ? bpmnXml.split('\n').length : 0
    return { lines, chars: bpmnXml.length }
  }, [bpmnXml])

  const handleValidate = () => {
    const xmlError = validateBpmnXml(bpmnXml)
    if (xmlError) {
      setErrors((prev) => ({ ...prev, bpmnXml: xmlError }))
      toast.error(xmlError)
      return
    }
    setErrors((prev) => ({ ...prev, bpmnXml: '' }))
    toast.success('BPMN XML 校验通过')
  }

  const handleSave = async () => {
    const nextErrors: Record<string, string> = {}
    const key = processKey.trim()
    const name = processName.trim()
    if (!key) nextErrors.processKey = '请输入流程标识'
    if (!name) nextErrors.processName = '请输入流程名称'
    const xml = bpmnXml.trim() || (key && name ? buildDefaultBpmn(key, name) : '')
    const xmlError = validateBpmnXml(xml)
    if (xmlError) nextErrors.bpmnXml = xmlError
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      const first = Object.values(nextErrors)[0]
      if (first) toast.error(first)
      return
    }

    const payload: ProcessDefinitionCreateRequest = {
      processKey: key,
      processName: name,
      category: category || undefined,
      description: description.trim() || undefined,
      bpmnXml: xml,
    }

    setSaving(true)
    try {
      const created = await workflowApi.deployProcess(payload)
      toast.success(
        created?.version ? `保存成功，已生成版本 v${created.version}` : '保存并部署成功'
      )
      if (created?.id) {
        setDefinition(created)
        setBpmnXml(created.bpmnXml || xml)
        if (String(created.id) !== String(id)) {
          navigate(`/admin/workflow/designer/${created.id}`, { replace: true })
        }
      }
    } catch (error: any) {
      toast.error(error?.message || '保存失败')
    } finally {
      setSaving(false)
    }
  }

  const handleExport = async () => {
    if (!definition?.id) {
      toast.error('请先保存流程定义后再导出')
      return
    }
    setExporting(true)
    try {
      const xml = await workflowApi.exportProcessDefinition(String(definition.id))
      if (!xml) {
        toast.error('导出内容为空')
        return
      }
      downloadText(String(xml), `${definition.processKey || 'process'}.bpmn20.xml`)
      toast.success('导出成功')
    } catch (error: any) {
      toast.error(error?.message || '导出失败')
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm" onClick={() => navigate('/admin/workflow/definitions')}>
                <ArrowLeft className="mr-1 h-4 w-4" /> 返回
              </Button>
              <CardTitle>{processName || (isNew ? '新建流程设计器' : '流程设计器')}</CardTitle>
              {definition && (
                <Badge variant={definition.suspended ? 'destructive' : 'default'}>
                  {definition.suspended ? '已挂起' : '已激活'}
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={handleValidate}>
                <CheckCircle2 className="mr-1 h-4 w-4" /> 校验 XML
              </Button>
              <Button variant="outline" onClick={handleExport} disabled={exporting || !definition}>
                <Download className="mr-1 h-4 w-4" /> {exporting ? '导出中...' : '导出 XML'}
              </Button>
              <Button onClick={handleSave} disabled={saving || loading}>
                <Save className="mr-1 h-4 w-4" /> {saving ? '保存中...' : '保存并部署'}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {loading ? (
            <div className="py-8 text-center text-muted-foreground">加载中...</div>
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
              <div className="space-y-4 lg:col-span-3">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>
                      流程标识 <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      value={processKey}
                      onChange={(e) => setProcessKey(e.target.value)}
                      placeholder="请输入流程标识，如 leave_approval"
                      className={errors.processKey ? 'border-red-500' : ''}
                    />
                    {errors.processKey && <p className="text-xs text-red-500">{errors.processKey}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label>
                      流程名称 <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      value={processName}
                      onChange={(e) => setProcessName(e.target.value)}
                      placeholder="请输入流程名称"
                      className={errors.processName ? 'border-red-500' : ''}
                    />
                    {errors.processName && <p className="text-xs text-red-500">{errors.processName}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label>流程分类</Label>
                    <Select value={category || undefined} onValueChange={setCategory}>
                      <SelectTrigger>
                        <SelectValue placeholder="请选择分类" />
                      </SelectTrigger>
                      <SelectContent>
                        {categoryOptions.map((item) => (
                          <SelectItem key={item.value} value={item.value}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>流程描述</Label>
                    <Input
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="请输入流程描述"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>
                      BPMN XML 定义 <span className="text-red-500">*</span>
                    </Label>
                    <span className="text-xs text-muted-foreground">
                      {xmlStats.lines} 行 / {xmlStats.chars} 字符
                    </span>
                  </div>
                  <Textarea
                    value={bpmnXml}
                    onChange={(e) => setBpmnXml(e.target.value)}
                    rows={22}
                    spellCheck={false}
                    placeholder="在此编辑 BPMN 2.0 XML，或留空由系统按流程标识与名称生成默认定义"
                    className={`min-h-[420px] font-mono text-xs ${errors.bpmnXml ? 'border-red-500' : ''}`}
                  />
                  {errors.bpmnXml && <p className="text-xs text-red-500">{errors.bpmnXml}</p>}
                </div>
              </div>

              <div className="space-y-3">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">流程信息</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm">
                    {definition ? (
                      <>
                        <MetaItem label="版本" value={`v${definition.version ?? '-'}`} />
                        <MetaItem label="部署ID" value={definition.deploymentId || '-'} />
                        <MetaItem label="流程标识" value={definition.processKey || '-'} />
                        <MetaItem label="创建时间" value={formatDateTime(definition.createTime)} />
                        <MetaItem label="更新时间" value={formatDateTime(definition.updateTime)} />
                      </>
                    ) : (
                      <div className="text-muted-foreground">
                        新流程尚未保存，保存后将生成流程定义与初始版本。
                      </div>
                    )}
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">操作说明</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-xs text-muted-foreground">
                    <p>1. 编辑流程基础信息与 BPMN XML 定义。</p>
                    <p>2. 点击“校验 XML”检查格式，或直接保存并部署。</p>
                    <p>3. 保存会调用后端部署接口生成新版本，并切换至新版本定义。</p>
                    <p>4. 已保存的流程可导出 BPMN XML 文件。</p>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function MetaItem({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-0.5 break-all">{value}</div>
    </div>
  )
}
