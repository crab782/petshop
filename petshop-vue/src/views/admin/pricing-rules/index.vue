<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { toast } from 'sonner'
import { Plus, Search } from 'lucide-vue-next'
import {
  getPricingRules,
  createPricingRule,
  updatePricingRule,
  deletePricingRule,
  togglePricingRule,
  type PricingRule
} from '@/api/admin/platformSetting'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'

defineOptions({ name: 'PricingRules' })

const loading = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('添加定价规则')
const formErrors = ref<Record<string, string>>({})

const searchForm = reactive({ keyword: '', status: '' })
const tableData = ref<PricingRule[]>([])
const pagination = reactive({ page: 1, pageSize: 10, total: 0 })
const selectedRows = ref<PricingRule[]>([])

const formData = reactive<PricingRule>({
  id: 0, name: '', description: '', applicableCategories: [], categoryNames: [],
  priceRange: { min: 0, max: 0 }, markupRate: 0, minPrice: 0, maxPrice: 0,
  status: 'enabled', createdAt: '', updatedAt: ''
})

const categoryOptions = [
  { value: 1, label: '宠物美容' }, { value: 2, label: '宠物医疗' },
  { value: 3, label: '宠物寄养' }, { value: 4, label: '宠物训练' }, { value: 5, label: '宠物用品' }
]

const loadTableData = async () => {
  loading.value = true
  try {
    const data = await getPricingRules({ page: pagination.page, pageSize: pagination.pageSize, keyword: searchForm.keyword, status: searchForm.status })
    tableData.value = data
    pagination.total = data.length
  } catch { toast.error('加载数据失败') } finally { loading.value = false }
}

const handleSearch = () => { pagination.page = 1; loadTableData() }
const handleReset = () => { searchForm.keyword = ''; searchForm.status = ''; pagination.page = 1; loadTableData() }
const handleAdd = () => { dialogTitle.value = '添加定价规则'; resetForm(); dialogVisible.value = true }
const handleEdit = (row: PricingRule) => { dialogTitle.value = '编辑定价规则'; Object.assign(formData, JSON.parse(JSON.stringify(row))); dialogVisible.value = true }

const handleDelete = async (row: PricingRule) => {
  try { if (confirm('确定要删除该定价规则吗？')) { await deletePricingRule(row.id); toast.success('删除成功'); loadTableData() } } catch { toast.error('删除失败') }
}

const validateForm = () => {
  formErrors.value = {}
  if (!formData.name.trim()) formErrors.value.name = '请输入规则名称'
  else if (formData.name.length > 100) formErrors.value.name = '规则名称不能超过 100 个字符'
  if (isNaN(Number(formData.markupRate))) formErrors.value.markupRate = '加价率必须是数字'
  if (isNaN(Number(formData.minPrice))) formErrors.value.minPrice = '最低价必须是数字'
  if (isNaN(Number(formData.maxPrice))) formErrors.value.maxPrice = '最高价必须是数字'
  return Object.keys(formErrors.value).length === 0
}

const handleSubmit = async () => {
  if (!validateForm()) return
  try {
    if (formData.id) { await updatePricingRule(formData.id, formData); toast.success('更新成功') }
    else { await createPricingRule(formData); toast.success('创建成功') }
    dialogVisible.value = false; loadTableData()
  } catch { toast.error('操作失败') }
}

const handleToggleStatus = async (row: PricingRule) => {
  try { await togglePricingRule(row.id); toast.success('状态更新成功'); loadTableData() } catch { toast.error('状态更新失败') }
}

const handleSelectionChange = (row: PricingRule, checked: boolean) => {
  if (checked) { if (!selectedRows.value.find(r => r.id === row.id)) selectedRows.value.push(row) }
  else { selectedRows.value = selectedRows.value.filter(r => r.id !== row.id) }
}

const handleBatchEnable = async () => {
  if (selectedRows.value.length === 0) { toast.warning('请先选择数据'); return }
  try { await Promise.all(selectedRows.value.map(row => updatePricingRule(row.id, { status: 'enabled' }))); toast.success('批量启用成功'); loadTableData() } catch { toast.error('批量操作失败') }
}

const handleBatchDisable = async () => {
  if (selectedRows.value.length === 0) { toast.warning('请先选择数据'); return }
  try { await Promise.all(selectedRows.value.map(row => updatePricingRule(row.id, { status: 'disabled' }))); toast.success('批量禁用成功'); loadTableData() } catch { toast.error('批量操作失败') }
}

