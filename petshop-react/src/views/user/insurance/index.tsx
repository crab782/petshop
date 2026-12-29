import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import {
  CheckCircle,
  CircleHelp,
  Coins,
  FileText,
  Phone,
  Shield,
  Stethoscope,
} from 'lucide-react'
import { getUserInsurances } from '@/api/medical'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/Alert'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Modal } from '@/components/ui/Modal'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs'
import './insurance.css'

interface InsuranceProduct {
  id: number
  name: string
  description?: string
  coverage: string[]
  premium: number
  maxCoverage: number
  deductible: number
  validDays: number
  ageLimitMin?: number
  ageLimitMax?: number
  petType?: string
}

interface UserInsurance {
  id: number
  insuranceId: number
  insuranceName: string
  insuranceCompany: string
  policyNumber: string
  petName: string
  coverage: string[]
  startDate: string
  endDate: string
  premium: number
  status: 'active' | 'expired' | 'pending'
}

const INITIAL_USER_INSURANCES: UserInsurance[] = [
  {
    id: 1,
    insuranceId: 1,
    insuranceName: '宠物综合保险基础版',
    insuranceCompany: '平安保险',
    policyNumber: 'P2025110001',
    petName: '小白',
    coverage: ['意外医疗', '疾病治疗', '第三者责任'],
    startDate: '2025-06-01',
    endDate: '2026-05-31',
    premium: 999,
    status: 'active',
  },
]

const claimSupportInfo = [
  { icon: Phone, title: '客服电话', content: '400-888-8888', description: '工作日 9:00-18:00' },
  { icon: FileText, title: '在线理赔', content: '提交材料', description: '24 小时在线申请' },
  { icon: CheckCircle, title: '理赔进度', content: '实时查询', description: '透明化理赔流程' },
  { icon: Coins, title: '赔付时效', content: '3-5 工作日', description: '快速赔付到账' },
]

const claimGuideSteps = [
  { title: '提交申请', description: '在线提交理赔申请，上传所需材料' },
  { title: '材料审核', description: '保险公司审核提交的材料' },
  { title: '审核通过', description: '审核通过后，确认赔付金额' },
  { title: '赔付到账', description: '赔付金额 3-5 个工作日内到账' },
]

const claimDialogSteps = [
  { title: '准备材料', description: '收集所有理赔所需材料' },
  { title: '在线提交', description: '上传材料并提交申请' },
  { title: '等待审核', description: '保险公司审核材料' },
  { title: '赔付到账', description: '审核通过后赔付' },
]

const requiredMaterials = [
  { name: '理赔申请书', description: '填写完整的理赔申请表' },
  { name: '保单原件', description: '有效的保险单证明文件' },
  { name: '身份证明', description: '被保险人身份证明文件' },
  { name: '医疗证明', description: '医院出具的诊断证明、病历、费用清单等' },
  { name: '费用发票', description: '医疗费用原始发票' },
]

const getStatusVariant = (
  status: string
): 'default' | 'secondary' | 'destructive' | 'outline' => {
  switch (status) {
    case 'active':
      return 'default'
    case 'expired':
      return 'secondary'
    case 'pending':
      return 'outline'
    default:
      return 'secondary'
  }
}

const getStatusText = (status: string) => {
  switch (status) {
    case 'active':
      return '保障中'
    case 'expired':
      return '已过期'
    case 'pending':
      return '待生效'
    default:
      return status
  }
}

const getDaysUntilExpiry = (endDate: string) => {
  const end = new Date(endDate)
  const now = new Date()
  return Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
}

