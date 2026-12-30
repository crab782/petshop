import RiskListPage, { StatusBadge } from '../../components/RiskListPage'
import {
  getSecurityEventList,
  getAbnormalLoginRecords,
  handleSecurityEvent,
  getSecurityStatistics,
} from '@/api/risk/security-control'

export default function AccountSecurityPage() {
  return (
    <div className="space-y-6">
      <RiskListPage
        title="账号安全事件"
        fetcher={(params) => getSecurityEventList({ ...params, eventType: params.eventType || 'account' })}
        statFetcher={() => getSecurityStatistics()}
        statKeys={[
          { key: 'totalEvents', label: '安全事件总数' },
          { key: 'pendingEvents', label: '待处理' },
          { key: 'handledEvents', label: '已处理' },
          { key: 'abnormalLoginCount', label: '异常登录' },
        ]}
        filters={[
          { key: 'keyword', label: '关键词', type: 'text' },
          { key: 'eventType', label: '事件类型', type: 'select', options: [{ label: '账号安全', value: 'account' }, { label: '异常登录', value: 'login' }] },
          { key: 'eventLevel', label: '事件等级', type: 'select', options: [{ label: '低', value: 'low' }, { label: '中', value: 'medium' }, { label: '高', value: 'high' }] },
          { key: 'handleStatus', label: '处理状态', type: 'select', options: [{ label: '待处理', value: 'pending' }, { label: '已处理', value: 'handled' }] },
          { key: 'startTime', label: '开始日期', type: 'date' },
          { key: 'endTime', label: '结束日期', type: 'date' },
        ]}
        columns={[
          { key: 'eventNo', label: '事件编号' },
          { key: 'eventType', label: '事件类型' },
          { key: 'username', label: '用户名' },
          { key: 'eventLevel', label: '等级', render: (r) => <StatusBadge value={r.eventLevel} /> },
          { key: 'ipAddress', label: 'IP' },
          { key: 'description', label: '描述' },
          { key: 'handleStatus', label: '状态', render: (r) => <StatusBadge value={r.handleStatus} /> },
          { key: 'createTime', label: '发生时间' },
        ]}
        detailFields={[
          { key: 'eventNo', label: '事件编号' }, { key: 'eventType', label: '事件类型' }, { key: 'username', label: '用户名' },
          { key: 'eventLevel', label: '等级' }, { key: 'ipAddress', label: 'IP' }, { key: 'location', label: '位置' },
          { key: 'device', label: '设备' }, { key: 'description', label: '描述' }, { key: 'handleStatus', label: '状态' },
          { key: 'handleResult', label: '处理结果' }, { key: 'createTime', label: '发生时间' },
        ]}
        handleConfig={{
          label: '处理',
          title: '处理账号安全事件',
          fields: [
            { key: 'handleType', label: '处理方式', type: 'select', options: [{ label: '标记处理', value: 'handle' }, { label: '冻结账号', value: 'freeze' }, { label: '忽略', value: 'ignore' }] },
            { key: 'handleRemark', label: '处理说明', type: 'textarea' },
          ],
          submit: (row, v) => handleSecurityEvent(row.id, v),
        }}
        batchHandle={{
          label: '处理',
          fields: [{ key: 'handleType', label: '处理方式', type: 'select', options: [{ label: '标记处理', value: 'handle' }, { label: '忽略', value: 'ignore' }] }],
          submit: (ids, v) => batchHandleSecurityEventsWrapper(ids, v),
        }}
        exportName="账号安全事件"
      />
      <RiskListPage
        title="异常登录记录"
        fetcher={getAbnormalLoginRecords}
        filters={[
          { key: 'keyword', label: '用户名/IP', type: 'text' },
          { key: 'abnormalType', label: '异常类型', type: 'text' },
          { key: 'startTime', label: '开始日期', type: 'date' },
          { key: 'endTime', label: '结束日期', type: 'date' },
        ]}
        columns={[
          { key: 'username', label: '用户名' },
          { key: 'loginTime', label: '登录时间' },
          { key: 'ipAddress', label: 'IP' },
          { key: 'location', label: '位置' },
          { key: 'abnormalType', label: '异常类型', render: (r) => <StatusBadge value={r.abnormalType} /> },
          { key: 'loginStatus', label: '登录状态' },
        ]}
        detailFields={[
          { key: 'username', label: '用户名' }, { key: 'loginTime', label: '登录时间' }, { key: 'ipAddress', label: 'IP' },
          { key: 'location', label: '位置' }, { key: 'device', label: '设备' }, { key: 'abnormalType', label: '异常类型' },
        ]}
        exportName="异常登录记录"
      />
    </div>
  )
}

import { batchHandleSecurityEvents } from '@/api/risk/security-control'
function batchHandleSecurityEventsWrapper(ids: number[], v: Record<string, string>) {
  return batchHandleSecurityEvents(ids, v)
}
