<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { toast } from 'sonner'
import {
  getCategoryAccessRules,
  deleteCategoryAccessRule,
  toggleCategoryAccessRule
} from '@/api/categoryAccessRule'
import { Search, RefreshCw, Plus, Edit, Trash2, Settings, Eye } from 'lucide-vue-next'
import { useRouter } from 'vue-router'
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import Input from '@/components/ui/input/Input.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Switch from '@/components/ui/switch/Switch.vue'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface CategoryAccessRule {
  id: number
  ruleName: string
  categoryIds: number[]
  categoryNames: string[]
  ruleType: string
  conditionCount: number
  conditionCombination: 'AND' | 'OR'
  enabled: boolean
  createdAt: string
  updatedAt: string
}

const router = useRouter()
const loading = ref(false)
const rulesList = ref<CategoryAccessRule[]>([])
const searchKeyword = ref('')
const selectedCategory = ref('')
const selectedRuleType = ref('')
const selectedStatus = ref('')
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)

const ruleTypeMap: Record<string, string> = {
  QUALIFICATION: '资质类型',
  CERTIFICATION: '认证状态',
  BUSINESS_YEARS: '经营年限',
  CREDIT_SCORE: '信用评分',
  SERVICE_COUNT: '服务数量',
  SALES_AMOUNT: '销售金额'
}

