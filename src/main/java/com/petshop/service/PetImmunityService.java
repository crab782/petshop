package com.petshop.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.PetImmunityDTO;
import com.petshop.entity.PetImmunity;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public interface PetImmunityService extends IService<PetImmunity> {

    PetImmunity addImmunityRecord(PetImmunity petImmunity);

    List<PetImmunity> getImmunityByPetId(Integer petId);

    LocalDateTime getNextImmunityDue(Integer petId);

    PetImmunity updateImmunityRecord(PetImmunity petImmunity);

    List<PetImmunity> getExpiringImmunity(int days);

    int getValidImmunityCount(Integer petId);

    PetImmunity invalidateImmunity(Integer id);

    Page<PetImmunity> pageList(int page, int size, Integer petId, Boolean isValid);

    Map<String, Object> generateImmunityReport(Integer petId);
}
