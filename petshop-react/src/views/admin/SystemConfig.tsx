import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/Table'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/Dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select'
import { Switch } from '@/components/ui/Switch'
import { RefreshCw, Save, Plus, Edit, Trash2 } from 'lucide-react'
import { toast } from 'sonner'

interface SystemConfig {
  id: number
  key: string
  value: string
  category: string
  description: string
  type: 'text' | 'number' | 'boolean' | 'json'
}

const categoryMap: Record<string, string> = {
  basic: '基础配置',
  payment: '支付配置',
  notification: '通知配置',
  security: '安全配置',
  business: '业务配置',
}

const SystemConfig = () => {
  const [loading, setLoading] = useState(false)
  const [configs, setConfigs] = useState<SystemConfig[]>([])
  const [selectedCategory, setSelectedCategory] = useState('')
  const [searchKeyword, setSearchKeyword] = useState('')
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [selectedConfig, setSelectedConfig] = useState<SystemConfig | null>(null)
  const [editValue, setEditValue] = useState('')

  const loadConfigs = useCallback(async () => {
    setLoading(true)
    try {
      // TODO: 调用实际 API
      // const response = await getSystemConfigs()
      // setConfigs(response.data)
      
      // 模拟数据
      setConfigs([
        {
          id: 1,
          key: 'site.name',
          value: '宠物商城',
          category: 'basic',
          description: '网站名称',
          type: 'text',
        },
        {
          id: 2,
          key: 'payment.alipay.enabled',
          value: 'true',
          category: 'payment',
          description: '支付宝支付开关',
          type: 'boolean',
        },
        {
          id: 3,
          key: 'notification.sms.enabled',
          value: 'true',
          category: 'notification',
          description: '短信通知开关',
          type: 'boolean',
        },
        {
          id: 4,
          key: 'security.password.min_length',
          value: '6',
          category: 'security',
          description: '密码最小长度',
          type: 'number',
        },
        {
          id: 5,
          key: 'business.order.auto_cancel_minutes',
          value: '30',
          category: 'business',
          description: '订单自动取消时间（分钟）',
          type: 'number',
        },
      ])
    } catch (error: any) {
      console.error('加载配置失败:', error)
      toast.error(error.message || '加载配置失败')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadConfigs()
  }, [loadConfigs])

  const handleEdit = (config: SystemConfig) => {
    setSelectedConfig(config)
    setEditValue(config.value)
    setEditDialogOpen(true)
  }

  const handleSave = async () => {
    if (!selectedConfig) return

    try {
      // TODO: 调用实际 API
      // await updateSystemConfig(selectedConfig.id, { value: editValue })
      
      toast.success('保存成功')
      setEditDialogOpen(false)
      void loadConfigs()
    } catch (error: any) {
      toast.error(error.message || '保存失败')
    }
  }

  const filteredConfigs = configs.filter((config) => {
    if (selectedCategory && config.category !== selectedCategory) return false
    if (searchKeyword && !config.key.toLowerCase().includes(searchKeyword.toLowerCase()) &&
        !config.description.toLowerCase().includes(searchKeyword.toLowerCase())) {
      return false
    }
    return true
  })

  const renderValue = (config: SystemConfig) => {
    if (config.type === 'boolean') {
      return (
        <Badge variant={config.value === 'true' ? 'default' : 'outline'}>
          {config.value === 'true' ? '开启' : '关闭'}
        </Badge>
      )
    }
    return config.value
  }

  return (
    <div className="p-6 space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>系统配置管理</CardTitle>
            <Button variant="outline" onClick={loadConfigs} disabled={loading}>
              <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              刷新
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* 筛选栏 */}
          <div className="flex flex-wrap gap-3 mb-4">
            <div className="flex-1 min-w-64">
              <Input
                placeholder="配置键/描述"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
              />
            </div>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="全部分类" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部分类</SelectItem>
                <SelectItem value="basic">基础配置</SelectItem>
                <SelectItem value="payment">支付配置</SelectItem>
                <SelectItem value="notification">通知配置</SelectItem>
                <SelectItem value="security">安全配置</SelectItem>
                <SelectItem value="business">业务配置</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* 配置列表 */}
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>配置键</TableHead>
                <TableHead>描述</TableHead>
                <TableHead>当前值</TableHead>
                <TableHead>类型</TableHead>
                <TableHead>操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto"></div>
                  </TableCell>
                </TableRow>
              ) : filteredConfigs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                    暂无配置
                  </TableCell>
                </TableRow>
              ) : (
                filteredConfigs.map((config) => (
                  <TableRow key={config.id}>
                    <TableCell className="font-medium font-mono">{config.key}</TableCell>
                    <TableCell>{config.description}</TableCell>
                    <TableCell>{renderValue(config)}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{config.type}</Badge>
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(config)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* 编辑对话框 */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>编辑配置</DialogTitle>
            <DialogDescription>
              {selectedConfig?.description}
            </DialogDescription>
          </DialogHeader>
          {selectedConfig && (
            <div className="space-y-4">
              <div>
                <Label>配置键</Label>
                <Input value={selectedConfig.key} disabled className="mt-1" />
              </div>
              <div>
                <Label>配置值</Label>
                {selectedConfig.type === 'boolean' ? (
                  <div className="flex items-center gap-2 mt-2">
                    <Switch
                      checked={editValue === 'true'}
                      onCheckedChange={(checked) => setEditValue(checked ? 'true' : 'false')}
                    />
                    <span>{editValue === 'true' ? '开启' : '关闭'}</span>
                  </div>
                ) : (
                  <Input
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    type={selectedConfig.type === 'number' ? 'number' : 'text'}
                    className="mt-1"
                  />
                )}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSave}>
              <Save className="w-4 h-4 mr-2" />
              保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default SystemConfig
