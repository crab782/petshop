package com.petshop.dto.platform;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import jakarta.validation.constraints.Size;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AnnouncementUpdateRequest {
    @Size(max = 200, message = "公告标题不能超过 200 个字符")
    private String title;
    
    private String content;
}
