package com.petshop.controller.api;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.petshop.dto.PageResponse;
import com.petshop.entity.AdoptionPet;
import com.petshop.mapper.UserMapper;
import com.petshop.service.AdoptionAuditService;
import com.petshop.service.AdoptionPetService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.converter.json.MappingJackson2HttpMessageConverter;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
class AdoptionControllerTest {

    @Mock
    private AdoptionPetService adoptionPetService;

    @Mock
    private AdoptionAuditService adoptionAuditService;

    @Mock
    private UserMapper userMapper;

    @InjectMocks
    private AdoptionController controller;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        ObjectMapper objectMapper = new ObjectMapper();
        objectMapper.registerModule(new JavaTimeModule());
        controller = new AdoptionController();
        ReflectionTestUtils.setField(controller, "adoptionPetService", adoptionPetService);
        ReflectionTestUtils.setField(controller, "adoptionAuditService", adoptionAuditService);
        ReflectionTestUtils.setField(controller, "userMapper", userMapper);
        mockMvc = MockMvcBuilders.standaloneSetup(controller)
                .setMessageConverters(new MappingJackson2HttpMessageConverter(objectMapper))
                .build();
    }

    @Test
    void listPetsReturnsPageResponse() throws Exception {
        AdoptionPet pet = new AdoptionPet()
                .setId(1)
                .setName("旺财")
                .setType("dog")
                .setBreed("金毛")
                .setAge(3)
                .setGender("male")
                .setStatus("available");
        PageResponse<AdoptionPet> page = PageResponse.<AdoptionPet>builder()
                .data(List.of(pet))
                .total(1L)
                .page(1)
                .pageSize(10)
                .totalPages(1)
                .build();
        when(adoptionPetService.getPets(any(), any(), any(), any(), any(), any(), anyInt(), anyInt()))
                .thenReturn(page);

        mockMvc.perform(get("/api/adoptions/pets")
                        .param("page", "1")
                        .param("pageSize", "10")
                        .param("type", "dog"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.total").value(1))
                .andExpect(jsonPath("$.data.page").value(1))
                .andExpect(jsonPath("$.data.pageSize").value(10))
                .andExpect(jsonPath("$.data.data[0].name").value("旺财"))
                .andExpect(jsonPath("$.data.data[0].type").value("dog"));
    }

    @Test
    void getPetDetailReturnsPet() throws Exception {
        AdoptionPet pet = new AdoptionPet()
                .setId(2)
                .setName("小白")
                .setType("cat")
                .setBreed("英短")
                .setAge(2)
                .setGender("female")
                .setStatus("available");
        when(adoptionPetService.getPetById(2)).thenReturn(pet);

        mockMvc.perform(get("/api/adoptions/pets/2"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.id").value(2))
                .andExpect(jsonPath("$.data.name").value("小白"));
    }

    @Test
    void getPetDetailReturnsNotFoundWhenMissing() throws Exception {
        when(adoptionPetService.getPetById(999)).thenReturn(null);

        mockMvc.perform(get("/api/adoptions/pets/999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value(404))
                .andExpect(jsonPath("$.message").value("领养宠物不存在"));
    }
}
