import { useRef } from 'react'
import React, { useState, useEffect, useMemo } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { toast } from 'sonner';
import { useNavigate, useLocation } from 'react-router-dom';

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

const MerchantLoanApply: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [products, setProducts] = useState<MerchantLoanProduct[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<MerchantLoanProduct | null>(null);
  const [form, setForm] = useState({
    productId: null as number | null,
    applyAmount: 100000,
    applyPeriod: 12,
    annualRevenue: 0,
    monthlyAvgRevenue: 0,
    creditScore: 650
  });

  const minAmount = useMemo(() => selectedProduct?.minAmount || 1000, [selectedProduct]);
  const maxAmount = useMemo(() => selectedProduct?.maxAmount || 10000000, [selectedProduct]);

  const periodOptions = useMemo(() => {
    if (!selectedProduct) return [];
    const options = [];
    for (let i = selectedProduct.minPeriod; i <= selectedProduct.maxPeriod; i++) {
      options.push(i);
    }
    return options;
  }, [selectedProduct]);

  const estimatedRate = useMemo(() => {
    if (!selectedProduct) return 0;
    const baseRate = selectedProduct.minInterestRate * 100;
    const creditScore = form.creditScore || 650;
    let adjustment = 0;
    if (creditScore >= 800) adjustment = -0.5;
    else if (creditScore >= 750) adjustment = -0.25;
    else if (creditScore >= 700) adjustment = 0;
    else if (creditScore >= 650) adjustment = 0.25;
    else adjustment = 0.5;
    return (baseRate + adjustment).toFixed(2);
  }, [selectedProduct, form.creditScore]);

  const estimatedMonthlyPayment = useMemo(() => {
    const amount = form.applyAmount;
    const period = form.applyPeriod;
    const rate = parseFloat(String(estimatedRate)) / 100 / 12;
    if (rate === 0) return Math.round(amount / period);
    const payment = (amount * rate * Math.pow(1 + rate, period)) / (Math.pow(1 + rate, period) - 1);
    return Math.round(payment);
  }, [form.applyAmount, form.applyPeriod, estimatedRate]);

  const estimatedTotalRepayment = useMemo(() => {
    return estimatedMonthlyPayment * form.applyPeriod;
  }, [estimatedMonthlyPayment, form.applyPeriod]);

  const formatMoney = (amount: number) => {
    if (amount >= 10000) {
      return (amount / 10000).toFixed(2) + '万';
    }
    return amount.toLocaleString() + '元';
  };

  const loadProducts = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/merchant/loan/products');
      const data = await res.json();
      const activeProducts = (data.data || []).filter((p: MerchantLoanProduct) => p.status === 'active');
      setProducts(activeProducts);
      
      const state = location.state as any;
      if (state?.productId) {
        setForm(prev => ({ ...prev, productId: state.productId }));
        const product = activeProducts.find((p: MerchantLoanProduct) => p.id === state.productId);
        if (product) {
          setSelectedProduct(product);
          setForm(prev => ({
            ...prev,
            applyAmount: Math.max(product.minAmount, Math.min(product.maxAmount, prev.applyAmount)),
            applyPeriod: Math.max(product.minPeriod, Math.min(product.maxPeriod, prev.applyPeriod))
          }));
        }
      }
    } catch (error) {
      toast.error('加载贷款产品失败');
    } finally {
      setLoading(false);
    }
  };
  const loadProductsRef = useRef(loadProducts)
  loadProductsRef.current = loadProducts

  const onProductChange = (productId: number) => {
    const product = products.find(p => p.id === productId) || null;
    setSelectedProduct(product);
    if (product) {
      setForm(prev => ({
        ...prev,
        applyAmount: Math.max(product.minAmount, Math.min(product.maxAmount, prev.applyAmount)),
        applyPeriod: Math.max(product.minPeriod, Math.min(product.maxPeriod, prev.applyPeriod))
      }));
    }
  };

  const submitForm = async () => {
    if (!form.productId) {
      toast.error('请选择贷款产品');
      return;
    }
    if (!form.annualRevenue) {
      toast.error('请输入年营业额');
      return;
    }
    if (!form.monthlyAvgRevenue) {
      toast.error('请输入月均流水');
      return;
    }

    setSubmitting(true);
    try {
      await fetch('/api/merchant/loan/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      toast.success('贷款申请提交成功');
      navigate('/merchant/finance/merchant-loan/my-loans');
    } catch (error: any) {
      toast.error(error.message || '提交失败');
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    loadProductsRef.current();
  }, []);

  return (
    <div className="loan-apply p-6">
      <div className="mb-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-4 h-4 mr-1" />
            返回
          </Button>
          <h2 className="text-xl font-semibold">申请贷款</h2>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardContent className="pt-6">
              {loading ? (
                <div className="flex justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label>选择产品</Label>
                    <select
                      value={form.productId || ''}
                      onChange={(e) => {
                        const productId = parseInt(e.target.value);
                        setForm(prev => ({ ...prev, productId }));
                        onProductChange(productId);
                      }}
                      className="w-full border rounded p-2"
                    >
                      <option value="">请选择贷款产品</option>
                      {products.map((product) => (
                        <option key={product.id} value={product.id}>
                          {product.name} - {formatMoney(product.minAmount)}-{formatMoney(product.maxAmount)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label>申请金额</Label>
                    <Input
                      type="number"
                      value={form.applyAmount}
                      onChange={(e) => setForm(prev => ({ ...prev, applyAmount: parseFloat(e.target.value) || 0 }))}
                      min={minAmount}
                      max={maxAmount}
                      step={1000}
                    />
                    <p className="text-xs text-gray-500">
                      可申请额度：{formatMoney(minAmount)} - {formatMoney(maxAmount)}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label>申请期限</Label>
                    <select
                      value={form.applyPeriod}
                      onChange={(e) => setForm(prev => ({ ...prev, applyPeriod: parseInt(e.target.value) }))}
                      className="w-full border rounded p-2"
                    >
                      {periodOptions.map((n) => (
                        <option key={n} value={n}>{n}个月</option>
                      ))}
                    </select>
                  </div>

                  <div className="border-t pt-6">
                    <h3 className="text-base font-semibold mb-4">经营信息</h3>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label>年营业额</Label>
                        <Input
                          type="number"
                          value={form.annualRevenue}
                          onChange={(e) => setForm(prev => ({ ...prev, annualRevenue: parseFloat(e.target.value) || 0 }))}
                          min={0}
                          step={10000}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>月均流水</Label>
                        <Input
                          type="number"
                          value={form.monthlyAvgRevenue}
                          onChange={(e) => setForm(prev => ({ ...prev, monthlyAvgRevenue: parseFloat(e.target.value) || 0 }))}
                          min={0}
                          step={1000}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>信用评分</Label>
                        <Input
                          type="number"
                          value={form.creditScore}
                          onChange={(e) => setForm(prev => ({ ...prev, creditScore: parseFloat(e.target.value) || 0 }))}
                          min={300}
                          max={850}
                        />
                        <p className="text-xs text-gray-500">信用评分范围：300-850，评分越高利率越低</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3 pt-4">
                    <Button variant="outline" onClick={() => navigate(-1)}>取消</Button>
                    <Button onClick={submitForm} disabled={submitting}>
                      <Check className="w-4 h-4 mr-1" />
                      提交申请
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          {selectedProduct && (
            <Card>
              <CardContent className="pt-6">
                <h3 className="text-base font-semibold mb-4">产品信息</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">产品名称</span>
                    <span className="font-medium">{selectedProduct.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">贷款额度</span>
                    <span className="font-medium">{formatMoney(selectedProduct.minAmount)} - {formatMoney(selectedProduct.maxAmount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">贷款期限</span>
                    <span className="font-medium">{selectedProduct.minPeriod} - {selectedProduct.maxPeriod} 个月</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">年化利率</span>
                    <span className="font-medium">{(selectedProduct.minInterestRate * 100).toFixed(2)}% - {(selectedProduct.maxInterestRate * 100).toFixed(2)}%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {form.applyAmount && form.applyPeriod && (
            <Card>
              <CardContent className="pt-6">
                <h3 className="text-base font-semibold mb-4">还款预估</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">贷款金额</span>
                    <span className="font-medium">{formatMoney(form.applyAmount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">贷款期限</span>
                    <span className="font-medium">{form.applyPeriod} 个月</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">预计利率</span>
                    <span className="font-medium text-red-500">{estimatedRate}%</span>
                  </div>
                  <div className="border-t pt-3 mt-3">
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-500">预计月供</span>
                      <span className="font-semibold text-lg text-primary">{formatMoney(estimatedMonthlyPayment)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">还款总额</span>
                      <span className="font-semibold text-lg text-primary">{formatMoney(estimatedTotalRepayment)}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardContent className="pt-6">
              <h3 className="text-base font-semibold mb-4">申请须知</h3>
              <ul className="space-y-2 text-sm text-gray-500">
                <li className="flex items-start gap-2">
                  <span className="text-primary">•</span>
                  请确保填写信息真实有效
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary">•</span>
                  贷款申请提交后需等待审核
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary">•</span>
                  审核通过后资金将在 1-3 个工作日内到账
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary">•</span>
                  请按时还款，逾期将产生罚息
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default MerchantLoanApply;
