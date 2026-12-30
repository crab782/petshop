import RiskListPage, { StatusBadge } from '../../components/RiskListPage'
import { getFakeQualificationList, confirmFakeQualification, rejectFakeQualification, getQualificationStatistics } from '@/api/risk/qualification-control'

export default function FakeDetectionPage() {
  return (
    <RiskListPage
      title="虚假资质检测"
      fetcher={getFakeQualificationList}
      statFetcher={() => getQualificationStatistics()}
      statKeys={[
        { key: 'totalCount', label: '检测总数' },
        { key: 'suspectedCount', label: '疑似虚假' },
        { key: 'confirmedCount', label: '已确认' },
        { key: 'excludedCount', label: '已排除' },
      ]}
      filters={[
        { key: 'keyword', label: '商家/资质', type: 'text' },
        { key: 'status', label: '状态', type: 'select', options: [{ label: '待处理', value: 'pending' }, { label: '已确认', value: 'confirmed' }, { label: '已排除', value: 'excluded' }] },
      ]}
      columns={[
        { key: 'merchantName', label: '商家' },
        { key: 'qualificationName', label: '资质名称' },
        { key: 'riskScore', label: '风险分', render: (r) => Number(r.riskScore ?? 0).toFixed(1) },
        { key: 'reason', label: '疑似原因' },
        { key: 'status', label: '状态', render: (r) => <StatusBadge value={r.status} /> },
        { key: 'createTime', label: '检测时间' },
      ]}
      detailFields={[
        { key: 'merchantName', label: '商家' }, { key: 'qualificationName', label: '资质名称' }, { key: 'qualificationNo', label: '资质编号' },
        { key: 'riskScore', label: '风险分' }, { key: 'reason', label: '疑似原因' }, { key: 'status', label: '状态' }, { key: 'createTime', label: '检测时间' },
      ]}
      handleConfig={{
        label: '处理',
        title: '处理虚假资质',
        fields: [
          { key: 'action', label: '处理方式', type: 'select', options: [{ label: '确认虚假', value: 'confirm' }, { label: '排除嫌疑', value: 'reject' }] },
          { key: 'remark', label: '处理说明', type: 'textarea' },
        ],
        submit: (row, v) => (v.action === 'confirm' ? confirmFakeQualification(row.id, { remark: v.remark }) : rejectFakeQualification(row.id, v.remark)),
      }}
      exportName="虚假资质检测"
    />
  )
}
