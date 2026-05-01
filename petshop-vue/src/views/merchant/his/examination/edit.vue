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
  petName: '',
  examinationType: '',
  examinationItem: '',
  result: ''
})

const handleSubmit = () => {
  console.log('提交检查', formData.value)
}
</script>

<template>
  <div class="p-6">
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-2xl font-bold text-gray-800">检查检验编辑</h2>
      <Button variant="outline" @click="router.back()">
        <ArrowLeft class="h-4 w-4 mr-2" />
        返回
      </Button>
    </div>

    <Card>
      <CardContent class="p-6">
        <div class="space-y-4 max-w-2xl">
          <div class="space-y-2">
            <Label>宠物名称</Label>
            <Input v-model="formData.petName" placeholder="请输入宠物名称" />
          </div>

          <div class="space-y-2">
            <Label>检查类型</Label>
            <Select v-model="formData.examinationType">
              <SelectTrigger>
                <SelectValue placeholder="请选择检查类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="blood">血液检查</SelectItem>
                <SelectItem value="xray">X 光</SelectItem>
                <SelectItem value="ultrasound">B 超</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="space-y-2">
            <Label>检查项目</Label>
            <Input v-model="formData.examinationItem" placeholder="请输入检查项目" />
          </div>

          <div class="space-y-2">
            <Label>检查结果</Label>
            <textarea
              v-model="formData.result"
              rows="3"
              class="flex h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
              placeholder="请输入检查结果"
            />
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
