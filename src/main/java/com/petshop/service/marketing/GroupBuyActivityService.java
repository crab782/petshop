package com.petshop.service.marketing;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.marketing.GroupBuyActivity;
import java.time.LocalDateTime;
import java.util.List;

public interface GroupBuyActivityService extends IService<GroupBuyActivity> {
    
    List<GroupBuyActivity> findByStatus(String status);
    
    List<GroupBuyActivity> findOngoingActivities(LocalDateTime now);
    
    List<GroupBuyActivity> findUpcomingActivities(LocalDateTime now);
    
    Page<GroupBuyActivity> findActivitiesPage(String status, int page, int size);
    
    boolean createActivity(GroupBuyActivity activity);
    
    boolean updateActivity(GroupBuyActivity activity);
    
    boolean startActivity(Integer activityId);
    
    boolean endActivity(Integer activityId);
    
    boolean cancelActivity(Integer activityId);
    
    boolean checkActivityValid(Integer activityId);
    
    boolean incrementJoinedCount(Integer activityId);
    
    boolean decrementJoinedCount(Integer activityId);
    
    boolean incrementSuccessCount(Integer activityId);
}
