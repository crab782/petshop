package com.petshop.service;

import com.petshop.dto.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Map;

public interface DistributionService {
    
    DistributionDTO getDistributionByUserId(Integer userId);
    
    List<DistributionDTO> getAllDistributors();
    
    Page<DistributionDTO> getDistributors(Pageable pageable);
    
    DistributionDTO createDistributor(DistributionDTO distributionDTO);
    
    DistributionDTO updateDistributor(DistributionDTO distributionDTO);
    
    void deleteDistributor(Integer userId);
    
    DistributionDTO activateDistributor(Integer userId);
    
    DistributionDTO deactivateDistributor(Integer userId);
    
    DistributionOrderDTO createDistributionOrder(Integer orderId, Integer userId);
    
    List<DistributionOrderDTO> getDistributionOrders(Integer distributorId);
    
    Page<DistributionOrderDTO> getDistributionOrderHistory(Integer distributorId, Pageable pageable);
    
    WithdrawalDTO createWithdrawal(WithdrawalDTO withdrawalDTO);
    
    WithdrawalDTO processWithdrawal(Integer withdrawalId, Integer adminId, String remark);
    
    WithdrawalDTO approveWithdrawal(Integer withdrawalId, Integer adminId);
    
    WithdrawalDTO rejectWithdrawal(Integer withdrawalId, Integer adminId, String reason);
    
    Page<WithdrawalDTO> getWithdrawals(Pageable pageable);
    
    Page<WithdrawalDTO> searchWithdrawals(String status, String keyword, Pageable pageable);
    
    CommissionStatsDTO getCommissionStatistics(Integer distributorId);
    
    DistributionTreeDTO getDistributionTree(Integer userId);
    
    Map<String, Object> getDistributionOverview();
    
    List<DistributionDTO> getSubDistributors(Integer userId);
}
