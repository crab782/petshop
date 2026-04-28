package com.petshop.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateTemplateRequest {
    @NotBlank(message = "模板名称不能为空")
    private String name;

    @NotBlank(message = "模板编码不能为空")
    private String code;

    @NotBlank(message = "模板类型不能为空")
    private String type;

    private List<String> channels;

    @NotBlank(message = "模板标题不能为空")
    private String title;

    @NotBlank(message = "模板内容不能为空")
    private String content;

    private String variables;

    private String description;
}
