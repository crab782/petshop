package com.petshop.mapper.risk;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.risk.RiskSensitiveWord;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 敏感词 Mapper 接口
 * 用于敏感词库的管理和查询
 * 
 * @author PetShop
 * @since 2026-04-26
 */
@Mapper
@Tag(name = "敏感词 Mapper", description = "用于敏感词库的管理和查询")
public interface RiskSensitiveWordMapper extends BaseMapper<RiskSensitiveWord> {

    /**
     * 按分类统计敏感词
     * 
     * @param category 分类
     * @return 敏感词数量
     */
    @Select("SELECT COUNT(*) FROM risk_sensitive_word WHERE category = #{category}")
    Long countByCategory(@Param("category") String category);

    /**
     * 按状态统计敏感词
     * 
     * @param status 状态
     * @return 敏感词数量
     */
    @Select("SELECT COUNT(*) FROM risk_sensitive_word WHERE status = #{status}")
    Long countByStatus(@Param("status") String status);

    /**
     * 按敏感级别统计敏感词
     * 
     * @param level 敏感级别
     * @return 敏感词数量
     */
    @Select("SELECT COUNT(*) FROM risk_sensitive_word WHERE level = #{level}")
    Long countByLevel(@Param("level") String level);

    /**
     * 查询所有启用的敏感词
     * 
     * @return 启用的敏感词列表
     */
    @Select("SELECT * FROM risk_sensitive_word WHERE status = 'enabled' ORDER BY level DESC, created_at ASC")
    List<RiskSensitiveWord> selectEnabledWords();

    /**
     * 查询高风险敏感词
     * 
     * @return 高风险敏感词列表
     */
    @Select("SELECT * FROM risk_sensitive_word WHERE level IN ('high', 'critical') " +
            "AND status = 'enabled' ORDER BY level DESC")
    List<RiskSensitiveWord> selectHighRiskWords();

    /**
     * 按分类查询敏感词
     * 
     * @param category 分类
     * @return 敏感词列表
     */
    @Select("SELECT * FROM risk_sensitive_word WHERE category = #{category} " +
            "AND status = 'enabled' ORDER BY created_at ASC")
    List<RiskSensitiveWord> selectByCategory(@Param("category") String category);

    /**
     * 查询包含关键词的敏感词
     * 
     * @param keyword 关键词
     * @return 敏感词列表
     */
    @Select("SELECT * FROM risk_sensitive_word WHERE word LIKE CONCAT('%', #{keyword}, '%') " +
            "ORDER BY level DESC")
    List<RiskSensitiveWord> selectByKeyword(@Param("keyword") String keyword);

    /**
     * 检查敏感词是否存在
     * 
     * @param word 敏感词内容
     * @return 敏感词记录
     */
    @Select("SELECT * FROM risk_sensitive_word WHERE word = #{word}")
    RiskSensitiveWord selectByWord(@Param("word") String word);

    /**
     * 按时间范围查询敏感词
     * 
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 敏感词列表
     */
    @Select("SELECT * FROM risk_sensitive_word WHERE created_at BETWEEN #{startTime} AND #{endTime} " +
            "ORDER BY created_at DESC")
    List<RiskSensitiveWord> selectByTimeRange(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 统计各分类的敏感词数量
     * 
     * @return 分类和数量映射
     */
    @Select("SELECT category, COUNT(*) as count FROM risk_sensitive_word " +
            "GROUP BY category")
    List<Map<String, Object>> groupByCategory();

    /**
     * 统计各敏感级别的敏感词数量
     * 
     * @return 敏感级别和数量映射
     */
    @Select("SELECT level, COUNT(*) as count FROM risk_sensitive_word " +
            "GROUP BY level")
    List<Map<String, Object>> groupByLevel();

    /**
     * 统计各状态的敏感词数量
     * 
     * @return 状态和数量映射
     */
    @Select("SELECT status, COUNT(*) as count FROM risk_sensitive_word " +
            "GROUP BY status")
    List<Map<String, Object>> groupByStatus();

    /**
     * 查询需要优先处理的高风险敏感词
     * 
     * @param level 敏感级别
     * @param limit 限制数量
     * @return 敏感词列表
     */
    @Select("SELECT * FROM risk_sensitive_word WHERE level = #{level} " +
            "AND status = 'enabled' ORDER BY created_at ASC LIMIT #{limit}")
    List<RiskSensitiveWord> selectPriorityWords(
            @Param("level") String level,
            @Param("limit") Integer limit);
}
