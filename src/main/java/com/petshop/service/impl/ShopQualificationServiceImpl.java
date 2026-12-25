package com.petshop.service.impl;

import com.petshop.service.ShopQualificationService;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.ShopQualification;
import java.util.List;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;

@Service("shopQualificationServiceImpl_com_petshop_service_impl")
public class ShopQualificationServiceImpl extends ServiceImpl<BaseMapper<ShopQualification>, ShopQualification> implements ShopQualificationService {

    public ShopQualificationServiceImpl() { super(); }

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
        // TODO
    }

    @Override
    public boolean verify(Integer id, String status, String remark) {
        return false;
    }

}