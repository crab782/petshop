package com.petshop.service.crm.impl;

import com.petshop.service.crm.CrmUserProfileService;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.crm.CrmUserProfile;
import com.petshop.entity.crm.CrmUserTag;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;

@Service
public class CrmUserProfileServiceImpl implements CrmUserProfileService {

    @Override
    public CrmUserProfile getProfileByUserId(Integer userId) {
        return null;
    }

    @Override
    public CrmUserProfile createProfile(CrmUserProfile profile) {
        return null;
    }

    @Override
    public CrmUserProfile updateProfile(CrmUserProfile profile) {
        return null;
    }

    @Override
    public Page<CrmUserProfile> getProfiles(int page, int size, String keyword, String riskLevel, String churnRisk) {
        return null;
    }

    @Override
    public CrmUserProfile updateRiskLevel(Integer userId, String riskLevel) {
        return null;
    }

    @Override
    public CrmUserProfile updateChurnRisk(Integer userId, String churnRisk) {
        return null;
    }

    @Override
    public List<CrmUserTag> getUserTags(Integer userId) {
        return List.of();
    }

    @Override
    public void updateUserTags(Integer userId, List<CrmUserTag> tags) {
        // TODO
    }

    @Override
    public void freezeUser(Integer userId, String reason) {
        // TODO
    }

    @Override
    public void unfreezeUser(Integer userId) {
        // TODO
    }

    @Override
    public Map<String, Object> getUserStatistics() {
        return Map.of();
    }

}