package com.petshop.dto.oa;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 创建会议请求
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "创建会议请求")
public class CreateMeetingRequest {

    @NotBlank(message = "会议主题不能为空")
    @Schema(description = "会议主题", required = true)
    private String title;

    @Schema(description = "会议内容")
    private String content;

    @NotBlank(message = "会议地点不能为空")
    @Schema(description = "会议地点", required = true)
    private String location;

    @NotNull(message = "开始时间不能为空")
    @Schema(description = "开始时间", required = true)
    private LocalDateTime startTime;

    @NotNull(message = "结束时间不能为空")
    @Schema(description = "结束时间", required = true)
    private LocalDateTime endTime;

    @NotNull(message = "参会人员 ID 列表不能为空")
    @Schema(description = "参会人员 ID 列表", required = true)
    private List<Integer> attendeeIds;

    @Schema(description = "备注")
    private String remark;
}
