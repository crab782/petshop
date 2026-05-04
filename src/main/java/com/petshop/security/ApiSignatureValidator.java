package com.petshop.security;

import com.petshop.entity.api.ApiKey;
import com.petshop.service.api.ApiKeyService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.InvalidKeyException;
import java.security.NoSuchAlgorithmException;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.Base64;

@Component
public class ApiSignatureValidator {

    private static final Logger logger = LoggerFactory.getLogger(ApiSignatureValidator.class);
    private static final String HMAC_SHA256 = "HmacSHA256";
    private static final long TIMESTAMP_TOLERANCE_SECONDS = 300;

    @Autowired
    private ApiKeyService apiKeyService;

    public String generateSignature(String accessKey, String secretKey, String timestamp, String nonce, String requestBody) {
        try {
            String data = buildSignatureData(accessKey, timestamp, nonce, requestBody);
            Mac mac = Mac.getInstance(HMAC_SHA256);
            SecretKeySpec secretKeySpec = new SecretKeySpec(secretKey.getBytes(StandardCharsets.UTF_8), HMAC_SHA256);
            mac.init(secretKeySpec);
            byte[] hmacBytes = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
            return Base64.getEncoder().encodeToString(hmacBytes);
        } catch (NoSuchAlgorithmException | InvalidKeyException e) {
            logger.error("生成签名失败: {}", e.getMessage(), e);
            throw new RuntimeException("生成签名失败", e);
        }
    }

    public boolean validateSignature(String accessKey, String timestamp, String nonce, String requestBody, String signature) {
        if (accessKey == null || timestamp == null || nonce == null || signature == null) {
            logger.warn("签名验证失败: 缺少必要参数");
            return false;
        }

        if (!validateTimestamp(timestamp)) {
            logger.warn("签名验证失败: 时间戳过期或无效, accessKey={}, timestamp={}", accessKey, timestamp);
            return false;
        }

        ApiKey apiKey = apiKeyService.lambdaQuery()
                .eq(ApiKey::getAccessKey, accessKey)
                .eq(ApiKey::getStatus, "active")
                .one();

        if (apiKey == null) {
            logger.warn("签名验证失败: AccessKey不存在或已禁用, accessKey={}", accessKey);
            return false;
        }

        if (apiKey.getExpiresAt() != null && apiKey.getExpiresAt().isBefore(LocalDateTime.now())) {
            logger.warn("签名验证失败: API Key已过期, accessKey={}, expiresAt={}", accessKey, apiKey.getExpiresAt());
            return false;
        }

        String expectedSignature = generateSignature(accessKey, apiKey.getSecretKey(), timestamp, nonce, requestBody != null ? requestBody : "");

        boolean isValid = signature.equals(expectedSignature);
        if (!isValid) {
            logger.warn("签名验证失败: 签名不匹配, accessKey={}", accessKey);
        }

        return isValid;
    }

    public ApiKey validateAndGetApiKey(String accessKey, String timestamp, String nonce, String requestBody, String signature) {
        if (!validateSignature(accessKey, timestamp, nonce, requestBody, signature)) {
            return null;
        }

        return apiKeyService.lambdaQuery()
                .eq(ApiKey::getAccessKey, accessKey)
                .eq(ApiKey::getStatus, "active")
                .one();
    }

    private boolean validateTimestamp(String timestamp) {
        try {
            long requestTime = Long.parseLong(timestamp);
            long currentTime = LocalDateTime.now().toEpochSecond(ZoneOffset.UTC);
            long diff = Math.abs(currentTime - requestTime);
            return diff <= TIMESTAMP_TOLERANCE_SECONDS;
        } catch (NumberFormatException e) {
            logger.warn("时间戳格式无效: {}", timestamp);
            return false;
        }
    }

    private String buildSignatureData(String accessKey, String timestamp, String nonce, String requestBody) {
        StringBuilder sb = new StringBuilder();
        sb.append(accessKey).append("\n");
        sb.append(timestamp).append("\n");
        sb.append(nonce).append("\n");
        if (requestBody != null && !requestBody.isEmpty()) {
            sb.append(requestBody);
        }
        return sb.toString();
    }
}
