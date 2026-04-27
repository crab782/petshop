package com.petshop.service.marketing;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.marketing.LiveActivity;
import java.time.LocalDateTime;
import java.util.List;

public interface LiveActivityService extends IService<LiveActivity> {
    
    List<LiveActivity> findByStatus(String status);
    
    List<LiveActivity> findOngoingLives(LocalDateTime now);
    
    List<LiveActivity> findUpcomingLives(LocalDateTime now);
    
    Page<LiveActivity> findLivesPage(String status, int page, int size);
    
    boolean createLive(LiveActivity liveActivity);
    
    boolean updateLive(LiveActivity liveActivity);
    
    boolean startLive(Integer liveId);
    
    boolean endLive(Integer liveId);
    
    boolean cancelLive(Integer liveId);
    
    boolean incrementViewerCount(Integer liveId);
    
    boolean decrementViewerCount(Integer liveId);
    
    boolean incrementProductCount(Integer liveId);
    
    boolean updateMaxViewerCount(Integer liveId, Integer currentCount);
}
