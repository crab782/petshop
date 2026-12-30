import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { ArrowLeft } from 'lucide-react'
import { getMemberDetail, updateMember, Member } from '@/api/crm'
import { toast } from 'sonner'

const MemberEdit = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  const memberId = Number(id)
  const hasValidMemberId = Number.isFinite(memberId) && memberId > 0

  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [member, setMember] = useState<Member | null>(null)

  const [formData, setFormData] = useState({
    username: '',
    phone: '',
    email: '',
    levelId: 1,
    birthday: '',
    remark: ''
  })

  const levelOptions = [
    { value: 1, label: '普通会员' },
    { value: 2, label: '白银会员' },
    { value: 3, label: '黄金会员' },
    { value: 4, label: '铂金会员' },
    { value: 5, label: '钻石会员' }
  ]

  const fetchMemberDetail = async (targetId: number) => {
    setLoading(true)
    try {
      const res = await getMemberDetail(targetId)
      setMember(res)
      setFormData({
        username: res.username || '',
        phone: res.phone || '',
        email: res.email || '',
        levelId: res.levelId || 1,
        birthday: res.birthday?.split('T')[0] || '',
        remark: res.remark || ''
      })
    } catch (error) {
      console.error('获取会员信息失败:', error)
      toast.error('获取会员信息失败')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async () => {
    if (!formData.username) {
      toast.warning('请填写会员名称')
      return
    }
    if (!formData.phone) {
      toast.warning('请填写手机号')
      return
    }

    setSubmitting(true)
    try {
      await updateMember(memberId, formData)
      toast.success('会员信息更新成功')
      navigate(`/merchant/crm/members/detail/${memberId}`)
    } catch {
      toast.error('更新失败，请稍后重试')
    } finally {
      setSubmitting(false)
    }
  }

  const handleBack = () => {
    navigate(hasValidMemberId ? `/merchant/crm/members/detail/${memberId}` : '/merchant/crm/members')
  }

  useEffect(() => {
    if (!hasValidMemberId) {
      setMember(null)
      setFormData({ username: '', phone: '', email: '', levelId: 1, birthday: '', remark: '' })
      setLoading(false)
      toast.error('会员ID无效')
      navigate('/merchant/crm/members')
      return
    }
    let active = true
    const run = async () => {
      setLoading(true)
      try {
        const res = await getMemberDetail(memberId)
        if (!active) return
        setMember(res)
        setFormData({
          username: res.username || '',
          phone: res.phone || '',
          email: res.email || '',
          levelId: res.levelId || 1,
          birthday: res.birthday?.split('T')[0] || '',
          remark: res.remark || ''
        })
      } catch (error) {
        if (!active) return
        console.error('获取会员信息失败:', error)
        toast.error('获取会员信息失败')
      } finally {
        if (active) setLoading(false)
      }
    }
    void run()
    return () => { active = false }
  }, [memberId, hasValidMemberId, navigate])

  return (
    <div className="p-6">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="outline" size="sm" onClick={handleBack}>
          <ArrowLeft className="h-4 w-4 mr-1" />
          返回
        </Button>
        <h1 className="text-xl font-semibold">编辑会员信息</h1>
      </div>

      {loading && (
        <div className="animate-pulse space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-16 bg-gray-200 rounded-lg" />
          ))}
        </div>
      )}

      {!loading && (
        <>
          <Card className="rounded-xl max-w-[700px]">
            <CardHeader>
              <CardTitle>基本信息</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-1 block">
                    会员名称 <span className="text-red-500">*</span>
                  </label>
                  <Input
                    value={formData.username}
                    onChange={(e) => setFormData(prev => ({ ...prev, username: e.target.value }))}
                    placeholder="请输入会员名称"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">
                    手机号 <span className="text-red-500">*</span>
                  </label>
                  <Input
                    value={formData.phone}
                    onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                    placeholder="请输入手机号"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">邮箱</label>
                  <Input
                    value={formData.email}
                    onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                    type="email"
                    placeholder="请输入邮箱"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">会员等级</label>
                  <select
                    value={formData.levelId}
                    onChange={(e) => setFormData(prev => ({ ...prev, levelId: Number(e.target.value) }))}
                    className="w-full px-3 py-2 border rounded-md"
                  >
                    {levelOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">生日</label>
                  <input
                    value={formData.birthday}
                    onChange={(e) => setFormData(prev => ({ ...prev, birthday: e.target.value }))}
                    type="date"
                    className="w-full px-3 py-2 border rounded-md"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">备注</label>
                  <textarea
                    value={formData.remark}
                    onChange={(e) => setFormData(prev => ({ ...prev, remark: e.target.value }))}
                    rows={4}
                    className="w-full px-3 py-2 border rounded-md resize-none"
                    placeholder="请输入备注"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex gap-3 mt-4">
            <Button onClick={handleSubmit} disabled={submitting}>
              {submitting ? '保存中...' : '保存'}
            </Button>
            <Button variant="outline" onClick={handleBack}>取消</Button>
          </div>
        </>
      )}
    </div>
  )
}

export default MemberEdit
