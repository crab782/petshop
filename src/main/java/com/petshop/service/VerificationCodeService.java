package com.petshop.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.entity.VerificationCode;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.VerificationCodeMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;

@Slf4j
@Service
public class VerificationCodeService {

    @Autowired
    private VerificationCodeMapper verificationCodeMapper;

    private static final String CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private static final Random RANDOM = new Random();

    public VerificationCode findById(Integer id) {
        return verificationCodeMapper.selectById(id);
    }

    public VerificationCode findByOrderId(Integer orderId) {
        return verificationCodeMapper.selectByOrderId(orderId);
    }

    public VerificationCode findByCode(String code) {
        return verificationCodeMapper.selectByCode(code);
    }

    public List<VerificationCode> findByUserIdAndStatus(Integer userId, String status) {
        return verificationCodeMapper.selectByUserIdAndStatus(userId, status);
    }

    public List<VerificationCode> findByMerchantIdAndStatus(Integer merchantId, String status) {
        return verificationCodeMapper.selectByMerchantIdAndStatus(merchantId, status);
    }

    @Transactional
    public VerificationCode generateCode(Integer orderId, String orderNo, Integer userId, 
                                         Integer merchantId, String verificationType, 
                                         LocalDateTime expiresAt) {
        log.info("Generating verification code for order: {}, user: {}, merchant: {}", 
                orderId, userId, merchantId);

        LambdaQueryWrapper<VerificationCode> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(VerificationCode::getOrderId, orderId);
        VerificationCode existing = verificationCodeMapper.selectOne(wrapper);
        
        if (existing != null) {
            log.warn("Verification code already exists for order: {}", orderId);
            return existing;
        }

        String code = generateUniqueCode();
        
        VerificationCode verificationCode = new VerificationCode();
        verificationCode.setOrderId(orderId);
        verificationCode.setOrderNo(orderNo);
        verificationCode.setUserId(userId);
        verificationCode.setMerchantId(merchantId);
        verificationCode.setCode(code);
        verificationCode.setStatus("pending");
        verificationCode.setVerificationType(verificationType != null ? verificationType : "pickup");
        verificationCode.setExpiresAt(expiresAt);

        verificationCodeMapper.insert(verificationCode);
        log.info("Verification code generated successfully: {} for order: {}", code, orderId);

        return verificationCode;
    }

    @Transactional
    public VerificationCode verifyCode(Integer codeId, String code, Integer verifierId, String remark) {
        log.info("Verifying code: {} by verifier: {}", code, verifierId);

        VerificationCode verificationCode;
        if (codeId != null) {
            verificationCode = verificationCodeMapper.selectById(codeId);
        } else {
            verificationCode = findByCode(code);
        }

        if (verificationCode == null) {
            log.error("Verification code not found: {}", code);
            throw new ResourceNotFoundException("Verification code not found");
        }

        if ("verified".equals(verificationCode.getStatus())) {
            log.warn("Verification code already verified: {}", code);
            throw new BadRequestException("Verification code already verified");
        }

        if ("cancelled".equals(verificationCode.getStatus())) {
            log.warn("Verification code cancelled: {}", code);
            throw new BadRequestException("Verification code cancelled");
        }

        if (verificationCode.getExpiresAt() != null && 
            LocalDateTime.now().isAfter(verificationCode.getExpiresAt())) {
            log.warn("Verification code expired: {}", code);
            verificationCode.setStatus("expired");
            verificationCodeMapper.updateById(verificationCode);
            throw new BadRequestException("Verification code expired");
        }

        verificationCode.setStatus("verified");
        verificationCode.setVerifiedAt(LocalDateTime.now());
        verificationCode.setVerifiedBy(verifierId);
        verificationCode.setVerificationRemark(remark);
        
        verificationCodeMapper.updateById(verificationCode);
        log.info("Verification code verified successfully: {}", code);

        return verificationCode;
    }

    @Transactional
    public void cancelCode(Integer codeId) {
        log.info("Cancelling verification code: {}", codeId);

        VerificationCode verificationCode = verificationCodeMapper.selectById(codeId);
        if (verificationCode == null) {
            throw new ResourceNotFoundException("Verification code not found");
        }

        if ("verified".equals(verificationCode.getStatus())) {
            throw new BadRequestException("Cannot cancel verified code");
        }

        verificationCode.setStatus("cancelled");
        verificationCodeMapper.updateById(verificationCode);
        log.info("Verification code cancelled: {}", codeId);
    }

    @Transactional
    public void expireCodes(LocalDateTime expireTime) {
        log.info("Expiring verification codes before: {}", expireTime);

        LambdaQueryWrapper<VerificationCode> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(VerificationCode::getStatus, "pending")
               .lt(VerificationCode::getExpiresAt, expireTime);
        
        List<VerificationCode> codes = verificationCodeMapper.selectList(wrapper);
        for (VerificationCode code : codes) {
            code.setStatus("expired");
            verificationCodeMapper.updateById(code);
        }

        log.info("Expired {} verification codes", codes.size());
    }

    public Map<String, Object> getCodeStatus(Integer orderId) {
        VerificationCode code = findByOrderId(orderId);
        if (code == null) {
            throw new ResourceNotFoundException("Verification code not found for order: " + orderId);
        }

        Map<String, Object> result = new HashMap<>();
        result.put("code", code.getCode());
        result.put("status", code.getStatus());
        result.put("verificationType", code.getVerificationType());
        result.put("expiresAt", code.getExpiresAt());
        result.put("verifiedAt", code.getVerifiedAt());
        result.put("verificationRemark", code.getVerificationRemark());
        
        return result;
    }

    public boolean isCodeValid(String code) {
        VerificationCode verificationCode = findByCode(code);
        if (verificationCode == null) {
            return false;
        }

        if (!"pending".equals(verificationCode.getStatus())) {
            return false;
        }

        if (verificationCode.getExpiresAt() != null && 
            LocalDateTime.now().isAfter(verificationCode.getExpiresAt())) {
            return false;
        }

        return true;
    }

    private String generateUniqueCode() {
        StringBuilder code = new StringBuilder("PET-");
        for (int i = 0; i < 8; i++) {
            code.append(CODE_CHARS.charAt(RANDOM.nextInt(CODE_CHARS.length())));
        }
        
        String codeStr = code.toString();
        LambdaQueryWrapper<VerificationCode> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(VerificationCode::getCode, codeStr);
        
        int attempts = 0;
        while (verificationCodeMapper.selectCount(wrapper) > 0 && attempts < 10) {
            code = new StringBuilder("PET-");
            for (int i = 0; i < 8; i++) {
                code.append(CODE_CHARS.charAt(RANDOM.nextInt(CODE_CHARS.length())));
            }
            codeStr = code.toString();
            wrapper = new LambdaQueryWrapper<>();
            wrapper.eq(VerificationCode::getCode, codeStr);
            attempts++;
        }

        if (attempts >= 10) {
            log.error("Failed to generate unique verification code after 10 attempts");
            throw new RuntimeException("Failed to generate unique verification code");
        }

        return codeStr;
    }

    public String generateCodeString() {
        return generateUniqueCode();
    }
}
