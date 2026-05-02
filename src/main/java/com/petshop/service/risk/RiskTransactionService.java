package com.petshop.service.risk;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.request.RiskTransactionQueryRequest;
import com.petshop.dto.risk.TransactionRiskDTO;
import com.petshop.dto.risk.TransactionStatisticsDTO;
import com.petshop.dto.response.PageResult;
import com.petshop.entity.risk.RiskTransactionRecord;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 交易风控 Service 接口
 * 负责交易风险检测、评估、预警等核心风控功能
 *
 * @author Petshop
 * @since 2026-04-26
 */
public interface RiskTransactionService extends IService<RiskTransactionRecord> {

    /**
     * 分页查询交易风险列表
     *
     * @param request 查询请求
     * @return 分页结果
     */
    PageResult<RiskTransactionRecord> getList(RiskTransactionQueryRequest request);

    /**
     * 获取交易风险详情
     *
     * @param id 风险记录 ID
     * @return 风险记录
     */
    RiskTransactionRecord getDetail(Long id);

    /**
     * 处理交易风险
     *
     * @param id           风险记录 ID
     * @param handleType   处理方式
     * @param handleResult 处理结果
     * @param handleRemark 处理备注
     * @param handlerId    处理人 ID
     */
    void handleRisk(Long id, String handleType, String handleResult, String handleRemark, Long handlerId);

    /**
     * 获取刷单检测列表
     *
     * @param page         页码
     * @param size         每页数量
     * @param detectStatus 检测状态
     * @param startTime    开始时间
     * @param endTime      结束时间
     * @return 分页结果
     */
    PageResult<RiskTransactionRecord> getBrushList(Integer page, Integer size, String detectStatus, String startTime, String endTime);

    /**
     * 获取恶意订单列表
     *
     * @param page          页码
     * @param size          每页数量
     * @param maliciousType 恶意类型
     * @param handleStatus  处理状态
     * @return 分页结果
     */
    PageResult<RiskTransactionRecord> getMaliciousList(Integer page, Integer size, String maliciousType, String handleStatus);

    /**
     * 获取交易预警列表
     *
     * @param page         页码
     * @param size         每页数量
     * @param warningLevel 预警级别
     * @param warningType  预警类型
     * @return 分页结果
     */
    PageResult<RiskTransactionRecord> getWarningList(Integer page, Integer size, String warningLevel, String warningType);

    /**
     * 获取交易风险统计
     *
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @return 统计数据
     */
    Map<String, Object> getStatistics(String startTime, String endTime);

    /**
     * 批量处理交易风险
     *
     * @param ids          风险记录 ID 列表
     * @param handleType   处理方式
     * @param handleRemark 处理备注
     */
    void batchHandleRisk(List<Long> ids, String handleType, String handleRemark);

    /**
     * 交易风险检测
     * 检测交易是否存在虚假交易、恶意下单、刷单等风险
     *
     * @param transactionId 交易 ID
     * @param userId        用户 ID
     * @param merchantId    商家 ID
     * @param amount        交易金额
     * @return 风险检测结果
     */
    TransactionRiskDTO detectTransactionRisk(String transactionId, Integer userId, Integer merchantId, java.math.BigDecimal amount);

    /**
     * 虚假交易检测
     * 识别是否存在虚假交易行为
     *
     * @param userId     用户 ID
     * @param merchantId 商家 ID
     * @param startTime  开始时间
     * @param endTime    结束时间
     * @return 是否疑似虚假交易
     */
    boolean detectFakeTransaction(Integer userId, Integer merchantId, LocalDateTime startTime, LocalDateTime endTime);

    /**
     * 恶意下单检测
     * 检测是否存在恶意下单行为（频繁下单、大量下单等）
     *
     * @param userId 用户 ID
     * @param limit  时间窗口内下单次数阈值
     * @param minutes 时间窗口（分钟）
     * @return 是否疑似恶意下单
     */
    boolean detectMaliciousOrder(Integer userId, int limit, int minutes);

    /**
     * 刷单检测
     * 检测是否存在刷单行为（同一设备、IP、相似订单等）
     *
     * @param orderId 订单 ID
     * @return 刷单检测结果
     */
    TransactionRiskDTO detectBrushOrder(String orderId);

    /**
     * 交易风险评估
     * 综合评估交易风险等级和评分
     *
     * @param transactionId 交易 ID
     * @return 风险评估结果
     */
    TransactionRiskDTO assessTransactionRisk(String transactionId);

    /**
     * 添加交易风险记录
     *
     * @param record 风险记录
     * @return 是否成功
     */
    boolean addRiskRecord(RiskTransactionRecord record);

    /**
     * 更新风险记录状态
     *
     * @param id           风险记录 ID
     * @param status       新状态
     * @param handlerId    处理人 ID
     * @param handleResult 处理结果
     * @return 是否成功
     */
    boolean updateRiskStatus(Integer id, String status, Integer handlerId, String handleResult);

    /**
     * 获取待处理风险列表
     *
     * @param page 分页参数
     * @return 待处理风险列表
     */
    Page<RiskTransactionRecord> getPendingRisks(Page<RiskTransactionRecord> page);

    /**
     * 交易风险统计
     * 统计指定时间范围内的风险数据
     *
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @return 统计数据
     */
    TransactionStatisticsDTO getRiskStatistics(LocalDateTime startTime, LocalDateTime endTime);

    /**
     * 按风险等级统计
     *
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @return 各等级风险数量
     */
    Map<String, Long> countByRiskLevel(LocalDateTime startTime, LocalDateTime endTime);

    /**
     * 按风险类型统计
     *
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @return 各类型风险数量
     */
    Map<String, Long> countByRiskType(LocalDateTime startTime, LocalDateTime endTime);

    /**
     * Top 风险用户统计
     *
     * @param limit 返回数量
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @return 风险用户列表
     */
    List<Map<String, Object>> getTopRiskUsers(int limit, LocalDateTime startTime, LocalDateTime endTime);

    /**
     * Top 风险商家统计
     *
     * @param limit 返回数量
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @return 风险商家列表
     */
    List<Map<String, Object>> getTopRiskMerchants(int limit, LocalDateTime startTime, LocalDateTime endTime);

    /**
     * 创建交易预警
     *
     * @param transactionId 交易 ID
     * @param riskLevel     风险等级
     * @param riskType      风险类型
     * @param description   预警描述
     * @return 预警 ID
     */
    Integer createTransactionWarning(String transactionId, String riskLevel, String riskType, String description);

    /**
     * 批量处理风险记录
     *
     * @param ids          风险记录 ID 列表
     * @param status       目标状态
     * @param handlerId    处理人 ID
     * @param handleResult 处理结果
     * @return 成功处理的数量
     */
    int batchHandleRisks(List<Integer> ids, String status, Integer handlerId, String handleResult);
}
