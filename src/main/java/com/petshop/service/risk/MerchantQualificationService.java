package com.petshop.service.risk;

import com.petshop.dto.risk.QualificationAuditDTO;
import com.petshop.dto.risk.QualificationStatisticsDTO;
import com.petshop.dto.response.PageResult;
import com.petshop.entity.risk.MerchantQualification;

import java.time.LocalDate;
import java.util.List;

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
}
