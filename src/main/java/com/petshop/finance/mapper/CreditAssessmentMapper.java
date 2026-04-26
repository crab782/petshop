package com.petshop.finance.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.finance.entity.CreditAssessment;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 信用评估 Mapper 接口
 */
@Mapper
public interface CreditAssessmentMapper extends BaseMapper<CreditAssessment> {

    /**
     * 根据用户ID查询最新的信用评估记录
     */
    @Select("SELECT * FROM credit_assessment WHERE user_id = #{userId} ORDER BY assessed_at DESC LIMIT 1")
    CreditAssessment selectLatestByUserId(@Param("userId") Integer userId);

    /**
     * 根据商家ID查询最新的信用评估记录
     */
    @Select("SELECT * FROM credit_assessment WHERE merchant_id = #{merchantId} ORDER BY assessed_at DESC LIMIT 1")
    CreditAssessment selectLatestByMerchantId(@Param("merchantId") Integer merchantId);

    /**
     * 根据用户ID查询所有信用评估记录
     */
    @Select("SELECT * FROM credit_assessment WHERE user_id = #{userId} ORDER BY assessed_at DESC")
    List<CreditAssessment> selectAllByUserId(@Param("userId") Integer userId);

    /**
     * 根据商家ID查询所有信用评估记录
     */
    @Select("SELECT * FROM credit_assessment WHERE merchant_id = #{merchantId} ORDER BY assessed_at DESC")
    List<CreditAssessment> selectAllByMerchantId(@Param("merchantId") Integer merchantId);

    /**
     * 根据信用等级查询评估记录
     */
    @Select("SELECT * FROM credit_assessment WHERE credit_level = #{creditLevel} ORDER BY assessed_at DESC")
    List<CreditAssessment> selectByCreditLevel(@Param("creditLevel") String creditLevel);

    /**
     * 根据风险等级查询评估记录
     */
    @Select("SELECT * FROM credit_assessment WHERE risk_level = #{riskLevel} ORDER BY assessed_at DESC")
    List<CreditAssessment> selectByRiskLevel(@Param("riskLevel") String riskLevel);

    /**
     * 查询指定时间范围内的评估记录
     */
    @Select("SELECT * FROM credit_assessment WHERE assessed_at BETWEEN #{startTime} AND #{endTime} ORDER BY assessed_at DESC")
    List<CreditAssessment> selectByTimeRange(@Param("startTime") LocalDateTime startTime, @Param("endTime") LocalDateTime endTime);

    /**
     * 统计指定信用等级的数量
     */
    @Select("SELECT COUNT(*) FROM credit_assessment WHERE credit_level = #{creditLevel}")
    int countByCreditLevel(@Param("creditLevel") String creditLevel);

    /**
     * 统计指定风险等级的数量
     */
    @Select("SELECT COUNT(*) FROM credit_assessment WHERE risk_level = #{riskLevel}")
    int countByRiskLevel(@Param("riskLevel") String riskLevel);

    /**
     * 查询信用评分低于指定值的评估记录
     */
    @Select("SELECT * FROM credit_assessment WHERE credit_score < #{score} ORDER BY credit_score ASC")
    List<CreditAssessment> selectByScoreBelow(@Param("score") Integer score);

    /**
     * 查询信用评分在指定范围内的评估记录
     */
    @Select("SELECT * FROM credit_assessment WHERE credit_score BETWEEN #{minScore} AND #{maxScore} ORDER BY credit_score DESC")
    List<CreditAssessment> selectByScoreRange(@Param("minScore") Integer minScore, @Param("maxScore") Integer maxScore);
}
