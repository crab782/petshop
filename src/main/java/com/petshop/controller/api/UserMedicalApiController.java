package com.petshop.controller.api;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.dto.PageResponse;
import com.petshop.entity.Appointment;
import com.petshop.entity.Department;
import com.petshop.entity.Examination;
import com.petshop.entity.HealthPackage;
import com.petshop.entity.Insurance;
import com.petshop.entity.MedicalRecord;
import com.petshop.entity.MembershipLevel;
import com.petshop.entity.Pet;
import com.petshop.entity.PetType;
import com.petshop.entity.Prescription;
import com.petshop.entity.Reminder;
import com.petshop.entity.ServiceCategory;
import com.petshop.entity.User;
import com.petshop.entity.UserMembership;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.exception.UnauthorizedException;
import com.petshop.mapper.UserMapper;
import com.petshop.service.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/user")
@Tag(name = "用户端医疗服务API", description = "用户端医疗服务相关接口，包括病历、会员、健康套餐、提醒、保险、处方、检查等")
public class UserMedicalApiController {

    @Autowired
    private PetTypeService petTypeService;

    @Autowired
    private DepartmentService departmentService;

    @Autowired
    private ServiceCategoryService serviceCategoryService;

    @Autowired
    private MedicalRecordService medicalRecordService;

    @Autowired
    private MembershipService membershipService;

    @Autowired
    private HealthPackageService healthPackageService;

    @Autowired
    private ReminderService reminderService;

    @Autowired
    private InsuranceService insuranceService;

    @Autowired
    private PrescriptionService prescriptionService;

    @Autowired
    private ExaminationService examinationService;

    @Autowired
    private PetService petService;

    @Autowired
    private UserMapper userMapper;

    // ==================== 服务配置（只读） ====================

    @Operation(summary = "获取所有启用的宠物类型", description = "获取所有状态为启用的宠物类型列表")
    @GetMapping("/pet-types")
    public ResponseEntity<ApiResponse<List<PetType>>> getPetTypes() {
        List<PetType> petTypes = petTypeService.findActive();
        return ResponseEntity.ok(ApiResponse.success(petTypes));
    }

