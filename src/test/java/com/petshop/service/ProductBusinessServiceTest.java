package com.petshop.service;

import com.petshop.entity.*;
import com.petshop.mapper.ProductMapper;
import com.petshop.service.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
public class ProductBusinessServiceTest {

    @Autowired
    private ProductExpiryService productExpiryService;

    @Autowired
    private PurchaseLimitService purchaseLimitService;

    @Autowired
    private ProductSizeService productSizeService;

    @Autowired
    private ProductRecommendationService productRecommendationService;

    @Autowired
    private AuctionService auctionService;

    @Autowired
    private AdoptionAuditService adoptionAuditService;

    @Autowired
    private PrescriptionAuditService prescriptionAuditService;

    @Autowired
    private ProductMapper productMapper;

    private Product testProduct;

    @BeforeEach
    void setUp() {
        testProduct = new Product();
        testProduct.setMerchantId(1);
        testProduct.setName("测试商品");
        testProduct.setPrice(BigDecimal.valueOf(100));
        testProduct.setStock(100);
        testProduct.setStatus("enabled");
        testProduct.setExpiryDate(LocalDate.now().plusDays(100));
        testProduct.setPrescriptionRequired(false);
        testProduct.setPurchaseLimit(5);
        testProduct.setRestrictedRegions("西藏自治区，新疆维吾尔自治区");
        testProduct.setSizeOptions("[{\"size\":\"M\",\"stock\":50},{\"size\":\"L\",\"stock\":50}]");
        testProduct.setTradeMode("retail");
        
        productMapper.insert(testProduct);
    }

    @Test
    void testExpiryService() {
        System.out.println("=== 测试效期管理服务 ===");
        
        boolean isNearExpiry = productExpiryService.checkAndUpdateNearExpiry(testProduct, testProduct.getExpiryDate());
        System.out.println("是否临期：" + isNearExpiry);
        
        List<Product> nearExpiryProducts = productExpiryService.getNearExpiryProducts(testProduct.getMerchantId());
        System.out.println("临期商品数量：" + nearExpiryProducts.size());
        
        boolean isExpired = productExpiryService.isExpired(testProduct.getId());
        System.out.println("是否已过期：" + isExpired);
        
        List<Product> expiringSoon = productExpiryService.getExpiringSoonProducts(180);
        System.out.println("即将过期商品数量：" + expiringSoon.size());
        
        assertNotNull(nearExpiryProducts);
    }

    @Test
    void testPurchaseLimitService() {
        System.out.println("=== 测试限购服务 ===");
        
        boolean allowed = purchaseLimitService.checkPurchaseLimit(1, testProduct.getId(), 2, testProduct.getPurchaseLimit());
        System.out.println("购买是否允许：" + allowed);
        
        int available = purchaseLimitService.getAvailableQuantity(1, testProduct.getId(), testProduct.getPurchaseLimit());
        System.out.println("可购买数量：" + available);
        
        boolean canShip = purchaseLimitService.checkRegionRestriction(testProduct.getId(), "北京市");
        System.out.println("是否支持配送到北京：" + canShip);
        
        boolean cannotShip = purchaseLimitService.checkRegionRestriction(testProduct.getId(), "西藏自治区");
        System.out.println("是否支持配送到西藏：" + cannotShip);
        
        assertTrue(canShip);
        assertFalse(cannotShip);
    }

    @Test
    void testSizeService() {
        System.out.println("=== 测试尺码服务 ===");
        
        List<String> availableSizes = productSizeService.getAvailableSizes(testProduct.getId());
        System.out.println("可用尺码：" + availableSizes);
        
        Integer stock = productSizeService.getSizeStock(testProduct.getId(), "M");
        System.out.println("M 码库存：" + stock);
        
        boolean valid = productSizeService.validateSizeSelection(testProduct.getSizeOptions(), "L");
        System.out.println("L 码是否有效：" + valid);
        
        boolean sufficient = productSizeService.isSizeStockSufficient(testProduct.getId(), "M", 10);
        System.out.println("M 码库存是否充足：" + sufficient);
        
        assertTrue(valid);
        assertTrue(sufficient);
    }

    @Test
    void testRecommendationService() {
        System.out.println("=== 测试推荐服务 ===");
        
        List<ProductRecommendation> scenarios = productRecommendationService.getAllScenarios();
        System.out.println("推荐场景数量：" + scenarios.size());
        
        List<Product> similarProducts = productRecommendationService.getSimilarProducts(testProduct.getId());
        System.out.println("相似商品数量：" + similarProducts.size());
        
        List<Product> combinationProducts = productRecommendationService.getCombinationRecommendations(testProduct.getId());
        System.out.println("搭配推荐商品数量：" + combinationProducts.size());
        
        assertNotNull(scenarios);
    }

