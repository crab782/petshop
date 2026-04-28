package com.petshop.dto.risk;

import com.fasterxml.jackson.annotation.JsonFormat;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * 数据访问日志 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "数据访问日志信息")
public class DataAccessLogDTO {

    @Schema(description = "日志 ID")
    private Long id;

    @Schema(description = "用户 ID")
    private Long userId;

    @Schema(description = "用户名称")
    private String username;

    @Schema(description = "用户类型：user-用户，merchant-商家，admin-管理员")
    private String userType;

    @Schema(description = "访问模块：user-用户数据，merchant-商家数据，order-订单数据，finance-财务数据，system-系统数据")
    private String accessModule;

    @Schema(description = "访问数据类型：query-查询，export-导出，import-导入，modify-修改，delete-删除")
    private String accessType;

    @Schema(description = "访问的数据表")
    private String tableName;

    @Schema(description = "访问的数据 ID 列表")
    private String dataIds;

    @Schema(description = "访问条数")
    private Integer accessCount;

    @Schema(description = "访问 IP 地址")
    private String accessIp;

    @Schema(description = "访问地点")
    private String accessLocation;

    @Schema(description = "User-Agent")
    private String userAgent;

    @Schema(description = "访问耗时（毫秒）")
    private Long accessDuration;

    @Schema(description = "访问状态：success-成功，fail-失败，forbidden-禁止")
    private String accessStatus;

    @Schema(description = "失败原因")
    private String failReason;

    @Schema(description = "风险等级：none-无风险，low-低风险，medium-中风险，high-高风险")
    private String riskLevel;

    @Schema(description = "访问时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime accessTime;

    @Schema(description = "创建时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createTime;

    /**
     * 访问详情嵌套类
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class AccessDetail {
        @Schema(description = "访问的字段列表")
        private String fieldList;

        @Schema(description = "查询条件")
        private String queryCondition;

        @Schema(description = "访问备注")
        private String remarks;

        @Schema(description = "会话 ID")
        private String sessionId;
    }
}
