package com.petshop.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class EventPropertyDTO {

    @NotBlank(message = "属性键不能为空")
    @Size(max = 128, message = "属性键长度不能超过128个字符")
    private String key;

    private String value;

    private String type;
}
