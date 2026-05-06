package com.petshop.service.impl.pms;

import com.petshop.entity.pms.PmsServiceAudit;
import com.petshop.service.impl.pms.PmsServiceAuditServiceImpl;


import com.petshop.dto.pms.ServiceAuditRequest;
import com.petshop.service.pms.PmsServiceAuditService;


import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import java.util.List;
import org.springframework.data.domain.Pageable;

@Service
public class PmsServiceAuditServiceImpl implements PmsServiceAuditService {

    @Override
    public Page<PmsServiceAudit> listAuditRecords(Integer merchantId, String status, String auditType, Pageable pageable) {
        return new Page<>();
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
        // TODO: implement
    }

    @Override
    public long countPendingAudits(Integer merchantId) {
        return 0;
    }

    @Override
    public void batchAudit(List<Integer> ids, String status, String reason, Integer auditorId) {
        // TODO: implement
    }
}
