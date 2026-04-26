package com.petshop.dto.oa;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 会议室 DTO
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "会议室 DTO")
public class MeetingRoomDTO {

    @Schema(description = "主键 ID")
    private Integer id;

    @Schema(description = "会议室名称")
    private String name;

    @Schema(description = "会议室位置")
    private String location;

    @Schema(description = "容纳人数")
    private Integer capacity;

    @Schema(description = "设备配置")
    private String facilities;

    @Schema(description = "设备配置列表")
    private List<String> facilitiesList;

    @Schema(description = "会议室描述")
    private String description;

    @Schema(description = "排序顺序")
    private Integer sortOrder;

    @Schema(description = "状态（0-禁用，1-启用）")
    private Integer status;

    @Schema(description = "状态描述")
    private String statusText;

    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;

    @Schema(description = "是否可用")
    private Boolean isAvailable;
}
