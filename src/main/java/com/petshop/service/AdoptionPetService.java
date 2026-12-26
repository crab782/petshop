package com.petshop.service;

import com.petshop.dto.PageResponse;
import com.petshop.entity.AdoptionPet;

public interface AdoptionPetService {

    PageResponse<AdoptionPet> getPets(String keyword, String type, String gender,
                                     Integer minAge, Integer maxAge, String status,
                                     int page, int pageSize);

    AdoptionPet getPetById(Integer id);
}
