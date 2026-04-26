package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("service_department")
public class ServiceDepartment implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("service_id")
    private Integer serviceId;

    @TableField("department_id")
    private Integer departmentId;

    @TableField(exist = false)
    private PetService service;

    @TableField(exist = false)
    private Department department;
}
