package com.petshop.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.Data;

@Data
@Schema(description = "分页请求基类")
public class PageRequestDTO {
    
    @Min(value = 1, message = "页码最小为1")
    @Schema(description = "页码", example = "1", defaultValue = "1")
    private Integer pageNum = 1;
    
    @Min(value = 1, message = "每页大小最小为1")
    @Max(value = 100, message = "每页大小最大为100")
    @Schema(description = "每页大小", example = "10", defaultValue = "10")
    private Integer pageSize = 10;
    
    @Schema(description = "排序字段", example = "createdAt")
    private String sortBy;
    
    @Schema(description = "排序方向", example = "desc", allowableValues = {"asc", "desc"})
    private String sortOrder = "desc";
    
    @Schema(description = "搜索关键词")
    private String keyword;
    
    public int getOffset() {
        return (pageNum - 1) * pageSize;
    }
}
