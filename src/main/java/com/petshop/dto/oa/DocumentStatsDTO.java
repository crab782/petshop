package com.petshop.dto.oa;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "公文统计DTO")
public class DocumentStatsDTO {

    @Schema(description = "总公文数")
    private Long totalDocuments;

    @Schema(description = "待处理数")
    private Long pendingCount;

    @Schema(description = "处理中数")
    private Long processingCount;

    @Schema(description = "已完成数")
    private Long completedCount;

    @Schema(description = "本月新增数")
    private Long monthlyNewCount;

    @Schema(description = "平均处理时长（小时）")
    private Double avgProcessTime;

    @Schema(description = "总公文数")
    private Integer total;

    @Schema(description = "已发布数")
    private Integer published;

    @Schema(description = "草稿数")
    private Integer draft;

    @Schema(description = "已归档数")
    private Integer archived;

    @Schema(description = "今日发布数")
    private Integer todayPublished;

    @Schema(description = "本周发布数")
    private Integer weekPublished;

    @Schema(description = "本月发布数")
    private Integer monthPublished;

    @Schema(description = "总阅读人数")
    private Integer totalReaders;

    @Schema(description = "总阅读次数")
    private Integer totalReadCount;

    @Schema(description = "总确认数")
    private Integer totalConfirmed;

    @Schema(description = "平均阅读率")
    private Double avgReadRate;

    @Schema(description = "平均确认率")
    private Double avgConfirmRate;

    @Schema(description = "通知数")
    private Integer noticeCount;

    @Schema(description = "公告数")
    private Integer announcementCount;

    @Schema(description = "决定数")
    private Integer decisionCount;

    @Schema(description = "简报数")
    private Integer bulletinCount;

    @Schema(description = "报告数")
    private Integer reportCount;

    @Schema(description = "请示数")
    private Integer requestCount;

    @Schema(description = "批复数")
    private Integer replyCount;

    @Schema(description = "函数")
    private Integer letterCount;

    @Schema(description = "会议纪要数")
    private Integer minutesCount;
}
