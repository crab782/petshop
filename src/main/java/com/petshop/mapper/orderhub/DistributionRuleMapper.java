package com.petshop.mapper.orderhub;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.orderhub.DistributionRule;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Mapper
public interface DistributionRuleMapper extends BaseMapper<DistributionRule> {

    /**
     * 根据规则名称查询规则
     *
     * @param ruleName 规则名称
     * @return 分销规则
     */
    DistributionRule selectByRuleName(@Param("ruleName") String ruleName);

    /**
     * 查询有效的分销规则列表
     *
     * @param ruleType 规则类型
     * @param currentTime 当前时间
     * @return 分销规则列表
     */
    List<DistributionRule> selectActiveRules(
            @Param("ruleType") String ruleType,
            @Param("currentTime") LocalDateTime currentTime);

    /**
     * 根据商品 ID 查询分销规则
     *
     * @param productId 商品 ID
     * @return 分销规则
     */
    DistributionRule selectByProductId(@Param("productId") Integer productId);

    /**
     * 根据服务 ID 查询分销规则
     *
     * @param serviceId 服务 ID
     * @return 分销规则
     */
    DistributionRule selectByServiceId(@Param("serviceId") Integer serviceId);

    /**
     * 根据商家 ID 查询分销规则列表
     *
     * @param merchantId 商家 ID
     * @return 分销规则列表
     */
    List<DistributionRule> selectByMerchantId(@Param("merchantId") Integer merchantId);

    /**
     * 查询适用的分销规则
     *
     * @param productId 商品 ID
     * @param serviceId 服务 ID
     * @param orderAmount 订单金额
     * @param currentTime 当前时间
     * @return 分销规则
     */
    DistributionRule selectApplicableRule(
            @Param("productId") Integer productId,
            @Param("serviceId") Integer serviceId,
            @Param("orderAmount") BigDecimal orderAmount,
            @Param("currentTime") LocalDateTime currentTime);

    /**
     * 更新分销规则状态
     *
     * @param id 规则 ID
     * @param status 新状态
     * @return 影响行数
     */
    int updateRuleStatus(@Param("id") Integer id, @Param("status") String status);

    /**
     * 统计规则数量
     *
     * @param ruleType 规则类型
     * @param status 状态
     * @return 规则数量
     */
    Long countRules(
            @Param("ruleType") String ruleType,
            @Param("status") String status);

    /**
     * 查询规则列表（分页）
     *
     * @param ruleType 规则类型
     * @param status 状态
     * @param offset 偏移量
     * @param limit 限制数量
     * @return 规则列表
     */
    List<DistributionRule> selectRuleList(
            @Param("ruleType") String ruleType,
            @Param("status") String status,
            @Param("offset") Integer offset,
            @Param("limit") Integer limit);

    /**
     * 计算分销佣金
     *
     * @param ruleId 规则 ID
     * @param orderAmount 订单金额
     * @param distributorLevel 分销商等级
     * @return 佣金信息
     */
    Map<String, Object> calculateCommission(
            @Param("ruleId") Integer ruleId,
            @Param("orderAmount") BigDecimal orderAmount,
            @Param("distributorLevel") Integer distributorLevel);

    /**
     * 查询优先级最高的规则
     *
     * @param ruleType 规则类型
     * @param currentTime 当前时间
     * @return 分销规则
     */
    DistributionRule selectHighestPriorityRule(
            @Param("ruleType") String ruleType,
            @Param("currentTime") LocalDateTime currentTime);

    /**
     * 批量更新规则状态
     *
     * @param ruleIds 规则 ID 列表
     * @param status 新状态
     * @return 影响行数
     */
    int batchUpdateStatus(
            @Param("ruleIds") List<Integer> ruleIds,
            @Param("status") String status);

    /**
     * 查询过期的规则
     *
     * @param currentTime 当前时间
     * @return 过期规则列表
     */
    List<DistributionRule> selectExpiredRules(@Param("currentTime") LocalDateTime currentTime);

    /**
     * 查询即将过期的规则
     *
     * @param currentTime 当前时间
     * @param days 天数
     * @return 即将过期规则列表
     */
    List<DistributionRule> selectExpiringRules(
            @Param("currentTime") LocalDateTime currentTime,
            @Param("days") Integer days);

    /**
     * 统计各类型规则数量
     *
     * @return 类型统计列表
     */
    List<Map<String, Object>> statisticsRuleTypes();

    /**
     * 查询规则详情，包含关联信息
     *
     * @param id 规则 ID
     * @return 规则详情
     */
    DistributionRule selectRuleWithDetails(@Param("id") Integer id);

    /**
     * 删除规则
     *
     * @param id 规则 ID
     * @return 影响行数
     */
    int deleteRule(@Param("id") Integer id);
}
