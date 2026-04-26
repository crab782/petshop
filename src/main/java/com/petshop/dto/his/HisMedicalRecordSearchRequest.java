package com.petshop.dto.his;

import lombok.Data;

import jakarta.validation.constraints.NotBlank;
import java.time.LocalDateTime;

/**
 * HIS 病历搜索请求 DTO
 */
@Data
public class HisMedicalRecordSearchRequest {

    /**
     * 搜索关键字（病历编号/宠物名称/主人名称）
     */
    private String keyword;

    /**
     * 宠物名称
     */
    private String petName;

    /**
     * 主人名称
     */
    private String ownerName;

    /**
     * 诊断关键字
     */
    private String diagnosis;

    /**
     * 开始时间
     */
    private LocalDateTime startTime;

    /**
     * 结束时间
     */
    private LocalDateTime endTime;

    /**
     * 病历状态
     */
    private String status;

    /**
     * 病历类型
     */
    private String recordType;

    /**
     * 接诊医生 ID
     */
    private Long doctorId;

    /**
     * 就诊部门
     */
    private String department;

    /**
     * 页码
     */
    private Integer pageNum = 1;

    /**
     * 每页大小
     */
    private Integer pageSize = 10;
}
