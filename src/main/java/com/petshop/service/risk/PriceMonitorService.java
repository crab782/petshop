package com.petshop.service.risk;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.risk.PriceMonitorRequest;
import com.petshop.dto.risk.PriceMonitorDTO;
import com.petshop.entity.risk.RiskPriceMonitor;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

/**
 * 价格监控服务接口
 * 负责价格异常检测、监控记录管理、自动拦截等功能
 *
 * @author PetShop
 * @since 2026-04-26
 */
public interface PriceMonitorService {

    /**
     * 根据 ID 查询价格监控记录
     *
     * @param id 监控记录 ID
     * @return 价格监控实体
     */
    RiskPriceMonitor getById(Long id);

    /**
     * 分页查询价格监控记录
     *
     * @param request 查询请求
     * @return 分页结果
     */
    Page<RiskPriceMonitor> getPage(PriceMonitorRequest request);

    /**
     * 根据商品 ID 查询监控记录
     *
     * @param productId 商品 ID
     * @return 监控记录列表
     */
    List<RiskPriceMonitor> getByProductId(Integer productId);

    /**
     * 根据商家 ID 查询监控记录
     *
     * @param merchantId 商家 ID
     * @return 监控记录列表
     */
    List<RiskPriceMonitor> getByMerchantId(Integer merchantId);

    /**
     * 查询待处理的监控记录
     *
     * @return 监控记录列表
     */
    List<RiskPriceMonitor> getPendingRecords();

    /**
     * 查询自动拦截的记录
     *
     * @return 监控记录列表
     */
    List<RiskPriceMonitor> getAutoBlockedRecords();

    /**
     * 查询危急级别的记录
     *
     * @return 监控记录列表
     */
    List<RiskPriceMonitor> getCriticalRecords();

    /**
     * 处理监控记录
     *
     * @param request 处理请求
     */
    void handleRecord(PriceMonitorRequest.HandleRequest request);

    /**
     * 批量操作监控记录
     *
     * @param request 批量操作请求
     */
    void batchOperation(PriceMonitorRequest.BatchOperationRequest request);

    /**
     * 检测商品价格
     *
     * @param productId 商品 ID
     * @param merchantId 商家 ID
     * @param productName 商品名称
     * @param price 价格
     * @param productType 商品类型
     * @return 检测结果
     */
    Map<String, Object> detectPrice(
            Integer productId,
            Integer merchantId,
            String productName,
            BigDecimal price,
            String productType);

    /**
     * 检测异常低价
     *
     * @param price 价格
     * @param baselinePrice 基准价格
     * @param threshold 阈值（百分比）
     * @return 是否异常低价
     */
    boolean isTooLowPrice(BigDecimal price, BigDecimal baselinePrice, BigDecimal threshold);

    /**
     * 检测异常高价
     *
     * @param price 价格
     * @param baselinePrice 基准价格
     * @param threshold 阈值（百分比）
     * @return 是否异常高价
     */
    boolean isTooHighPrice(BigDecimal price, BigDecimal baselinePrice, BigDecimal threshold);

    /**
     * 检测 1 元秒杀
     *
     * @param price 价格
     * @param productType 商品类型
     * @return 是否为 1 元秒杀
     */
    boolean isFlashSale(BigDecimal price, String productType);

    /**
     * 自动拦截异常价格
     *
     * @param monitor 监控记录
     * @return 是否拦截成功
     */
    boolean autoBlock(RiskPriceMonitor monitor);

    /**
     * 创建监控记录
     *
     * @param productId 商品 ID
     * @param merchantId 商家 ID
     * @param productName 商品名称
     * @param currentPrice 当前价格
     * @param baselinePrice 基准价格
     * @param abnormalType 异常类型
     * @param abnormalLevel 异常级别
     * @param triggerRule 触发规则
     * @return 监控记录
     */
    RiskPriceMonitor createMonitorRecord(
            Integer productId,
            Integer merchantId,
            String productName,
            BigDecimal currentPrice,
            BigDecimal baselinePrice,
            String abnormalType,
            String abnormalLevel,
            String triggerRule);

    /**
     * 统计各异常级别的数量
     *
     * @return 统计结果
     */
    List<Map<String, Object>> countByAbnormalLevel();

    /**
     * 统计各异常类型的数量
     *
     * @return 统计结果
     */
    List<Map<String, Object>> countByAbnormalType();

    /**
     * 统计各状态的数量
     *
     * @return 统计结果
     */
    List<Map<String, Object>> countByStatus();

    /**
     * 按商家统计异常数量
     *
     * @param days 天数
     * @return 统计结果
     */
    List<Map<String, Object>> countByMerchant(Integer days);

    /**
     * 查询价格偏差率最高的记录
     *
     * @param limit 限制数量
     * @return 监控记录列表
     */
    List<RiskPriceMonitor> getTopDeviationRecords(Integer limit);

    /**
     * 查询 1 元秒杀记录
     *
     * @return 监控记录列表
     */
    List<RiskPriceMonitor> getFlashSaleRecords();

    /**
     * 查询价格欺诈记录
     *
     * @return 监控记录列表
     */
    List<RiskPriceMonitor> getPriceFraudRecords();

    /**
     * 统计今日新增监控记录
     *
     * @return 数量
     */
    Long countTodayRecords();

    /**
     * 统计今日自动拦截数量
     *
     * @return 数量
     */
    Long countTodayBlocked();

    /**
     * 计算价格偏差率
     *
     * @param currentPrice 当前价格
     * @param baselinePrice 基准价格
     * @return 偏差率（百分比）
     */
    BigDecimal calculatePriceDeviation(BigDecimal currentPrice, BigDecimal baselinePrice);
}
