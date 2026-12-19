# ASSETS.md — Hướng dẫn agent tải tài nguyên offline

> Dành cho agent. Mục tiêu: để `index.html` chạy **hoàn toàn offline**. Tải các file bên dưới **một lần**, đặt vào thư mục `assets/` cạnh `index.html`. Sau đó app không được gọi bất kỳ CDN nào (SPEC P2, P3, P4).

## 1. Quy tắc

1. **Không sửa `index.html`** để đổi đường dẫn; hãy đặt file đúng chỗ như cây thư mục ở mục 2.
2. Phiên bản được **pin cứng**; không tải bản khác (`@latest`, bản mới hơn...).
3. Mọi file tải về phải khớp **SHA-256** trong bảng mục 3 (tính trên file gốc, trước khi xóa dòng `sourceMappingURL`).
4. `assets/fonts/fonts.css` đã được viết sẵn (đi kèm bộ file này, có `unicode-range` đầy đủ). **Chép nguyên văn, không tự sinh lại.**

## 2. Cây thư mục đích

```text
index.html
assets/
  bootstrap/
    bootstrap.min.css
    bootstrap.bundle.min.js
  bootstrap-icons/
    bootstrap-icons.min.css
    fonts/
      bootstrap-icons.woff2
      bootstrap-icons.woff
  pdfjs/
    pdf.min.js
    pdf.worker.min.js
  fonts/
    fonts.css                         (có sẵn, chép vào)
    inter-{latin,latin-ext,vietnamese}-{400,500,600,700}-normal.woff2          (12 file)
    jetbrains-mono-{latin,latin-ext,vietnamese}-{400,500}-normal.woff2          (6 file)
```

`bootstrap-icons.min.css` tham chiếu `fonts/bootstrap-icons.woff2` và `.woff` theo đường dẫn tương đối, nên **bắt buộc giữ thư mục con `fonts/`**.

## 3. Danh sách file, nguồn tải, checksum

Nguồn: jsDelivr (mirror trực tiếp của gói npm gốc `bootstrap@5.3.3`, `bootstrap-icons@1.11.3`, `pdfjs-dist@3.11.174`, `@fontsource/inter@5.3.1`, `@fontsource/jetbrains-mono@5.3.1`). Cột SHA-256 chỉ in 16 ký tự đầu; bản đầy đủ nằm trong script mục 4.

