﻿<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { toast } from 'sonner'
import { Search, RefreshCw, Plus, Edit, Trash2, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-vue-next'
import {
  getAgents,
  createAgent,
  updateAgent,
  deleteAgent
} from '@/api/admin/crm'
import type { Agent, AgentListParams, AgentParams } from '@/api/admin/crm'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

const loading = ref(false)
const agentList = ref<Agent[]>([])

const searchForm = reactive({
  keyword: '',
  status: ''
})

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const dialogVisible = ref(false)
const isEdit = ref(false)
const currentAgent = ref<Agent | null>(null)
const agentForm = reactive<AgentParams>({
  name: '',
  email: '',
  phone: '',
  avatar: '',
  status: 'online',
  maxTickets: 10,
  skills: []
})

const skillInput = ref('')

const statusOptions = [
  { label: '在线', value: 'online' },
  { label: '忙碌', value: 'busy' },
  { label: '离线', value: 'offline' }
]

const handleSearch = async () => {
  pagination.value.current = 1
  await loadAgents()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.status = ''
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
  loadAgents()
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  loadAgents()
}

const loadAgents = async () => {
  loading.value = true
  try {
    const params: AgentListParams = {
      page: pagination.value.current,
      pageSize: pagination.value.pageSize,
      keyword: searchForm.keyword || undefined,
      status: searchForm.status || undefined
    }
    
    const response = await getAgents(params)
    agentList.value = response.data
    pagination.value.total = response.total
  } catch (error) {
    toast.error('加载客服列表失败')
    console.error('Error loading agents:', error)
  } finally {
    loading.value = false
  }
}

const handleOpenCreate = () => {
  isEdit.value = false
  currentAgent.value = null
  agentForm.name = ''
  agentForm.email = ''
  agentForm.phone = ''
  agentForm.avatar = ''
  agentForm.status = 'online'
  agentForm.maxTickets = 10
  agentForm.skills = []
  skillInput.value = ''
  dialogVisible.value = true
}

const handleOpenEdit = (agent: Agent) => {
  isEdit.value = true
  currentAgent.value = agent
  agentForm.name = agent.name
  agentForm.email = agent.email
  agentForm.phone = agent.phone || ''
  agentForm.avatar = agent.avatar || ''
  agentForm.status = agent.status
  agentForm.maxTickets = agent.maxTickets
  agentForm.skills = agent.skills || []
  skillInput.value = ''
  dialogVisible.value = true
}

const handleAddSkill = () => {
  if (skillInput.value.trim() && !agentForm.skills.includes(skillInput.value.trim())) {
    agentForm.skills.push(skillInput.value.trim())
    skillInput.value = ''
  }
}

const handleRemoveSkill = (index: number) => {
  agentForm.skills.splice(index, 1)
}

const handleSubmit = async () => {
  if (!agentForm.name.trim()) {
    toast.warning('请输入客服名称')
    return
  }
  if (!agentForm.email.trim()) {
    toast.warning('请输入邮箱')
    return
  }
  
  try {
    if (isEdit.value && currentAgent.value) {
      await updateAgent(currentAgent.value.id, agentForm)
      toast.success('更新成功')
    } else {
      await createAgent(agentForm)
      toast.success('创建成功')
    }
    dialogVisible.value = false
    await loadAgents()
  } catch (error) {
    toast.error(isEdit.value ? '更新失败' : '创建失败')
    console.error('Error saving agent:', error)
  }
}

const handleDelete = async (agent: Agent) => {
  if (!confirm(`确定要删除客服「${agent.name}」吗？`)) return
  
  try {
    await deleteAgent(agent.id)
    toast.success('删除成功')
    await loadAgents()
  } catch (error) {
    toast.error('删除失败')
    console.error('Error deleting agent:', error)
  }
}

const getStatusBadge = (status: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    online: { variant: 'default', label: '在线' },
    busy: { variant: 'secondary', label: '忙碌' },
    offline: { variant: 'outline', label: '离线' }
  }
  return map[status] || { variant: 'secondary', label: status }
}

