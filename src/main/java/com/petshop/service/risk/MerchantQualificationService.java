package com.petshop.service.risk;

import com.petshop.dto.request.QualificationAuditRequest;
import com.petshop.dto.risk.QualificationAuditDTO;
import com.petshop.dto.risk.QualificationStatisticsDTO;
import com.petshop.dto.response.PageResult;
import com.petshop.entity.risk.MerchantQualification;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

/**
 * 商家资质服务接口
 */
public interface MerchantQualificationService {
    
    /**
     * 创建资质记录
     */
    void createQualification(MerchantQualification qualification);
    
    /**
     * 更新资质记录
     */
    void updateQualification(MerchantQualification qualification);
    
    /**
     * 删除资质记录
     */
    void deleteQualification(Long id);
    
    /**
     * 分页查询资质记录
     */
    PageResult<MerchantQualification> getPage(QualificationAuditDTO request);
    
    /**
     * 根据 ID 查询资质记录
     */
    MerchantQualification getById(Long id);
    
    /**
     * 审核资质
     */
    void auditQualification(QualificationAuditRequest request);

    /**
     * 审核资质
     */
    void auditQualification(Long id, String auditResult, String auditOpinion, Long auditorId);

    /**
     * 获取待审核资质列表
     */
    List<MerchantQualification> getPendingQualifications(Integer limit);

    /**
     * 获取即将到期资质列表
     */
    List<MerchantQualification> getExpiringQualifications(LocalDate startDate, LocalDate endDate);

    /**
     * 统计资质数量
     */
    QualificationStatisticsDTO getStatistics();

    /**
     * 获取资质审核列表
     */
    PageResult<MerchantQualification> getAuditList(Integer page, Integer size, String qualificationType, String auditStatus, Long merchantId, String startTime, String endTime);

    /**
     * 获取资质详情
     */
    MerchantQualification getDetail(Long id);

    /**
     * 获取资质到期提醒列表
     */
    PageResult<MerchantQualification> getExpiringList(Integer page, Integer size, Integer days);

    /**
     * 获取已过期资质列表
     */
    PageResult<MerchantQualification> getExpiredList(Integer page, Integer size, Long merchantId);

    /**
     * 获取虚假资质列表
     */
    PageResult<MerchantQualification> getFakeList(Integer page, Integer size, Long merchantId, String startTime, String endTime);

    /**
     * 标记虚假资质
     */
    void markFakeQualification(Long id, String reason, String remark);

    /**
     * 取消虚假资质标记
     */
    void cancelFakeQualification(Long id, String reason);

    /**
     * 获取资质统计
     */
    Map<String, Object> getStatistics(String startTime, String endTime);

    /**
     * 批量审核资质
     */
    void batchAuditQualification(List<Long> ids, String auditResult, String auditRemark);

    /**
     * 发送到期提醒通知
     */
    void sendExpireNotice(Long id);
}