| Lưu thành | Bytes | SHA-256 | URL |
|-----------|------:|---------|-----|
| `assets/bootstrap/bootstrap.min.css` | 232,803 | `3c8f27e6009ccfd7…` | https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css |
| `assets/bootstrap/bootstrap.bundle.min.js` | 80,721 | `0833b2e9c3a26c25…` | https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js |
| `assets/bootstrap-icons/bootstrap-icons.min.css` | 85,875 | `f643d6fe7e679f9d…` | https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css |
| `assets/bootstrap-icons/fonts/bootstrap-icons.woff2` | 130,396 | `476adf42b4032509…` | https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/fonts/bootstrap-icons.woff2 |
| `assets/bootstrap-icons/fonts/bootstrap-icons.woff` | 176,032 | `bb1de989b83970f6…` | https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/fonts/bootstrap-icons.woff |
| `assets/pdfjs/pdf.min.js` | 320,004 | `5b5799e6f8c68066…` | https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js |
| `assets/pdfjs/pdf.worker.min.js` | 1,087,212 | `feabdf309770ed24…` | https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js |
| `assets/fonts/inter-latin-400-normal.woff2` | 23,664 | `8909904ab6c872eb…` | https://cdn.jsdelivr.net/npm/@fontsource/inter@5.3.1/files/inter-latin-400-normal.woff2 |
| `assets/fonts/inter-latin-500-normal.woff2` | 24,272 | `f3779f1efccc4bdc…` | https://cdn.jsdelivr.net/npm/@fontsource/inter@5.3.1/files/inter-latin-500-normal.woff2 |
| `assets/fonts/inter-latin-600-normal.woff2` | 24,452 | `f9a06e79cd3a2a20…` | https://cdn.jsdelivr.net/npm/@fontsource/inter@5.3.1/files/inter-latin-600-normal.woff2 |
| `assets/fonts/inter-latin-700-normal.woff2` | 24,356 | `6f56409fd3d64bb8…` | https://cdn.jsdelivr.net/npm/@fontsource/inter@5.3.1/files/inter-latin-700-normal.woff2 |
| `assets/fonts/jetbrains-mono-latin-400-normal.woff2` | 21,168 | `14425ba9c695763c…` | https://cdn.jsdelivr.net/npm/@fontsource/jetbrains-mono@5.3.1/files/jetbrains-mono-latin-400-normal.woff2 |
| `assets/fonts/jetbrains-mono-latin-500-normal.woff2` | 21,832 | `cb182feeed4d798f…` | https://cdn.jsdelivr.net/npm/@fontsource/jetbrains-mono@5.3.1/files/jetbrains-mono-latin-500-normal.woff2 |
| `assets/fonts/inter-latin-ext-400-normal.woff2` | 35,000 | `6744a7f509ebc6ab…` | https://cdn.jsdelivr.net/npm/@fontsource/inter@5.3.1/files/inter-latin-ext-400-normal.woff2 |
| `assets/fonts/inter-latin-ext-500-normal.woff2` | 36,024 | `2c6fbc42d315528b…` | https://cdn.jsdelivr.net/npm/@fontsource/inter@5.3.1/files/inter-latin-ext-500-normal.woff2 |
| `assets/fonts/inter-latin-ext-600-normal.woff2` | 36,260 | `e4bdf67b0cd15ca9…` | https://cdn.jsdelivr.net/npm/@fontsource/inter@5.3.1/files/inter-latin-ext-600-normal.woff2 |
| `assets/fonts/inter-latin-ext-700-normal.woff2` | 36,244 | `143f9504f1377012…` | https://cdn.jsdelivr.net/npm/@fontsource/inter@5.3.1/files/inter-latin-ext-700-normal.woff2 |
| `assets/fonts/jetbrains-mono-latin-ext-400-normal.woff2` | 7,336 | `505dfba8ecbe77e8…` | https://cdn.jsdelivr.net/npm/@fontsource/jetbrains-mono@5.3.1/files/jetbrains-mono-latin-ext-400-normal.woff2 |
| `assets/fonts/jetbrains-mono-latin-ext-500-normal.woff2` | 7,528 | `879df9319f1cbf63…` | https://cdn.jsdelivr.net/npm/@fontsource/jetbrains-mono@5.3.1/files/jetbrains-mono-latin-ext-500-normal.woff2 |
| `assets/fonts/inter-vietnamese-400-normal.woff2` | 4,972 | `547ad9fdaeb0ae43…` | https://cdn.jsdelivr.net/npm/@fontsource/inter@5.3.1/files/inter-vietnamese-400-normal.woff2 |
| `assets/fonts/inter-vietnamese-500-normal.woff2` | 5,112 | `44e36aa5a8f12130…` | https://cdn.jsdelivr.net/npm/@fontsource/inter@5.3.1/files/inter-vietnamese-500-normal.woff2 |
| `assets/fonts/inter-vietnamese-600-normal.woff2` | 5,100 | `1aeb94ae9db052a4…` | https://cdn.jsdelivr.net/npm/@fontsource/inter@5.3.1/files/inter-vietnamese-600-normal.woff2 |
| `assets/fonts/inter-vietnamese-700-normal.woff2` | 5,104 | `5fafa3829a16d9ea…` | https://cdn.jsdelivr.net/npm/@fontsource/inter@5.3.1/files/inter-vietnamese-700-normal.woff2 |
| `assets/fonts/jetbrains-mono-vietnamese-400-normal.woff2` | 3,924 | `efc9e0df126ca6dd…` | https://cdn.jsdelivr.net/npm/@fontsource/jetbrains-mono@5.3.1/files/jetbrains-mono-vietnamese-400-normal.woff2 |
| `assets/fonts/jetbrains-mono-vietnamese-500-normal.woff2` | 4,040 | `bb7b98e92899b511…` | https://cdn.jsdelivr.net/npm/@fontsource/jetbrains-mono@5.3.1/files/jetbrains-mono-vietnamese-500-normal.woff2 |

## 4. Cách A (khuyến nghị): script PowerShell

