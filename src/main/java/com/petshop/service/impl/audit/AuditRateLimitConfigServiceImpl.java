package com.petshop.service.impl.audit;

import com.petshop.dto.audit.AuditRateLimitConfigQuery;
import com.petshop.service.impl.audit.AuditRateLimitConfigServiceImpl;


import com.petshop.dto.audit.AuditRateLimitConfigDTO;
import com.petshop.entity.audit.AuditRateLimitConfig;
import com.petshop.service.audit.AuditRateLimitConfigService;


import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class AuditRateLimitConfigServiceImpl implements AuditRateLimitConfigService {

    @Override
    public List<AuditRateLimitConfigDTO> pageQuery(AuditRateLimitConfigQuery query) {
        return List.of();
    }

    @Override
    public Long countQuery(AuditRateLimitConfigQuery query) {
        return 0;
    }

    @Override
    public void createConfig(AuditRateLimitConfig config) {
        // TODO: implement
    }

    @Override
    public void updateConfig(AuditRateLimitConfig config) {
        // TODO: implement
    }

    @Override
    public void deleteConfig(Long id) {
        // TODO: implement
    }

    @Override
    public void toggleConfig(Long id, Boolean enabled) {
        // TODO: implement
    }

    @Override
    public List<AuditRateLimitConfig> getEnabledConfigs() {
        return List.of();
    }
}
