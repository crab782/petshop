package com.petshop.service.audit.impl;

import com.petshop.service.audit.AuditRateLimitConfigService;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.audit.*;
import com.petshop.entity.audit.AuditRateLimitConfig;
import java.util.List;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;

@Service
public class AuditRateLimitConfigServiceImpl extends ServiceImpl<BaseMapper<AuditRateLimitConfig>, AuditRateLimitConfig> implements AuditRateLimitConfigService {

    public AuditRateLimitConfigServiceImpl() { super(); }

    @Override
    public List<AuditRateLimitConfigDTO> pageQuery(AuditRateLimitConfigQuery query) {
        return List.of();
    }

    @Override
    public Long countQuery(AuditRateLimitConfigQuery query) {
        return 0L;
    }

    @Override
    public void createConfig(AuditRateLimitConfig config) {
        // TODO
    }

    @Override
    public void updateConfig(AuditRateLimitConfig config) {
        // TODO
    }

    @Override
    public void deleteConfig(Long id) {
        // TODO
    }

    @Override
    public void toggleConfig(Long id, Boolean enabled) {
        // TODO
    }

    @Override
    public List<AuditRateLimitConfig> getEnabledConfigs() {
        return List.of();
    }

}