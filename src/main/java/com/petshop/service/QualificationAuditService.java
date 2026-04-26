package com.petshop.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.QualificationAuditDTO;
import com.petshop.dto.QualificationAuditRequest;
import com.petshop.entity.QualificationAudit;

import java.util.List;

public interface QualificationAuditService extends IService<QualificationAudit> {

    List<QualificationAuditDTO> getAllAudits();

    QualificationAuditDTO getAuditById(Integer id);

    QualificationAuditDTO createAudit(QualificationAuditRequest request);

    QualificationAuditDTO updateAudit(Integer id, QualificationAuditRequest request);

    void deleteAudit(Integer id);

    List<QualificationAuditDTO> getAuditsByMerchantId(Integer merchantId);

    List<QualificationAuditDTO> getPendingAudits();

    QualificationAuditDTO auditQualification(Integer id, String status, String opinion, Integer auditorId);

    List<QualificationAuditDTO> getExpiringAudits(Integer days);

    void sendExpirationReminder(Integer auditId);

    void batchDeleteAudits(List<Integer> ids);
}
