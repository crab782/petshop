package com.petshop.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.time.LocalDate;
import java.util.List;

@Data
public class OperationUserUpdateRequest {
    
    @Size(max = 50, message = "用户名长度不能超过 50 个字符")
    private String username;
    
    @Size(min = 6, max = 100, message = "密码长度必须在 6-100 个字符之间")
    private String password;
    
    @Size(max = 50, message = "真实姓名长度不能超过 50 个字符")
    private String realName;
    
    @Size(max = 20, message = "员工编号长度不能超过 20 个字符")
    private String employeeId;
    
    @Email(message = "邮箱格式不正确")
    @Size(max = 100, message = "邮箱长度不能超过 100 个字符")
    private String email;
    
    @Size(max = 20, message = "手机号长度不能超过 20 个字符")
    private String phone;
    
    private String avatar;
    
    @Size(max = 50, message = "部门名称长度不能超过 50 个字符")
    private String department;
    
    @Size(max = 50, message = "职位名称长度不能超过 50 个字符")
    private String position;
    
    private LocalDate entryDate;
    
    private List<Integer> roleIds;
}
