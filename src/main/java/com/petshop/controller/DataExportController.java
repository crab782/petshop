package com.petshop.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.*;
import com.petshop.service.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@Tag(name = "数据导出管理", description = "评价、服务、调查、预约、商家等数据导出接口")
@RestController
@RequestMapping("/api/admin/data-export")
@PreAuthorize("hasRole('ADMIN')")
public class DataExportController {

    @Autowired
    private ReviewService reviewService;

    @Autowired
    private PetServiceService petServiceService;

    @Autowired
    private PlatformSatisfactionSurveyService platformSurveyService;

    @Autowired
    private CrmSatisfactionSurveyService crmSurveyService;

    @Autowired
    private AppointmentService appointmentService;

    @Autowired
    private MerchantService merchantService;

    @Autowired
    private ProductService productService;

    @Autowired
    private UserService userService;

    @Operation(summary = "导出评价数据", description = "导出评价数据为 Excel 文件")
    @GetMapping("/reviews")
    public ResponseEntity<byte[]> exportReviews(
            @Parameter(description = "商家 ID") @RequestParam(required = false) Integer merchantId,
            @Parameter(description = "评分") @RequestParam(required = false) Integer rating,
            @Parameter(description = "关键字") @RequestParam(required = false) String keyword,
            @Parameter(description = "状态") @RequestParam(required = false) String status,
            @Parameter(description = "开始日期", example = "2024-01-01") 
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @Parameter(description = "结束日期", example = "2024-12-31") 
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        
        try {
            List<Review> reviews = new ArrayList<>();
            
            if (merchantId != null || rating != null || (keyword != null && !keyword.trim().isEmpty())) {
                Page<Review> page = reviewService.searchReviews(merchantId, rating, keyword, 
                    new Page<>(1, 1000));
                reviews = page.getRecords();
            } else {
                reviews = reviewService.findAll();
            }
            
            if (startDate != null || endDate != null) {
                reviews = filterByDateRange(reviews, startDate, endDate);
            }
            
            if (status != null && !status.isEmpty()) {
                reviews = filterByStatus(reviews, status);
            }
            
            byte[] excelData = generateReviewExcel(reviews);
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            headers.setContentDispositionFormData("attachment", "评价数据导出_" + System.currentTimeMillis() + ".xlsx");
            
            return new ResponseEntity<>(excelData, headers, HttpStatus.OK);
        } catch (IOException e) {
            return ResponseEntity.badRequest().body(null);
        }
    }

    @Operation(summary = "导出服务数据", description = "导出服务数据为 Excel 文件")
    @GetMapping("/services")
    public ResponseEntity<byte[]> exportServices(
            @Parameter(description = "商家 ID") @RequestParam(required = false) Integer merchantId,
            @Parameter(description = "服务名称关键字") @RequestParam(required = false) String keyword,
            @Parameter(description = "状态") @RequestParam(required = false) String status) {
        
        try {
            List<com.petshop.entity.PetService> services = new ArrayList<>();
            
            if (merchantId != null) {
                services = petServiceService.findByMerchantId(merchantId);
            } else {
                services = petServiceService.findAll();
            }
            
            if (keyword != null && !keyword.trim().isEmpty()) {
                services = filterByKeyword(services, keyword);
            }
            
            if (status != null && !status.isEmpty()) {
                services = filterByServiceStatus(services, status);
            }
            
            byte[] excelData = generateServiceExcel(services);
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            headers.setContentDispositionFormData("attachment", "服务数据导出_" + System.currentTimeMillis() + ".xlsx");
            
            return new ResponseEntity<>(excelData, headers, HttpStatus.OK);
        } catch (IOException e) {
            return ResponseEntity.badRequest().body(null);
        }
    }

