package com.petshop.service.risk;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.risk.ImageAuditDTO;
import com.petshop.dto.risk.ImageAuditRequest;
import com.petshop.entity.risk.RiskImageAudit;

import java.util.List;
import java.util.Map;

/**
 * 图片 AI 审核服务接口
 * 负责图片 AI 审核记录管理、AI 审核、人工复审等功能
 *
 * @author PetShop
 * @since 2026-04-26
 */
public interface ImageAuditService {

    /**
     * 创建图片审核记录
     *
     * @param request 创建请求
     * @return 图片审核记录实体
     */
    RiskImageAudit create(ImageAuditRequest.CreateRequest request);

    /**
     * 更新图片审核记录
     *
     * @param request 更新请求
     * @return 图片审核记录实体
     */
    RiskImageAudit update(ImageAuditRequest.UpdateRequest request);

    /**
     * 删除图片审核记录
     *
     * @param id 图片审核记录 ID
     */
    void delete(Long id);

    /**
     * 批量操作图片审核记录
     *
     * @param request 批量操作请求
     */
    void batchOperation(ImageAuditRequest.BatchOperationRequest request);

    /**
     * 根据 ID 查询图片审核记录
     *
     * @param id 图片审核记录 ID
     * @return 图片审核记录实体
     */
    RiskImageAudit getById(Long id);

    /**
     * 分页查询图片审核记录
     *
     * @param request 查询请求
     * @return 分页结果
     */
    Page<RiskImageAudit> getPage(ImageAuditRequest request);

    /**
     * 获取所有图片审核记录
     *
     * @return 图片审核记录列表
     */
    List<RiskImageAudit> getAll();

    /**
     * 按审核结果查询
     *
     * @param auditResult 审核结果
     * @return 图片审核记录列表
     */
    List<RiskImageAudit> getByAuditResult(String auditResult);

    /**
     * 按状态查询
     *
     * @param status 状态
     * @return 图片审核记录列表
     */
    List<RiskImageAudit> getByStatus(String status);

    /**
     * 按图片类型查询
     *
     * @param imageType 图片类型
     * @return 图片审核记录列表
     */
    List<RiskImageAudit> getByImageType(String imageType);

    /**
     * 按实体 ID 和类型查询
     *
     * @param imageType 图片类型
     * @param entityId 实体 ID
     * @return 图片审核记录列表
     */
    List<RiskImageAudit> getByEntity(String imageType, Integer entityId);

    /**
     * 根据图片 URL 查询
     *
     * @param imageUrl 图片 URL
     * @return 图片审核记录
     */
    RiskImageAudit getByImageUrl(String imageUrl);

    /**
     * 获取待审核的图片
     *
     * @return 待审核图片列表
     */
    List<RiskImageAudit> getPending();

    /**
     * 获取需要人工复审的图片
     *
     * @return 需要人工复审的图片列表
     */
    List<RiskImageAudit> getNeedsManualReview();

    /**
     * 人工复审
     *
     * @param request 人工复审请求
     * @return 图片审核记录实体
     */
    RiskImageAudit manualReview(ImageAuditRequest.ManualReviewRequest request);

    /**
     * 添加到黑名单
     *
     * @param request 添加到黑名单请求
     */
    void addToBlacklist(ImageAuditRequest.AddToBlacklistRequest request);

    /**
     * 从黑名单移除
     *
     * @param id 图片审核记录 ID
     */
    void removeFromBlacklist(Long id);

    /**
     * 检查图片是否在黑名单中
     *
     * @param imageUrl 图片 URL
     * @return true-在黑名单中，false-不在黑名单中
     */
    boolean isBlacklisted(String imageUrl);

    /**
     * 统计各审核结果的图片数量
     *
     * @return 审核结果和数量映射
     */
    List<Map<String, Object>> countByAuditResult();

    /**
     * 统计各状态的图片数量
     *
     * @return 状态和数量映射
     */
    List<Map<String, Object>> countByStatus();

    /**
     * 统计各图片类型的数量
     *
     * @return 图片类型和数量映射
     */
    List<Map<String, Object>> countByImageType();

    /**
     * 统计黑名单图片数量
     *
     * @return 黑名单图片数量
     */
    Long countBlacklisted();

    /**
     * 统计总数
     *
     * @return 总数量
     */
    Long countTotal();

    /**
     * 模拟 AI 审核（用于测试）
     *
     * @param id 图片审核记录 ID
     * @return 审核后的图片审核记录
     */
    RiskImageAudit simulateAiAudit(Long id);
}
