package com.petshop.service;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.MembershipLevelRequest;
import com.petshop.dto.PointsUpdateRequest;
import com.petshop.entity.MembershipLevel;
import com.petshop.entity.UserMembership;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public interface MembershipService {

    MembershipLevel createLevel(MembershipLevel level);

    MembershipLevel createMembershipLevel(MembershipLevelRequest request);

    MembershipLevel findLevelById(Integer id);

    List<MembershipLevel> findAllLevels();

    List<MembershipLevel> findActiveLevels();

    Map<String, Object> findLevelsWithPage(String keyword, String status, int page, int size);

    MembershipLevel updateLevel(Integer id, MembershipLevel level);

    void deleteLevel(Integer id);

    UserMembership purchaseMembership(Integer userId, Integer levelId);

    boolean isActiveMember(Integer userId);

    BigDecimal getDiscountRate(Integer userId);

    UserMembership getMembershipByUserId(Integer userId);

    Map<String, Object> getUserMemberships(Integer userId, String status, int page, int size);

    void expireOldMemberships();

    ApiResponse<MembershipLevel> calculateUserLevel(Long userId);

    ApiResponse<Integer> updatePoints(Long userId, PointsUpdateRequest request);

    ApiResponse<Map<String, Object>> getMembershipBenefits(Integer levelId);
}