    @Operation(summary = "导出平台调查数据", description = "导出平台满意度调查数据为 Excel 文件")
    @GetMapping("/platform-surveys")
    public ResponseEntity<byte[]> exportPlatformSurveys(
            @Parameter(description = "状态") @RequestParam(required = false) String status,
            @Parameter(description = "调查类型") @RequestParam(required = false) String surveyType,
            @Parameter(description = "开始时间", example = "2024-01-01T00:00:00") 
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startTime,
            @Parameter(description = "结束时间", example = "2024-12-31T23:59:59") 
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endTime) {
        
        try {
            List<PlatformSatisfactionSurvey> surveys = new ArrayList<>();
            
            if (status != null) {
                surveys = platformSurveyService.listByStatus(status);
            } else if (surveyType != null) {
                surveys = platformSurveyService.listByType(surveyType);
            } else if (startTime != null && endTime != null) {
                surveys = platformSurveyService.listByDateRange(startTime, endTime);
            } else {
                surveys = platformSurveyService.list();
            }
            
            byte[] excelData = generatePlatformSurveyExcel(surveys);
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            headers.setContentDispositionFormData("attachment", "平台调查数据导出_" + System.currentTimeMillis() + ".xlsx");
            
            return new ResponseEntity<>(excelData, headers, HttpStatus.OK);
        } catch (IOException e) {
            return ResponseEntity.badRequest().body(null);
        }
    }

    @Operation(summary = "导出 CRM 调查数据", description = "导出 CRM 满意度调查数据为 Excel 文件")
    @GetMapping("/crm-surveys")
    public ResponseEntity<byte[]> exportCrmSurveys(
            @Parameter(description = "状态") @RequestParam(required = false) String status,
            @Parameter(description = "开始日期", example = "2024-01-01") 
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @Parameter(description = "结束日期", example = "2024-12-31") 
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        
        try {
            List<CrmSatisfactionSurvey> surveys = new ArrayList<>();
            
            if (status != null) {
                surveys = crmSurveyService.listByStatus(status);
            } else if (startDate != null && endDate != null) {
                surveys = crmSurveyService.listByDateRange(startDate, endDate);
            } else {
                surveys = crmSurveyService.list();
            }
            
            byte[] excelData = generateCrmSurveyExcel(surveys);
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            headers.setContentDispositionFormData("attachment", "CRM 调查数据导出_" + System.currentTimeMillis() + ".xlsx");
            
            return new ResponseEntity<>(excelData, headers, HttpStatus.OK);
        } catch (IOException e) {
            return ResponseEntity.badRequest().body(null);
        }
    }

    @Operation(summary = "导出预约数据", description = "导出预约数据为 Excel 文件")
    @GetMapping("/appointments")
    public ResponseEntity<byte[]> exportAppointments(
            @Parameter(description = "商家 ID") @RequestParam(required = false) Integer merchantId,
            @Parameter(description = "用户 ID") @RequestParam(required = false) Integer userId,
            @Parameter(description = "状态") @RequestParam(required = false) String status,
            @Parameter(description = "开始日期", example = "2024-01-01") 
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @Parameter(description = "结束日期", example = "2024-12-31") 
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        
        try {
            List<Appointment> appointments = new ArrayList<>();
            
            if (merchantId != null) {
                appointments = appointmentService.findByMerchantId(merchantId);
            } else if (userId != null) {
                appointments = appointmentService.findByUserId(userId);
            } else {
                appointments = appointmentService.findAll();
            }
            
            if (startDate != null || endDate != null) {
                appointments = filterAppointmentByDateRange(appointments, startDate, endDate);
            }
            
            if (status != null && !status.isEmpty()) {
                appointments = filterAppointmentByStatus(appointments, status);
            }
            
            byte[] excelData = generateAppointmentExcel(appointments);
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            headers.setContentDispositionFormData("attachment", "预约数据导出_" + System.currentTimeMillis() + ".xlsx");
            
            return new ResponseEntity<>(excelData, headers, HttpStatus.OK);
        } catch (IOException e) {
            return ResponseEntity.badRequest().body(null);
        }
    }

