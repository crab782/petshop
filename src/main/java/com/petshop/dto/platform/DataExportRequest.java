package com.petshop.dto.platform;

import lombok.Data;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.io.Serializable;
import java.util.List;

/**
 * 数据导出请求 DTO
 */
@Data
public class DataExportRequest implements Serializable {
    private static final long serialVersionUID = 1L;

    /**
     * 导出类型：overview/revenue/orders/users/shops/products
     */
    @NotBlank(message = "导出类型不能为空")
    private String exportType;

    /**
     * 开始日期
     */
    @NotNull(message = "开始日期不能为空")
    private String startDate;

    /**
     * 结束日期
     */
    @NotNull(message = "结束日期不能为空")
    private String endDate;

    /**
     * 导出格式：excel/csv/pdf
     */
    private String format = "excel";

    /**
     * 商家 ID（可选，导出特定商家数据）
     */
    private Integer merchantId;

    /**
     * 需要导出的字段列表
     */
    private List<String> fields;
}
