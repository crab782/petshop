# OWASP ZAP 快速使用指南

## 启动扫描

### 方法 1: 使用 Web 界面

1. 访问 http://localhost:8080
2. 点击 "Automated Scan"
3. 输入目标 URL，例如：
   - 用户端：http://localhost:5173
   - 商家端：http://localhost:5173/merchant
   - 平台端：http://localhost:5173/admin
4. 点击 "Attack" 开始扫描
5. 等待扫描完成，查看结果

### 方法 2: 使用 API

```powershell
# 启动针对用户端的扫描
$response = Invoke-RestMethod -Uri "http://localhost:8090/JSON/core/action/scan/?url=http://localhost:5173" -Method Post
Write-Host "扫描已启动，扫描 ID: $($response.scan)"

# 检查扫描进度
$status = Invoke-RestMethod -Uri "http://localhost:8090/JSON/core/view/status/"
Write-Host "扫描进度：$($status.status)%"

# 获取警报
$alerts = Invoke-RestMethod -Uri "http://localhost:8090/JSON/core/view/alerts/?baseurl=http://localhost:5173"
Write-Host "发现 $($alerts.alerts.Count) 个安全问题"
```

```bash
# 启动针对用户端的扫描
curl -X POST "http://localhost:8090/JSON/core/action/scan/?url=http://localhost:5173"

# 检查扫描进度
curl "http://localhost:8090/JSON/core/view/status/"

# 获取警报
curl "http://localhost:8090/JSON/core/view/alerts/?baseurl=http://localhost:5173"
```

### 方法 3: 使用命令行工具

```bash
# 基础扫描
docker run -t owasp/zap2docker-stable zap-baseline.py \
  -t http://localhost:5173

# 完整扫描
docker run -t owasp/zap2docker-stable zap-full-scan.py \
  -t http://localhost:5173 \
  -r report.html

# API 扫描
docker run -t owasp/zap2docker-stable zap-api-scan.py \
  -t http://localhost:8080/v3/api-docs \
  -f openapi
```

## 生成报告

```powershell
# HTML 报告
Invoke-RestMethod -Uri "http://localhost:8090/OTHER/core/other/htmlreport/" -OutFile "zap-report.html"

# Markdown 报告
Invoke-RestMethod -Uri "http://localhost:8090/OTHER/core/other/mdreport/" -OutFile "zap-report.md"

# JSON 报告
Invoke-RestMethod -Uri "http://localhost:8090/JSON/core/view/alerts/" | ConvertTo-Json | Out-File "zap-alerts.json"
```

```bash
# HTML 报告
curl "http://localhost:8090/OTHER/core/other/htmlreport/" -o zap-report.html

# Markdown 报告
curl "http://localhost:8090/OTHER/core/other/mdreport/" -o zap-report.md

# JSON 报告
curl "http://localhost:8090/JSON/core/view/alerts/" -o zap-alerts.json
```

## 常见扫描场景

### 扫描用户端应用

```bash
# 创建扫描脚本 scan-user-site.sh
cat > scan-user-site.sh << 'EOF'
#!/bin/bash

TARGET_URL="http://localhost:5173"
REPORT_FILE="zap-user-scan-report.html"

echo "开始扫描用户端应用：$TARGET_URL"

docker run -t --rm \
  -v $(pwd):/zap/wrk/:rw \
  owasp/zap2docker-stable zap-baseline.py \
  -t $TARGET_URL \
  -r $REPORT_FILE

echo "扫描完成，报告已保存到：$REPORT_FILE"
EOF

chmod +x scan-user-site.sh
./scan-user-site.sh
```

### 扫描商家端应用

```bash
# 创建扫描脚本 scan-merchant-site.sh
TARGET_URL="http://localhost:5173/merchant"
docker run -t --rm \
  -v $(pwd):/zap/wrk/:rw \
  owasp/zap2docker-stable zap-baseline.py \
  -t $TARGET_URL \
  -r merchant-scan-report.html
```

### 扫描平台端应用

