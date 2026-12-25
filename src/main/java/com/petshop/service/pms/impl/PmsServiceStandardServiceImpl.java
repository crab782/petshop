package com.petshop.service.pms.impl;

import com.petshop.service.pms.PmsServiceStandardService;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.pms.ServiceStandardRequest;
import com.petshop.entity.pms.PmsServiceStandard;
import com.baomidou.mybatisplus.extension.service.IService;
import org.springframework.data.domain.Pageable;
import java.util.List;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;

@Service
public class PmsServiceStandardServiceImpl extends ServiceImpl<BaseMapper<PmsServiceStandard>, PmsServiceStandard> implements PmsServiceStandardService {

    public PmsServiceStandardServiceImpl() { super(); }

    @Override
    public Page<PmsServiceStandard> listStandards(Integer merchantId, Integer serviceItemId, String standardType, Integer status, Pageable pageable) {
        return null;
    }

    @Override
    public PmsServiceStandard getById(Integer id) {
        return null;
    }

    @Override
    public PmsServiceStandard create(ServiceStandardRequest request, Integer merchantId) {
        return null;
    }

    @Override
    public PmsServiceStandard update(Integer id, ServiceStandardRequest request) {
        return null;
    }

    @Override
    public void delete(Integer id) {
        // TODO
    }

    @Override
    public void batchDelete(List<Integer> ids) {
        // TODO
    }

    @Override
    public void updateStatus(Integer id, Integer status) {
        // TODO
    }

    @Override
    public List<PmsServiceStandard> listByServiceItemId(Integer serviceItemId) {
        return List.of();
    }

    @Override
    public List<PmsServiceStandard> listByMerchantId(Integer merchantId) {
        return List.of();
    }

    @Override
    public List<PmsServiceStandard> listMandatoryStandards(Integer merchantId) {
        return List.of();
    }

}