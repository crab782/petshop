package com.petshop.security.api;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.InvalidKeyException;
import java.security.NoSuchAlgorithmException;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.Base64;
import java.util.Formatter;

/**
 * API 签名工具类
 * 使用 HMAC-SHA256 算法生成和验证签名
 */
@Slf4j
@Component
public class ApiSignatureUtil {

    private static final String HMAC_SHA256_ALGORITHM = "HmacSHA256";
    private static final long TIMESTAMP_TOLERANCE_MILLIS = 5 * 60 * 1000;

    /**
     * 生成签名
     *
     * @param secretKey 密钥
     * @param timestamp 时间戳
     * @param nonce 随机数
     * @param method HTTP 方法
     * @param path 请求路径
     * @param body 请求体
     * @return 签名（Base64 编码）
     */
    public String generateSignature(String secretKey, long timestamp, String nonce,
                                     String method, String path, String body) {
        try {
            String stringToSign = buildStringToSign(timestamp, nonce, method, path, body);
            Mac sha256_HMAC = Mac.getInstance(HMAC_SHA256_ALGORITHM);
            SecretKeySpec secret_key = new SecretKeySpec(secretKey.getBytes(StandardCharsets.UTF_8), HMAC_SHA256_ALGORITHM);
            sha256_HMAC.init(secret_key);
            byte[] hash = sha256_HMAC.doFinal(stringToSign.getBytes(StandardCharsets.UTF_8));
            return Base64.getEncoder().encodeToString(hash);
        } catch (NoSuchAlgorithmException | InvalidKeyException e) {
            log.error("生成签名失败", e);
            throw new RuntimeException("生成签名失败", e);
        }
    }

    /**
     * 验证签名
     *
     * @param secretKey 密钥
     * @param timestamp 时间戳
     * @param nonce 随机数
     * @param method HTTP 方法
     * @param path 请求路径
     * @param body 请求体
     * @param signature 签名
     * @return 签名有效返回 true
     */
    public boolean verifySignature(String secretKey, long timestamp, String nonce,
                                    String method, String path, String body, String signature) {
        try {
            String expectedSignature = generateSignature(secretKey, timestamp, nonce, method, path, body);
            return expectedSignature.equals(signature);
        } catch (Exception e) {
            log.error("验证签名失败", e);
            return false;
        }
    }

    /**
     * 验证时间戳（防重放攻击）
     *
     * @param timestamp 时间戳
     * @return 时间戳有效返回 true
     */
    public boolean validateTimestamp(long timestamp) {
        long currentTime = System.currentTimeMillis();
        long diff = Math.abs(currentTime - timestamp);
        boolean valid = diff <= TIMESTAMP_TOLERANCE_MILLIS;
        
        if (!valid) {
            log.warn("时间戳超限，请求时间：{}, 当前时间：{}, 差值：{}ms", 
                    timestamp, currentTime, diff);
        }
        
        return valid;
    }

    /**
     * 验证随机数（防重放攻击）
     * 需要配合 Redis 等缓存实现
     *
     * @param nonce 随机数
     * @param cacheKey 缓存键前缀
     * @param redisTemplate Redis 模板
     * @return 随机数未使用过返回 true
     */
    public boolean validateNonce(String nonce, String cacheKey, 
                                  org.springframework.data.redis.core.RedisTemplate<String, Object> redisTemplate) {
        String key = cacheKey + ":nonce:" + nonce;
        Boolean absent = redisTemplate.opsForValue().setIfAbsent(key, "1", TIMESTAMP_TOLERANCE_MILLIS, java.util.concurrent.TimeUnit.MILLISECONDS);
        return Boolean.TRUE.equals(absent);
    }

    /**
     * 将时间戳转换为 LocalDateTime
     */
    public LocalDateTime timestampToLocalDateTime(long timestamp) {
        return Instant.ofEpochMilli(timestamp)
                .atZone(ZoneId.systemDefault())
                .toLocalDateTime();
    }

    private String buildStringToSign(long timestamp, String nonce, String method, String path, String body) {
        StringBuilder sb = new StringBuilder();
        sb.append(method.toUpperCase()).append("\n");
        sb.append(timestamp).append("\n");
        sb.append(nonce).append("\n");
        sb.append(path).append("\n");
        if (body != null && !body.isEmpty()) {
            sb.append(body);
        }
        return sb.toString();
    }

    private String toHexString(byte[] bytes) {
        Formatter formatter = new Formatter();
        for (byte b : bytes) {
            formatter.format("%02x", b);
        }
        String result = formatter.toString();
        formatter.close();
        return result;
    }
}
