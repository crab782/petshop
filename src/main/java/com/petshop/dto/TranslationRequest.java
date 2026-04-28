package com.petshop.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.util.List;

@Data
public class TranslationRequest {

    @NotBlank(message = "源语言不能为空")
    private String sourceLanguage;

    @NotBlank(message = "目标语言不能为空")
    private String targetLanguage;

    @NotBlank(message = "翻译内容不能为空")
    private String content;

    private String contentType;

    private String context;

    private List<String> contents;
}
