package com.petshop.service.impl;

import com.petshop.service.MembershipService;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.MembershipLevelRequest;
import com.petshop.dto.PointsUpdateRequest;
import com.petshop.entity.MembershipLevel;
import com.petshop.entity.UserMembership;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;

@Service
public class MembershipServiceImpl implements MembershipService {

    @Override
    public MembershipLevel createLevel(MembershipLevel level) {
        return null;
    }

    @Override
    public MembershipLevel createMembershipLevel(MembershipLevelRequest request) {
        return null;
    }

    @Override
    public MembershipLevel findLevelById(Integer id) {
        return null;
    }

    @Override
    public List<MembershipLevel> findAllLevels() {
        return List.of();
    }

    @Override
    public List<MembershipLevel> findActiveLevels() {
        return List.of();
    }

    @Override
    public Map<String, Object> findLevelsWithPage(String keyword, String status, int page, int size) {
        return Map.of();
    }

    @Override
    public MembershipLevel updateLevel(Integer id, MembershipLevel level) {
        return null;
    }

    @Override
    public void deleteLevel(Integer id) {
        // TODO
    }

    @Override
    public UserMembership purchaseMembership(Integer userId, Integer levelId) {
        return null;
    }

    @Override
    public boolean isActiveMember(Integer userId) {
        return false;
    }

    @Override
    public BigDecimal getDiscountRate(Integer userId) {
        return null;
    }

    @Override
    public UserMembership getMembershipByUserId(Integer userId) {
        return null;
    }

    @Override
    public Map<String, Object> getUserMemberships(Integer userId, String status, int page, int size) {
        return Map.of();
    }

    @Override
    public void expireOldMemberships() {
        // TODO
    }

    @Override
    public ApiResponse<MembershipLevel> calculateUserLevel(Long userId) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<Integer> updatePoints(Long userId, PointsUpdateRequest request) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<Map<String, Object>> getMembershipBenefits(Integer levelId) {
        return ApiResponse.success(null);
    }

}