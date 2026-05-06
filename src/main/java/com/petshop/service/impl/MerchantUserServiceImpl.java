package com.petshop.service.impl;

import com.petshop.entity.MerchantUser;
import com.petshop.service.impl.MerchantUserServiceImpl;


import com.petshop.service.MerchantUserService;


import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import java.util.List;
import org.springframework.data.domain.Pageable;

@Service
public class MerchantUserServiceImpl implements MerchantUserService {

    @Override
    public MerchantUser registerEmployee(MerchantUser user, String password) {
        return null;
    }

    @Override
    public MerchantUser login(String phone, String password) {
        return null;
    }

    @Override
    public List<MerchantUser> findByMerchantId(Integer merchantId) {
        return List.of();
    }

    @Override
    public MerchantUser findById(Integer id) {
        return null;
    }

    @Override
    public MerchantUser updateRole(Integer id, String role) {
        return null;
    }

    @Override
    public MerchantUser updateStatus(Integer id, String status) {
        return null;
    }

    @Override
    public void deleteEmployee(Integer id) {
        // TODO: implement
    }

    @Override
    public MerchantUser findByPhone(String phone) {
        return null;
    }

    @Override
    public MerchantUser findByEmail(String email) {
        return null;
    }

    @Override
    public MerchantUser updateEmployee(MerchantUser user) {
        return null;
    }

    @Override
    public Page<MerchantUser> findByMerchantIdWithPagination(Integer merchantId, Pageable pageable) {
        return new Page<>();
    }

    @Override
    public void changePassword(Integer id, String oldPassword, String newPassword) {
        // TODO: implement
    }
}
