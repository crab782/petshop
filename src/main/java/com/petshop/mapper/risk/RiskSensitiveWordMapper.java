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
     * 按词类型统计敏感词
     * 
     * @param wordType 词类型
     * @return 敏感词数量
     */
    @Select("SELECT COUNT(*) FROM risk_sensitive_word WHERE word_type = #{wordType}")
    Long countByWordType(@Param("wordType") String wordType);

    /**
     * 按状态统计敏感词
     * 
     * @param status 状态
     * @return 敏感词数量
     */
    @Select("SELECT COUNT(*) FROM risk_sensitive_word WHERE status = #{status}")
    Long countByStatus(@Param("status") String status);

    /**
     * 按风险等级统计敏感词
     * 
     * @param riskLevel 风险等级
     * @return 敏感词数量
     */
    @Select("SELECT COUNT(*) FROM risk_sensitive_word WHERE risk_level = #{riskLevel}")
    Long countByRiskLevel(@Param("riskLevel") String riskLevel);

    /**
     * 查询所有启用的敏感词
     * 
     * @return 启用的敏感词列表
     */
    @Select("SELECT * FROM risk_sensitive_word WHERE status = 'ENABLED' ORDER BY risk_level DESC, sort_order ASC")
    List<RiskSensitiveWord> selectEnabledWords();

    /**
     * 查询高风险敏感词
     * 
     * @return 高风险敏感词列表
     */
    @Select("SELECT * FROM risk_sensitive_word WHERE risk_level IN ('HIGH', 'CRITICAL') " +
            "AND status = 'ENABLED' ORDER BY risk_level DESC")
    List<RiskSensitiveWord> selectHighRiskWords();

    /**
     * 按词类型查询敏感词
     * 
     * @param wordType 词类型
     * @return 敏感词列表
     */
    @Select("SELECT * FROM risk_sensitive_word WHERE word_type = #{wordType} " +
            "AND status = 'ENABLED' ORDER BY sort_order ASC")
    List<RiskSensitiveWord> selectByWordType(@Param("wordType") String wordType);

    /**
     * 查询包含关键词的敏感词
     * 
     * @param keyword 关键词
     * @return 敏感词列表
     */
    @Select("SELECT * FROM risk_sensitive_word WHERE word_content LIKE CONCAT('%', #{keyword}, '%') " +
            "ORDER BY risk_level DESC")
    List<RiskSensitiveWord> selectByKeyword(@Param("keyword") String keyword);

    /**
     * 检查敏感词是否存在
     * 
     * @param wordContent 词内容
     * @return 敏感词记录
     */
    @Select("SELECT * FROM risk_sensitive_word WHERE word_content = #{wordContent}")
    RiskSensitiveWord selectByWordContent(@Param("wordContent") String wordContent);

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
     * 统计各词类型的敏感词数量
     * 
     * @return 词类型和数量映射
     */
    @Select("SELECT word_type, COUNT(*) as count FROM risk_sensitive_word " +
            "GROUP BY word_type")
    List<Map<String, Object>> groupByWordType();

    /**
     * 统计各风险等级的敏感词数量
     * 
     * @return 风险等级和数量映射
     */
    @Select("SELECT risk_level, COUNT(*) as count FROM risk_sensitive_word " +
            "GROUP BY risk_level")
    List<Map<String, Object>> groupByRiskLevel();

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
     * @param riskLevel 风险等级
     * @param limit 限制数量
     * @return 敏感词列表
     */
    @Select("SELECT * FROM risk_sensitive_word WHERE risk_level = #{riskLevel} " +
            "AND status = 'ENABLED' ORDER BY sort_order ASC LIMIT #{limit}")
    List<RiskSensitiveWord> selectPriorityWords(
            @Param("riskLevel") String riskLevel,
            @Param("limit") Integer limit);

    /**
     * 查询即将过期的敏感词
     * 
     * @param expiryTime 过期时间
     * @return 敏感词列表
     */
    @Select("SELECT * FROM risk_sensitive_word WHERE expiry_time IS NOT NULL " +
            "AND expiry_time <= #{expiryTime} AND status = 'ENABLED'")
    List<RiskSensitiveWord> selectExpiringWords(@Param("expiryTime") LocalDateTime expiryTime);
}
