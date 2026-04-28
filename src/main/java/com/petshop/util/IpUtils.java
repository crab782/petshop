package com.petshop.util;

import jakarta.servlet.http.HttpServletRequest;
import lombok.extern.slf4j.Slf4j;
import org.apache.commons.lang3.StringUtils;
// import org.lionsoul.ip2region.xdb.Searcher;
import org.springframework.core.io.ClassPathResource;
import org.springframework.util.FileCopyUtils;

import java.io.IOException;
import java.io.InputStream;
import java.net.InetAddress;
import java.net.UnknownHostException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.regex.Pattern;

/**
 * IP 工具类
 * 提供 IP 地址解析、地理位置查询、IP 验证等功能
 */
@Slf4j
public class IpUtils {

    private static final Pattern IPV4_PATTERN = Pattern.compile(
            "^((25[0-5]|2[0-4]\\d|1\\d{2}|[1-9]?\\d)\\.){3}(25[0-5]|2[0-4]\\d|1\\d{2}|[1-9]?\\d)$"
    );

    private static final Pattern IPV6_PATTERN = Pattern.compile(
            "^([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$|^::([0-9a-fA-F]{1,4}:){0,6}[0-9a-fA-F]{1,4}$|^([0-9a-fA-F]{1,4}:){1,7}:$|^([0-9a-fA-F]{1,4}:){0,6}::([0-9a-fA-F]{1,4}:){0,5}[0-9a-fA-F]{1,4}$"
    );

    // private static Searcher searcher;

    static {
        try {
            InputStream inputStream = new ClassPathResource("ip2region.xdb").getInputStream();
            byte[] bytes = FileCopyUtils.copyToByteArray(inputStream);
            searcher = Searcher.newWithBuffer(bytes);
            log.info("IP2Region 初始化成功");
        } catch (IOException e) {
            log.error("IP2Region 初始化失败：{}", e.getMessage());
        }
    }

    /**
     * 从 HttpServletRequest 中获取客户端真实 IP
     *
     * @param request HTTP 请求
     * @return 客户端 IP 地址
     */
    public static String getClientIp(HttpServletRequest request) {
        if (request == null) {
            return "unknown";
        }

        String ip = request.getHeader("X-Forwarded-For");
        if (StringUtils.isBlank(ip) || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("X-Real-IP");
        }
        if (StringUtils.isBlank(ip) || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("Proxy-Client-IP");
        }
        if (StringUtils.isBlank(ip) || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("WL-Proxy-Client-IP");
        }
        if (StringUtils.isBlank(ip) || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("HTTP_CLIENT_IP");
        }
        if (StringUtils.isBlank(ip) || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("HTTP_X_FORWARDED_FOR");
        }
        if (StringUtils.isBlank(ip) || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getRemoteAddr();
        }

        if ("127.0.0.1".equals(ip) || "0:0:0:0:0:0:0:1".equals(ip)) {
            try {
                InetAddress inet = InetAddress.getLocalHost();
                ip = inet.getHostAddress();
            } catch (UnknownHostException e) {
                log.error("获取本地 IP 失败：{}", e.getMessage());
            }
        }

        if (ip != null && ip.contains(",")) {
            ip = ip.split(",")[0].trim();
        }

        return ip;
    }

    /**
     * 获取 IP 地理位置信息
     *
     * @param ip IP 地址
     * @return 地理位置信息，格式：国家 | 区域 | 省份 | 城市 | ISP
     */
    public static String getIpLocation(String ip) {
        if (StringUtils.isBlank(ip) || "unknown".equalsIgnoreCase(ip)) {
            return "未知";
        }

        if ("127.0.0.1".equals(ip) || "0:0:0:0:0:0:0:1".equals(ip)) {
            return "内网 IP";
        }

        if (searcher == null) {
            log.warn("IP2Region 未初始化");
            return "未知";
        }

        try {
            String region = searcher.search(ip);
            if (StringUtils.isNotBlank(region)) {
                return region.replace("0|", "");
            }
        } catch (Exception e) {
            log.error("查询 IP 地理位置失败：{}", e.getMessage());
        }

        return "未知";
    }

    /**
     * 判断是否为 IPv4 地址
     *
     * @param ip IP 地址
     * @return true-是 IPv4 地址
     */
    public static boolean isIpv4(String ip) {
        return StringUtils.isNotBlank(ip) && IPV4_PATTERN.matcher(ip).matches();
    }

    /**
     * 判断是否为 IPv6 地址
     *
     * @param ip IP 地址
     * @return true-是 IPv6 地址
     */
    public static boolean isIpv6(String ip) {
        return StringUtils.isNotBlank(ip) && IPV6_PATTERN.matcher(ip).matches();
    }

