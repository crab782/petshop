<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { toast } from 'sonner'
import { Plus, Edit, Trash2, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Star, Crown, Award } from 'lucide-vue-next'
import {
  getMemberLevels,
  createMemberLevel,
  updateMemberLevel,
  deleteMemberLevel
} from '@/api/admin/crm'
import type { MemberLevel, MemberLevelParams } from '@/api/admin/crm'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'

const loading = ref(false)
const levelList = ref<MemberLevel[]>([])
const dialogVisible = ref(false)
const isEdit = ref(false)
const currentLevel = ref<MemberLevel | null>(null)

const levelForm = reactive<MemberLevelParams>({
  name: '',
  level: 1,
  minGrowthValue: 0,
  discount: 100,
  pointsRate: 1,
  icon: '',
  color: '#409EFF',
  benefits: []
})

const benefitInput = ref('')

const loadLevels = async () => {
  loading.value = true
  try {
    levelList.value = await getMemberLevels()
  } catch (error) {
    toast.error('加载会员等级失败')
    console.error('Error loading levels:', error)
  } finally {
    loading.value = false
  }
}

const handleOpenCreate = () => {
  isEdit.value = false
  currentLevel.value = null
  levelForm.name = ''
  levelForm.level = levelList.value.length + 1
  levelForm.minGrowthValue = 0
  levelForm.discount = 100
  levelForm.pointsRate = 1
  levelForm.icon = ''
  levelForm.color = '#409EFF'
  levelForm.benefits = []
  benefitInput.value = ''
  dialogVisible.value = true
}

const handleOpenEdit = (level: MemberLevel) => {
  isEdit.value = true
  currentLevel.value = level
  levelForm.name = level.name
  levelForm.level = level.level
  levelForm.minGrowthValue = level.minGrowthValue
  levelForm.discount = level.discount
  levelForm.pointsRate = level.pointsRate
  levelForm.icon = level.icon || ''
  levelForm.color = level.color || '#409EFF'
  levelForm.benefits = level.benefits || []
  benefitInput.value = ''
  dialogVisible.value = true
}

const handleAddBenefit = () => {
  if (benefitInput.value.trim()) {
    levelForm.benefits.push(benefitInput.value.trim())
    benefitInput.value = ''
  }
}

const handleRemoveBenefit = (index: number) => {
  levelForm.benefits.splice(index, 1)
}

const handleSubmit = async () => {
  if (!levelForm.name.trim()) {
    toast.warning('请输入等级名称')
    return
  }
  
  try {
    if (isEdit.value && currentLevel.value) {
      await updateMemberLevel(currentLevel.value.id, levelForm)
      toast.success('更新成功')
    } else {
      await createMemberLevel(levelForm)
      toast.success('创建成功')
    }
    dialogVisible.value = false
    await loadLevels()
  } catch (error) {
    toast.error(isEdit.value ? '更新失败' : '创建失败')
    console.error('Error saving level:', error)
  }
}

const handleDelete = async (level: MemberLevel) => {
  if (!confirm(`确定要删除等级「${level.name}」吗？`)) return
  
  try {
    await deleteMemberLevel(level.id)
    toast.success('删除成功')
    await loadLevels()
  } catch (error) {
    toast.error('删除失败')
    console.error('Error deleting level:', error)
  }
}

const getLevelIcon = (level: number) => {
  if (level >= 5) return Award
  if (level >= 3) return Crown
  return Star
}

onMounted(() => {
  loadLevels()
})
</script>

