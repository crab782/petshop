package com.petshop.dto.risk;

import com.fasterxml.jackson.annotation.JsonFormat;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 攻击事件请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "攻击事件请求")
public class AttackRecordRequest {

    @Schema(description = "记录 ID")
    private Long id;

    @Schema(description = "攻击类型：sqlInjection-SQL 注入，xss-跨站脚本，csrf-跨站请求伪造，bruteForce-暴力破解，ddos-DDoS 攻击，crawler-恶意爬虫")
    @Pattern(regexp = "^(sqlInjection|xss|csrf|bruteForce|ddos|crawler)$", message = "攻击类型无效")
    private String attackType;

    @Schema(description = "攻击级别：low-低级，medium-中级，high-高级，critical-紧急")
    @Pattern(regexp = "^(low|medium|high|critical)$", message = "攻击级别无效")
    private String attackLevel;

    @Schema(description = "攻击源 IP")
    private String sourceIp;

    @Schema(description = "拦截状态：intercepted-已拦截，bypassed-已绕过，processing-处理中")
    @Pattern(regexp = "^(intercepted|bypassed|processing)$", message = "拦截状态无效")
    private String interceptStatus;

    @Schema(description = "攻击结果：failed-失败，partial-部分成功，successful-成功")
    @Pattern(regexp = "^(failed|partial|successful)$", message = "攻击结果无效")
    private String attackResult;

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
     * 创建攻击事件请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "创建攻击事件请求")
    public static class CreateRequest {
        @NotBlank(message = "攻击类型不能为空")
        private String attackType;

        @NotBlank(message = "攻击级别不能为空")
        private String attackLevel;

        @NotBlank(message = "攻击源 IP 不能为空")
        private String sourceIp;

        @NotBlank(message = "攻击目标类型不能为空")
        private String targetType;

        private Long targetId;
        private String targetUrl;
        private String attackMethod;
        private String attackTool;
        private String attackPayload;
        private String interceptStatus;
        private String defenseAction;
        private String attackResult;
    }

    /**
     * 更新攻击事件请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "更新攻击事件请求")
    public static class UpdateRequest {
        @NotNull(message = "ID 不能为空")
        private Long id;

        @Pattern(regexp = "^(intercepted|bypassed|processing)$", message = "拦截状态无效")
        private String interceptStatus;

        @Pattern(regexp = "^(blockIP|limitRate|captcha|blockAccount)$", message = "防御措施无效")
        private String defenseAction;

        @Size(max = 1000, message = "处理说明不能超过 1000 字符")
        private String processNote;

        private Long processorId;
    }

    /**
     * 批量封禁 IP 请求
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    @Schema(description = "批量封禁 IP 请求")
    public static class BatchBanIpRequest {
        @NotEmpty(message = "IP 列表不能为空")
        private List<String> ips;

        @NotNull(message = "封禁时长（分钟）不能为空")
        @Min(value = 1, message = "封禁时长最小为 1 分钟")
        private Integer banDuration;

        @NotBlank(message = "封禁原因不能为空")
        private String banReason;

        @NotNull(message = "操作人 ID 不能为空")
        private Long operatorId;
    }
}
