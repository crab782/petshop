package com.petshop.service.audit.impl;

import com.petshop.service.audit.AuditApiLogService;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.audit.*;
import com.petshop.entity.audit.AuditApiLog;
import java.util.List;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;

@Service
public class AuditApiLogServiceImpl extends ServiceImpl<BaseMapper<AuditApiLog>, AuditApiLog> implements AuditApiLogService {

    public AuditApiLogServiceImpl() { super(); }

    @Override
    public List<AuditApiLogDTO> pageQuery(AuditApiLogQuery query) {
        return List.of();
    }

    @Override
    public Long countQuery(AuditApiLogQuery query) {
        return 0L;
    }

    @Override
    public AuditApiStatsDTO getStats(AuditApiLogQuery query) {
        return null;
    }

    @Override
    public List<AuditApiLogDTO> exportList(AuditApiLogQuery query) {
        return List.of();
    }

    @Override
    public void logApi(AuditApiLog log) {
        // TODO
    }

    @Override
    public boolean checkRateLimit(String key, int limit, int window) {
        return false;
    }

}