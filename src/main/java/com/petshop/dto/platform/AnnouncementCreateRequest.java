package com.petshop.dto.platform;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AnnouncementCreateRequest {
    @NotBlank(message = "公告标题不能为空")
    @Size(max = 200, message = "公告标题不能超过 200 个字符")
    private String title;
    
    @NotBlank(message = "公告内容不能为空")
    private String content;
    
    private String status;
}