const handleBatchDelete = async () => {
  if (selectedRows.value.length === 0) { toast.warning('请先选择数据'); return }
  try { if (confirm('确定要删除选中的定价规则吗？')) { await Promise.all(selectedRows.value.map(row => deletePricingRule(row.id))); toast.success('批量删除成功'); loadTableData() } } catch { toast.error('批量操作失败') }
}

const resetForm = () => {
  Object.assign(formData, { id: 0, name: '', description: '', applicableCategories: [], categoryNames: [], priceRange: { min: 0, max: 0 }, markupRate: 0, minPrice: 0, maxPrice: 0, status: 'enabled' })
  formErrors.value = {}
}

onMounted(() => { loadTableData() })
</script>

<template>
  <div class="p-6 space-y-6">
    <nav class="flex text-sm text-muted-foreground mb-4">
      <router-link to="/admin/dashboard" class="hover:text-foreground">首页</router-link>
      <span class="mx-2">/</span>
      <span class="text-foreground font-medium">定价规则</span>
    </nav>

    <Card>
      <CardHeader>
        <div class="flex justify-between items-center">
          <CardTitle>定价规则管理</CardTitle>
          <Button @click="handleAdd"><Plus class="mr-2 h-4 w-4" />添加定价规则</Button>
        </div>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap gap-4 items-end mb-6">
          <div class="relative w-[200px]">
            <Search class="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input v-model="searchForm.keyword" placeholder="请输入规则名称" class="pl-8" @keyup.enter="handleSearch" />
          </div>
          <Select v-model="searchForm.status">
            <SelectTrigger class="w-[120px]"><SelectValue placeholder="状态" /></SelectTrigger>
            <SelectContent><SelectItem value="enabled">启用</SelectItem><SelectItem value="disabled">禁用</SelectItem></SelectContent>
          </Select>
          <div class="flex gap-2">
            <Button @click="handleSearch">搜索</Button>
            <Button variant="outline" @click="handleReset">重置</Button>
          </div>
          <div class="flex gap-2 ml-auto">
            <Button variant="secondary" :disabled="selectedRows.length === 0" @click="handleBatchEnable">批量启用</Button>
            <Button variant="outline" :disabled="selectedRows.length === 0" @click="handleBatchDisable">批量禁用</Button>
            <Button variant="destructive" :disabled="selectedRows.length === 0" @click="handleBatchDelete">批量删除</Button>
          </div>
        </div>

        <div class="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead class="w-[55px]"></TableHead>
                <TableHead class="w-[80px]">ID</TableHead>
                <TableHead>规则名称</TableHead>
                <TableHead>描述</TableHead>
                <TableHead>适用类目</TableHead>
                <TableHead class="w-[120px]">价格区间</TableHead>
                <TableHead class="w-[100px]">加价率</TableHead>
                <TableHead class="w-[100px]">状态</TableHead>
                <TableHead class="w-[220px]">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="row in tableData" :key="row.id">
                <TableCell><Checkbox :checked="selectedRows.some(r => r.id === row.id)" @update:checked="(checked: boolean) => handleSelectionChange(row, checked)" /></TableCell>
                <TableCell>{{ row.id }}</TableCell>
                <TableCell>{{ row.name }}</TableCell>
                <TableCell class="max-w-[200px] truncate" :title="row.description">{{ row.description }}</TableCell>
                <TableCell>
                  <div class="flex flex-wrap gap-1">
                    <Badge v-for="(name, index) in row.categoryNames" :key="index" variant="secondary" class="text-xs">{{ name }}</Badge>
                  </div>
                </TableCell>
                <TableCell>¥{{ row.minPrice }} - ¥{{ row.maxPrice }}</TableCell>
                <TableCell>{{ row.markupRate }}%</TableCell>
                <TableCell><Badge :variant="row.status === 'enabled' ? 'default' : 'destructive'">{{ row.status === 'enabled' ? '启用' : '禁用' }}</Badge></TableCell>
                <TableCell>
                  <div class="flex gap-2">
                    <Button variant="link" class="p-0 h-auto" @click="handleEdit(row)">编辑</Button>
                    <Button variant="link" class="p-0 h-auto" @click="handleToggleStatus(row)">{{ row.status === 'enabled' ? '禁用' : '启用' }}</Button>
                    <Button variant="link" class="p-0 h-auto text-destructive" @click="handleDelete(row)">删除</Button>
                  </div>
                </TableCell>
              </TableRow>
              <TableRow v-if="tableData.length === 0"><TableCell colspan="9" class="text-center text-muted-foreground">暂无数据</TableCell></TableRow>
            </TableBody>
          </Table>
        </div>

        <div class="flex items-center justify-end mt-4 gap-2">
          <span class="text-sm text-muted-foreground">共 {{ pagination.total }} 条</span>
          <Select :model-value="pagination.pageSize.toString()" @update:model-value="pagination.pageSize = parseInt($event); loadTableData()">
            <SelectTrigger class="w-[80px]"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="10">10</SelectItem><SelectItem value="20">20</SelectItem><SelectItem value="50">50</SelectItem><SelectItem value="100">100</SelectItem></SelectContent>
          </Select>
          <Button variant="outline" size="sm" :disabled="pagination.page === 1" @click="pagination.page--; loadTableData()">上一页</Button>
          <span class="text-sm">第 {{ pagination.page }} 页</span>
          <Button variant="outline" size="sm" :disabled="pagination.page * pagination.pageSize >= pagination.total" @click="pagination.page++; loadTableData()">下一页</Button>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="dialogVisible" @update:open="!$event && resetForm()">
      <DialogContent class="max-w-2xl">
        <DialogHeader><DialogTitle>{{ dialogTitle }}</DialogTitle></DialogHeader>
        <div class="space-y-4 py-4">
          <div class="space-y-2">
            <Label>规则名称 <span class="text-destructive">*</span></Label>
            <Input v-model="formData.name" placeholder="请输入规则名称" maxlength="100" />
            <p v-if="formErrors.name" class="text-sm text-destructive">{{ formErrors.name }}</p>
          </div>
          <div class="space-y-2">
            <Label>描述</Label>
            <Input v-model="formData.description" type="textarea" placeholder="请输入规则描述" />
          </div>
          <div class="space-y-2">
            <Label>适用类目</Label>
            <div class="grid grid-cols-2 gap-3 mt-2">
              <div v-for="item in categoryOptions" :key="item.value" class="flex items-center gap-2">
                <Checkbox :checked="formData.applicableCategories.includes(item.value)" @update:checked="(checked: boolean) => { if (checked) formData.applicableCategories.push(item.value); else formData.applicableCategories = formData.applicableCategories.filter((c: number) => c !== item.value) }" />
                <Label>{{ item.label }}</Label>
              </div>
            </div>
          </div>
          <div class="space-y-2">
            <Label>价格区间</Label>
            <div class="flex items-center gap-2">
              <Input v-model="formData.priceRange.min" type="number" placeholder="最低价" :min="0" step="0.01" class="flex-1" />
              <span class="text-sm text-muted-foreground">至</span>
              <Input v-model="formData.priceRange.max" type="number" placeholder="最高价" :min="0" step="0.01" class="flex-1" />
            </div>
          </div>
          <div class="space-y-2">
            <Label>加价率 <span class="text-destructive">*</span></Label>
            <div class="flex items-center gap-2">
              <Input v-model="formData.markupRate" type="number" placeholder="请输入加价率" :min="0" :max="100" step="0.01" class="flex-1" />
              <span class="text-sm text-muted-foreground">%</span>
            </div>
            <p v-if="formErrors.markupRate" class="text-sm text-destructive">{{ formErrors.markupRate }}</p>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>最低价 <span class="text-destructive">*</span></Label>
              <div class="flex items-center gap-2"><Input v-model="formData.minPrice" type="number" placeholder="请输入最低价" :min="0" step="0.01" class="flex-1" /><span class="text-sm text-muted-foreground">元</span></div>
              <p v-if="formErrors.minPrice" class="text-sm text-destructive">{{ formErrors.minPrice }}</p>
            </div>
            <div class="space-y-2">
              <Label>最高价 <span class="text-destructive">*</span></Label>
              <div class="flex items-center gap-2"><Input v-model="formData.maxPrice" type="number" placeholder="请输入最高价" :min="0" step="0.01" class="flex-1" /><span class="text-sm text-muted-foreground">元</span></div>
              <p v-if="formErrors.maxPrice" class="text-sm text-destructive">{{ formErrors.maxPrice }}</p>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <Label>状态:</Label>
            <div class="flex gap-4">
              <div class="flex items-center gap-2"><input type="radio" value="enabled" v-model="formData.status" id="status-enabled" class="w-4 h-4" /><Label for="status-enabled">启用</Label></div>
              <div class="flex items-center gap-2"><input type="radio" value="disabled" v-model="formData.status" id="status-disabled" class="w-4 h-4" /><Label for="status-disabled">禁用</Label></div>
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
