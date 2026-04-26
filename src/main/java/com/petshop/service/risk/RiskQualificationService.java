package com.petshop.service.risk;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.risk.QualificationAuditDTO;
import com.petshop.dto.risk.QualificationStatisticsDTO;
import com.petshop.entity.risk.RiskQualificationRecord;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

/**
 * 资质风控 Service 接口
 * 负责资质审核、到期提醒、虚假资质检测等功能
 *
 * @author Petshop
 * @since 2026-04-26
 */
public interface RiskQualificationService extends IService<RiskQualificationRecord> {

    /**
     * 资质审核管理
     * 对提交的资质进行审核
     *
     * @param qualificationId 资质 ID
     * @param auditorId       审核人 ID
     * @param status          审核状态
     * @param opinion         审核意见
     * @return 是否成功
     */
    boolean auditQualification(Integer qualificationId, Integer auditorId, String status, String opinion);

    /**
     * 批量审核资质
     *
     * @param ids         资质 ID 列表
     * @param auditorId   审核人 ID
     * @param status      审核状态
     * @param opinion     审核意见
     * @return 成功处理的数量
     */
    int batchAuditQualifications(List<Integer> ids, Integer auditorId, String status, String opinion);

    /**
     * 获取待审核资质列表
     *
     * @param page        分页参数
     * @param entityType  实体类型
     * @return 待审核资质列表
     */
    Page<RiskQualificationRecord> getPendingAudits(Page<RiskQualificationRecord> page, String entityType);

    /**
     * 资质到期提醒
     * 检查即将到期的资质并发送提醒
     *
     * @param days 提前提醒天数
     * @return 提醒数量
     */
    int checkExpiringQualifications(int days);

    /**
     * 创建到期提醒记录
     *
     * @param qualificationId 资质 ID
     * @param expiryDate      到期日期
     * @param reminderDays    提前提醒天数
     * @return 提醒记录 ID
     */
    Integer createExpiryReminder(Integer qualificationId, LocalDate expiryDate, int reminderDays);

    /**
     * 获取即将到期的资质列表
     *
     * @param days 天数
     * @return 即将到期的资质列表
     */
    List<RiskQualificationRecord> getExpiringQualifications(int days);

    /**
     * 虚假资质检测
     * 检测资质是否存在造假行为
     *
     * @param qualificationId 资质 ID
     * @return 检测结果
     */
    QualificationAuditDTO detectFakeQualification(Integer qualificationId);

    /**
     * 记录虚假资质
     *
     * @param qualificationId 资质 ID
     * @param fakeType        造假类型
     * @param detectionMethod 检测方法
     * @param evidence        证据
     * @return 是否成功
     */
    boolean recordFakeQualification(Integer qualificationId, String fakeType, String detectionMethod, String evidence);

    /**
     * 处理虚假资质
     *
     * @param id           虚假资质记录 ID
     * @param handlerId    处理人 ID
     * @param penaltyType  处罚类型
     * @param penaltyAmount 处罚金额
     * @return 是否成功
     */
    boolean handleFakeQualification(Integer id, Integer handlerId, String penaltyType, java.math.BigDecimal penaltyAmount);

    /**
     * 获取虚假资质列表
     *
     * @param page      分页参数
     * @param fakeType  造假类型
     * @param status    状态
     * @return 虚假资质列表
     */
    Page<?> getFakeQualifications(Page<?> page, String fakeType, String status);

    /**
     * 资质统计
     *
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @return 统计数据
     */
    QualificationStatisticsDTO getQualificationStatistics(java.time.LocalDateTime startTime, java.time.LocalDateTime endTime);

    /**
     * 按实体类型统计
     *
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @return 各类型资质数量
     */
    Map<String, Long> countByEntityType(java.time.LocalDateTime startTime, java.time.LocalDateTime endTime);

    /**
     * 按资质类型统计
     *
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @return 各类型资质数量
     */
    Map<String, Long> countByQualificationType(java.time.LocalDateTime startTime, java.time.LocalDateTime endTime);

    /**
     * 按状态统计
     *
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @return 各状态资质数量
     */
    Map<String, Long> countByStatus(java.time.LocalDateTime startTime, java.time.LocalDateTime endTime);

    /**
     * 获取资质审核日志
     *
     * @param page          分页参数
     * @param qualificationId 资质 ID
     * @return 审核日志列表
     */
    Page<?> getAuditLogs(Page<?> page, Integer qualificationId);

    /**
     * 验证资质有效性
     *
     * @param qualificationId 资质 ID
     * @return 是否有效
     */
    boolean validateQualification(Integer qualificationId);

    /**
     * 更新资质状态
     *
     * @param qualificationId 资质 ID
     * @param status          新状态
     * @return 是否成功
     */
    boolean updateQualificationStatus(Integer qualificationId, String status);

    /**
     * 撤销资质
     *
     * @param qualificationId 资质 ID
     * @param reason          撤销原因
     * @param operatorId      操作人 ID
     * @return 是否成功
     */
    boolean revokeQualification(Integer qualificationId, String reason, Integer operatorId);

    /**
     * 续期资质
     *
     * @param qualificationId 资质 ID
     * @param newExpiryDate   新到期日期
     * @param operatorId      操作人 ID
     * @return 是否成功
     */
    boolean renewQualification(Integer qualificationId, LocalDate newExpiryDate, Integer operatorId);

    /**
     * 导出资质列表
     *
     * @return CSV 内容
     */
    String exportQualifications();

    /**
     * 获取虚假资质统计
     *
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @return 统计数据
     */
    Map<String, Object> getFakeQualificationStatistics(java.time.LocalDateTime startTime, java.time.LocalDateTime endTime);
}
