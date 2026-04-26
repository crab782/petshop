package com.petshop.service.bi;

import java.util.List;
import java.util.Map;

/**
 * BI 缓存服务接口
 * 用于管理 BI 相关数据的缓存
 */
public interface BiCacheService {
    
    void clearOverviewCache();
    
    void clearTrendCache();
    
    void clearRankingCache();
    
    void clearAlertCache();
    
    void clearRealtimeCache();
    
    void clearAllCache();
    
    void warmupCache();
    
    Map<String, Long> getCacheStatistics();
}
