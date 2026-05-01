package com.petshop.service;

import com.petshop.entity.CrmMember;
import com.petshop.entity.CrmMemberLevel;
import com.petshop.entity.CrmMemberPointsLog;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Map;

public interface CrmMemberService {

    CrmMember getMemberById(Integer id);

    CrmMember getMemberByUserId(Integer userId);

    CrmMember getMemberByPhone(String phone);

    List<CrmMember> getAllMembers();

    org.springframework.data.domain.Page<CrmMember> getMembers(Pageable pageable);

    org.springframework.data.domain.Page<CrmMember> searchMembers(String keyword, String level, String status, Pageable pageable);

    CrmMember createMember(CrmMember member);

    CrmMember updateMember(CrmMember member);

    void deleteMember(Integer id);

    void batchDeleteMembers(List<Integer> ids);

    CrmMemberLevel getMemberLevelById(Integer id);

    List<CrmMemberLevel> getAllMemberLevels();

    CrmMemberLevel createMemberLevel(CrmMemberLevel level);

    CrmMemberLevel updateMemberLevel(CrmMemberLevel level);

    void deleteMemberLevel(Integer id);

    CrmMember addPoints(Integer memberId, Integer points, String type, String description);

    CrmMember deductPoints(Integer memberId, Integer points, String type, String description);

    List<CrmMemberPointsLog> getPointsLogs(Integer memberId);

    CrmMember updateMemberConsumption(Integer memberId, java.math.BigDecimal amount);

    CrmMember autoUpgradeMember(Integer memberId);

    void autoUpgradeAllMembers();

    CrmMember updateMemberLevel(Integer memberId, Integer levelId);

    Map<String, Object> getMemberProfile(Integer memberId);

    Map<String, Object> getMemberStatistics();

    List<CrmMember> getExpiringMembers(Integer days);

    List<CrmMember> getMembersByLevel(Integer levelId);

    CrmMember enableMember(Integer memberId);

    CrmMember disableMember(Integer memberId);

    List<CrmMember> getTopConsumptionMembers(int limit);

    CrmMember calculateAndAddPoints(Integer memberId, java.math.BigDecimal consumptionAmount);
}
