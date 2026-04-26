package com.petshop.dto.oa;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * 任务统计 DTO
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "任务统计 DTO")
public class TaskStatsDTO {

    @Schema(description = "总任务数")
    @Builder.Default
    private Integer total = 0;

    @Schema(description = "待处理任务数")
    @Builder.Default
    private Integer todo = 0;

    @Schema(description = "进行中任务数")
    @Builder.Default
    private Integer inProgress = 0;

    @Schema(description = "已完成任务数")
    @Builder.Default
    private Integer completed = 0;

    @Schema(description = "已取消任务数")
    @Builder.Default
    private Integer cancelled = 0;

    @Schema(description = "已逾期任务数")
    @Builder.Default
    private Integer overdue = 0;

    @Schema(description = "今日新增任务数")
    @Builder.Default
    private Integer todayCreated = 0;

    @Schema(description = "今日完成任务数")
    @Builder.Default
    private Integer todayCompleted = 0;

    @Schema(description = "本周新增任务数")
    @Builder.Default
    private Integer weekCreated = 0;

    @Schema(description = "本周完成任务数")
    @Builder.Default
    private Integer weekCompleted = 0;

    @Schema(description = "本月新增任务数")
    @Builder.Default
    private Integer monthCreated = 0;

    @Schema(description = "本月完成任务数")
    @Builder.Default
    private Integer monthCompleted = 0;

    @Schema(description = "任务完成率（百分比）")
    private Double completionRate;

    @Schema(description = "任务逾期率（百分比）")
    private Double overdueRate;

    @Schema(description = "平均完成时长（小时）")
    private Double avgCompletionHours;

    @Schema(description = "按优先级统计 - 紧急且重要")
    @Builder.Default
    private Integer urgentImportant = 0;

    @Schema(description = "按优先级统计 - 重要不紧急")
    @Builder.Default
    private Integer importantNotUrgent = 0;

    @Schema(description = "按优先级统计 - 紧急不重要")
    @Builder.Default
    private Integer urgentNotImportant = 0;

    @Schema(description = "按优先级统计 - 不紧急不重要")
    @Builder.Default
    private Integer notUrgentNotImportant = 0;

    @Schema(description = "我创建的任务数")
    @Builder.Default
    private Integer myCreated = 0;

    @Schema(description = "我负责的任务数")
    @Builder.Default
    private Integer myOwned = 0;

    @Schema(description = "我参与的任务数")
    @Builder.Default
    private Integer myParticipated = 0;

    @Schema(description = "我已完成的任务数")
    @Builder.Default
    private Integer myCompleted = 0;

    @Schema(description = "我逾期的任务数")
    @Builder.Default
    private Integer myOverdue = 0;

    @Schema(description = "部门任务统计")
    private List<DepartmentTaskStats> departmentStats;

    @Schema(description = "成员任务统计（Top 10）")
    private List<MemberTaskStats> memberStats;

    /**
     * 部门任务统计
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DepartmentTaskStats {
        @Schema(description = "部门 ID")
        private Integer departmentId;

        @Schema(description = "部门名称")
        private String departmentName;

        @Schema(description = "任务总数")
        private Integer totalCount;

        @Schema(description = "已完成数")
        private Integer completedCount;

        @Schema(description = "进行中数")
        private Integer inProgressCount;

        @Schema(description = "逾期数")
        private Integer overdueCount;
    }

    /**
     * 成员任务统计
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MemberTaskStats {
        @Schema(description = "成员 ID")
        private Integer memberId;

        @Schema(description = "成员姓名")
        private String memberName;

        @Schema(description = "部门名称")
        private String departmentName;

        @Schema(description = "任务总数")
        private Integer totalCount;

        @Schema(description = "已完成数")
        private Integer completedCount;

        @Schema(description = "进行中数")
        private Integer inProgressCount;

        @Schema(description = "逾期数")
        private Integer overdueCount;

        @Schema(description = "完成率（百分比）")
        private Double completionRate;
    }
}
