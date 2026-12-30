import RiskListPage, { StatusBadge } from '../../components/RiskListPage'
import { getMaliciousOrderList, confirmMaliciousOrder, rejectMaliciousOrder } from '@/api/risk/transaction-control'

export default function MaliciousOrderPage() {
  return (
    <RiskListPage
      title="恶意下单识别"
      fetcher={getMaliciousOrderList}
      filters={[
        { key: 'keyword', label: '关键词', type: 'text' },
        { key: 'maliciousType', label: '恶意类型', type: 'select', options: [{ label: '批量下单', value: 'batch_order' }, { label: '恶意退货', value: 'malicious_return' }, { label: '其他', value: 'other' }] },
        { key: 'handleStatus', label: '处理状态', type: 'select', options: [{ label: '待处理', value: 'pending' }, { label: '已处理', value: 'handled' }] },
      ]}
      columns={[
        { key: 'orderNo', label: '订单号' },
        { key: 'userName', label: '用户' },
        { key: 'merchantName', label: '商家' },
        { key: 'maliciousType', label: '恶意类型' },
        { key: 'riskLevel', label: '风险等级', render: (r) => <StatusBadge value={r.riskLevel} /> },
        { key: 'handleStatus', label: '处理状态', render: (r) => <StatusBadge value={r.handleStatus} /> },
        { key: 'createTime', label: '下单时间' },
      ]}
      detailFields={[
        { key: 'orderNo', label: '订单号' }, { key: 'userName', label: '用户' }, { key: 'merchantName', label: '商家' },
        { key: 'maliciousType', label: '恶意类型' }, { key: 'riskLevel', label: '风险等级' }, { key: 'description', label: '识别说明' },
        { key: 'handleStatus', label: '处理状态' }, { key: 'handleResult', label: '处理结果' },
      ]}
      handleConfig={{
        label: '处理',
        title: '处理恶意订单',
        fields: [
          { key: 'action', label: '处理方式', type: 'select', options: [{ label: '确认恶意', value: 'confirm' }, { label: '忽略', value: 'reject' }] },
          { key: 'remark', label: '处理说明', type: 'textarea' },
        ],
        submit: (row, v) => (v.action === 'confirm' ? confirmMaliciousOrder(row.id, { result: v.remark, remark: v.remark }) : rejectMaliciousOrder(row.id, v.remark)),
      }}
      exportName="恶意下单识别"
    />
  )
}
