package com.petshop.service.impl.pms;

import com.petshop.entity.pms.PmsServiceItem;
import com.petshop.service.impl.pms.PmsServiceItemServiceImpl;


import com.petshop.dto.pms.ServiceItemCreateRequest;
import com.petshop.dto.pms.ServiceItemUpdateRequest;
import com.petshop.service.pms.PmsServiceItemService;


import org.springframework.stereotype.Service;
import java.util.List;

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
        // TODO: implement
    }

    @Override
    public void batchDelete(List<Integer> ids, Integer merchantId) {
        // TODO: implement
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
