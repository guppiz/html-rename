# SPEC.md — PDF Rename & Move CMD Generator

> **Spec version:** 1.2.3 (CR-40) · **File nguồn:** `index.html` + `assets/` · **Sản phẩm stand-alone:** `dist/index.html` (build bằng `npm run build`).
> **Mục tiêu:** Ứng dụng HTML 100% offline, mở trực tiếp bằng `file://` (không build, không server) giúp preview PDF nhanh, đổi tên, di chuyển theo gợi ý fuzzy tiếng Việt và xóa vào thùng rác hàng loạt bằng cách sinh lệnh Windows CMD (tự kèm `cd /d`), hỗ trợ launcher CMD tùy chọn.
> **Trạng thái FR:** `PLANNED` (chưa làm) · `OK` (đạt spec) · `BUG` (lệch spec) · `REMOVED` (đã bỏ, giữ lại dòng + lý do).

---

## 0. Quy tắc cho Agent (ĐỌC TRƯỚC KHI CODE)

1. Đọc file này trước mọi thay đổi. Bảng FR ở **mục 2** và hợp đồng lệnh ở **mục 3** là nguồn sự thật.
2. **Cấm** xóa hoặc đổi hành vi bất kỳ `FR-xxx` nào nếu chưa có CR được user duyệt.
3. Đi đúng quy trình **mục 4**: cập nhật Spec → sửa code đúng phạm vi CR → verify offline & smoke test → rà soát toàn bộ bảng FR → ghi Changelog.
4. Gặp điểm mơ hồ: hỏi user trước, không tự đoán.

---

## 1. Nguyên tắc bất biến (Constitution)

| ID | Nguyên tắc |
|----|-----------|
| P1 | **Chỉ sinh lệnh, chỉ đọc.** Trang HTML không tự ghi/xóa/đổi tên/di chuyển file; File System Access API chỉ xin quyền `mode: 'read'`. Thực thi lệnh (nếu dùng) do launcher ngoài (`launcher/`) thực hiện kèm xác nhận Y/N và whitelist theo mục 3. |
| P2 | **100% offline, hỗ trợ single-file stand-alone.** Mở trực tiếp qua `file://` bằng `index.html` + `assets/` hoặc đóng gói thành **1 file duy nhất `dist/index.html`** qua `npm run build` (`scripts/build.mjs`, Node thuần); 0 request mạng (trừ `xmlns`), không gửi dữ liệu ra ngoài. |
| P3 | **Worker thật qua Blob URL.** `pdf.js` tạo `Worker` từ `window.PDF_WORKER_SRC` (`assets/pdfjs/pdf.worker.inline.js`) gán `workerPort` để chạy worker thật trên `file://` không đơ UI; thiếu file thì fallback `workerSrc` và ghi cảnh báo vào Logs. |
| P4 | **Ngôn ngữ & theme đồng bộ `html-ocr`.** Giao diện tiếng Việt (`lang="vi"`), tên biến/hàm/ID tiếng Anh. Bảng màu Google/Material light (`#1a73e8` primary, `#f4f6f9` nền, `#ffffff` card, `#dadce0` viền, `#202124` chữ, `#188038` success, `#b06000` warning, `#d93025` error chỉ dùng cho hành động phá hủy); **1 màu highlight duy nhất** (`#e8f0fe`, viền `#1a73e8`) cho list và popup fuzzy; nền popup/input luôn trắng. |
| P5 | **Không hộp thoại hệ thống.** Cấm `alert()`, `confirm()`, `prompt()`. Phản hồi dùng Toast (`#toastHost`), lịch sử dùng Logs (`#logBody`), xác nhận xóa dùng Modal trong trang (`#confirmDelModal`). |
| P6 | **Lưu trữ cục bộ chuẩn hóa.** `localStorage`: `pdf_rename_fav_paths`, `pdf_rename_move_roots`, `pdf_rename_layout` (chỉ đọc `pdf_rename_recommend_paths` để migrate); `IndexedDB`: `pdf_rename_handles` (lưu `FileSystemDirectoryHandle`). |
| P7 | **Thao tác bàn phím trọn luồng & chống mất tính năng.** Toàn bộ quy trình chính làm được bằng bàn phím (`FR-025`); không thêm/bớt/đổi hành vi âm thầm khi chưa có CR và Changelog. |

