package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.QualificationAuditDTO;
import com.petshop.dto.QualificationAuditRequest;
import com.petshop.entity.Merchant;
import com.petshop.entity.QualificationAudit;
import com.petshop.entity.User;
import com.petshop.mapper.MerchantMapper;
import com.petshop.mapper.QualificationAuditMapper;
import com.petshop.mapper.UserMapper;
import com.petshop.service.QualificationAuditService;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class QualificationAuditServiceImpl extends ServiceImpl<QualificationAuditMapper, QualificationAudit> implements QualificationAuditService {

    private final MerchantMapper merchantMapper;
    private final UserMapper userMapper;

    public QualificationAuditServiceImpl(MerchantMapper merchantMapper, UserMapper userMapper) {
        this.merchantMapper = merchantMapper;
        this.userMapper = userMapper;
    }

    @Override
    public List<QualificationAuditDTO> getAllAudits() {
        return this.list().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public QualificationAuditDTO getAuditById(Integer id) {
        QualificationAudit audit = this.getById(id);
        if (audit == null) {
            throw new RuntimeException("资质审核记录不存在");
        }
        return convertToDTO(audit);
    }

    @Override
    public QualificationAuditDTO createAudit(QualificationAuditRequest request) {
        QualificationAudit audit = new QualificationAudit();
        BeanUtils.copyProperties(request, audit);
        
        if (request.getValidFrom() != null && !request.getValidFrom().isEmpty()) {
            audit.setValidFrom(LocalDateTime.parse(request.getValidFrom() + "T00:00:00", DateTimeFormatter.ISO_LOCAL_DATE_TIME));
        }
        if (request.getValidTo() != null && !request.getValidTo().isEmpty()) {
            audit.setValidTo(LocalDateTime.parse(request.getValidTo() + "T00:00:00", DateTimeFormatter.ISO_LOCAL_DATE_TIME));
        }
        
        audit.setStatus("pending");
        audit.setCreatedAt(LocalDateTime.now());
        audit.setUpdatedAt(LocalDateTime.now());
        this.save(audit);
        return convertToDTO(audit);
    }

    @Override
    public QualificationAuditDTO updateAudit(Integer id, QualificationAuditRequest request) {
        QualificationAudit audit = this.getById(id);
        if (audit == null) {
            throw new RuntimeException("资质审核记录不存在");
        }
        
        BeanUtils.copyProperties(request, audit, "id", "status", "auditOpinion", "auditorId", "auditedAt", "createdAt");
        
        if (request.getValidFrom() != null && !request.getValidFrom().isEmpty()) {
            audit.setValidFrom(LocalDateTime.parse(request.getValidFrom() + "T00:00:00", DateTimeFormatter.ISO_LOCAL_DATE_TIME));
        }
        if (request.getValidTo() != null && !request.getValidTo().isEmpty()) {
            audit.setValidTo(LocalDateTime.parse(request.getValidTo() + "T00:00:00", DateTimeFormatter.ISO_LOCAL_DATE_TIME));
        }
        
        audit.setUpdatedAt(LocalDateTime.now());
        this.updateById(audit);
        return convertToDTO(audit);
    }

    @Override
    public void deleteAudit(Integer id) {
        this.removeById(id);
    }

    @Override
    public List<QualificationAuditDTO> getAuditsByMerchantId(Integer merchantId) {
        LambdaQueryWrapper<QualificationAudit> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(QualificationAudit::getMerchantId, merchantId);
        wrapper.orderByDesc(QualificationAudit::getCreatedAt);
        return this.list(wrapper).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<QualificationAuditDTO> getPendingAudits() {
        LambdaQueryWrapper<QualificationAudit> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(QualificationAudit::getStatus, "pending");
        wrapper.orderByAsc(QualificationAudit::getCreatedAt);
        return this.list(wrapper).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public QualificationAuditDTO auditQualification(Integer id, String status, String opinion, Integer auditorId) {
        QualificationAudit audit = this.getById(id);
        if (audit == null) {
            throw new RuntimeException("资质审核记录不存在");
        }
        
        audit.setStatus(status);
        audit.setAuditOpinion(opinion);
        audit.setAuditorId(auditorId);
        audit.setAuditedAt(LocalDateTime.now());
        audit.setUpdatedAt(LocalDateTime.now());
        this.updateById(audit);
        return convertToDTO(audit);
    }

    @Override
    public List<QualificationAuditDTO> getExpiringAudits(Integer days) {
        LocalDateTime expiryDate = LocalDate.now().plusDays(days).atStartOfDay();
        LambdaQueryWrapper<QualificationAudit> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(QualificationAudit::getStatus, "approved");
        wrapper.le(QualificationAudit::getValidTo, expiryDate);
        wrapper.gt(QualificationAudit::getValidTo, LocalDateTime.now());
        return this.list(wrapper).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public void sendExpirationReminder(Integer auditId) {
        QualificationAudit audit = this.getById(auditId);
        if (audit == null) {
            throw new RuntimeException("资质审核记录不存在");
        }
        audit.setReminderSent(true);
        audit.setLastReminderDate(LocalDate.now());
        audit.setUpdatedAt(LocalDateTime.now());
        this.updateById(audit);
    }

    @Override
    public void batchDeleteAudits(List<Integer> ids) {
        if (ids != null && !ids.isEmpty()) {
            this.removeByIds(ids);
        }
    }

    private QualificationAuditDTO convertToDTO(QualificationAudit audit) {
        QualificationAuditDTO dto = new QualificationAuditDTO();
        BeanUtils.copyProperties(audit, dto);
        
        Merchant merchant = merchantMapper.selectById(audit.getMerchantId());
        if (merchant != null) {
            dto.setMerchantName(merchant.getName());
            dto.setContactPerson(merchant.getContactPerson());
        }
        
        if (audit.getAuditorId() != null) {
            User auditor = userMapper.selectById(audit.getAuditorId());
            if (auditor != null) {
                dto.setAuditorName(auditor.getUsername());
            }
        }
        
        return dto;
    }
}
