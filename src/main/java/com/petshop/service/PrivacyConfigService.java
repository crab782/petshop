package com.petshop.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.ConsentDTO;
import com.petshop.dto.PrivacyConfigDTO;
import com.petshop.entity.PrivacyConfig;
import com.petshop.entity.PrivacyConsent;

import java.util.List;

public interface PrivacyConfigService extends IService<PrivacyConfig> {

    List<PrivacyConfigDTO> getAllConfigs();

    PrivacyConfigDTO getConfigById(Integer id);

    PrivacyConfigDTO createConfig(PrivacyConfigDTO dto);

    PrivacyConfigDTO updateConfig(Integer id, PrivacyConfigDTO dto);

    void deleteConfig(Integer id);

    List<PrivacyConfigDTO> getConfigsByType(String configType);

    PrivacyConfigDTO getConfigByKey(String configKey);

    void saveConsent(ConsentDTO dto);

    List<ConsentDTO> getUserConsents(Integer userId);

    List<ConsentDTO> getAllConsents();

    void withdrawConsent(Integer consentId, String reason);

    void batchDeleteConfigs(List<Integer> ids);
}
