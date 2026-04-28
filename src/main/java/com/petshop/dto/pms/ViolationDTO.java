package com.petshop.dto.pms;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "违规记录DTO")
public class ViolationDTO {

    @Schema(description = "违规ID")
    private Long id;

    @Schema(description = "预约ID")
    private Long appointmentId;

    @Schema(description = "用户ID")
    private Long userId;

    @Schema(description = "商家ID")
    private Long merchantId;

    @Schema(description = "违规类型")
    private String violationType;

    @Schema(description = "违规描述")
    private String description;

    @Schema(description = "处罚措施")
    private String penalty;

    @Schema(description = "状态")
    private String status;

    @Schema(description = "处理时间")
    private LocalDateTime handleTime;

    @Schema(description = "创建时间")
    private LocalDateTime createdAt;
}
