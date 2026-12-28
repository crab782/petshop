package com.petshop.marketing;

import com.petshop.controller.CouponController;
import com.petshop.controller.MembershipController;
import com.petshop.controller.api.MarketingChannelController;
import com.petshop.dto.ApiResponse;
import com.petshop.dto.ChannelStatsDTO;
import com.petshop.dto.CouponCreateRequest;
import com.petshop.dto.CouponUseRequest;
import com.petshop.dto.MarketingChannelDTO;
import com.petshop.dto.MarketingOverviewDTO;
import com.petshop.dto.MembershipLevelRequest;
import com.petshop.dto.PageResponse;
import com.petshop.dto.PointsUpdateRequest;
import com.petshop.entity.Coupon;
import com.petshop.entity.MembershipLevel;
import com.petshop.service.CouponService;
import com.petshop.service.MarketingChannelService;
import com.petshop.service.MembershipService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.test.util.ReflectionTestUtils;

import java.lang.reflect.Method;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("marketing 模块控制器单元测试")
class MarketingControllersTest {

    @Mock
    private CouponService couponService;

    @Mock
    private MembershipService membershipService;

    @Mock
    private MarketingChannelService marketingChannelService;

    private CouponController couponController;
    private MembershipController membershipController;
    private MarketingChannelController marketingChannelController;

    @BeforeEach
    void setUp() {
        couponController = new CouponController(couponService);
        membershipController = new MembershipController(membershipService);
        marketingChannelController = new MarketingChannelController();
        ReflectionTestUtils.setField(marketingChannelController, "marketingChannelService", marketingChannelService);
    }

    @Nested
    @DisplayName("CouponController 优惠券")
    class CouponControllerTests {

        @Test
        @DisplayName("创建、领取、使用优惠券均透传服务响应")
        void writeEndpointsDelegateToService() {
            // Arrange
            CouponCreateRequest createRequest = new CouponCreateRequest();
            CouponUseRequest useRequest = new CouponUseRequest();
            Coupon created = new Coupon();
            ApiResponse<Coupon> createResponse = ApiResponse.success(created);
            ApiResponse<Coupon> claimResponse = ApiResponse.success(new Coupon());
            ApiResponse<Map<String, Object>> useResponse = ApiResponse.success(Map.of("used", true));
            when(couponService.createCoupon(createRequest, 1L)).thenReturn(createResponse);
            when(couponService.claimCoupon(5L, 9L)).thenReturn(claimResponse);
            when(couponService.useCoupon(5L, useRequest)).thenReturn(useResponse);

            // Act
            ApiResponse<Coupon> createResult = couponController.createCoupon(createRequest, null);
            ApiResponse<Coupon> claimResult = couponController.claimCoupon(5L, 9L);
            ApiResponse<Map<String, Object>> useResult = couponController.useCoupon(5L, useRequest);

            // Assert
            assertThat(createResult).isSameAs(createResponse);
            assertThat(claimResult).isSameAs(claimResponse);
            assertThat(useResult).isSameAs(useResponse);
            verify(couponService).createCoupon(createRequest, 1L);
            verify(couponService).claimCoupon(5L, 9L);
            verify(couponService).useCoupon(5L, useRequest);
        }

        @Test
        @DisplayName("可用、用户、统计查询透传服务响应")
        void readEndpointsDelegateToService() {
            // Arrange
            ApiResponse<Map<String, Object>> available = ApiResponse.success(Map.of("list", List.of()));
            ApiResponse<Map<String, Object>> userCoupons = ApiResponse.success(Map.of("total", 0));
            ApiResponse<Map<String, Object>> statistics = ApiResponse.success(Map.of("used", 2));
            when(couponService.getAvailableCoupons(1L, 2L)).thenReturn(available);
            when(couponService.getUserCoupons(1L, "unused")).thenReturn(userCoupons);
            when(couponService.getCouponStatistics(3L)).thenReturn(statistics);

            // Act & Assert
            assertThat(couponController.getAvailableCoupons(1L, 2L)).isSameAs(available);
            assertThat(couponController.getUserCoupons(1L, "unused")).isSameAs(userCoupons);
            assertThat(couponController.getCouponStatistics(3L)).isSameAs(statistics);
        }

