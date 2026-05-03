<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { toast } from 'sonner'
import { AlertTriangle, Settings } from 'lucide-vue-next'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import Button from '@/components/ui/button/Button.vue'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import Badge from '@/components/ui/badge/Badge.vue'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import Input from '@/components/ui/input/Input.vue'

interface WarningItem {
  id: number
  name: string
  warningType: 'low_stock' | 'near_expiry'
  currentStock: number
  warningThreshold: number
  warehouse: string
  expiryDate?: string
}

const warnings = ref<WarningItem[]>([])
const ruleDialogVisible = ref(false)
const warningType = ref<'all' | 'low_stock' | 'near_expiry'>('all')

const ruleForm = ref({
  lowStockThreshold: 10,
  nearExpiryDays: 30,
  enableEmailNotify: true,
  enableSmsNotify: false
})

const loading = ref(false)

const fetchWarnings = async () => {
  warnings.value = Array.from({ length: 20 }, (_, i) => ({
    id: i + 1,
    name: `商品名称${i + 1}`,
    warningType: i % 2 === 0 ? 'low_stock' : 'near_expiry',
    currentStock: Math.floor(Math.random() * 10),
    warningThreshold: Math.floor(Math.random() * 10) + 5,
    warehouse: ['主仓库', '分仓库 A', '分仓库 B'][Math.floor(Math.random() * 3)],
    expiryDate: i % 2 === 1 ? new Date(Date.now() + Math.floor(Math.random() * 30) * 86400000).toISOString().split('T')[0] : undefined
  }))
}

const handleProcess = (row: WarningItem, action: string) => {
  toast.success(`${action}处理成功`)
  fetchWarnings()
}

const handleSaveRules = () => {
  toast.success('预警规则保存成功')
  ruleDialogVisible.value = false
}

const getWarningTypeLabel = (type: string) => {
  return type === 'low_stock' ? '低库存预警' : '近效期预警'
}

const getWarningTypeVariant = (type: string): 'warning' | 'destructive' => {
  return type === 'low_stock' ? 'warning' : 'destructive'
}

const filteredWarnings = ref(warnings.value)

const applyFilter = () => {
  if (warningType.value === 'all') {
    filteredWarnings.value = warnings.value
  } else {
    filteredWarnings.value = warnings.value.filter(w => w.warningType === warningType.value)
  }
}

onMounted(() => {
  fetchWarnings()
  applyFilter()
})
</script>

<template>
  <div class="p-6">
    <Card>
      <CardHeader>
        <div class="flex items-center justify-between flex-wrap gap-3">
          <CardTitle>库存预警</CardTitle>
          <div class="flex items-center gap-3">
            <div class="flex items-center gap-2">
              <Button
                :variant="warningType === 'all' ? 'default' : 'outline'"
                size="sm"
                @click="warningType = 'all'; applyFilter()"
              >
                全部
              </Button>
              <Button
                :variant="warningType === 'low_stock' ? 'default' : 'outline'"
                size="sm"
                @click="warningType = 'low_stock'; applyFilter()"
              >
                低库存
              </Button>
              <Button
                :variant="warningType === 'near_expiry' ? 'default' : 'outline'"
                size="sm"
                @click="warningType = 'near_expiry'; applyFilter()"
              >
                近效期
              </Button>
            </div>
            <Button variant="outline" @click="ruleDialogVisible = true">
              <Settings class="w-4 h-4 mr-2" />
              预警规则设置
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead class="min-w-[200px]">商品名称</TableHead>
              <TableHead class="w-[120px]">预警类型</TableHead>
              <TableHead class="w-[120px]">当前库存</TableHead>
              <TableHead class="w-[120px]">预警阈值</TableHead>
              <TableHead class="w-[120px]">仓库</TableHead>
              <TableHead class="w-[280px]">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="row in filteredWarnings" :key="row.id">
              <TableCell>{{ row.name }}</TableCell>
              <TableCell>
                <Badge :variant="getWarningTypeVariant(row.warningType)">
                  {{ getWarningTypeLabel(row.warningType) }}
                </Badge>
              </TableCell>
              <TableCell>
                <span class="text-red-500 font-semibold text-base">{{ row.currentStock }}</span>
              </TableCell>
              <TableCell>{{ row.warningThreshold }}</TableCell>
              <TableCell>{{ row.warehouse }}</TableCell>
              <TableCell>
                <div class="flex items-center gap-2">
                  <Button
                    v-if="row.warningType === 'low_stock'"
                    variant="success"
                    size="sm"
                    @click="handleProcess(row, '补货')"
                  >
                    补货
                  </Button>
                  <Button
                    v-if="row.warningType === 'low_stock'"
                    variant="warning"
                    size="sm"
                    @click="handleProcess(row, '调整阈值')"
                  >
                    调整阈值
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    @click="handleProcess(row, '忽略')"
                  >
                    忽略
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </CardContent>
    </Card>

    <Dialog v-model:open="ruleDialogVisible">
      <DialogContent class="max-w-[600px]">
        <DialogHeader>
          <DialogTitle>预警规则设置</DialogTitle>
        </DialogHeader>
        <div class="grid gap-4 py-4">
          <div class="grid grid-cols-4 items-center gap-4">
            <Label class="text-right">低库存预警阈值</Label>
            <div class="col-span-3 flex items-center gap-2">
              <Input
                v-model.number="ruleForm.lowStockThreshold"
                type="number"
                :min="1"
                :max="1000"
                class="w-[200px]"
              />
              <span class="text-xs text-muted-foreground">当库存低于此值时触发预警</span>
            </div>
          </div>
          <div class="grid grid-cols-4 items-center gap-4">
            <Label class="text-right">近效期预警天数</Label>
            <div class="col-span-3 flex items-center gap-2">
              <Input
                v-model.number="ruleForm.nearExpiryDays"
                type="number"
                :min="1"
                :max="365"
                class="w-[200px]"
              />
              <span class="text-xs text-muted-foreground">距离过期天数少于此值时触发预警</span>
            </div>
          </div>
          <div class="grid grid-cols-4 items-center gap-4">
            <Label class="text-right">邮件通知</Label>
            <div class="col-span-3">
              <Switch v-model:checked="ruleForm.enableEmailNotify" />
            </div>
          </div>
          <div class="grid grid-cols-4 items-center gap-4">
            <Label class="text-right">短信通知</Label>
            <div class="col-span-3">
              <Switch v-model:checked="ruleForm.enableSmsNotify" />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="ruleDialogVisible = false">取消</Button>
          <Button @click="handleSaveRules">保存</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