    @Operation(summary = "导出商家详情数据", description = "导出商家详细信息数据为 Excel 文件")
    @GetMapping("/merchant-details")
    public ResponseEntity<byte[]> exportMerchantDetails(
            @Parameter(description = "商家 ID") @RequestParam(required = false) Integer merchantId,
            @Parameter(description = "商家名称关键字") @RequestParam(required = false) String keyword,
            @Parameter(description = "状态") @RequestParam(required = false) String status) {
        
        try {
            List<Merchant> merchants = new ArrayList<>();
            
            if (merchantId != null) {
                Merchant merchant = merchantService.findById(merchantId);
                if (merchant != null) {
                    merchants.add(merchant);
                }
            } else {
                merchants = merchantService.findAll();
            }
            
            if (keyword != null && !keyword.trim().isEmpty()) {
                merchants = filterMerchantByKeyword(merchants, keyword);
            }
            
            if (status != null && !status.isEmpty()) {
                merchants = filterMerchantByStatus(merchants, status);
            }
            
            byte[] excelData = generateMerchantDetailExcel(merchants);
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            headers.setContentDispositionFormData("attachment", "商家详情数据导出_" + System.currentTimeMillis() + ".xlsx");
            
            return new ResponseEntity<>(excelData, headers, HttpStatus.OK);
        } catch (IOException e) {
            return ResponseEntity.badRequest().body(null);
        }
    }

    @Operation(summary = "导出商品数据", description = "导出商品数据为 Excel 文件")
    @GetMapping("/products")
    public ResponseEntity<byte[]> exportProducts(
            @Parameter(description = "商家 ID") @RequestParam(required = false) Integer merchantId,
            @Parameter(description = "商品名称关键字") @RequestParam(required = false) String keyword,
            @Parameter(description = "状态") @RequestParam(required = false) String status) {
        
        try {
            List<Product> products = new ArrayList<>();
            
            if (merchantId != null) {
                products = productService.findByMerchantId(merchantId);
            } else {
                products = productService.findAll();
            }
            
            if (keyword != null && !keyword.trim().isEmpty()) {
                products = filterProductByKeyword(products, keyword);
            }
            
            if (status != null && !status.isEmpty()) {
                products = filterProductByStatus(products, status);
            }
            
            byte[] excelData = generateProductExcel(products);
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            headers.setContentDispositionFormData("attachment", "商品数据导出_" + System.currentTimeMillis() + ".xlsx");
            
            return new ResponseEntity<>(excelData, headers, HttpStatus.OK);
        } catch (IOException e) {
            return ResponseEntity.badRequest().body(null);
        }
    }

    @Operation(summary = "导出用户数据", description = "导出用户数据为 Excel 文件")
    @GetMapping("/users")
    public ResponseEntity<byte[]> exportUsers(
            @Parameter(description = "用户名关键字") @RequestParam(required = false) String keyword,
            @Parameter(description = "注册时间开始", example = "2024-01-01") 
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @Parameter(description = "注册时间结束", example = "2024-12-31") 
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        
        try {
            List<User> users = userService.findAll();
            
            if (keyword != null && !keyword.trim().isEmpty()) {
                users = filterUserByKeyword(users, keyword);
            }
            
            if (startDate != null || endDate != null) {
                users = filterUserByDateRange(users, startDate, endDate);
            }
            
            byte[] excelData = generateUserExcel(users);
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            headers.setContentDispositionFormData("attachment", "用户数据导出_" + System.currentTimeMillis() + ".xlsx");
            
            return new ResponseEntity<>(excelData, headers, HttpStatus.OK);
        } catch (IOException e) {
            return ResponseEntity.badRequest().body(null);
        }
    }