        @Test
        @DisplayName("详情不存在返回业务错误，存在时返回优惠券")
        void getCouponByIdHandlesMissingAndFound() {
            // Arrange
            Coupon coupon = new Coupon();
            coupon.setId(1L);
            when(couponService.getById(999L)).thenReturn(null);
            when(couponService.getById(1L)).thenReturn(coupon);

            // Act
            ApiResponse<Coupon> missing = couponController.getCouponById(999L);
            ApiResponse<Coupon> found = couponController.getCouponById(1L);

            // Assert
            assertThat(missing.getCode()).isEqualTo(500);
            assertThat(missing.getMessage()).isEqualTo("优惠券不存在");
            assertThat(missing.isSuccess()).isFalse();
            assertThat(found.getCode()).isEqualTo(200);
            assertThat(found.getData()).isSameAs(coupon);
        }

        @Test
        @DisplayName("删除不存在返回业务错误，存在时软删除并返回成功")
        void deleteCouponSoftDeletesExisting() {
            // Arrange
            Coupon coupon = new Coupon();
            coupon.setId(1L);
            coupon.setStatus("active");
            when(couponService.getById(999L)).thenReturn(null);
            when(couponService.getById(1L)).thenReturn(coupon);

            // Act
            ApiResponse<Void> missing = couponController.deleteCoupon(999L);
            ApiResponse<Void> deleted = couponController.deleteCoupon(1L);

            // Assert
            assertThat(missing.getMessage()).isEqualTo("优惠券不存在");
            assertThat(deleted.getMessage()).isEqualTo("删除成功");
            assertThat(deleted.getData()).isNull();
            assertThat(coupon.getStatus()).isEqualTo("deleted");
            verify(couponService).updateById(coupon);
        }

        @Test
        @DisplayName("更新状态不存在返回业务错误，存在时修改状态并返回更新结果")
        void updateCouponStatusHandlesMissingAndFound() {
            // Arrange
            Coupon coupon = new Coupon();
            coupon.setId(1L);
            when(couponService.getById(999L)).thenReturn(null);
            when(couponService.getById(1L)).thenReturn(coupon);

            // Act
            ApiResponse<Coupon> missing = couponController.updateCouponStatus(999L, "inactive");
            ApiResponse<Coupon> updated = couponController.updateCouponStatus(1L, "inactive");

            // Assert
            assertThat(missing.getCode()).isEqualTo(500);
            assertThat(missing.getMessage()).isEqualTo("优惠券不存在");
            assertThat(updated.getMessage()).isEqualTo("状态更新成功");
            assertThat(updated.getData()).isSameAs(coupon);
            assertThat(coupon.getStatus()).isEqualTo("inactive");
            verify(couponService).updateById(coupon);
        }
    }

    @Nested
    @DisplayName("MembershipController 会员")
    class MembershipControllerTests {

        @Test
        @DisplayName("创建会员等级返回服务结果，null 数据仍为成功信封")
        void createMembershipLevelReturnsServiceResult() {
            // Arrange
            MembershipLevelRequest request = new MembershipLevelRequest();
            MembershipLevel level = new MembershipLevel();
            when(membershipService.createMembershipLevel(request)).thenReturn(level);
            when(membershipService.createMembershipLevel(null)).thenReturn(null);

            // Act
            ApiResponse<MembershipLevel> found = membershipController.createMembershipLevel(request);
            ApiResponse<MembershipLevel> empty = membershipController.createMembershipLevel(null);

            // Assert
            assertThat(found.getCode()).isEqualTo(200);
            assertThat(found.getMessage()).isEqualTo("success");
            assertThat(found.getData()).isSameAs(level);
            assertThat(empty.getCode()).isEqualTo(200);
            assertThat(empty.getMessage()).isEqualTo("success");
            assertThat(empty.getData()).isNull();
        }

