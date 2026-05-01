package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.ServiceRequestDTO;
import com.petshop.dto.SurveyStatsDTO;
import com.petshop.entity.CrmSatisfactionSurvey;
import com.petshop.entity.CrmServiceRequest;
import com.petshop.entity.Merchant;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.UnauthorizedException;
import com.petshop.service.CrmServiceRequestService;
import com.petshop.mapper.MerchantMapper;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Tag(name = "商家 - 客户服务", description = "商家客户服务请求和满意度调查相关接口")
@RestController
@RequestMapping("/api/merchant/crm")
@Validated
public class CrmServiceRequestController {

    @Autowired
    private CrmServiceRequestService crmServiceRequestService;

    @Autowired
    private MerchantMapper merchantMapper;

    private Merchant getCurrentMerchant() {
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
        Merchant merchant = merchantMapper.selectOne(new LambdaQueryWrapper<Merchant>().eq(Merchant::getPhone, phone));
        if (merchant == null) {
            throw new UnauthorizedException("商家不存在");
        }
        return merchant;
    }

    @Operation(summary = "获取服务请求列表", description = "获取商家客户服务请求列表，支持分页和筛选")
    @GetMapping("/service/requests")
    public ResponseEntity<ApiResponse<Page<ServiceRequestDTO>>> getServiceRequests(
            @Parameter(description = "页码", example = "0") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "排序字段", example = "createdAt") @RequestParam(defaultValue = "createdAt") String sortBy,
            @Parameter(description = "排序方向", example = "desc") @RequestParam(defaultValue = "desc") String sortDir,
            @Parameter(description = "服务请求类型") @RequestParam(required = false) String type,
            @Parameter(description = "服务请求状态") @RequestParam(required = false) String status,
            @Parameter(description = "客户 ID") @RequestParam(required = false) Integer customerId,
            @Parameter(description = "开始日期", example = "2024-01-01") @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @Parameter(description = "结束日期", example = "2024-12-31") @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {
        Merchant merchant = getCurrentMerchant();
        Sort sort = sortDir.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        Page<ServiceRequestDTO> requestPage = crmServiceRequestService.getServiceRequests(
                merchant.getId(), type, status, customerId, startDate, endDate, pageable);
        return ResponseEntity.ok(ApiResponse.success(requestPage));
    }

