package com.petshop.dto.his;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "治疗记录DTO")
public class HisTreatmentRecordDTO {

    @Schema(description = "治疗记录ID")
    private Long id;

    @Schema(description = "治疗方案ID")
    private Long planId;

    @Schema(description = "治疗项目名称")
    private String itemName;

    @Schema(description = "治疗项目类型")
    private String itemType;

    @Schema(description = "单价")
    private BigDecimal unitPrice;

    @Schema(description = "数量")
    private Integer quantity;

    @Schema(description = "小计")
    private BigDecimal subtotal;

    @Schema(description = "执行状态")
    private String status;

    @Schema(description = "执行时间")
    private LocalDateTime executionTime;

    @Schema(description = "执行人ID")
    private Long executorId;

    @Schema(description = "备注")
    private String remark;
}