        @Test
        @DisplayName("会员等级计算、积分更新、权益查询透传服务响应")
        void serviceBackedEndpointsDelegate() {
            // Arrange
            ApiResponse<MembershipLevel> levelResponse = ApiResponse.success(new MembershipLevel());
            ApiResponse<Integer> pointsResponse = ApiResponse.success(10);
            ApiResponse<Map<String, Object>> benefitsResponse = ApiResponse.success(Map.of("discount", "0.9"));
            PointsUpdateRequest pointsRequest = new PointsUpdateRequest();
            pointsRequest.setUserId(7L);
            when(membershipService.calculateUserLevel(7L)).thenReturn(levelResponse);
            when(membershipService.updatePoints(7L, pointsRequest)).thenReturn(pointsResponse);
            when(membershipService.getMembershipBenefits(3)).thenReturn(benefitsResponse);

            // Act & Assert
            assertThat(membershipController.calculateUserLevel(7L)).isSameAs(levelResponse);
            assertThat(membershipController.updatePoints(pointsRequest)).isSameAs(pointsResponse);
            assertThat(membershipController.getMembershipBenefits(3)).isSameAs(benefitsResponse);
        }

        @Test
        @DisplayName("会员等级列表与活跃等级包装为成功信封")
        void listEndpointsWrapServiceData() {
            // Arrange
            Map<String, Object> pageData = Map.of("records", List.of(), "total", 0);
            List<MembershipLevel> activeLevels = List.of(new MembershipLevel());
            when(membershipService.findLevelsWithPage("gold", "active", 2, 20)).thenReturn(pageData);
            when(membershipService.findActiveLevels()).thenReturn(activeLevels);

            // Act
            ApiResponse<Map<String, Object>> levels = membershipController.getAllLevels("gold", "active", 2, 20);
            ApiResponse<List<MembershipLevel>> active = membershipController.getActiveLevels();

            // Assert
            assertThat(levels.getCode()).isEqualTo(200);
            assertThat(levels.getMessage()).isEqualTo("success");
            assertThat(levels.getData()).isEqualTo(pageData);
            assertThat(active.getCode()).isEqualTo(200);
            assertThat(active.getData()).isEqualTo(activeLevels);
        }

        @Test
        @DisplayName("更新与删除会员等级返回成功信封")
        void updateAndDeleteLevelReturnSuccess() {
            // Arrange
            MembershipLevel payload = new MembershipLevel();
            MembershipLevel updated = new MembershipLevel();
            when(membershipService.updateLevel(3, payload)).thenReturn(updated);

            // Act
            ApiResponse<MembershipLevel> updateResult = membershipController.updateLevel(3, payload);
            ApiResponse<Void> deleteResult = membershipController.deleteLevel(3);

            // Assert
            assertThat(updateResult.getCode()).isEqualTo(200);
            assertThat(updateResult.getMessage()).isEqualTo("success");
            assertThat(updateResult.getData()).isSameAs(updated);
            assertThat(deleteResult.getMessage()).isEqualTo("删除成功");
            assertThat(deleteResult.getData()).isNull();
            verify(membershipService).updateLevel(3, payload);
            verify(membershipService).deleteLevel(3);
        }

        @Test
        @DisplayName("写方法保留 ADMIN/MERCHANT 权限注解")
        void writeMethodsKeepPreAuthorizeAnnotations() throws Exception {
            // Act
            PreAuthorize create = MembershipController.class
                    .getMethod("createMembershipLevel", MembershipLevelRequest.class)
                    .getAnnotation(PreAuthorize.class);
            PreAuthorize update = MembershipController.class
                    .getMethod("updateLevel", Integer.class, MembershipLevel.class)
                    .getAnnotation(PreAuthorize.class);
            PreAuthorize delete = MembershipController.class
                    .getMethod("deleteLevel", Integer.class)
                    .getAnnotation(PreAuthorize.class);
            PreAuthorize points = MembershipController.class
                    .getMethod("updatePoints", PointsUpdateRequest.class)
                    .getAnnotation(PreAuthorize.class);

            // Assert
            assertThat(create.value()).isEqualTo("hasRole('ADMIN')");
            assertThat(update.value()).isEqualTo("hasRole('ADMIN')");
            assertThat(delete.value()).isEqualTo("hasRole('ADMIN')");
            assertThat(points.value()).isEqualTo("hasAnyRole('ADMIN', 'MERCHANT')");
        }
    }

