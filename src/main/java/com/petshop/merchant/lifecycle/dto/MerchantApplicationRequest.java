package com.petshop.merchant.lifecycle.dto;

import lombok.Data;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import java.io.Serializable;

/**
 * 商户入驻申请请求 DTO
 * 用于接收商户入驻申请的表单数据
 *
 * @author PetShop
 * @since 2026-04-26
 */
@Data
public class MerchantApplicationRequest implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 商户类型：individual-个体工商户，enterprise-企业，other-其他
     */
    @NotBlank(message = "商户类型不能为空")
    private String merchantType;

    /**
     * 商户名称
     */
    @NotBlank(message = "商户名称不能为空")
    private String merchantName;

    /**
     * 经营范围
     */
    @NotBlank(message = "经营范围不能为空")
    private String businessScope;

    /**
     * 联系人姓名
     */
    @NotBlank(message = "联系人姓名不能为空")
    private String contactPerson;

    /**
     * 联系人电话
     */
    @NotBlank(message = "联系电话不能为空")
    @Pattern(regexp = "^1[3-9]\\d{9}$", message = "手机号格式不正确")
    private String contactPhone;

    /**
     * 电子邮箱
     */
    @NotBlank(message = "电子邮箱不能为空")
    @Email(message = "邮箱格式不正确")
    private String email;

    /**
     * 经营地址
     */
    @NotBlank(message = "经营地址不能为空")
    private String address;

    /**
     * 备注说明
     */
    private String remark;
}
