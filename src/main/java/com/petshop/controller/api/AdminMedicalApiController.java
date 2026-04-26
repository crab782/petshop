package com.petshop.controller.api;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.dto.BatchOperationRequest;
import com.petshop.dto.PageResponse;
import com.petshop.entity.Department;
import com.petshop.entity.HealthPackage;
import com.petshop.entity.MedicalRecordTemplate;
import com.petshop.entity.PetType;
import com.petshop.entity.ServiceCategory;
import com.petshop.service.DepartmentService;
import com.petshop.service.HealthPackageService;
import com.petshop.service.MedicalRecordTemplateService;
import com.petshop.service.PetTypeService;
import com.petshop.service.ServiceCategoryService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@Tag(name = "平台端-医疗服务管理", description = "平台管理员使用的医疗服务相关API，包括服务分类、宠物类型、科室、病历模板、健康套餐管理")
public class AdminMedicalApiController {

    @Autowired
    private ServiceCategoryService serviceCategoryService;

    @Autowired
    private PetTypeService petTypeService;

    @Autowired
    private DepartmentService departmentService;

    @Autowired
    private MedicalRecordTemplateService medicalRecordTemplateService;

    @Autowired
    private HealthPackageService healthPackageService;

    // ==================== Service Category Management ====================

    @GetMapping("/service-categories")
    @Operation(summary = "获取服务分类列表（分页）", description = "分页获取服务分类列表，支持按状态筛选")
    public ApiResponse<PageResponse<ServiceCategory>> listServiceCategories(
            @Parameter(description = "页码") @RequestParam(defaultValue = "1") int page,
            @Parameter(description = "每页条数") @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "状态筛选") @RequestParam(required = false) String status) {
        List<ServiceCategory> allCategories = serviceCategoryService.findAll();
        
        if (status != null && !status.isEmpty()) {
            allCategories = allCategories.stream()
                    .filter(c -> status.equals(c.getStatus()))
                    .toList();
        }

        int total = allCategories.size();
        int fromIndex = (page - 1) * size;
        int toIndex = Math.min(fromIndex + size, total);
        
        List<ServiceCategory> pageData = fromIndex < total 
                ? allCategories.subList(fromIndex, toIndex) 
                : List.of();

        PageResponse<ServiceCategory> response = PageResponse.<ServiceCategory>builder()
                .data(pageData)
                .total((long) total)
                .page(page)
                .pageSize(size)
                .totalPages((int) Math.ceil((double) total / size))
                .build();

        return ApiResponse.success(response);
    }

    @GetMapping("/service-categories/tree")
    @Operation(summary = "获取服务分类树形结构", description = "获取完整的服务分类树形结构数据")
    public ApiResponse<List<ServiceCategory>> getServiceCategoryTree() {
        List<ServiceCategory> tree = serviceCategoryService.findTree();
        return ApiResponse.success(tree);
    }

    @PostMapping("/service-categories")
    @Operation(summary = "创建服务分类", description = "创建新的服务分类")
    public ApiResponse<ServiceCategory> createServiceCategory(
            @RequestBody ServiceCategory serviceCategory) {
        ServiceCategory created = serviceCategoryService.create(serviceCategory);
        return ApiResponse.success(created);
    }

    @PutMapping("/service-categories/{id}")
    @Operation(summary = "更新服务分类", description = "根据ID更新服务分类信息")
    public ApiResponse<ServiceCategory> updateServiceCategory(
            @Parameter(description = "分类ID") @PathVariable Integer id,
            @RequestBody ServiceCategory serviceCategory) {
        serviceCategory.setId(id);
        ServiceCategory updated = serviceCategoryService.update(serviceCategory);
        return ApiResponse.success(updated);
    }

    @DeleteMapping("/service-categories/{id}")
    @Operation(summary = "删除服务分类", description = "根据ID删除服务分类，若存在子分类则无法删除")
    public ApiResponse<Boolean> deleteServiceCategory(
            @Parameter(description = "分类ID") @PathVariable Integer id) {
        serviceCategoryService.delete(id);
        return ApiResponse.success(true);
    }

    @PutMapping("/service-categories/{id}/status")
    @Operation(summary = "切换服务分类状态", description = "启用或禁用服务分类")
    public ApiResponse<ServiceCategory> toggleServiceCategoryStatus(
            @Parameter(description = "分类ID") @PathVariable Integer id) {
        ServiceCategory category = serviceCategoryService.toggleStatus(id);
        return ApiResponse.success(category);
    }

    @PostMapping("/service-categories/batch-delete")
    @Operation(summary = "批量删除服务分类", description = "批量删除多个服务分类")
    public ApiResponse<Boolean> batchDeleteServiceCategories(@RequestBody BatchOperationRequest request) {
        serviceCategoryService.batchDelete(request.getIds());
        return ApiResponse.success(true);
    }

    @PostMapping("/service-categories/batch-enable")
    @Operation(summary = "批量启用服务分类", description = "批量启用多个服务分类")
    public ApiResponse<Integer> batchEnableServiceCategories(@RequestBody BatchOperationRequest request) {
        int count = serviceCategoryService.batchEnable(request.getIds());
        return ApiResponse.success(count);
    }

    @PostMapping("/service-categories/batch-disable")
    @Operation(summary = "批量禁用服务分类", description = "批量禁用多个服务分类")
    public ApiResponse<Integer> batchDisableServiceCategories(@RequestBody BatchOperationRequest request) {
        int count = serviceCategoryService.batchDisable(request.getIds());
        return ApiResponse.success(count);
    }

    // ==================== Pet Type Management ====================

    @GetMapping("/pet-types")
    @Operation(summary = "获取宠物类型列表", description = "获取所有宠物类型列表，支持按状态筛选")
    public ApiResponse<List<PetType>> listPetTypes(
            @Parameter(description = "状态筛选") @RequestParam(required = false) String status) {
        List<PetType> petTypes;
        if (status != null && !status.isEmpty()) {
            Boolean enabled = "enabled".equals(status) || "true".equals(status);
            petTypes = petTypeService.findByStatus(enabled);
        } else {
            petTypes = petTypeService.findAll();
        }
        return ApiResponse.success(petTypes);
    }

    @GetMapping("/pet-types/{id}")
    @Operation(summary = "获取宠物类型详情", description = "根据ID获取宠物类型详细信息")
    public ApiResponse<PetType> getPetTypeDetail(
            @Parameter(description = "宠物类型ID") @PathVariable Integer id) {
        PetType petType = petTypeService.findById(id);
        return ApiResponse.success(petType);
    }

    @PostMapping("/pet-types")
    @Operation(summary = "创建宠物类型", description = "创建新的宠物类型")
    public ApiResponse<PetType> createPetType(@RequestBody PetType petType) {
        PetType created = petTypeService.create(petType);
        return ApiResponse.success(created);
    }

    @PutMapping("/pet-types/{id}")
    @Operation(summary = "更新宠物类型", description = "根据ID更新宠物类型信息")
    public ApiResponse<PetType> updatePetType(
            @Parameter(description = "宠物类型ID") @PathVariable Integer id,
            @RequestBody PetType petType) {
        petType.setId(id);
        PetType updated = petTypeService.update(petType);
        return ApiResponse.success(updated);
    }

    @DeleteMapping("/pet-types/{id}")
    @Operation(summary = "删除宠物类型", description = "根据ID删除宠物类型")
    public ApiResponse<Boolean> deletePetType(
            @Parameter(description = "宠物类型ID") @PathVariable Integer id) {
        petTypeService.delete(id);
        return ApiResponse.success(true);
    }

    @PutMapping("/pet-types/{id}/status")
    @Operation(summary = "切换宠物类型状态", description = "启用或禁用宠物类型")
    public ApiResponse<PetType> togglePetTypeStatus(
            @Parameter(description = "宠物类型ID") @PathVariable Integer id) {
        PetType petType = petTypeService.toggleStatus(id);
        return ApiResponse.success(petType);
    }

    @PostMapping("/pet-types/batch-delete")
    @Operation(summary = "批量删除宠物类型", description = "批量删除多个宠物类型")
    public ApiResponse<Boolean> batchDeletePetTypes(@RequestBody BatchOperationRequest request) {
        petTypeService.batchDelete(request.getIds());
        return ApiResponse.success(true);
    }

    @PostMapping("/pet-types/batch-enable")
    @Operation(summary = "批量启用宠物类型", description = "批量启用多个宠物类型")
    public ApiResponse<Integer> batchEnablePetTypes(@RequestBody BatchOperationRequest request) {
        int count = petTypeService.batchEnable(request.getIds());
        return ApiResponse.success(count);
    }

    @PostMapping("/pet-types/batch-disable")
    @Operation(summary = "批量禁用宠物类型", description = "批量禁用多个宠物类型")
    public ApiResponse<Integer> batchDisablePetTypes(@RequestBody BatchOperationRequest request) {
        int count = petTypeService.batchDisable(request.getIds());
        return ApiResponse.success(count);
    }

    // ==================== Department Management ====================

    @GetMapping("/departments")
    @Operation(summary = "获取科室列表（分页）", description = "分页获取科室列表，支持按宠物类型和状态筛选")
    public ApiResponse<PageResponse<Department>> listDepartments(
            @Parameter(description = "页码") @RequestParam(defaultValue = "1") int page,
            @Parameter(description = "每页条数") @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "宠物类型ID") @RequestParam(required = false) Integer petTypeId,
            @Parameter(description = "状态筛选") @RequestParam(required = false) String status) {
        List<Department> allDepartments;
        
        if (petTypeId != null) {
            allDepartments = departmentService.findByPetTypeId(petTypeId);
        } else if (status != null && !status.isEmpty()) {
            Boolean enabled = "enabled".equals(status) || "true".equals(status);
            allDepartments = departmentService.findByStatus(enabled);
        } else {
            allDepartments = departmentService.findAll();
        }

        int total = allDepartments.size();
        int fromIndex = (page - 1) * size;
        int toIndex = Math.min(fromIndex + size, total);
        
        List<Department> pageData = fromIndex < total 
                ? allDepartments.subList(fromIndex, toIndex) 
                : List.of();

        PageResponse<Department> response = PageResponse.<Department>builder()
                .data(pageData)
                .total((long) total)
                .page(page)
                .pageSize(size)
                .totalPages((int) Math.ceil((double) total / size))
                .build();

        return ApiResponse.success(response);
    }

    @GetMapping("/departments/{id}")
    @Operation(summary = "获取科室详情", description = "根据ID获取科室详细信息，包含关联的宠物类型信息")
    public ApiResponse<Department> getDepartmentDetail(
            @Parameter(description = "科室ID") @PathVariable Integer id) {
        Department department = departmentService.findByIdWithPetType(id);
        if (department == null) {
            department = departmentService.findById(id);
        }
        return ApiResponse.success(department);
    }

    @PostMapping("/departments")
    @Operation(summary = "创建科室", description = "创建新的科室")
    public ApiResponse<Department> createDepartment(@RequestBody Department department) {
        Department created = departmentService.create(department);
        return ApiResponse.success(created);
    }

    @PutMapping("/departments/{id}")
    @Operation(summary = "更新科室", description = "根据ID更新科室信息")
    public ApiResponse<Department> updateDepartment(
            @Parameter(description = "科室ID") @PathVariable Integer id,
            @RequestBody Department department) {
        department.setId(id);
        Department updated = departmentService.update(department);
        return ApiResponse.success(updated);
    }

    @DeleteMapping("/departments/{id}")
    @Operation(summary = "删除科室", description = "根据ID删除科室")
    public ApiResponse<Boolean> deleteDepartment(
            @Parameter(description = "科室ID") @PathVariable Integer id) {
        departmentService.delete(id);
        return ApiResponse.success(true);
    }

    @GetMapping("/departments/by-pet-type/{petTypeId}")
    @Operation(summary = "根据宠物类型获取科室列表", description = "获取指定宠物类型下的所有科室")
    public ApiResponse<List<Department>> getDepartmentsByPetType(
            @Parameter(description = "宠物类型ID") @PathVariable Integer petTypeId) {
        List<Department> departments = departmentService.findByPetTypeId(petTypeId);
        return ApiResponse.success(departments);
    }

    @PostMapping("/departments/batch-delete")
    @Operation(summary = "批量删除科室", description = "批量删除多个科室")
    public ApiResponse<Boolean> batchDeleteDepartments(@RequestBody BatchOperationRequest request) {
        departmentService.batchDelete(request.getIds());
        return ApiResponse.success(true);
    }

    @PostMapping("/departments/batch-enable")
    @Operation(summary = "批量启用科室", description = "批量启用多个科室")
    public ApiResponse<Integer> batchEnableDepartments(@RequestBody BatchOperationRequest request) {
        int count = departmentService.batchEnable(request.getIds());
        return ApiResponse.success(count);
    }

    @PostMapping("/departments/batch-disable")
    @Operation(summary = "批量禁用科室", description = "批量禁用多个科室")
    public ApiResponse<Integer> batchDisableDepartments(@RequestBody BatchOperationRequest request) {
        int count = departmentService.batchDisable(request.getIds());
        return ApiResponse.success(count);
    }

    // ==================== Medical Record Template Management ====================

    @GetMapping("/medical-templates")
    @Operation(summary = "获取病历模板列表", description = "分页获取病历模板列表")
    public ApiResponse<PageResponse<MedicalRecordTemplate>> listMedicalTemplates(
            @Parameter(description = "页码") @RequestParam(defaultValue = "1") int page,
            @Parameter(description = "每页条数") @RequestParam(defaultValue = "10") int size) {
        Page<MedicalRecordTemplate> pageRequest = new Page<>(page, size);
        IPage<MedicalRecordTemplate> result = medicalRecordTemplateService.getAll(pageRequest);

        PageResponse<MedicalRecordTemplate> response = PageResponse.<MedicalRecordTemplate>builder()
                .data(result.getRecords())
                .total(result.getTotal())
                .page((int) result.getCurrent())
                .pageSize((int) result.getSize())
                .totalPages((int) result.getPages())
                .build();

        return ApiResponse.success(response);
    }

    @PostMapping("/medical-templates")
    @Operation(summary = "创建病历模板", description = "创建新的病历模板")
    public ApiResponse<MedicalRecordTemplate> createMedicalTemplate(
            @RequestBody MedicalRecordTemplate template) {
        MedicalRecordTemplate created = medicalRecordTemplateService.create(template);
        return ApiResponse.success(created);
    }

    @PutMapping("/medical-templates/{id}")
    @Operation(summary = "更新病历模板", description = "根据ID更新病历模板信息")
    public ApiResponse<MedicalRecordTemplate> updateMedicalTemplate(
            @Parameter(description = "模板ID") @PathVariable Integer id,
            @RequestBody MedicalRecordTemplate template) {
        template.setId(id);
        MedicalRecordTemplate updated = medicalRecordTemplateService.update(template);
        return ApiResponse.success(updated);
    }

    @DeleteMapping("/medical-templates/{id}")
    @Operation(summary = "删除病历模板", description = "根据ID删除病历模板")
    public ApiResponse<Boolean> deleteMedicalTemplate(
            @Parameter(description = "模板ID") @PathVariable Integer id) {
        medicalRecordTemplateService.delete(id);
        return ApiResponse.success(true);
    }

    @PostMapping("/medical-templates/batch-delete")
    @Operation(summary = "批量删除病历模板", description = "批量删除多个病历模板")
    public ApiResponse<Boolean> batchDeleteMedicalTemplates(@RequestBody BatchOperationRequest request) {
        medicalRecordTemplateService.batchDelete(request.getIds());
        return ApiResponse.success(true);
    }

    @PostMapping("/medical-templates/batch-enable")
    @Operation(summary = "批量启用病历模板", description = "批量启用多个病历模板")
    public ApiResponse<Integer> batchEnableMedicalTemplates(@RequestBody BatchOperationRequest request) {
        int count = medicalRecordTemplateService.batchEnable(request.getIds());
        return ApiResponse.success(count);
    }

    @PostMapping("/medical-templates/batch-disable")
    @Operation(summary = "批量禁用病历模板", description = "批量禁用多个病历模板")
    public ApiResponse<Integer> batchDisableMedicalTemplates(@RequestBody BatchOperationRequest request) {
        int count = medicalRecordTemplateService.batchDisable(request.getIds());
        return ApiResponse.success(count);
    }

    // ==================== Health Package Management ====================

    @GetMapping("/health-packages")
    @Operation(summary = "获取健康套餐列表（分页）", description = "分页获取健康套餐列表，支持关键字、状态、宠物类型筛选")
    public ApiResponse<PageResponse<HealthPackage>> listHealthPackages(
            @Parameter(description = "页码") @RequestParam(defaultValue = "1") int page,
            @Parameter(description = "每页条数") @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "搜索关键字") @RequestParam(required = false) String keyword,
            @Parameter(description = "状态筛选") @RequestParam(required = false) String status,
            @Parameter(description = "宠物类型ID") @RequestParam(required = false) Integer petTypeId) {
        Map<String, Object> result = healthPackageService.findWithPage(keyword, status, petTypeId, page, size);

        PageResponse<HealthPackage> response = PageResponse.<HealthPackage>builder()
                .data((List<HealthPackage>) result.get("data"))
                .total((Long) result.get("total"))
                .page((Integer) result.get("page"))
                .pageSize((Integer) result.get("size"))
                .totalPages((Integer) result.get("totalPages"))
                .build();

        return ApiResponse.success(response);
    }

    @PostMapping("/health-packages")
    @Operation(summary = "创建健康套餐", description = "创建新的健康套餐")
    public ApiResponse<HealthPackage> createHealthPackage(@RequestBody HealthPackage healthPackage) {
        HealthPackage created = healthPackageService.create(healthPackage);
        return ApiResponse.success(created);
    }

    @PutMapping("/health-packages/{id}")
    @Operation(summary = "更新健康套餐", description = "根据ID更新健康套餐信息")
    public ApiResponse<HealthPackage> updateHealthPackage(
            @Parameter(description = "套餐ID") @PathVariable Integer id,
            @RequestBody HealthPackage healthPackage) {
        HealthPackage updated = healthPackageService.update(id, healthPackage);
        return ApiResponse.success(updated);
    }

    @DeleteMapping("/health-packages/{id}")
    @Operation(summary = "删除健康套餐", description = "根据ID删除健康套餐")
    public ApiResponse<Boolean> deleteHealthPackage(
            @Parameter(description = "套餐ID") @PathVariable Integer id) {
        healthPackageService.delete(id);
        return ApiResponse.success(true);
    }
}
