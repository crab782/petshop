package com.petshop.merchant.lifecycle.service.impl;

import com.petshop.merchant.lifecycle.service.MerchantExitService;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.MerchantExit;
import com.petshop.merchant.lifecycle.dto.ExitFreezeRequest;
import com.petshop.merchant.lifecycle.dto.ExitReviewRequest;
import com.petshop.merchant.lifecycle.dto.MerchantExitRequest;
import java.util.Map;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;

@Service
public class MerchantExitServiceImpl extends ServiceImpl<BaseMapper<MerchantExit>, MerchantExit> implements MerchantExitService {

    public MerchantExitServiceImpl() { super(); }

    @Override
    public MerchantExit applyExit(MerchantExitRequest request) {
        return null;
    }

    @Override
    public MerchantExit getExitById(Long id) {
        return null;
    }

    @Override
    public MerchantExit reviewExit(ExitReviewRequest request) {
        return null;
    }

    @Override
    public MerchantExit freezeMerchant(ExitFreezeRequest request) {
        return null;
    }

    @Override
    public MerchantExit unfreezeMerchant(Integer merchantId, Integer operatorId) {
        return null;
    }

    @Override
    public Page<MerchantExit> getExitList(Map<String, Object> params, int page, int size) {
        return null;
    }

    @Override
    public Map<String, Object> checkExitEligibility(Integer merchantId) {
        return Map.of();
    }

    @Override
    public boolean cancelQualifications(Integer merchantId, Integer operatorId) {
        return false;
    }

    @Override
    public boolean closeAccount(Integer merchantId, Integer operatorId, String closureReason) {
        return false;
    }

    @Override
    public int autoCancelInactiveMerchants() {
        return 0;
    }

}