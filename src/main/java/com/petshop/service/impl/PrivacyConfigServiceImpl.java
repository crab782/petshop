package com.petshop.service.impl;

import com.petshop.service.PrivacyConfigService;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.ConsentDTO;
import com.petshop.dto.PrivacyConfigDTO;
import com.petshop.entity.PrivacyConfig;
import com.petshop.entity.PrivacyConsent;
import java.util.List;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;

@Service
public class PrivacyConfigServiceImpl extends ServiceImpl<BaseMapper<PrivacyConfig>, PrivacyConfig> implements PrivacyConfigService {

    public PrivacyConfigServiceImpl() { super(); }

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
        // TODO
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
        // TODO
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
        // TODO
    }

    @Override
    public void batchDeleteConfigs(List<Integer> ids) {
        // TODO
    }

}