<template>
  <div class="member-level-management space-y-6">
    <nav class="flex items-center space-x-2 text-sm text-muted-foreground">
      <router-link to="/admin/dashboard" class="hover:text-foreground">首页</router-link>
      <span>/</span>
      <span>CRM 管理</span>
      <span>/</span>
      <span class="text-foreground">会员等级配置</span>
    </nav>

    <Card>
      <CardHeader>
        <div class="flex items-center justify-between">
          <CardTitle class="text-lg">会员等级配置</CardTitle>
          <Button @click="handleOpenCreate">
            <Plus class="h-4 w-4 mr-2" /> 新增等级
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div class="border rounded-lg overflow-hidden">
          <table class="w-full">
            <thead class="bg-muted/50">
              <tr>
                <th class="px-4 py-3 text-left text-sm font-medium">等级</th>
                <th class="px-4 py-3 text-left text-sm font-medium">名称</th>
                <th class="px-4 py-3 text-left text-sm font-medium">成长值要求</th>
                <th class="px-4 py-3 text-left text-sm font-medium">折扣</th>
                <th class="px-4 py-3 text-left text-sm font-medium">积分倍率</th>
                <th class="px-4 py-3 text-left text-sm font-medium">权益</th>
                <th class="px-4 py-3 text-left text-sm font-medium">操作</th>
              </tr>
            </thead>
            <tbody class="divide-y">
              <tr v-if="loading">
                <td colspan="7" class="px-4 py-8 text-center text-muted-foreground">
                  加载中...
                </td>
              </tr>
              <tr v-else-if="levelList.length === 0">
                <td colspan="7" class="px-4 py-8 text-center text-muted-foreground">
                  暂无数据
                </td>
              </tr>
              <tr v-for="level in levelList" :key="level.id" class="hover:bg-muted/50">
                <td class="px-4 py-3">
                  <Badge :style="{ backgroundColor: level.color, color: '#fff' }">
                    Lv.{{ level.level }}
                  </Badge>
                </td>
                <td class="px-4 py-3 text-sm">{{ level.name }}</td>
                <td class="px-4 py-3 text-sm">{{ level.minGrowthValue }}</td>
                <td class="px-4 py-3 text-sm">{{ level.discount }}%</td>
                <td class="px-4 py-3 text-sm">{{ level.pointsRate }}x</td>
                <td class="px-4 py-3">
                  <div class="flex flex-wrap gap-1">
                    <Badge v-for="(benefit, index) in level.benefits" :key="index" variant="outline" class="text-xs">
                      {{ benefit }}
                    </Badge>
                  </div>
                </td>
                <td class="px-4 py-3">
                  <div class="flex items-center gap-2">
                    <Button size="sm" variant="outline" @click="handleOpenEdit(level)">
                      <Edit class="h-4 w-4 mr-1" /> 编辑
                    </Button>
                    <Button size="sm" variant="destructive" @click="handleDelete(level)">
                      <Trash2 class="h-4 w-4 mr-1" /> 删除
                    </Button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="dialogVisible">
      <DialogContent class="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{{ isEdit ? '编辑等级' : '新增等级' }}</DialogTitle>
        </DialogHeader>
        <div class="space-y-4">
          <div class="space-y-2">
            <Label>等级名称</Label>
            <Input v-model="levelForm.name" placeholder="请输入等级名称" />
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>等级序号</Label>
              <Input v-model.number="levelForm.level" type="number" placeholder="等级序号" />
            </div>
            <div class="space-y-2">
              <Label>成长值要求</Label>
              <Input v-model.number="levelForm.minGrowthValue" type="number" placeholder="成长值要求" />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>折扣 (%)</Label>
              <Input v-model.number="levelForm.discount" type="number" placeholder="折扣" />
            </div>
            <div class="space-y-2">
              <Label>积分倍率</Label>
              <Input v-model.number="levelForm.pointsRate" type="number" step="0.1" placeholder="积分倍率" />
            </div>
          </div>
          <div class="space-y-2">
            <Label>等级颜色</Label>
            <Input v-model="levelForm.color" type="color" />
          </div>
          <div class="space-y-2">
            <Label>等级权益</Label>
            <div class="flex gap-2">
              <Input v-model="benefitInput" placeholder="输入权益后回车添加" @keyup.enter="handleAddBenefit" />
              <Button variant="outline" @click="handleAddBenefit">添加</Button>
            </div>
            <div class="flex flex-wrap gap-2 mt-2">
              <Badge
                v-for="(benefit, index) in levelForm.benefits"
                :key="index"
                variant="secondary"
                class="cursor-pointer"
                @click="handleRemoveBenefit(index)"
              >
                {{ benefit }} ×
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
