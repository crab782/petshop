<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeft } from 'lucide-vue-next'
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import Input from '@/components/ui/input/Input.vue'
import Label from '@/components/ui/label/Label.vue'
import Select from '@/components/ui/select/Select.vue'
import SelectTrigger from '@/components/ui/select/SelectTrigger.vue'
import SelectValue from '@/components/ui/select/SelectValue.vue'
import SelectContent from '@/components/ui/select/SelectContent.vue'
import SelectItem from '@/components/ui/select/SelectItem.vue'

const router = useRouter()

const formData = ref({
  name: '',
  type: '',
  specification: '',
  price: 0,
  stock: 0,
  manufacturer: ''
})

const handleSubmit = () => {
  console.log('提交药品', formData.value)
}
</script>

<template>
  <div class="p-6">
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-2xl font-bold text-gray-800">药品编辑</h2>
      <Button variant="outline" @click="router.back()">
        <ArrowLeft class="h-4 w-4 mr-2" />
        返回
      </Button>
    </div>

    <Card>
      <CardContent class="p-6">
        <div class="space-y-4 max-w-2xl">
          <div class="space-y-2">
            <Label>药品名称</Label>
            <Input v-model="formData.name" placeholder="请输入药品名称" />
          </div>

          <div class="space-y-2">
            <Label>药品类型</Label>
            <Select v-model="formData.type">
              <SelectTrigger>
                <SelectValue placeholder="请选择药品类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="antibiotic">抗生素</SelectItem>
                <SelectItem value="painkiller">止痛药</SelectItem>
                <SelectItem value="antiinflammatory">消炎药</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="space-y-2">
            <Label>规格</Label>
            <Input v-model="formData.specification" placeholder="请输入规格" />
          </div>

          <div class="space-y-2">
            <Label>价格</Label>
            <Input v-model="formData.price" type="number" min="0" step="0.01" placeholder="请输入价格" />
          </div>

          <div class="space-y-2">
            <Label>库存</Label>
            <Input v-model="formData.stock" type="number" min="0" placeholder="请输入库存" />
          </div>

          <div class="space-y-2">
            <Label>生产厂家</Label>
            <Input v-model="formData.manufacturer" placeholder="请输入生产厂家" />
          </div>

          <div class="flex justify-end gap-3 pt-4">
            <Button variant="outline" @click="router.back()">取消</Button>
            <Button @click="handleSubmit">保存</Button>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
