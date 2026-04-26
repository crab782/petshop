package com.petshop.service;

import com.petshop.entity.PetType;

import java.util.List;

public interface PetTypeService {

    PetType create(PetType petType);

    PetType update(PetType petType);

    PetType findById(Integer id);

    List<PetType> findAll();

    List<PetType> findActive();

    List<PetType> findByCategory(String category);

    void delete(Integer id);

    PetType toggleStatus(Integer id);

    void batchDelete(List<Integer> ids);

    int batchEnable(List<Integer> ids);

    int batchDisable(List<Integer> ids);

    PetType enable(Integer id);

    PetType disable(Integer id);

    long countByCategory(String category);

    long countByStatus(String status);

    List<PetType> findByStatus(String status);
}
