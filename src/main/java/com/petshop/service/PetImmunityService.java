package com.petshop.service;

import com.petshop.entity.PetImmunity;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public interface PetImmunityService {

    PetImmunity addImmunityRecord(PetImmunity petImmunity);

    List<PetImmunity> getImmunityByPetId(Integer petId);

    List<PetImmunity> getNextImmunityDue(Integer petId);

    List<PetImmunity> getExpiredImmunity(Integer petId);

    PetImmunity findById(Integer id);

    PetImmunity updateImmunityRecord(PetImmunity petImmunity);

    boolean markInvalid(Integer id);

    void delete(Integer id);

    Map<String, Object> getImmunityStats(Integer petId);
}
