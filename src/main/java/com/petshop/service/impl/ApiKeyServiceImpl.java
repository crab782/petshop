package com.petshop.service.impl;

import com.petshop.service.impl.ApiKeyServiceImpl;


import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.api.ApiKeyCreateDTO;
import com.petshop.dto.api.ApiKeyDTO;
import com.petshop.entity.api.ApiKey;
import com.petshop.mapper.api.ApiKeyMapper;
import com.petshop.service.api.ApiKeyService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service("apiKeyServiceImpl")
public class ApiKeyServiceImpl extends ServiceImpl<ApiKeyMapper, ApiKey> implements ApiKeyService {

    private static final int ACCESS_KEY_LENGTH = 20;
    private static final int SECRET_KEY_LENGTH = 40;
    private static final String ACCESS_KEY_PREFIX = "ak_";
    private static final String SECRET_KEY_PREFIX = "sk_";
    private static final String STATUS_ACTIVE = "active";
    private static final String STATUS_REVOKED = "revoked";

    private final SecureRandom secureRandom = new SecureRandom();

    @Override
    @Transactional
    public ApiKeyDTO createApiKey(ApiKeyCreateDTO dto) {
        ApiKey apiKey = new ApiKey();
        apiKey.setAppId(dto.getAppId());
        apiKey.setKeyName(dto.getKeyName());
        apiKey.setStatus(STATUS_ACTIVE);
        apiKey.setIpWhitelist(dto.getIpWhitelist());
        apiKey.setRateLimit(dto.getRateLimit());
        apiKey.setDailyLimit(dto.getDailyLimit());
        apiKey.setExpiresAt(dto.getExpiresAt());
        apiKey.setCreatedAt(LocalDateTime.now());
        apiKey.setUpdatedAt(LocalDateTime.now());

        String accessKey = generateAccessKey();
        String secretKey = generateSecretKey();
        String encryptedSecretKey = encryptSecretKey(secretKey);

        apiKey.setAccessKey(accessKey);
        apiKey.setSecretKey(encryptedSecretKey);

        save(apiKey);
        log.info("创建API密钥成功，密钥ID：{}，应用ID：{}", apiKey.getId(), dto.getAppId());

        ApiKeyDTO resultDTO = convertToDTO(apiKey);
        resultDTO.setSecretKey(secretKey);
        return resultDTO;
    }

    @Override
    public ApiKeyDTO getApiKeyById(Integer keyId) {
        ApiKey apiKey = getById(keyId);
        if (apiKey == null) {
            return null;
        }
        return convertToDTO(apiKey);
    }

    @Override
    public List<ApiKeyDTO> getApiKeysByAppId(Integer appId) {
        LambdaQueryWrapper<ApiKey> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(ApiKey::getAppId, appId)
                .orderByDesc(ApiKey::getCreatedAt);
        return list(queryWrapper).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public ApiKeyDTO updateApiKeyPermissions(Integer keyId, String ipWhitelist, Integer dailyLimit, Integer rateLimit) {
        ApiKey apiKey = getById(keyId);
        if (apiKey == null) {
            throw new RuntimeException("API密钥不存在：" + keyId);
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
        updateById(apiKey);
        log.info("更新API密钥权限成功，密钥ID：{}", keyId);

        return convertToDTO(apiKey);
    }

    @Override
    @Transactional
    public ApiKeyDTO rotateApiKey(Integer keyId) {
        ApiKey apiKey = getById(keyId);
        if (apiKey == null) {
            throw new RuntimeException("API密钥不存在：" + keyId);
        }

        if (STATUS_REVOKED.equals(apiKey.getStatus())) {
            throw new RuntimeException("无法轮换已撤销的密钥");
        }

        String newSecretKey = generateSecretKey();
        String encryptedSecretKey = encryptSecretKey(newSecretKey);

        apiKey.setSecretKey(encryptedSecretKey);
        apiKey.setUpdatedAt(LocalDateTime.now());
        updateById(apiKey);
        log.info("轮换API密钥成功，密钥ID：{}", keyId);

        ApiKeyDTO resultDTO = convertToDTO(apiKey);
        resultDTO.setSecretKey(newSecretKey);
        return resultDTO;
    }

    @Override
    @Transactional
    public boolean revokeApiKey(Integer keyId) {
        ApiKey apiKey = getById(keyId);
        if (apiKey == null) {
            return false;
        }

        apiKey.setStatus(STATUS_REVOKED);
        apiKey.setUpdatedAt(LocalDateTime.now());
        boolean result = updateById(apiKey);
        log.info("撤销API密钥成功，密钥ID：{}", keyId);
        return result;
    }

    @Override
    public boolean validateApiKey(String accessKey, String secretKey) {
        ApiKey apiKey = getApiKeyByAccessKey(accessKey);
        if (apiKey == null) {
            return false;
        }

        if (!STATUS_ACTIVE.equals(apiKey.getStatus())) {
            return false;
        }

        if (apiKey.getExpiresAt() != null && apiKey.getExpiresAt().isBefore(LocalDateTime.now())) {
            return false;
        }

        String encryptedSecretKey = encryptSecretKey(secretKey);
        return encryptedSecretKey.equals(apiKey.getSecretKey());
    }

    @Override
    public ApiKey getApiKeyByAccessKey(String accessKey) {
        if (accessKey == null || accessKey.isEmpty()) {
            return null;
        }

        LambdaQueryWrapper<ApiKey> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(ApiKey::getAccessKey, accessKey);
        return getOne(queryWrapper);
    }

    private String generateAccessKey() {
        byte[] randomBytes = new byte[ACCESS_KEY_LENGTH];
        secureRandom.nextBytes(randomBytes);
        String encoded = Base64.getUrlEncoder().withoutPadding().encodeToString(randomBytes);
        return ACCESS_KEY_PREFIX + encoded.substring(0, ACCESS_KEY_LENGTH);
    }

    private String generateSecretKey() {
        byte[] randomBytes = new byte[SECRET_KEY_LENGTH];
        secureRandom.nextBytes(randomBytes);
        String encoded = Base64.getUrlEncoder().withoutPadding().encodeToString(randomBytes);
        return SECRET_KEY_PREFIX + encoded.substring(0, SECRET_KEY_LENGTH);
    }

    private String encryptSecretKey(String secretKey) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(secretKey.getBytes(StandardCharsets.UTF_8));
            return Base64.getEncoder().encodeToString(hash);
        } catch (Exception e) {
            throw new RuntimeException("加密密钥失败", e);
        }
    }

    private ApiKeyDTO convertToDTO(ApiKey apiKey) {
        ApiKeyDTO dto = new ApiKeyDTO();
        BeanUtils.copyProperties(apiKey, dto);
        return dto;
    }
}