const InsurancePage = () => {
  const [loading, setLoading] = useState(false)
  const [insurances, setInsurances] = useState<InsuranceProduct[]>([])
  const [activeTab, setActiveTab] = useState('available')
  const [userInsurances] = useState<UserInsurance[]>(INITIAL_USER_INSURANCES)

  const [purchaseDialogVisible, setPurchaseDialogVisible] = useState(false)
  const [selectedInsurance, setSelectedInsurance] = useState<InsuranceProduct | null>(null)
  const [detailDialogVisible, setDetailDialogVisible] = useState(false)
  const [claimDialogVisible, setClaimDialogVisible] = useState(false)
  const [confirmDialogVisible, setConfirmDialogVisible] = useState(false)

  useEffect(() => {
    let active = true
    setLoading(true)
    getUserInsurances()
      .then((res) => {
        if (!active) return
        const list = Array.isArray(res)
          ? res
          : ((res as unknown as { data?: InsuranceProduct[] })?.data || [])
        setInsurances(list as InsuranceProduct[])
      })
      .catch(() => {
        toast.error('获取保险产品失败')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const handlePurchase = (insurance: InsuranceProduct) => {
    setSelectedInsurance(insurance)
    setPurchaseDialogVisible(true)
  }

  const handleViewDetail = (insurance: InsuranceProduct) => {
    setSelectedInsurance(insurance)
    setDetailDialogVisible(true)
  }

  const handleClaim = () => {
    setClaimDialogVisible(true)
  }

  const confirmPurchase = async () => {
    if (!selectedInsurance) return
    setConfirmDialogVisible(true)
  }

  const handleConfirmPurchase = async () => {
    if (!selectedInsurance) return
    try {
      toast.success('购买成功，保单将在 1-3 个工作日内生效')
      setConfirmDialogVisible(false)
      setPurchaseDialogVisible(false)
      setSelectedInsurance(null)
    } catch {
      toast.error('购买失败')
    }
  }

  const renderDescriptions = (
    items: Array<{ label: string; value: React.ReactNode }>,
    column = 1
  ) => (
    <div
      className="grid gap-px bg-border border rounded-lg overflow-hidden"
      style={{ gridTemplateColumns: `repeat(${column}, minmax(0, 1fr))` }}
    >
      {items.map((item, index) => (
        <div key={index} className="contents">
          <div className="bg-muted/40 px-4 py-2 text-sm font-medium text-muted-foreground">
            {item.label}
          </div>
          <div className="bg-background px-4 py-2 text-sm">{item.value}</div>
        </div>
      ))}
    </div>
  )

  const renderSteps = (
    steps: Array<{ title: string; description: string }>,
    space = 180
  ) => (
    <ol className="relative border-l-2 border-primary/30 ml-4" style={{ gap: `${space / 4}px` }}>
      {steps.map((step, index) => (
        <li key={step.title} className="relative pl-8 pb-6 last:pb-0">
          <span className="absolute -left-[13px] top-0 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-medium text-primary-foreground">
            {index + 1}
          </span>
          <div className="font-medium text-gray-800">{step.title}</div>
          <div className="text-sm text-gray-500 mt-1">{step.description}</div>
        </li>
      ))}
    </ol>
  )

  return (
    <div className="insurance-page">
      <div className="page-header">
        <h1 className="page-title">保险管理</h1>
        <p className="page-description">为宠物提供全面的医疗保障</p>
      </div>

      <div className="container">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="insurance-tabs">
          <TabsList className="w-full justify-start rounded-none bg-transparent p-0 border-b h-auto">
            <TabsTrigger value="available" className="rounded-none border-b-2 border-transparent px-6 py-3 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none">
              可选保险
            </TabsTrigger>
            <TabsTrigger value="my-insurance" className="rounded-none border-b-2 border-transparent px-6 py-3 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none">
              我的保单
            </TabsTrigger>
            <TabsTrigger value="claim-support" className="rounded-none border-b-2 border-transparent px-6 py-3 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none">
              理赔支持
            </TabsTrigger>
          </TabsList>

          <TabsContent value="available">
            <div className="tab-content">
              <div className="insurances-grid">
                {insurances.map((insurance) => (
                  <Card key={insurance.id} className="insurance-card hover:shadow-md">
                    <CardContent className="p-5">
                      <div className="insurance-header">
                        <div className="insurance-logo">
                          <Shield className="h-10 w-10 text-[#4CAF50]" />
                        </div>
                        <div className="insurance-info">
                          <h3 className="insurance-name">{insurance.name}</h3>
                          <p className="insurance-company">
                            {insurance.description || '保险公司'}
                          </p>
                        </div>
                      </div>

                      <div className="insurance-coverage">
                        <div className="coverage-title">保障范围</div>
                        <div className="coverage-tags">
                          {(insurance.coverage || []).slice(0, 4).map((item, index) => (
                            <Badge key={index} variant="outline">
                              {item}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      <div className="my-4 border-t" />

                      <div className="insurance-details">
                        <div className="detail-item">
                          <span className="detail-label">保费</span>
                          <span className="detail-value price">
                            ¥{insurance.premium}/年
                          </span>
                        </div>
                        <div className="detail-item">
                          <span className="detail-label">最高赔付</span>
                          <span className="detail-value">¥{insurance.maxCoverage}</span>
                        </div>
                        <div className="detail-item">
                          <span className="detail-label">免赔额</span>
                          <span className="detail-value">¥{insurance.deductible}</span>
                        </div>
                        <div className="detail-item">
                          <span className="detail-label">有效期</span>
                          <span className="detail-value">{insurance.validDays}天</span>
                        </div>
                      </div>

                      {(insurance.ageLimitMin || insurance.ageLimitMax) && (
                        <div className="insurance-age-limit">
                          <CircleHelp className="h-4 w-4" />
                          <span>
                            适用年龄：{insurance.ageLimitMin}-{insurance.ageLimitMax}岁
                          </span>
                        </div>
                      )}

                      <div className="insurance-footer">
                        <Button className="rounded-full w-full" onClick={() => handlePurchase(insurance)}>
                          立即投保
                        </Button>
                        <Button
                          variant="outline"
                          className="rounded-full w-full"
                          onClick={() => handleViewDetail(insurance)}
                        >
                          查看详情
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                {insurances.length === 0 && !loading && (
                  <div className="col-span-full text-center text-gray-400 py-16">
                    暂无保险产品
                  </div>
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="my-insurance">
            <div className="tab-content">
              <div className="my-insurance">
                {userInsurances.map((policy) => (
                  <Card key={policy.id} className="policy-card">
                    <CardContent className="p-5">
                      <div className="policy-header">
                        <div className="policy-status">
                          <Badge variant={getStatusVariant(policy.status)}>
                            {getStatusText(policy.status)}
                          </Badge>
                          <div className="policy-number">
                            保单号：{policy.policyNumber}
                          </div>
                        </div>
                        <div className="policy-company">
                          <Shield className="h-8 w-8 text-[#4CAF50]" />
                          <span>{policy.insuranceCompany}</span>
                        </div>
                      </div>

                      <div className="policy-body">
                        <div className="policy-info">
                          <h3 className="policy-name">{policy.insuranceName}</h3>
                          <div className="policy-pet">被保宠物：{policy.petName}</div>
                        </div>
                        <div className="policy-dates">
                          <div className="date-item">
                            <span className="date-label">生效日期</span>
                            <span className="date-value">{policy.startDate}</span>
                          </div>
                          <div className="date-item">
                            <span className="date-label">到期日期</span>
                            <span className="date-value">{policy.endDate}</span>
                          </div>
                          {policy.status === 'active' && (
                            <div className="date-item">
                              <span className="date-label">剩余天数</span>
                              <span className="date-value highlight">
                                {getDaysUntilExpiry(policy.endDate)}天
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="my-4 border-t" />

                      <div className="policy-coverage">
                        <div className="coverage-title">保障范围</div>
                        <div className="coverage-tags">
                          {policy.coverage.map((item, index) => (
                            <Badge key={index} variant="outline">
                              {item}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      <div className="policy-premium">
                        <span className="premium-label">保费</span>
                        <span className="premium-value">¥{policy.premium}</span>
                      </div>

                      <div className="policy-actions">
                        <Button className="rounded-full" onClick={handleClaim}>
                          申请理赔
                        </Button>
                        <Button variant="outline" className="rounded-full">
                          下载保单
                        </Button>
                        <Button variant="outline" className="rounded-full">
                          续保
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                {userInsurances.length === 0 && (
                  <div className="text-center text-gray-400 py-16">暂无有效保单</div>
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="claim-support">
            <div className="tab-content">
              <div className="claim-support">
                <Card className="support-intro-card">
                  <CardHeader className="pb-2">
                    <h3 className="card-title">理赔支持</h3>
                  </CardHeader>
                  <CardContent>
                    <div className="support-grid">
                      {claimSupportInfo.map((item) => {
                        const Icon = item.icon
                        return (
                          <div key={item.title} className="support-item">
                            <div className="support-icon">
                              <Icon className="h-10 w-10" />
                            </div>
                            <div className="support-info">
                              <div className="support-title">{item.title}</div>
                              <div className="support-content">{item.content}</div>
                              <div className="support-description">{item.description}</div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </CardContent>
                </Card>

                <Card className="claim-guide-card">
                  <CardHeader className="pb-2">
                    <h3 className="card-title">理赔流程</h3>
                  </CardHeader>
                  <CardContent>{renderSteps(claimGuideSteps, 200)}</CardContent>
                </Card>

                <Card className="claim-materials-card">
                  <CardHeader className="pb-2">
                    <h3 className="card-title">理赔所需材料</h3>
                  </CardHeader>
                  <CardContent>
                    <ul className="materials-list">
                      {requiredMaterials.map((material) => (
                        <li key={material.name}>
                          <CheckCircle className="h-5 w-5 text-[#4CAF50] shrink-0" />
                          <div>
                            <strong>{material.name}</strong>
                            <p>{material.description}</p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      <Modal
        open={purchaseDialogVisible}
        title="投保确认"
        width={600}
        footer={
          <>
            <Button variant="outline" onClick={() => setPurchaseDialogVisible(false)}>
              取消
            </Button>
            <Button onClick={confirmPurchase}>确认投保</Button>
          </>
        }
      >
        {selectedInsurance && (
          <div className="purchase-dialog">
            <div className="purchase-header">
              <Shield className="h-12 w-12 text-[#4CAF50]" />
              <h3>{selectedInsurance.name}</h3>
            </div>

            {renderDescriptions([
              { label: '保险公司', value: selectedInsurance.description },
              { label: '保费', value: `¥${selectedInsurance.premium}/年` },
              { label: '最高赔付', value: `¥${selectedInsurance.maxCoverage}` },
              { label: '免赔额', value: `¥${selectedInsurance.deductible}` },
              { label: '有效期', value: `${selectedInsurance.validDays}天` },
            ])}

            <div className="purchase-coverage">
              <h4>保障范围</h4>
              <div className="coverage-tags">
                {(selectedInsurance.coverage || []).map((item, index) => (
                  <Badge key={index} variant="outline">
                    {item}
                  </Badge>
                ))}
              </div>
            </div>

            <Alert className="mt-4 bg-sky-50 border-sky-200">
              <Stethoscope className="h-4 w-4" />
              <AlertTitle>投保须知</AlertTitle>
              <AlertDescription>
                <ul className="list-disc pl-5 mt-1 space-y-1">
                  <li>
                    请确保宠物年龄在{selectedInsurance.ageLimitMin}-
                    {selectedInsurance.ageLimitMax}岁之间
                  </li>
                  <li>保单将在支付成功后 1-3 个工作日内生效</li>
                  <li>请仔细阅读保险条款，了解免责条款</li>
                </ul>
              </AlertDescription>
            </Alert>
          </div>
        )}
      </Modal>

      <Modal
        open={confirmDialogVisible}
        title="购买确认"
        onCancel={() => setConfirmDialogVisible(false)}
        footer={
          <>
            <Button variant="outline" onClick={() => setConfirmDialogVisible(false)}>
              取消
            </Button>
            <Button onClick={handleConfirmPurchase}>确定</Button>
          </>
        }
      >
        <div className="py-4">
          确认购买{selectedInsurance?.name}？保费：¥{selectedInsurance?.premium}/年
        </div>
      </Modal>

      <Modal
        open={detailDialogVisible}
        title={selectedInsurance?.name || '保险详情'}
        width={700}
        footer={
          <>
            <Button variant="outline" onClick={() => setDetailDialogVisible(false)}>
              关闭
            </Button>
            {selectedInsurance && (
              <Button
                onClick={() => {
                  setDetailDialogVisible(false)
                  handlePurchase(selectedInsurance)
                }}
              >
                立即投保
              </Button>
            )}
          </>
        }
      >
        {selectedInsurance && (
          <div className="detail-dialog">
            {renderDescriptions(
              [
                { label: '保险名称', value: selectedInsurance.name },
                { label: '保险公司', value: selectedInsurance.description },
                { label: '保费', value: `¥${selectedInsurance.premium}/年` },
                { label: '最高赔付', value: `¥${selectedInsurance.maxCoverage}` },
                { label: '免赔额', value: `¥${selectedInsurance.deductible}` },
                { label: '有效期', value: `${selectedInsurance.validDays}天` },
                {
                  label: '适用年龄',
                  value: `${selectedInsurance.ageLimitMin}-${selectedInsurance.ageLimitMax}岁`,
                },
                { label: '适用宠物类型', value: selectedInsurance.petType || '全品种' },
              ],
              2
            )}

            <div className="detail-coverage">
              <h4>保障范围</h4>
              <ul className="coverage-list">
                {(selectedInsurance.coverage || []).map((item, index) => (
                  <li key={index}>
                    <CheckCircle className="h-4 w-4 text-[#4CAF50] shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={claimDialogVisible}
        title="理赔申请"
        width={600}
        footer={
          <>
            <Button variant="outline" onClick={() => setClaimDialogVisible(false)}>
              关闭
            </Button>
            <Button onClick={() => setClaimDialogVisible(false)}>开始申请</Button>
          </>
        }
      >
        <div className="claim-dialog">
          <Alert className="mb-4 bg-amber-50 border-amber-200">
            <AlertTitle>理赔提示</AlertTitle>
            <AlertDescription>
              请确保您已准备好所有理赔材料，包括医疗证明、费用发票等。理赔申请提交后，我们将在
              3-5 个工作日内完成审核。
            </AlertDescription>
          </Alert>

          {renderSteps(claimDialogSteps, 180)}

          <div className="claim-contact">
            <h4>需要帮助？</h4>
            <p>如有任何疑问，请联系客服：</p>
            <div className="contact-info">
              <Phone className="h-5 w-5" />
              <span>400-888-8888</span>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  )
}

export default InsurancePage
