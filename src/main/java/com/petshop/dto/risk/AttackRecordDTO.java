package com.petshop.dto.risk;

import com.fasterxml.jackson.annotation.JsonFormat;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * 攻击事件 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "攻击事件信息")
public class AttackRecordDTO {

    @Schema(description = "记录 ID")
    private Long id;

    @Schema(description = "攻击类型：sqlInjection-SQL 注入，xss-跨站脚本，csrf-跨站请求伪造，bruteForce-暴力破解，ddos-DDoS 攻击，crawler-恶意爬虫")
    private String attackType;

    @Schema(description = "攻击级别：low-低级，medium-中级，high-高级，critical-紧急")
    private String attackLevel;

    @Schema(description = "攻击源 IP")
    private String sourceIp;

    @Schema(description = "攻击源地点")
    private String sourceLocation;

    @Schema(description = "攻击目标类型：user-用户，merchant-商家，system-系统，api-API 接口")
    private String targetType;

    @Schema(description = "攻击目标 ID")
    private Long targetId;

    @Schema(description = "攻击目标 URL")
    private String targetUrl;

    @Schema(description = "攻击方式：automatic-自动，manual-手动")
    private String attackMethod;

    @Schema(description = "攻击工具/指纹")
    private String attackTool;

    @Schema(description = "攻击载荷")
    private String attackPayload;

    @Schema(description = "拦截状态：intercepted-已拦截，bypassed-已绕过，processing-处理中")
    private String interceptStatus;

    @Schema(description = "防御措施：blockIP-封禁 IP，limitRate-限流，captcha-验证码，blockAccount-封禁账号")
    private String defenseAction;

    @Schema(description = "攻击结果：failed-失败，partial-部分成功，successful-成功")
    private String attackResult;

    @Schema(description = "损失评估")
    private String damageAssessment;

    @Schema(description = "处理人 ID")
    private Long processorId;

    @Schema(description = "处理时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime processTime;

    @Schema(description = "处理说明")
    private String processNote;

    @Schema(description = "攻击发生时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime attackTime;

    @Schema(description = "创建时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createTime;

    @Schema(description = "更新时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updateTime;

    /**
     * 攻击详情嵌套类
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class AttackDetail {
        @Schema(description = "攻击请求头")
        private String requestHeaders;

        @Schema(description = "攻击请求体")
        private String requestBody;

        @Schema(description = "攻击响应")
        private String response;

        @Schema(description = "攻击频率（次/分钟）")
        private Integer attackFrequency;

        @Schema(description = "建议处理措施")
        private String suggestedAction;
    }
}
