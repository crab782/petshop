package com.petshop.service.impl;

import com.petshop.service.impl.MerchantShopServiceImpl;


import com.petshop.service.MerchantShopService;
import com.petshop.entity.Merchant;
import com.petshop.entity.ShopQualification;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import java.util.List;

@Service
public class MerchantShopServiceImpl implements MerchantShopService {

    @Override
    public Merchant getMerchantById(Long merchantId) {
        return null;
    }

    @Override
    public Merchant updateMerchant(Merchant merchant) {
        return null;
    }

    @Override
    public List<ShopQualification> getQualifications(Long merchantId) {
        return List.of();
    }

    @Override
    public ShopQualification getQualificationById(Long qualificationId) {
        return null;
    }

    @Override
    public ShopQualification addQualification(ShopQualification qualification) {
        return null;
    }

    @Override
    public ShopQualification updateQualification(ShopQualification qualification) {
        return null;
    }

    @Override
    public void deleteQualification(Long qualificationId) {
        // TODO: implement
    }

    @Override
    public String uploadMerchantImage(Long merchantId, String imageUrl, String imageType) {
        return "";
    }

    @Override
    public List<String> getMerchantImages(Long merchantId, String imageType) {
        return List.of();
    }

    @Override
    public void deleteMerchantImage(Long merchantId, String imageUrl) {
        // TODO: implement
    }

    @Override
    public Page<ShopQualification> getQualificationsPage(Long merchantId, int page, int size) {
        return new Page<>();
    }

    @Override
    public boolean checkQualificationValid(Long qualificationId) {
        return false;
    }

    @Override
    public void updateQualificationStatus(Long qualificationId, Integer status) {
        // TODO: implement
    }
}