    @Nested
    @DisplayName("MarketingChannelController 推广渠道")
    class MarketingChannelControllerTests {

        @Test
        @DisplayName("分页列表将 Page 映射为 PageResponse")
        void getChannelsMapsPageToPageResponse() {
            // Arrange
            MarketingChannelDTO dto = new MarketingChannelDTO();
            dto.setId(1);
            Page<MarketingChannelDTO> page = new PageImpl<>(List.of(dto), PageRequest.of(0, 10), 1);
            when(marketingChannelService.getChannels(any(Pageable.class))).thenReturn(page);

            // Act
            ResponseEntity<ApiResponse<PageResponse<MarketingChannelDTO>>> response =
                    marketingChannelController.getChannels(0, 10, "createdAt", "desc");

            // Assert
            assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
            ApiResponse<PageResponse<MarketingChannelDTO>> body = response.getBody();
            assertThat(body).isNotNull();
            assertThat(body.getCode()).isEqualTo(200);
            assertThat(body.getData().getData()).containsExactly(dto);
            assertThat(body.getData().getTotal()).isEqualTo(1);
            assertThat(body.getData().getPage()).isEqualTo(0);
            assertThat(body.getData().getPageSize()).isEqualTo(10);
            assertThat(body.getData().getTotalPages()).isEqualTo(1);
            ArgumentCaptor<Pageable> captor = ArgumentCaptor.forClass(Pageable.class);
            verify(marketingChannelService).getChannels(captor.capture());
            assertThat(captor.getValue().getPageNumber()).isZero();
            assertThat(captor.getValue().getPageSize()).isEqualTo(10);
        }

        @Test
        @DisplayName("分页列表服务异常转为 500 业务错误")
        void getChannelsWrapsException() {
            // Arrange
            when(marketingChannelService.getChannels(any(Pageable.class)))
                    .thenThrow(new RuntimeException("channelPage is null"));

            // Act
            ResponseEntity<ApiResponse<PageResponse<MarketingChannelDTO>>> response =
                    marketingChannelController.getChannels(0, 10, "createdAt", "desc");

            // Assert
            assertThat(response.getStatusCode()).isEqualTo(HttpStatus.INTERNAL_SERVER_ERROR);
            assertThat(response.getBody().getCode()).isEqualTo(500);
            assertThat(response.getBody().getMessage()).isEqualTo("获取推广渠道列表失败：channelPage is null");
        }

        @Test
        @DisplayName("搜索透传筛选条件，异常时转为 500 业务错误")
        void searchChannelsMapsAndWrapsException() {
            // Arrange
            MarketingChannelDTO dto = new MarketingChannelDTO();
            Page<MarketingChannelDTO> page = new PageImpl<>(List.of(dto), PageRequest.of(0, 5), 1);
            when(marketingChannelService.searchChannels(eq("wx"), eq("wechat"), eq("active"), any(Pageable.class)))
                    .thenReturn(page);
            when(marketingChannelService.searchChannels(eq("boom"), eq(null), eq(null), any(Pageable.class)))
                    .thenThrow(new RuntimeException("search failed"));

            // Act
            ResponseEntity<ApiResponse<PageResponse<MarketingChannelDTO>>> ok =
                    marketingChannelController.searchChannels("wx", "wechat", "active", 0, 5, "createdAt", "asc");
            ResponseEntity<ApiResponse<PageResponse<MarketingChannelDTO>>> fail =
                    marketingChannelController.searchChannels("boom", null, null, 0, 10, "createdAt", "desc");

            // Assert
            assertThat(ok.getStatusCode()).isEqualTo(HttpStatus.OK);
            assertThat(ok.getBody().getData().getData()).containsExactly(dto);
            assertThat(fail.getStatusCode()).isEqualTo(HttpStatus.INTERNAL_SERVER_ERROR);
            assertThat(fail.getBody().getMessage()).isEqualTo("搜索推广渠道失败：search failed");
        }

