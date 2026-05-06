# 代码签名配置指南

本文档说明如何在 Windows、macOS 和 Linux 平台上配置代码签名。

## 目录

- [Windows 代码签名](#windows-代码签名)
- [macOS 代码签名](#macos-代码签名)
- [Linux 代码签名](#linux-代码签名)
- [CI/CD 集成](#cicd-集成)

---

## Windows 代码签名

### 1. 获取代码签名证书

#### 选项 A: 标准代码签名证书
- 从受信任的证书颁发机构（CA）购买
- 推荐 CA: DigiCert, Sectigo, GlobalSign
- 价格: 约 $100-300/年
- 验证时间: 1-3 天

#### 选项 B: EV 代码签名证书（推荐）
- 提供更高信任度
- SmartScreen 立即信任
- 价格: 约 $300-600/年
- 需要 USB 令牌或云签名服务

### 2. 安装证书

#### 使用证书文件（.pfx）
```powershell
# 导入证书到 Windows 证书存储
$certPath = "path\to\certificate.pfx"
$certPassword = ConvertTo-SecureString -String "your-password" -AsPlainText -Force
Import-PfxCertificate -FilePath $certPath -CertStoreLocation Cert:\CurrentUser\My -Password $certPassword
```

#### 使用云签名服务（推荐）
- Azure Key Vault
- SSL.com eSigner
- DigiCert ONE

### 3. 配置 electron-builder

更新 `electron-builder.yml`:

```yaml
win:
  certificateFile: path/to/certificate.pfx
  certificatePassword: ${env:WINDOWS_CERT_PASSWORD}
  signingHashAlgorithms:
    - sha256
  signDlls: true
  rfc3161TimeStampServer: http://timestamp.digicert.com
  timeStampServer: http://timestamp.digicert.com
```

### 4. 环境变量设置

在 GitHub Actions 中设置:

```yaml
env:
  WINDOWS_CERT_PASSWORD: ${{ secrets.WINDOWS_CERT_PASSWORD }}
```

### 5. 验证签名

```powershell
# 验证可执行文件签名
Get-AuthenticodeSignature "dist_electron\宠物服务平台-Setup-1.0.0-x64.exe"

# 验证 NSIS 安装程序
signtool verify /pa /all "dist_electron\宠物服务平台-Setup-1.0.0-x64.exe"
```

---

## macOS 代码签名

### 1. 获取开发者证书

1. 注册 Apple Developer Program ($99/年)
2. 在 Xcode 中登录 Apple ID
3. 下载以下证书:
   - `Developer ID Application`: 用于签名应用
   - `Developer ID Installer`: 用于签名安装包

### 2. 配置 electron-builder

更新 `electron-builder.yml`:

```yaml
mac:
  hardenedRuntime: true
  gatekeeperAssess: false
  entitlements: build/entitlements.mac.plist
  entitlementsInherit: build/entitlements.mac.plist
  provisioningProfile: build/embedded.provisionprofile
  type: distribution
  category: public.app-category.utilities
```

### 3. 创建 entitlements 文件

创建 `build/entitlements.mac.plist`:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
  <dict>
    <key>com.apple.security.cs.allow-jit</key>
    <true/>
    <key>com.apple.security.cs.allow-unsigned-executable-memory</key>
    <true/>
    <key>com.apple.security.cs.disable-library-validation</key>
    <true/>
    <key>com.apple.security.network.client</key>
    <true/>
    <key>com.apple.security.network.server</key>
    <true/>
    <key>com.apple.security.files.user-selected.read-write</key>
    <true/>
  </dict>
</plist>
```

### 4. 公证（Notarization）

#### 配置环境变量

```bash
export APPLE_ID="your-apple-id@email.com"
export APPLE_ID_PASSWORD="app-specific-password"
export APPLE_TEAM_ID="your-team-id"
```

#### 在 GitHub Actions 中配置

```yaml
env:
  APPLE_ID: ${{ secrets.APPLE_ID }}
  APPLE_ID_PASSWORD: ${{ secrets.APPLE_ID_PASSWORD }}
  APPLE_TEAM_ID: ${{ secrets.APPLE_TEAM_ID }}
```

#### 公证流程

electron-builder 会自动处理公证，但也可以手动公证:

```bash
# 提交公证
xcrun notarytool submit "dist_electron/宠物服务平台-1.0.0-x64.dmg" \
  --apple-id "$APPLE_ID" \
  --password "$APPLE_ID_PASSWORD" \
  --team-id "$APPLE_TEAM_ID" \
  --wait

# Staple 公证结果
xcrun stapler staple "dist_electron/宠物服务平台-1.0.0-x64.dmg"
```

### 5. 验证签名

```bash
# 验证代码签名
codesign --verify --deep --strict --verbose=2 "dist_electron/宠物服务平台-1.0.0-x64.dmg"

# 验证公证状态
spctl --assess --verbose --type execute "dist_electron/宠物服务平台-1.0.0-x64.dmg"

# 检查公证票据
stapler validate "dist_electron/宠物服务平台-1.0.0-x64.dmg"
```

---

## Linux 代码签名

Linux 平台通常不需要代码签名，但可以提供 GPG 签名以增加信任度。

### 1. 生成 GPG 密钥

```bash
# 生成新的 GPG 密钥
gpg --full-generate-key

# 列出密钥
gpg --list-secret-keys --keyid-format=long

# 导出公钥
gpg --armor --export your-email@example.com > public-key.asc

# 导出私钥（用于 CI/CD）
gpg --armor --export-secret-keys your-email@example.com > private-key.asc
```

### 2. 配置 electron-builder

更新 `electron-builder.yml`:

```yaml
linux:
  target:
    - target: AppImage
      arch:
        - x64
    - target: deb
      arch:
        - x64
  category: Utility
  maintainer: your-email@example.com
```

### 3. 签名 AppImage

```bash
# 下载 AppImage 工具
wget https://github.com/AppImage/AppImageKit/releases/download/continuous/appimagetool-x86_64.AppImage
chmod +x appimagetool-x86_64.AppImage

# 签名 AppImage
./appimagetool-x86_64.AppImage --sign --sign-key=your-key-id \
  "dist_electron/宠物服务平台-1.0.0-x64.AppImage" \
  "dist_electron/宠物服务平台-1.0.0-x64-signed.AppImage"
```

### 4. 验证签名

```bash
# 验证 GPG 签名
gpg --verify "dist_electron/宠物服务平台-1.0.0-x64.AppImage.sig"
```

---

## CI/CD 集成

### GitHub Actions 配置

#### 1. 设置 Secrets

在 GitHub 仓库设置中添加以下 Secrets:

- `WINDOWS_CERT_PASSWORD`: Windows 证书密码
- `APPLE_ID`: Apple ID
- `APPLE_ID_PASSWORD`: Apple App-Specific Password
- `APPLE_TEAM_ID`: Apple Team ID
- `GPG_PRIVATE_KEY`: GPG 私钥（可选）

#### 2. 更新工作流

更新 `.github/workflows/release.yml`:

```yaml
- name: Build Electron app (Windows)
  if: matrix.os == 'windows-latest'
  working-directory: petshop-vue
  run: npm run electron:build
  env:
    GH_TOKEN: ${{ secrets.GITHUB_TOKEN }}
    WINDOWS_CERT_PASSWORD: ${{ secrets.WINDOWS_CERT_PASSWORD }}

- name: Build Electron app (macOS)
  if: matrix.os == 'macos-latest'
  working-directory: petshop-vue
  run: npm run electron:build -- --mac
  env:
    GH_TOKEN: ${{ secrets.GITHUB_TOKEN }}
    APPLE_ID: ${{ secrets.APPLE_ID }}
    APPLE_ID_PASSWORD: ${{ secrets.APPLE_ID_PASSWORD }}
    APPLE_TEAM_ID: ${{ secrets.APPLE_TEAM_ID }}
```

### 使用云签名服务

#### Azure Key Vault 示例

```yaml
- name: Sign with Azure Key Vault
  uses: azure/aks-set-context@v3
  with:
    resource-group: ${{ secrets.RESOURCE_GROUP }}
    cluster-name: ${{ secrets.CLUSTER_NAME }}
```

---

## 常见问题

### Windows

**Q: SmartScreen 警告如何解决？**
A: 使用 EV 代码签名证书，或积累足够下载量后 SmartScreen 会自动信任。

**Q: 签名失败怎么办？**
A: 检查证书是否过期，密码是否正确，时间戳服务器是否可访问。

### macOS

**Q: 公证失败怎么办？**
A: 检查 entitlements 配置，确保所有依赖都正确签名。

**Q: Gatekeeper 阻止应用运行？**
A: 确保应用已正确公证和 stapled。

### Linux

**Q: 是否必须签名？**
A: Linux 不强制要求签名，但建议提供 GPG 签名以增加信任度。

---

## 安全建议

1. **不要提交证书文件到 Git**
   - 使用环境变量或密钥管理服务
   - 使用 `.gitignore` 排除证书文件

2. **定期更新证书**
   - 设置证书过期提醒
   - 提前续订证书

3. **使用强密码保护证书**
   - 使用密码管理器
   - 定期更换密码

4. **限制证书访问权限**
   - 仅授权必要人员
   - 使用 CI/CD 的 Secrets 管理

5. **监控证书使用**
   - 记录签名操作
   - 监控异常使用

---

## 参考资源

- [electron-builder Code Signing](https://www.electron.build/code-signing)
- [Apple Notarization Guide](https://developer.apple.com/documentation/security/notarizing_macos_app_before_distribution)
- [Windows Code Signing](https://docs.microsoft.com/en-us/windows/win32/seccrypto/cryptography-tools)
- [AppImage Signing](https://docs.appimage.org/packaging-guide/advanced-topics/signing.html)
