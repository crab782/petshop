import { useState } from 'react'
import { Shield } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs'
import InsuranceProducts from '@/views/finance/insurance/products'
import InsuranceMyPolicies from '@/views/finance/insurance/my-policies'
import InsuranceMyClaims from '@/views/finance/insurance/my-claims'

const InsurancePage = () => {
  const [activeTab, setActiveTab] = useState('products')

  return (
    <div className="p-5">
      <div className="mb-4 flex items-center gap-3">
        <Shield className="h-7 w-7 text-green-600" />
        <div>
          <h1 className="text-xl font-bold">保险服务</h1>
          <p className="text-sm text-muted-foreground">为宠物提供全面的医疗保障</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="products">保险产品</TabsTrigger>
          <TabsTrigger value="policies">我的保单</TabsTrigger>
          <TabsTrigger value="claims">我的理赔</TabsTrigger>
        </TabsList>
        <TabsContent value="products">
          <InsuranceProducts />
        </TabsContent>
        <TabsContent value="policies">
          <InsuranceMyPolicies />
        </TabsContent>
        <TabsContent value="claims">
          <InsuranceMyClaims />
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default InsurancePage