    @Operation(summary = "获取服务请求详情", description = "根据服务请求 ID 获取详细信息")
    @GetMapping("/service/requests/{id}")
    public ResponseEntity<ApiResponse<ServiceRequestDTO>> getServiceRequest(
            @Parameter(description = "服务请求 ID", example = "1") @PathVariable Integer id) {
        Merchant merchant = getCurrentMerchant();
        ServiceRequestDTO request = crmServiceRequestService.getServiceRequestById(id, merchant.getId());
        if (request == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, "服务请求不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success(request));
    }

    @Operation(summary = "更新服务请求", description = "更新服务请求（分配/处理/关闭）")
    @PutMapping("/service/requests/{id}")
    public ResponseEntity<ApiResponse<ServiceRequestDTO>> updateServiceRequest(
            @Parameter(description = "服务请求 ID", example = "1") @PathVariable Integer id,
            @Parameter(description = "更新信息") @RequestBody Map<String, Object> request) {
        Merchant merchant = getCurrentMerchant();
        try {
            String status = (String) request.get("status");
            String handlerId = request.get("handlerId") != null ? request.get("handlerId").toString() : null;
            String response = (String) request.get("response");
            String remark = (String) request.get("remark");

            ServiceRequestDTO updatedRequest = crmServiceRequestService.updateServiceRequest(
                    id, status, handlerId, response, remark, merchant.getId());
            
            if (updatedRequest == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "服务请求不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success("服务请求更新成功", updatedRequest));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新服务请求失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "分配服务请求", description = "将服务请求分配给指定客服人员")
    @PostMapping("/service/requests/{id}/assign")
    public ResponseEntity<ApiResponse<ServiceRequestDTO>> assignServiceRequest(
            @Parameter(description = "服务请求 ID", example = "1") @PathVariable Integer id,
            @Parameter(description = "分配信息") @RequestBody Map<String, Object> request) {
        Merchant merchant = getCurrentMerchant();
        try {
            String handlerId = request.get("handlerId") != null ? request.get("handlerId").toString() : null;
            String remark = (String) request.get("remark");

            if (handlerId == null || handlerId.trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "处理人 ID 不能为空"));
            }

            ServiceRequestDTO updatedRequest = crmServiceRequestService.assignServiceRequest(
                    id, handlerId, remark, merchant.getId());
            
            if (updatedRequest == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "服务请求不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success("服务请求分配成功", updatedRequest));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "分配服务请求失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "处理服务请求", description = "处理服务请求并填写处理结果")
    @PostMapping("/service/requests/{id}/handle")
    public ResponseEntity<ApiResponse<ServiceRequestDTO>> handleServiceRequest(
            @Parameter(description = "服务请求 ID", example = "1") @PathVariable Integer id,
            @Parameter(description = "处理信息") @RequestBody Map<String, String> request) {
        Merchant merchant = getCurrentMerchant();
        try {
            String response = request.get("response");
            String remark = request.get("remark");

            if (response == null || response.trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "处理结果不能为空"));
            }

            ServiceRequestDTO updatedRequest = crmServiceRequestService.handleServiceRequest(
                    id, response, remark, merchant.getId());
            
            if (updatedRequest == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "服务请求不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success("服务请求处理成功", updatedRequest));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "处理服务请求失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "关闭服务请求", description = "关闭服务请求")
    @PostMapping("/service/requests/{id}/close")
    public ResponseEntity<ApiResponse<ServiceRequestDTO>> closeServiceRequest(
            @Parameter(description = "服务请求 ID", example = "1") @PathVariable Integer id,
            @Parameter(description = "关闭原因") @RequestBody(required = false) Map<String, String> request) {
        Merchant merchant = getCurrentMerchant();
        try {
            String remark = request != null ? request.get("remark") : null;
            ServiceRequestDTO updatedRequest = crmServiceRequestService.closeServiceRequest(
                    id, remark, merchant.getId());
            
            if (updatedRequest == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "服务请求不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success("服务请求关闭成功", updatedRequest));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "关闭服务请求失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取满意度调查列表", description = "获取商家满意度调查列表，支持分页和筛选")
    @GetMapping("/service/surveys")
    public ResponseEntity<ApiResponse<Page<CrmSatisfactionSurvey>>> getSurveys(
            @Parameter(description = "页码", example = "0") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "排序字段", example = "createdAt") @RequestParam(defaultValue = "createdAt") String sortBy,
            @Parameter(description = "排序方向", example = "desc") @RequestParam(defaultValue = "desc") String sortDir,
            @Parameter(description = "调查标题关键字") @RequestParam(required = false) String keyword,
            @Parameter(description = "调查状态") @RequestParam(required = false) String status) {
        Merchant merchant = getCurrentMerchant();
        Sort sort = sortDir.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        Page<CrmSatisfactionSurvey> surveyPage = crmServiceRequestService.getSurveys(
                merchant.getId(), keyword, status, pageable);
        return ResponseEntity.ok(ApiResponse.success(surveyPage));
    }

    @Operation(summary = "获取满意度调查详情", description = "根据调查 ID 获取详细信息")
    @GetMapping("/service/surveys/{id}")
    public ResponseEntity<ApiResponse<CrmSatisfactionSurvey>> getSurvey(
            @Parameter(description = "调查 ID", example = "1") @PathVariable Integer id) {
        Merchant merchant = getCurrentMerchant();
        CrmSatisfactionSurvey survey = crmServiceRequestService.getSurveyById(id, merchant.getId());
        if (survey == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, "满意度调查不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success(survey));
    }

    @Operation(summary = "创建满意度调查", description = "添加新的满意度调查")
    @PostMapping("/service/surveys")
    public ResponseEntity<ApiResponse<CrmSatisfactionSurvey>> createSurvey(
            @Parameter(description = "满意度调查信息") @RequestBody Map<String, Object> request) {
        Merchant merchant = getCurrentMerchant();
        try {
            String title = (String) request.get("title");
            String description = (String) request.get("description");
            String questions = (String) request.get("questions");
            String status = (String) request.get("status");

            if (title == null || title.trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "调查标题不能为空"));
            }

            CrmSatisfactionSurvey survey = crmServiceRequestService.createSurvey(
                    title, description, questions, status, merchant.getId());
            
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("满意度调查创建成功", survey));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "创建满意度调查失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "更新满意度调查", description = "更新满意度调查信息")
    @PutMapping("/service/surveys/{id}")
    public ResponseEntity<ApiResponse<CrmSatisfactionSurvey>> updateSurvey(
            @Parameter(description = "调查 ID", example = "1") @PathVariable Integer id,
            @Parameter(description = "调查信息") @RequestBody Map<String, Object> request) {
        Merchant merchant = getCurrentMerchant();
        try {
            String title = (String) request.get("title");
            String description = (String) request.get("description");
            String questions = (String) request.get("questions");
            String status = (String) request.get("status");

            CrmSatisfactionSurvey updatedSurvey = crmServiceRequestService.updateSurvey(
                    id, title, description, questions, status, merchant.getId());
            
            if (updatedSurvey == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "满意度调查不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success("满意度调查更新成功", updatedSurvey));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新满意度调查失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取调查统计", description = "获取满意度调查的统计数据")
    @GetMapping("/service/surveys/{id}/stats")
    public ResponseEntity<ApiResponse<SurveyStatsDTO>> getSurveyStats(
            @Parameter(description = "调查 ID", example = "1") @PathVariable Integer id) {
        Merchant merchant = getCurrentMerchant();
        try {
            SurveyStatsDTO stats = crmServiceRequestService.getSurveyStats(id, merchant.getId());
            if (stats == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "满意度调查不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success(stats));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取调查统计失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "发布满意度调查", description = "发布满意度调查")
    @PostMapping("/service/surveys/{id}/publish")
    public ResponseEntity<ApiResponse<CrmSatisfactionSurvey>> publishSurvey(
            @Parameter(description = "调查 ID", example = "1") @PathVariable Integer id) {
        Merchant merchant = getCurrentMerchant();
        try {
            CrmSatisfactionSurvey publishedSurvey = crmServiceRequestService.publishSurvey(id, merchant.getId());
            if (publishedSurvey == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "满意度调查不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success("满意度调查发布成功", publishedSurvey));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "发布满意度调查失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "关闭满意度调查", description = "关闭满意度调查")
    @PostMapping("/service/surveys/{id}/close")
    public ResponseEntity<ApiResponse<CrmSatisfactionSurvey>> closeSurvey(
            @Parameter(description = "调查 ID", example = "1") @PathVariable Integer id) {
        Merchant merchant = getCurrentMerchant();
        try {
            CrmSatisfactionSurvey closedSurvey = crmServiceRequestService.closeSurvey(id, merchant.getId());
            if (closedSurvey == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "满意度调查不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success("满意度调查关闭成功", closedSurvey));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "关闭满意度调查失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取服务请求统计", description = "获取商家服务请求统计数据")
    @GetMapping("/service/requests/stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getServiceRequestStats(
            @Parameter(description = "开始日期", example = "2024-01-01") @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @Parameter(description = "结束日期", example = "2024-12-31") @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {
        Merchant merchant = getCurrentMerchant();
        try {
            LocalDate start = startDate != null ? startDate : LocalDate.now().withDayOfMonth(1);
            LocalDate end = endDate != null ? endDate : LocalDate.now();
            Map<String, Object> stats = crmServiceRequestService.getServiceRequestStats(merchant.getId(), start, end);
            return ResponseEntity.ok(ApiResponse.success(stats));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取服务请求统计失败：" + e.getMessage()));
        }
    }
}
