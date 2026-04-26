package com.petshop.service.risk;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.risk.RiskSecurityEvent;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 安全风控 Service 接口
 * 负责安全事件监控、登录安全、攻击检测等功能
 *
 * @author Petshop
 * @since 2026-04-26
 */
public interface RiskSecurityService extends IService<RiskSecurityEvent> {

    /**
     * 记录安全事件
     *
     * @param eventType   事件类型
     * @param level       事件等级
     * @param description 事件描述
     * @param sourceIp    来源 IP
     * @param userId      用户 ID
     * @return 是否成功
     */
    boolean recordSecurityEvent(String eventType, String level, String description, String sourceIp, Integer userId);

    /**
     * 登录安全检查
     *
     * @param userId   用户 ID
     * @param ipAddress IP 地址
     * @param userAgent 用户代理
     * @return 是否安全
     */
    boolean checkLoginSecurity(Integer userId, String ipAddress, String userAgent);

    /**
     * 记录登录尝试
     *
     * @param userId    用户 ID
     * @param ipAddress IP 地址
     * @param success   是否成功
     * @param userAgent 用户代理
     * @return 是否成功
     */
    boolean logLoginAttempt(Integer userId, String ipAddress, boolean success, String userAgent);

    /**
     * 检测暴力破解
     *
     * @param userId 用户 ID
     * @param minutes 时间窗口（分钟）
     * @param threshold 阈值
     * @return 是否疑似暴力破解
     */
    boolean detectBruteForce(Integer userId, int minutes, int threshold);

    /**
     * 攻击检测拦截
     *
     * @param ipAddress IP 地址
     * @param attackType 攻击类型
     * @return 是否需要拦截
     */
    boolean detectAndBlockAttack(String ipAddress, String attackType);

    /**
     * 获取安全事件列表
     *
     * @param page      分页参数
     * @param eventType 事件类型
     * @param level     事件等级
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @return 安全事件列表
     */
    Page<RiskSecurityEvent> getSecurityEvents(Page<RiskSecurityEvent> page, String eventType, String level, LocalDateTime startTime, LocalDateTime endTime);

    /**
     * 处理安全事件
     *
     * @param id        事件 ID
     * @param handlerId 处理人 ID
     * @param status    状态
     * @return 是否成功
     */
    boolean handleSecurityEvent(Integer id, Integer handlerId, String status);

    /**
     * 安全事件统计
     *
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @return 统计数据
     */
    com.petshop.dto.risk.SecurityStatisticsDTO getSecurityStatistics(LocalDateTime startTime, LocalDateTime endTime);

    /**
     * 获取漏洞列表
     *
     * @param page   分页参数
     * @param status 状态
     * @return 漏洞列表
     */
    Page<?> getVulnerabilities(Page<?> page, String status);

    /**
     * 记录漏洞
     *
     * @param vulnerabilityType 漏洞类型
     * @param severity          严重程度
     * @param description       描述
     * @param affectedSystem    影响系统
     * @return 是否成功
     */
    boolean recordVulnerability(String vulnerabilityType, String severity, String description, String affectedSystem);

    /**
     * 修复漏洞
     *
     * @param id          漏洞 ID
     * @param handlerId   处理人 ID
     * @param fixSolution 修复方案
     * @return 是否成功
     */
    boolean fixVulnerability(Integer id, Integer handlerId, String fixSolution);

    /**
     * 添加 IP 黑名单
     *
     * @param ipAddress IP 地址
     * @param reason    原因
     * @param duration  封禁时长（分钟）
     * @return 是否成功
     */
    boolean addToIPBlacklist(String ipAddress, String reason, long duration);

    /**
     * 检查 IP 是否在黑名单
     *
     * @param ipAddress IP 地址
     * @return 是否在黑名单
     */
    boolean isIPBlacklisted(String ipAddress);

    /**
     * 从黑名单移除 IP
     *
     * @param ipAddress IP 地址
     * @return 是否成功
     */
    boolean removeFromIPBlacklist(String ipAddress);

    /**
     * 获取攻击记录统计
     *
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @return 统计数据
     */
    Map<String, Object> getAttackStatistics(LocalDateTime startTime, LocalDateTime endTime);

    /**
     * 导出安全事件
     *
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @return CSV 内容
     */
    String exportSecurityEvents(LocalDateTime startTime, LocalDateTime endTime);
}
