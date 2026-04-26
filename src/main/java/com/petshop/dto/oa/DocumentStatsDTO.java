package com.petshop.dto.oa;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * 公文统计 DTO
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "公文统计 DTO")
public class DocumentStatsDTO {

    @Schema(description = "总公文数")
    @Builder.Default
    private Integer total = 0;

    @Schema(description = "已发布公文数")
    @Builder.Default
    private Integer published = 0;

    @Schema(description = "草稿箱公文数")
    @Builder.Default
    private Integer draft = 0;

    @Schema(description = "已下架公文数")
    @Builder.Default
    private Integer archived = 0;

    @Schema(description = "今日发布数")
    @Builder.Default
    private Integer todayPublished = 0;

    @Schema(description = "本周发布数")
    @Builder.Default
    private Integer weekPublished = 0;

    @Schema(description = "本月发布数")
    @Builder.Default
    private Integer monthPublished = 0;

    @Schema(description = "总阅读人数")
    @Builder.Default
    private Integer totalReaders = 0;

    @Schema(description = "总阅读次数")
    @Builder.Default
    private Integer totalReadCount = 0;

    @Schema(description = "总确认人数")
    @Builder.Default
    private Integer totalConfirmed = 0;

    @Schema(description = "平均阅读率（百分比）")
    private Double avgReadRate;

    @Schema(description = "平均确认率（百分比）")
    private Double avgConfirmRate;

    @Schema(description = "按类型统计 - 通知")
    @Builder.Default
    private Integer noticeCount = 0;

    @Schema(description = "按类型统计 - 公告")
    @Builder.Default
    private Integer announcementCount = 0;

    @Schema(description = "按类型统计 - 决定")
    @Builder.Default
    private Integer decisionCount = 0;

    @Schema(description = "按类型统计 - 通报")
    @Builder.Default
    private Integer bulletinCount = 0;

    @Schema(description = "按类型统计 - 报告")
    @Builder.Default
    private Integer reportCount = 0;

    @Schema(description = "按类型统计 - 请示")
    @Builder.Default
    private Integer requestCount = 0;

    @Schema(description = "按类型统计 - 批复")
    @Builder.Default
    private Integer replyCount = 0;

    @Schema(description = "按类型统计 - 函")
    @Builder.Default
    private Integer letterCount = 0;

    @Schema(description = "按类型统计 - 纪要")
    @Builder.Default
    private Integer minutesCount = 0;

    @Schema(description = "我发布的公文数")
    @Builder.Default
    private Integer myPublished = 0;

    @Schema(description = "我收到的公文数")
    @Builder.Default
    private Integer myReceived = 0;

    @Schema(description = "我已读公文数")
    @Builder.Default
    private Integer myRead = 0;

    @Schema(description = "我未读公文数")
    @Builder.Default
    private Integer myUnread = 0;

    @Schema(description = "待我确认公文数")
    @Builder.Default
    private Integer toBeConfirmed = 0;
}
