package com.petshop.service.crm;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.crm.CrmUserProfile;
import com.petshop.entity.crm.CrmUserTag;

import java.util.List;
import java.util.Map;

public interface CrmUserProfileService {

    CrmUserProfile getProfileByUserId(Integer userId);

    CrmUserProfile createProfile(CrmUserProfile profile);

    CrmUserProfile updateProfile(CrmUserProfile profile);

    Page<CrmUserProfile> getProfiles(int page, int size, String keyword, String riskLevel, String churnRisk);

    CrmUserProfile updateRiskLevel(Integer userId, String riskLevel);

    CrmUserProfile updateChurnRisk(Integer userId, String churnRisk);

    List<CrmUserTag> getUserTags(Integer userId);

    void updateUserTags(Integer userId, List<CrmUserTag> tags);

    void freezeUser(Integer userId, String reason);

    void unfreezeUser(Integer userId);

    Map<String, Object> getUserStatistics();
}
