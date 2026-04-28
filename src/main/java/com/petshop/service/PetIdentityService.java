package com.petshop.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.PetIdentity;

import java.util.List;
import java.util.Map;

/**
 * 宠物身份服务接口
 */
public interface PetIdentityService extends IService<PetIdentity> {

    PetIdentity create(PetIdentity petIdentity);

    PetIdentity findById(Integer id);

    List<PetIdentity> findByUserId(Integer userId);

    Map<String, Object> search(Integer userId, String name, String type,
                               String healthStatus, Boolean isLost,
                               int pageNum, int pageSize);

    PetIdentity update(PetIdentity petIdentity);

    void delete(Integer id);

    Map<String, Object> generateArchive(Integer petId);

    boolean registerLost(Integer petId, java.time.LocalDateTime lostTime,
                         String lostLocation, String description);

    boolean markFound(Integer petId);
}
