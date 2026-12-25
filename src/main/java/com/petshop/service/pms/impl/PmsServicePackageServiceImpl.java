package com.petshop.service.pms.impl;

import com.petshop.service.pms.PmsServicePackageService;
import com.petshop.dto.pms.*;
import com.petshop.entity.pms.PmsServicePackage;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class PmsServicePackageServiceImpl implements PmsServicePackageService {

    @Override
    public List<PmsServicePackage> findByMerchantId(Integer merchantId) {
        return List.of();
    }

    @Override
    public PmsServicePackage findById(Integer id) {
        return null;
    }

    @Override
    public PmsServicePackage findByIdWithMerchant(Integer id) {
        return null;
    }

    @Override
    public PmsServicePackage create(ServicePackageCreateRequest request, Integer merchantId) {
        return null;
    }

    @Override
    public PmsServicePackage update(Integer id, ServicePackageUpdateRequest request, Integer merchantId) {
        return null;
    }

    @Override
    public void delete(Integer id, Integer merchantId) {
        // TODO
    }

    @Override
    public int batchUpdateStatus(List<Integer> ids, Integer status, Integer merchantId) {
        return 0;
    }

    @Override
    public PmsServicePackage enableServicePackage(Integer id, Integer merchantId) {
        return null;
    }

    @Override
    public PmsServicePackage disableServicePackage(Integer id, Integer merchantId) {
        return null;
    }

}