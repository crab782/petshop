package com.petshop.service.impl.pms;

import com.petshop.entity.pms.PmsServiceStandard;
import com.petshop.service.impl.pms.PmsServiceStandardServiceImpl;


import com.petshop.dto.pms.ServiceStandardRequest;
import com.petshop.service.pms.PmsServiceStandardService;


import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import java.util.List;
import org.springframework.data.domain.Pageable;

@Service
public class PmsServiceStandardServiceImpl implements PmsServiceStandardService {

    @Override
    public Page<PmsServiceStandard> listStandards(Integer merchantId, Integer serviceItemId, String standardType, Integer status, Pageable pageable) {
        return new Page<>();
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
        // TODO: implement
    }

    @Override
    public void batchDelete(List<Integer> ids) {
        // TODO: implement
    }

    @Override
    public void updateStatus(Integer id, Integer status) {
        // TODO: implement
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
