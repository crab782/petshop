package com.petshop.service.marketing.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.entity.marketing.MemberLevel;
import com.petshop.entity.marketing.UserMember;
import com.petshop.mapper.marketing.UserMemberMapper;
import com.petshop.service.marketing.MemberLevelService;
import com.petshop.service.marketing.UserMemberService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class UserMemberServiceImpl extends ServiceImpl<UserMemberMapper, UserMember> implements UserMemberService {
    
    @Autowired
    private MemberLevelService memberLevelService;
    
    @Override
    public UserMember findByUserId(Integer userId) {
        return lambdaQuery()
                .eq(UserMember::getUserId, userId)
                .one();
    }
    
    @Override
    public List<UserMember> findByLevelId(Integer levelId) {
        return lambdaQuery()
                .eq(UserMember::getLevelId, levelId)
                .orderByDesc(UserMember::getTotalAmount)
                .list();
    }
    
    @Override
    public List<UserMember> findByStatus(String status) {
        return lambdaQuery()
                .eq(UserMember::getStatus, status)
                .orderByDesc(UserMember::getCreatedAt)
                .list();
    }
    
    @Override
    public Page<UserMember> findMembersPage(Integer levelId, String status, int page, int size) {
        LambdaQueryWrapper<UserMember> wrapper = new LambdaQueryWrapper<>();
        if (levelId != null) {
            wrapper.eq(UserMember::getLevelId, levelId);
        }
        if (status != null && !status.isEmpty()) {
            wrapper.eq(UserMember::getStatus, status);
        }
        wrapper.orderByDesc(UserMember::getCreatedAt);
        return page(new Page<>(page, size), wrapper);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean registerMember(Integer userId) {
        if (checkMemberExists(userId)) {
            return false;
        }
        
        MemberLevel defaultLevel = memberLevelService.findByPoints(0);
        if (defaultLevel == null) {
            List<MemberLevel> levels = memberLevelService.findByStatus("enabled");
            if (!levels.isEmpty()) {
                defaultLevel = levels.get(0);
            }
        }
        
        UserMember userMember = new UserMember();
        userMember.setUserId(userId.longValue());
        userMember.setLevelId(defaultLevel != null ? defaultLevel.getId() : null);
        userMember.setTotalPoints(0);
        userMember.setAvailablePoints(0);
        userMember.setTotalAmount(BigDecimal.ZERO);
        userMember.setStatus("active");
        userMember.setRegisterTime(LocalDateTime.now());
        
        return save(userMember);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean upgradeLevel(Integer userId, Integer newLevelId) {
        UserMember userMember = findByUserId(userId);
        if (userMember == null) {
            return false;
        }
        
        MemberLevel newLevel = memberLevelService.getById(newLevelId);
        if (newLevel == null) {
            return false;
        }
        
        userMember.setLevelId(newLevelId.longValue());
        return updateById(userMember);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean addPoints(Integer userId, Integer points, String reason) {
        UserMember userMember = findByUserId(userId);
        if (userMember == null) {
            return false;
        }
        
        userMember.setTotalPoints(userMember.getTotalPoints() + points);
        userMember.setAvailablePoints(userMember.getAvailablePoints() + points);
        return updateById(userMember);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean deductPoints(Integer userId, Integer points, String reason) {
        UserMember userMember = findByUserId(userId);
        if (userMember == null) {
            return false;
        }
        
        if (userMember.getAvailablePoints() < points) {
            return false;
        }
        
        userMember.setAvailablePoints(userMember.getAvailablePoints() - points);
        return updateById(userMember);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean addConsumption(Integer userId, BigDecimal amount) {
        UserMember userMember = findByUserId(userId);
        if (userMember == null) {
            return false;
        }
        
        BigDecimal currentAmount = userMember.getTotalAmount() != null ? userMember.getTotalAmount() : BigDecimal.ZERO;
        userMember.setTotalAmount(currentAmount.add(amount));
        
        Long newLevelId = calculateLevelByConsumption(currentAmount.add(amount));
        if (newLevelId != null && !newLevelId.equals(userMember.getLevelId())) {
            userMember.setLevelId(newLevelId);
        }
        
        return updateById(userMember);
    }
    
    @Override
    public boolean checkMemberExists(Integer userId) {
        return lambdaQuery()
                .eq(UserMember::getUserId, userId)
                .exists();
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean updateMemberInfo(UserMember userMember) {
        return updateById(userMember);
    }
    
    @Override
    public Long calculateLevelByPoints(Integer points) {
        MemberLevel level = memberLevelService.findByPoints(points);
        return level != null ? level.getId() : null;
    }
    
    @Override
    public Long calculateLevelByConsumption(BigDecimal consumption) {
        MemberLevel level = memberLevelService.findByConsumption(consumption);
        return level != null ? level.getId() : null;
    }
}