Lưu thành `download-assets.ps1` **cùng thư mục với `index.html`**, rồi chạy `powershell -ExecutionPolicy Bypass -File .\download-assets.ps1`. Script tải, kiểm SHA-256 (sai thì dừng), rồi xóa dòng `sourceMappingURL` ở cuối các file css/js để trình duyệt không đi tìm file `.map`.

```powershell
$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$root = if ($PSScriptRoot) { $PSScriptRoot } else { (Get-Location).Path }

$manifest = @'
3c8f27e6009ccfd710a905e6dcf12d0ee3c6f2ac7da05b0572d3e0d12e736fc8|232803|assets/bootstrap/bootstrap.min.css|https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css
0833b2e9c3a26c258476c46266e6877fc75218625162e0460be9a3a098a61c6c|80721|assets/bootstrap/bootstrap.bundle.min.js|https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js
f643d6fe7e679f9de3e16311600c5ef5cd6b098f7a3a8828fcc29255d2b33e62|85875|assets/bootstrap-icons/bootstrap-icons.min.css|https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css
476adf42b40325098fcfa8b36ab3e769186bb4f6ce6a249753e2e1a9c22bf99e|130396|assets/bootstrap-icons/fonts/bootstrap-icons.woff2|https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/fonts/bootstrap-icons.woff2
bb1de989b83970f6f4e54de1cd974c5cba55b73582da5e1b225a6d0edf029483|176032|assets/bootstrap-icons/fonts/bootstrap-icons.woff|https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/fonts/bootstrap-icons.woff
5b5799e6f8c680663207ac5b42ee14eed2a406fa7af48f50c154f0c0b1566946|320004|assets/pdfjs/pdf.min.js|https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js
feabdf309770ed24bba31a5467836cdc8cf639c705af27d52b585b041bb8527b|1087212|assets/pdfjs/pdf.worker.min.js|https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js
8909904ab6c872eb994093482a88a28eca2cd95912d7b6fecd72103b0dc07edc|23664|assets/fonts/inter-latin-400-normal.woff2|https://cdn.jsdelivr.net/npm/@fontsource/inter@5.3.1/files/inter-latin-400-normal.woff2
f3779f1efccc4bdcdf9c0a02ab95bf6bd092ed09c48c08cedc725889edd1d19f|24272|assets/fonts/inter-latin-500-normal.woff2|https://cdn.jsdelivr.net/npm/@fontsource/inter@5.3.1/files/inter-latin-500-normal.woff2
f9a06e79cd3a2a20951c0f0e28f66dd0e6d3fda73911d640a2125c8fcb78f21a|24452|assets/fonts/inter-latin-600-normal.woff2|https://cdn.jsdelivr.net/npm/@fontsource/inter@5.3.1/files/inter-latin-600-normal.woff2
6f56409fd3d64bb85f7d070bce20749db2d66b6d63cec586cc22d1c761be2491|24356|assets/fonts/inter-latin-700-normal.woff2|https://cdn.jsdelivr.net/npm/@fontsource/inter@5.3.1/files/inter-latin-700-normal.woff2
14425ba9c695763c1547f48a206b7aa60350a33ae23de09f0407877f3fcd89eb|21168|assets/fonts/jetbrains-mono-latin-400-normal.woff2|https://cdn.jsdelivr.net/npm/@fontsource/jetbrains-mono@5.3.1/files/jetbrains-mono-latin-400-normal.woff2
cb182feeed4d798ff6961d3c79f7026279448fca0676438aaecb21f3fc39553a|21832|assets/fonts/jetbrains-mono-latin-500-normal.woff2|https://cdn.jsdelivr.net/npm/@fontsource/jetbrains-mono@5.3.1/files/jetbrains-mono-latin-500-normal.woff2
6744a7f509ebc6ab220a6cd4ea77e898adf014f03d88dcda5d45d8a9feefb4e9|35000|assets/fonts/inter-latin-ext-400-normal.woff2|https://cdn.jsdelivr.net/npm/@fontsource/inter@5.3.1/files/inter-latin-ext-400-normal.woff2
2c6fbc42d315528beb06c1096df45487bf4186c4b78b8111d12c9c951f8acca2|36024|assets/fonts/inter-latin-ext-500-normal.woff2|https://cdn.jsdelivr.net/npm/@fontsource/inter@5.3.1/files/inter-latin-ext-500-normal.woff2
e4bdf67b0cd15ca9e184509275be95db942195d3cc2b17f6a0452f2adf75d0bf|36260|assets/fonts/inter-latin-ext-600-normal.woff2|https://cdn.jsdelivr.net/npm/@fontsource/inter@5.3.1/files/inter-latin-ext-600-normal.woff2
143f9504f1377012aa3e39c90c4354ef429cb0494b9ac0e1437f1a81e5412236|36244|assets/fonts/inter-latin-ext-700-normal.woff2|https://cdn.jsdelivr.net/npm/@fontsource/inter@5.3.1/files/inter-latin-ext-700-normal.woff2
505dfba8ecbe77e82765f36d317ed7ef4ac42719dc5f4ae68d1c483fd22d0d14|7336|assets/fonts/jetbrains-mono-latin-ext-400-normal.woff2|https://cdn.jsdelivr.net/npm/@fontsource/jetbrains-mono@5.3.1/files/jetbrains-mono-latin-ext-400-normal.woff2
879df9319f1cbf633bee1dd489e376a9e1e8c458f4abddcfe381cb83b5e6b027|7528|assets/fonts/jetbrains-mono-latin-ext-500-normal.woff2|https://cdn.jsdelivr.net/npm/@fontsource/jetbrains-mono@5.3.1/files/jetbrains-mono-latin-ext-500-normal.woff2
547ad9fdaeb0ae43487f4b8a02e47c36553c0c0cb73c8aa98f93b7b615f6b55d|4972|assets/fonts/inter-vietnamese-400-normal.woff2|https://cdn.jsdelivr.net/npm/@fontsource/inter@5.3.1/files/inter-vietnamese-400-normal.woff2
44e36aa5a8f12130029a29bb0e6695d0262b67446ce321e878b1fb56162b5de6|5112|assets/fonts/inter-vietnamese-500-normal.woff2|https://cdn.jsdelivr.net/npm/@fontsource/inter@5.3.1/files/inter-vietnamese-500-normal.woff2
1aeb94ae9db052a4a2fe6f3046f928cff1fdbd7abdf870a9a01c13cae6faeba5|5100|assets/fonts/inter-vietnamese-600-normal.woff2|https://cdn.jsdelivr.net/npm/@fontsource/inter@5.3.1/files/inter-vietnamese-600-normal.woff2
5fafa3829a16d9ea5ac3a67c51e54186353122790b604a3e361f96cab188da8b|5104|assets/fonts/inter-vietnamese-700-normal.woff2|https://cdn.jsdelivr.net/npm/@fontsource/inter@5.3.1/files/inter-vietnamese-700-normal.woff2
efc9e0df126ca6dd1c37a022bfe1d664d23b3fcaa32979d2028ecb4c074306c8|3924|assets/fonts/jetbrains-mono-vietnamese-400-normal.woff2|https://cdn.jsdelivr.net/npm/@fontsource/jetbrains-mono@5.3.1/files/jetbrains-mono-vietnamese-400-normal.woff2
bb7b98e92899b511e8f3e99c924142f4421896b2cbc9406c3727c25427662cc9|4040|assets/fonts/jetbrains-mono-vietnamese-500-normal.woff2|https://cdn.jsdelivr.net/npm/@fontsource/jetbrains-mono@5.3.1/files/jetbrains-mono-vietnamese-500-normal.woff2
'@

foreach ($line in ($manifest -split "`r?`n")) {
  if (-not $line.Trim()) { continue }
  $sha, $size, $dest, $url = $line.Trim().Split('|')
  $path = Join-Path $root $dest
  New-Item -ItemType Directory -Force -Path (Split-Path $path) | Out-Null
  Write-Host "Tai $dest"
  Invoke-WebRequest -Uri $url -OutFile $path -UseBasicParsing
  $h = (Get-FileHash $path -Algorithm SHA256).Hash.ToLower()
  if ($h -ne $sha) { throw "SHA-256 khong khop: $dest (nhan $h, can $sha)" }
}

# Xoa dong sourceMappingURL (sau khi da kiem checksum)
$utf8 = New-Object System.Text.UTF8Encoding($false)
foreach ($f in 'assets\bootstrap\bootstrap.min.css','assets\bootstrap\bootstrap.bundle.min.js') {
  $p = Join-Path $root $f
  $t = [IO.File]::ReadAllText($p, $utf8)
  $t = $t -replace '\s*(/\*# sourceMappingURL=[^*]*\*/|//# sourceMappingURL=\S*)\s*$', ''
  [IO.File]::WriteAllText($p, $t, $utf8)
}
Write-Host 'Xong. Hay chep assets\fonts\fonts.css (co san) vao assets\fonts\ roi chay buoc xac minh.'
```

