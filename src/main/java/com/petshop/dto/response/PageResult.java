package com.petshop.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * 分页结果 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "分页结果")
public class PageResult<T> {
    @Schema(description = "数据列表")
    private List<T> list;
    
    @Schema(description = "总记录数")
    private Long total;
    
    @Schema(description = "页码")
    private Integer pageNum;
    
    @Schema(description = "每页数量")
    private Integer pageSize;
    
    @Schema(description = "总页数")
    private Integer pages;

    @Schema(description = "当前页")
    private Long current;

    @Schema(description = "每页大小")
    private Long size;
}
