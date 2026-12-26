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

    @Test
    void createPetDefaultsFieldsAndPreservesImages() {
        AdoptionPet pet = new AdoptionPet()
                .setName("花花")
                .setType("")
                .setImages(List.of("/uploads/a.png", "/uploads/b.png"));
        when(mapper.insert(any(AdoptionPet.class))).thenReturn(1);

        AdoptionPet created = service.createPet(pet);

        assertEquals("other", created.getType());
        assertEquals("available", created.getStatus());
        assertEquals(0, created.getAge());
        assertFalse(created.getSterilized());
        assertEquals(List.of("/uploads/a.png", "/uploads/b.png"), created.getImages());
        assertNotNull(created.getCreatedAt());
        verify(mapper).insert(pet);
    }

    @Test
    void createPetRejectsMissingNameAndInvalidType() {
        assertThrows(IllegalArgumentException.class, () -> service.createPet(new AdoptionPet().setName(" ")));
        assertThrows(IllegalArgumentException.class, () -> service.createPet(
                new AdoptionPet().setName("测试").setType("bird")));
        verify(mapper, never()).insert(any(AdoptionPet.class));
    }

    @Test
    void updatePetUpdatesExistingPet() {
        AdoptionPet existing = new AdoptionPet().setId(5).setName("旧名字");
        AdoptionPet updated = new AdoptionPet().setId(5).setName("新名字");
        when(mapper.selectById(5)).thenReturn(existing, updated);
        when(mapper.updateById(any(AdoptionPet.class))).thenReturn(1);

        AdoptionPet result = service.updatePet(5, new AdoptionPet().setName("新名字"));

        assertNotNull(result);
        assertEquals("新名字", result.getName());
        verify(mapper).updateById(argThat(p -> p.getId() == 5 && "新名字".equals(p.getName())));
    }

    @Test
    void updatePetReturnsNullWhenMissing() {
        when(mapper.selectById(99)).thenReturn(null);

        assertNull(service.updatePet(99, new AdoptionPet().setName("不存在")));
        verify(mapper, never()).updateById(any(AdoptionPet.class));
    }

    @Test
    void updatePetStatusAndDeleteCheckState() {
        AdoptionPet existing = new AdoptionPet().setId(6).setStatus("available");
        AdoptionPet updated = new AdoptionPet().setId(6).setStatus("offline");
        when(mapper.selectById(6)).thenReturn(existing, updated);
        when(mapper.updateById(existing)).thenReturn(1);
        when(mapper.selectById(7)).thenReturn(null);
        when(mapper.selectById(8)).thenReturn(new AdoptionPet().setId(8));
        when(mapper.deleteById(8)).thenReturn(1);

        AdoptionPet result = service.updatePetStatus(6, "offline");

        assertEquals("offline", result.getStatus());
        assertFalse(service.deletePet(7));
        assertTrue(service.deletePet(8));
        assertThrows(IllegalArgumentException.class, () -> service.updatePetStatus(6, "bad"));
    }
}
