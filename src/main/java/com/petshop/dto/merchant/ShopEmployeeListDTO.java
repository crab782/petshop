package com.petshop.dto.merchant;

import lombok.Data;

import java.io.Serializable;

/**
 * 店铺员工列表查询 DTO
 */
@Data
public class ShopEmployeeListDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    /**
     * 当前页码
     */
    private Integer page = 1;

    /**
     * 每页大小
     */
    private Integer pageSize = 10;

    /**
     * 员工姓名关键字
     */
    private String employeeName;

    /**
     * 职位 ID
     */
    private Integer positionId;

    /**
     * 员工状态：active/inactive/resigned/all
     */
    private String status;

    /**
     * 入职日期开始
     */
    private String joinDateStart;

    /**
     * 入职日期结束
     */
    private String joinDateEnd;
}
