package com.petshop.service.pms.impl;

import com.petshop.service.pms.PmsServiceAuditService;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.pms.ServiceAuditRequest;
import com.petshop.entity.pms.PmsServiceAudit;
import org.springframework.data.domain.Pageable;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class PmsServiceAuditServiceImpl implements PmsServiceAuditService {

    @Override
    public Page<PmsServiceAudit> listAuditRecords(Integer merchantId, String status, String auditType, Pageable pageable) {
        return null;
    }

    @Override
    public PmsServiceAudit getById(Integer id) {
        return null;
    }

    @Override
    public PmsServiceAudit create(ServiceAuditRequest request, Integer merchantId) {
        return null;
    }

    @Override
    public void audit(Integer id, String status, String reason, Integer auditorId) {
        // TODO
    }

    @Override
    public long countPendingAudits(Integer merchantId) {
        return 0L;
    }

    @Override
    public void batchAudit(List<Integer> ids, String status, String reason, Integer auditorId) {
        // TODO
    }

}