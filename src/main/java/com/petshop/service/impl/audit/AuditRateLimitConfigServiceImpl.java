package com.petshop.service.impl.audit;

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
