package com.petshop.service.api.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.api.ApiKeyCreateDTO;
import com.petshop.dto.api.ApiKeyDTO;
import com.petshop.entity.api.ApiKey;
import com.petshop.mapper.api.ApiKeyMapper;
import com.petshop.service.api.ApiKeyService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class ApiKeyServiceImpl extends ServiceImpl<ApiKeyMapper, ApiKey> implements ApiKeyService {

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiKeyDTO createApiKey(ApiKeyCreateDTO dto) {
        ApiKey key = new ApiKey();
        key.setAppId(dto.getAppId());
        key.setKeyName(dto.getKeyName() != null && !dto.getKeyName().isBlank() ? dto.getKeyName() : "默认密钥");
        key.setAccessKey(generateKey("ak"));
        key.setSecretKey(generateKey("sk"));
        key.setStatus("active");
        key.setExpiresAt(dto.getExpiresAt());
        key.setIpWhitelist(dto.getIpWhitelist());
        key.setDailyLimit(dto.getDailyLimit());
        key.setRateLimit(dto.getRateLimit());
        key.setRemark(dto.getRemark());
        key.setCreatedAt(LocalDateTime.now());
        key.setUpdatedAt(LocalDateTime.now());
        baseMapper.insert(key);
        return toDTO(key, true);
    }

    @Override
    public ApiKeyDTO getApiKeyById(Integer keyId) {
        ApiKey key = baseMapper.selectById(keyId);
        return key == null ? null : toDTO(key, false);
    }

    @Override
    public List<ApiKeyDTO> getApiKeysByAppId(Integer appId) {
        LambdaQueryWrapper<ApiKey> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ApiKey::getAppId, appId).orderByDesc(ApiKey::getCreatedAt);
        return baseMapper.selectList(wrapper).stream()
                .map(key -> toDTO(key, false))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiKeyDTO updateApiKeyPermissions(Integer keyId, String ipWhitelist, Integer dailyLimit, Integer rateLimit) {
        ApiKey key = baseMapper.selectById(keyId);
        if (key == null) {
            return null;
        }
        if (ipWhitelist != null) {
            key.setIpWhitelist(ipWhitelist);
        }
        if (dailyLimit != null) {
            key.setDailyLimit(dailyLimit);
        }
        if (rateLimit != null) {
            key.setRateLimit(rateLimit);
        }
        key.setUpdatedAt(LocalDateTime.now());
        baseMapper.updateById(key);
        return toDTO(key, false);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiKeyDTO rotateApiKey(Integer keyId) {
        ApiKey key = baseMapper.selectById(keyId);
        if (key == null) {
            return null;
        }
        key.setSecretKey(generateKey("sk"));
        key.setStatus("active");
        key.setUpdatedAt(LocalDateTime.now());
        baseMapper.updateById(key);
        return toDTO(key, true);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean revokeApiKey(Integer keyId) {
        ApiKey key = baseMapper.selectById(keyId);
        if (key == null) {
            return false;
        }
        key.setStatus("revoked");
        key.setUpdatedAt(LocalDateTime.now());
        return baseMapper.updateById(key) > 0;
    }

    @Override
    public boolean validateApiKey(String accessKey, String secretKey) {
        ApiKey key = getApiKeyByAccessKey(accessKey);
        return key != null
                && "active".equals(key.getStatus())
                && secretKey != null
                && secretKey.equals(key.getSecretKey());
    }

    @Override
    public ApiKey getApiKeyByAccessKey(String accessKey) {
        if (accessKey == null || accessKey.isBlank()) {
            return null;
        }
        LambdaQueryWrapper<ApiKey> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ApiKey::getAccessKey, accessKey).last("LIMIT 1");
        return baseMapper.selectOne(wrapper);
    }

    private String generateKey(String prefix) {
        return prefix + "_" + UUID.randomUUID().toString().replace("-", "");
    }

    private ApiKeyDTO toDTO(ApiKey key, boolean includeSecret) {
        ApiKeyDTO dto = new ApiKeyDTO();
        dto.setId(key.getId());
        dto.setAppId(key.getAppId());
        dto.setAccessKey(key.getAccessKey());
        dto.setKeyName(key.getKeyName());
        dto.setStatus(key.getStatus());
        dto.setExpiresAt(key.getExpiresAt());
        dto.setLastUsedAt(key.getLastUsedAt());
        dto.setIpWhitelist(key.getIpWhitelist());
        dto.setDailyLimit(key.getDailyLimit());
        dto.setRateLimit(key.getRateLimit());
        dto.setRemark(key.getRemark());
        dto.setCreatedAt(key.getCreatedAt());
        dto.setUpdatedAt(key.getUpdatedAt());
        if (includeSecret) {
            dto.setSecretKey(key.getSecretKey());
        }
        return dto;
    }
}
