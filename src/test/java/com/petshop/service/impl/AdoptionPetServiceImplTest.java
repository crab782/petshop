package com.petshop.service.impl;

import com.petshop.dto.PageResponse;
import com.petshop.entity.AdoptionPet;
import com.petshop.mapper.AdoptionPetMapper;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AdoptionPetServiceImplTest {

    @Mock
    private AdoptionPetMapper mapper;

    @InjectMocks
    private AdoptionPetServiceImpl service;

    @Test
    void getPetsReturnsPageResponse() {
        AdoptionPet pet = new AdoptionPet().setId(1).setName("旺财").setType("dog");
        when(mapper.selectCount(any())).thenReturn(1L);
        when(mapper.selectList(any())).thenReturn(List.of(pet));

        PageResponse<AdoptionPet> result = service.getPets(null, null, null, null, null, null, 1, 10);

        assertEquals(1, result.getData().size());
        assertEquals("旺财", result.getData().get(0).getName());
        assertEquals(1L, result.getTotal());
        assertEquals(1, result.getPage());
        assertEquals(10, result.getPageSize());
        assertEquals(1, result.getTotalPages());
    }

    @Test
    void getPetsClampsPageAndPageSize() {
        when(mapper.selectCount(any())).thenReturn(0L);
        when(mapper.selectList(any())).thenReturn(List.of());

        PageResponse<AdoptionPet> result = service.getPets("旺", "dog", "male", 1, 5, "available", 0, 1000);

        assertEquals(1, result.getPage());
        assertEquals(100, result.getPageSize());
        assertEquals(0L, result.getTotal());
        verify(mapper).selectCount(any());
        verify(mapper).selectList(any());
    }

    @Test
    void getPetByIdReturnsPetOrNull() {
        AdoptionPet pet = new AdoptionPet().setId(2).setName("小白");
        when(mapper.selectById(2)).thenReturn(pet);
        when(mapper.selectById(3)).thenReturn(null);

        assertSame(pet, service.getPetById(2));
        assertNull(service.getPetById(3));
    }
}