        @Test
        @DisplayName("详情不存在返回 404，存在返回 200，异常返回 500")
        void getChannelByIdHandlesStates() {
            // Arrange
            MarketingChannelDTO dto = new MarketingChannelDTO();
            when(marketingChannelService.getChannelById(1)).thenReturn(null);
            when(marketingChannelService.getChannelById(2)).thenReturn(dto);
            when(marketingChannelService.getChannelById(3)).thenThrow(new RuntimeException("db error"));

            // Act
            ResponseEntity<ApiResponse<MarketingChannelDTO>> missing = marketingChannelController.getChannelById(1);
            ResponseEntity<ApiResponse<MarketingChannelDTO>> found = marketingChannelController.getChannelById(2);
            ResponseEntity<ApiResponse<MarketingChannelDTO>> error = marketingChannelController.getChannelById(3);

            // Assert
            assertThat(missing.getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND);
            assertThat(missing.getBody().getCode()).isEqualTo(404);
            assertThat(missing.getBody().getMessage()).isEqualTo("推广渠道不存在");
            assertThat(found.getStatusCode()).isEqualTo(HttpStatus.OK);
            assertThat(found.getBody().getData()).isSameAs(dto);
            assertThat(error.getStatusCode()).isEqualTo(HttpStatus.INTERNAL_SERVER_ERROR);
            assertThat(error.getBody().getMessage()).isEqualTo("获取推广渠道详情失败：db error");
        }

        @Test
        @DisplayName("创建返回 201，异常返回 500")
        void createChannelReturnsCreatedOrError() {
            // Arrange
            MarketingChannelDTO request = new MarketingChannelDTO();
            MarketingChannelDTO created = new MarketingChannelDTO();
            when(marketingChannelService.createChannel(request)).thenReturn(created);
            when(marketingChannelService.createChannel(null)).thenThrow(new RuntimeException("bad"));

            // Act
            ResponseEntity<ApiResponse<MarketingChannelDTO>> ok = marketingChannelController.createChannel(request);
            ResponseEntity<ApiResponse<MarketingChannelDTO>> fail = marketingChannelController.createChannel(null);

            // Assert
            assertThat(ok.getStatusCode()).isEqualTo(HttpStatus.CREATED);
            assertThat(ok.getBody().getMessage()).isEqualTo("创建成功");
            assertThat(ok.getBody().getData()).isSameAs(created);
            assertThat(fail.getStatusCode()).isEqualTo(HttpStatus.INTERNAL_SERVER_ERROR);
            assertThat(fail.getBody().getMessage()).isEqualTo("创建推广渠道失败：bad");
        }

        @Test
        @DisplayName("更新根据路径 ID 覆盖 DTO id 并返回成功，异常返回 500")
        void updateChannelSetsPathIdAndWrapsException() {
            // Arrange
            MarketingChannelDTO request = new MarketingChannelDTO();
            MarketingChannelDTO updated = new MarketingChannelDTO();
            when(marketingChannelService.updateChannel(request)).thenReturn(updated);

            // Act
            ResponseEntity<ApiResponse<MarketingChannelDTO>> ok = marketingChannelController.updateChannel(9, request);

            // Assert
            assertThat(ok.getStatusCode()).isEqualTo(HttpStatus.OK);
            assertThat(request.getId()).isEqualTo(9);
            assertThat(ok.getBody().getMessage()).isEqualTo("更新成功");
            assertThat(ok.getBody().getData()).isSameAs(updated);
            verify(marketingChannelService).updateChannel(request);

            MarketingChannelDTO failing = new MarketingChannelDTO();
            when(marketingChannelService.updateChannel(failing)).thenThrow(new RuntimeException("update fail"));
            ResponseEntity<ApiResponse<MarketingChannelDTO>> fail = marketingChannelController.updateChannel(9, failing);
            assertThat(fail.getStatusCode()).isEqualTo(HttpStatus.INTERNAL_SERVER_ERROR);
            assertThat(fail.getBody().getMessage()).isEqualTo("更新推广渠道失败：update fail");
        }

