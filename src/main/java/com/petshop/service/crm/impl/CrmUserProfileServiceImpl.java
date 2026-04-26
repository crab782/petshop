package com.petshop.service.crm.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.User;
import com.petshop.entity.crm.CrmUserProfile;
import com.petshop.entity.crm.CrmUserTag;
import com.petshop.mapper.UserMapper;
import com.petshop.mapper.crm.CrmUserProfileMapper;
import com.petshop.mapper.crm.CrmUserTagMapper;
import com.petshop.service.crm.CrmUserProfileService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class CrmUserProfileServiceImpl implements CrmUserProfileService {

    @Autowired
    private CrmUserProfileMapper crmUserProfileMapper;

    @Autowired
    private CrmUserTagMapper crmUserTagMapper;

    @Autowired
    private UserMapper userMapper;

    @Override
    public CrmUserProfile getProfileByUserId(Integer userId) {
        return crmUserProfileMapper.selectByUserId(userId);
    }

    @Override
    public CrmUserProfile createProfile(CrmUserProfile profile) {
        profile.setCreatedAt(LocalDateTime.now());
        profile.setUpdatedAt(LocalDateTime.now());
        crmUserProfileMapper.insert(profile);
        return profile;
    }

    @Override
    public CrmUserProfile updateProfile(CrmUserProfile profile) {
        profile.setUpdatedAt(LocalDateTime.now());
        crmUserProfileMapper.updateById(profile);
        return profile;
    }

    @Override
    public Page<CrmUserProfile> getProfiles(int page, int size, String keyword, String riskLevel, String churnRisk) {
        Page<CrmUserProfile> mpPage = new Page<>(page, size);
        LambdaQueryWrapper<CrmUserProfile> wrapper = new LambdaQueryWrapper<>();
        
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.and(w -> w
                .like(CrmUserProfile::getNickname, keyword)
                .or()
                .like(CrmUserProfile::getPhone, keyword)
                .or()
                .like(CrmUserProfile::getEmail, keyword));
        }
        
        if (riskLevel != null && !riskLevel.isEmpty()) {
            wrapper.eq(CrmUserProfile::getRiskLevel, riskLevel);
        }
        
        if (churnRisk != null && !churnRisk.isEmpty()) {
            wrapper.eq(CrmUserProfile::getChurnRisk, churnRisk);
        }
        
        wrapper.orderByDesc(CrmUserProfile::getCreatedAt);
        
        return crmUserProfileMapper.selectPage(mpPage, wrapper);
    }

    @Override
    public CrmUserProfile updateRiskLevel(Integer userId, String riskLevel) {
        CrmUserProfile profile = crmUserProfileMapper.selectByUserId(userId);
        if (profile != null) {
            profile.setRiskLevel(riskLevel);
            profile.setUpdatedAt(LocalDateTime.now());
            crmUserProfileMapper.updateById(profile);
        }
        return profile;
    }

    @Override
    public CrmUserProfile updateChurnRisk(Integer userId, String churnRisk) {
        CrmUserProfile profile = crmUserProfileMapper.selectByUserId(userId);
        if (profile != null) {
            profile.setChurnRisk(churnRisk);
            profile.setUpdatedAt(LocalDateTime.now());
            crmUserProfileMapper.updateById(profile);
        }
        return profile;
    }

    @Override
    public List<CrmUserTag> getUserTags(Integer userId) {
        return crmUserTagMapper.selectByUserId(userId);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void updateUserTags(Integer userId, List<CrmUserTag> tags) {
        crmUserTagMapper.deleteByUserId(userId);
        if (tags != null && !tags.isEmpty()) {
            for (CrmUserTag tag : tags) {
                tag.setUserId(userId);
                tag.setCreatedAt(LocalDateTime.now());
                tag.setUpdatedAt(LocalDateTime.now());
                crmUserTagMapper.insert(tag);
            }
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void freezeUser(Integer userId, String reason) {
        User user = userMapper.selectById(userId);
        if (user != null) {
            user.setStatus("frozen");
            userMapper.updateById(user);
            
            CrmUserProfile profile = crmUserProfileMapper.selectByUserId(userId);
            if (profile != null) {
                profile.setRiskLevel("high");
                profile.setUpdatedAt(LocalDateTime.now());
                crmUserProfileMapper.updateById(profile);
            }
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void unfreezeUser(Integer userId) {
        User user = userMapper.selectById(userId);
        if (user != null) {
            user.setStatus("active");
            userMapper.updateById(user);
            
            CrmUserProfile profile = crmUserProfileMapper.selectByUserId(userId);
            if (profile != null) {
                profile.setRiskLevel("low");
                profile.setUpdatedAt(LocalDateTime.now());
                crmUserProfileMapper.updateById(profile);
            }
        }
    }

    @Override
    public Map<String, Object> getUserStatistics() {
        Map<String, Object> stats = new HashMap<>();
        
        LambdaQueryWrapper<CrmUserProfile> countWrapper = new LambdaQueryWrapper<>();
        long totalCount = crmUserProfileMapper.selectCount(countWrapper);
        stats.put("totalUsers", totalCount);
        
        LambdaQueryWrapper<CrmUserProfile> highRiskWrapper = new LambdaQueryWrapper<>();
        highRiskWrapper.eq(CrmUserProfile::getRiskLevel, "high");
        long highRiskCount = crmUserProfileMapper.selectCount(highRiskWrapper);
        stats.put("highRiskUsers", highRiskCount);
        
        LambdaQueryWrapper<CrmUserProfile> churnWrapper = new LambdaQueryWrapper<>();
        churnWrapper.eq(CrmUserProfile::getChurnRisk, "high");
        long churnCount = crmUserProfileMapper.selectCount(churnWrapper);
        stats.put("churnRiskUsers", churnCount);
        
        return stats;
    }
}
