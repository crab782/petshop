import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Search, RefreshCw, Plus, Edit, Trash2 } from 'lucide-react'
import {
  getAgents,
  createAgent,
  updateAgent,
  deleteAgent,
  updateAgentStatus,
} from '@/api/admin/crm/customer-service'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/Dialog'
import { Badge } from '@/components/ui/Badge'
import { DataPagination } from '@/components/business/DataPagination'

const statusOptions = [
  { label: '在职', value: 'active' },
  { label: '休假', value: 'leave' },
  { label: '离职', value: 'inactive' },
]

const roleOptions = [
  { label: '客服', value: 'agent' },
  { label: '主管', value: 'supervisor' },
  { label: '经理', value: 'manager' },
]

const defaultForm = {
  username: '',
  password: '',
  realName: '',
  email: '',
  phone: '',
  role: 'agent',
  maxConcurrentTickets: 5,
  skills: [] as string[],
  status: 'active',
}

export default function AgentsPage() {
  const [loading, setLoading] = useState(false)
  const [agents, setAgents] = useState<any[]>([])
  const [searchForm, setSearchForm] = useState({ keyword: '', status: '' })
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [tick, setTick] = useState(0)

  const [dialogVisible, setDialogVisible] = useState(false)
  const [isEdit, setIsEdit] = useState(false)
  const [currentAgent, setCurrentAgent] = useState<any>(null)
  const [agentForm, setAgentForm] = useState<any>(defaultForm)
  const [skillInput, setSkillInput] = useState('')

  const loadAgents = useCallback(async () => {
    setLoading(true)
    try {
      const response: any = await getAgents({
        page,
        pageSize,
        keyword: searchForm.keyword || undefined,
        status: searchForm.status || undefined,
      })
      setAgents(Array.isArray(response) ? response : response?.data ?? [])
      setTotal(Array.isArray(response) ? response.length : response?.total ?? 0)
    } catch (error) {
      toast.error('加载客服列表失败')
      console.error('Error loading agents:', error)
    } finally {
      setLoading(false)
    }
  }, [page, pageSize, searchForm, tick])

  useEffect(() => {
    loadAgents()
  }, [loadAgents])

  const handleSearch = () => {
    setPage(1)
    if (page === 1) setTick((t) => t + 1)
  }

  const handleReset = () => {
    setSearchForm({ keyword: '', status: '' })
    setPage(1)
    setTick((t) => t + 1)
  }

  const handleOpenCreate = () => {
    setIsEdit(false)
    setCurrentAgent(null)
    setAgentForm({ ...defaultForm, skills: [] })
    setSkillInput('')
    setDialogVisible(true)
  }

  const handleOpenEdit = (agent: any) => {
    setIsEdit(true)
    setCurrentAgent(agent)
    setAgentForm({
      username: agent.username || '',
      password: '',
      realName: agent.realName || agent.username || '',
      email: agent.email || '',
      phone: agent.phone || '',
      role: agent.role || 'agent',
      maxConcurrentTickets: agent.maxConcurrentTickets ?? 5,
      skills: agent.skills || [],
      status: agent.status || 'active',
    })
    setSkillInput('')
    setDialogVisible(true)
  }

  const handleAddSkill = () => {
    const skill = skillInput.trim()
    if (skill && !agentForm.skills.includes(skill)) {
      setAgentForm({ ...agentForm, skills: [...agentForm.skills, skill] })
      setSkillInput('')
    }
  }

  const handleSubmit = async () => {
    if (!isEdit && (!agentForm.username.trim() || !agentForm.password.trim())) {
      toast.warning('请输入用户名和密码')
      return
    }
    if (!agentForm.realName.trim()) {
      toast.warning('请输入姓名')
      return
    }
    try {
      if (isEdit && currentAgent) {
        await updateAgent(currentAgent.id, {
          realName: agentForm.realName,
          email: agentForm.email || undefined,
          phone: agentForm.phone || undefined,
          role: agentForm.role,
          skills: agentForm.skills,
          maxConcurrentTickets: agentForm.maxConcurrentTickets,
          status: agentForm.status,
        })
        toast.success('更新成功')
      } else {
        await createAgent({
          username: agentForm.username,
          password: agentForm.password,
          realName: agentForm.realName,
          email: agentForm.email || undefined,
          phone: agentForm.phone || undefined,
          role: agentForm.role,
          skills: agentForm.skills,
          maxConcurrentTickets: agentForm.maxConcurrentTickets,
        })
        toast.success('创建成功')
      }
      setDialogVisible(false)
      setTick((t) => t + 1)
    } catch (error) {
      toast.error(isEdit ? '更新失败' : '创建失败')
      console.error('Error saving agent:', error)
    }
  }

  const handleToggleStatus = async (agent: any) => {
    const newStatus = agent.status === 'active' ? 'inactive' : 'active'
    try {
      await updateAgentStatus(agent.id, newStatus)
      toast.success(newStatus === 'active' ? '已启用' : '已停用')
      setTick((t) => t + 1)
    } catch (error) {
      toast.error('状态更新失败')
    }
  }

  const handleDelete = async (agent: any) => {
    if (!window.confirm(`确定要删除客服「${agent.realName || agent.username}」吗？`)) return
    try {
      await deleteAgent(agent.id)
      toast.success('删除成功')
      setTick((t) => t + 1)
    } catch (error) {
      toast.error('删除失败')
      console.error('Error deleting agent:', error)
    }
  }

  const getStatusBadge = (status: string) => {
    const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
      active: { variant: 'default', label: '在职' },
      leave: { variant: 'secondary', label: '休假' },
      inactive: { variant: 'outline', label: '离职' },
    }
    return map[status] || { variant: 'secondary', label: status }
  }

  const getRoleLabel = (role: string) => roleOptions.find((r) => r.value === role)?.label || role

  return (
    <div className="agent-management space-y-6">
      <nav className="flex items-center space-x-2 text-sm text-muted-foreground">
        <span>首页</span>
        <span>/</span>
        <span>客户服务</span>
        <span>/</span>
        <span className="text-foreground">客服团队</span>
      </nav>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">搜索筛选</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label>关键词</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={searchForm.keyword}
                  onChange={(e) => setSearchForm({ ...searchForm, keyword: e.target.value })}
                  onKeyUp={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder="姓名/用户名/手机号"
                  className="pl-9"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>状态</Label>
              <Select
                value={searchForm.status || 'all'}
                onValueChange={(v) => setSearchForm({ ...searchForm, status: v === 'all' ? '' : v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="全部" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  {statusOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end gap-2">
              <Button onClick={handleSearch}>
                <Search className="mr-2 h-4 w-4" /> 搜索
              </Button>
              <Button variant="outline" onClick={handleReset}>
                <RefreshCw className="mr-2 h-4 w-4" /> 重置
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">客服列表</CardTitle>
            <Button onClick={handleOpenCreate}>
              <Plus className="mr-2 h-4 w-4" /> 新增客服
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">姓名</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">用户名</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">角色</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">邮箱</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">手机号</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">技能</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">当前工单</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-8 text-center text-muted-foreground">
                      加载中...
                    </td>
                  </tr>
                ) : agents.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-8 text-center text-muted-foreground">
                      暂无数据
                    </td>
                  </tr>
                ) : (
                  agents.map((agent) => (
                    <tr key={agent.id} className="hover:bg-muted/50">
                      <td className="px-4 py-3 text-sm">{agent.realName || agent.username}</td>
                      <td className="px-4 py-3 text-sm">{agent.username}</td>
                      <td className="px-4 py-3 text-sm">{getRoleLabel(agent.role)}</td>
                      <td className="px-4 py-3 text-sm">{agent.email || '-'}</td>
                      <td className="px-4 py-3 text-sm">{agent.phone || '-'}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          {(agent.skills || []).map((skill: string, index: number) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {agent.currentTickets ?? 0}/{agent.maxConcurrentTickets ?? '-'}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={getStatusBadge(agent.status).variant}>{getStatusBadge(agent.status).label}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Button size="sm" variant="outline" onClick={() => handleOpenEdit(agent)}>
                            <Edit className="mr-1 h-4 w-4" /> 编辑
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => handleToggleStatus(agent)}>
                            {agent.status === 'active' ? '停用' : '启用'}
                          </Button>
                          <Button size="sm" variant="destructive" onClick={() => handleDelete(agent)}>
                            <Trash2 className="mr-1 h-4 w-4" /> 删除
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="mt-4">
            <DataPagination
              currentPage={page}
              pageSize={pageSize}
              total={total}
              onPageChange={setPage}
              onSizeChange={(size) => {
                setPageSize(size)
                setPage(1)
              }}
            />
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogVisible} onOpenChange={setDialogVisible}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{isEdit ? '编辑客服' : '新增客服'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {!isEdit && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>用户名</Label>
                  <Input
                    value={agentForm.username}
                    onChange={(e) => setAgentForm({ ...agentForm, username: e.target.value })}
                    placeholder="请输入用户名"
                  />
                </div>
                <div className="space-y-2">
                  <Label>密码</Label>
                  <Input
                    type="password"
                    value={agentForm.password}
                    onChange={(e) => setAgentForm({ ...agentForm, password: e.target.value })}
                    placeholder="请输入密码"
                  />
                </div>
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>姓名</Label>
                <Input
                  value={agentForm.realName}
                  onChange={(e) => setAgentForm({ ...agentForm, realName: e.target.value })}
                  placeholder="请输入姓名"
                />
              </div>
              <div className="space-y-2">
                <Label>角色</Label>
                <Select value={agentForm.role} onValueChange={(v) => setAgentForm({ ...agentForm, role: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {roleOptions.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>邮箱</Label>
                <Input
                  type="email"
                  value={agentForm.email}
                  onChange={(e) => setAgentForm({ ...agentForm, email: e.target.value })}
                  placeholder="请输入邮箱"
                />
              </div>
              <div className="space-y-2">
                <Label>手机号</Label>
                <Input
                  value={agentForm.phone}
                  onChange={(e) => setAgentForm({ ...agentForm, phone: e.target.value })}
                  placeholder="请输入手机号"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>最大并发工单数</Label>
                <Input
                  type="number"
                  value={agentForm.maxConcurrentTickets}
                  onChange={(e) =>
                    setAgentForm({ ...agentForm, maxConcurrentTickets: Number(e.target.value) })
                  }
                  placeholder="最大并发工单数"
                />
              </div>
              {isEdit && (
                <div className="space-y-2">
                  <Label>状态</Label>
                  <Select value={agentForm.status} onValueChange={(v) => setAgentForm({ ...agentForm, status: v })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {statusOptions.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
            <div className="space-y-2">
              <Label>技能标签</Label>
              <div className="flex gap-2">
                <Input
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyUp={(e) => e.key === 'Enter' && handleAddSkill()}
                  placeholder="输入技能后回车添加"
                />
                <Button variant="outline" onClick={handleAddSkill}>
                  添加
                </Button>
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {agentForm.skills.map((skill: string, index: number) => (
                  <Badge
                    key={index}
                    variant="secondary"
                    className="cursor-pointer"
                    onClick={() =>
                      setAgentForm({ ...agentForm, skills: agentForm.skills.filter((_: string, i: number) => i !== index) })
                    }
                  >
                    {skill} ×
                  </Badge>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogVisible(false)}>
              取消
            </Button>
            <Button onClick={handleSubmit}>确定</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
