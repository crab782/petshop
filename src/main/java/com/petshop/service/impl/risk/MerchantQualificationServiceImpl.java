package com.petshop.service.impl.risk;

import com.petshop.entity.MerchantQualification;
import com.petshop.service.impl.risk.MerchantQualificationServiceImpl;


import com.petshop.dto.QualificationAuditDTO;
import com.petshop.dto.QualificationAuditRequest;
import com.petshop.dto.risk.QualificationStatisticsDTO;
import com.petshop.service.risk.MerchantQualificationService;


import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Service
public class MerchantQualificationServiceImpl implements MerchantQualificationService {

    @Override
    public void createQualification(MerchantQualification qualification) {
        // TODO: implement
    }

    @Override
    public void updateQualification(MerchantQualification qualification) {
        // TODO: implement
    }

    @Override
    public void deleteQualification(Long id) {
        // TODO: implement
    }

    @Override
    public PageResult<MerchantQualification> getPage(QualificationAuditDTO request) {
        return null;
    }

    @Override
    public MerchantQualification getById(Long id) {
        return null;
    }

    @Override
    public void auditQualification(QualificationAuditRequest request) {
        // TODO: implement
    }

    @Override
    public void auditQualification(Long id, String auditResult, String auditOpinion, Long auditorId) {
        // TODO: implement
    }

    @Override
    public List<MerchantQualification> getPendingQualifications(Integer limit) {
        return List.of();
    }

    @Override
    public List<MerchantQualification> getExpiringQualifications(LocalDate startDate, LocalDate endDate) {
        return List.of();
    }

    @Override
    public QualificationStatisticsDTO getStatistics() {
        return null;
    }

    @Override
    public PageResult<MerchantQualification> getAuditList(Integer page, Integer size, String qualificationType, String auditStatus, Long merchantId, String startTime, String endTime) {
        return null;
    }

    @Override
    public MerchantQualification getDetail(Long id) {
        return null;
    }

    @Override
    public PageResult<MerchantQualification> getExpiringList(Integer page, Integer size, Integer days) {
        return null;
    }

    @Override
    public PageResult<MerchantQualification> getExpiredList(Integer page, Integer size, Long merchantId) {
        return null;
    }

    @Override
    public PageResult<MerchantQualification> getFakeList(Integer page, Integer size, Long merchantId, String startTime, String endTime) {
        return null;
    }

    @Override
    public void markFakeQualification(Long id, String reason, String remark) {
        // TODO: implement
    }

    @Override
    public void cancelFakeQualification(Long id, String reason) {
        // TODO: implement
    }

    @Override
    public Map<String, Object> getStatistics(String startTime, String endTime) {
        return Map.of();
    }

    @Override
    public void batchAuditQualification(List<Long> ids, String auditResult, String auditRemark) {
        // TODO: implement
    }

    @Override
    public void sendExpireNotice(Long id) {
        // TODO: implement
    }
}
