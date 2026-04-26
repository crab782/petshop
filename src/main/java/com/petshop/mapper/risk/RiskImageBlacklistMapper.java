package com.petshop.mapper.risk;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.risk.RiskImageBlacklist;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;
import java.util.Map;

/**
 * 图片审核黑名单 Mapper 接口
 * 用于图片审核黑名单的管理和查询
 * 
 * @author PetShop
 * @since 2026-04-26
 */
@Mapper
@Tag(name = "图片审核黑名单 Mapper", description = "用于图片审核黑名单的管理和查询")
public interface RiskImageBlacklistMapper extends BaseMapper<RiskImageBlacklist> {

    /**
     * 按黑名单类型统计数量
     * 
     * @param blacklistType 黑名单类型
     * @return 数量
     */
    @Select("SELECT COUNT(*) FROM risk_image_blacklist WHERE blacklist_type = #{blacklistType}")
    Long countByBlacklistType(@Param("blacklistType") String blacklistType);

    /**
     * 按状态统计数量
     * 
     * @param status 状态
     * @return 数量
     */
    @Select("SELECT COUNT(*) FROM risk_image_blacklist WHERE status = #{status}")
    Long countByStatus(@Param("status") String status);

    /**
     * 按实体类型统计数量
     * 
     * @param entityType 实体类型
     * @return 数量
     */
    @Select("SELECT COUNT(*) FROM risk_image_blacklist WHERE entity_type = #{entityType}")
    Long countByEntityType(@Param("entityType") String entityType);

    /**
     * 统计活跃的黑名单数量
     * 
     * @return 活跃的黑名单数量
     */
    @Select("SELECT COUNT(*) FROM risk_image_blacklist WHERE status = 'active'")
    Long countActive();

    /**
     * 按分类统计
     * 
     * @return 分类和数量映射
     */
    @Select("SELECT blacklist_type, COUNT(*) as count FROM risk_image_blacklist GROUP BY blacklist_type")
    List<Map<String, Object>> groupByBlacklistType();

    /**
     * 按实体类型统计
     * 
     * @return 实体类型和数量映射
     */
    @Select("SELECT entity_type, COUNT(*) as count FROM risk_image_blacklist GROUP BY entity_type")
    List<Map<String, Object>> groupByEntityType();

    /**
     * 按状态统计
     * 
     * @return 状态和数量映射
     */
    @Select("SELECT status, COUNT(*) as count FROM risk_image_blacklist GROUP BY status")
    List<Map<String, Object>> groupByStatus();

    /**
     * 根据图片哈希查询
     * 
     * @param imageHash 图片哈希
     * @return 黑名单记录
     */
    @Select("SELECT * FROM risk_image_blacklist WHERE image_hash = #{imageHash} ORDER BY created_at DESC LIMIT 1")
    RiskImageBlacklist selectByImageHash(@Param("imageHash") String imageHash);

    /**
     * 查询活跃的黑名单
     * 
     * @return 活跃的黑名单列表
     */
    @Select("SELECT * FROM risk_image_blacklist WHERE status = 'active' AND (expires_at IS NULL OR expires_at > NOW()) ORDER BY created_at DESC")
    List<RiskImageBlacklist> selectActive();

    /**
     * 查询过期的黑名单
     * 
     * @return 过期的黑名单列表
     */
    @Select("SELECT * FROM risk_image_blacklist WHERE status = 'active' AND expires_at IS NOT NULL AND expires_at <= NOW()")
    List<RiskImageBlacklist> selectExpired();

    /**
     * 根据实体 ID 和类型查询
     * 
     * @param entityType 实体类型
     * @param entityId 实体 ID
     * @return 黑名单记录列表
     */
    @Select("SELECT * FROM risk_image_blacklist WHERE entity_type = #{entityType} AND entity_id = #{entityId} AND status = 'active' ORDER BY created_at DESC")
    List<RiskImageBlacklist> selectByEntity(@Param("entityType") String entityType, @Param("entityId") Integer entityId);

    /**
     * 检查图片是否在黑名单中
     * 
     * @param imageHash 图片哈希
     * @return 是否存在
     */
    @Select("SELECT COUNT(*) FROM risk_image_blacklist WHERE image_hash = #{imageHash} AND status = 'active' AND (expires_at IS NULL OR expires_at > NOW())")
    Long isInBlacklist(@Param("imageHash") String imageHash);
}
