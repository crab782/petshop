package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.RiskRuleHitLog;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.time.LocalDateTime;
import java.util.List;

@Mapper
public interface RiskRuleHitLogMapper extends BaseMapper<RiskRuleHitLog> {

    List<RiskRuleHitLog> selectByRuleId(@Param("ruleId") Integer ruleId);

    List<RiskRuleHitLog> selectByEntityTypeAndEntityId(
            @Param("entityType") String entityType,
            @Param("entityId") Integer entityId
    );

    List<RiskRuleHitLog> selectByUserId(@Param("userId") Integer userId);

    List<RiskRuleHitLog> selectByMerchantId(@Param("merchantId") Integer merchantId);

    List<RiskRuleHitLog> selectByTimeRange(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime
    );

    long countByRuleId(@Param("ruleId") Integer ruleId);

    long countByTimeRange(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime
    );

    long countByRuleIdAndTimeRange(
            @Param("ruleId") Integer ruleId,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime
    );
}