    @Operation(summary = "导出调查回复数据", description = "导出平台调查回复数据为 Excel 文件")
    @GetMapping("/survey-responses")
    public ResponseEntity<byte[]> exportSurveyResponses(
            @Parameter(description = "调查 ID") @RequestParam(required = false) Integer surveyId,
            @Parameter(description = "用户 ID") @RequestParam(required = false) Integer userId,
            @Parameter(description = "开始日期", example = "2024-01-01") 
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @Parameter(description = "结束日期", example = "2024-12-31") 
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        
        try {
            List<PlatformSurveyResponse> responses = new ArrayList<>();
            
            if (surveyId != null) {
                responses = platformSurveyService.listResponsesBySurveyId(surveyId);
            } else if (userId != null) {
                responses = platformSurveyService.listResponsesByUserId(userId);
            } else {
                Page<PlatformSatisfactionSurvey> page = platformSurveyService.page(1, 1000);
                responses = convertToResponses(page.getRecords());
            }
            
            byte[] excelData = generateSurveyResponseExcel(responses);
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            headers.setContentDispositionFormData("attachment", "调查回复数据导出_" + System.currentTimeMillis() + ".xlsx");
            
            return new ResponseEntity<>(excelData, headers, HttpStatus.OK);
        } catch (IOException e) {
            return ResponseEntity.badRequest().body(null);
        }
    }

    @Operation(summary = "获取导出统计信息", description = "获取可导出数据量的统计信息")
    @GetMapping("/statistics")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getExportStatistics() {
        Map<String, Object> statistics = new HashMap<>();
        
        statistics.put("totalReviews", reviewService.findAll().size());
        statistics.put("totalServices", petServiceService.findAll().size());
        statistics.put("totalPlatformSurveys", platformSurveyService.list().size());
        statistics.put("totalCrmSurveys", crmSurveyService.list().size());
        statistics.put("totalAppointments", appointmentService.findAll().size());
        statistics.put("totalMerchants", merchantService.findAll().size());
        statistics.put("totalProducts", productService.findAll().size());
        statistics.put("totalUsers", userService.findAll().size());
        
        return ResponseEntity.ok(ApiResponse.success(statistics));
    }

    private List<Review> filterByDateRange(List<Review> reviews, LocalDate startDate, LocalDate endDate) {
        List<Review> filtered = new ArrayList<>();
        for (Review review : reviews) {
            LocalDateTime reviewTime = review.getCreatedAt();
            if (reviewTime != null) {
                boolean matchesStart = startDate == null || !reviewTime.toLocalDate().isBefore(startDate);
                boolean matchesEnd = endDate == null || !reviewTime.toLocalDate().isAfter(endDate);
                if (matchesStart && matchesEnd) {
                    filtered.add(review);
                }
            }
        }
        return filtered;
    }

    private List<Review> filterByStatus(List<Review> reviews, String status) {
        List<Review> filtered = new ArrayList<>();
        for (Review review : reviews) {
            if (status.equals(review.getStatus())) {
                filtered.add(review);
            }
        }
        return filtered;
    }

    private List<com.petshop.entity.PetService> filterByKeyword(List<com.petshop.entity.PetService> services, String keyword) {
        List<com.petshop.entity.PetService> filtered = new ArrayList<>();
        for (com.petshop.entity.PetService service : services) {
            if (service.getName() != null && service.getName().toLowerCase().contains(keyword.toLowerCase())) {
                filtered.add(service);
            }
        }
        return filtered;
    }

    private List<com.petshop.entity.PetService> filterByServiceStatus(List<com.petshop.entity.PetService> services, String status) {
        List<com.petshop.entity.PetService> filtered = new ArrayList<>();
        for (com.petshop.entity.PetService service : services) {
            if (status.equals(service.getStatus())) {
                filtered.add(service);
            }
        }
        return filtered;
    }

    private List<Appointment> filterAppointmentByDateRange(List<Appointment> appointments, 
                                                            LocalDate startDate, LocalDate endDate) {
        List<Appointment> filtered = new ArrayList<>();
        for (Appointment appointment : appointments) {
            LocalDateTime appointmentTime = appointment.getAppointmentTime();
            if (appointmentTime != null) {
                boolean matchesStart = startDate == null || !appointmentTime.toLocalDate().isBefore(startDate);
                boolean matchesEnd = endDate == null || !appointmentTime.toLocalDate().isAfter(endDate);
                if (matchesStart && matchesEnd) {
                    filtered.add(appointment);
                }
            }
        }
        return filtered;
    }

