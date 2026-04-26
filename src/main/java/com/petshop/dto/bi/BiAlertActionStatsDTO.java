package com.petshop.dto.bi;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import java.io.Serializable;
import java.util.List;
import java.util.Map;

/**
 * 告警行动统计 DTO
 */
@Data
@Schema(description = "告警行动统计")
public class BiAlertActionStatsDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    @Schema(description = "总行动数")
    private Integer totalActions;

    @Schema(description = "已确认行动数")
    private Integer confirmedActions;

    @Schema(description = "已撤销行动数")
    private Integer undoneActions;

    @Schema(description = "待确认行动数")
    private Integer pendingActions;

    @Schema(description = "按行动类型统计")
    private Map<String, Integer> actionsByType;

    @Schema(description = "按目标类型统计")
    private Map<String, Integer> actionsByTargetType;

    @Schema(description = "按执行人统计")
    private List<ExecutorStat> executorStats;

    @Schema(description = "最近行动列表")
    private List<BiAlertActionDTO> recentActions;

    /**
     * 执行人统计
     */
    @Data
    @Schema(description = "执行人统计")
    public static class ExecutorStat implements Serializable {
        private static final long serialVersionUID = 1L;

        @Schema(description = "执行人 ID")
        private Long executorId;

        @Schema(description = "执行人姓名")
        private String executorName;

        @Schema(description = "执行行动数")
        private Integer actionCount;
    }
}