    /**
     * 判断是否为内网 IP
     *
     * @param ip IP 地址
     * @return true-是内网 IP
     */
    public static boolean isInternalIp(String ip) {
        if (StringUtils.isBlank(ip)) {
            return false;
        }

        if ("127.0.0.1".equals(ip) || "0:0:0:0:0:0:0:1".equals(ip)) {
            return true;
        }

        if (!isIpv4(ip)) {
            return false;
        }

        String[] parts = ip.split("\\.");
        if (parts.length != 4) {
            return false;
        }

        try {
            int first = Integer.parseInt(parts[0]);
            int second = Integer.parseInt(parts[1]);

            if (first == 10) {
                return true;
            }

            if (first == 172 && second >= 16 && second <= 31) {
                return true;
            }

            if (first == 192 && second == 168) {
                return true;
            }

            return first == 169 && second == 254;
        } catch (NumberFormatException e) {
            log.error("解析 IP 地址失败：{}", e.getMessage());
            return false;
        }
    }

    /**
     * 将 IPv6 转换为 IPv4（如果是 IPv4 映射地址）
     *
     * @param ipv6 IPv6 地址
     * @return IPv4 地址或原地址
     */
    public static String ipv6ToIpv4(String ipv6) {
        if (StringUtils.isBlank(ipv6)) {
            return ipv6;
        }

        if (ipv6.startsWith("::ffff:")) {
            return ipv6.substring(7);
        }

        return ipv6;
    }

    /**
     * 获取 IP 的网段
     *
     * @param ip IP 地址
     * @param mask 子网掩码位数，如 24
     * @return 网段地址
     */
    public static String getNetworkSegment(String ip, int mask) {
        if (!isIpv4(ip)) {
            return ip;
        }

        try {
            String[] parts = ip.split("\\.");
            int[] ipParts = new int[4];
            for (int i = 0; i < 4; i++) {
                ipParts[i] = Integer.parseInt(parts[i]);
            }

            int networkMask = -1 << (32 - mask);
            int ipInt = ((ipParts[0] << 24) & 0xff000000) |
                    ((ipParts[1] << 16) & 0x00ff0000) |
                    ((ipParts[2] << 8) & 0x0000ff00) |
                    (ipParts[3] & 0x000000ff);

            int networkInt = ipInt & networkMask;

            return String.format("%d.%d.%d.%d",
                    (networkInt >> 24) & 0xff,
                    (networkInt >> 16) & 0xff,
                    (networkInt >> 8) & 0xff,
                    networkInt & 0xff);
        } catch (Exception e) {
            log.error("计算网段失败：{}", e.getMessage());
            return ip;
        }
    }

    /**
     * 比较两个 IP 是否在同一网段
     *
     * @param ip1 IP 地址 1
     * @param ip2 IP 地址 2
     * @param mask 子网掩码位数
     * @return true-在同一网段
     */
    public static boolean isInSameNetwork(String ip1, String ip2, int mask) {
        if (!isIpv4(ip1) || !isIpv4(ip2)) {
            return false;
        }

        String network1 = getNetworkSegment(ip1, mask);
        String network2 = getNetworkSegment(ip2, mask);

        return network1.equals(network2);
    }

    /**
     * 获取 IP 所属城市
     *
     * @param ip IP 地址
     * @return 城市名称
     */
    public static String getIpCity(String ip) {
        String location = getIpLocation(ip);
        if ("未知".equals(location) || "内网 IP".equals(location)) {
            return location;
        }

        String[] parts = location.split("\\|");
        if (parts.length >= 4) {
            String city = parts[3];
            if ("0".equals(city) || StringUtils.isBlank(city)) {
                city = parts[2];
            }
            return city;
        }

        return location;
    }

    /**
     * 获取 IP 所属省份
     *
     * @param ip IP 地址
     * @return 省份名称
     */
    public static String getIpProvince(String ip) {
        String location = getIpLocation(ip);
        if ("未知".equals(location) || "内网 IP".equals(location)) {
            return location;
        }

        String[] parts = location.split("\\|");
        if (parts.length >= 3) {
            String province = parts[2];
            if ("0".equals(province) || StringUtils.isBlank(province)) {
                province = parts[1];
            }
            return province;
        }

        return location;
    }

    /**
     * 获取 IP 所属运营商
     *
     * @param ip IP 地址
     * @return 运营商名称
     */
    public static String getIpIsp(String ip) {
        String location = getIpLocation(ip);
        if ("未知".equals(location) || "内网 IP".equals(location)) {
            return location;
        }

        String[] parts = location.split("\\|");
        if (parts.length >= 5) {
            String isp = parts[4];
            if ("0".equals(isp) || StringUtils.isBlank(isp)) {
                return "未知";
            }
            return isp;
        }

        return "未知";
    }
}
