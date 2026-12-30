import { useRef } from 'react'
import React, { useState, useEffect } from 'react';
import { Search, RefreshCw, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

interface MerchantLoanProduct {
  id: number;
  name: string;
  minAmount: number;
  maxAmount: number;
  minPeriod: number;
  maxPeriod: number;
  minInterestRate: number;
  maxInterestRate: number;
  requirement?: string;
  status: 'active' | 'inactive';
}

const MerchantLoanProducts: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState<MerchantLoanProduct[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<MerchantLoanProduct | null>(null);
  const [detailDialogVisible, setDetailDialogVisible] = useState(false);
  const [filterForm, setFilterForm] = useState({
    amount: 100000,
    period: 12
  });

  const formatMoney = (amount: number) => {
    if (amount >= 10000) {
      return (amount / 10000).toFixed(0) + '万';
    }
    return amount.toLocaleString() + '元';
  };

  const loadProducts = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/merchant/loan/products');
      const data = await res.json();
      setProducts(data.data || []);
    } catch (error) {
      toast.error('加载贷款产品失败');
    } finally {
      setLoading(false);
    }
  };
  const loadProductsRef = useRef(loadProducts)
  loadProductsRef.current = loadProducts

  const searchProducts = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/merchant/loan/products/available?amount=${filterForm.amount}&period=${filterForm.period}`);
      const data = await res.json();
      setProducts(data.data || []);
      if (products.length === 0) {
        toast.info('没有符合条件的贷款产品');
      }
    } catch (error) {
      toast.error('查询失败');
    } finally {
      setLoading(false);
    }
  };

  const resetFilter = () => {
    setFilterForm({ amount: 100000, period: 12 });
    loadProductsRef.current();
  };

  const applyProduct = (product: MerchantLoanProduct) => {
    navigate('/merchant/finance/merchant-loan/apply', { state: { productId: product.id } });
  };

  const viewDetail = (product: MerchantLoanProduct) => {
    setSelectedProduct(product);
    setDetailDialogVisible(true);
  };

  useEffect(() => {
    loadProductsRef.current();
  }, []);

  return (
    <div className="loan-products p-6 space-y-6">
      <Card>
        <CardHeader>
          <div>
            <CardTitle className="text-xl font-semibold">贷款产品</CardTitle>
            <p className="text-sm text-gray-500 mt-1">选择适合您的贷款产品，助力业务发展</p>
          </div>
        </CardHeader>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap gap-4 items-end">
            <div className="space-y-2">
              <Label>申请金额</Label>
              <Input
                type="number"
                value={filterForm.amount}
                onChange={(e) => setFilterForm(prev => ({ ...prev, amount: parseFloat(e.target.value) || 0 }))}
                className="w-[200px]"
              />
            </div>
            <div className="space-y-2">
              <Label>申请期限（月）</Label>
              <Input
                type="number"
                value={filterForm.period}
                onChange={(e) => setFilterForm(prev => ({ ...prev, period: parseFloat(e.target.value) || 0 }))}
                className="w-[200px]"
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={searchProducts}>
                <Search className="h-4 w-4 mr-1" />
                查询可用产品
              </Button>
              <Button variant="outline" onClick={resetFilter}>
                <RefreshCw className="h-4 w-4 mr-1" />
                重置
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-8">
          <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
            <AlertCircle className="w-8 h-8 text-gray-400" />
          </div>
          <p className="text-gray-500">暂无可用贷款产品</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map((product) => (
            <Card key={product.id} className="hover:shadow-lg transition">
              <CardContent className="pt-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold">{product.name}</h3>
                  <Badge variant={product.status === 'active' ? 'success' : 'secondary'}>
                    {product.status === 'active' ? '可申请' : '已下架'}
                  </Badge>
                </div>
                
                <div className="space-y-3 mb-4">
                  <div className="flex justify-between py-2 border-b border-dashed">
                    <span className="text-sm text-gray-500">贷款额度</span>
                    <span className="text-sm font-medium">{formatMoney(product.minAmount)} - {formatMoney(product.maxAmount)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-dashed">
                    <span className="text-sm text-gray-500">贷款期限</span>
                    <span className="text-sm font-medium">{product.minPeriod} - {product.maxPeriod} 个月</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-dashed">
                    <span className="text-sm text-gray-500">年化利率</span>
                    <span className="text-sm font-medium text-red-600">{(product.minInterestRate * 100).toFixed(2)}% - {(product.maxInterestRate * 100).toFixed(2)}%</span>
                  </div>
                </div>

                {product.requirement && (
                  <div className="text-sm text-gray-500 mb-4">{product.requirement}</div>
                )}

                <div className="flex gap-2">
                  <Button 
                    className="flex-1" 
                    disabled={product.status !== 'active'}
                    onClick={() => applyProduct(product)}
                  >
                    立即申请
                  </Button>
                  <Button variant="outline" className="flex-1" onClick={() => viewDetail(product)}>
                    查看详情
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={detailDialogVisible} onOpenChange={setDetailDialogVisible}>
        <DialogContent className="max-w-[500px]">
          <DialogHeader>
            <DialogTitle>产品详情</DialogTitle>
          </DialogHeader>
          {selectedProduct && (
            <div className="space-y-3">
              <div className="grid grid-cols-[100px_1fr] gap-2">
                <Label className="text-gray-500">产品名称</Label>
                <span className="text-sm">{selectedProduct.name}</span>
              </div>
              <div className="grid grid-cols-[100px_1fr] gap-2">
                <Label className="text-gray-500">贷款额度</Label>
                <span className="text-sm">{formatMoney(selectedProduct.minAmount)} - {formatMoney(selectedProduct.maxAmount)}</span>
              </div>
              <div className="grid grid-cols-[100px_1fr] gap-2">
                <Label className="text-gray-500">贷款期限</Label>
                <span className="text-sm">{selectedProduct.minPeriod} - {selectedProduct.maxPeriod} 个月</span>
              </div>
              <div className="grid grid-cols-[100px_1fr] gap-2">
                <Label className="text-gray-500">年化利率</Label>
                <span className="text-sm text-red-600">{(selectedProduct.minInterestRate * 100).toFixed(2)}% - {(selectedProduct.maxInterestRate * 100).toFixed(2)}%</span>
              </div>
              {selectedProduct.requirement && (
                <div className="grid grid-cols-[100px_1fr] gap-2">
                  <Label className="text-gray-500">申请条件</Label>
                  <span className="text-sm">{selectedProduct.requirement}</span>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailDialogVisible(false)}>关闭</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default MerchantLoanProducts;
