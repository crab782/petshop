package com.petshop.dto;

import lombok.Data;
import java.time.LocalDateTime;

/**
 * 公文阅读记录 DTO
 */
@Data
public class OaDocumentReadDTO {
    /**
     * 阅读记录 ID
     */
    private Long id;

    /**
     * 公文 ID
     */
    private Long documentId;

    /**
     * 用户 ID
     */
    private Long userId;

    /**
     * 阅读时间
     */
    private LocalDateTime readAt;

    /**
     * 阅读状态（unread, read, confirmed）
     */
    private String status;

    /**
     * 用户姓名
     */
    private String userName;

    /**
     * 用户头像
     */
    private String userAvatar;
}
