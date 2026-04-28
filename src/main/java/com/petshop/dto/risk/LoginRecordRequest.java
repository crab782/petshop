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
 * 登录记录请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "登录记录请求")
public class LoginRecordRequest {

    @Schema(description = "记录 ID")
    private Long id;

    @Schema(description = "用户 ID")
    private Long userId;

    @Schema(description = "用户类型：user-用户，merchant-商家，admin-管理员")
    @Pattern(regexp = "^(user|merchant|admin)$", message = "用户类型无效")
    private String userType;

    @Schema(description = "登录类型：password-密码登录，sms-短信登录，email-邮箱登录，oauth-第三方登录")
    @Pattern(regexp = "^(password|sms|email|oauth)$", message = "登录类型无效")
    private String loginType;

    @Schema(description = "登录状态：success-成功，fail-失败，locked-已锁定")
    @Pattern(regexp = "^(success|fail|locked)$", message = "登录状态无效")
    private String loginStatus;

    @Schema(description = "设备类型：pc-电脑，mobile-手机，tablet-平板，unknown-未知")
    @Pattern(regexp = "^(pc|mobile|tablet|unknown)$", message = "设备类型无效")
    private String deviceType;

    @Schema(description = "风险等级：none-无风险，low-低风险，medium-中风险，high-高风险")
    @Pattern(regexp = "^(none|low|medium|high)$", message = "风险等级无效")
    private String riskLevel;

    @Schema(description = "是否异地登录")
    private Boolean isAbroad;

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
     * 创建登录记录请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "创建登录记录请求")
    public static class CreateRequest {
        @NotNull(message = "用户 ID 不能为空")
        private Long userId;

        @NotBlank(message = "用户类型不能为空")
        private String userType;

        @NotBlank(message = "登录类型不能为空")
        private String loginType;

        @NotBlank(message = "登录状态不能为空")
        private String loginStatus;

        @NotBlank(message = "登录 IP 不能为空")
        private String loginIp;

        private String loginLocation;
        private String userAgent;
        private String deviceType;
        private String os;
        private String browser;
        private Boolean isAbroad;
        private Boolean isNewDevice;
        private Integer riskScore;
        private String riskLevel;
    }

    /**
     * 查询登录记录请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "查询登录记录请求")
    public static class QueryRequest {
        private Long userId;
        private String userType;
        private String loginType;
        private String loginStatus;
        private String deviceType;
        private String riskLevel;
        private Boolean isAbroad;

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

    /**
     * 登录统计请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "登录统计请求")
    public static class StatisticsRequest {
        @NotNull(message = "用户类型不能为空")
        private String userType;

        @NotNull(message = "开始时间不能为空")
        @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
        private LocalDateTime startTime;

        @NotNull(message = "结束时间不能为空")
        @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
        private LocalDateTime endTime;

        private String groupBy; // date-按日期，hour-按小时，device-按设备，location-按地点
    }
}