Nếu `Invoke-WebRequest` bị chặn, dùng `curl.exe -L -o "<Lưu thành>" "<URL>"` (có sẵn trên Windows 10+) cho từng dòng ở mục 3, rồi tự kiểm `Get-FileHash <file> -Algorithm SHA256`.

## 5. Cách B: qua npm (đã kiểm chứng đường dẫn trong tarball)

Dùng khi máy có Node/npm và truy cập được registry:

```bash
npm pack bootstrap@5.3.3 bootstrap-icons@1.11.3 pdfjs-dist@3.11.174 @fontsource/inter@5.3.1 @fontsource/jetbrains-mono@5.3.1
# giải nén từng .tgz, mỗi gói nằm trong thư mục package/ rồi chép:
#   bootstrap:            package/dist/css/bootstrap.min.css, package/dist/js/bootstrap.bundle.min.js
#   bootstrap-icons:      package/font/bootstrap-icons.min.css, package/font/fonts/bootstrap-icons.woff2 + .woff
#   pdfjs-dist:           package/build/pdf.min.js, package/build/pdf.worker.min.js
#   @fontsource/*:        package/files/<tên file woff2 ở mục 3>
```

Chép đúng vào cây thư mục mục 2, kiểm SHA-256 như mục 3, rồi xóa dòng `sourceMappingURL` như mục 4.

