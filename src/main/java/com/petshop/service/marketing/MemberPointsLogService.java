package com.petshop.service.marketing;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.marketing.MemberPointsLog;
import java.util.List;

public interface MemberPointsLogService extends IService<MemberPointsLog> {
    
    List<MemberPointsLog> findByUserMemberId(Integer userMemberId);
    
    List<MemberPointsLog> findByType(String type);
    
    Page<MemberPointsLog> findByUserMemberIdPage(Integer userMemberId, int page, int size);
    
    Page<MemberPointsLog> findLogsPage(Integer userMemberId, String type, int page, int size);
    
    boolean logPointsChange(Integer userMemberId, Integer points, String type, String reason, Integer relatedId);
    
    boolean logPointsEarn(Integer userMemberId, Integer points, String reason, Integer relatedId);
    
    boolean logPointsDeduct(Integer userMemberId, Integer points, String reason, Integer relatedId);
    
    boolean logPointsExpire(Integer userMemberId, Integer points, String reason);
    
    int sumPointsByUserMemberId(Integer userMemberId);
    
    int sumPointsByType(Integer userMemberId, String type);
}
