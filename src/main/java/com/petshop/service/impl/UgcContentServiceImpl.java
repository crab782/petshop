package com.petshop.service.impl;

import com.petshop.entity.UgcContent;
import com.petshop.service.impl.UgcContentServiceImpl;


import com.petshop.dto.UgcContentInteractionRequest;
import com.petshop.dto.UgcContentRequest;
import com.petshop.service.UgcContentService;


import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import java.util.List;

@Service
public class UgcContentServiceImpl implements UgcContentService {

    @Override
    public UgcContent publishContent(UgcContentRequest request, Long userId) {
        return null;
    }

    @Override
    public boolean interact(Long contentId, UgcContentInteractionRequest request, Long userId) {
        return false;
    }

    @Override
    public boolean auditContent(Long contentId, String status, String reason, Long auditorId) {
        return false;
    }

    @Override
    public List<UgcContent> getContentsByUserId(Long userId) {
        return List.of();
    }

    @Override
    public Page<UgcContent> getContents(Integer pageNum, Integer pageSize, String status, String contentType) {
        return new Page<>();
    }

    @Override
    public UgcContent getContentById(Long contentId) {
        return null;
    }

    @Override
    public boolean deleteContent(Long contentId, Long userId) {
        return false;
    }
}
