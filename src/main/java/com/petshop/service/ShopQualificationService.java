package com.petshop.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.ShopQualification;

import java.util.List;

/**
 * 店铺资质服务接口
 */
public interface ShopQualificationService extends IService<ShopQualification> {

    List<ShopQualification> getByShopId(Integer shopId);

    ShopQualification create(ShopQualification qualification);

    ShopQualification update(ShopQualification qualification);

    void delete(Integer id);

    boolean verify(Integer id, String status, String remark);
}