    @Test
    void testAuctionService() {
        System.out.println("=== 测试拍卖服务 ===");
        
        Product auctionProduct = new Product();
        auctionProduct.setMerchantId(1);
        auctionProduct.setName("拍卖商品");
        auctionProduct.setPrice(BigDecimal.valueOf(1000));
        auctionProduct.setStock(1);
        auctionProduct.setStatus("enabled");
        auctionProduct.setTradeMode("auction");
        
        String auctionConfig = "{\"startPrice\":1000,\"increment\":100,\"endTime\":\"2026-12-31T23:59:59\"}";
        auctionProduct.setAuctionConfig(auctionConfig);
        
        productMapper.insert(auctionProduct);
        
        AuctionBid bid = auctionService.placeBid(auctionProduct.getId(), 1, BigDecimal.valueOf(1100));
        System.out.println("出价成功，出价 ID：" + bid.getId());
        
        AuctionBid highestBid = auctionService.getHighestBid(auctionProduct.getId());
        System.out.println("最高出价：" + (highestBid != null ? highestBid.getBidAmount() : "无"));
        
        List<Product> activeAuctions = auctionService.getActiveAuctions();
        System.out.println("正在进行的拍卖数量：" + activeAuctions.size());
        
        assertNotNull(bid);
        assertNotNull(highestBid);
    }

    @Test
    void testAdoptionService() {
        System.out.println("=== 测试领养审核服务 ===");
        
        Product adoptionPet = new Product();
        adoptionPet.setMerchantId(1);
        adoptionPet.setName("待领养宠物");
        adoptionPet.setPrice(BigDecimal.ZERO);
        adoptionPet.setStock(1);
        adoptionPet.setStatus("enabled");
        adoptionPet.setTradeMode("adoption");
        
        productMapper.insert(adoptionPet);
        
        AdoptionApplication application = new AdoptionApplication();
        application.setUserId(1);
        application.setPetId(adoptionPet.getId());
        application.setUserName("测试用户");
        application.setUserPhone("13800138000");
        application.setUserEmail("test@example.com");
        application.setAdoptionReason("非常喜欢宠物，有养宠经验");
        
        AdoptionApplication submitted = adoptionAuditService.submitApplication(application);
        System.out.println("领养申请提交成功，申请 ID：" + submitted.getId());
        
        List<AdoptionApplication> applications = adoptionAuditService.getPetApplications(adoptionPet.getId());
        System.out.println("宠物的申请数量：" + applications.size());
        
        assertNotNull(submitted);
        assertEquals(1, applications.size());
    }

    @Test
    void testPrescriptionService() {
        System.out.println("=== 测试处方审核服务 ===");
        
        Prescription prescription = new Prescription();
        prescription.setMedicalRecordId(1);
        prescription.setDoctorId(1);
        prescription.setPrescriptionDate(LocalDate.now());
        prescription.setTotalAmount(BigDecimal.valueOf(500));
        prescription.setStatus("pending");
        
        System.out.println("处方审核服务已初始化");
        
        List<Prescription> pendingPrescriptions = prescriptionAuditService.getPendingPrescriptions();
        System.out.println("待审核处方数量：" + pendingPrescriptions.size());
        
        assertNotNull(pendingPrescriptions);
    }

    @Test
    void testRegionUtils() {
        System.out.println("=== 测试区域限售工具类 ===");
        
        boolean isRestricted = com.petshop.util.RegionUtils.isRestrictedRegion("西藏自治区拉萨市");
        System.out.println("西藏是否限售：" + isRestricted);
        
        boolean isCold = com.petshop.util.RegionUtils.isColdRegion("黑龙江省哈尔滨市");
        System.out.println("黑龙江是否寒冷地区：" + isCold);
        
        boolean canShip = com.petshop.util.RegionUtils.canShipToRegion("北京市", "西藏自治区，新疆维吾尔自治区");
        System.out.println("北京是否支持配送：" + canShip);
        
        assertTrue(isRestricted);
        assertTrue(isCold);
        assertTrue(canShip);
    }

    @Test
    void testAllServicesIntegration() {
        System.out.println("=== 综合业务逻辑测试 ===");
        
        testExpiryService();
        testPurchaseLimitService();
        testSizeService();
        testRecommendationService();
        testAuctionService();
        testAdoptionService();
        testPrescriptionService();
        testRegionUtils();
        
        System.out.println("=== 所有测试通过 ===");
    }
}