---

## 2. Bảng chức năng (Functional Requirements — 1 dòng / chức năng)

| ID | Chức năng | Hành vi bắt buộc | Code anchor | TT |
|----|-----------|------------------|-------------|----|
| FR-001 | Bố cục 2 panel & Splitter | Hai panel ngang `100dvh` không navbar (`#leftPanel` mặc định `440px`, giới hạn `320px`–`60%`; `#rightPanel` preview). Kéo `#splitter` (hoặc `← →` ±16px, double-click về `440px`) lưu `pdf_rename_layout.leftW`. Dưới `992px` xếp dọc, ẩn splitter. `<title>`: *"PDF Rename & Move Tool - CMD Generator"*. | `#leftPanel`, `#rightPanel`, `#splitter`, `setLeft()` | OK |
| FR-002 | Theme `html-ocr`, Màu nút & Toast | Favicon SVG inline `#1a73e8`, badge phiên bản gọn (`v1.2`) ở đầu panel trái, các khối chức năng dạng card trắng viền `#dadce0`. Primary (`#1a73e8`): Sinh Rename/Move, Move nhanh; Success (`#188038`): Copy CMD; Danger outline (`#d93025`): Xóa file, Xóa lệnh, Xóa log, xóa dòng cài đặt; Secondary outline/active (`#e8f0fe`): nút phụ & toggle. Toast góc trên phải (`#toastHost`) dạng card trắng viền trái 4px theo 4 loại (`success`/`info`/`warning`/`error`), tự ẩn `3s` (`error` `5s`), tối đa 4, nút đóng, không cướp focus. | `#toastHost`, `toast()`, `.badge-version` | OK |
| FR-003 | Source Path | Input `#txtSourcePath` mặc định `C:\users\Gz\projects`; tự bỏ `\`/`/` cuối khi sinh lệnh; đổi nội dung sẽ cập nhật lại nhãn trong danh sách; thiếu khi sinh lệnh thì toast warning. | `#txtSourcePath`, `cleanSrc()` | OK |
| FR-004 | Thư mục Yêu thích & Cấp quyền | Dropdown `#selFavPaths` từ Settings: chọn mục sẽ điền Source Path, gọi `requestPermission({ mode: 'read' })` ngay và tự nạp file; chưa liên kết thì mở `showDirectoryPicker` để gắn; bị từ chối hiện thanh cảnh báo `#grantBar`. Nút `#btnGrant` / `#btnGrantBar` xin lại quyền và nạp lại file. | `#selFavPaths`, `#btnGrant`, `#grantBar`, `openFav()` | OK |
| FR-005 | Chọn thư mục (Browse + Shift fallback) | Nút `#btnBrowse` dùng `showDirectoryPicker({ id: 'pdfrename', mode: 'read' })`; giữ **Shift** (hoặc trình duyệt không hỗ trợ) mở `#fallbackDirInput` (`webkitdirectory`) để mở được Desktop/Documents bị Chrome chặn (không lưu quyền). Luôn chỉ lấy file **cấp 1**, cảnh báo nếu Source Path lệch tên thư mục. | `#btnBrowse`, `#fallbackDirInput`, `onBrowse()`, `onFallbackDir()` | OK |
| FR-006 | Danh sách file & tự chọn file đầu | Sắp xếp `localeCompare`, badge `#fileCount`; chọn file chỉ đổi `.active` và `scrollIntoView` (giữ vị trí cuộn). Sau khi nạp thư mục: tự chọn & preview **file PDF đầu tiên** (không có PDF thì file đầu) và focus `#lstFileList`. | `#lstFileList`, `setFiles()`, `selectFile()` | OK |
| FR-007 | Lọc PDF Only | Nút `#btnFilterPdf` toggle hiện tất cả ↔ chỉ `.pdf` (`btn-secondary`, `aria-pressed`); khi toggle sẽ bỏ chọn file và xóa preview; nạp thư mục mới tự tắt lọc. | `#btnFilterPdf`, `S.onlyPdf` | OK |
| FR-008 | Nhãn trạng thái trong danh sách | Đã Rename hiện `→ tên mới` (`.fnew` xám nghiêng); đã Move hiện thẻ `.fchip` ghi tên thư mục đích (tooltip = đường dẫn đầy đủ); đánh dấu Xóa gạch ngang tên gốc + thẻ đỏ `.fdel` (*Xóa*). | `fillItem()`, `.fchip`, `.fdel` | OK |
| FR-009 | Render PDF trang 1 & chống nháy | Debounce `30ms`, mở PDF bằng `pdf.js` (worker thật qua Blob), chỉ render trang 1 trước ở chế độ `fit` height với `dpr <= 2`; vẽ ra canvas ẩn rồi copy lên `#pdfCanvas` để không nháy trắng; tự hủy render cũ khi đổi file/trang/zoom. | `openPreview()`, `renderPage()`, `#pdfCanvas` | OK |
| FR-010 | Cache LRU & Preload ngầm | Cache LRU tối đa 4 tài liệu PDF và 16 trang đã render (theo `docUid:page:scale:dpr`). Sau khi trang 1 hiện, lúc rảnh (`requestIdleCallback`) preload tối đa 9 trang còn lại rồi prefetch trang 1 của file PDF kế sau và kế trước; thao tác user hủy ngay preload; nạp thư mục mới xóa cache. | `PV`, `getDocFor()`, `preloadPages()`, `prefetchNeighbors()` | OK |
| FR-011 | Chip preview & Trạng thái trống | Chip góc trên trái `#previewFileName` hiện tên gốc kèm `→ tên mới`, `· Move → <thư mục đích>` hoặc `· sẽ xóa` (cắt `...` nếu dài). Chưa chọn, không phải PDF hoặc lỗi mở: hiện `#pvEmpty`, vô hiệu `#pvTools`, ghi log lỗi. | `#previewFileName`, `#pvEmpty`, `clearPdf()` | OK |
| FR-012 | Toolbar dọc, Zoom & Auto-fit | Thanh dọc sát mép phải `#pvTools`: Trang trước, `n/N`, Trang sau, Zoom in/out (`±0.2`, `0.4–3.0`, sang chế độ `manual`), `%`, Fit height (`fit`). `ResizeObserver` trên `#pvViewport` tự fit lại khi kéo splitter/đổi cỡ cửa sổ ở chế độ `fit`. | `#pvTools`, `zoomBy()`, `updatePvTools()` | OK |
| FR-013 | Thanh Move/Xóa nhanh trong preview | Overlay đáy preview `#pvQuick`: ô `#pvMovePath` đồng bộ hai chiều với `#txtMovePath` (cùng fuzzy, popup `.move-pop.up` mở lên trên), nút Move `#pvBtnMove`, nút Xóa `#pvBtnDelete`; vô hiệu khi chưa chọn file. | `#pvQuick`, `#pvMovePath`, `syncMoveInputs()` | OK |
| FR-014 | Đổi tên (Rename) | Chọn file tự điền tên hiện tại bỏ đuôi vào `#txtRename`. Sinh lệnh giữ đuôi gốc (không nối trùng); chặn `\ / : * ? " < > \|` hoặc kết thúc bằng `.`/khoảng trắng; tên không đổi toast info; Rename lại ghi đè dòng cũ; từ chối nếu đang đánh dấu xóa. Thành công tự focus `#txtMovePath`. | `#txtRename`, `#btnGenRename`, `genRename()` | OK |
| FR-015 | Di chuyển (Move) | Đổi file tự xóa trắng ô Move (chính & nhanh). Sinh Move bỏ `\`/`/` cuối đích; nếu `#txtRename` khác tên hiện tại thì tự sinh luôn lệnh `ren`; nguồn của `move` là tên hiện tại (tên mới nếu đã đổi); Move lại ghi đè dòng cũ; từ chối nếu đang đánh dấu xóa; xong tự focus về `#lstFileList`. | `#txtMovePath`, `#btnGenMove`, `genMove()` | OK |
| FR-016 | Thư mục gốc gợi ý | Khu vực `#lstRoots` hiện nút từng thư mục gốc từ Settings; bấm toggle chọn/bỏ, xin quyền đọc (hoặc mở chọn thư mục nếu chưa liên kết) và nạp **thư mục con cấp 1** (`#rootStatus` hiện trạng thái & số lượng). | `#lstRoots`, `toggleRoot()`, `resolveHandle()` | OK |
| FR-017 | Combobox Fuzzy tiếng Việt | Khi ô Move focus, có thư mục gốc active và không chứa `\`/`/`: hiện popup tối đa 8 mục (nền trắng, 1 màu highlight, chọn sẵn mục đầu, kèm tên gốc). Chuỗi tìm: text đang gõ (*typing*) hoặc ô Rename / tên file bỏ đuôi (*file*). Thuật toán: xóa ký tự ẩn (ZWSP/BOM/SHY), bỏ dấu NFKD + `đ→d`, bỏ từ loại hình DN (`cty`, `tnhh`, `cp`, `jsc`, `tm`, `dv`, `sx`…), 2 góc nhìn (đoạn đầu w=1.0, toàn tên w=0.9), chấm điểm R1 trùng (1.0), R2 tiền tố (0.8), R3 viết tắt tuần tự 2–8 chữ (0.6), R4 ghép liền không khoảng trắng (`cty lavifood` ↔ `LA VI FOOD`, `LAVIFOOD JSC`, không khớp nhầm `CÔNG TY ABC`). | `makeCombo()`, `rankSubs()`, `scoreFolder()` | OK |
| FR-018 | Xóa vào thùng rác (Modal xác nhận) | Nút `#btnDelete`, `#pvBtnDelete` hoặc phím `Delete` trong list: mở modal `#confirmDelModal` (focus sẵn `#btnConfirmDel`, cảnh báo nếu Rename/Move sẽ bị hủy); xác nhận mới đánh dấu xóa (hủy Rename/Move file đó, sinh lệnh PowerShell Recycle Bin); `Esc`/Hủy không đổi gì; đóng modal trả focus về list. Bấm Xóa lần nữa để **bỏ** đánh dấu (không hỏi). | `#btnDelete`, `#confirmDelModal`, `genDelete()`, `applyDelete()` | OK |
| FR-019 | Khối CMD & thứ tự lệnh | Khối đen chữ xanh JetBrains Mono (`#cmdOutput`, căn trên-trái, 96–128px, tự cuộn cuối) ghim cố định ở `.left-foot`. Thứ tự: mọi `ren` → mọi `move` → mọi lệnh xóa (giữ thứ tự sinh trong từng nhóm); tự chèn `cd /d "<source>"` ở đầu và khi đổi nguồn (ổ gốc viết `D:\`). `#cmdCount` chỉ đếm lệnh thao tác (không tính `cd`). Lệnh giữ nguyên khi nạp thư mục khác; cảnh báo toast nếu tên chứa `%`. | `buildCommands()`, `renderCmd()`, `#cmdOutput` | OK |
| FR-020 | Copy & Xóa lệnh | `#btnCopyCmd` chép toàn bộ dòng CMD (gồm `cd /d`, có fallback `execCommand` cho `file://`) + toast/log; `#btnClearCmd` xóa sạch `S.ops` và cập nhật lại nhãn danh sách. | `#btnCopyCmd`, `#btnClearCmd`, `copyText()` | OK |
| FR-021 | Launcher CMD (tùy chọn) | `#btnLaunchCmd` (Mở CMD) và `#btnRunCmd` (Chạy): copy lệnh vào clipboard rồi gọi `pdfrename-cmd://open\|run/?dir=<Source Path>` (`launcher/` đăng ký trên Windows; `run` kiểm whitelist & hỏi Y/N). Sau `2.2s` không mất focus thì toast gợi ý xem `launcher/README.md`. | `#btnLaunchCmd`, `#btnRunCmd`, `launchCmd()` | OK |
| FR-022 | Panel Logs | Nằm dưới khối CMD ở `.left-foot`: `[HH:MM:SS] msg` (cảnh báo nâu, lỗi đỏ), tối đa 500 dòng, tự cuộn cuối, badge `#logCount`. Nút bật/tắt (lưu `pdf_rename_layout.logsOpen`), Copy logs, Xóa log. Ghi log mọi thao tác chính và lỗi. | `#logBody`, `#btnToggleLogs`, `#btnCopyLogs`, `#btnClearLogs`, `log()` | OK |
| FR-023 | Modal Cài đặt (2 tab) | `#settingsModal` gồm *Thư mục yêu thích* và *Thư mục gốc để Move*: bảng key/value (Tên, Đường dẫn CMD, liên kết thư mục chỉ đọc + badge trạng thái quyền, xóa dòng, thêm dòng), Khôi phục mặc định theo tab, Hủy, Lưu. Mặc định Yêu thích có `Temp` → `C:\Temps`; tự migrate `pdf_rename_recommend_paths`. | `#settingsModal`, `openSettings()`, `renderKV()`, `loadSettings()` | OK |
| FR-024 | Validate & Lưu Cài đặt | Tên không rỗng, không trùng (không phân biệt hoa thường) trong cùng tab; đường dẫn dạng `X:\…` hoặc UNC `\\server\share\…`. Dòng sai viền đỏ, chuyển sang tab lỗi, chặn Lưu + toast error. Hợp lệ thì lưu `localStorage`, cập nhật/xóa handle IndexedDB, vẽ lại dropdown & nút gốc (bỏ chọn gốc nếu đã đổi/xóa). | `validateKV()`, `saveSettings()` | OK |
| FR-025 | Luồng bàn phím đầy đủ | **List:** `↑↓ Home End` chọn file, `Enter`/`Tab` sang Rename (bôi đen), `Delete` xóa/bỏ xóa, `Esc` về Browse. **Rename:** `Enter` sinh Rename → sang Move, `Esc` về list. **Move** (chính/nhanh): `↑↓` đổi mục popup, `Enter` điền mục đang chọn hoặc sinh Move → về list, `Esc` đóng popup rồi về Rename (Move nhanh về list). **Splitter:** `← →` ±16px. | `keydown` listeners (`#lstFileList`, `#txtRename`, `makeCombo()`, `#splitter`) | OK |
| FR-026 | Build single-file stand-alone | `npm run build` (`scripts/build.mjs`) gom `index.html` + toàn bộ `assets/` (CSS, 20 font `.woff2`/`.woff` dạng `data:` base64, Bootstrap JS, `pdf.min.js`, `pdf.worker.min.js` nhúng vào `window.PDF_WORKER_SRC`) ra đúng 1 file `dist/index.html`, xóa `sourceMappingURL`, kiểm tra 0 tham chiếu `assets/` và 0 URL ngoài. | `scripts/build.mjs`, `package.json`, `dist/index.html` | OK |

**Thư viện & tài nguyên offline (`assets/`, xem `ASSETS.md`):**
Bootstrap `5.3.3`, Bootstrap Icons `1.11.3`, pdf.js `3.11.174` (`pdf.min.js`, `pdf.worker.min.js`, và `pdf.worker.inline.js` tạo từ `pdf.worker.min.js`), Inter `5.3.1` & JetBrains Mono `5.3.1` (`@fontsource`, subset `latin`, `latin-ext`, `vietnamese`). Đổi phiên bản phải qua CR.

---

## 3. Hợp đồng định dạng lệnh (CMD Contract & Launcher Whitelist)

```text
cd /d "<source>"
ren "<source>\<tên_gốc.ext>" "<tên_mới.ext>"
move "<source>\<tên_hiện_tại.ext>" "<đích>\<tên_hiện_tại.ext>"
powershell -NoProfile -Command "Add-Type -AssemblyName Microsoft.VisualBasic; [Microsoft.VisualBasic.FileIO.FileSystem]::DeleteFile('<source>\<tên_gốc.ext>','OnlyErrorDialogs','SendToRecycleBin')"
```

- `<source>` và `<đích>` đã bỏ `\`/`/` cuối; nguồn là ổ gốc viết `cd /d "D:\"`. `ren` chỉ nhận **tên file** ở đối số 2; `move` lấy tên mới nếu file đã Rename; lệnh xóa nhân đôi dấu `'` thành `''`.
- **Thứ tự xuất:** `cd /d` đầu khối (và chèn lại mỗi khi đổi `<source>`) → mọi `ren` → mọi `move` → mọi lệnh xóa.
- **Bắt buộc đồng bộ:** Đổi định dạng ở mục này phải cập nhật whitelist trong `launcher/pdfrename-launcher.ps1` cùng lúc.

---

## 4. Quy trình làm việc (CR & Converge Checklist)

Mỗi khi thêm/sửa chức năng (CR mới), thực hiện đúng 5 bước:
1. **Spec:** Thêm/sửa dòng ở mục 2 (`PLANNED`) + ghi CR ở mục 5 → chờ user duyệt.
2. **Code:** Cài đặt đúng phạm vi CR, tuân thủ P1–P7, không "tiện tay" đổi hành vi ngoài CR.
3. **Verify offline:** Mở file HTML trực tiếp bằng `file://` (DevTools → Offline): 0 network request, 0 `alert/confirm/prompt`, kiểm tra `!!window.PDF_WORKER_SRC` và mọi ID trong cột *Code anchor* còn tồn tại.
4. **Smoke test:** Chọn thư mục/Yêu thích (và `Shift`+Browse) → tự load PDF đầu → zoom/chuyển trang/preload → luồng phím `Enter` Rename → fuzzy Move (`cty lavifood`, `LTN`) → về list → `Delete` modal (`Esc` hủy / `Enter` xác nhận) → kiểm tra thứ tự `cd /d` / `ren` / `move` / xóa → Copy/Logs/Settings/Splitter.
5. **Converge:** Rà soát từng dòng `FR-001 → FR-025`, đổi trạng thái sang `OK`, ghi Changelog mục 5 và báo cáo rõ FR thêm / sửa / bỏ.

---

## 5. Changelog & Change Requests

| Ver / CR | Ngày | Nội dung | FR ảnh hưởng | TT |
|----------|------|----------|--------------|----|
| v1.0 / CR-01..25 | 2026-12-06 | Phiên bản offline đầy đủ: bố cục 2 panel + splitter, preview pdf.js fit height/zoom, Rename/Move/fuzzy tiếng Việt, CMD xếp `ren` trên `move`, Logs, Settings key/value + IndexedDB, phím tắt, sửa BUG-01..18. | FR-001 → FR-025 | ☑ Hoàn thành |
| v1.1 / CR-26..35 | 2026-12-13 | Worker thật qua Blob (`pdf.worker.inline.js`), preload & cache LRU; xóa vào thùng rác; thanh Move/Xóa nhanh trong preview; thẻ đích trong list; tự xin quyền + nút Cấp quyền; tự load PDF đầu & focus list sau Move; sửa fuzzy DN + R4 ghép liền; popup trắng 1 màu highlight; launcher Mở CMD/Chạy. | FR-002, 004, 006, 008–010, 013, 015, 017, 018, 021 | ☑ Hoàn thành |
| v1.1.1 / CR-36 | 2026-12-14 | Giữ `Shift` khi bấm 📁 dùng `webkitdirectory` (mở được Desktop/Documents bị Chrome chặn, chỉ lấy file cấp 1). | FR-005 | ☑ Hoàn thành |
| v1.2 / CR-37..38 | 2026-12-16 | Tự chèn `cd /d "<Source Path>"` ở đầu khối CMD và mỗi khi đổi nguồn (badge không đếm `cd`); bắt buộc xác nhận xóa file qua modal `#confirmDelModal` (tương ứng `index - 261216 - them cd command.html`). | FR-018, FR-019, mục 3 | ☑ Hoàn thành |
| v1.2.1 | 2026-12-19 | Tinh gọn toàn bộ `SPEC.md` theo phong cách gọn nhẹ của `html-ocr/SPEC.md` (1 dòng/FR, bỏ các mục trùng lặp, giữ nguyên toàn bộ yêu cầu & hợp đồng lệnh của bản v1.2). | Toàn bộ SPEC | ☑ Hoàn thành |
| v1.2.2 / CR-39 | 2026-12-19 | Chuẩn hóa `index.html` từ bản `261216`, dọn file thừa (`old SPEC.md`, `fonts.css` gốc), tạo `assets/pdfjs/pdf.worker.inline.js` (worker thật trên `file://`), đồng bộ style/theme theo `html-ocr` (bảng màu `#1a73e8`/`#f4f6f9`/`#dadce0`, card section, toast viền trái 4px, favicon SVG inline, badge `v1.2`, stage preview `#f1f3f4`). | P4, FR-001, FR-002, FR-009 | ☑ Hoàn thành |
| v1.2.3 / CR-40 | 2026-12-19 | Thêm script đóng gói Node thuần (`package.json`, `scripts/build.mjs`) build thành 1 file HTML stand-alone duy nhất `dist/index.html` (~2.64 MB, nhúng toàn bộ CSS, 20 font base64, Bootstrap Icons, Bootstrap JS, pdf.js & worker inline). | P2, FR-026 | ☑ Hoàn thành |
