package com.petshop.service.impl;

import com.petshop.service.impl.QualificationAuditServiceImpl;


import com.petshop.dto.QualificationAuditDTO;
import com.petshop.dto.QualificationAuditRequest;
import com.petshop.service.QualificationAuditService;


import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class QualificationAuditServiceImpl implements QualificationAuditService {

    @Override
    public List<QualificationAuditDTO> getAllAudits() {
        return List.of();
    }

    @Override
    public QualificationAuditDTO getAuditById(Integer id) {
        return null;
    }

    @Override
    public QualificationAuditDTO createAudit(QualificationAuditRequest request) {
        return null;
    }

    @Override
    public QualificationAuditDTO updateAudit(Integer id, QualificationAuditRequest request) {
        return null;
    }

    @Override
    public void deleteAudit(Integer id) {
        // TODO: implement
    }

    @Override
    public List<QualificationAuditDTO> getAuditsByMerchantId(Integer merchantId) {
        return List.of();
    }

    @Override
    public List<QualificationAuditDTO> getPendingAudits() {
        return List.of();
    }

    @Override
    public QualificationAuditDTO auditQualification(Integer id, String status, String opinion, Integer auditorId) {
        return null;
    }

    @Override
    public List<QualificationAuditDTO> getExpiringAudits(Integer days) {
        return List.of();
    }

    @Override
    public void sendExpirationReminder(Integer auditId) {
        // TODO: implement
    }

    @Override
    public void batchDeleteAudits(List<Integer> ids) {
        // TODO: implement
    }
}
