package com.petshop.service;

import com.petshop.dto.GroupBuyingDTO;
import com.petshop.dto.GroupOrderDTO;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Map;

public interface GroupBuyingService {
    
    GroupBuyingDTO getGroupBuyingById(Integer id);
    
    List<GroupBuyingDTO> getAllGroupBuyings();
    
    Page<GroupBuyingDTO> getGroupBuyings(Pageable pageable);
    
    Page<GroupBuyingDTO> searchGroupBuyings(Integer merchantId, String keyword, String status, Pageable pageable);
    
    GroupBuyingDTO createGroupBuying(GroupBuyingDTO groupBuyingDTO);
    
    GroupBuyingDTO updateGroupBuying(GroupBuyingDTO groupBuyingDTO);
    
    void deleteGroupBuying(Integer id);
    
    void batchDeleteGroupBuyings(List<Integer> ids);
    
    GroupBuyingDTO startGroupBuying(Integer id);
    
    GroupBuyingDTO endGroupBuying(Integer id);
    
    GroupOrderDTO joinGroupBuying(Integer groupId, Integer userId);
    
    List<GroupOrderDTO> getGroupOrders(Integer groupId);
    
    Map<String, Object> getGroupBuyingStatistics(Integer groupId);
    
    Page<GroupOrderDTO> getGroupOrderHistory(Integer userId, Pageable pageable);
}