## 6. Xác minh (bắt buộc trước khi báo xong)

1. Đủ **25 file** theo mục 3 + `assets/fonts/fonts.css`; không file nào 0 byte.
2. SHA-256 khớp (script mục 4 đã tự kiểm).
3. `index.html` và các file `assets/**/*.css` **không còn tham chiếu URL `http(s)://`** (ngoại trừ `xmlns` và chú thích bản quyền): `Select-String -Path index.html,assets\**\*.css -Pattern 'https?://'`.
4. Mở `index.html` bằng Chrome, bật DevTools → Network → chọn **Offline**, tải lại trang (Ctrl+F5):
   - không có request nào lỗi (đỏ);
   - chữ tiếng Việt hiển thị đúng font Inter, khung lệnh dùng JetBrains Mono;
   - icon hiển thị (nút Cài đặt, Browse, toolbar PDF);
   - chọn một file PDF thì preview hiện được (pdf.js worker chạy).
5. Ghi lại phiên bản đã tải vào `SPEC.md` mục 1 (P4) nếu có thay đổi (cần CR).

## 7. Sự cố thường gặp

| Triệu chứng | Nguyên nhân thường gặp | Cách xử lý |
|-------------|------------------------|-----------|
| Icon thành ô vuông | Thiếu hoặc sai vị trí thư mục `assets/bootstrap-icons/fonts/` | Đặt đúng như mục 2 |
| Chữ tiếng Việt lệch font | Thiếu file `inter-vietnamese-*.woff2` hoặc chưa chép `fonts.css` | Tải đủ 18 file font, chép `fonts.css` |
| Preview PDF trắng, console báo worker | Sai đường dẫn `assets/pdfjs/pdf.worker.min.js` | Kiểm tra tên và vị trí file |
| Console báo tìm `.map` | Chưa xóa dòng `sourceMappingURL` | Chạy lại bước xóa ở mục 4 |

## 8. Giấy phép

Bootstrap và Bootstrap Icons: MIT. pdf.js: Apache-2.0. Inter và JetBrains Mono: SIL OFL 1.1. Giữ nguyên các chú thích bản quyền ở đầu file.

---

*Đã kiểm chứng trong môi trường thử: bộ file này chạy offline khi mở `index.html` bằng Chromium qua `file://` (không có request ra ngoài, font, icon và preview PDF hoạt động).*
