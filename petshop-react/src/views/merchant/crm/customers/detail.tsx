import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/Tabs'
import { ArrowLeft, Phone, Mail, Calendar, Star, Wallet, Clock, ShoppingBag, FileText, Pencil, Plus } from 'lucide-react'
import { getCustomerDetail, getCustomerFollowups, addCustomerFollowup, Customer, CustomerFollowup } from '@/api/crm'
import { toast } from 'sonner'
import dayjs from 'dayjs'

const CustomerDetail = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const customerId = Number(searchParams.get('id')) || 0
  const hasValidCustomerId = Number.isFinite(customerId) && customerId > 0

  const [loading, setLoading] = useState(false)
  const [customer, setCustomer] = useState<(Customer & { remark?: string; status?: string }) | null>(null)
  const [followups, setFollowups] = useState<CustomerFollowup[]>([])
  const [followupForm, setFollowupForm] = useState({
    type: 'phone' as CustomerFollowup['type'],
    content: '',
    followUpTime: dayjs().format('YYYY-MM-DDTHH:mm')
  })
  const [submitting, setSubmitting] = useState(false)

  const statusMap: Record<string, { text: string; className: string }> = {
    active: { text: '活跃', className: 'bg-green-100 text-green-700' },
    inactive: { text: '不活跃', className: 'bg-orange-100 text-orange-700' },
    frozen: { text: '冻结', className: 'bg-red-100 text-red-700' }
  }

  const fetchCustomerDetail = async () => {
    setLoading(true)
    try {
      const res: any = await getCustomerDetail(customerId)
      setCustomer(res || null)
    } catch (error) {
      console.error('获取客户详情失败:', error)
      toast.error('获取客户详情失败')
    } finally {
      setLoading(false)
    }
  }

  const fetchFollowups = async () => {
    if (!customerId) return
    try {
      const res: any = await getCustomerFollowups(customerId)
      const list = Array.isArray(res) ? res : (res?.data ?? res?.records ?? [])
      setFollowups(list)
    } catch (error) {
      console.error('获取回访记录失败:', error)
    }
  }

  const handleAddFollowup = async () => {
    if (!followupForm.content) {
      toast.warning('请填写回访内容')
      return
    }
    setSubmitting(true)
    try {
      await addCustomerFollowup(customerId, {
        type: followupForm.type,
        content: followupForm.content,
        followUpTime: followupForm.followUpTime,
        status: 'completed'
      })
      toast.success('回访记录已添加')
      setFollowupForm({ type: 'phone', content: '', followUpTime: dayjs().format('YYYY-MM-DDTHH:mm') })
      fetchFollowups()
    } catch (error) {
      toast.error('添加回访记录失败')
    } finally {
      setSubmitting(false)
    }
  }

  const formatDate = (date: string | undefined) => {
    if (!date) return '-'
    return dayjs(date).format('YYYY-MM-DD')
  }

  const formatDateTime = (date: string | undefined) => {
    if (!date) return '-'
    return dayjs(date).format('YYYY-MM-DD HH:mm:ss')
  }

  const getLevelColor = (levelName?: string): string => {
    if (!levelName) return '#909399'
    const colors: Record<string, string> = {
      'VIP': '#F56C6C',
      '普通': '#909399',
      '黄金': '#E6A23C',
      '白银': '#C0C4CC'
    }
    return colors[levelName] || '#409EFF'
  }

  useEffect(() => {
    if (hasValidCustomerId) {
      setCustomer(null)
      fetchCustomerDetail()
      fetchFollowups()
    } else {
      setCustomer(null)
      setLoading(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customerId, hasValidCustomerId])

  return (
    <div className="customer-detail-page p-6">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="outline" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4 mr-1" />
          返回
        </Button>
        <h1 className="text-xl font-semibold">客户详情</h1>
      </div>

      {loading && (
        <div className="animate-pulse space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 bg-gray-200 rounded-lg" />
            ))}
          </div>
        </div>
      )}

      {customer && !loading && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <Card className="rounded-xl">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="w-12 h-12 rounded-lg bg-purple-500 flex items-center justify-center">
                  <Star className="h-6 w-6 text-white" />
                </div>
                <div>
                  <div className="text-sm text-gray-500">积分</div>
                  <div className="text-2xl font-bold">{customer.points || 0}</div>
                </div>
              </CardContent>
            </Card>
            <Card className="rounded-xl">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="w-12 h-12 rounded-lg bg-blue-500 flex items-center justify-center">
                  <ShoppingBag className="h-6 w-6 text-white" />
                </div>
                <div>
                  <div className="text-sm text-gray-500">累计消费</div>
                  <div className="text-2xl font-bold">¥{(customer.totalConsumption || 0).toFixed(2)}</div>
                </div>
              </CardContent>
            </Card>
            <Card className="rounded-xl">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="w-12 h-12 rounded-lg bg-green-500 flex items-center justify-center">
                  <Wallet className="h-6 w-6 text-white" />
                </div>
                <div>
                  <div className="text-sm text-gray-500">订单数量</div>
                  <div className="text-2xl font-bold">{customer.orderCount || 0}</div>
                </div>
              </CardContent>
            </Card>
            <Card className="rounded-xl">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="w-12 h-12 rounded-lg bg-orange-500 flex items-center justify-center">
                  <FileText className="h-6 w-6 text-white" />
                </div>
                <div>
                  <div className="text-sm text-gray-500">回访记录</div>
                  <div className="text-2xl font-bold">{followups.length}</div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="basic">
            <TabsList className="mb-4">
              <TabsTrigger value="basic">基本信息</TabsTrigger>
              <TabsTrigger value="orders">订单记录</TabsTrigger>
              <TabsTrigger value="followups">回访记录</TabsTrigger>
            </TabsList>

            <TabsContent value="basic">
              <Card className="rounded-xl">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle>基本信息</CardTitle>
                  <Button size="sm" onClick={() => navigate(`/merchant/crm/customers/edit?id=${customerId}`)}>
                    <Pencil className="h-4 w-4 mr-1" />
                    编辑
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-6 mb-6 pb-6 border-b">
                    <div className="h-20 w-20 rounded-full bg-gray-200 flex items-center justify-center">
                      {customer.avatar ? (
                        <img src={customer.avatar} alt={customer.name} className="h-20 w-20 rounded-full" />
                      ) : (
                        <Star className="h-10 w-10 text-gray-500" />
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <h3 className="text-2xl font-semibold">{customer.name}</h3>
                      <Badge style={{ backgroundColor: getLevelColor(customer.level) }} className="text-white">
                        {customer.level || '普通客户'}
                      </Badge>
                      <Badge className={statusMap[customer.status || 'active']?.className}>
                        {statusMap[customer.status || 'active']?.text || '活跃'}
                      </Badge>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center gap-3 text-sm">
                      <span className="text-gray-500 w-24">客户 ID：</span>
                      <span>{customer.id}</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <Phone className="h-4 w-4 text-gray-400" />
                      <span className="text-gray-500 w-24">手机号：</span>
                      <span>{customer.phone}</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <Mail className="h-4 w-4 text-gray-400" />
                      <span className="text-gray-500 w-24">邮箱：</span>
                      <span>{customer.email || '-'}</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <Calendar className="h-4 w-4 text-gray-400" />
                      <span className="text-gray-500 w-24">生日：</span>
                      <span>{customer.birthday ? formatDate(customer.birthday) : '-'}</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <Clock className="h-4 w-4 text-gray-400" />
                      <span className="text-gray-500 w-24">来源：</span>
                      <span>{customer.source || '-'}</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <Clock className="h-4 w-4 text-gray-400" />
                      <span className="text-gray-500 w-24">注册时间：</span>
                      <span>{formatDateTime(customer.createTime)}</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <ShoppingBag className="h-4 w-4 text-gray-400" />
                      <span className="text-gray-500 w-24">最后到店：</span>
                      <span>{customer.lastVisitTime ? formatDate(customer.lastVisitTime) : '-'}</span>
                    </div>
                    <div className="flex items-start gap-3 text-sm col-span-2">
                      <span className="text-gray-500 w-24">备注：</span>
                      <span>{customer.remark || '-'}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="orders">
              <Card className="rounded-xl">
                <CardContent className="p-6">
                  <p className="text-gray-500 text-center py-8">暂无订单数据</p>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="followups">
              <Card className="rounded-xl">
                <CardHeader>
                  <CardTitle>回访记录</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-3 mb-4 p-4 bg-gray-50 rounded-lg">
                    <select
                      value={followupForm.type}
                      onChange={(e) => setFollowupForm(prev => ({ ...prev, type: e.target.value as CustomerFollowup['type'] }))}
                      className="px-3 py-2 border rounded-md text-sm"
                    >
                      <option value="phone">电话回访</option>
                      <option value="wechat">微信回访</option>
                      <option value="visit">上门拜访</option>
                      <option value="email">邮件回访</option>
                    </select>
                    <Input
                      value={followupForm.followUpTime}
                      onChange={(e) => setFollowupForm(prev => ({ ...prev, followUpTime: e.target.value }))}
                      type="datetime-local"
                      className="max-w-[220px]"
                    />
                    <Input
                      value={followupForm.content}
                      onChange={(e) => setFollowupForm(prev => ({ ...prev, content: e.target.value }))}
                      placeholder="请输入回访内容"
                      className="flex-1 min-w-[200px]"
                    />
                    <Button onClick={handleAddFollowup} disabled={submitting}>
                      <Plus className="h-4 w-4 mr-1" />
                      添加回访
                    </Button>
                  </div>
                  {followups.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">暂无回访记录</p>
                  ) : (
                    <div className="space-y-3">
                      {followups.map((item) => (
                        <div key={item.id} className="p-3 border rounded-lg">
                          <div className="flex items-center justify-between mb-1">
                            <Badge variant="outline">{item.type}</Badge>
                            <span className="text-xs text-gray-500">
                              {item.followUpTime ? formatDateTime(item.followUpTime) : formatDateTime(item.createTime)}
                            </span>
                          </div>
                          <p className="text-sm text-gray-700 whitespace-pre-wrap">{item.content}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </>
      )}
    </div>
  )
}

export default CustomerDetail
