package com.petshop.service.risk;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.risk.BrushOrderDetectionRequest;
import com.petshop.dto.risk.BrushOrderDetectionDTO;
import com.petshop.entity.risk.RiskBrushOrderDetection;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

/**
 * 刷单检测服务接口
 * 负责刷单检测记录管理、IP 监控、设备监控、下单频率监控、风险评分等功能
 *
 * @author PetShop
 * @since 2026-04-27
 */
public interface BrushOrderDetectionService {

    /**
     * 创建刷单检测记录
     *
     * @param request 创建请求
     * @return 刷单检测记录实体
     */
    RiskBrushOrderDetection create(BrushOrderDetectionRequest.CreateRequest request);

    /**
     * 更新刷单检测记录
     *
     * @param request 更新请求
     * @return 刷单检测记录实体
     */
    RiskBrushOrderDetection update(BrushOrderDetectionRequest.UpdateRequest request);

    /**
     * 删除刷单检测记录
     *
     * @param id 记录 ID
     */
    void delete(Long id);

    /**
     * 批量审核刷单检测记录
     *
     * @param request 批量审核请求
     */
    void batchAudit(BrushOrderDetectionRequest.BatchAuditRequest request);

    /**
     * 根据 ID 查询刷单检测记录
     *
     * @param id 记录 ID
     * @return 刷单检测记录实体
     */
    RiskBrushOrderDetection getById(Long id);

    /**
     * 分页查询刷单检测记录
     *
     * @param request 查询请求
     * @return 分页结果
     */
    Page<RiskBrushOrderDetection> getPage(BrushOrderDetectionRequest request);

    /**
     * 获取所有待处理的检测记录
     *
     * @return 待处理记录列表
     */
    List<RiskBrushOrderDetection> getPendingDetections();

    /**
     * 获取高风险检测记录（置信度>=80）
     *
     * @return 高风险记录列表
     */
    List<RiskBrushOrderDetection> getHighRiskDetections();

    /**
     * 按 IP 地址查询检测记录
     *
     * @param ipAddress IP 地址
     * @return 记录列表
     */
    List<RiskBrushOrderDetection> getByIpAddress(String ipAddress);

    /**
     * 按设备 ID 查询检测记录
     *
     * @param deviceId 设备 ID
     * @return 记录列表
     */
    List<RiskBrushOrderDetection> getByDeviceId(String deviceId);

    /**
     * 按用户 ID 查询检测记录
     *
     * @param userId 用户 ID
     * @return 记录列表
     */
    List<RiskBrushOrderDetection> getByUserId(Integer userId);

    /**
     * 按置信度查询检测记录
     *
     * @param confidenceScore 置信度阈值
     * @return 记录列表
     */
    List<RiskBrushOrderDetection> getByConfidenceScore(BigDecimal confidenceScore);

    /**
     * 统计各检测类型的记录数量
     *
     * @return 检测类型和数量映射
     */
    List<Map<String, Object>> countByDetectionType();

    /**
     * 统计各状态的记录数量
     *
     * @return 状态和数量映射
     */
    List<Map<String, Object>> countByStatus();

    /**
     * 确认刷单行为
     *
     * @param id            检测记录 ID
     * @param handlerId     处理人 ID
     * @param handleOpinion 处理意见
     */
    void confirmBrushOrder(Long id, Integer handlerId, String handleOpinion);

    /**
     * 标记为误报
     *
     * @param id            检测记录 ID
     * @param handlerId     处理人 ID
     * @param handleOpinion 处理意见
     */
    void markAsFalsePositive(Long id, Integer handlerId, String handleOpinion);

    /**
     * 忽略检测记录
     *
     * @param id            检测记录 ID
     * @param handlerId     处理人 ID
     * @param handleOpinion 处理意见
     */
    void ignoreDetection(Long id, Integer handlerId, String handleOpinion);

    /**
     * 检测 IP 地址风险（同一 IP 多账号下单）
     *
     * @param ipAddress IP 地址
     * @param userId    用户 ID
     * @param deviceId  设备 ID
     * @param orderId   订单 ID
     * @return 检测结果（置信度）
     */
    BigDecimal detectIpRisk(String ipAddress, Integer userId, String deviceId, String orderId);

    /**
     * 检测设备 ID 风险（同一设备多账号下单）
     *
     * @param deviceId 设备 ID
     * @param userId   用户 ID
     * @param orderId  订单 ID
     * @return 检测结果（置信度）
     */
    BigDecimal detectDeviceRisk(String deviceId, Integer userId, String orderId);

    /**
     * 检测下单频率风险（短时间大量下单）
     *
     * @param userId  用户 ID
     * @param orderId 订单 ID
     * @return 检测结果（置信度）
     */
    BigDecimal detectFrequencyRisk(Integer userId, String orderId);

    /**
     * 计算刷单风险评分
     *
     * @param userId 用户 ID
     * @return 风险评分（0-100）
     */
    BigDecimal calculateRiskScore(Integer userId);

    /**
     * 评估风险等级
     *
     * @param riskScore 风险评分
     * @return 风险等级（low/medium/high/critical）
     */
    String assessRiskLevel(BigDecimal riskScore);

    /**
     * 将风险用户加入黑名单
     *
     * @param userId 用户 ID
     * @param reason 拉黑原因
     */
    void blacklistUser(Integer userId, String reason);

    /**
     * 从黑名单移除用户
     *
     * @param userId 用户 ID
     */
    void removeFromBlacklist(Integer userId);
}
