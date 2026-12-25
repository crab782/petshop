package com.petshop.merchant.lifecycle.service.impl;

import com.petshop.merchant.lifecycle.service.MerchantQualificationService;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.merchant.lifecycle.dto.MerchantQualificationDTO;
import com.petshop.merchant.lifecycle.dto.MerchantQualificationRequest;
import com.petshop.merchant.lifecycle.dto.QualificationReviewRequest;
import com.petshop.merchant.lifecycle.entity.MerchantQualification;
import java.util.List;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;

@Service
public class MerchantQualificationServiceImpl extends ServiceImpl<BaseMapper<MerchantQualification>, MerchantQualification> implements MerchantQualificationService {

    public MerchantQualificationServiceImpl() { super(); }

    @Override
    public MerchantQualificationDTO uploadQualification(Long merchantId, String fileUrl, String qualificationType) {
        return null;
    }

    @Override
    public String ocrRecognition(Long qualificationId) {
        return null;
    }

    @Override
    public MerchantQualificationDTO submitQualification(MerchantQualificationRequest request) {
        return null;
    }

    @Override
    public MerchantQualificationDTO reviewQualification(QualificationReviewRequest request) {
        return null;
    }

    @Override
    public List<MerchantQualificationDTO> getQualificationList(Long merchantId, String status) {
        return List.of();
    }

    @Override
    public List<MerchantQualificationDTO> getExpiringQualifications(Integer days) {
        return List.of();
    }

    @Override
    public MerchantQualificationDTO getQualificationById(Long id) {
        return null;
    }

    @Override
    public MerchantQualificationDTO getApprovedQualification(Long merchantId, String qualificationType) {
        return null;
    }

}