package com.petshop.merchant.lifecycle.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.merchant.lifecycle.dto.*;
import com.petshop.merchant.lifecycle.entity.MerchantKYC;

import java.util.Map;

/**
 * 商户 KYC 认证服务接口
 * 提供商户实名认证相关服务
 *
 * @author Petshop
 * @since 2026-05-07
 */
public interface MerchantKYCService {

    /**
     * 身份证 OCR 识别
     * 通过图片识别提取身份证信息
     *
     * @param request OCR 识别请求参数
     * @return 识别结果（包含姓名、身份证号等）
     */
    Map<String, String> idCardOCR(IDCardOCRRequest request);

    /**
     * 人脸识别比对
     * 比对人脸照片与身份证照片是否匹配
     *
     * @param request 人脸识别请求参数
     * @return 识别结果（包含相似度、是否通过等）
     */
    Map<String, Object> faceRecognition(FaceRecognitionRequest request);

    /**
     * 提交 KYC 认证申请
     *
     * @param request KYC 认证提交请求参数
     * @return 创建的 KYC 认证记录
     */
    MerchantKYC submitKYC(MerchantKYCRequest request);

    /**
     * 根据 ID 查询 KYC 认证详情
     *
     * @param id KYC 认证 ID
     * @return KYC 认证数据传输对象
     */
    MerchantKYCDTO getKYCById(Integer id);

    /**
     * 根据商户 ID 查询 KYC 认证列表
     *
     * @param merchantId 商户 ID
     * @return KYC 认证数据传输对象列表
     */
    java.util.List<MerchantKYCDTO> getKYCByMerchantId(Integer merchantId);

    /**
     * 审核 KYC 认证
     *
     * @param id      KYC 认证 ID
     * @param request 审核请求参数
     * @return 审核后的 KYC 认证数据传输对象
     */
    MerchantKYCDTO reviewKYC(Integer id, KYCReviewRequest request);

    /**
     * 获取 KYC 认证列表（分页）
     *
     * @param pageNum   页码
     * @param pageSize  每页大小
     * @param status    状态筛选
     * @param kycType   认证类型筛选
     * @return 分页结果
     */
    Page<MerchantKYCDTO> getKYCList(int pageNum, int pageSize, String status, String kycType);
}
