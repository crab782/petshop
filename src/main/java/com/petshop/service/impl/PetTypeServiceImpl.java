package com.petshop.service.impl;

import com.petshop.entity.PetType;
import com.petshop.service.impl.PetTypeServiceImpl;


import com.petshop.service.PetTypeService;


import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class PetTypeServiceImpl implements PetTypeService {

    @Override
    public PetType create(PetType petType) {
        return null;
    }

    @Override
    public PetType update(PetType petType) {
        return null;
    }

    @Override
    public PetType findById(Integer id) {
        return null;
    }

    @Override
    public List<PetType> findAll() {
        return List.of();
    }

    @Override
    public List<PetType> findActive() {
        return List.of();
    }

    @Override
    public List<PetType> findByEnabled(Boolean enabled) {
        return List.of();
    }

    @Override
    public void delete(Integer id) {
        // TODO: implement
    }

    @Override
    public PetType toggleStatus(Integer id) {
        return null;
    }

    @Override
    public void batchDelete(List<Integer> ids) {
        // TODO: implement
    }

    @Override
    public int batchEnable(List<Integer> ids) {
        return 0;
    }

    @Override
    public int batchDisable(List<Integer> ids) {
        return 0;
    }

    @Override
    public PetType enable(Integer id) {
        return null;
    }

    @Override
    public PetType disable(Integer id) {
        return null;
    }

    @Override
    public long countByEnabled(Boolean enabled) {
        return 0;
    }

    @Override
    public long countByStatus(Boolean enabled) {
        return 0;
    }

    @Override
    public List<PetType> findByStatus(Boolean enabled) {
        return List.of();
    }
}
