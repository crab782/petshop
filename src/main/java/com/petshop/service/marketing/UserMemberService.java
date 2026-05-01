package com.petshop.service.marketing;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.marketing.UserMember;
import java.math.BigDecimal;
import java.util.List;

public interface UserMemberService extends IService<UserMember> {
    
    UserMember findByUserId(Integer userId);
    
    List<UserMember> findByLevelId(Integer levelId);
    
    List<UserMember> findByStatus(String status);
    
    Page<UserMember> findMembersPage(Integer levelId, String status, int page, int size);
    
    boolean registerMember(Integer userId);
    
    boolean upgradeLevel(Integer userId, Integer newLevelId);
    
    boolean addPoints(Integer userId, Integer points, String reason);
    
    boolean deductPoints(Integer userId, Integer points, String reason);
    
    boolean addConsumption(Integer userId, BigDecimal amount);
    
    boolean checkMemberExists(Integer userId);
    
    boolean updateMemberInfo(UserMember userMember);
    
    Long calculateLevelByPoints(Integer points);
    
    Long calculateLevelByConsumption(BigDecimal consumption);
}