const totalPages = () => Math.ceil(pagination.value.total / pagination.value.pageSize)

onMounted(() => {
  loadAgents()
})
</script>

<template>
  <div class="agent-management space-y-6">
    <nav class="flex items-center space-x-2 text-sm text-muted-foreground">
      <router-link to="/admin/dashboard" class="hover:text-foreground">首页</router-link>
      <span>/</span>
      <span>CRM 管理</span>
      <span>/</span>
      <span class="text-foreground">客服管理</span>
    </nav>

    <Card>
      <CardHeader>
        <CardTitle class="text-lg">搜索筛选</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div class="space-y-2">
            <Label>关键词</Label>
            <div class="relative">
              <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                v-model="searchForm.keyword"
                placeholder="客服名称/邮箱"
                class="pl-9"
                @keyup.enter="handleSearch"
              />
            </div>
          </div>
          
          <div class="space-y-2">
            <Label>状态</Label>
            <Select v-model="searchForm.status">
              <SelectTrigger>
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="opt in statusOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div class="flex items-end gap-2">
            <Button @click="handleSearch">
              <Search class="h-4 w-4 mr-2" /> 搜索
            </Button>
            <Button variant="outline" @click="handleReset">
              <RefreshCw class="h-4 w-4 mr-2" /> 重置
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardHeader>
        <div class="flex items-center justify-between">
          <CardTitle class="text-lg">客服列表</CardTitle>
          <Button @click="handleOpenCreate">
            <Plus class="h-4 w-4 mr-2" /> 新增客服
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div class="border rounded-lg overflow-hidden">
          <table class="w-full">
            <thead class="bg-muted/50">
              <tr>
                <th class="px-4 py-3 text-left text-sm font-medium">ID</th>
                <th class="px-4 py-3 text-left text-sm font-medium">头像</th>
                <th class="px-4 py-3 text-left text-sm font-medium">名称</th>
                <th class="px-4 py-3 text-left text-sm font-medium">邮箱</th>
                <th class="px-4 py-3 text-left text-sm font-medium">电话</th>
                <th class="px-4 py-3 text-left text-sm font-medium">状态</th>
                <th class="px-4 py-3 text-left text-sm font-medium">当前工单</th>
                <th class="px-4 py-3 text-left text-sm font-medium">最大工单</th>
                <th class="px-4 py-3 text-left text-sm font-medium">技能</th>
                <th class="px-4 py-3 text-left text-sm font-medium">操作</th>
              </tr>
            </thead>
            <tbody class="divide-y">
              <tr v-if="loading">
                <td colspan="10" class="px-4 py-8 text-center text-muted-foreground">
                  加载中...
                </td>
              </tr>
              <tr v-else-if="agentList.length === 0">
                <td colspan="10" class="px-4 py-8 text-center text-muted-foreground">
                  暂无数据
                </td>
              </tr>
              <tr v-for="agent in agentList" :key="agent.id" class="hover:bg-muted/50">
                <td class="px-4 py-3 text-sm">{{ agent.id }}</td>
                <td class="px-4 py-3">
                  <Avatar class="h-10 w-10">
                    <AvatarImage :src="agent.avatar" />
                    <AvatarFallback>{{ agent.name?.charAt(0)?.toUpperCase() }}</AvatarFallback>
                  </Avatar>
                </td>
                <td class="px-4 py-3 text-sm">{{ agent.name }}</td>
                <td class="px-4 py-3 text-sm">{{ agent.email }}</td>
                <td class="px-4 py-3 text-sm">{{ agent.phone || '-' }}</td>
                <td class="px-4 py-3">
                  <Badge :variant="getStatusBadge(agent.status).variant">
                    {{ getStatusBadge(agent.status).label }}
                  </Badge>
                </td>
                <td class="px-4 py-3 text-sm">{{ agent.currentTickets || 0 }}</td>
                <td class="px-4 py-3 text-sm">{{ agent.maxTickets }}</td>
                <td class="px-4 py-3">
                  <div class="flex flex-wrap gap-1">
                    <Badge v-for="skill in agent.skills" :key="skill" variant="outline" class="text-xs">
                      {{ skill }}
                    </Badge>
                  </div>
                </td>
                <td class="px-4 py-3">
                  <div class="flex items-center gap-2">
                    <Button size="sm" variant="outline" @click="handleOpenEdit(agent)">
                      <Edit class="h-4 w-4 mr-1" /> 编辑
                    </Button>
                    <Button size="sm" variant="destructive" @click="handleDelete(agent)">
                      <Trash2 class="h-4 w-4 mr-1" /> 删除
                    </Button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="flex items-center justify-between mt-4">
          <div class="text-sm text-muted-foreground">
            共 {{ pagination.total }} 条记录
          </div>
          <div class="flex items-center gap-2">
            <Select v-model="pagination.pageSize" @update:model-value="handlePageSizeChange">
              <SelectTrigger class="w-20">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem :value="10">10</SelectItem>
                <SelectItem :value="20">20</SelectItem>
                <SelectItem :value="50">50</SelectItem>
                <SelectItem :value="100">100</SelectItem>
              </SelectContent>
            </Select>
            <div class="flex items-center gap-1">
              <Button
                variant="outline"
                size="icon"
                :disabled="pagination.current === 1"
                @click="handlePageChange(1)"
              >
                <ChevronsLeft class="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                :disabled="pagination.current === 1"
                @click="handlePageChange(pagination.current - 1)"
              >
                <ChevronLeft class="h-4 w-4" />
              </Button>
              <span class="px-4 text-sm">
                {{ pagination.current }} / {{ totalPages() }}
              </span>
              <Button
                variant="outline"
                size="icon"
                :disabled="pagination.current >= totalPages()"
                @click="handlePageChange(pagination.current + 1)"
              >
                <ChevronRight class="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                :disabled="pagination.current >= totalPages()"
                @click="handlePageChange(totalPages())"
              >
                <ChevronsRight class="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="dialogVisible">
      <DialogContent class="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{{ isEdit ? '编辑客服' : '新增客服' }}</DialogTitle>
        </DialogHeader>
        <div class="space-y-4">
          <div class="space-y-2">
            <Label>客服名称</Label>
            <Input v-model="agentForm.name" placeholder="请输入客服名称" />
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>邮箱</Label>
              <Input v-model="agentForm.email" type="email" placeholder="请输入邮箱" />
            </div>
            <div class="space-y-2">
              <Label>电话</Label>
              <Input v-model="agentForm.phone" placeholder="请输入电话" />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>状态</Label>
              <Select v-model="agentForm.status">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="opt in statusOptions" :key="opt.value" :value="opt.value">
                    {{ opt.label }}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div class="space-y-2">
              <Label>最大工单数</Label>
              <Input v-model.number="agentForm.maxTickets" type="number" placeholder="最大工单数" />
            </div>
          </div>
          <div class="space-y-2">
            <Label>技能标签</Label>
            <div class="flex gap-2">
              <Input v-model="skillInput" placeholder="输入技能后回车添加" @keyup.enter="handleAddSkill" />
              <Button variant="outline" @click="handleAddSkill">添加</Button>
            </div>
            <div class="flex flex-wrap gap-2 mt-2">
              <Badge
                v-for="(skill, index) in agentForm.skills"
                :key="index"
                variant="secondary"
                class="cursor-pointer"
                @click="handleRemoveSkill(index)"
              >
                {{ skill }} ×
              </Badge>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="dialogVisible = false">取消</Button>
          <Button @click="handleSubmit">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
