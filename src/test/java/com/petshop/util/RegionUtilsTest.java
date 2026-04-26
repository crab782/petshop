package com.petshop.util;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@DisplayName("区域限售工具类测试")
class RegionUtilsTest {

    @Test
    @DisplayName("检查限售地区 - 西藏自治区")
    void testIsRestrictedRegion_Tibet() {
        assertTrue(RegionUtils.isRestrictedRegion("西藏自治区"));
        assertTrue(RegionUtils.isRestrictedRegion("西藏拉萨市"));
    }

    @Test
    @DisplayName("检查限售地区 - 新疆维吾尔自治区")
    void testIsRestrictedRegion_Xinjiang() {
        assertTrue(RegionUtils.isRestrictedRegion("新疆维吾尔自治区"));
        assertTrue(RegionUtils.isRestrictedRegion("新疆乌鲁木齐市"));
    }

    @Test
    @DisplayName("检查限售地区 - 青海省")
    void testIsRestrictedRegion_Qinghai() {
        assertTrue(RegionUtils.isRestrictedRegion("青海省"));
        assertTrue(RegionUtils.isRestrictedRegion("青海西宁市"));
    }

    @Test
    @DisplayName("检查限售地区 - 甘肃省")
    void testIsRestrictedRegion_Gansu() {
        assertTrue(RegionUtils.isRestrictedRegion("甘肃省"));
        assertTrue(RegionUtils.isRestrictedRegion("甘肃兰州市"));
    }

    @Test
    @DisplayName("检查限售地区 - 非限售地区")
    void testIsRestrictedRegion_NonRestricted() {
        assertFalse(RegionUtils.isRestrictedRegion("北京市"));
        assertFalse(RegionUtils.isRestrictedRegion("上海市"));
        assertFalse(RegionUtils.isRestrictedRegion("广东省深圳市"));
    }

    @Test
    @DisplayName("检查限售地区 - 空值")
    void testIsRestrictedRegion_NullOrEmpty() {
        assertFalse(RegionUtils.isRestrictedRegion(null));
        assertFalse(RegionUtils.isRestrictedRegion(""));
        assertFalse(RegionUtils.isRestrictedRegion("   "));
    }

    @Test
    @DisplayName("检查寒冷地区 - 黑龙江省")
    void testIsColdRegion_Heilongjiang() {
        assertTrue(RegionUtils.isColdRegion("黑龙江省"));
        assertTrue(RegionUtils.isColdRegion("黑龙江哈尔滨市"));
    }

    @Test
    @DisplayName("检查寒冷地区 - 吉林省")
    void testIsColdRegion_Jilin() {
        assertTrue(RegionUtils.isColdRegion("吉林省"));
        assertTrue(RegionUtils.isColdRegion("吉林长春市"));
    }

    @Test
    @DisplayName("检查寒冷地区 - 辽宁省")
    void testIsColdRegion_Liaoning() {
        assertTrue(RegionUtils.isColdRegion("辽宁省"));
        assertTrue(RegionUtils.isColdRegion("辽宁沈阳市"));
    }

    @Test
    @DisplayName("检查寒冷地区 - 内蒙古自治区")
    void testIsColdRegion_InnerMongolia() {
        assertTrue(RegionUtils.isColdRegion("内蒙古自治区"));
        assertTrue(RegionUtils.isColdRegion("内蒙古呼和浩特市"));
    }

    @Test
    @DisplayName("检查寒冷地区 - 非寒冷地区")
    void testIsColdRegion_NonCold() {
        assertFalse(RegionUtils.isColdRegion("北京市"));
        assertFalse(RegionUtils.isColdRegion("上海市"));
        assertFalse(RegionUtils.isColdRegion("广东省广州市"));
    }

    @Test
    @DisplayName("检查炎热地区 - 海南省")
    void testIsHotRegion_Hainan() {
        assertTrue(RegionUtils.isHotRegion("海南省"));
        assertTrue(RegionUtils.isHotRegion("海南海口市"));
    }

    @Test
    @DisplayName("检查炎热地区 - 广东省")
    void testIsHotRegion_Guangdong() {
        assertTrue(RegionUtils.isHotRegion("广东省"));
        assertTrue(RegionUtils.isHotRegion("广东广州市"));
    }

    @Test
    @DisplayName("检查炎热地区 - 福建省")
    void testIsHotRegion_Fujian() {
        assertTrue(RegionUtils.isHotRegion("福建省"));
        assertTrue(RegionUtils.isHotRegion("福建福州市"));
    }

