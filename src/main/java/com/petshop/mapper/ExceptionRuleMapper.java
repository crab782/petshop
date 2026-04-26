package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.exception.ExceptionRule;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 异常处理规则 Mapper 接口
 */
@Mapper
public interface ExceptionRuleMapper extends BaseMapper<ExceptionRule> {
    
    /**
     * 查询匹配的处理规则
     */
    ExceptionRule selectMatchingRule(@Param("exceptionType") Integer exceptionType,
                                      @Param("businessType") String businessType);
    
    /**
     * 查询所有启用的规则
     */
    List<ExceptionRule> selectActiveRules();
    
    /**
     * 查询规则的历史版本
     */
    List<ExceptionRule> selectRuleVersions(@Param("ruleName") String ruleName);
    
    /**
     * 更新规则执行统计
     */
    Integer updateExecutionStats(@Param("ruleId") Long ruleId,
                                  @Param("success") Boolean success);
    
    /**
     * 查询即将过期的规则
     */
    List<ExceptionRule> selectExpiringRules(@Param("days") Integer days);
    
    /**
     * 查询规则的执行次数排名
     */
    List<java.util.Map<String, Object>> selectRuleExecutionRanking(@Param("limit") Integer limit);
    
    /**
     * 按类型统计规则数量
     */
    List<java.util.Map<String, Object>> countByType();
}
