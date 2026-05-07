package com.petshop.service.impl;

import com.petshop.service.impl.AuditLoginLogServiceImpl;


import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.audit.AuditLoginLogDTO;
import com.petshop.dto.audit.AuditLoginLogQuery;
import com.petshop.dto.audit.AuditLoginStatsDTO;
import com.petshop.entity.audit.AuditLoginLog;
import com.petshop.mapper.AuditLoginLogMapper;
import com.petshop.service.audit.AuditLoginLogService;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AuditLoginLogServiceImpl extends ServiceImpl<AuditLoginLogMapper, AuditLoginLog> implements AuditLoginLogService {

    @Override
    public List<AuditLoginLogDTO> pageQuery(AuditLoginLogQuery query) {
        return list().stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    @Override
    public Long countQuery(AuditLoginLogQuery query) {
        return count();
    }

    @Override
    public AuditLoginStatsDTO getStats(AuditLoginLogQuery query) {
        return new AuditLoginStatsDTO();
    }

    @Override
    public List<AuditLoginLogDTO> exportList(AuditLoginLogQuery query) {
        return list().stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    @Override
    public void logLogin(AuditLoginLog log) {
        save(log);
    }

    @Override
    public boolean detectAbnormalLocation(Integer userId, String currentIp) {
        return false;
    }

    private AuditLoginLogDTO convertToDTO(AuditLoginLog log) {
        AuditLoginLogDTO dto = new AuditLoginLogDTO();
        BeanUtils.copyProperties(log, dto);
        return dto;
    }
}
