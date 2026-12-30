import RiskListPage, { StatusBadge } from '../../components/RiskListPage'
import { getSecurityEventList, handleSecurityEvent, getSecurityStatistics } from '@/api/risk/security-control'

export default function PaymentSecurityPage() {
  return (
    <RiskListPage
      title="支付安全监控"
      fetcher={(params) => getSecurityEventList({ ...params, eventType: params.eventType || 'payment', category: 'payment' })}
      statFetcher={() => getSecurityStatistics()}
      statKeys={[
        { key: 'paymentEventCount', label: '支付安全事件' },
        { key: 'pendingEvents', label: '待处理' },
        { key: 'highRiskCount', label: '高风险' },
        { key: 'handledEvents', label: '已处理' },
      ]}
      filters={[
        { key: 'keyword', label: '关键词', type: 'text' },
        { key: 'eventType', label: '事件类型', type: 'select', options: [{ label: '支付异常', value: 'payment' }, { label: '盗刷风险', value: 'fraud' }] },
        { key: 'eventLevel', label: '事件等级', type: 'select', options: [{ label: '低', value: 'low' }, { label: '中', value: 'medium' }, { label: '高', value: 'high' }] },
        { key: 'handleStatus', label: '处理状态', type: 'select', options: [{ label: '待处理', value: 'pending' }, { label: '已处理', value: 'handled' }] },
      ]}
      columns={[
        { key: 'eventNo', label: '事件编号' },
        { key: 'eventType', label: '事件类型' },
        { key: 'username', label: '用户' },
        { key: 'amount', label: '金额', render: (r) => `¥${Number(r.amount ?? 0).toFixed(2)}` },
        { key: 'eventLevel', label: '等级', render: (r) => <StatusBadge value={r.eventLevel} /> },
        { key: 'handleStatus', label: '状态', render: (r) => <StatusBadge value={r.handleStatus} /> },
        { key: 'createTime', label: '发生时间' },
      ]}
      detailFields={[
        { key: 'eventNo', label: '事件编号' }, { key: 'eventType', label: '事件类型' }, { key: 'username', label: '用户' },
        { key: 'amount', label: '金额' }, { key: 'eventLevel', label: '等级' }, { key: 'description', label: '描述' },
        { key: 'handleStatus', label: '状态' }, { key: 'handleResult', label: '处理结果' }, { key: 'createTime', label: '发生时间' },
      ]}
      handleConfig={{
        label: '处理',
        title: '处理支付安全事件',
        fields: [
          { key: 'handleType', label: '处理方式', type: 'select', options: [{ label: '标记处理', value: 'handle' }, { label: '冻结交易', value: 'freeze' }, { label: '忽略', value: 'ignore' }] },
          { key: 'handleRemark', label: '处理说明', type: 'textarea' },
        ],
        submit: (row, v) => handleSecurityEvent(row.id, v),
      }}
      exportName="支付安全监控"
    />
  )
}
