package com.petshop.service.impl;

import com.petshop.service.PetChipService;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.PetChip;
import java.util.Map;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;

@Service
public class PetChipServiceImpl extends ServiceImpl<BaseMapper<PetChip>, PetChip> implements PetChipService {

    public PetChipServiceImpl() { super(); }

    @Override
    public Map<String, Object> validateChipCode(String chipCode) {
        return Map.of();
    }

    @Override
    public PetChip getChipByCode(String chipCode) {
        return null;
    }

    @Override
    public PetChip getChipByPetId(Integer petId) {
        return null;
    }

    @Override
    public PetChip create(PetChip petChip) {
        return null;
    }

    @Override
    public PetChip findById(Integer id) {
        return null;
    }

    @Override
    public PetChip update(PetChip petChip) {
        return null;
    }

    @Override
    public boolean activate(Integer chipId) {
        return false;
    }

    @Override
    public void delete(Integer id) {
        // TODO
    }

}