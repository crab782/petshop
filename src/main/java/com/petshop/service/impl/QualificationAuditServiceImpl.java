package com.petshop.service.impl;

import com.petshop.service.QualificationAuditService;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.QualificationAuditDTO;
import com.petshop.dto.QualificationAuditRequest;
import com.petshop.entity.QualificationAudit;
import java.util.List;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;

@Service
public class QualificationAuditServiceImpl extends ServiceImpl<BaseMapper<QualificationAudit>, QualificationAudit> implements QualificationAuditService {

    public QualificationAuditServiceImpl() { super(); }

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
        // TODO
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
        // TODO
    }

    @Override
    public void batchDeleteAudits(List<Integer> ids) {
        // TODO
    }

}