    @Test
    @DisplayName("检查炎热地区 - 非炎热地区")
    void testIsHotRegion_NonHot() {
        assertFalse(RegionUtils.isHotRegion("北京市"));
        assertFalse(RegionUtils.isHotRegion("上海市"));
        assertFalse(RegionUtils.isHotRegion("黑龙江省哈尔滨市"));
    }

    @Test
    @DisplayName("检查是否支持配送 - 无限购")
    void testCanShipToRegion_NoRestriction() {
        assertTrue(RegionUtils.canShipToRegion("北京市", null));
        assertTrue(RegionUtils.canShipToRegion("上海市", ""));
        assertTrue(RegionUtils.canShipToRegion("广州市", "   "));
    }

    @Test
    @DisplayName("检查是否支持配送 - 支持配送")
    void testCanShipToRegion_Shippable() {
        assertTrue(RegionUtils.canShipToRegion("北京市", "西藏自治区，新疆维吾尔自治区"));
        assertTrue(RegionUtils.canShipToRegion("上海市", "青海省，甘肃省"));
    }

    @Test
    @DisplayName("检查是否支持配送 - 不支持配送")
    void testCanShipToRegion_NotShippable() {
        assertFalse(RegionUtils.canShipToRegion("西藏自治区拉萨市", "西藏自治区，新疆维吾尔自治区"));
        assertFalse(RegionUtils.canShipToRegion("新疆乌鲁木齐市", "西藏自治区，新疆维吾尔自治区"));
    }

    @Test
    @DisplayName("检查是否支持配送 - 空地区")
    void testCanShipToRegion_NullRegion() {
        assertFalse(RegionUtils.canShipToRegion(null, "西藏自治区"));
        assertFalse(RegionUtils.canShipToRegion("", "西藏自治区"));
    }

    @Test
    @DisplayName("获取地区警告 - 寒冷地区")
    void testGetRegionWarning_Cold() {
        String warning = RegionUtils.getRegionWarning("黑龙江省哈尔滨市");
        assertNotNull(warning);
        assertTrue(warning.contains("寒冷"));
    }

    @Test
    @DisplayName("获取地区警告 - 炎热地区")
    void testGetRegionWarning_Hot() {
        String warning = RegionUtils.getRegionWarning("海南省海口市");
        assertNotNull(warning);
        assertTrue(warning.contains("炎热"));
    }

    @Test
    @DisplayName("获取地区警告 - 限售地区")
    void testGetRegionWarning_Restricted() {
        String warning = RegionUtils.getRegionWarning("西藏自治区拉萨市");
        assertNotNull(warning);
        assertTrue(warning.contains("限售"));
    }

    @Test
    @DisplayName("获取地区警告 - 无警告")
    void testGetRegionWarning_NoWarning() {
        String warning = RegionUtils.getRegionWarning("北京市");
        assertNull(warning);
    }

    @Test
    @DisplayName("获取地区警告 - 空值")
    void testGetRegionWarning_Null() {
        String warning = RegionUtils.getRegionWarning(null);
        assertNull(warning);
    }

    @Test
    @DisplayName("综合测试 - 多个地区关键词")
    void testMultipleRegionKeywords() {
        assertTrue(RegionUtils.isRestrictedRegion("西藏"));
        assertTrue(RegionUtils.isRestrictedRegion("新疆"));
        assertTrue(RegionUtils.isRestrictedRegion("青海"));
        assertTrue(RegionUtils.isRestrictedRegion("甘肃"));
        assertTrue(RegionUtils.isRestrictedRegion("宁夏"));
        assertTrue(RegionUtils.isRestrictedRegion("内蒙古"));
        assertTrue(RegionUtils.isRestrictedRegion("黑龙江"));
        assertTrue(RegionUtils.isRestrictedRegion("吉林"));
        assertTrue(RegionUtils.isRestrictedRegion("辽宁"));
    }

    @Test
    @DisplayName("综合测试 - 寒冷地区列表")
    void testColdRegionsList() {
        List<String> coldRegions = List.of(
            "黑龙江省", "吉林省", "辽宁省", "内蒙古自治区", 
            "新疆维吾尔自治区", "西藏自治区", "青海省", "甘肃省", "宁夏回族自治区"
        );

        for (String region : coldRegions) {
            assertTrue(RegionUtils.isColdRegion(region), 
                "地区 " + region + " 应该是寒冷地区");
        }
    }

    @Test
    @DisplayName("综合测试 - 炎热地区列表")
    void testHotRegionsList() {
        List<String> hotRegions = List.of(
            "海南省", "广东省", "广西壮族自治区", "福建省", 
            "江西省", "湖南省", "湖北省"
        );

        for (String region : hotRegions) {
            assertTrue(RegionUtils.isHotRegion(region), 
                "地区 " + region + " 应该是炎热地区");
        }
    }
}
