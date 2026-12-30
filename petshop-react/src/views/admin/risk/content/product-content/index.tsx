import RiskListPage, { StatusBadge } from '../../components/RiskListPage'
import { contentControlApi } from '@/api/risk/content-control'

const auditFields = [
  { key: 'auditStatus', label: '审核结果', type: 'select' as const, options: [{ label: '通过', value: 'approved' }, { label: '驳回', value: 'rejected' }] },
  { key: 'auditRemark', label: '审核说明', type: 'textarea' as const, required: false },
]

export default function ProductContentPage() {
  return (
    <RiskListPage
      title="商品描述审核"
      fetcher={contentControlApi.getProductContentList}
      statFetcher={contentControlApi.getProductContentStatistics}
      statKeys={[
        { key: 'totalCount', label: '商品描述总数' },
        { key: 'pendingCount', label: '待审核' },
        { key: 'approvedCount', label: '已通过' },
        { key: 'rejectedCount', label: '已驳回' },
      ]}
      filters={[
        { key: 'keyword', label: '关键词', type: 'text' },
        { key: 'auditStatus', label: '审核状态', type: 'select', options: [{ label: '待审核', value: 'pending' }, { label: '已通过', value: 'approved' }, { label: '已驳回', value: 'rejected' }] },
        { key: 'productName', label: '商品名称', type: 'text' },
      ]}
      columns={[
        { key: 'contentId', label: '内容 ID' },
        { key: 'productName', label: '商品' },
        { key: 'shopName', label: '店铺' },
        { key: 'content', label: '商品描述' },
        { key: 'riskLevel', label: '风险等级', render: (r) => <StatusBadge value={r.riskLevel} /> },
        { key: 'auditStatus', label: '审核状态', render: (r) => <StatusBadge value={r.auditStatus} /> },
        { key: 'createTime', label: '提交时间' },
      ]}
      detailFields={[
        { key: 'contentId', label: '内容 ID' }, { key: 'productName', label: '商品' }, { key: 'shopName', label: '店铺' },
        { key: 'content', label: '商品描述' }, { key: 'riskLevel', label: '风险等级' }, { key: 'auditStatus', label: '审核状态' },
        { key: 'auditRemark', label: '审核说明' }, { key: 'createTime', label: '提交时间' },
      ]}
      handleConfig={{
        label: '审核',
        title: '审核商品描述',
        fields: auditFields,
        submit: (row, v) => contentControlApi.auditProductContent(row.id, v),
      }}
      exportName="商品描述审核"
      emptyHint="商品描述审核后端接口暂未实现，当前仅展示空数据"
    />
  )
}
