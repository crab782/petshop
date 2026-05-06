package com.petshop.service.impl;

import com.petshop.entity.ShopQualification;
import com.petshop.service.impl.ShopQualificationServiceImpl;


import com.petshop.service.ShopQualificationService;


import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class ShopQualificationServiceImpl implements ShopQualificationService {

    @Override
    public List<ShopQualification> getByShopId(Integer shopId) {
        return List.of();
    }

    @Override
    public ShopQualification create(ShopQualification qualification) {
        return null;
    }

    @Override
    public ShopQualification update(ShopQualification qualification) {
        return null;
    }

    @Override
    public void delete(Integer id) {
        // TODO: implement
    }

    @Override
    public boolean verify(Integer id, String status, String remark) {
        return false;
    }
}
