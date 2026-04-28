package com.petshop.dto.pms;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "违规处理请求")
public class ViolationHandleRequest {

    @Schema(description = "违规ID")
    private Long id;

    @NotBlank(message = "处理结果不能为空")
    @Schema(description = "处理结果")
    private String handleResult;

    @Schema(description = "处罚措施")
    private String penalty;

    @Schema(description = "处理备注")
    private String remark;
}
