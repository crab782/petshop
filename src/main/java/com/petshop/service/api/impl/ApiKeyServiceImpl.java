package com.petshop.service.api.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.api.ApiKeyCreateDTO;
import com.petshop.dto.api.ApiKeyDTO;
import com.petshop.entity.api.ApiKey;
import com.petshop.mapper.api.ApiKeyMapper;
import com.petshop.service.api.ApiKeyService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.List;
import java.util.stream.Collectors;

/**
 * API 密钥服务实现类
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class ApiKeyServiceImpl extends ServiceImpl<ApiKeyMapper, ApiKey> implements ApiKeyService {

    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();
    private final SecureRandom secureRandom = new SecureRandom();

    private static final String ACCESS_KEY_PREFIX = "ak_";
    private static final String SECRET_KEY_PREFIX = "sk_";
    private static final int ACCESS_KEY_LENGTH = 24;
    private static final int SECRET_KEY_LENGTH = 32;

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiKeyDTO createApiKey(ApiKeyCreateDTO dto) {
        ApiKey apiKey = new ApiKey();
        apiKey.setAppId(dto.getAppId());
        apiKey.setKeyName(dto.getKeyName());
        apiKey.setIpWhitelist(dto.getIpWhitelist());
        apiKey.setDailyLimit(dto.getDailyLimit() != null ? dto.getDailyLimit() : 10000);
        apiKey.setRateLimit(dto.getRateLimit() != null ? dto.getRateLimit() : 100);
        apiKey.setExpiresAt(dto.getExpiresAt());
        apiKey.setRemark(dto.getRemark());
        apiKey.setStatus("active");
        apiKey.setAccessKey(generateAccessKey());
        String rawSecretKey = generateSecretKey();
        apiKey.setSecretKey(encryptSecretKey(rawSecretKey));
        apiKey.setCreatedAt(LocalDateTime.now());
        apiKey.setUpdatedAt(LocalDateTime.now());

        this.save(apiKey);
        log.info("创建 API 密钥成功，密钥 ID: {}, 应用 ID: {}", apiKey.getId(), dto.getAppId());

        ApiKeyDTO result = convertToDTO(apiKey);
        result.setSecretKey(rawSecretKey);
        return result;
    }

    @Override
    public ApiKeyDTO getApiKeyById(Integer keyId) {
        ApiKey apiKey = this.getById(keyId);
        if (apiKey == null) {
            return null;
        }
        return convertToDTO(apiKey);
    }

    @Override
    public List<ApiKeyDTO> getApiKeysByAppId(Integer appId) {
        LambdaQueryWrapper<ApiKey> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ApiKey::getAppId, appId)
                .orderByDesc(ApiKey::getCreatedAt);
        List<ApiKey> keys = this.list(wrapper);
        return keys.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiKeyDTO updateApiKeyPermissions(Integer keyId, String ipWhitelist, Integer dailyLimit, Integer rateLimit) {
        ApiKey apiKey = this.getById(keyId);
        if (apiKey == null) {
            throw new RuntimeException("API 密钥不存在：" + keyId);
        }

        if (ipWhitelist != null) {
            apiKey.setIpWhitelist(ipWhitelist);
        }
        if (dailyLimit != null) {
            apiKey.setDailyLimit(dailyLimit);
        }
        if (rateLimit != null) {
            apiKey.setRateLimit(rateLimit);
        }
        apiKey.setUpdatedAt(LocalDateTime.now());

        this.updateById(apiKey);
        log.info("更新 API 密钥权限成功，密钥 ID: {}", keyId);

        return convertToDTO(apiKey);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiKeyDTO rotateApiKey(Integer keyId) {
        ApiKey apiKey = this.getById(keyId);
        if (apiKey == null) {
            throw new RuntimeException("API 密钥不存在：" + keyId);
        }

        if ("revoked".equals(apiKey.getStatus())) {
            throw new RuntimeException("无法轮换已撤销的密钥");
        }

        String newSecretKey = generateSecretKey();
        apiKey.setSecretKey(encryptSecretKey(newSecretKey));
        apiKey.setUpdatedAt(LocalDateTime.now());

        this.updateById(apiKey);
        log.info("轮换 API 密钥成功，密钥 ID: {}", keyId);

        ApiKeyDTO result = convertToDTO(apiKey);
        result.setSecretKey(newSecretKey);
        return result;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean revokeApiKey(Integer keyId) {
        ApiKey apiKey = this.getById(keyId);
        if (apiKey == null) {
            return false;
        }

        apiKey.setStatus("revoked");
        apiKey.setUpdatedAt(LocalDateTime.now());
        this.updateById(apiKey);
        log.info("撤销 API 密钥成功，密钥 ID: {}", keyId);
        return true;
    }

    @Override
    public boolean validateApiKey(String accessKey, String secretKey) {
        if (accessKey == null || secretKey == null) {
            return false;
        }

        ApiKey apiKey = getApiKeyByAccessKey(accessKey);
        if (apiKey == null) {
            return false;
        }

        if (!"active".equals(apiKey.getStatus())) {
            return false;
        }

        if (apiKey.getExpiresAt() != null && apiKey.getExpiresAt().isBefore(LocalDateTime.now())) {
            return false;
        }

        if (!passwordEncoder.matches(secretKey, apiKey.getSecretKey())) {
            return false;
        }

        apiKey.setLastUsedAt(LocalDateTime.now());
        this.updateById(apiKey);
        return true;
    }

    @Override
    public ApiKey getApiKeyByAccessKey(String accessKey) {
        LambdaQueryWrapper<ApiKey> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ApiKey::getAccessKey, accessKey);
        return this.getOne(wrapper);
    }

    private String generateAccessKey() {
        byte[] bytes = new byte[ACCESS_KEY_LENGTH];
        secureRandom.nextBytes(bytes);
        return ACCESS_KEY_PREFIX + Base64.getUrlEncoder().withoutPadding()
                .encodeToString(bytes).substring(0, ACCESS_KEY_LENGTH);
    }

    private String generateSecretKey() {
        byte[] bytes = new byte[SECRET_KEY_LENGTH];
        secureRandom.nextBytes(bytes);
        return SECRET_KEY_PREFIX + Base64.getUrlEncoder().withoutPadding()
                .encodeToString(bytes).substring(0, SECRET_KEY_LENGTH);
    }

    private String encryptSecretKey(String secretKey) {
        return passwordEncoder.encode(secretKey);
    }

    private ApiKeyDTO convertToDTO(ApiKey apiKey) {
        ApiKeyDTO dto = new ApiKeyDTO();
        dto.setId(apiKey.getId());
        dto.setAppId(apiKey.getAppId());
        dto.setAccessKey(apiKey.getAccessKey());
        dto.setKeyName(apiKey.getKeyName());
        dto.setStatus(apiKey.getStatus());
        dto.setExpiresAt(apiKey.getExpiresAt());
        dto.setLastUsedAt(apiKey.getLastUsedAt());
        dto.setIpWhitelist(apiKey.getIpWhitelist());
        dto.setDailyLimit(apiKey.getDailyLimit());
        dto.setRateLimit(apiKey.getRateLimit());
        dto.setRemark(apiKey.getRemark());
        dto.setCreatedAt(apiKey.getCreatedAt());
        dto.setUpdatedAt(apiKey.getUpdatedAt());
        return dto;
    }
}
