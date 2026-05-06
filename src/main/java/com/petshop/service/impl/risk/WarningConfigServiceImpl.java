package com.petshop.service.impl.risk;

import com.petshop.service.impl.risk.WarningConfigServiceImpl;


import com.petshop.dto.request.WarningConfigRequest;
import com.petshop.entity.risk.WarningConfig;
import com.petshop.service.risk.WarningConfigService;


import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Map;

@Service
public class WarningConfigServiceImpl implements WarningConfigService {

    @Override
    public WarningConfig create(WarningConfigRequest request) {
        return null;
    }

    @Override
    public WarningConfig update(WarningConfigRequest request) {
        return null;
    }

    @Override
    public void delete(Long id) {
        // TODO: implement
    }

    @Override
    public WarningConfig getById(Long id) {
        return null;
    }

    @Override
    public PageResult<WarningConfig> getPage(WarningConfigRequest request) {
        return null;
    }

    @Override
    public List<WarningConfig> getAll() {
        return List.of();
    }

    @Override
    public List<WarningConfig> getByType(String warningType) {
        return List.of();
    }

    @Override
    public void toggleStatus(Long id, Boolean enabled) {
        // TODO: implement
    }

    @Override
    public Map<String, Object> testConfig(Long id, Map<String, Object> testData) {
        return Map.of();
    }
}
