package com.petshop.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.MerchantUser;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface MerchantUserService {
    
    MerchantUser registerEmployee(MerchantUser user, String password);
    
    MerchantUser login(String phone, String password);
    
    List<MerchantUser> findByMerchantId(Integer merchantId);
    
    MerchantUser findById(Integer id);
    
    MerchantUser updateRole(Integer id, String role);
    
    MerchantUser updateStatus(Integer id, String status);
    
    void deleteEmployee(Integer id);
    
    MerchantUser findByPhone(String phone);
    
    MerchantUser findByEmail(String email);
    
    MerchantUser updateEmployee(MerchantUser user);
    
    Page<MerchantUser> findByMerchantIdWithPagination(Integer merchantId, Pageable pageable);
    
    void changePassword(Integer id, String oldPassword, String newPassword);
}