```bash
# 创建扫描脚本 scan-admin-site.sh
TARGET_URL="http://localhost:5173/admin"
docker run -t --rm \
  -v $(pwd):/zap/wrk/:rw \
  owasp/zap2docker-stable zap-baseline.py \
  -t $TARGET_URL \
  -r admin-scan-report.html
```

### 扫描后端 API

```bash
# 创建扫描脚本 scan-api.sh
cat > scan-api.sh << 'EOF'
#!/bin/bash

API_URL="http://localhost:8080/v3/api-docs"
REPORT_FILE="api-scan-report.html"

echo "开始扫描后端 API"

docker run -t --rm \
  -v $(pwd):/zap/wrk/:rw \
  owasp/zap2docker-stable zap-api-scan.py \
  -t $API_URL \
  -f openapi \
  -r $REPORT_FILE

echo "API 扫描完成，报告已保存到：$REPORT_FILE"
EOF

chmod +x scan-api.sh
./scan-api.sh
```

## 主动扫描

```bash
# 主动扫描 (更彻底但更慢)
docker run -t --rm \
  -v $(pwd):/zap/wrk/:rw \
  owasp/zap2docker-stable zap-full-scan.py \
  -t http://localhost:5173 \
  -r full-scan-report.html \
  -a  # 使用 AJAX 蜘蛛
```

## 配置扫描规则

```bash
# 创建自定义规则文件
cat > rules.tsv << 'EOF'
# OWASP ZAP 扫描规则配置
# 格式：规则 ID\t启用/禁用\t风险等级\t置信度
10010	enabled	high	high
10011	enabled	medium	medium
10012	disabled	low	low
10015	enabled	high	high
10016	enabled	medium	medium
10017	enabled	high	high
10019	enabled	high	high
10020	enabled	medium	medium
10021	enabled	high	high
10023	enabled	medium	medium
10024	enabled	high	high
10025	enabled	high	high
10027	enabled	high	high
10028	enabled	high	high
10029	enabled	high	high
10030	enabled	high	high
10032	enabled	high	high
10035	enabled	medium	medium
10036	enabled	high	high
10037	enabled	high	high
10038	enabled	high	high
10039	enabled	high	high
10040	enabled	high	high
10042	enabled	medium	medium
10043	enabled	high	high
10044	enabled	high	high
10045	enabled	high	high
10048	enabled	high	high
10050	enabled	high	high
10052	enabled	high	high
10054	enabled	high	high
10055	enabled	high	high
10056	enabled	high	high
10057	enabled	high	high
10058	enabled	high	high
10061	enabled	high	high
10062	enabled	high	high
10095	enabled	high	high
10096	enabled	high	high
10097	enabled	high	high
10098	enabled	high	high
10099	enabled	high	high
10101	enabled	high	high
10103	enabled	high	high
10104	enabled	high	high
10105	enabled	high	high
10106	enabled	high	high
10107	enabled	high	high
10108	enabled	high	high
10109	enabled	high	high
10110	enabled	high	high
10111	enabled	high	high
10112	enabled	high	high
10113	enabled	high	high
10114	enabled	high	high
10115	enabled	high	high
10116	enabled	high	high
10117	enabled	high	high
10118	enabled	high	high
10119	enabled	high	high
10120	enabled	high	high
10121	enabled	high	high
10122	enabled	high	high
10123	enabled	high	high
10124	enabled	high	high
10125	enabled	high	high
10126	enabled	high	high
10127	enabled	high	high
10128	enabled	high	high
10129	enabled	high	high
10130	enabled	high	high
10131	enabled	high	high
10132	enabled	high	high
10133	enabled	high	high
10134	enabled	high	high
10135	enabled	high	high
10136	enabled	high	high
10137	enabled	high	high
10138	enabled	high	high
10139	enabled	high	high
10140	enabled	high	high
10141	enabled	high	high
10142	enabled	high	high
10143	enabled	high	high
10144	enabled	high	high
10145	enabled	high	high
10146	enabled	high	high
10147	enabled	high	high
10148	enabled	high	high
10149	enabled	high	high
10150	enabled	high	high
10151	enabled	high	high
10152	enabled	high	high
10153	enabled	high	high
10154	enabled	high	high
10155	enabled	high	high
10156	enabled	high	high
10157	enabled	high	high
10158	enabled	high	high
10159	enabled	high	high
10160	enabled	high	high
10161	enabled	high	high
10162	enabled	high	high
10163	enabled	high	high
10164	enabled	high	high
10165	enabled	high	high
10166	enabled	high	high
10167	enabled	high	high
10168	enabled	high	high
10169	enabled	high	high
10170	enabled	high	high
10171	enabled	high	high
10172	enabled	high	high
10173	enabled	high	high
10174	enabled	high	high
10175	enabled	high	high
10176	enabled	high	high
10177	enabled	high	high
10178	enabled	high	high
10179	enabled	high	high
10180	enabled	high	high
10181	enabled	high	high
10182	enabled	high	high
10183	enabled	high	high
10184	enabled	high	high
10185	enabled	high	high
10186	enabled	high	high
10187	enabled	high	high
10188	enabled	high	high
10189	enabled	high	high
10190	enabled	high	high
10191	enabled	high	high
10192	enabled	high	high
10193	enabled	high	high
10194	enabled	high	high
10195	enabled	high	high
10196	enabled	high	high
10197	enabled	high	high
10198	enabled	high	high
10199	enabled	high	high
10200	enabled	high	high
10201	enabled	high	high
10202	enabled	high	high
10203	enabled	high	high
10204	enabled	high	high
10205	enabled	high	high
10206	enabled	high	high
10207	enabled	high	high
10208	enabled	high	high
10209	enabled	high	high
10210	enabled	high	high
10211	enabled	high	high
10212	enabled	high	high
10213	enabled	high	high
10214	enabled	high	high
10215	enabled	high	high
10216	enabled	high	high
10217	enabled	high	high
10218	enabled	high	high
10219	enabled	high	high
10220	enabled	high	high
10221	enabled	high	high
10222	enabled	high	high
10223	enabled	high	high
10224	enabled	high	high
10225	enabled	high	high
10226	enabled	high	high
10227	enabled	high	high
10228	enabled	high	high
10229	enabled	high	high
10230	enabled	high	high
10231	enabled	high	high
10232	enabled	high	high
10233	enabled	high	high
10234	enabled	high	high
10235	enabled	high	high
10236	enabled	high	high
10237	enabled	high	high
10238	enabled	high	high
10239	enabled	high	high
10240	enabled	high	high
EOF
```

