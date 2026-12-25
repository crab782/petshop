package com.petshop.service.impl;

import com.petshop.service.GroupBuyingService;

import com.petshop.dto.GroupBuyingDTO;
import com.petshop.dto.GroupOrderDTO;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;

@Service
public class GroupBuyingServiceImpl implements GroupBuyingService {

    @Override
    public GroupBuyingDTO getGroupBuyingById(Integer id) {
        return null;
    }

    @Override
    public List<GroupBuyingDTO> getAllGroupBuyings() {
        return List.of();
    }

    @Override
    public Page<GroupBuyingDTO> getGroupBuyings(Pageable pageable) {
        return null;
    }

    @Override
    public Page<GroupBuyingDTO> searchGroupBuyings(Integer merchantId, String keyword, String status, Pageable pageable) {
        return null;
    }

    @Override
    public GroupBuyingDTO createGroupBuying(GroupBuyingDTO groupBuyingDTO) {
        return null;
    }

    @Override
    public GroupBuyingDTO updateGroupBuying(GroupBuyingDTO groupBuyingDTO) {
        return null;
    }

    @Override
    public void deleteGroupBuying(Integer id) {
        // TODO
    }

    @Override
    public void batchDeleteGroupBuyings(List<Integer> ids) {
        // TODO
    }

    @Override
    public GroupBuyingDTO startGroupBuying(Integer id) {
        return null;
    }

    @Override
    public GroupBuyingDTO endGroupBuying(Integer id) {
        return null;
    }

    @Override
    public GroupOrderDTO joinGroupBuying(Integer groupId, Integer userId) {
        return null;
    }

    @Override
    public List<GroupOrderDTO> getGroupOrders(Integer groupId) {
        return List.of();
    }

    @Override
    public Map<String, Object> getGroupBuyingStatistics(Integer groupId) {
        return Map.of();
    }

    @Override
    public Page<GroupOrderDTO> getGroupOrderHistory(Integer userId, Pageable pageable) {
        return null;
    }

}