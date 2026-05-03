<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { toast } from 'sonner'
import { ArrowLeft } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import { getRoleDetail, createRole, updateRole } from '@/api/merchantRole'
import { getPermissionList } from '@/api/merchantPermission'

interface Permission {
  code: string
  name: string
  children?: Permission[]
}

const router = useRouter()
const route = useRoute()
const submitLoading = ref(false)
const permissionTree = ref<Permission[]>([])

const form = reactive({
  name: '',
  description: '',
  permissions: [] as string[]
})

const isEdit = computed(() => !!route.query.id)

const fetchPermissionList = async () => {
  try {
    const res = await getPermissionList()
    permissionTree.value = res.data || []
  } catch (error) {
    toast.error('获取权限列表失败')
  }
}

const fetchRoleDetail = async (id: number) => {
  try {
    const res = await getRoleDetail(id)
    const data = res.data
    form.name = data.name
    form.description = data.description
    form.permissions = data.permissions || []
  } catch (error) {
    toast.error('获取角色详情失败')
  }
}

const handleTogglePermission = (code: string) => {
  const index = form.permissions.indexOf(code)
  if (index > -1) {
    form.permissions.splice(index, 1)
  } else {
    form.permissions.push(code)
  }
}

const handleSubmit = async () => {
  if (!form.name) {
    toast.error('请输入角色名称')
    return
  }

  if (form.name.length < 2) {
    toast.error('角色名称至少 2 个字符')
    return
  }

  if (form.permissions.length === 0) {
    toast.warning('请至少选择一个权限')
    return
  }

  submitLoading.value = true
  try {
    if (isEdit.value) {
      const roleId = route.query.id as string
      await updateRole(Number(roleId), {
        name: form.name,
        description: form.description,
        permissionCodes: form.permissions
      })
      toast.success('更新成功')
    } else {
      await createRole({
        name: form.name,
        description: form.description,
        permissionCodes: form.permissions
      })
      toast.success('创建成功')
    }
    handleBack()
  } catch (error) {
    toast.error(isEdit.value ? '更新失败' : '创建失败')
  } finally {
    submitLoading.value = false
  }
}

const handleBack = () => {
  router.push('/merchant/roles')
}

onMounted(() => {
  fetchPermissionList()
  if (route.query.id) {
    fetchRoleDetail(Number(route.query.id))
  }
})
</script>

<template>
  <div class="role-edit-container max-w-2xl mx-auto">
    <Card>
      <CardHeader>
        <div class="flex items-center justify-between">
          <h2 class="text-xl font-semibold">{{ isEdit ? '编辑角色' : '创建角色' }}</h2>
          <Button variant="outline" @click="handleBack">返回</Button>
        </div>
      </CardHeader>
      <CardContent>
        <div class="space-y-6">
          <div class="space-y-2">
            <label class="text-sm font-medium">角色名称 <span class="text-red-500">*</span></label>
            <input
              v-model="form.name"
              class="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="请输入角色名称"
              maxlength="50"
            />
            <div class="text-xs text-muted-foreground text-right">{{ form.name.length }}/50</div>
          </div>

          <div class="space-y-2">
            <label class="text-sm font-medium">描述</label>
            <textarea
              v-model="form.description"
              class="w-full rounded-md border border-input bg-background px-3 py-2 text-sm min-h-[100px] focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="请输入角色描述"
              maxlength="255"
            ></textarea>
            <div class="text-xs text-muted-foreground text-right">{{ form.description.length }}/255</div>
          </div>

          <div class="space-y-2">
            <label class="text-sm font-medium">权限选择 <span class="text-red-500">*</span></label>
            <div class="border rounded-md p-4 max-h-80 overflow-y-auto space-y-1">
              <template v-for="perm in permissionTree" :key="perm.code">
                <div class="flex items-center gap-2 p-2 rounded hover:bg-muted">
                  <input type="checkbox" :checked="form.permissions.includes(perm.code)" @change="handleTogglePermission(perm.code)" class="rounded" />
                  <span class="text-sm font-medium">{{ perm.name }}</span>
                </div>
                <div v-if="perm.children" v-for="child in perm.children" :key="child.code" class="flex items-center gap-2 p-2 pl-8 rounded hover:bg-muted">
                  <input type="checkbox" :checked="form.permissions.includes(child.code)" @change="handleTogglePermission(child.code)" class="rounded" />
                  <span class="text-sm">{{ child.name }}</span>
                </div>
              </template>
            </div>
            <div v-if="form.permissions.length === 0" class="text-xs text-destructive mt-1">请至少选择一个权限</div>
          </div>

          <div class="flex gap-2 pt-4">
            <Button @click="handleSubmit" :loading="submitLoading">保存</Button>
            <Button variant="outline" @click="handleBack">取消</Button>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
