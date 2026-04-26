package com.petshop.service.impl.pms;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.pms.PmsServiceAudit;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.pms.PmsServiceAuditMapper;
import com.petshop.service.pms.PmsServiceAuditService;
import com.petshop.dto.pms.ServiceAuditRequest;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.time.LocalDateTime;
import java.util.List;

/**
 * 服务审核服务实现类
 */
@Slf4j
@Service
public class PmsServiceAuditServiceImpl implements PmsServiceAuditService {

    @Resource
    private PmsServiceAuditMapper serviceAuditMapper;

    @Override
    public Page<PmsServiceAudit> listAuditRecords(Integer merchantId, String status, String auditType, Pageable pageable) {
        Page<PmsServiceAudit> page = new Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        
        LambdaQueryWrapper<PmsServiceAudit> wrapper = new LambdaQueryWrapper<>();
        if (merchantId != null) {
            wrapper.eq(PmsServiceAudit::getMerchantId, merchantId);
        }
        if (status != null && !status.isEmpty()) {
            wrapper.eq(PmsServiceAudit::getStatus, status);
        }
        if (auditType != null && !auditType.isEmpty()) {
            wrapper.eq(PmsServiceAudit::getAuditType, auditType);
        }
        wrapper.orderByDesc(PmsServiceAudit::getCreatedAt);
        
        return serviceAuditMapper.selectPage(page, wrapper);
    }

    @Override
    public PmsServiceAudit getById(Integer id) {
        PmsServiceAudit audit = serviceAuditMapper.selectById(id);
        if (audit == null) {
            throw new ResourceNotFoundException("审核记录不存在");
        }
        return audit;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PmsServiceAudit create(ServiceAuditRequest request, Integer merchantId) {
        PmsServiceAudit audit = new PmsServiceAudit();
        audit.setServiceId(request.getServiceId());
        audit.setMerchantId(merchantId);
        audit.setAuditType(request.getAuditType());
        audit.setStatus("pending");
        audit.setCreatedAt(LocalDateTime.now());
        
        serviceAuditMapper.insert(audit);
        log.info("创建服务审核记录，serviceId: {}, auditType: {}", request.getServiceId(), request.getAuditType());
        return audit;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void audit(Integer id, String status, String reason, Integer auditorId) {
        PmsServiceAudit audit = getById(id);
        
        if (!"pending".equals(audit.getStatus())) {
            throw new BadRequestException("该审核记录已处理");
        }
        
        audit.setStatus(status);
        audit.setReason(reason);
        audit.setAuditorId(auditorId);
        audit.setAuditTime(LocalDateTime.now());
        audit.setUpdatedAt(LocalDateTime.now());
        
        serviceAuditMapper.updateById(audit);
        log.info("审核服务，auditId: {}, status: {}, auditorId: {}", id, status, auditorId);
    }

    @Override
    public long countPendingAudits(Integer merchantId) {
        LambdaQueryWrapper<PmsServiceAudit> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsServiceAudit::getMerchantId, merchantId)
               .eq(PmsServiceAudit::getStatus, "pending");
        return serviceAuditMapper.selectCount(wrapper);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void batchAudit(List<Integer> ids, String status, String reason, Integer auditorId) {
        for (Integer id : ids) {
            try {
                audit(id, status, reason, auditorId);
            } catch (Exception e) {
                log.error("批量审核失败，auditId: {}, error: {}", id, e.getMessage());
            }
        }
        log.info("批量审核完成，审核数量：{}", ids.size());
    }
}
