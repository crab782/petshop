package com.petshop.service.impl;

import com.petshop.service.impl.PrivacyConfigServiceImpl;


import com.petshop.dto.ConsentDTO;
import com.petshop.dto.PrivacyConfigDTO;
import com.petshop.service.PrivacyConfigService;


import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class PrivacyConfigServiceImpl implements PrivacyConfigService {

    @Override
    public List<PrivacyConfigDTO> getAllConfigs() {
        return List.of();
    }

    @Override
    public PrivacyConfigDTO getConfigById(Integer id) {
        return null;
    }

    @Override
    public PrivacyConfigDTO createConfig(PrivacyConfigDTO dto) {
        return null;
    }

    @Override
    public PrivacyConfigDTO updateConfig(Integer id, PrivacyConfigDTO dto) {
        return null;
    }

    @Override
    public void deleteConfig(Integer id) {
        // TODO: implement
    }

    @Override
    public List<PrivacyConfigDTO> getConfigsByType(String configType) {
        return List.of();
    }

    @Override
    public PrivacyConfigDTO getConfigByKey(String configKey) {
        return null;
    }

    @Override
    public void saveConsent(ConsentDTO dto) {
        // TODO: implement
    }

    @Override
    public List<ConsentDTO> getUserConsents(Integer userId) {
        return List.of();
    }

    @Override
    public List<ConsentDTO> getAllConsents() {
        return List.of();
    }

    @Override
    public void withdrawConsent(Integer consentId, String reason) {
        // TODO: implement
    }

    @Override
    public void batchDeleteConfigs(List<Integer> ids) {
        // TODO: implement
    }
}