    private List<Appointment> filterAppointmentByStatus(List<Appointment> appointments, String status) {
        List<Appointment> filtered = new ArrayList<>();
        for (Appointment appointment : appointments) {
            if (status.equals(appointment.getStatus())) {
                filtered.add(appointment);
            }
        }
        return filtered;
    }

    private List<Merchant> filterMerchantByKeyword(List<Merchant> merchants, String keyword) {
        List<Merchant> filtered = new ArrayList<>();
        for (Merchant merchant : merchants) {
            if (merchant.getName() != null && merchant.getName().toLowerCase().contains(keyword.toLowerCase())) {
                filtered.add(merchant);
            }
        }
        return filtered;
    }

    private List<Merchant> filterMerchantByStatus(List<Merchant> merchants, String status) {
        List<Merchant> filtered = new ArrayList<>();
        for (Merchant merchant : merchants) {
            if (status.equals(merchant.getStatus())) {
                filtered.add(merchant);
            }
        }
        return filtered;
    }

    private List<Product> filterProductByKeyword(List<Product> products, String keyword) {
        List<Product> filtered = new ArrayList<>();
        for (Product product : products) {
            if (product.getName() != null && product.getName().toLowerCase().contains(keyword.toLowerCase())) {
                filtered.add(product);
            }
        }
        return filtered;
    }

    private List<Product> filterProductByStatus(List<Product> products, String status) {
        List<Product> filtered = new ArrayList<>();
        for (Product product : products) {
            if (status.equals(product.getStatus())) {
                filtered.add(product);
            }
        }
        return filtered;
    }

    private List<User> filterUserByKeyword(List<User> users, String keyword) {
        List<User> filtered = new ArrayList<>();
        for (User user : users) {
            if (user.getUsername() != null && user.getUsername().toLowerCase().contains(keyword.toLowerCase())) {
                filtered.add(user);
            }
        }
        return filtered;
    }

    private List<User> filterUserByDateRange(List<User> users, LocalDate startDate, LocalDate endDate) {
        List<User> filtered = new ArrayList<>();
        for (User user : users) {
            LocalDateTime createTime = user.getCreatedAt();
            if (createTime != null) {
                boolean matchesStart = startDate == null || !createTime.toLocalDate().isBefore(startDate);
                boolean matchesEnd = endDate == null || !createTime.toLocalDate().isAfter(endDate);
                if (matchesStart && matchesEnd) {
                    filtered.add(user);
                }
            }
        }
        return filtered;
    }

    private List<PlatformSurveyResponse> convertToResponses(List<PlatformSatisfactionSurvey> surveys) {
        List<PlatformSurveyResponse> responses = new ArrayList<>();
        for (PlatformSatisfactionSurvey survey : surveys) {
            PlatformSurveyResponse response = new PlatformSurveyResponse();
            response.setSurveyId(survey.getId());
            response.setOverallScore(survey.getAvgScore());
            response.setCreatedAt(survey.getCreatedAt());
            responses.add(response);
        }
        return responses;
    }

    private byte[] generateReviewExcel(List<Review> reviews) throws IOException {
        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        outputStream.write("评价数据（模拟 Excel）\n".getBytes());
        for (Review review : reviews) {
            String line = String.format("ID: %d, 用户：%d, 商家：%d, 评分：%d, 评论：%s, 时间：%s\n",
                review.getId(), review.getUserId(), review.getMerchantId(),
                review.getRating(), review.getComment(), review.getCreatedAt());
            outputStream.write(line.getBytes());
        }
        return outputStream.toByteArray();
    }

    private byte[] generateServiceExcel(List<com.petshop.entity.PetService> services) throws IOException {
        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        outputStream.write("服务数据（模拟 Excel）\n".getBytes());
        for (com.petshop.entity.PetService service : services) {
            String line = String.format("ID: %d, 名称：%s, 价格：%s, 时长：%d, 状态：%s\n",
                service.getId(), service.getName(), service.getPrice(),
                service.getDuration(), service.getStatus());
            outputStream.write(line.getBytes());
        }
        return outputStream.toByteArray();
    }

