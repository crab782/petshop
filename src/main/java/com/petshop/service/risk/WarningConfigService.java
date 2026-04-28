package com.petshop.service.risk;

import com.petshop.dto.request.WarningConfigRequest;
import com.petshop.dto.response.PageResult;
import com.petshop.entity.risk.WarningConfig;

import java.util.List;

public interface WarningConfigService {

    WarningConfig create(WarningConfigRequest request);

    WarningConfig update(WarningConfigRequest request);

    void delete(Long id);

    WarningConfig getById(Long id);

    PageResult<WarningConfig> getPage(WarningConfigRequest request);

    List<WarningConfig> getAll();

    List<WarningConfig> getByType(String warningType);

    void toggleStatus(Long id, Boolean enabled);
}