## 定时扫描

```bash
# 创建定时任务 (每天凌晨 2 点执行)
cat > /etc/cron.d/zap-scan << 'EOF'
0 2 * * * root /path/to/security-tools/scan-all-sites.sh >> /var/log/zap-scan.log 2>&1
EOF

# 或使用 Windows 任务计划程序
$action = New-ScheduledTaskAction -Execute "docker" -Argument "run -t --rm -v C:\g\petshop\security-tools:/zap/wrk/:rw owasp/zap2docker-stable zap-baseline.py -t http://localhost:5173"
$trigger = New-ScheduledTaskTrigger -Daily -At 2am
Register-ScheduledTask -TaskName "OWASP ZAP Daily扫描" -Action $action -Trigger $trigger -RunLevel Highest
```

## 集成到 CI/CD

### Maven 集成

```xml
<!-- pom.xml -->
<plugin>
    <groupId>org.zaproxy</groupId>
    <artifactId>zap-maven-plugin</artifactId>
    <version>2.1.0</version>
    <executions>
        <execution>
            <goals>
                <goal>zap</goal>
            </goals>
        </execution>
    </executions>
    <configuration>
        <zapUrl>http://localhost:8090</zapUrl>
        <targetUrl>http://localhost:5173</targetUrl>
        <failOnHigh>true</failOnHigh>
        <failOnMedium>true</failOnMedium>
    </configuration>
</plugin>
```

### Gradle 集成

```groovy
// build.gradle
plugins {
    id 'org.zaproxy' version '1.3.0'
}

zapScan {
    zapUrl = 'http://localhost:8090'
    targetUrl = 'http://localhost:5173'
    failOnHigh = true
    failOnMedium = true
}
```
