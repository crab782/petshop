package com.petshop.service.risk;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.risk.ContentAuditDTO;
import com.petshop.dto.risk.ContentReportDTO;
import com.petshop.entity.risk.RiskContentAudit;
import com.petshop.entity.risk.RiskSensitiveWord;

import java.util.List;

/**
 * 内容风控 Service 接口
 * 负责内容审核、敏感词检测、举报处理等功能
 *
 * @author Petshop
 * @since 2026-04-26
 */
public interface RiskContentService extends IService<RiskContentAudit> {

    /**
     * 内容审核
     * 对文本和图片内容进行自动审核
     *
     * @param contentType  内容类型
     * @param contentId    内容 ID
     * @param contentText  文本内容
     * @param contentImages 图片列表（JSON）
     * @return 审核结果
     */
    ContentAuditDTO auditContent(String contentType, Integer contentId, String contentText, String contentImages);

    /**
     * 文本内容审核
     *
     * @param text 文本内容
     * @return 审核结果
     */
    ContentAuditDTO auditText(String text);

    /**
     * 图片内容审核
     *
     * @param imageUrl 图片 URL
     * @return 审核结果
     */
    ContentAuditDTO auditImage(String imageUrl);

    /**
     * 敏感词检测
     * 检测文本中是否包含敏感词
     *
     * @param text 文本内容
     * @return 敏感词列表
     */
    List<String> detectSensitiveWords(String text);

    /**
     * 添加敏感词
     *
     * @param word      敏感词
     * @param category  分类
     * @param severity  严重程度
     * @return 是否成功
     */
    boolean addSensitiveWord(String word, String category, Integer severity);

    /**
     * 批量添加敏感词
     *
     * @param words 敏感词列表
     * @return 成功添加的数量
     */
    int batchAddSensitiveWords(List<String> words);

    /**
     * 删除敏感词
     *
     * @param id 敏感词 ID
     * @return 是否成功
     */
    boolean deleteSensitiveWord(Integer id);

    /**
     * 获取敏感词列表
     *
     * @param page     分页参数
     * @param keyword  搜索关键词
     * @param category 分类
     * @return 敏感词列表
     */
    Page<RiskSensitiveWord> getSensitiveWords(Page<RiskSensitiveWord> page, String keyword, String category);

    /**
     * 内容举报处理
     *
     * @param reportDTO 举报信息
     * @return 是否成功
     */
    boolean handleContentReport(ContentReportDTO reportDTO);

    /**
     * 审核内容
     *
     * @param contentId  内容 ID
     * @param auditorId  审核人 ID
     * @param status     审核状态
     * @param rejectReason 拒绝原因
     * @return 是否成功
     */
    boolean auditContentManual(Integer contentId, Integer auditorId, String status, String rejectReason);

    /**
     * 获取待审核内容列表
     *
     * @param page        分页参数
     * @param contentType 内容类型
     * @return 待审核内容列表
     */
    Page<RiskContentAudit> getPendingAudits(Page<RiskContentAudit> page, String contentType);

    /**
     * 内容审核统计
     *
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @return 统计数据
     */
    com.petshop.dto.risk.ContentStatisticsDTO getAuditStatistics(java.time.LocalDateTime startTime, java.time.LocalDateTime endTime);

    /**
     * 按内容类型统计
     *
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @return 各类型审核数量
     */
    java.util.Map<String, Long> countByContentType(java.time.LocalDateTime startTime, java.time.LocalDateTime endTime);

    /**
     * 按审核状态统计
     *
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @return 各状态审核数量
     */
    java.util.Map<String, Long> countByAuditStatus(java.time.LocalDateTime startTime, java.time.LocalDateTime endTime);

    /**
     * 获取内容审核日志
     *
     * @param page      分页参数
     * @param contentId 内容 ID
     * @return 审核日志列表
     */
    Page<RiskContentAudit> getAuditLogs(Page<RiskContentAudit> page, Integer contentId);

    /**
     * 批量审核内容
     *
     * @param ids         内容 ID 列表
     * @param auditorId   审核人 ID
     * @param status      审核状态
     * @param rejectReason 拒绝原因
     * @return 成功处理的数量
     */
    int batchAuditContents(List<Integer> ids, Integer auditorId, String status, String rejectReason);

    /**
     * 重置敏感词计数
     * 重置所有敏感词的命中次数
     *
     * @return 是否成功
     */
    boolean resetSensitiveWordCounts();

    /**
     * 导出敏感词列表
     *
     * @return 敏感词列表（CSV 格式）
     */
    String exportSensitiveWords();

    /**
     * 导入敏感词
     *
     * @param csvContent CSV 内容
     * @return 成功导入的数量
     */
    int importSensitiveWords(String csvContent);
}
