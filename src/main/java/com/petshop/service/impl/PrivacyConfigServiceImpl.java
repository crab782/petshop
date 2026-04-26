package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.ConsentDTO;
import com.petshop.dto.PrivacyConfigDTO;
import com.petshop.entity.PrivacyConfig;
import com.petshop.entity.PrivacyConsent;
import com.petshop.entity.User;
import com.petshop.mapper.PrivacyConfigMapper;
import com.petshop.mapper.PrivacyConsentMapper;
import com.petshop.mapper.UserMapper;
import com.petshop.service.PrivacyConfigService;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class PrivacyConfigServiceImpl extends ServiceImpl<PrivacyConfigMapper, PrivacyConfig> implements PrivacyConfigService {

    private final PrivacyConsentMapper privacyConsentMapper;
    private final UserMapper userMapper;

    public PrivacyConfigServiceImpl(PrivacyConsentMapper privacyConsentMapper, UserMapper userMapper) {
        this.privacyConsentMapper = privacyConsentMapper;
        this.userMapper = userMapper;
    }

    @Override
    public List<PrivacyConfigDTO> getAllConfigs() {
        return this.list().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public PrivacyConfigDTO getConfigById(Integer id) {
        PrivacyConfig config = this.getById(id);
        if (config == null) {
            throw new RuntimeException("隐私配置不存在");
        }
        return convertToDTO(config);
    }

    @Override
    public PrivacyConfigDTO createConfig(PrivacyConfigDTO dto) {
        PrivacyConfig config = new PrivacyConfig();
        BeanUtils.copyProperties(dto, config);
        config.setCreatedAt(LocalDateTime.now());
        config.setUpdatedAt(LocalDateTime.now());
        this.save(config);
        return convertToDTO(config);
    }

    @Override
    public PrivacyConfigDTO updateConfig(Integer id, PrivacyConfigDTO dto) {
        PrivacyConfig config = this.getById(id);
        if (config == null) {
            throw new RuntimeException("隐私配置不存在");
        }
        BeanUtils.copyProperties(dto, config, "id", "createdAt");
        config.setUpdatedAt(LocalDateTime.now());
        this.updateById(config);
        return convertToDTO(config);
    }

    @Override
    public void deleteConfig(Integer id) {
        this.removeById(id);
    }

    @Override
    public List<PrivacyConfigDTO> getConfigsByType(String configType) {
        LambdaQueryWrapper<PrivacyConfig> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PrivacyConfig::getConfigType, configType);
        return this.list(wrapper).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public PrivacyConfigDTO getConfigByKey(String configKey) {
        LambdaQueryWrapper<PrivacyConfig> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PrivacyConfig::getConfigKey, configKey);
        PrivacyConfig config = this.getOne(wrapper);
        return config != null ? convertToDTO(config) : null;
    }

    @Override
    public void saveConsent(ConsentDTO dto) {
        PrivacyConsent consent = new PrivacyConsent();
        BeanUtils.copyProperties(dto, consent);
        consent.setConsentTime(LocalDateTime.now());
        consent.setCreatedAt(LocalDateTime.now());
        consent.setUpdatedAt(LocalDateTime.now());
        privacyConsentMapper.insert(consent);
    }

    @Override
    public List<ConsentDTO> getUserConsents(Integer userId) {
        LambdaQueryWrapper<PrivacyConsent> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PrivacyConsent::getUserId, userId);
        wrapper.orderByDesc(PrivacyConsent::getConsentTime);
        return privacyConsentMapper.selectList(wrapper).stream()
                .map(this::convertToConsentDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<ConsentDTO> getAllConsents() {
        return privacyConsentMapper.selectList(new LambdaQueryWrapper<>()).stream()
                .map(this::convertToConsentDTO)
                .collect(Collectors.toList());
    }

    @Override
    public void withdrawConsent(Integer consentId, String reason) {
        PrivacyConsent consent = privacyConsentMapper.selectById(consentId);
        if (consent == null) {
            throw new RuntimeException("同意记录不存在");
        }
        consent.setWithdrawTime(LocalDateTime.now());
        consent.setWithdrawReason(reason);
        consent.setUpdatedAt(LocalDateTime.now());
        privacyConsentMapper.updateById(consent);
    }

    @Override
    public void batchDeleteConfigs(List<Integer> ids) {
        if (ids != null && !ids.isEmpty()) {
            this.removeByIds(ids);
        }
    }

    private PrivacyConfigDTO convertToDTO(PrivacyConfig config) {
        PrivacyConfigDTO dto = new PrivacyConfigDTO();
        BeanUtils.copyProperties(config, dto);
        return dto;
    }

    private ConsentDTO convertToConsentDTO(PrivacyConsent consent) {
        ConsentDTO dto = new ConsentDTO();
        BeanUtils.copyProperties(consent, dto);
        User user = userMapper.selectById(consent.getUserId());
        if (user != null) {
            dto.setUsername(user.getUsername());
            dto.setEmail(user.getEmail());
        }
        return dto;
    }
}
