package com.petshop.service.risk.impl;

import com.petshop.service.risk.ImageBlacklistService;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.risk.ImageBlacklistRequest;
import com.petshop.entity.risk.RiskImageBlacklist;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;

@Service
public class ImageBlacklistServiceImpl implements ImageBlacklistService {

    @Override
    public RiskImageBlacklist create(ImageBlacklistRequest.CreateRequest request) {
        return null;
    }

    @Override
    public RiskImageBlacklist update(ImageBlacklistRequest.UpdateRequest request) {
        return null;
    }

    @Override
    public void delete(Long id) {
        // TODO
    }

    @Override
    public void batchOperation(ImageBlacklistRequest.BatchOperationRequest request) {
        // TODO
    }

    @Override
    public RiskImageBlacklist getById(Long id) {
        return null;
    }

    @Override
    public Page<RiskImageBlacklist> getPage(ImageBlacklistRequest request) {
        return null;
    }

    @Override
    public List<RiskImageBlacklist> getAll() {
        return List.of();
    }

    @Override
    public List<RiskImageBlacklist> getByBlacklistType(String blacklistType) {
        return List.of();
    }

    @Override
    public List<RiskImageBlacklist> getByStatus(String status) {
        return List.of();
    }

    @Override
    public List<RiskImageBlacklist> getByEntity(String entityType, Integer entityId) {
        return List.of();
    }

    @Override
    public RiskImageBlacklist getByImageHash(String imageHash) {
        return null;
    }

    @Override
    public List<RiskImageBlacklist> getActive() {
        return List.of();
    }

    @Override
    public boolean isInBlacklist(String imageHash) {
        return false;
    }

    @Override
    public List<Map<String, Object>> countByBlacklistType() {
        return List.of();
    }

    @Override
    public List<Map<String, Object>> countByStatus() {
        return List.of();
    }

    @Override
    public List<Map<String, Object>> countByEntityType() {
        return List.of();
    }

    @Override
    public Long countActive() {
        return 0L;
    }

    @Override
    public Long countTotal() {
        return 0L;
    }

    @Override
    public void expireOverdueBlacklist() {
        // TODO
    }

}