package com.petshop.merchant.lifecycle.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.merchant.lifecycle.dto.MerchantQualificationDTO;
import com.petshop.merchant.lifecycle.dto.MerchantQualificationRequest;
import com.petshop.merchant.lifecycle.dto.QualificationReviewRequest;
import com.petshop.merchant.lifecycle.entity.MerchantQualification;

import java.util.List;

/**
 * 商户资质服务接口
 * 
 * 提供商户资质管理的核心业务操作，包括上传、OCR识别、提交、审核等功能。
 */
public interface MerchantQualificationService extends IService<MerchantQualification> {

    /**
     * 上传资质文件
     * 
     * @param merchantId 商户ID
     * @param fileUrl 文件URL
     * @param qualificationType 资质类型
     * @return 资质信息
     */
    MerchantQualificationDTO uploadQualification(Long merchantId, String fileUrl, String qualificationType);

    /**
     * OCR识别资质文件
     * 
     * @param qualificationId 资质ID
     * @return 识别结果（JSON格式）
     */
    String ocrRecognition(Long qualificationId);

    /**
     * 提交资质审核
     * 
     * @param request 资质请求
     * @return 资质信息
     */
    MerchantQualificationDTO submitQualification(MerchantQualificationRequest request);

    /**
     * 审核资质
     * 
     * @param request 审核请求
     * @return 审核后的资质信息
     */
    MerchantQualificationDTO reviewQualification(QualificationReviewRequest request);

    /**
     * 获取商户资质列表
     * 
     * @param merchantId 商户ID
     * @param status 状态（可选）
     * @return 资质列表
     */
    List<MerchantQualificationDTO> getQualificationList(Long merchantId, String status);

    /**
     * 获取即将到期的资质
     * 
     * @param days 天数（查询多少天内到期的资质）
     * @return 即将到期的资质列表
     */
    List<MerchantQualificationDTO> getExpiringQualifications(Integer days);

    /**
     * 根据ID查询资质详情
     * 
     * @param id 资质ID
     * @return 资质信息
     */
    MerchantQualificationDTO getQualificationById(Long id);

    /**
     * 根据商户ID和资质类型查询已审核通过的资质
     * 
     * @param merchantId 商户ID
     * @param qualificationType 资质类型
     * @return 资质信息
     */
    MerchantQualificationDTO getApprovedQualification(Long merchantId, String qualificationType);
}
