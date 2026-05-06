package com.petshop.service.impl.bi;

import com.petshop.service.bi.impl.BiCacheServiceImpl;


import com.petshop.service.bi.BiCacheService;


import org.springframework.stereotype.Service;
import java.util.Map;

@Service
public class BiCacheServiceImpl implements BiCacheService {

    @Override
    public void clearOverviewCache() {
        // TODO: implement
    }

    @Override
    public void clearTrendCache() {
        // TODO: implement
    }

    @Override
    public void clearRankingCache() {
        // TODO: implement
    }

    @Override
    public void clearAlertCache() {
        // TODO: implement
    }

    @Override
    public void clearRealtimeCache() {
        // TODO: implement
    }

    @Override
    public void clearAllCache() {
        // TODO: implement
    }

    @Override
    public void warmupCache() {
        // TODO: implement
    }

    @Override
    public Map<String, Long> getCacheStatistics() {
        return Map.of();
    }
}
