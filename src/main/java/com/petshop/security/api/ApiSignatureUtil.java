package com.petshop.security.api;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.*;

@Slf4j
@Component
public class ApiSignatureUtil {

    private static final String SIGNATURE_ALGORITHM = "HmacSHA256";
    private static final long SIGNATURE_EXPIRE_TIME = 5 * 60 * 1000;

    private final Map<String, Long> usedNonces = new HashMap<>();
    private static final long NONCE_EXPIRE_TIME = 10 * 60 * 1000;

    public String generateSignature(String secretKey, String method, String path, 
                                     Map<String, String> params, String timestamp, String nonce) {
        try {
            String stringToSign = buildStringToSign(method, path, params, timestamp, nonce);
            
            Mac mac = Mac.getInstance(SIGNATURE_ALGORITHM);
            SecretKeySpec secretKeySpec = new SecretKeySpec(secretKey.getBytes(StandardCharsets.UTF_8), SIGNATURE_ALGORITHM);
            mac.init(secretKeySpec);
            
            byte[] hash = mac.doFinal(stringToSign.getBytes(StandardCharsets.UTF_8));
            return Base64.getEncoder().encodeToString(hash);
        } catch (Exception e) {
            log.error("Failed to generate signature", e);
            throw new RuntimeException("Failed to generate signature", e);
        }
    }

    public boolean verifySignature(String secretKey, String method, String path,
                                    Map<String, String> params, String timestamp, 
                                    String nonce, String signature) {
        try {
            if (!verifyTimestamp(timestamp)) {
                log.warn("Signature timestamp expired: {}", timestamp);
                return false;
            }

            if (!verifyNonce(nonce)) {
                log.warn("Signature nonce already used or expired: {}", nonce);
                return false;
            }

            String expectedSignature = generateSignature(secretKey, method, path, params, timestamp, nonce);
            
            boolean valid = MessageDigest.isEqual(
                    expectedSignature.getBytes(StandardCharsets.UTF_8),
                    signature.getBytes(StandardCharsets.UTF_8)
            );

            if (valid) {
                markNonceAsUsed(nonce);
            }

            return valid;
        } catch (Exception e) {
            log.error("Failed to verify signature", e);
            return false;
        }
    }

    private String buildStringToSign(String method, String path, 
                                      Map<String, String> params, String timestamp, String nonce) {
        StringBuilder sb = new StringBuilder();
        
        sb.append(method.toUpperCase()).append("\n");
        sb.append(path).append("\n");
        
        if (params != null && !params.isEmpty()) {
            List<String> sortedKeys = new ArrayList<>(params.keySet());
            Collections.sort(sortedKeys);
            
            for (String key : sortedKeys) {
                sb.append(key).append("=").append(params.get(key)).append("&");
            }
        }
        
        sb.append("\n");
        sb.append(timestamp).append("\n");
        sb.append(nonce);
        
        return sb.toString();
    }

    private boolean verifyTimestamp(String timestamp) {
        try {
            long requestTime = Long.parseLong(timestamp);
            long currentTime = System.currentTimeMillis();
            return Math.abs(currentTime - requestTime) <= SIGNATURE_EXPIRE_TIME;
        } catch (NumberFormatException e) {
            log.error("Invalid timestamp format: {}", timestamp);
            return false;
        }
    }

    private boolean verifyNonce(String nonce) {
        if (nonce == null || nonce.isEmpty()) {
            return false;
        }

        cleanExpiredNonces();

        return !usedNonces.containsKey(nonce);
    }

    private void markNonceAsUsed(String nonce) {
        usedNonces.put(nonce, System.currentTimeMillis());
    }

    private void cleanExpiredNonces() {
        long currentTime = System.currentTimeMillis();
        usedNonces.entrySet().removeIf(entry -> currentTime - entry.getValue() > NONCE_EXPIRE_TIME);
    }

    public String generateNonce() {
        return UUID.randomUUID().toString().replace("-", "");
    }

    public String generateTimestamp() {
        return String.valueOf(System.currentTimeMillis());
    }
}
