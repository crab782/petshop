package com.petshop.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.PetChip;

import java.util.Map;

/**
 * 宠物芯片服务接口
 */
public interface PetChipService extends IService<PetChip> {

    Map<String, Object> validateChipCode(String chipCode);

    PetChip getChipByCode(String chipCode);

    PetChip getChipByPetId(Integer petId);

    PetChip create(PetChip petChip);

    PetChip findById(Integer id);

    PetChip update(PetChip petChip);

    boolean activate(Integer chipId);

    void delete(Integer id);
}
