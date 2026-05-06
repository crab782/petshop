package com.petshop.service.impl;

import com.petshop.entity.PetChip;
import com.petshop.service.impl.PetChipServiceImpl;


import com.petshop.service.PetChipService;


import org.springframework.stereotype.Service;
import java.util.Map;

@Service
public class PetChipServiceImpl implements PetChipService {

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
        // TODO: implement
    }
}
