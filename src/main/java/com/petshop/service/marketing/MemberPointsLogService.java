package com.petshop.service.marketing;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.marketing.MemberPointsLog;
import java.util.List;

public interface MemberPointsLogService extends IService<MemberPointsLog> {
    
    List<MemberPointsLog> findByUserId(Long userId);
    
    List<MemberPointsLog> findByChangeType(String changeType);
    
    Page<MemberPointsLog> findByUserIdPage(Long userId, int page, int size);
    
    Page<MemberPointsLog> findLogsPage(Long userId, String changeType, int page, int size);
    
    boolean logPointsChange(Long userId, Integer points, String changeType, String description, Long sourceId);
    
    boolean logPointsEarn(Long userId, Integer points, String description, Long sourceId);
    
    boolean logPointsDeduct(Long userId, Integer points, String description, Long sourceId);
    
    boolean logPointsExpire(Long userId, Integer points, String description);
    
    int sumPointsByUserId(Long userId);
    
    int sumPointsByChangeType(Long userId, String changeType);
}
