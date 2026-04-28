package com.petshop.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.UgcContentInteractionRequest;
import com.petshop.dto.UgcContentRequest;
import com.petshop.entity.UgcContent;

import java.util.List;

public interface UgcContentService {

    UgcContent publishContent(UgcContentRequest request, Long userId);

    boolean interact(Long contentId, UgcContentInteractionRequest request, Long userId);

    boolean auditContent(Long contentId, String status, String reason, Long auditorId);

    List<UgcContent> getContentsByUserId(Long userId);

    Page<UgcContent> getContents(Integer pageNum, Integer pageSize, String status, String contentType);

    UgcContent getContentById(Long contentId);

    boolean deleteContent(Long contentId, Long userId);
}
