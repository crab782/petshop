package com.petshop.service.marketing;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.marketing.SeckillActivity;
import java.time.LocalDateTime;
import java.util.List;

public interface SeckillActivityService extends IService<SeckillActivity> {
    
    List<SeckillActivity> findByStatus(String status);
    
    List<SeckillActivity> findOngoingActivities(LocalDateTime now);
    
    List<SeckillActivity> findUpcomingActivities(LocalDateTime now);
    
    Page<SeckillActivity> findActivitiesPage(String status, int page, int size);
    
    boolean createActivity(SeckillActivity activity);
    
    boolean updateActivity(SeckillActivity activity);
    
    boolean startActivity(Integer activityId);
    
    boolean endActivity(Integer activityId);
    
    boolean cancelActivity(Integer activityId);
    
    boolean checkActivityValid(Integer activityId);
    
    boolean deductStock(Integer activityId, Integer quantity);
    
    boolean restoreStock(Integer activityId, Integer quantity);
    
    int getRemainingStock(Integer activityId);
}
