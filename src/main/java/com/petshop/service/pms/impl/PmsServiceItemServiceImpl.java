package com.petshop.service.pms.impl;

import com.petshop.service.pms.PmsServiceItemService;
import com.petshop.dto.pms.*;
import com.petshop.entity.pms.PmsServiceItem;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class PmsServiceItemServiceImpl implements PmsServiceItemService {

    @Override
    public List<PmsServiceItem> findByMerchantId(Integer merchantId) {
        return List.of();
    }

    @Override
    public List<PmsServiceItem> findByMerchantIdAndStatus(Integer merchantId, Integer status) {
        return List.of();
    }

    @Override
    public PmsServiceItem findById(Integer id) {
        return null;
    }

    @Override
    public PmsServiceItem findByIdWithMerchant(Integer id) {
        return null;
    }

    @Override
    public PmsServiceItem create(ServiceItemCreateRequest request, Integer merchantId) {
        return null;
    }

    @Override
    public PmsServiceItem update(Integer id, ServiceItemUpdateRequest request, Integer merchantId) {
        return null;
    }

    @Override
    public void delete(Integer id, Integer merchantId) {
        // TODO
    }

    @Override
    public void batchDelete(List<Integer> ids, Integer merchantId) {
        // TODO
    }

    @Override
    public int batchUpdateStatus(List<Integer> ids, Integer status, Integer merchantId) {
        return 0;
    }

    @Override
    public PmsServiceItem enableServiceItem(Integer id, Integer merchantId) {
        return null;
    }

    @Override
    public PmsServiceItem disableServiceItem(Integer id, Integer merchantId) {
        return null;
    }

}