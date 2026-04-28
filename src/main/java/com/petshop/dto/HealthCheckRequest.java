package com.petshop.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
@Schema(description = "健康检查请求DTO")
public class HealthCheckRequest {

    @NotBlank(message = "服务名称不能为空")
    @Schema(description = "服务名称", required = true)
    private String serviceName;

    @Schema(description = "服务实例ID")
    private String instanceId;

    @Schema(description = "检查类型：full-完整检查, quick-快速检查, custom-自定义检查")
    private String checkType;

    @Schema(description = "检查项列表：database-数据库, cache-缓存, storage-存储, network-网络, memory-内存, cpu-CPU")
    private String checkItems;

    @Schema(description = "超时时间(秒)")
    private Integer timeout;

    @Schema(description = "是否返回详细信息")
    private Boolean detailed;
}
