<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeft } from 'lucide-vue-next'
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import Input from '@/components/ui/input/Input.vue'
import Label from '@/components/ui/label/Label.vue'

const router = useRouter()

const formData = ref({
  petName: '',
  doctorName: '',
  diagnosis: '',
  treatmentPlan: '',
  prescription: ''
})

const handleSubmit = () => {
  console.log('提交诊疗', formData.value)
}
</script>

<template>
  <div class="p-6">
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-2xl font-bold text-gray-800">诊疗编辑</h2>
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
            <Label>诊疗医生</Label>
            <Input v-model="formData.doctorName" placeholder="请输入诊疗医生" />
          </div>

          <div class="space-y-2">
            <Label>诊断</Label>
            <textarea
              v-model="formData.diagnosis"
              rows="3"
              class="flex h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
              placeholder="请输入诊断"
            />
          </div>

          <div class="space-y-2">
            <Label>治疗方案</Label>
            <textarea
              v-model="formData.treatmentPlan"
              rows="3"
              class="flex h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
              placeholder="请输入治疗方案"
            />
          </div>

          <div class="space-y-2">
            <Label>处方</Label>
            <textarea
              v-model="formData.prescription"
              rows="3"
              class="flex h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
              placeholder="请输入处方"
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
