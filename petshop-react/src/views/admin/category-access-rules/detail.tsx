import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, Edit } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { getCategoryAccessRuleDetail, type CategoryAccessRule } from '@/api/categoryAccessRule'

const ruleTypeMap: Record<string, string> = {
  QUALIFICATION: '资质类型',
  CERTIFICATION: '认证状态',
  BUSINESS_YEARS: '经营年限',
  CREDIT_SCORE: '信用评分',
  SERVICE_COUNT: '服务数量',
  SALES_AMOUNT: '销售金额'
}

const conditionTypeMap: Record<string, string> = {
  HAS_QUALIFICATION: '拥有资质',
  CERTIFICATION_STATUS: '认证状态',
  BUSINESS_YEARS_GREATER: '经营年限大于',
  BUSINESS_YEARS_LESS: '经营年限小于',
  CREDIT_SCORE_GREATER: '信用评分大于',
  CREDIT_SCORE_LESS: '信用评分小于',
  SERVICE_COUNT_GREATER: '服务数量大于',
  SERVICE_COUNT_LESS: '服务数量小于',
  SALES_AMOUNT_GREATER: '销售金额大于',
  SALES_AMOUNT_LESS: '销售金额小于'
}

const CategoryAccessRuleDetail = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const idParam = searchParams.get('id') || ''
  const ruleId = idParam
  const hasValidId = !!idParam
  const [loading, setLoading] = useState(false)
  const [ruleDetail, setRuleDetail] = useState<CategoryAccessRule | null>(null)

  useEffect(() => {
    if (!hasValidId) {
      toast.error('规则 ID 不能为空')
      setRuleDetail(null)
      setLoading(false)
      return
    }

    let active = true
    setLoading(true)
    getCategoryAccessRuleDetail(ruleId)
      .then((data: any) => {
        if (!active) return
        setRuleDetail(data?.code === 200 ? data.data : data)
      })
      .catch((error: any) => {
        if (!active) return
        toast.error(error?.message || '加载规则详情失败')
        console.error('Error loading rule detail:', error)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [hasValidId, ruleId])

  const handleBack = () => navigate({ pathname: '/admin/category-access-rules' })

  const handleEdit = () =>
    navigate({ pathname: '/admin/category-access-rules/edit', search: `?id=${ruleDetail?.id ?? ''}` })

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={handleBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            返回
          </Button>
          <h2 className="text-xl font-semibold">准入规则详情</h2>
        </div>
        <Button onClick={handleEdit}>
          <Edit className="h-4 w-4 mr-2" />
          编辑规则
        </Button>
      </div>

      <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
        <div className="p-6 pt-6">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
            </div>
          ) : (
            ruleDetail && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <span className="text-sm text-muted-foreground">规则 ID</span>
                    <div className="font-medium">{ruleDetail.id}</div>
                  </div>
                  <div className="space-y-1">
                    <span className="text-sm text-muted-foreground">规则名称</span>
                    <div className="font-medium">{ruleDetail.ruleName}</div>
                  </div>
                  <div className="space-y-1 col-span-2">
                    <span className="text-sm text-muted-foreground">规则描述</span>
                    <div>{ruleDetail.description || '无'}</div>
                  </div>
                  <div className="space-y-1 col-span-2">
                    <span className="text-sm text-muted-foreground">适用类目</span>
                    <div className="flex flex-wrap gap-2">
                      {(ruleDetail.categoryNames || []).map((name, index) => (
                        <Badge key={index} variant="secondary">
                          {name}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <span className="text-sm text-muted-foreground">规则类型</span>
                    <div>{ruleTypeMap[ruleDetail.ruleType] || ruleDetail.ruleType}</div>
                  </div>
                  <div className="space-y-1">
                    <span className="text-sm text-muted-foreground">条件组合方式</span>
                    <Badge variant={ruleDetail.conditionCombination === 'AND' ? 'default' : 'warning'}>
                      {ruleDetail.conditionCombination}
                    </Badge>
                  </div>
                  <div className="space-y-1">
                    <span className="text-sm text-muted-foreground">启用状态</span>
                    <Badge variant={ruleDetail.enabled ? 'success' : 'secondary'}>
                      {ruleDetail.enabled ? '启用' : '禁用'}
                    </Badge>
                  </div>
                  <div className="space-y-1">
                    <span className="text-sm text-muted-foreground">创建时间</span>
                    <div>{ruleDetail.createdAt}</div>
                  </div>
                  <div className="space-y-1">
                    <span className="text-sm text-muted-foreground">更新时间</span>
                    <div>{ruleDetail.updatedAt}</div>
                  </div>
                </div>

                <hr className="border-border" />

                <div>
                  <h3 className="text-lg font-semibold mb-4">规则条件</h3>
                  {ruleDetail.conditions && ruleDetail.conditions.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b">
                            <th className="py-3 px-4 text-left text-sm font-medium text-muted-foreground w-48">条件类型</th>
                            <th className="py-3 px-4 text-left text-sm font-medium text-muted-foreground w-32">操作符</th>
                            <th className="py-3 px-4 text-left text-sm font-medium text-muted-foreground">条件值</th>
                          </tr>
                        </thead>
                        <tbody>
                          {ruleDetail.conditions.map((condition, index) => (
                            <tr key={index} className="border-b last:border-0 hover:bg-muted/50">
                              <td className="py-3 px-4 text-sm">
                                {conditionTypeMap[condition.conditionType] || condition.conditionType}
                              </td>
                              <td className="py-3 px-4 text-sm">{condition.operator}</td>
                              <td className="py-3 px-4 text-sm">
                                {Array.isArray(condition.value) ? condition.value.join(', ') : condition.value}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="py-8 text-center text-muted-foreground">暂无条件</div>
                  )}
                </div>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  )
}

export default CategoryAccessRuleDetail
