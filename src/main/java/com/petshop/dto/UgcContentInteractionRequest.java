package com.petshop.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class UgcContentInteractionRequest {

    @NotBlank(message = "互动类型不能为空")
    private String interactionType;

    private String commentContent;

    private Long parentCommentId;
}
