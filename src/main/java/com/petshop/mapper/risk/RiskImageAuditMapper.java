package com.petshop.mapper.risk;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.risk.RiskImageAudit;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;
import java.util.Map;

/**
 * 图片 AI 审核 Mapper 接口
 * 用于图片 AI 审核记录的管理和查询
 * 
 * @author PetShop
 * @since 2026-04-26
 */
@Mapper
@Tag(name = "图片 AI 审核 Mapper", description = "用于图片 AI 审核记录的管理和查询")
public interface RiskImageAuditMapper extends BaseMapper<RiskImageAudit> {

    /**
     * 按审核结果统计图片数量
     * 
     * @param auditResult 审核结果
     * @return 图片数量
     */
    @Select("SELECT COUNT(*) FROM risk_image_audit WHERE audit_result = #{auditResult}")
    Long countByAuditResult(@Param("auditResult") String auditResult);

    /**
     * 按状态统计图片数量
     * 
     * @param status 状态
     * @return 图片数量
     */
    @Select("SELECT COUNT(*) FROM risk_image_audit WHERE status = #{status}")
    Long countByStatus(@Param("status") String status);

    /**
     * 按图片类型统计图片数量
     * 
     * @param imageType 图片类型
     * @return 图片数量
     */
    @Select("SELECT COUNT(*) FROM risk_image_audit WHERE image_type = #{imageType}")
    Long countByImageType(@Param("imageType") String imageType);

    /**
     * 按审核来源统计图片数量
     * 
     * @param auditSource 审核来源
     * @return 图片数量
     */
    @Select("SELECT COUNT(*) FROM risk_image_audit WHERE audit_source = #{auditSource}")
    Long countByAuditSource(@Param("auditSource") String auditSource);

    /**
     * 统计黑名单图片数量
     * 
     * @return 黑名单图片数量
     */
    @Select("SELECT COUNT(*) FROM risk_image_audit WHERE blacklisted = TRUE")
    Long countBlacklisted();

    /**
     * 按分类统计审核结果
     * 
     * @return 分类和数量映射
     */
    @Select("SELECT image_type, COUNT(*) as count FROM risk_image_audit GROUP BY image_type")
    List<Map<String, Object>> groupByImageType();

    /**
     * 按审核结果统计
     * 
     * @return 审核结果和数量映射
     */
    @Select("SELECT audit_result, COUNT(*) as count FROM risk_image_audit GROUP BY audit_result")
    List<Map<String, Object>> groupByAuditResult();

    /**
     * 按状态统计
     * 
     * @return 状态和数量映射
     */
    @Select("SELECT status, COUNT(*) as count FROM risk_image_audit GROUP BY status")
    List<Map<String, Object>> groupByStatus();

    /**
     * 查询待审核的图片
     * 
     * @return 待审核图片列表
     */
    @Select("SELECT * FROM risk_image_audit WHERE status = 'pending' ORDER BY created_at ASC")
    List<RiskImageAudit> selectPending();

    /**
     * 查询需要人工复审的图片
     * 
     * @return 需要人工复审的图片列表
     */
    @Select("SELECT * FROM risk_image_audit WHERE audit_result = 'reviewing' ORDER BY created_at ASC")
    List<RiskImageAudit> selectNeedsManualReview();

    /**
     * 根据图片 URL 查询
     * 
     * @param imageUrl 图片 URL
     * @return 图片审核记录
     */
    @Select("SELECT * FROM risk_image_audit WHERE image_url = #{imageUrl} ORDER BY created_at DESC LIMIT 1")
    RiskImageAudit selectByImageUrl(@Param("imageUrl") String imageUrl);

    /**
     * 根据实体 ID 和类型查询
     * 
     * @param entityType 实体类型
     * @param entityId 实体 ID
     * @return 图片审核记录列表
     */
    @Select("SELECT * FROM risk_image_audit WHERE image_type = #{entityType} AND entity_id = #{entityId} ORDER BY created_at DESC")
    List<RiskImageAudit> selectByEntity(@Param("entityType") String entityType, @Param("entityId") Integer entityId);
}
