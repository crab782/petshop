import { Fragment, useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, Folder, Hash, Tag, ArrowUpDown, Image, Save } from 'lucide-react'
import {
  getServiceCategoryDetail,
  createServiceCategory,
  updateServiceCategory,
  getServiceCategoryTree,
} from '@/api/serviceCategory'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select'

interface ServiceCategory {
  id?: number
  name: string
  code: string
  icon?: string
  parentId?: number
  level: number
  sort: number
}

interface TreeCategory {
  id: number
  name: string
  code: string
  level?: number
  hasChildren: boolean
  children?: TreeCategory[]
}

const initialForm: ServiceCategory = {
  name: '',
  code: '',
  icon: '',
  parentId: undefined,
  level: 1,
  sort: 0,
}

function findCategoryById(categories: TreeCategory[], id: number): TreeCategory | null {
  for (const category of categories) {
    if (category.id === id) return category
    if (category.children) {
      const found = findCategoryById(category.children, id)
      if (found) return found
    }
  }
  return null
}

/** 对应 Vue views/admin/service-categories/edit.vue：新增/编辑服务类目 */
const ServiceCategoryEdit = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const idParam = searchParams.get('id')
  const parentIdParam = searchParams.get('parentId')
  const categoryId = Number(idParam)
  const hasValidId = !!idParam && Number.isFinite(categoryId) && categoryId > 0
  const isEdit = hasValidId
  const pageTitle = isEdit ? '编辑服务类目' : '新增服务类目'

  const [loading, setLoading] = useState(false)
  const [submitLoading, setSubmitLoading] = useState(false)
  const [categoryTree, setCategoryTree] = useState<TreeCategory[]>([])
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})
  const [form, setForm] = useState<ServiceCategory>(initialForm)

  const loadCategoryTree = async (): Promise<TreeCategory[]> => {
    try {
      const data = (await getServiceCategoryTree()) || []
      setCategoryTree(data)
      return data
    } catch (error) {
      console.error('加载类目树失败:', error)
      return []
    }
  }

  const loadCategoryDetail = async (id: number) => {
    setLoading(true)
    try {
      const data = await getServiceCategoryDetail(id)
      setForm({
        id: data.id,
        name: data.name,
        code: data.code,
        icon: data.icon || '',
        parentId: data.parentId,
        level: data.level,
        sort: data.sort,
      })
    } catch (error: any) {
      toast.error(error?.message || '加载类目详情失败')
      console.error('Error loading category detail:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleParentChange = (value: string, tree: TreeCategory[] = categoryTree) => {
    const parentId = value && value !== 'root' ? parseInt(value, 10) : undefined
    let level = 1
    if (parentId) {
      const parent = findCategoryById(tree, parentId)
      if (parent) level = (parent.level || 1) + 1
    }
    setForm((prev) => ({ ...prev, parentId, level }))
  }

  useEffect(() => {
    let active = true
    const init = async () => {
      const tree = await loadCategoryTree()
      if (!active) return
      if (parentIdParam) {
        const parentId = parseInt(parentIdParam, 10)
        const parent = findCategoryById(tree, parentId)
        setForm((prev) => ({
          ...prev,
          parentId,
          level: parent ? (parent.level || 1) + 1 : 1,
        }))
      }
      if (idParam && !hasValidId) {
        toast.error('类目ID无效')
        navigate({ pathname: '/admin/service-categories' })
        return
      }
      if (hasValidId && active) await loadCategoryDetail(categoryId)
    }
    void init()
    return () => {
      active = false
    }
  }, [idParam, parentIdParam, hasValidId, categoryId, navigate])

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {}
    if (!form.name) errors.name = '请输入类目名称'
    else if (form.name.length < 2 || form.name.length > 100) errors.name = '长度在 2 到 100 个字符'

    if (!form.code) errors.code = '请输入类目编码'
    else if (!/^[A-Z0-9_-]+$/.test(form.code))
      errors.code = '编码只能包含大写字母、数字、下划线和短横线'

    if (!form.sort && form.sort !== 0) errors.sort = '请输入排序值'
    else if (typeof form.sort !== 'number') errors.sort = '排序值必须为数字'

    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!validateForm()) return

    setSubmitLoading(true)
    try {
      if (isEdit && form.id) {
        await updateServiceCategory(form.id, form)
        toast.success('更新成功')
      } else {
        await createServiceCategory(form)
        toast.success('创建成功')
      }
      navigate({ pathname: '/admin/service-categories' })
    } catch (error: any) {
      toast.error(error?.message || '操作失败，请重试')
      console.error('Error saving category:', error)
    } finally {
      setSubmitLoading(false)
    }
  }

  const handleBack = () => navigate(-1)

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-4">
        <Button type="button" variant="outline" onClick={handleBack}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          返回
        </Button>
        <h2 className="text-2xl font-bold">{pageTitle}</h2>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>基本信息</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="space-y-6 max-w-2xl" onSubmit={handleSubmit} noValidate>
            <div className="space-y-2">
              <Label>类目名称 <span className="text-red-500">*</span></Label>
              <div className="flex items-center gap-2">
                <Folder className="w-4 h-4 text-muted-foreground" />
                <Input
                  aria-label="类目名称"
                  maxLength={100}
                  placeholder="请输入类目名称"
                  value={form.name}
                  onChange={(event) => {
                    setForm((prev) => ({ ...prev, name: event.target.value }))
                    setFormErrors((prev) => ({ ...prev, name: '' }))
                  }}
                  className={formErrors.name ? 'border-red-500' : ''}
                />
              </div>
              {formErrors.name && <p className="text-sm text-red-500">{formErrors.name}</p>}
              <p className="text-xs text-muted-foreground">{form.name.length}/100</p>
            </div>

            <div className="space-y-2">
              <Label>类目编码 <span className="text-red-500">*</span></Label>
              <div className="flex items-center gap-2">
                <Hash className="w-4 h-4 text-muted-foreground" />
                <Input
                  aria-label="类目编码"
                  maxLength={50}
                  placeholder="请输入类目编码，如：PET_GROOMING"
                  value={form.code}
                  onChange={(event) => {
                    setForm((prev) => ({ ...prev, code: event.target.value }))
                    setFormErrors((prev) => ({ ...prev, code: '' }))
                  }}
                  className={formErrors.code ? 'border-red-500' : ''}
                />
              </div>
              {formErrors.code && <p className="text-sm text-red-500">{formErrors.code}</p>}
              <p className="text-xs text-muted-foreground">编码只能包含大写字母、数字、下划线和短横线</p>
            </div>

            <div className="space-y-2">
              <Label>类目图标</Label>
              <div className="flex items-center gap-2">
                <Image className="w-4 h-4 text-muted-foreground" />
                <Input
                  aria-label="类目图标"
                  placeholder="请输入图标名称"
                  value={form.icon || ''}
                  onChange={(event) => setForm((prev) => ({ ...prev, icon: event.target.value }))}
                />
              </div>
              {form.icon && (
                <div className="flex items-center gap-2 p-3 bg-muted rounded-lg mt-2">
                  <Tag className="w-6 h-6 text-primary" />
                  <span className="text-sm">{form.icon}</span>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label>父级类目</Label>
              <Select
                value={form.parentId ? String(form.parentId) : 'root'}
                onValueChange={(value) => handleParentChange(value)}
              >
                <SelectTrigger aria-label="父级类目">
                  <SelectValue placeholder="请选择父级类目，不选则为根类目" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="root">根类目</SelectItem>
                  {categoryTree.map((cat) => (
                    <Fragment key={cat.id}>
                      <SelectItem value={String(cat.id)}>{cat.name}</SelectItem>
                      {cat.children?.map((child) => (
                        <SelectItem key={child.id} value={String(child.id)} className="pl-8">
                          └─ {child.name}
                        </SelectItem>
                      ))}
                    </Fragment>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>类目层级</Label>
              <div className="flex items-center gap-2">
                <ArrowUpDown className="w-4 h-4 text-muted-foreground" />
                <Input aria-label="类目层级" value={form.level} type="number" disabled />
              </div>
              <p className="text-xs text-muted-foreground">根据父级类目自动计算，根类目为 1 级</p>
            </div>

            <div className="space-y-2">
              <Label>排序 <span className="text-red-500">*</span></Label>
              <div className="flex items-center gap-2">
                <ArrowUpDown className="w-4 h-4 text-muted-foreground" />
                <Input
                  aria-label="排序"
                  type="number"
                  placeholder="数值越小越靠前"
                  value={form.sort}
                  onChange={(event) => {
                    setForm((prev) => ({ ...prev, sort: Number(event.target.value) }))
                    setFormErrors((prev) => ({ ...prev, sort: '' }))
                  }}
                  className={formErrors.sort ? 'border-red-500' : ''}
                />
              </div>
              {formErrors.sort && <p className="text-sm text-red-500">{formErrors.sort}</p>}
              <p className="text-xs text-muted-foreground">数值越小越靠前</p>
            </div>

            <div className="flex gap-3 pt-4">
              <Button type="submit" loading={submitLoading || loading} disabled={loading}>
                <Save className="w-4 h-4 mr-2" />
                保存
              </Button>
              <Button type="button" variant="outline" onClick={handleBack}>
                取消
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

export default ServiceCategoryEdit
