package com.petshop.service.bi.impl;

import com.petshop.service.bi.BiCacheService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class BiCacheServiceImpl implements BiCacheService {

    @Override
    public void clearOverviewCache() {
        log.info("清除概览缓存");
    }

    @Override
    public void clearTrendCache() {
        log.info("清除趋势缓存");
    }

    @Override
    public void clearRankingCache() {
        log.info("清除排行缓存");
    }

    @Override
    public void clearAlertCache() {
        log.info("清除告警缓存");
    }

    @Override
    public void clearRealtimeCache() {
        log.info("清除实时缓存");
    }

    @Override
    public void clearAllCache() {
        log.info("清除所有缓存");
    }

    @Override
    public void warmupCache() {
        log.info("预热缓存");
    }

    @Override
    public Map<String, Long> getCacheStatistics() {
        log.info("获取缓存统计");
        return new HashMap<>();
    }
}
