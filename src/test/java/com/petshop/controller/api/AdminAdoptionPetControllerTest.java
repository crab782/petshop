package com.petshop.controller.api;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.petshop.dto.PageResponse;
import com.petshop.entity.AdoptionPet;
import com.petshop.service.AdoptionPetService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.http.converter.json.MappingJackson2HttpMessageConverter;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
class AdminAdoptionPetControllerTest {

    @Mock
    private AdoptionPetService adoptionPetService;

    private MockMvc mockMvc;
    private ObjectMapper objectMapper;

    @BeforeEach
    void setUp() {
        objectMapper = new ObjectMapper();
        objectMapper.registerModule(new JavaTimeModule());
        AdminAdoptionPetController controller = new AdminAdoptionPetController();
        ReflectionTestUtils.setField(controller, "adoptionPetService", adoptionPetService);
        mockMvc = MockMvcBuilders.standaloneSetup(controller)
                .setMessageConverters(new MappingJackson2HttpMessageConverter(objectMapper))
                .build();
    }

    @Test
    void listPetsReturnsPageResponse() throws Exception {
        AdoptionPet pet = new AdoptionPet().setId(1).setName("旺财").setStatus("available");
        when(adoptionPetService.getPets(any(), any(), any(), any(), any(), any(), eq(1), eq(10)))
                .thenReturn(PageResponse.<AdoptionPet>builder()
                        .data(List.of(pet)).total(1L).page(1).pageSize(10).totalPages(1).build());

        mockMvc.perform(get("/api/admin/adoption-pets"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.total").value(1))
                .andExpect(jsonPath("$.data.data[0].name").value("旺财"));
    }

    @Test
    void createPetReturnsCreatedAndImages() throws Exception {
        AdoptionPet created = new AdoptionPet()
                .setId(10)
                .setName("多图宠物")
                .setType("cat")
                .setStatus("available")
                .setImages(List.of("/uploads/a.png", "/uploads/b.png"));
        when(adoptionPetService.createPet(any(AdoptionPet.class))).thenReturn(created);

        mockMvc.perform(post("/api/admin/adoption-pets")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"多图宠物\",\"type\":\"cat\",\"images\":[\"/uploads/a.png\",\"/uploads/b.png\"]}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.id").value(10))
                .andExpect(jsonPath("$.data.images[0]").value("/uploads/a.png"))
                .andExpect(jsonPath("$.data.images[1]").value("/uploads/b.png"));
    }

    @Test
    void createPetReturnsBadRequestForInvalidInput() throws Exception {
        when(adoptionPetService.createPet(any(AdoptionPet.class)))
                .thenThrow(new IllegalArgumentException("宠物名称不能为空"));

        mockMvc.perform(post("/api/admin/adoption-pets")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value(400))
                .andExpect(jsonPath("$.message").value("宠物名称不能为空"));
    }

    @Test
    void updatePetStatusAndDeleteWork() throws Exception {
        AdoptionPet offline = new AdoptionPet().setId(10).setStatus("offline");
        when(adoptionPetService.updatePetStatus(10, "offline")).thenReturn(offline);
        when(adoptionPetService.deletePet(10)).thenReturn(true);
        when(adoptionPetService.deletePet(11)).thenReturn(false);

        mockMvc.perform(put("/api/admin/adoption-pets/10/status").param("status", "offline"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("offline"));

        mockMvc.perform(delete("/api/admin/adoption-pets/10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));

        mockMvc.perform(delete("/api/admin/adoption-pets/11"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value(404));
    }
}