const loadRulesList = async () => {
  loading.value = true
  try {
    const params: any = {
      page: page.value,
      pageSize: pageSize.value,
      keyword: searchKeyword.value || undefined,
      categoryId: selectedCategory.value || undefined,
      ruleType: selectedRuleType.value || undefined,
      enabled: selectedStatus.value !== '' ? selectedStatus.value === 'true' : undefined
    }
    
    const data = await getCategoryAccessRules(params)
    rulesList.value = data.records || []
    total.value = data.total || 0
  } catch (error: any) {
    toast.error(error.message || '加载规则列表失败')
    console.error('Error loading rules list:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  page.value = 1
  loadRulesList()
}

const handleReset = () => {
  searchKeyword.value = ''
  selectedCategory.value = ''
  selectedRuleType.value = ''
  selectedStatus.value = ''
  page.value = 1
  loadRulesList()
}

const handleAdd = () => {
  router.push({ path: '/admin/category-access-rules/edit' })
}

const handleEdit = (row: CategoryAccessRule) => {
  router.push({ path: '/admin/category-access-rules/edit', query: { id: row.id } })
}

const handleView = (row: CategoryAccessRule) => {
  router.push({ path: '/admin/category-access-rules/detail', query: { id: row.id } })
}

const handleConfigConditions = (row: CategoryAccessRule) => {
  router.push({ path: '/admin/category-access-rules/edit', query: { id: row.id, tab: 'conditions' } })
}

const handleValidate = () => {
  router.push({ path: '/admin/category-access-rules/validate' })
}

const handleDelete = (row: CategoryAccessRule) => {
  if (!confirm(`确定要删除规则"${row.ruleName}"吗？此操作不可恢复！`)) return
  
  const deleteAction = async () => {
    try {
      await deleteCategoryAccessRule(row.id)
      toast.success('删除成功')
      loadRulesList()
    } catch (error: any) {
      toast.error(error.message || '删除失败，请重试')
      console.error('Error deleting rule:', error)
    }
  }
  deleteAction()
}

const handleToggleEnabled = async (row: CategoryAccessRule) => {
  try {
    await toggleCategoryAccessRule(row.id)
    row.enabled = !row.enabled
    toast.success(row.enabled ? '启用成功' : '禁用成功')
  } catch (error: any) {
    toast.error(error.message || '操作失败，请重试')
    console.error('Error toggling rule:', error)
  }
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  loadRulesList()
}

const handleCurrentChange = (currentPage: number) => {
  page.value = currentPage
  loadRulesList()
}

onMounted(() => {
  loadRulesList()
})
</script>

<template>
  <div class="p-6">
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-xl font-semibold">类目准入规则管理</h2>
      <div class="flex gap-3">
        <Button @click="handleAdd">
          <Plus class="h-4 w-4 mr-2" />
          新建规则
        </Button>
        <Button variant="outline" @click="handleValidate">
          <Eye class="h-4 w-4 mr-2" />
          资质校验
        </Button>
      </div>
    </div>

    <Card class="mb-4">
      <CardContent class="pt-6">
        <div class="flex flex-wrap gap-4 items-end">
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">关键字搜索</label>
            <Input
              v-model="searchKeyword"
              placeholder="请输入规则名称"
              class="w-48"
              @keyup.enter="handleSearch"
            />
          </div>
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">规则类型</label>
            <Select v-model="selectedRuleType">
              <SelectTrigger class="w-36">
                <SelectValue placeholder="请选择规则类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="(label, value) in ruleTypeMap"
                  :key="value"
                  :value="value"
                >
                  {{ label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-1">
            <label class="text-sm text-muted-foreground">状态</label>
            <Select v-model="selectedStatus">
              <SelectTrigger class="w-28">
                <SelectValue placeholder="请选择状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="true">启用</SelectItem>
                <SelectItem value="false">禁用</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex gap-2">
            <Button @click="handleSearch">
              <Search class="h-4 w-4 mr-2" />
              搜索
            </Button>
            <Button variant="outline" @click="handleReset">
              <RefreshCw class="h-4 w-4 mr-2" />
              重置
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardContent class="pt-6">
        <div v-if="loading" class="flex justify-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>

        <div v-else class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="border-b">
                <th class="py-3 px-4 text-left text-sm font-medium text-muted-foreground w-20">规则 ID</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-muted-foreground">规则名称</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-muted-foreground">适用类目</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-muted-foreground w-28">规则类型</th>
                <th class="py-3 px-4 text-center text-sm font-medium text-muted-foreground w-24">条件数量</th>
                <th class="py-3 px-4 text-center text-sm font-medium text-muted-foreground w-24">组合方式</th>
                <th class="py-3 px-4 text-center text-sm font-medium text-muted-foreground w-24">状态</th>
                <th class="py-3 px-4 text-center text-sm font-medium text-muted-foreground w-40">创建时间</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-muted-foreground w-64">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in rulesList" :key="row.id" class="border-b last:border-0 hover:bg-muted/50">
                <td class="py-3 px-4 text-sm">{{ row.id }}</td>
                <td class="py-3 px-4 text-sm font-medium">{{ row.ruleName }}</td>
                <td class="py-3 px-4">
                  <div class="flex flex-wrap gap-1">
                    <Badge 
                      v-for="(name, index) in row.categoryNames" 
                      :key="index"
                      variant="secondary"
                    >
                      {{ name }}
                    </Badge>
                  </div>
                </td>
                <td class="py-3 px-4 text-sm">{{ ruleTypeMap[row.ruleType] || row.ruleType }}</td>
                <td class="py-3 px-4 text-sm text-center">{{ row.conditionCount }}</td>
                <td class="py-3 px-4 text-center">
                  <Badge :variant="row.conditionCombination === 'AND' ? 'default' : 'warning'">
                    {{ row.conditionCombination }}
                  </Badge>
                </td>
                <td class="py-3 px-4 text-center">
                  <Switch 
                    :model-value="row.enabled"
                    @update:model-value="handleToggleEnabled(row)"
                  />
                </td>
                <td class="py-3 px-4 text-sm text-center">{{ row.createdAt }}</td>
                <td class="py-3 px-4">
                  <div class="flex gap-1">
                    <Button variant="ghost" size="sm" @click="handleEdit(row)">
                      <Edit class="h-3 w-3 mr-1" />
                      编辑
                    </Button>
                    <Button variant="ghost" size="sm" @click="handleConfigConditions(row)">
                      <Settings class="h-3 w-3 mr-1" />
                      配置条件
                    </Button>
                    <Button variant="ghost" size="sm" class="text-destructive hover:text-destructive" @click="handleDelete(row)">
                      <Trash2 class="h-3 w-3 mr-1" />
                      删除
                    </Button>
                  </div>
                </td>
              </tr>
              <tr v-if="rulesList.length === 0">
                <td colspan="9" class="py-8 text-center text-muted-foreground">暂无数据</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="flex justify-between items-center mt-4">
          <span class="text-sm text-muted-foreground">共 {{ total }} 条</span>
          <div class="flex gap-2 items-center">
            <Select :model-value="pageSize" @update:model-value="handleSizeChange">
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
            <span class="text-sm text-muted-foreground">条/页</span>
            <div class="flex gap-1">
              <Button 
                variant="outline" 
                size="sm" 
                :disabled="page <= 1" 
                @click="handleCurrentChange(page - 1)"
              >
                上一页
              </Button>
              <span class="px-3 py-1 text-sm text-muted-foreground">{{ page }}</span>
              <Button 
                variant="outline" 
                size="sm" 
                :disabled="page * pageSize >= total" 
                @click="handleCurrentChange(page + 1)"
              >
                下一页
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
