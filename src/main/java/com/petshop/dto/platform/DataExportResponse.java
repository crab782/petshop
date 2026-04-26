package com.petshop.dto.platform;

import lombok.Data;

import java.io.Serializable;

/**
 * 数据导出响应 DTO
 */
@Data
public class DataExportResponse implements Serializable {
    private static final long serialVersionUID = 1L;

    /**
     * 文件 URL
     */
    private String fileUrl;

    /**
     * 文件名
     */
    private String fileName;

    /**
     * 文件大小（字节）
     */
    private Long fileSize;

    /**
     * 导出状态：success/failed
     */
    private String status;

    /**
     * 错误信息
     */
    private String errorMessage;

    /**
     * 导出时间
     */
    private String exportTime;
}
