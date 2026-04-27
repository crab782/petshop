package com.petshop.service.risk.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.risk.ImageBlacklistRequest;
import com.petshop.entity.risk.RiskImageBlacklist;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.risk.RiskImageBlacklistMapper;
import com.petshop.service.risk.ImageBlacklistService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 图片审核黑名单服务实现类
 * 负责图片审核黑名单管理、黑名单检查等功能
 *
 * @author PetShop
 * @since 2026-04-26
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class ImageBlacklistServiceImpl implements ImageBlacklistService {

    private final RiskImageBlacklistMapper blacklistMapper;

    @Override
    @Transactional
    public RiskImageBlacklist create(ImageBlacklistRequest.CreateRequest request) {
        RiskImageBlacklist blacklist = new RiskImageBlacklist();
        blacklist.setImageHash(request.getImageHash())
                .setImageUrl(request.getImageUrl())
                .setBlacklistType(request.getBlacklistType())
                .setReason(request.getReason())
                .setEntityType(request.getEntityType())
                .setEntityId(request.getEntityId())
                .setOperatorId(request.getOperatorId())
                .setExpiresAt(request.getExpiresAt())
                .setStatus("active");

        blacklistMapper.insert(blacklist);
        log.info("创建黑名单记录，id={}, imageHash={}, type={}", blacklist.getId(), request.getImageHash(), request.getBlacklistType());
        return blacklist;
    }

    @Override
    @Transactional
    public RiskImageBlacklist update(ImageBlacklistRequest.UpdateRequest request) {
        RiskImageBlacklist blacklist = getById(request.getId());
        
        if (request.getBlacklistType() != null) {
            blacklist.setBlacklistType(request.getBlacklistType());
        }
        if (request.getReason() != null) {
            blacklist.setReason(request.getReason());
        }
        if (request.getStatus() != null) {
            blacklist.setStatus(request.getStatus());
        }
        if (request.getExpiresAt() != null) {
            blacklist.setExpiresAt(request.getExpiresAt());
        }

        blacklistMapper.updateById(blacklist);
        log.info("更新黑名单记录，id={}", request.getId());
        return blacklist;
    }

    @Override
    @Transactional
    public void delete(Long id) {
        RiskImageBlacklist blacklist = getById(id);
        blacklistMapper.deleteById(id);
        log.info("删除黑名单记录，id={}", id);
    }

    @Override
    @Transactional
    public void batchOperation(ImageBlacklistRequest.BatchOperationRequest request) {
        for (Long id : request.getIds()) {
            RiskImageBlacklist blacklist = getById(id);
            
            switch (request.getOperation()) {
                case "activate":
                    blacklist.setStatus("active");
                    break;
                case "expire":
                    blacklist.setStatus("expired");
                    break;
                case "remove":
                    blacklist.setStatus("removed");
                    break;
                case "delete":
                    blacklistMapper.deleteById(id);
                    continue;
            }
            
            if (!"delete".equals(request.getOperation())) {
                blacklistMapper.updateById(blacklist);
            }
        }
        log.info("批量操作黑名单记录，operation={}, count={}", request.getOperation(), request.getIds().size());
    }

    @Override
    public RiskImageBlacklist getById(Long id) {
        RiskImageBlacklist blacklist = blacklistMapper.selectById(id);
        if (blacklist == null) {
            throw new BusinessException("黑名单记录不存在");
        }
        return blacklist;
    }

    @Override
    public Page<RiskImageBlacklist> getPage(ImageBlacklistRequest request) {
        Page<RiskImageBlacklist> page = new Page<>(request.getPageNum(), request.getPageSize());
        
        LambdaQueryWrapper<RiskImageBlacklist> wrapper = new LambdaQueryWrapper<>();
        if (StringUtils.hasText(request.getImageHash())) {
            wrapper.eq(RiskImageBlacklist::getImageHash, request.getImageHash());
        }
        if (StringUtils.hasText(request.getImageUrl())) {
            wrapper.like(RiskImageBlacklist::getImageUrl, request.getImageUrl());
        }
        if (StringUtils.hasText(request.getBlacklistType())) {
            wrapper.eq(RiskImageBlacklist::getBlacklistType, request.getBlacklistType());
        }
        if (StringUtils.hasText(request.getEntityType())) {
            wrapper.eq(RiskImageBlacklist::getEntityType, request.getEntityType());
        }
        if (request.getEntityId() != null) {
            wrapper.eq(RiskImageBlacklist::getEntityId, request.getEntityId());
        }
        if (StringUtils.hasText(request.getStatus())) {
            wrapper.eq(RiskImageBlacklist::getStatus, request.getStatus());
        }
        
        wrapper.orderByDesc(RiskImageBlacklist::getCreatedAt);
        return blacklistMapper.selectPage(page, wrapper);
    }

    @Override
    public List<RiskImageBlacklist> getAll() {
        return blacklistMapper.selectList(new LambdaQueryWrapper<RiskImageBlacklist>().orderByDesc(RiskImageBlacklist::getCreatedAt));
    }

    @Override
    public List<RiskImageBlacklist> getByBlacklistType(String blacklistType) {
        return blacklistMapper.selectList(new LambdaQueryWrapper<RiskImageBlacklist>()
                .eq(RiskImageBlacklist::getBlacklistType, blacklistType)
                .orderByDesc(RiskImageBlacklist::getCreatedAt));
    }

    @Override
    public List<RiskImageBlacklist> getByStatus(String status) {
        return blacklistMapper.selectList(new LambdaQueryWrapper<RiskImageBlacklist>()
                .eq(RiskImageBlacklist::getStatus, status)
                .orderByDesc(RiskImageBlacklist::getCreatedAt));
    }

    @Override
    public List<RiskImageBlacklist> getByEntity(String entityType, Integer entityId) {
        return blacklistMapper.selectByEntity(entityType, entityId);
    }

    @Override
    public RiskImageBlacklist getByImageHash(String imageHash) {
        return blacklistMapper.selectByImageHash(imageHash);
    }

    @Override
    public List<RiskImageBlacklist> getActive() {
        return blacklistMapper.selectActive();
    }

    @Override
    public boolean isInBlacklist(String imageHash) {
        Long count = blacklistMapper.isInBlacklist(imageHash);
        return count != null && count > 0;
    }

    @Override
    public List<Map<String, Object>> countByBlacklistType() {
        return blacklistMapper.groupByBlacklistType();
    }

    @Override
    public List<Map<String, Object>> countByStatus() {
        return blacklistMapper.groupByStatus();
    }

    @Override
    public List<Map<String, Object>> countByEntityType() {
        return blacklistMapper.groupByEntityType();
    }

    @Override
    public Long countActive() {
        return blacklistMapper.countActive();
    }

    @Override
    public Long countTotal() {
        return blacklistMapper.selectCount(null);
    }

    @Override
    @Transactional
    @Scheduled(cron = "0 0 2 * * ?")
    public void expireOverdueBlacklist() {
        List<RiskImageBlacklist> expiredList = blacklistMapper.selectExpired();
        for (RiskImageBlacklist blacklist : expiredList) {
            blacklist.setStatus("expired");
            blacklistMapper.updateById(blacklist);
            log.info("黑名单记录已过期，id={}", blacklist.getId());
        }
        log.info("过期黑名单处理完成，共处理{}条记录", expiredList.size());
    }
}
