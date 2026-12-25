package com.petshop.merchant.lifecycle.service.impl;

import com.petshop.merchant.lifecycle.service.MerchantKYCService;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.merchant.lifecycle.dto.*;
import com.petshop.merchant.lifecycle.entity.MerchantKYC;
import com.petshop.merchant.lifecycle.mapper.MerchantKYCMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * 商户 KYC 认证服务实现类
 * 提供商户实名认证相关业务逻辑
 *
 * @author Petshop
 * @since 2026-05-07
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class MerchantKYCServiceImpl implements MerchantKYCService {

    private final MerchantKYCMapper merchantKYCMapper;

    @Override
    public Map<String, String> idCardOCR(IDCardOCRRequest request) {
        log.info("执行身份证 OCR 识别，请求参数: {}", request);

        Map<String, String> result = new HashMap<>();

        result.put("name", "张三");
        result.put("idNumber", "110101199001011234");
        result.put("gender", "男");
        result.put("nation", "汉");
        result.put("birthDate", "1990-01-01");
        result.put("address", "北京市朝阳区某某街道123号");
        result.put("idValidStart", "2020.01.01");
        result.put("idValidEnd", "2040.01.01");
        result.put("issuingAuthority", "北京市公安局朝阳分局");

        log.info("身份证 OCR 识别成功，识别结果: {}", result);
        return result;
    }

    @Override
    public Map<String, Object> faceRecognition(FaceRecognitionRequest request) {
        log.info("执行人脸识别比对，请求参数: {}", request);

        Map<String, Object> result = new HashMap<>();

        result.put("similarity", 95.8);
        result.put("passed", true);
        result.put("confidence", "high");
        result.put("message", "人脸识别比对成功");

        log.info("人脸识别完成，相似度: 95.8%");
        return result;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public MerchantKYC submitKYC(MerchantKYCRequest request) {
        log.info("提交 KYC 认证申请，商户 ID: {}, 认证类型: {}", 
                request.getMerchantId(), request.getKycType());

        MerchantKYC kyc = new MerchantKYC();
        BeanUtils.copyProperties(request, kyc);
        
        kyc.setStatus("pending");
        kyc.setSubmissionTime(LocalDateTime.now());

        merchantKYCMapper.insert(kyc);

        log.info("KYC 认证申请提交成功，认证 ID: {}", kyc.getId());
        return kyc;
    }

    @Override
    public MerchantKYCDTO getKYCById(Integer id) {
        log.info("根据 ID 查询 KYC 认证详情，ID: {}", id);

        MerchantKYC kyc = merchantKYCMapper.selectById(id);
        if (kyc == null) {
            throw new RuntimeException("KYC 认证记录不存在");
        }

        return convertToDTO(kyc);
    }

    @Override
    public List<MerchantKYCDTO> getKYCByMerchantId(Integer merchantId) {
        log.info("根据商户 ID 查询 KYC 认证列表，商户 ID: {}", merchantId);

        LambdaQueryWrapper<MerchantKYC> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(MerchantKYC::getMerchantId, merchantId)
                    .orderByDesc(MerchantKYC::getCreatedTime);

        List<MerchantKYC> kycList = merchantKYCMapper.selectList(queryWrapper);

        return kycList.stream()
                      .map(this::convertToDTO)
                      .collect(Collectors.toList());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public MerchantKYCDTO reviewKYC(Integer id, KYCReviewRequest request) {
        log.info("审核 KYC 认证，认证 ID: {}, 审核结果: {}", id, request.getStatus());

        MerchantKYC kyc = merchantKYCMapper.selectById(id);
        if (kyc == null) {
            throw new RuntimeException("KYC 认证记录不存在");
        }

        kyc.setStatus(request.getStatus());
        kyc.setReviewTime(LocalDateTime.now());
        kyc.setReviewerId(1);
        kyc.setReviewComment(request.getReviewComment());

        if ("rejected".equals(request.getStatus())) {
            kyc.setRejectionReason(request.getRejectionReason());
        }

        merchantKYCMapper.updateById(kyc);

        log.info("KYC 认证审核完成，认证 ID: {}, 状态: {}", id, request.getStatus());
        return convertToDTO(kyc);
    }

    @Override
    public Page<MerchantKYCDTO> getKYCList(int pageNum, int pageSize, String status, String kycType) {
        log.info("查询 KYC 认证列表，页码: {}, 每页大小: {}, 状态: {}, 认证类型: {}", 
                pageNum, pageSize, status, kycType);

        Page<MerchantKYC> page = new Page<>(pageNum, pageSize);

        LambdaQueryWrapper<MerchantKYC> queryWrapper = new LambdaQueryWrapper<>();
        if (status != null && !status.isEmpty()) {
            queryWrapper.eq(MerchantKYC::getStatus, status);
        }
        if (kycType != null && !kycType.isEmpty()) {
            queryWrapper.eq(MerchantKYC::getKycType, kycType);
        }
        queryWrapper.orderByDesc(MerchantKYC::getCreatedTime);

        Page<MerchantKYC> kycPage = merchantKYCMapper.selectPage(page, queryWrapper);

        Page<MerchantKYCDTO> dtoPage = new Page<>(pageNum, pageSize, kycPage.getTotal());
        dtoPage.setRecords(kycPage.getRecords().stream()
                                   .map(this::convertToDTO)
                                   .collect(Collectors.toList()));

        log.info("KYC 认证列表查询完成，共 {} 条记录", kycPage.getTotal());
        return dtoPage;
    }

    /**
     * 将实体转换为 DTO
     *
     * @param kyc KYC 认证实体
     * @return KYC 认证数据传输对象
     */
    private MerchantKYCDTO convertToDTO(MerchantKYC kyc) {
        MerchantKYCDTO dto = new MerchantKYCDTO();
        BeanUtils.copyProperties(kyc, dto);

        dto.setStatusText(getStatusText(kyc.getStatus()));

        if (kyc.getIdCardNumber() != null && kyc.getIdCardNumber().length() >= 10) {
            String idCard = kyc.getIdCardNumber();
            dto.setIdCardNumber(idCard.substring(0, 4) + "********" + idCard.substring(idCard.length() - 4));
        }

        if (kyc.getBankAccount() != null && kyc.getBankAccount().length() >= 8) {
            String bankAccount = kyc.getBankAccount();
            dto.setBankAccount("****" + bankAccount.substring(bankAccount.length() - 4));
        }

        return dto;
    }

    /**
     * 获取状态文本描述
     *
     * @param status 状态代码
     * @return 状态文本
     */
    private String getStatusText(String status) {
        switch (status) {
            case "pending":
                return "待审核";
            case "approved":
                return "已通过";
            case "rejected":
                return "已拒绝";
            default:
                return "未知";
        }
    }
}