    private byte[] generatePlatformSurveyExcel(List<PlatformSatisfactionSurvey> surveys) throws IOException {
        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        outputStream.write("平台调查数据（模拟 Excel）\n".getBytes());
        for (PlatformSatisfactionSurvey survey : surveys) {
            String line = String.format("ID: %d, 名称：%s, 类型：%s, 状态：%s, 回复数：%d\n",
                survey.getId(), survey.getSurveyName(), survey.getSurveyType(),
                survey.getStatus(), survey.getTotalResponses());
            outputStream.write(line.getBytes());
        }
        return outputStream.toByteArray();
    }

    private byte[] generateCrmSurveyExcel(List<CrmSatisfactionSurvey> surveys) throws IOException {
        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        outputStream.write("CRM 调查数据（模拟 Excel）\n".getBytes());
        for (CrmSatisfactionSurvey survey : surveys) {
            String line = String.format("ID: %d, 标题：%s, 类型：%s, 状态：%s, 回复数：%d\n",
                survey.getId(), survey.getSurveyTitle(), survey.getSurveyType(),
                survey.getStatus(), survey.getTotalResponses());
            outputStream.write(line.getBytes());
        }
        return outputStream.toByteArray();
    }

    private byte[] generateAppointmentExcel(List<Appointment> appointments) throws IOException {
        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        outputStream.write("预约数据（模拟 Excel）\n".getBytes());
        for (Appointment appointment : appointments) {
            String line = String.format("ID: %d, 用户：%d, 商家：%d, 时间：%s, 金额：%s, 状态：%s\n",
                appointment.getId(), appointment.getUserId(), appointment.getMerchantId(),
                appointment.getAppointmentTime(), appointment.getTotalPrice(), appointment.getStatus());
            outputStream.write(line.getBytes());
        }
        return outputStream.toByteArray();
    }

    private byte[] generateMerchantDetailExcel(List<Merchant> merchants) throws IOException {
        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        outputStream.write("商家详情数据（模拟 Excel）\n".getBytes());
        for (Merchant merchant : merchants) {
            String line = String.format("ID: %d, 名称：%s, 联系人：%s, 电话：%s, 邮箱：%s, 状态：%s\n",
                merchant.getId(), merchant.getName(), merchant.getContactPerson(),
                merchant.getPhone(), merchant.getEmail(), merchant.getStatus());
            outputStream.write(line.getBytes());
        }
        return outputStream.toByteArray();
    }

    private byte[] generateProductExcel(List<Product> products) throws IOException {
        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        outputStream.write("商品数据（模拟 Excel）\n".getBytes());
        for (Product product : products) {
            String line = String.format("ID: %d, 名称：%s, 价格：%s, 库存：%d, 状态：%s\n",
                product.getId(), product.getName(), product.getPrice(),
                product.getStock(), product.getStatus());
            outputStream.write(line.getBytes());
        }
        return outputStream.toByteArray();
    }

    private byte[] generateUserExcel(List<User> users) throws IOException {
        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        outputStream.write("用户数据（模拟 Excel）\n".getBytes());
        for (User user : users) {
            String line = String.format("ID: %d, 用户名：%s, 邮箱：%s, 电话：%s, 注册时间：%s\n",
                user.getId(), user.getUsername(), user.getEmail(),
                user.getPhone(), user.getCreatedAt());
            outputStream.write(line.getBytes());
        }
        return outputStream.toByteArray();
    }

    private byte[] generateSurveyResponseExcel(List<PlatformSurveyResponse> responses) throws IOException {
        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        outputStream.write("调查回复数据（模拟 Excel）\n".getBytes());
        for (PlatformSurveyResponse response : responses) {
            String line = String.format("ID: %d, 调查 ID: %d, 用户 ID: %d, 评分：%s, 时间：%s\n",
                response.getId(), response.getSurveyId(), response.getUserId(),
                response.getOverallScore(), response.getCreatedAt());
            outputStream.write(line.getBytes());
        }
        return outputStream.toByteArray();
    }
}
