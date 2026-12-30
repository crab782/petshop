import RiskListPage, { StatusBadge } from '../../components/RiskListPage'
import { getBrushOrderList, confirmBrushOrder, rejectBrushOrder } from '@/api/risk/transaction-control'

export default function BrushOrderPage() {
  return (
    <RiskListPage
      title="刷单检测"
      fetcher={getBrushOrderList}
      filters={[
        { key: 'keyword', label: '关键词', type: 'text' },
        { key: 'detectStatus', label: '检测状态', type: 'select', options: [{ label: '待确认', value: 'pending' }, { label: '已确认', value: 'confirmed' }, { label: '已忽略', value: 'ignored' }] },
        { key: 'startTime', label: '开始日期', type: 'date' },
        { key: 'endTime', label: '结束日期', type: 'date' },
      ]}
      columns={[
        { key: 'orderNo', label: '订单号' },
        { key: 'userName', label: '用户' },
        { key: 'merchantName', label: '商家' },
        { key: 'riskScore', label: '风险分', render: (r) => Number(r.riskScore ?? 0).toFixed(1) },
        { key: 'detectStatus', label: '检测状态', render: (r) => <StatusBadge value={r.detectStatus} /> },
        { key: 'createTime', label: '检测时间' },
      ]}
      detailFields={[
        { key: 'orderNo', label: '订单号' }, { key: 'userName', label: '用户' }, { key: 'merchantName', label: '商家' },
        { key: 'riskScore', label: '风险分' }, { key: 'detectStatus', label: '检测状态' }, { key: 'detectReason', label: '检测原因' },
        { key: 'handleResult', label: '处理结果' },
      ]}
      handleConfig={{
        label: '处理',
        title: '处理刷单检测',
        fields: [
          { key: 'action', label: '处理方式', type: 'select', options: [{ label: '确认刷单', value: 'confirm' }, { label: '忽略', value: 'reject' }] },
          { key: 'remark', label: '处理说明', type: 'textarea' },
        ],
        submit: (row, v) => (v.action === 'confirm' ? confirmBrushOrder(row.id) : rejectBrushOrder(row.id, v.remark)),
      }}
      exportName="刷单检测"
    />
  )
}
