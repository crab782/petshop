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
    public ResponseEntity<ApiResponse<Page<CrmServiceRequest>>> getServiceRequests(
            @Parameter(description = "页码", example = "0") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "排序字段", example = "createdAt") @RequestParam(defaultValue = "createdAt") String sortBy,
            @Parameter(description = "排序方向", example = "desc") @RequestParam(defaultValue = "desc") String sortDir,
            @Parameter(description = "搜索关键字") @RequestParam(required = false) String keyword,
            @Parameter(description = "服务请求类型") @RequestParam(required = false) String type,
            @Parameter(description = "服务请求状态") @RequestParam(required = false) String status,
            @Parameter(description = "优先级") @RequestParam(required = false) String priority) {
        getCurrentMerchant();
        Sort sort = sortDir.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        Page<CrmServiceRequest> requestPage = crmServiceRequestService.searchServiceRequests(keyword, type, status, priority, pageable);
        return ResponseEntity.ok(ApiResponse.success(requestPage));
    }

    @Operation(summary = "获取服务请求详情", description = "根据服务请求 ID 获取详细信息")
    @GetMapping("/service/requests/{id}")
    public ResponseEntity<ApiResponse<CrmServiceRequest>> getServiceRequest(
            @Parameter(description = "服务请求 ID", example = "1") @PathVariable Integer id) {
        getCurrentMerchant();
        CrmServiceRequest request = crmServiceRequestService.getServiceRequestById(id);
        if (request == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, "服务请求不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success(request));
    }

    @Operation(summary = "更新服务请求", description = "更新服务请求（分配/处理/关闭）")
    @PutMapping("/service/requests/{id}")
    public ResponseEntity<ApiResponse<CrmServiceRequest>> updateServiceRequest(
            @Parameter(description = "服务请求 ID", example = "1") @PathVariable Integer id,
            @Parameter(description = "更新信息") @RequestBody Map<String, Object> request) {
        getCurrentMerchant();
        try {
            CrmServiceRequest existingRequest = crmServiceRequestService.getServiceRequestById(id);
            if (existingRequest == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "服务请求不存在"));
            }

            if (request.get("status") != null) {
                existingRequest.setStatus((String) request.get("status"));
            }
            if (request.get("response") != null) {
                existingRequest.setSolution((String) request.get("response"));
            }

            CrmServiceRequest updatedRequest = crmServiceRequestService.updateServiceRequest(existingRequest);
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
    public ResponseEntity<ApiResponse<CrmServiceRequest>> assignServiceRequest(
            @Parameter(description = "服务请求 ID", example = "1") @PathVariable Integer id,
            @Parameter(description = "分配信息") @RequestBody Map<String, Object> request) {
        getCurrentMerchant();
        try {
            String handlerIdStr = request.get("handlerId") != null ? request.get("handlerId").toString() : null;

            if (handlerIdStr == null || handlerIdStr.trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "处理人 ID 不能为空"));
            }

            Integer handlerId = Integer.parseInt(handlerIdStr);
            CrmServiceRequest updatedRequest = crmServiceRequestService.assignRequest(id, handlerId);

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
    public ResponseEntity<ApiResponse<CrmServiceRequest>> handleServiceRequest(
            @Parameter(description = "服务请求 ID", example = "1") @PathVariable Integer id,
            @Parameter(description = "处理信息") @RequestBody Map<String, String> request) {
        getCurrentMerchant();
        try {
            String response = request.get("response");

            if (response == null || response.trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "处理结果不能为空"));
            }

            CrmServiceRequest updatedRequest = crmServiceRequestService.respondToRequest(id, response);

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
    public ResponseEntity<ApiResponse<CrmServiceRequest>> closeServiceRequest(
            @Parameter(description = "服务请求 ID", example = "1") @PathVariable Integer id,
            @Parameter(description = "关闭原因") @RequestBody(required = false) Map<String, String> request) {
        getCurrentMerchant();
        try {
            CrmServiceRequest updatedRequest = crmServiceRequestService.closeRequest(id);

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
    public ResponseEntity<ApiResponse<List<CrmSatisfactionSurvey>>> getSurveys(
            @Parameter(description = "调查标题关键字") @RequestParam(required = false) String keyword,
            @Parameter(description = "调查状态") @RequestParam(required = false) String status) {
        getCurrentMerchant();
        List<CrmSatisfactionSurvey> surveys = crmServiceRequestService.getAllSurveys();
        return ResponseEntity.ok(ApiResponse.success(surveys));
    }

    @Operation(summary = "获取满意度调查详情", description = "根据调查 ID 获取详细信息")
    @GetMapping("/service/surveys/{id}")
    public ResponseEntity<ApiResponse<CrmSatisfactionSurvey>> getSurvey(
            @Parameter(description = "调查 ID", example = "1") @PathVariable Integer id) {
        getCurrentMerchant();
        CrmSatisfactionSurvey survey = crmServiceRequestService.getSurveyById(id);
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
        getCurrentMerchant();
        try {
            String title = (String) request.get("title");
            String description = (String) request.get("description");
            String questions = (String) request.get("questions");
            String status = (String) request.get("status");

            if (title == null || title.trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "调查标题不能为空"));
            }

            CrmSatisfactionSurvey survey = new CrmSatisfactionSurvey();
            survey.setSurveyTitle(title);
            survey.setSurveyDescription(description);
            survey.setQuestions(questions);
            survey.setStatus(status != null ? status : "draft");

            CrmSatisfactionSurvey createdSurvey = crmServiceRequestService.createSurvey(survey);

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("满意度调查创建成功", createdSurvey));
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
        getCurrentMerchant();
        try {
            CrmSatisfactionSurvey existingSurvey = crmServiceRequestService.getSurveyById(id);
            if (existingSurvey == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "满意度调查不存在"));
            }

            if (request.get("title") != null) {
                existingSurvey.setSurveyTitle((String) request.get("title"));
            }
            if (request.get("description") != null) {
                existingSurvey.setSurveyDescription((String) request.get("description"));
            }
            if (request.get("questions") != null) {
                existingSurvey.setQuestions((String) request.get("questions"));
            }
            if (request.get("status") != null) {
                existingSurvey.setStatus((String) request.get("status"));
            }

            CrmSatisfactionSurvey updatedSurvey = crmServiceRequestService.createSurvey(existingSurvey);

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
    public ResponseEntity<ApiResponse<Map<String, Object>>> getSurveyStats(
            @Parameter(description = "调查 ID", example = "1") @PathVariable Integer id) {
        getCurrentMerchant();
        try {
            Map<String, Object> stats = crmServiceRequestService.getSurveyStatistics(id);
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
        getCurrentMerchant();
        try {
            CrmSatisfactionSurvey survey = crmServiceRequestService.getSurveyById(id);
            if (survey == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "满意度调查不存在"));
            }
            survey.setStatus("published");
            CrmSatisfactionSurvey publishedSurvey = crmServiceRequestService.createSurvey(survey);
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
        getCurrentMerchant();
        try {
            CrmSatisfactionSurvey survey = crmServiceRequestService.getSurveyById(id);
            if (survey == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "满意度调查不存在"));
            }
            survey.setStatus("closed");
            CrmSatisfactionSurvey closedSurvey = crmServiceRequestService.createSurvey(survey);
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
    public ResponseEntity<ApiResponse<Map<String, Object>>> getServiceRequestStats() {
        getCurrentMerchant();
        try {
            Map<String, Object> stats = crmServiceRequestService.getServiceRequestStatistics();
            return ResponseEntity.ok(ApiResponse.success(stats));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取服务请求统计失败：" + e.getMessage()));
        }
    }
}
