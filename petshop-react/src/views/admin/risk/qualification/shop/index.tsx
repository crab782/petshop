import RiskListPage, { StatusBadge } from '../../components/RiskListPage'
import { getQualificationAuditList, auditQualification, batchAuditQualifications, getQualificationStatistics } from '@/api/risk/qualification-control'

export default function QualificationShopPage() {
  return (
    <RiskListPage
      title="店铺资质审核"
      fetcher={getQualificationAuditList}
      statFetcher={() => getQualificationStatistics()}
      statKeys={[
        { key: 'totalCount', label: '资质总数' },
        { key: 'pendingCount', label: '待审核' },
        { key: 'approvedCount', label: '已通过' },
        { key: 'rejectedCount', label: '已驳回' },
      ]}
      filters={[
        { key: 'keyword', label: '商家/资质名称', type: 'text' },
        { key: 'auditStatus', label: '审核状态', type: 'select', options: [{ label: '待审核', value: 'pending' }, { label: '已通过', value: 'approved' }, { label: '已驳回', value: 'rejected' }] },
        { key: 'qualificationType', label: '资质类型', type: 'text' },
      ]}
      columns={[
        { key: 'merchantName', label: '商家' },
        { key: 'qualificationType', label: '资质类型' },
        { key: 'qualificationNo', label: '资质编号' },
        { key: 'expiryDate', label: '到期日期' },
        { key: 'auditStatus', label: '审核状态', render: (r) => <StatusBadge value={r.auditStatus} /> },
        { key: 'createTime', label: '提交时间' },
      ]}
      detailFields={[
        { key: 'merchantName', label: '商家' }, { key: 'qualificationType', label: '资质类型' }, { key: 'qualificationNo', label: '资质编号' },
        { key: 'qualificationName', label: '资质名称' }, { key: 'expiryDate', label: '到期日期' }, { key: 'auditStatus', label: '审核状态' },
        { key: 'auditRemark', label: '审核说明' }, { key: 'createTime', label: '提交时间' },
      ]}
      handleConfig={{
        label: '审核',
        title: '审核店铺资质',
        fields: [
          { key: 'auditStatus', label: '审核结果', type: 'select', options: [{ label: '通过', value: 'approved' }, { label: '驳回', value: 'rejected' }] },
          { key: 'auditRemark', label: '审核说明', type: 'textarea', required: false },
        ],
        submit: (row, v) => auditQualification(row.id, v),
      }}
      batchHandle={{
        label: '审核',
        fields: [{ key: 'auditStatus', label: '审核结果', type: 'select', options: [{ label: '通过', value: 'approved' }, { label: '驳回', value: 'rejected' }] }],
        submit: (ids, v) => batchAuditQualifications(ids, v),
      }}
      exportName="店铺资质审核"
    />
  )
}
