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
    private Service service;

    @TableField(exist = false)
    private Department department;

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
    public Integer getServiceId() { return serviceId; }
    public void setServiceId(Integer serviceId) { this.serviceId = serviceId; }
    public Integer getDepartmentId() { return departmentId; }
    public void setDepartmentId(Integer departmentId) { this.departmentId = departmentId; }
    public Service getService() { return service; }
    public void setService(Service service) { this.service = service; }
    public Department getDepartment() { return department; }
    public void setDepartment(Department department) { this.department = department; }
}
