package com.petshop.dto.oa;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * 会议室请求 DTO
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "会议室请求")
public class MeetingRoomRequest {

    @NotBlank(message = "会议室名称不能为空")
    @Schema(description = "会议室名称", required = true)
    private String name;

    @NotBlank(message = "会议室位置不能为空")
    @Schema(description = "会议室位置", required = true)
    private String location;

    @NotNull(message = "容纳人数不能为空")
    @Min(value = 1, message = "容纳人数必须大于 0")
    @Max(value = 1000, message = "容纳人数不能超过 1000")
    @Schema(description = "容纳人数", required = true, example = "20")
    private Integer capacity;

    @Schema(description = "设备配置（逗号分隔）", example = "投影仪，音响，视频会议设备")
    private String facilities;

    @Schema(description = "会议室描述")
    private String description;

    @Schema(description = "排序顺序", example = "1")
    @Min(value = 0, message = "排序值必须大于等于 0")
    private Integer sortOrder = 0;

    @NotNull(message = "状态不能为空")
    @Schema(description = "状态（0-禁用，1-启用）", required = true, example = "1")
    private Integer status = 1;
}