    @Operation(summary = "获取宠物类型详情", description = "根据ID获取指定宠物类型的详细信息")
    @GetMapping("/pet-types/{id}")
    public ResponseEntity<ApiResponse<PetType>> getPetTypeById(@PathVariable Integer id) {
        PetType petType = petTypeService.findById(id);
        if (petType == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, "宠物类型不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success(petType));
    }

    @Operation(summary = "获取所有科室", description = "获取所有状态为启用的科室列表")
    @GetMapping("/departments")
    public ResponseEntity<ApiResponse<List<Department>>> getDepartments() {
        List<Department> departments = departmentService.findActive();
        return ResponseEntity.ok(ApiResponse.success(departments));
    }

    @Operation(summary = "根据宠物类型获取科室", description = "获取指定宠物类型关联的科室列表")
    @GetMapping("/departments/by-pet-type/{petTypeId}")
    public ResponseEntity<ApiResponse<List<Department>>> getDepartmentsByPetType(@PathVariable Integer petTypeId) {
        PetType petType = petTypeService.findById(petTypeId);
        if (petType == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, "宠物类型不存在"));
        }
        List<Department> departments = departmentService.findByPetTypeId(petTypeId);
        return ResponseEntity.ok(ApiResponse.success(departments));
    }

    @Operation(summary = "获取所有服务类别", description = "获取所有状态为启用的服务类别列表")
    @GetMapping("/service-categories")
    public ResponseEntity<ApiResponse<List<ServiceCategory>>> getServiceCategories() {
        List<ServiceCategory> categories = serviceCategoryService.findByStatus("enabled");
        return ResponseEntity.ok(ApiResponse.success(categories));
    }

    @Operation(summary = "获取服务类别树", description = "获取服务类别的树形结构，包含父子关系")
    @GetMapping("/service-categories/tree")
    public ResponseEntity<ApiResponse<List<ServiceCategory>>> getServiceCategoryTree() {
        List<ServiceCategory> tree = serviceCategoryService.findTree();
        return ResponseEntity.ok(ApiResponse.success(tree));
    }

    // ==================== 病历（只读，自己的记录） ====================

    @Operation(summary = "获取自己的病历列表", description = "分页获取当前用户所有宠物的病历记录")
    @GetMapping("/medical-records")
    public ResponseEntity<ApiResponse<PageResponse<MedicalRecord>>> getMedicalRecords(
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize) {
        User user = getCurrentUser();
        List<Pet> userPets = petService.findByUserId(user.getId());

        if (userPets.isEmpty()) {
            PageResponse<MedicalRecord> emptyResponse = PageResponse.<MedicalRecord>builder()
                    .data(new ArrayList<>())
                    .total(0L)
                    .page(page)
                    .pageSize(pageSize)
                    .totalPages(0)
                    .build();
            return ResponseEntity.ok(ApiResponse.success(emptyResponse));
        }

        List<MedicalRecord> allRecords = new ArrayList<>();
        for (Pet pet : userPets) {
            IPage<MedicalRecord> pageResult = medicalRecordService.getByPetId(
                    pet.getId(), new Page<>(1, 1000));
            allRecords.addAll(pageResult.getRecords());
        }

        if (status != null && !status.isEmpty()) {
            allRecords = allRecords.stream()
                    .filter(record -> status.equals(record.getStatus()))
                    .collect(Collectors.toList());
        }

        allRecords.sort(Comparator.comparing(MedicalRecord::getCreatedAt).reversed());

        long total = allRecords.size();
        int totalPages = (int) Math.ceil((double) total / pageSize);
        int fromIndex = (page - 1) * pageSize;
        int toIndex = Math.min(fromIndex + pageSize, (int) total);

        List<MedicalRecord> pagedRecords = fromIndex < total
                ? allRecords.subList(fromIndex, toIndex)
                : new ArrayList<>();

        PageResponse<MedicalRecord> response = PageResponse.<MedicalRecord>builder()
                .data(pagedRecords)
                .total(total)
                .page(page)
                .pageSize(pageSize)
                .totalPages(totalPages)
                .build();

        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @Operation(summary = "获取病历详情", description = "根据ID获取指定病历的详细信息，验证病历所属宠物属于当前用户")
    @GetMapping("/medical-records/{id}")
    public ResponseEntity<ApiResponse<MedicalRecord>> getMedicalRecordById(@PathVariable Integer id) {
        User user = getCurrentUser();
        MedicalRecord record = medicalRecordService.getById(id);

        if (record == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, "病历不存在"));
        }

        Pet pet = petService.findById(record.getPetId());
        if (pet == null || !pet.getUserId().equals(user.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error(403, "无权查看此病历"));
        }

        return ResponseEntity.ok(ApiResponse.success(record));
    }

    @Operation(summary = "根据宠物获取病历", description = "获取指定宠物的所有病历记录，验证宠物属于当前用户")
    @GetMapping("/medical-records/by-pet/{petId}")
    public ResponseEntity<ApiResponse<PageResponse<MedicalRecord>>> getMedicalRecordsByPet(
            @PathVariable Integer petId,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize) {
        User user = getCurrentUser();

        Pet pet = petService.findById(petId);
        if (pet == null || !pet.getUserId().equals(user.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error(403, "该宠物不属于当前用户"));
        }

        IPage<MedicalRecord> pageResult = medicalRecordService.getByPetId(
                petId, new Page<>(page, pageSize));

        PageResponse<MedicalRecord> response = PageResponse.<MedicalRecord>builder()
                .data(pageResult.getRecords())
                .total(pageResult.getTotal())
                .page(page)
                .pageSize(pageSize)
                .totalPages((int) pageResult.getPages())
                .build();

        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @Operation(summary = "获取宠物医疗历史时间线", description = "获取指定宠物的医疗历史记录，按时间排序，验证宠物属于当前用户")
    @GetMapping("/medical-records/timeline/{petId}")
    public ResponseEntity<ApiResponse<List<MedicalRecord>>> getMedicalRecordTimeline(@PathVariable Integer petId) {
        User user = getCurrentUser();

        Pet pet = petService.findById(petId);
        if (pet == null || !pet.getUserId().equals(user.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error(403, "该宠物不属于当前用户"));
        }

        List<MedicalRecord> timeline = medicalRecordService.getTimelineByPetId(petId);
        return ResponseEntity.ok(ApiResponse.success(timeline));
    }

    // ==================== 会员管理 ====================

    @Operation(summary = "获取用户会员信息", description = "获取当前用户的活跃会员信息")
    @GetMapping("/membership")
    public ResponseEntity<ApiResponse<UserMembership>> getMembership() {
        User user = getCurrentUser();
        UserMembership membership = membershipService.getMembershipByUserId(user.getId());
        if (membership == null) {
            return ResponseEntity.ok(ApiResponse.success(null));
        }
        return ResponseEntity.ok(ApiResponse.success(membership));
    }

    @Operation(summary = "获取可用会员等级", description = "获取所有状态为活跃的会员等级列表")
    @GetMapping("/membership/levels")
    public ResponseEntity<ApiResponse<List<MembershipLevel>>> getMembershipLevels() {
        List<MembershipLevel> levels = membershipService.findActiveLevels();
        return ResponseEntity.ok(ApiResponse.success(levels));
    }

    @Operation(summary = "购买会员", description = "为当前用户购买指定等级的会员")
    @PostMapping("/membership/purchase")
    public ResponseEntity<ApiResponse<UserMembership>> purchaseMembership(
            @RequestBody Map<String, Integer> request) {
        User user = getCurrentUser();
        Integer levelId = request.get("levelId");

        if (levelId == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, "缺少levelId参数"));
        }

        try {
            UserMembership membership = membershipService.purchaseMembership(user.getId(), levelId);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success(membership));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, e.getMessage()));
        }
    }

    @Operation(summary = "获取用户折扣率", description = "获取当前用户会员的折扣率，非会员返回1.0")
    @GetMapping("/membership/discount")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getDiscountRate() {
        User user = getCurrentUser();
        BigDecimal discountRate = membershipService.getDiscountRate(user.getId());
        Map<String, Object> result = new HashMap<>();
        result.put("discountRate", discountRate);
        result.put("isMember", discountRate.compareTo(BigDecimal.ONE) < 0);
        return ResponseEntity.ok(ApiResponse.success(result));
    }

    // ==================== 健康套餐 ====================

    @Operation(summary = "获取可用健康套餐", description = "获取所有状态为活跃的健康套餐列表")
    @GetMapping("/health-packages")
    public ResponseEntity<ApiResponse<List<HealthPackage>>> getHealthPackages() {
        List<HealthPackage> packages = healthPackageService.findActivePackages();
        return ResponseEntity.ok(ApiResponse.success(packages));
    }

    @Operation(summary = "获取健康套餐详情", description = "根据ID获取指定健康套餐的详细信息")
    @GetMapping("/health-packages/{id}")
    public ResponseEntity<ApiResponse<HealthPackage>> getHealthPackageById(@PathVariable Integer id) {
        HealthPackage healthPackage = healthPackageService.findById(id);
        if (healthPackage == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, "健康套餐不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success(healthPackage));
    }

    @Operation(summary = "购买健康套餐", description = "为指定宠物购买健康套餐")
    @PostMapping("/health-packages/purchase")
    public ResponseEntity<ApiResponse<Map<String, Object>>> purchaseHealthPackage(
            @RequestBody Map<String, Integer> request) {
        User user = getCurrentUser();
        Integer packageId = request.get("packageId");
        Integer petId = request.get("petId");

        if (packageId == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, "缺少packageId参数"));
        }
        if (petId == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, "缺少petId参数"));
        }

        Pet pet = petService.findById(petId);
        if (pet == null || !pet.getUserId().equals(user.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error(403, "该宠物不属于当前用户"));
        }

        try {
            Map<String, Object> result = healthPackageService.purchaseAndActivate(user.getId(), packageId, petId);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success(result));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, e.getMessage()));
        }
    }

    @Operation(summary = "获取已购买的健康套餐", description = "获取当前用户为宠物购买的健康套餐列表")
    @GetMapping("/health-packages/my")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getMyHealthPackages(
            @RequestParam(required = false) Integer petId) {
        User user = getCurrentUser();
        List<Pet> userPets = petService.findByUserId(user.getId());

        if (userPets.isEmpty()) {
            return ResponseEntity.ok(ApiResponse.success(new ArrayList<>()));
        }

        List<Map<String, Object>> packages = new ArrayList<>();
        for (Pet pet : userPets) {
            if (petId != null && !pet.getId().equals(petId)) {
                continue;
            }
        }

        return ResponseEntity.ok(ApiResponse.success(packages));
    }

    // ==================== 提醒管理 ====================

    @Operation(summary = "获取提醒列表", description = "分页获取当前用户的提醒列表")
    @GetMapping("/reminders")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getReminders(
            @RequestParam(required = false) String reminderType,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size) {
        User user = getCurrentUser();
        Map<String, Object> result = reminderService.findByUserIdWithPage(
                user.getId(), reminderType, status, startDate, endDate, page, size);
        return ResponseEntity.ok(ApiResponse.success(result));
    }

    @Operation(summary = "创建提醒", description = "为指定宠物创建新的提醒")
    @PostMapping("/reminders")
    public ResponseEntity<ApiResponse<Reminder>> createReminder(@RequestBody Map<String, Object> request) {
        User user = getCurrentUser();

        Integer petId = (Integer) request.get("petId");
        String reminderType = (String) request.get("reminderType");
        String reminderDateStr = (String) request.get("reminderDate");
        String message = (String) request.get("message");

        if (petId == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, "缺少petId参数"));
        }
        if (reminderType == null || reminderType.isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, "缺少reminderType参数"));
        }
        if (reminderDateStr == null || reminderDateStr.isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, "缺少reminderDate参数"));
        }

        Pet pet = petService.findById(petId);
        if (pet == null || !pet.getUserId().equals(user.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error(403, "该宠物不属于当前用户"));
        }

        LocalDate reminderDate;
        try {
            reminderDate = LocalDate.parse(reminderDateStr);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, "日期格式不正确，请使用yyyy-MM-dd格式"));
        }

        try {
            Reminder reminder = reminderService.createReminderForUserPet(
                    user.getId(), petId, reminderType, reminderDate, message);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success(reminder));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, e.getMessage()));
        }
    }

    @Operation(summary = "标记提醒为已发送", description = "将指定提醒标记为已发送状态")
    @PutMapping("/reminders/{id}/mark-sent")
    public ResponseEntity<ApiResponse<Reminder>> markReminderAsSent(@PathVariable Integer id) {
        User user = getCurrentUser();

        Reminder reminder = reminderService.findById(id);
        if (reminder == null || !reminder.getUserId().equals(user.getId())) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, "提醒不存在或无权操作"));
        }

        try {
            Reminder updatedReminder = reminderService.markAsSent(id);
            return ResponseEntity.ok(ApiResponse.success(updatedReminder));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, e.getMessage()));
        }
    }

    @Operation(summary = "删除提醒", description = "删除指定的提醒，验证提醒属于当前用户")
    @DeleteMapping("/reminders/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteReminder(@PathVariable Integer id) {
        User user = getCurrentUser();

        Reminder reminder = reminderService.findById(id);
        if (reminder == null || !reminder.getUserId().equals(user.getId())) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, "提醒不存在或无权操作"));
        }

        reminderService.delete(id);
        return ResponseEntity.ok(ApiResponse.success("提醒删除成功", null));
    }

    @Operation(summary = "获取待处理的提醒", description = "获取当前用户所有状态为pending的提醒")
    @GetMapping("/reminders/pending")
    public ResponseEntity<ApiResponse<List<Reminder>>> getPendingReminders() {
        User user = getCurrentUser();
        List<Reminder> reminders = reminderService.findPendingReminders(user.getId());
        return ResponseEntity.ok(ApiResponse.success(reminders));
    }

    @Operation(summary = "根据宠物获取提醒", description = "获取指定宠物的所有提醒，验证宠物属于当前用户")
    @GetMapping("/reminders/by-pet/{petId}")
    public ResponseEntity<ApiResponse<List<Reminder>>> getRemindersByPet(@PathVariable Integer petId) {
        User user = getCurrentUser();

        Pet pet = petService.findById(petId);
        if (pet == null || !pet.getUserId().equals(user.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error(403, "该宠物不属于当前用户"));
        }

        List<Reminder> reminders = reminderService.findByPetId(petId);
        return ResponseEntity.ok(ApiResponse.success(reminders));
    }

    // ==================== 保险管理 ====================

    @Operation(summary = "获取保险列表", description = "分页获取当前用户的所有保险单")
    @GetMapping("/insurance")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getInsurance(
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size) {
        User user = getCurrentUser();
        Map<String, Object> result = insuranceService.findByUserIdWithPage(user.getId(), status, page, size);
        return ResponseEntity.ok(ApiResponse.success(result));
    }

    @Operation(summary = "获取宠物的有效保险", description = "获取指定宠物当前生效中的保险，验证宠物属于当前用户")
    @GetMapping("/insurance/active")
    public ResponseEntity<ApiResponse<Insurance>> getActiveInsurance(@RequestParam Integer petId) {
        User user = getCurrentUser();

        Pet pet = petService.findById(petId);
        if (pet == null || !pet.getUserId().equals(user.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error(403, "该宠物不属于当前用户"));
        }

        Insurance insurance = insuranceService.findActiveByUserAndPet(user.getId(), petId);
        if (insurance == null) {
            return ResponseEntity.ok(ApiResponse.success(null));
        }
        return ResponseEntity.ok(ApiResponse.success(insurance));
    }

    @Operation(summary = "购买保险", description = "为指定宠物购买保险")
    @PostMapping("/insurance/purchase")
    public ResponseEntity<ApiResponse<Insurance>> purchaseInsurance(@RequestBody Map<String, Object> request) {
        User user = getCurrentUser();

        Integer petId = (Integer) request.get("petId");
        String insuranceCompany = (String) request.get("insuranceCompany");
        String startDateStr = (String) request.get("startDate");
        String endDateStr = (String) request.get("endDate");
        BigDecimal coverageAmount;

        if (petId == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, "缺少petId参数"));
        }
        if (insuranceCompany == null || insuranceCompany.isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, "缺少insuranceCompany参数"));
        }

        Pet pet = petService.findById(petId);
        if (pet == null || !pet.getUserId().equals(user.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error(403, "该宠物不属于当前用户"));
        }

        LocalDate startDate, endDate;
        try {
            startDate = LocalDate.parse(startDateStr);
            endDate = LocalDate.parse(endDateStr);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, "日期格式不正确，请使用yyyy-MM-dd格式"));
        }

        if (request.get("coverageAmount") != null) {
            coverageAmount = new BigDecimal(request.get("coverageAmount").toString());
        } else {
            coverageAmount = new BigDecimal("10000");
        }

        try {
            Insurance insurance = insuranceService.purchaseInsurance(
                    user.getId(), petId, insuranceCompany, startDate, endDate, coverageAmount);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success(insurance));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, e.getMessage()));
        }
    }

    @Operation(summary = "检查保险覆盖信息", description = "获取指定宠物当前的保险覆盖信息")
    @GetMapping("/insurance/coverage")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getCoverageInfo(@RequestParam Integer petId) {
        User user = getCurrentUser();

        Pet pet = petService.findById(petId);
        if (pet == null || !pet.getUserId().equals(user.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error(403, "该宠物不属于当前用户"));
        }

        Map<String, Object> coverageInfo = insuranceService.getCoverageInfo(user.getId(), petId);
        return ResponseEntity.ok(ApiResponse.success(coverageInfo));
    }

    // ==================== 处方（只读） ====================

    @Operation(summary = "获取处方列表", description = "分页获取当前用户的所有处方，通过病历关联到用户的宠物")
    @GetMapping("/prescriptions")
    public ResponseEntity<ApiResponse<PageResponse<Prescription>>> getPrescriptions(
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size) {
        User user = getCurrentUser();
        List<Pet> userPets = petService.findByUserId(user.getId());
        List<Integer> userPetIds = userPets.stream().map(Pet::getId).collect(Collectors.toList());

        Page<Prescription> prescriptionPage;
        if (status != null && !status.isEmpty()) {
            prescriptionPage = prescriptionService.searchByStatus(status, page, size);
        } else {
            prescriptionPage = prescriptionService.findAll(page, size);
        }

        List<Prescription> userPrescriptions = prescriptionPage.getRecords().stream()
                .filter(p -> {
                    MedicalRecord record = medicalRecordService.getById(p.getMedicalRecordId());
                    return record != null && userPetIds.contains(record.getPetId());
                })
                .collect(Collectors.toList());

        PageResponse<Prescription> response = PageResponse.<Prescription>builder()
                .data(userPrescriptions)
                .total((long) userPrescriptions.size())
                .page(page)
                .pageSize(size)
                .totalPages((int) Math.ceil((double) userPrescriptions.size() / size))
                .build();

        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @Operation(summary = "获取处方详情", description = "根据ID获取指定处方的详细信息，验证处方所属病历的宠物属于当前用户")
    @GetMapping("/prescriptions/{id}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getPrescriptionById(@PathVariable Integer id) {
        User user = getCurrentUser();

        Map<String, Object> detail = prescriptionService.getPrescriptionDetail(id);
        if (detail == null || !detail.containsKey("prescription")) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, "处方不存在"));
        }

        Prescription prescription = (Prescription) detail.get("prescription");
        if (prescription == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, "处方不存在"));
        }

        MedicalRecord record = medicalRecordService.getById(prescription.getMedicalRecordId());
        if (record == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, "关联的病历不存在"));
        }

        Pet pet = petService.findById(record.getPetId());
        if (pet == null || !pet.getUserId().equals(user.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error(403, "无权查看此处方"));
        }

        return ResponseEntity.ok(ApiResponse.success(detail));
    }

    // ==================== 检查（只读） ====================

    @Operation(summary = "获取检查列表", description = "分页获取当前用户的所有检查，通过病历关联到用户的宠物")
    @GetMapping("/examinations")
    public ResponseEntity<ApiResponse<PageResponse<Examination>>> getExaminations(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String examinationType,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size) {
        User user = getCurrentUser();
        List<Pet> userPets = petService.findByUserId(user.getId());
        List<Integer> userPetIds = userPets.stream().map(Pet::getId).collect(Collectors.toList());

        Page<Examination> examinationPage;
        if (status != null && !status.isEmpty()) {
            examinationPage = examinationService.searchByStatus(status, page, size);
        } else if (examinationType != null && !examinationType.isEmpty()) {
            examinationPage = examinationService.searchByType(examinationType, page, size);
        } else {
            examinationPage = examinationService.findAll(page, size);
        }

        List<Examination> userExaminations = examinationPage.getRecords().stream()
                .filter(e -> {
                    MedicalRecord record = medicalRecordService.getById(e.getMedicalRecordId());
                    return record != null && userPetIds.contains(record.getPetId());
                })
                .collect(Collectors.toList());

        PageResponse<Examination> response = PageResponse.<Examination>builder()
                .data(userExaminations)
                .total((long) userExaminations.size())
                .page(page)
                .pageSize(size)
                .totalPages((int) Math.ceil((double) userExaminations.size() / size))
                .build();

        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @Operation(summary = "获取检查详情", description = "根据ID获取指定检查的详细信息，验证检查所属病历的宠物属于当前用户")
    @GetMapping("/examinations/{id}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getExaminationById(@PathVariable Integer id) {
        User user = getCurrentUser();

        Map<String, Object> detail = examinationService.getExaminationDetail(id);
        if (detail == null || !detail.containsKey("examination")) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, "检查不存在"));
        }

        Examination examination = (Examination) detail.get("examination");
        if (examination == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, "检查不存在"));
        }

        MedicalRecord record = medicalRecordService.getById(examination.getMedicalRecordId());
        if (record == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, "关联的病历不存在"));
        }

        Pet pet = petService.findById(record.getPetId());
        if (pet == null || !pet.getUserId().equals(user.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error(403, "无权查看此检查"));
        }

        return ResponseEntity.ok(ApiResponse.success(detail));
    }

    @Operation(summary = "获取检查报告", description = "根据ID获取指定检查的检查报告，验证检查所属病历的宠物属于当前用户")
    @GetMapping("/examinations/{id}/report")
    public ResponseEntity<ApiResponse<String>> getExaminationReport(@PathVariable Integer id) {
        User user = getCurrentUser();

        Examination examination = examinationService.findById(id);
        if (examination == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, "检查不存在"));
        }

        MedicalRecord record = medicalRecordService.getById(examination.getMedicalRecordId());
        if (record == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, "关联的病历不存在"));
        }

        Pet pet = petService.findById(record.getPetId());
        if (pet == null || !pet.getUserId().equals(user.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error(403, "无权查看此检查报告"));
        }

        String report = examinationService.generateReport(id);
        return ResponseEntity.ok(ApiResponse.success(report));
    }

    // ==================== 私有方法 ====================

    private User getCurrentUser() {
        org.springframework.security.core.Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())) {
            throw new UnauthorizedException("未授权访问，请先登录");
        }
        String phone;
        if (authentication.getPrincipal() instanceof UserDetails) {
            phone = ((UserDetails) authentication.getPrincipal()).getUsername();
        } else {
            phone = authentication.getPrincipal().toString();
        }
        User user = userMapper.selectByPhone(phone);
        if (user == null) {
            throw new UnauthorizedException("用户不存在");
        }
        return user;
    }
}
