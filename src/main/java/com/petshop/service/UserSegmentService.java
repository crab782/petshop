package com.petshop.service;

import com.petshop.dto.UserSegmentResult;
import com.petshop.dto.UserSegmentRule;
import com.petshop.entity.UserSegment;

import java.util.List;

public interface UserSegmentService {

    List<UserSegmentResult> identifyHighValueUsers();

    List<UserSegmentResult> identifyHighValueUsers(UserSegmentRule rule);

    List<UserSegmentResult> identifyChurnRiskUsers();

    List<UserSegmentResult> identifyChurnRiskUsers(UserSegmentRule rule);

    UserSegment createSegment(UserSegment segment);

    UserSegment getSegmentById(Long segmentId);

    List<UserSegment> getAllSegments();

    List<UserSegment> getActiveSegments();

    List<UserSegmentResult> getSegmentUsers(Long segmentId);

    List<UserSegmentResult> getSegmentUsers(Long segmentId, int page, int size);

    boolean updateSegmentUserCount(Long segmentId);

    UserSegment updateSegment(UserSegment segment);

    boolean deleteSegment(Long segmentId);

    boolean addUsersToSegment(Long segmentId, List<Integer> userIds);

    boolean removeUsersFromSegment(Long segmentId, List<Integer> userIds);

    List<UserSegmentResult> identifyUsersByRule(UserSegmentRule rule);

    int calculateUserValueScore(Integer userId);

    int calculateChurnRiskScore(Integer userId);

    void refreshAllSegments();
}
