package com.petshop.dto.risk;

import com.fasterxml.jackson.annotation.JsonFormat;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * 数据访问日志请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "数据访问日志请求")
public class DataAccessLogRequest {

    @Schema(description = "日志 ID")
    private Long id;

    @Schema(description = "用户 ID")
    private Long userId;

    @Schema(description = "用户类型：user-用户，merchant-商家，admin-管理员")
    @Pattern(regexp = "^(user|merchant|admin)$", message = "用户类型无效")
    private String userType;

    @Schema(description = "访问模块：user-用户数据，merchant-商家数据，order-订单数据，finance-财务数据，system-系统数据")
    @Pattern(regexp = "^(user|merchant|order|finance|system)$", message = "访问模块无效")
    private String accessModule;

    @Schema(description = "访问数据类型：query-查询，export-导出，import-导入，modify-修改，delete-删除")
    @Pattern(regexp = "^(query|export|import|modify|delete)$", message = "访问数据类型无效")
    private String accessType;

    @Schema(description = "访问状态：success-成功，fail-失败，forbidden-禁止")
    @Pattern(regexp = "^(success|fail|forbidden)$", message = "访问状态无效")
    private String accessStatus;

    @Schema(description = "风险等级：none-无风险，low-低风险，medium-中风险，high-高风险")
    @Pattern(regexp = "^(none|low|medium|high)$", message = "风险等级无效")
    private String riskLevel;

    @Schema(description = "开始时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime startTime;

    @Schema(description = "结束时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime endTime;

    @Schema(description = "分页：页码")
    @Min(value = 1, message = "页码最小为 1")
    private Integer pageNum = 1;

    @Schema(description = "分页：每页数量")
    @Min(value = 1, message = "每页数量最小为 1")
    @Max(value = 100, message = "每页数量最大为 100")
    private Integer pageSize = 10;

    /**
     * 创建数据访问日志请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "创建数据访问日志请求")
    public static class CreateRequest {
        @NotNull(message = "用户 ID 不能为空")
        private Long userId;

        @NotBlank(message = "用户类型不能为空")
        private String userType;

        @NotBlank(message = "访问模块不能为空")
        private String accessModule;

        @NotBlank(message = "访问数据类型不能为空")
        private String accessType;

        private String tableName;
        private String dataIds;
        private Integer accessCount;
        private String accessIp;
        private String userAgent;
        private Long accessDuration;
        private String accessStatus;
        private String failReason;
        private String riskLevel;
    }

    /**
     * 查询数据访问日志请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "查询数据访问日志请求")
    public static class QueryRequest {
        private Long userId;
        private String userType;
        private String accessModule;
        private String accessType;
        private String accessStatus;
        private String riskLevel;

        @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
        private LocalDateTime startTime;

        @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
        private LocalDateTime endTime;

        @Min(value = 1, message = "页码最小为 1")
        private Integer pageNum = 1;

        @Min(value = 1, message = "每页数量最小为 1")
        @Max(value = 100, message = "每页数量最大为 100")
        private Integer pageSize = 10;
    }
}