        @Test
        @DisplayName("删除与批量删除透传服务并返回固定成功消息")
        void deleteChannelsDelegate() {
            // Act
            ResponseEntity<ApiResponse<Void>> deleted = marketingChannelController.deleteChannel(1);
            ResponseEntity<ApiResponse<Void>> batch =
                    marketingChannelController.batchDeleteChannels(List.of(1, 2));

            // Assert
            assertThat(deleted.getStatusCode()).isEqualTo(HttpStatus.OK);
            assertThat(deleted.getBody().getMessage()).isEqualTo("删除成功");
            assertThat(deleted.getBody().getData()).isNull();
            assertThat(batch.getBody().getMessage()).isEqualTo("批量删除成功");
            assertThat(batch.getBody().getData()).isNull();
            verify(marketingChannelService).deleteChannel(1);
            verify(marketingChannelService).batchDeleteChannels(List.of(1, 2));
        }

        @Test
        @DisplayName("激活与停用返回固定消息并透传数据")
        void activateAndDeactivateDelegate() {
            // Arrange
            MarketingChannelDTO active = new MarketingChannelDTO();
            MarketingChannelDTO inactive = new MarketingChannelDTO();
            when(marketingChannelService.activateChannel(1)).thenReturn(active);
            when(marketingChannelService.deactivateChannel(1)).thenReturn(inactive);

            // Act
            ResponseEntity<ApiResponse<MarketingChannelDTO>> activated = marketingChannelController.activateChannel(1);
            ResponseEntity<ApiResponse<MarketingChannelDTO>> deactivated =
                    marketingChannelController.deactivateChannel(1);

            // Assert
            assertThat(activated.getBody().getMessage()).isEqualTo("激活成功");
            assertThat(activated.getBody().getData()).isSameAs(active);
            assertThat(deactivated.getBody().getMessage()).isEqualTo("停用成功");
            assertThat(deactivated.getBody().getData()).isSameAs(inactive);
        }

        @Test
        @DisplayName("统计、概览、日期范围与分析接口透传服务结果")
        void statisticsAndOverviewDelegate() {
            // Arrange
            ChannelStatsDTO stats = new ChannelStatsDTO();
            MarketingOverviewDTO overview = new MarketingOverviewDTO();
            when(marketingChannelService.getChannelStatistics(1)).thenReturn(stats);
            when(marketingChannelService.getMarketingOverview()).thenReturn(overview);
            when(marketingChannelService.getChannelStatsByDateRange("2026-01-01", "2026-12-31"))
                    .thenReturn(List.of(stats));
            when(marketingChannelService.analyzeChannelEffectiveness(1)).thenReturn(Map.of("score", 88));

            // Act
            ResponseEntity<ApiResponse<ChannelStatsDTO>> statResult =
                    marketingChannelController.getChannelStatistics(1);
            ResponseEntity<ApiResponse<MarketingOverviewDTO>> overviewResult =
                    marketingChannelController.getMarketingOverview();
            ResponseEntity<ApiResponse<List<ChannelStatsDTO>>> rangeResult =
                    marketingChannelController.getChannelStatsByDateRange("2026-01-01", "2026-12-31");
            ResponseEntity<ApiResponse<Map<String, Object>>> analysisResult =
                    marketingChannelController.analyzeChannelEffectiveness(1);

            // Assert
            assertThat(statResult.getBody().getData()).isSameAs(stats);
            assertThat(overviewResult.getBody().getData()).isSameAs(overview);
            assertThat(rangeResult.getBody().getData()).containsExactly(stats);
            assertThat(analysisResult.getBody().getData()).containsEntry("score", 88);
        }

        @Test
        @DisplayName("删除异常转为 500 业务错误且不静默成功")
        void deleteChannelWrapsException() {
            // Arrange
            org.mockito.Mockito.doThrow(new RuntimeException("delete fail"))
                    .when(marketingChannelService).deleteChannel(9);

            // Act
            ResponseEntity<ApiResponse<Void>> response = marketingChannelController.deleteChannel(9);

            // Assert
            assertThat(response.getStatusCode()).isEqualTo(HttpStatus.INTERNAL_SERVER_ERROR);
            assertThat(response.getBody().getCode()).isEqualTo(500);
            assertThat(response.getBody().getMessage()).isEqualTo("删除推广渠道失败：delete fail");
            verify(marketingChannelService, never()).batchDeleteChannels(any());
        }
    }
}
