package com.petshop.util;

import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

public class RegionUtils {

    private static final List<String> RESTRICTED_REGIONS = Arrays.asList(
        "西藏自治区",
        "新疆维吾尔自治区", 
        "青海省",
        "甘肃省",
        "宁夏回族自治区",
        "内蒙古自治区",
        "黑龙江省",
        "吉林省",
        "辽宁省"
    );

    private static final List<String> COLD_REGIONS = Arrays.asList(
        "黑龙江省",
        "吉林省",
        "辽宁省",
        "内蒙古自治区",
        "新疆维吾尔自治区",
        "西藏自治区",
        "青海省",
        "甘肃省",
        "宁夏回族自治区"
    );

    private static final List<String> HOT_REGIONS = Arrays.asList(
        "海南省",
        "广东省",
        "广西壮族自治区",
        "福建省",
        "江西省",
        "湖南省",
        "湖北省"
    );

    public static boolean isRestrictedRegion(String region) {
        if (region == null || region.trim().isEmpty()) {
            return false;
        }
        return RESTRICTED_REGIONS.stream()
                .anyMatch(r -> region.contains(r));
    }

    public static boolean isColdRegion(String region) {
        if (region == null || region.trim().isEmpty()) {
            return false;
        }
        return COLD_REGIONS.stream()
                .anyMatch(r -> region.contains(r));
    }

    public static boolean isHotRegion(String region) {
        if (region == null || region.trim().isEmpty()) {
            return false;
        }
        return HOT_REGIONS.stream()
                .anyMatch(r -> region.contains(r));
    }

    public static boolean canShipToRegion(String region, String restrictedRegions) {
        if (region == null || region.trim().isEmpty()) {
            return false;
        }

        if (restrictedRegions == null || restrictedRegions.trim().isEmpty()) {
            return true;
        }

        List<String> restrictedList = Arrays.stream(restrictedRegions.split(","))
                .map(String::trim)
                .collect(Collectors.toList());

        return restrictedList.stream()
                .noneMatch(r -> region.contains(r));
    }

    public static String getRegionWarning(String region) {
        if (isColdRegion(region)) {
            return "该地区气候寒冷，部分活体宠物可能不适合运输，请谨慎购买";
        }
        if (isHotRegion(region)) {
            return "该地区气候炎热，部分活体宠物可能不适合运输，请谨慎购买";
        }
        if (isRestrictedRegion(region)) {
            return "该地区为限售区域，部分商品不支持配送";
        }
        return null;
    }
}
