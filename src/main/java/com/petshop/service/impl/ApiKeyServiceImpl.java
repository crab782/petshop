package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.ApiKeyCreateRequest;
import com.petshop.dto.ApiKeyDTO;
import com.petshop.dto.ApiKeyPermissionUpdateRequest;
import com.petshop.entity.ApiKey;
import com.petshop.mapper.ApiKeyMapper;
import com.petshop.service.ApiKeyService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
public class ApiKeyServiceImpl extends ServiceImpl<ApiKeyMapper, ApiKey> implements ApiKeyService {

    private static final int ACCESS_KEY_LENGTH = 20;
    private static final int SECRET_KEY_LENGTH = 40;
    private static final String ACCESS_KEY_PREFIX = "ak_";
    private static final String SECRET_KEY_PREFIX = "sk_";
    private static final String STATUS_ACTIVE = "active";
    private static final String STATUS_REVOKED = "revoked";

    private final SecureRandom secureRandom = new SecureRandom();

    @Resource
    private ApiKeyMapper apiKeyMapper;

    @Override
    @Transactional
    public ApiKeyDTO createApiKey(ApiKeyCreateRequest request) {
        ApiKey apiKey = new ApiKey();
        apiKey.setAppId(request.getApplicationId());
        apiKey.setKeyName(request.getKeyName());
        apiKey.setKeyType(request.getKeyType() != null ? request.getKeyType() : "standard");
        apiKey.setStatus(STATUS_ACTIVE);
        apiKey.setPermissions(request.getPermissions());
        apiKey.setIpWhitelist(request.getIpWhitelist());
        apiKey.setRateLimit(request.getRateLimit() != null ? request.getRateLimit() : 1000);
        apiKey.setDailyLimit(request.getDailyLimit() != null ? request.getDailyLimit() : 100000);
        apiKey.setTotalCalls(0L);
        apiKey.setExpiresAt(request.getExpiresAt());
        apiKey.setCreatedAt(LocalDateTime.now());
        apiKey.setUpdatedAt(LocalDateTime.now());

        String accessKey = generateAccessKey();
        String secretKey = generateSecretKey();
        String encryptedSecretKey = encryptSecretKey(secretKey);

        apiKey.setAccessKey(accessKey);
        apiKey.setSecretKey(encryptedSecretKey);
        apiKey.setLastRotatedAt(LocalDateTime.now());

        apiKeyMapper.insert(apiKey);
        log.info("创建API密钥成功，密钥ID：{}，应用ID：{}", apiKey.getId(), request.getApplicationId());

        ApiKeyDTO dto = convertToDTO(apiKey);
        dto.setSecretKey(secretKey);
        return dto;
    }

    @Override
    public ApiKeyDTO getApiKeyById(Long keyId) {
        ApiKey apiKey = apiKeyMapper.selectById(keyId.intValue());
        if (apiKey == null) {
            return null;
        }
        return convertToDTO(apiKey);
    }

    @Override
    public List<ApiKeyDTO> getApiKeysByApplicationId(Long applicationId) {
        LambdaQueryWrapper<ApiKey> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(ApiKey::getAppId, applicationId.intValue())
                .orderByDesc(ApiKey::getCreatedAt);
        List<ApiKey> apiKeys = apiKeyMapper.selectList(queryWrapper);
        return apiKeys.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public ApiKeyDTO updateApiKeyPermissions(Long keyId, ApiKeyPermissionUpdateRequest request) {
        ApiKey apiKey = apiKeyMapper.selectById(keyId.intValue());
        if (apiKey == null) {
            throw new RuntimeException("API密钥不存在：" + keyId);
        }

        if (request.getPermissions() != null) {
            apiKey.setPermissions(request.getPermissions());
        }
        if (request.getIpWhitelist() != null) {
            apiKey.setIpWhitelist(request.getIpWhitelist());
        }
        if (request.getRateLimit() != null) {
            apiKey.setRateLimit(request.getRateLimit());
        }
        if (request.getDailyLimit() != null) {
            apiKey.setDailyLimit(request.getDailyLimit());
        }

        apiKey.setUpdatedAt(LocalDateTime.now());
        apiKeyMapper.updateById(apiKey);
        log.info("更新API密钥权限成功，密钥ID：{}", keyId);

        return convertToDTO(apiKey);
    }

    @Override
    @Transactional
    public ApiKeyDTO rotateApiKey(Long keyId) {
        ApiKey apiKey = apiKeyMapper.selectById(keyId.intValue());
        if (apiKey == null) {
            throw new RuntimeException("API密钥不存在：" + keyId);
        }

        if (STATUS_REVOKED.equals(apiKey.getStatus())) {
            throw new RuntimeException("无法轮换已撤销的密钥");
        }

        String newSecretKey = generateSecretKey();
        String encryptedSecretKey = encryptSecretKey(newSecretKey);

        apiKey.setSecretKey(encryptedSecretKey);
        apiKey.setLastRotatedAt(LocalDateTime.now());
        apiKey.setUpdatedAt(LocalDateTime.now());

        apiKeyMapper.updateById(apiKey);
        log.info("轮换API密钥成功，密钥ID：{}", keyId);

        ApiKeyDTO dto = convertToDTO(apiKey);
        dto.setSecretKey(newSecretKey);
        return dto;
    }

    @Override
    @Transactional
    public boolean revokeApiKey(Long keyId) {
        ApiKey apiKey = apiKeyMapper.selectById(keyId.intValue());
        if (apiKey == null) {
            return false;
        }

        apiKey.setStatus(STATUS_REVOKED);
        apiKey.setUpdatedAt(LocalDateTime.now());
        int result = apiKeyMapper.updateById(apiKey);
        log.info("撤销API密钥成功，密钥ID：{}", keyId);
        return result > 0;
    }

    @Override
    public boolean validateApiKey(String accessKey, String secretKey) {
        if (accessKey == null || secretKey == null) {
            return false;
        }

        LambdaQueryWrapper<ApiKey> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(ApiKey::getAccessKey, accessKey);
        ApiKey apiKey = apiKeyMapper.selectOne(queryWrapper);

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
        if (!encryptedSecretKey.equals(apiKey.getSecretKey())) {
            return false;
        }

        apiKey.setLastCallAt(LocalDateTime.now());
        apiKey.setTotalCalls(apiKey.getTotalCalls() + 1);
        apiKeyMapper.updateById(apiKey);

        return true;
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
