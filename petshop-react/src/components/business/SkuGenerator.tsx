import { useRef } from 'react'
import React, { useState, useEffect } from 'react';
import { Table, Input, Button, message, Modal, Space, Badge, Checkbox } from 'antd';
import { PlusOutlined, DeleteOutlined, ReloadOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';

export interface ProductSpec {
  id: number;
  code: string;
  name: string;
  values?: ProductSpecValue[];
  selectedValues?: ProductSpecValue[];
}

export interface ProductSpecValue {
  id: number;
  specId: number;
  code: string;
  value: string;
  image?: string;
  sortOrder?: number;
}

export interface SkuSpecValue {
  code: string;
  value: string;
  image?: string;
}

export interface ProductSku {
  id: number;
  productId: number;
  merchantId: number;
  specs: Record<string, SkuSpecValue>;
  specText: string;
  price: number;
  stock: number;
  status: 'enabled' | 'disabled';
  sortOrder: number;
  skuCode?: string;
}

export interface SkuGeneratorProps {
  productId: number;
  merchantId: number;
  onSkusSaved?: (skus: ProductSku[]) => void;
}

const SkuGenerator: React.FC<SkuGeneratorProps> = ({
  productId,
  merchantId,
  onSkusSaved,
}) => {
  const [specs, setSpecs] = useState<ProductSpec[]>([]);
  const [selectedSpecIds, setSelectedSpecIds] = useState<number[]>([]);
  const [generatedSkus, setGeneratedSkus] = useState<ProductSku[]>([]);
  const [skuDialogVisible, setSkuDialogVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [batchPrice, setBatchPrice] = useState<number>(0);
  const [batchStock, setBatchStock] = useState<number>(0);

  const loadSpecs = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/product/specs');
      if (response.ok) {
        const data = await response.json();
        setSpecs(data.map((spec: ProductSpec) => ({
          ...spec,
          selectedValues: [],
        })));
      }
    } catch (error) {
      console.error('加载规格失败:', error);
      message.error('加载规格失败');
    } finally {
      setLoading(false);
    }
  };

  const loadSpecValues = async (specId: number) => {
    try {
      const response = await fetch(`/api/product/specs/${specId}/values`);
      if (response.ok) {
        const values = await response.json();
        setSpecs((prev) =>
          prev.map((spec) =>
            spec.id === specId ? { ...spec, values } : spec
          )
        );
      }
    } catch (error) {
      console.error('加载规格值失败:', error);
      message.error('加载规格值失败');
    }
  };

  const loadExistingSkus = async () => {
    try {
      const response = await fetch(`/api/products/${productId}/skus`);
      if (response.ok) {
        const skus = await response.json();
        setGeneratedSkus(skus);
      }
    } catch (error) {
      console.error('加载现有 SKU 失败:', error);
    }
  };
  const loadExistingSkusRef = useRef(loadExistingSkus)
  loadExistingSkusRef.current = loadExistingSkus

  useEffect(() => {
    loadSpecs();
    loadExistingSkusRef.current();
  }, [productId, loadExistingSkusRef]);

  const handleGenerateSkus = async () => {
    if (selectedSpecIds.length === 0) {
      message.warning('请至少选择一个规格');
      return;
    }

    const selectedSpecsWithValues = specs
      .filter(
        (spec) =>
          selectedSpecIds.includes(spec.id) &&
          spec.selectedValues &&
          spec.selectedValues.length > 0
      )
      .map((spec) => ({
        code: spec.code,
        name: spec.name,
        values: spec.selectedValues?.map((v) => ({
          code: v.code,
          value: v.value,
          image: v.image,
        })),
      }));

    if (selectedSpecsWithValues.length === 0) {
      message.warning('请为每个选择的规格指定至少一个规格值');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/product/skus/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          specs: selectedSpecsWithValues,
        }),
      });

      if (response.ok) {
        const combinations = await response.json();

        const newSkus: ProductSku[] = combinations.map((combo: any, index: number) => {
          const specText = Object.values(combo)
            .map((v: any) => v.value)
            .join(' ');

          return {
            id: 0,
            productId,
            merchantId,
            specs: combo,
            specText,
            price: 0,
            stock: 0,
            status: 'enabled',
            sortOrder: index,
          };
        });

        setGeneratedSkus(newSkus);
        setSkuDialogVisible(true);
      } else {
        message.error('生成 SKU 组合失败');
      }
    } catch (error) {
      console.error('生成 SKU 组合失败:', error);
      message.error('生成 SKU 组合失败');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSkus = async () => {
    if (generatedSkus.length === 0) {
      message.warning('没有可保存的 SKU');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`/api/products/${productId}/skus`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ skus: generatedSkus }),
      });

      if (response.ok) {
        message.success('保存成功');
        onSkusSaved?.(generatedSkus);
        setSkuDialogVisible(false);
      } else {
        message.error('保存失败');
      }
    } catch (error) {
      console.error('保存失败:', error);
      message.error('保存失败');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSku = (index: number) => {
    setGeneratedSkus((prev) => prev.filter((_, i) => i !== index));
  };

  const handleBatchSetPrice = () => {
    setGeneratedSkus((prev) =>
      prev.map((sku) => ({
        ...sku,
        price: batchPrice,
      }))
    );
    message.success('批量设置价格成功');
  };

  const handleBatchSetStock = () => {
    setGeneratedSkus((prev) =>
      prev.map((sku) => ({
        ...sku,
        stock: batchStock,
      }))
    );
    message.success('批量设置库存成功');
  };

  const handleSpecChange = (checkedValues: number[]) => {
    setSelectedSpecIds(checkedValues);
  };

  const handleSpecValueChange = (specId: number, value: ProductSpecValue, checked: boolean) => {
    setSpecs((prev) =>
      prev.map((spec) => {
        if (spec.id === specId) {
          const selectedValues = spec.selectedValues || [];
          if (checked) {
            return { ...spec, selectedValues: [...selectedValues, value] };
          } else {
            return {
              ...spec,
              selectedValues: selectedValues.filter((v) => v.id !== value.id),
            };
          }
        }
        return spec;
      })
    );
  };

  const handleSkuPriceChange = (index: number, price: number) => {
    setGeneratedSkus((prev) =>
      prev.map((sku, i) => (i === index ? { ...sku, price } : sku))
    );
  };

  const handleSkuStockChange = (index: number, stock: number) => {
    setGeneratedSkus((prev) =>
      prev.map((sku, i) => (i === index ? { ...sku, stock } : sku))
    );
  };

  const handleSkuCodeChange = (index: number, skuCode: string) => {
    setGeneratedSkus((prev) =>
      prev.map((sku, i) => (i === index ? { ...sku, skuCode } : sku))
    );
  };

  const columns: ColumnsType<ProductSku> = [
    {
      title: '规格',
      dataIndex: 'specs',
      key: 'specs',
      render: (specs: Record<string, SkuSpecValue>) => (
        <div className="flex flex-wrap gap-1">
          {Object.values(specs).map((value, idx) => (
            <Badge key={idx} color="default" text={value.value} className="text-xs" />
          ))}
        </div>
      ),
    },
    {
      title: '价格',
      dataIndex: 'price',
      key: 'price',
      render: (_, record, index) => (
        <Input
          type="number"
          value={record.price}
          onChange={(e) => handleSkuPriceChange(index, parseFloat(e.target.value) || 0)}
          min={0}
          step={0.01}
          className="w-full"
          style={{ width: 100 }}
        />
      ),
    },
    {
      title: '库存',
      dataIndex: 'stock',
      key: 'stock',
      render: (_, record, index) => (
        <Input
          type="number"
          value={record.stock}
          onChange={(e) => handleSkuStockChange(index, parseInt(e.target.value) || 0)}
          min={0}
          step={1}
          className="w-full"
          style={{ width: 100 }}
        />
      ),
    },
    {
      title: 'SKU 编码',
      dataIndex: 'skuCode',
      key: 'skuCode',
      render: (_, record, index) => (
        <Input
          value={record.skuCode}
          onChange={(e) => handleSkuCodeChange(index, e.target.value)}
          placeholder="可选"
          className="w-full"
          style={{ width: 150 }}
        />
      ),
    },
    {
      title: '操作',
      key: 'action',
      render: (_, __, index) => (
        <Button
          type="text"
          danger
          icon={<DeleteOutlined />}
          onClick={() => handleDeleteSku(index)}
        />
      ),
    },
  ];

  return (
    <div className="p-5 bg-gray-50 rounded-lg mt-5">
      <div className="mb-5">
        <h4 className="mb-3 font-medium">选择规格</h4>
        <Checkbox.Group
          value={selectedSpecIds}
          onChange={handleSpecChange}
          className="flex flex-col gap-2 w-full"
        >
          {specs.map((spec) => (
            <Checkbox
              key={spec.id}
              value={spec.id}
              onClick={() => loadSpecValues(spec.id)}
              className="p-2 border rounded hover:bg-gray-50"
            >
              {spec.name}
            </Checkbox>
          ))}
        </Checkbox.Group>
      </div>

      {selectedSpecIds.length > 0 && (
        <div className="mb-5">
          <h4 className="mb-3 font-medium">选择规格值</h4>
          {selectedSpecIds.map((specId) => {
            const spec = specs.find((s) => s.id === specId);
            if (!spec) return null;

            return (
              <div key={specId} className="mb-4">
                <label className="inline-block w-[100px] font-medium">
                  {spec.name}：
                </label>
                <div className="flex flex-wrap gap-2">
                  {spec.values?.map((value) => (
                    <Checkbox
                      key={value.id}
                      checked={spec.selectedValues?.some((v) => v.id === value.id)}
                      onChange={(e) =>
                        handleSpecValueChange(specId, value, e.target.checked)
                      }
                    >
                      {value.value}
                    </Checkbox>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-5">
        <Button
          type="primary"
          icon={<ReloadOutlined />}
          loading={loading}
          onClick={handleGenerateSkus}
        >
          生成 SKU 组合
        </Button>
      </div>

      <Modal
        title="SKU 列表"
        open={skuDialogVisible}
        width="90%"
        footer={[
          <Button key="cancel" onClick={() => setSkuDialogVisible(false)}>
            取消
          </Button>,
          <Button key="save" type="primary" loading={loading} onClick={handleSaveSkus}>
            保存
          </Button>,
        ]}
      >
        <div className="mb-4 flex flex-wrap gap-4">
          <Space>
            <Input
              type="number"
              value={batchPrice}
              onChange={(e) => setBatchPrice(parseFloat(e.target.value) || 0)}
              min={0}
              step={0.01}
              placeholder="批量价格"
              style={{ width: 150 }}
            />
            <Button onClick={handleBatchSetPrice}>批量设置价格</Button>
          </Space>
          <Space>
            <Input
              type="number"
              value={batchStock}
              onChange={(e) => setBatchStock(parseInt(e.target.value) || 0)}
              min={0}
              step={1}
              placeholder="批量库存"
              style={{ width: 150 }}
            />
            <Button onClick={handleBatchSetStock}>批量设置库存</Button>
          </Space>
        </div>

        <div className="max-h-[60vh] overflow-y-auto">
          <Table
            columns={columns}
            dataSource={generatedSkus}
            rowKey={(record, index) => index.toString()}
            pagination={false}
            scroll={{ y: 400 }}
            locale={{ emptyText: '暂无 SKU 数据' }}
            size="small"
          />
        </div>
      </Modal>
    </div>
  );
};

export default SkuGenerator;
