# SPEC.md — PDF Rename & Move CMD Generator

> **Spec version:** 0.2 (baseline v0.1 = hành vi `index.html` hiện tại; kèm các CR giao diện v0.2 **chưa duyệt**, xem mục 5B)
> **File code:** `index.html` (single-file, không build)
> Cấu trúc lấy tinh thần Spec-Driven Development của Spec Kit: **constitution → specify → clarify → plan → tasks → implement → converge**, thu gọn cho project 1 file.

---

## 0. Dành cho agent: ĐỌC TRƯỚC KHI SỬA `index.html`

1. Đọc toàn bộ file này. Danh sách chức năng ở mục 3 là **nguồn sự thật** — code phải khớp với nó.
2. **Cấm** xóa, rút gọn hoặc đổi hành vi bất kỳ `FR-xxx` nào nếu chưa có Change Request (CR) được user duyệt rõ ràng.
3. Mọi thay đổi đi theo quy trình ở mục 6. Không sửa code trước khi spec được cập nhật.
4. Sau khi sửa, chạy **Converge Checklist** (mục 7), báo cáo FR nào thêm / sửa / bỏ, rồi ghi Changelog (mục 8).
5. Gặp điểm mơ hồ: hỏi user (tối đa 5 câu, mỗi lần một nhóm vấn đề) rồi ghi câu trả lời vào spec, không tự đoán.
6. Trạng thái trong spec: `OK` (đúng spec), `BUG` (code lệch spec, đã biết), `PLANNED` (đã duyệt, chưa làm), `REMOVED` (đã bỏ, **giữ lại dòng** kèm lý do).

---

## 1. Constitution (nguyên tắc bất biến)

| ID | Nguyên tắc |
|----|-----------|
| P1 | **Tool chỉ sinh lệnh.** Không ghi, xóa, đổi tên hay di chuyển file thật. Người dùng tự copy lệnh vào CMD. |
| P2 | **100% client-side.** Không upload, không gửi nội dung file hay tên file ra ngoài (file có thể chứa dữ liệu nhạy cảm). Chỉ được tải thư viện/font từ CDN. |
| P3 | **Single-file `index.html`**, mở trực tiếp bằng trình duyệt, không cần build hay server. |
| P4 | **Phiên bản CDN được pin cố định:** Bootstrap 5.3.3, Bootstrap Icons 1.11.3, pdf.js 3.11.174 (cả worker). Đổi version phải qua CR. |
| P5 | **Lệnh sinh ra phải đúng cú pháp Windows CMD** (xem mục 4), đường dẫn luôn đặt trong dấu `"`. |
| P6 | **Giao diện tiếng Việt**, `lang="vi"`; tên biến/ID code giữ tiếng Anh. |
| P7 | **Dữ liệu cài đặt chỉ lưu ở `localStorage`**, đúng 2 key đã khai báo ở FR-051/052. |
| P8 | Chức năng **không bị mất âm thầm**: thêm/bớt/sửa chỉ hợp lệ khi có CR và Changelog. |

---

## 1b. Đề xuất sửa Constitution (CR-C1, chờ duyệt)

Các nguyên tắc P1–P8 ở trên vẫn là bản hiệu lực cho tới khi CR-C1 được duyệt. Nếu duyệt, bảng dưới thay thế dòng tương ứng.

| ID | Đề xuất v0.2 | Lý do |
|----|--------------|-------|
| P1 | Giữ nguyên; bổ sung: nếu dùng File System Access API thì **chỉ xin quyền đọc** (`mode: 'read'`), tuyệt đối không ghi, xóa, đổi tên file thật. | Cho phép tự nạp file và duyệt thư mục con mà vẫn an toàn. |
| P2 | **100% offline:** khi chạy không có bất kỳ request mạng nào, kể cả CDN, font, icon. Không gửi nội dung/tên file ra ngoài. | Yêu cầu của user. |
| P3 | `index.html` + thư mục `assets/` cục bộ ngay cạnh; mở được khi không có mạng. | Offline cần tài nguyên đi kèm. |
| P4 | Tài nguyên trong `assets/` được pin phiên bản; nguồn tải và phiên bản ghi ở mục 5C. | Thay cho pin CDN. |
| P7 | `localStorage`: `pdf_rename_fav_paths`, `pdf_rename_move_roots` (mới), `pdf_rename_layout` (mới). `IndexedDB`: `pdf_rename_handles` (lưu quyền truy cập thư mục). | Settings key/value, resize panel, tự nạp thư mục. |
| P9 (mới) | Màu nút theo vai trò (FR-130); màu đỏ chỉ dùng cho hành động phá hủy. | Màu nút hiện chưa hợp lý. |
| P10 (mới) | Cấm `alert()` / `confirm()` / `prompt()`; mọi phản hồi qua toast (FR-120). | Yêu cầu của user. |
| P11 (mới) | Luồng thao tác chính phải làm được hoàn toàn bằng bàn phím (FR-160). | Yêu cầu phím tắt. |

---

## 2. Tổng quan

Công cụ giúp đổi tên và di chuyển hàng loạt file PDF nhanh: chọn thư mục → xem preview từng file → gõ tên mới / chọn thư mục đích → tool sinh lệnh `ren` / `move` để dán vào CMD.

**Luồng người dùng chính:** chọn thư mục → chọn file (xem preview) → sửa tên → sinh lệnh Rename và/hoặc Move → Copy → dán vào CMD.

---

## 3. Danh sách chức năng (Functional Requirements)

> Bảng dưới là **hành vi hiện tại (baseline v0.1)**. Một số FR sẽ bị thay thế hoặc bổ sung bởi các CR ở mục 5B (xem bảng ảnh hưởng); chỉ đổi sau khi CR được duyệt.

### A. Nguồn & danh sách file

| ID | Chức năng | Hành vi bắt buộc | Code anchor | Trạng thái |
|----|-----------|------------------|-------------|-----------|
| FR-001 | Ô Source Path | Input text, có giá trị mặc định, dùng làm tiền tố đường dẫn nguồn khi sinh lệnh. Không tự đồng bộ với thư mục đã chọn. | `#txtSourcePath` | BUG (BUG-01) |
| FR-002 | Đường dẫn yêu thích | Dropdown "Yêu thích" đổ từ `state.favPaths`; chọn một mục thì điền path vào Source Path. | `#selFavPaths`, `renderFavDropdown()`, `applyFavoritePath()` | OK |
| FR-003 | Chọn thư mục | Nút 📁 mở hộp chọn thư mục (`webkitdirectory`). Sau khi chọn: nạp file vào `state.files`, tắt filter, reset lựa chọn, tự chọn file đầu tiên nếu có. | `#btnBrowse`, `#fallbackDirInput` | BUG (BUG-03) |
| FR-004 | Danh sách file | Sắp xếp theo tên (`localeCompare`); mỗi file là một nút; file đang chọn có style `active`; click để chọn; badge hiện số file đang hiển thị. | `#lstFileList`, `renderFileList()`, `#fileCount` | BUG (BUG-07) |
| FR-005 | Tự chọn file đầu | Sau khi nạp thư mục có ≥ 1 file thì `selectFile(0)` chạy ngay. | handler `onchange` của `#fallbackDirInput` | BUG (BUG-05) |
| FR-006 | Lọc PDF Only | Nút toggle giữa danh sách đầy đủ và danh sách chỉ `.pdf` (không phân biệt hoa thường). Toggle xong reset `selectedFileIdx = -1`. | `#btnFilterPdf`, `state.isFiltered`, `state.filteredFiles` | BUG (BUG-09) |

### B. Preview PDF

| ID | Chức năng | Hành vi bắt buộc | Code anchor | Trạng thái |
|----|-----------|------------------|-------------|-----------|
| FR-010 | Render PDF | Chọn file thì đọc bằng pdf.js và vẽ trang 1 lên canvas. | `selectFile()`, `renderPdfPage()`, `#pdfCanvas` | BUG (BUG-05) |
| FR-011 | Tên file đang xem | Hiện tên file đang chọn cạnh nhãn "Preview:". | `#previewFileName` | OK |
| FR-012 | Chuyển trang | Nút Trước/Sau; chỉ báo dạng `n / tổng`; không vượt biên. | `#btnPrevPage`, `#btnNextPage`, `#pageIndicator` | BUG (BUG-06) |
| FR-013 | Zoom | Nút phóng to / thu nhỏ, mỗi bước 0.2, scale ban đầu 1.2. | `#btnZoomIn`, `#btnZoomOut`, `state.scale` | BUG (BUG-06) |

### C. Đổi tên (Rename)

| ID | Chức năng | Hành vi bắt buộc | Code anchor | Trạng thái |
|----|-----------|------------------|-------------|-----------|
| FR-020 | Ô tên mới | Khi chọn file, tự điền tên **không gồm đuôi** vào ô Rename. | `#txtRename`, `splitFileName()` | OK |
| FR-021 | Sinh lệnh Rename | Cần có file được chọn và tên mới không rỗng, nếu không thì `alert`. Giữ nguyên đuôi file gốc. Thêm 1 dòng lệnh vào khung CMD (mẫu ở mục 4). | `#btnGenRename`, `generateRenameCmd()` | BUG (BUG-01, 04, 10) |
| FR-022 | Enter để sinh Rename | Nhấn Enter trong ô Rename thì chạy như bấm nút. | listener `keydown` của `#txtRename` | OK |

### D. Di chuyển (Move)

| ID | Chức năng | Hành vi bắt buộc | Code anchor | Trạng thái |
|----|-----------|------------------|-------------|-----------|
| FR-030 | Ô đường dẫn đích | Input text nhập thư mục đích. | `#txtMovePath` | OK |
| FR-031 | Sinh lệnh Move | Cần có file được chọn và đường dẫn đích không rỗng, nếu không thì `alert`. Tên file đích = tên mới (nếu ô Rename có nội dung, kèm đuôi gốc), ngược lại giữ tên cũ. Bỏ dấu `\` `/` ở cuối đường dẫn đích. | `#btnGenMove`, `generateMoveCmd()` | BUG (BUG-01, 02) |
| FR-032 | Enter để sinh Move | Nhấn Enter trong ô đường dẫn đích thì chạy như bấm nút. | listener `keydown` của `#txtMovePath` | OK |
| FR-033 | Gợi ý thư mục | Danh sách nút từ `state.recommendPaths`; click một mục thì điền vào ô đường dẫn đích. | `#lstRecommendPath`, `renderRecommendList()` | OK |
| FR-034 | Highlight fuzzy | Khi gõ vào ô Rename, mục gợi ý nào có tên chứa chuỗi đang gõ (không phân biệt hoa thường) thì được tô vàng (`fuzzy-match`). | `handleRenameInput()` | BUG (BUG-08) |

### E. Khung CMD output

| ID | Chức năng | Hành vi bắt buộc | Code anchor | Trạng thái |
|----|-----------|------------------|-------------|-----------|
| FR-040 | Ghi nối lệnh | Mỗi lần sinh lệnh thì thêm **1 dòng mới** vào cuối; lần đầu thì xóa dòng placeholder "Chưa có lệnh...". | `appendCmd()`, `#cmdContent` | OK |
| FR-041 | Tự cuộn | Sau khi thêm lệnh thì cuộn khung xuống cuối. | `#cmdOutput` | OK |
| FR-042 | Copy | Nút Copy chép toàn bộ nội dung các dòng lệnh vào clipboard và hiện `alert('Đã copy mã CMD!')`. | `#btnCopyCmd` | BUG (BUG-11) |
| FR-043 | Xóa log | Nút "Xóa log" đưa khung về placeholder. | `#btnClearCmd` | OK |
| FR-044 | Giao diện terminal | Nền đen, chữ xanh lá, font JetBrains Mono, tối đa cao 200px và cuộn dọc. | `.cmd-output` | OK |

### F. Cài đặt

| ID | Chức năng | Hành vi bắt buộc | Code anchor | Trạng thái |
|----|-----------|------------------|-------------|-----------|
| FR-050 | Mở cài đặt | Nút "Cài đặt" trên navbar mở modal Bootstrap. | `#settingsModal` | OK |
| FR-051 | Thư mục gợi ý | Textarea mỗi dòng một path; lưu vào `localStorage['pdf_rename_recommend_paths']`; bỏ dòng trống; trim khoảng trắng. | `#txtRecommendEditor`, `saveSettings()` | OK |
| FR-052 | Đường dẫn yêu thích | Textarea mỗi dòng dạng `Name \| Path`; lưu vào `localStorage['pdf_rename_fav_paths']`; dòng sai định dạng bị bỏ qua. | `#txtFavPathsEditor`, `saveSettings()` | BUG (BUG-04) |
| FR-053 | Giá trị mặc định | Khi chưa có dữ liệu lưu: gợi ý = `Document`, `Cong van`, `Ho so`, `Phu luc`; yêu thích = `Temp` → `C:\Temps`. | `loadSettings()` | OK |
| FR-054 | Lưu và đóng | Bấm "Lưu thay đổi" thì lưu, vẽ lại cả dropdown yêu thích lẫn danh sách gợi ý, đóng modal. | `#btnSaveSettings` | OK |
| FR-055 | Nạp khi mở trang | Khi trang tải xong thì nạp cài đặt và đổ vào textarea, dropdown, danh sách gợi ý. | `window.onload`, `loadSettings()` | OK |

### G. Phi chức năng (NFR)

| ID | Yêu cầu | Trạng thái |
|----|---------|-----------|
| NFR-01 | Bố cục 2 cột: trái (`col-lg-4 col-xl-3`) gồm nguồn, danh sách file, rename, move, khung CMD; phải là preview (`col-lg-8 col-xl-9`); co về 1 cột trên màn nhỏ. | OK |
| NFR-02 | Font Inter (giao diện) và JetBrains Mono (khung lệnh) có fallback. | OK |
| NFR-03 | Thư viện: Bootstrap CSS/JS 5.3.3, Bootstrap Icons 1.11.3, pdf.js 3.11.174 + worker cùng phiên bản (P4). | OK |
| NFR-04 | Navbar có tiêu đề "PDF Rename & Move CMD Generator" và icon terminal. | OK |

---

## 4. Hợp đồng định dạng lệnh (KHÔNG đổi nếu chưa có CR)

```text
Rename:  ren "<source>\<tên_cũ.ext>" "<tên_mới.ext>"
Move:    move "<source>\<tên_cũ.ext>" "<đích_không_có_dấu_\_cuối>\<tên_cuối.ext>"
```

- `<source>` lấy từ `#txtSourcePath` (mục tiêu: đã bỏ `\` `/` ở cuối, xem CR-01).
- `ren` chỉ nhận **tên file** ở đối số thứ hai, không kèm đường dẫn.
- `<tên_cuối>` = tên mới nếu ô Rename có nội dung, ngược lại là tên cũ.
- Đuôi file luôn lấy từ file gốc.

---

## 5. Backlog lỗi đã biết và Change Request đề xuất (chờ user duyệt)

> Chưa sửa gì trong code. Mỗi mục chỉ được thực hiện sau khi user duyệt ghi rõ.

| CR | Bug | Mô tả | FR liên quan | Đề xuất | Duyệt? |
|----|-----|-------|-------------|---------|--------|
| CR-01 | BUG-01 | Giá trị mặc định `C:\\users\\Gz\\projects\\` có `\\` đôi và `\` cuối nên lệnh ra `...projects\\\file`. | FR-001, 021, 031 | Sửa default thành `C:\users\Gz\projects`; chuẩn hóa source (bỏ `\` `/` cuối) khi sinh lệnh. | ☐ |
| CR-02 | BUG-02 | Move luôn dùng tên cũ làm nguồn, nên nếu chạy `ren` trước rồi `move` thì `move` báo không thấy file. | FR-021, 031 | **Cần user chọn:** (a) chỉ dùng Move (đã gồm đổi tên); (b) tool nhớ file đã rename và Move dùng tên mới làm nguồn. | ☐ |
| CR-03 | BUG-03 | `webkitdirectory` lấy cả file ở thư mục con nhưng lệnh chỉ dùng `file.name`. | FR-003, 004 | Chỉ lấy file ở cấp 1 (`webkitRelativePath` có đúng 2 đoạn), hoặc ghép đường dẫn con vào lệnh. | ☐ |
| CR-04 | BUG-04 | Typo `class,=` ở icon nút Rename và `form-//input` ở textarea yêu thích. | FR-021, 052 | Sửa hai typo. | ☐ |
| CR-05 | BUG-05 | Chọn file không phải PDF (kể cả `selectFile(0)` tự động) thì pdf.js ném lỗi chưa bắt. | FR-005, 010 | Chỉ render khi đuôi `.pdf`; bọc `try/catch`; file khác thì xóa canvas và hiện thông báo. | ☐ |
| CR-06 | BUG-06 | Zoom out xuống ≤ 0 thì lỗi; bấm nhanh thì lỗi render chồng canvas. | FR-012, 013 | Giới hạn scale 0.4–3.0; dùng hàng đợi render (`pageRendering` / `pageNumPending`). | ☐ |
| CR-07 | BUG-07 | `renderFileList()` vẽ lại cả list nên mất vị trí cuộn mỗi lần chọn. | FR-004 | Chỉ toggle class `active`; giữ `scrollTop`. | ☐ |
| CR-08 | BUG-08 | Fuzzy match yêu cầu thư mục chứa **toàn bộ** tên file nên gần như không bao giờ khớp. | FR-034 | Tách từ, khớp khi chứa ít nhất một từ; bỏ dấu tiếng Việt khi so sánh. | ☐ |
| CR-09 | BUG-09 | Nút Lọc PDF không hiện trạng thái; toggle xong preview vẫn giữ file cũ. | FR-006 | Đổi style/nhãn nút theo trạng thái; xóa preview khi reset lựa chọn. | ☐ |
| CR-10 | BUG-10 | Gõ cả đuôi vào ô Rename thì thành `abc.pdf.pdf`. | FR-021, 031 | Nếu tên mới đã kết thúc bằng đúng đuôi gốc thì không nối thêm. | ☐ |
| CR-11 | BUG-11 | Copy khi chưa có lệnh thì chép luôn dòng placeholder. | FR-042 | Không copy khi chưa có lệnh, thay bằng thông báo. | ☐ |
| CR-12 | BUG-12 | Code thừa: `state.sourcePath`, `pageNumPending` chưa dùng; `renderRecommendList()` gọi hai lần. | (dọn dẹp) | Dọn, **không đổi hành vi**. | ☐ |
| CR-13 | BUG-13 | Tên file chứa `%`, `!`, `^`, `&` có thể bị CMD hiểu sai nếu dán vào file `.bat`. | FR-021, 031 | Ghi chú trong UI hoặc escape khi cần. | ☐ |

---

## 5B. Change Request giao diện v0.2 (chờ duyệt)

> Các CR này **thay thế hoặc bổ sung** FR ở mục 3. Cho tới khi CR được duyệt và implement, bảng ở mục 3 vẫn là hành vi hiện tại. Khi implement xong: gộp FR mới vào mục 3, FR cũ bị thay thế đổi thành `REMOVED` kèm số CR. Mục này gom ý user đưa ra ngày 2026-12-06.

### Bảng ảnh hưởng

| CR | Nội dung | FR mới | FR cũ bị tác động | Duyệt? |
|----|----------|--------|-------------------|--------|
| CR-14 | Bố cục 2 panel, preview full height, resize panel | FR-100 → 104 | NFR-01, NFR-04, FR-050 | ☐ |
| CR-15 | Preview: mặc định fit height, toolbar dọc overlay, sửa zoom | FR-110 → 115 | FR-010, 011, 012, 013 | ☐ |
| CR-16 | Toast thay `alert` | FR-120 → 122 | FR-021, 031, 042, 054 | ☐ |
| CR-17 | Màu nút theo vai trò | FR-130 | FR-006, 021, 031, 042, 043 | ☐ |
| CR-18 | Khung CMD: Copy ra ngoài, căn trên, luôn hiển thị | FR-140 → 143 | FR-040 → 044 | ☐ |
| CR-19 | Hiện tên mới cạnh tên cũ trong danh sách file | FR-150 → 152 | FR-004, 021, 031 (+ giải quyết CR-02) | ☐ |
| CR-20 | Phím tắt cho luồng danh sách → Rename → Move | FR-160 → 166 | FR-022, 032 | ☐ |
| CR-21 | Chọn thư mục yêu thích thì tự nạp file | FR-170 → 174 | FR-002, 003, 005 | ☐ |
| CR-22 | Thiết kế lại Settings dạng key/value | FR-180 → 185 | FR-050 → 055 | ☐ |
| CR-23 | Thư mục gốc, nạp thư mục con, fuzzy ngay trong ô Move | FR-190 → 195 | FR-030, 033, 034 | ☐ |
| CR-24 | Quy tắc fuzzy match tiếng Việt | FR-200 → 205 | FR-034 (thay thế) | ☐ |
| CR-25 | Offline hoàn toàn | NFR-05 → 08 | NFR-03, P2, P3, P4 | ☐ |

### Lỗi giao diện user báo thêm

| Bug | Mô tả | Xử lý bởi |
|-----|-------|-----------|
| BUG-14 | Zoom không hoạt động. Nguyên nhân chưa xác định: nghi render chồng (BUG-06) hoặc canvas bị CSS flex co lại. Agent phải tái hiện, ghi nguyên nhân vào Changelog. | CR-15 |
| BUG-15 | Chức năng logs có vẻ mất, chỉ còn thấy nút "Xóa log". File `index.html` đã gửi vẫn còn khung CMD, nên có thể (a) khung bị đẩy ra ngoài vùng nhìn thấy, hoặc (b) bản đang chạy là bản khác đã bị mất tính năng (xem mục 5D). | CR-14, CR-18 |
| BUG-16 | Nội dung trong code block bị căn giữa theo chiều dọc thay vì căn trên. | CR-18 |
| BUG-17 | Chọn thư mục ở dropdown "Yêu thích" nhưng danh sách file không tự nạp. | CR-21 |
| BUG-18 | Màu nút chưa hợp lý (ví dụ nút Lọc PDF đang màu đỏ dù không phải hành động phá hủy). | CR-17 |

### CR-14: Bố cục 2 panel, resize

- **FR-100** Trang chia 2 panel ngang, tổng chiều cao bằng viewport (`100dvh`), trang không có thanh cuộn dọc. **Bỏ navbar.**
- **FR-101** Panel trái, từ trên xuống: header (tiêu đề app + nút Cài đặt), Source Path, danh sách file, Rename, Move + gợi ý thư mục, khung CMD. Nếu thiếu chỗ thì panel trái cuộn nội bộ; danh sách file co giãn theo chiều cao còn lại.
- **FR-102** Panel phải là preview, chiếm **toàn bộ chiều cao** để hiển thị tối đa, không có hàng điều khiển riêng phía trên.
- **FR-103** Có thanh chia (splitter) kéo bằng chuột để resize hai panel (cũng chỉnh được bằng phím ← → khi đang focus). Panel trái tối thiểu 320px, tối đa 60% chiều rộng. Double-click vào splitter để về mặc định. Tỉ lệ lưu ở `pdf_rename_layout`. Khi kéo xong, preview ở chế độ fit tự fit lại (FR-114).
- **FR-104** Màn hẹp (dưới 992px): xếp dọc, ẩn splitter; khung CMD vẫn hiển thị đầy đủ (FR-141).

### CR-15: Preview

- **FR-110** Mở file thì vẽ trang 1 ở chế độ **fit height**: scale = chiều cao khả dụng của panel chia cho chiều cao trang ở scale 1. Đây là mặc định mỗi lần chọn file.
- **FR-111** Toàn bộ điều khiển PDF gom thành **một thanh overlay dọc** nổi trên canvas (sát mép phải, căn giữa theo chiều dọc, nền bán trong suốt, bo góc). Thứ tự từ trên xuống: Trang trước · chỉ báo `n/N` (xếp dọc) · Trang sau · ngăn cách · Zoom in · Zoom out · Fit height. Không còn hàng điều khiển ngang chiếm chỗ.
- **FR-112** **Zoom phải hoạt động:** mỗi lần bấm đổi scale ±0.2, giới hạn 0.4 đến 3.0, canvas render lại ngay, vùng preview cuộn được khi canvas lớn hơn panel. Zoom tay chuyển sang chế độ *manual*; nút Fit height đưa về chế độ *fit*.
- **FR-113** Tên file đang xem hiện dạng chip overlay ở góc trên trái preview (cắt bằng dấu ba chấm nếu dài).
- **FR-114** Khi đổi kích thước panel hoặc cửa sổ: nếu đang *fit* thì tự fit lại, nếu *manual* thì giữ nguyên scale.
- **FR-115** Chưa chọn file, hoặc file không phải PDF: preview hiện trạng thái trống kèm thông báo ngắn; toolbar bị vô hiệu hóa; không ném lỗi (gộp BUG-05).

### CR-16: Toast

- **FR-120** Thay toàn bộ `alert()` bằng toast, xếp chồng ở góc dưới bên phải.
- **FR-121** Bốn loại: success (xanh lá), info (xanh dương), warning (vàng), error (đỏ). Tự ẩn sau 3 giây (error: 5 giây), có nút đóng, tối đa 4 toast cùng lúc.
- **FR-122** Toast **không cướp focus** và không chặn phím tắt. Phải có thông báo cho các tình huống: chưa chọn file, thiếu tên mới, thiếu đường dẫn đích, đã copy, chưa có lệnh để copy, nạp thư mục thất bại hoặc bị từ chối quyền, file không phải PDF, lưu cài đặt thành công hoặc sai dữ liệu.

### CR-17: Màu nút theo vai trò (FR-130)

| Vai trò | Màu | Áp dụng cho |
|---------|-----|-------------|
| Hành động chính (sinh lệnh) | Primary, xanh dương | Sinh lệnh Rename, Sinh lệnh Move |
| Hoàn tất / xuất kết quả | Success, xanh lá | Copy |
| Phá hủy | Danger, đỏ (outline) | Xóa log, xóa dòng trong Cài đặt |
| Tiện ích | Secondary, xám (outline) | Browse, Cài đặt, Lọc PDF, các nút trong toolbar preview |
| Trạng thái đang bật | Secondary đặc (filled) | Lọc PDF Only khi đang bật |

Màu vàng chỉ dùng cho toast warning và highlight fuzzy, **không** dùng cho nút chính.

### CR-18: Khung CMD

- **FR-140** Hàng công cụ nằm **bên ngoài** code block (phía trên): nút Copy, nút Xóa log, số dòng lệnh. Bỏ badge Copy nằm đè trong block.
- **FR-141** Khung CMD luôn hiển thị đầy đủ ở cuối panel trái, cao tối thiểu 120px, không bị đẩy ra ngoài hay bị che.
- **FR-142** Nội dung trong code block **căn trên-trái** (kể cả placeholder), tự cuộn xuống dòng mới nhất.
- **FR-143** Copy chép toàn bộ các dòng lệnh (không gồm placeholder); chưa có lệnh thì toast warning.

### CR-19: Hiện tên mới trong danh sách file

- **FR-150** Mỗi file có `cmdName` = tên hiện tại theo các lệnh đã sinh (ban đầu bằng tên gốc).
- **FR-151** Sau khi sinh Rename (Enter), mục file trong danh sách hiện `tên gốc` rồi `→ tên mới` bên cạnh, chữ **xám, nghiêng**. Nếu quá dài thì xuống dòng thứ hai.
- **FR-152** Lệnh sinh sau đó cho cùng file dùng `cmdName` làm **tên nguồn** (Rename lần hai, Move). Sau Move thì `cmdName` = tên file đích. Bấm Xóa log thì `cmdName` về tên gốc. *Đây là cách giải quyết CR-02 theo hướng (b), vì luồng phím tắt Rename → Move cần Move dùng tên mới.*

### CR-20: Phím tắt (FR-160 → 166)

| Đang ở | Phím | Hành động |
|--------|------|-----------|
| Danh sách file | Enter hoặc Tab | Focus ô Rename (bôi đen sẵn toàn bộ tên) |
| Danh sách file | Esc | Focus nút Browse |
| Danh sách file | ↑ ↓ *(đề xuất thêm)* | Chọn file trước/sau, preview cập nhật |
| Ô Rename | Enter | Sinh lệnh Rename, rồi tự **focus sang ô Move** |
| Ô Rename | Esc | Về danh sách file (giữ file đang chọn) |
| Ô Move | Enter | Sinh lệnh Move |
| Ô Move | Esc | Về ô Rename. Nếu popup gợi ý đang mở thì Esc đầu tiên chỉ đóng popup |
| Ô Move, popup mở | ↑ ↓, Enter | Chọn gợi ý và điền vào ô (Enter lần nữa mới sinh lệnh) |

Quy tắc đi kèm:
- Thiếu dữ liệu thì toast, **focus ở lại** ô hiện tại.
- Ở ô Rename, nếu tên mới trùng `cmdName` hiện tại thì **không sinh lệnh `ren`**, toast info "Tên không đổi", vẫn chuyển focus sang Move (dành cho trường hợp chỉ muốn di chuyển). Tên mới trống thì toast lỗi và không chuyển focus.

### CR-21: Chọn thư mục yêu thích thì tự nạp file

- **FR-170** *Ràng buộc kỹ thuật:* trình duyệt không thể đọc thư mục từ một chuỗi đường dẫn. Dùng **File System Access API** (Chrome, Edge) ở chế độ chỉ đọc; handle thư mục lưu trong IndexedDB `pdf_rename_handles`. Trình duyệt không hỗ trợ thì fallback `webkitdirectory` (không tự nạp được, phải chọn tay).
- **FR-171** Chọn một mục trong dropdown "Yêu thích" thì điền Source Path **và tự nạp danh sách file** của thư mục đó, không cần bấm Browse. Nếu cần cấp quyền thì xin quyền ngay trong lần chọn (cử chỉ người dùng). Chưa gắn thư mục hoặc bị từ chối thì toast kèm mở hộp chọn thư mục để gắn/cấp lại.
- **FR-172** Nút Browse mở hộp chọn thư mục (File System Access) và tự nạp file. Handle không cho đường dẫn tuyệt đối, nên Source Path vẫn do user nhập hoặc chọn từ yêu thích; nếu Source Path trống thì toast nhắc.
- **FR-173** Chỉ nạp file ở **cấp 1** của thư mục, không đệ quy (xử lý BUG-03); sắp xếp như FR-004.
- **FR-174** Sau khi nạp xong áp dụng FR-005 (tự chọn file đầu tiên).

### CR-22: Settings dạng key/value

- **FR-180** Modal chia **2 tab**: *Thư mục yêu thích* (nguồn) và *Thư mục gốc để Move* (thay cho "Thư mục gợi ý" dạng textarea).
- **FR-181** Mỗi tab là một **bảng key/value** với các cột: Tên, Đường dẫn, Liên kết thư mục, Xóa. Có nút "+ Thêm dòng". Thay thế hoàn toàn hai textarea cũ.
- **FR-182** Cột Liên kết có nút "Chọn thư mục…" để gắn handle (FR-170), hiển thị tên thư mục đã gắn và trạng thái: đã cấp quyền, cần cấp lại, hoặc chưa gắn. Đường dẫn là chuỗi dùng để sinh lệnh CMD, có thể nhập tay.
- **FR-183** Kiểm tra dữ liệu: Tên không rỗng và không trùng trong cùng tab; Đường dẫn dạng `X:\...` hoặc UNC `\\server\share\...`. Dòng sai viền đỏ kèm thông báo và chặn Lưu.
- **FR-184** Nút Lưu, Hủy, Khôi phục mặc định (cho tab hiện tại). Lưu thành công thì toast success và vẽ lại dropdown + danh sách gợi ý. Hủy bỏ mọi thay đổi chưa lưu.
- **FR-185** Dữ liệu: `pdf_rename_fav_paths` = danh sách `{id, name, path}` (đọc được dạng cũ không có `id`); `pdf_rename_move_roots` = danh sách `{id, name, path}`. Dữ liệu cũ `pdf_rename_recommend_paths` (mảng chuỗi) được migrate: `name` = chuỗi cũ, `path` để trống chờ user điền. Giá trị mặc định mới: Yêu thích giữ `Temp` → `C:\Temps`; Thư mục gốc để trống (user tự thêm, ví dụ Công văn, HS XLN, BC).

### CR-23: Thư mục gốc, thư mục con, fuzzy ngay trong ô Move

- **FR-190** Danh sách "Gợi ý thư mục" hiển thị các **thư mục gốc** từ Settings theo `name` (ví dụ Công văn, HS XLN, BC). Click để chọn một thư mục gốc (đánh dấu active); click lại để bỏ chọn.
- **FR-191** Chọn thư mục gốc thì app **nạp các thư mục con cấp 1** của nó (qua handle, chỉ đọc) làm danh sách ứng viên. Có trạng thái đang nạp và số thư mục con; lỗi thì toast.
- **FR-192** Ô Move trở thành **combobox fuzzy:** popup dưới ô liệt kê tối đa 8 ứng viên xếp theo điểm (FR-200 → 205). Gõ chữ thì xếp theo chuỗi đang gõ; ô trống thì xếp theo ô Rename/tên file đang chọn (FR-203). Chọn một gợi ý thì điền ô Move = `<đường dẫn thư mục gốc>\<tên thư mục con>`.
- **FR-193** Vẫn cho gõ tay hoặc dán đường dẫn đầy đủ vào ô Move. Popup chỉ bật khi có thư mục gốc đang active.
- **FR-194** Ứng viên khớp được tô vàng; không có ứng viên nào thì popup hiện "Không có thư mục khớp".
- **FR-195** Đổi file hoặc đổi nội dung ô Rename thì xếp hạng cập nhật lại (khi ô Move đang trống).

### CR-24: Quy tắc fuzzy match tiếng Việt

**Chuẩn hóa (FR-200)** áp dụng cho cả chuỗi tìm và tên thư mục, nên khớp **hai chiều** (có dấu ↔ không dấu): chuyển NFD rồi bỏ dấu kết hợp; `đ/Đ` → `d`; chữ thường; ký tự không phải chữ hoặc số → khoảng trắng; gộp khoảng trắng; tách thành token.

**Rút chuỗi tìm từ tên file (FR-203):** bỏ đuôi file; lấy phần **trước dấu " - " đầu tiên** làm chuỗi tìm chính (phần sau, ví dụ "án phí", là loại văn bản). Không có " - " thì dùng cả tên. Nội dung gõ tay trong ô Move thì dùng nguyên chuỗi gõ.

**Khớp từng token của chuỗi tìm với tên thư mục (FR-201):**

| Luật | Điều kiện | Trọng số |
|------|-----------|----------|
| R1, khớp token | Token tìm trùng hẳn một token của thư mục | 1.0 |
| R2, khớp đầu từ | Token tìm (từ 2 ký tự) là tiền tố của một token thư mục | 0.8 |
| R3, khớp chữ cái đầu | Token tìm (từ 2 ký tự) có các chữ cái khớp **tuần tự** với chữ cái đầu của các token thư mục. Token "đạt" nếu khớp từ 50% số chữ cái | 0.6 |

**Điều kiện hiển thị và xếp hạng (FR-202):** thư mục được hiện khi số token tìm "đạt" từ **50%** tổng số token tìm. Điểm xếp hạng = tổng trọng số của token đạt chia tổng token tìm. Xếp giảm dần; hòa điểm thì tên ngắn hơn trước, rồi theo A–Z.

**Hiệu năng (FR-204):** chuẩn hóa tên thư mục con một lần khi nạp (cache); xếp hạng tối đa 2000 thư mục trong dưới 50ms.

**Trường hợp kiểm thử bắt buộc (FR-205):**

| # | Chuỗi tìm | Thư mục | Kết quả mong đợi | Lý do |
|---|-----------|---------|------------------|-------|
| 1 | `THÀNH NHÂN - án phí.pdf` | `LE THANH NHAN` | Khớp (điểm cao) | R1 hai token (bỏ dấu) |
| 2 | `THANH NHAN - an phi.pdf` | `LÊ THÀNH NHÂN` | Khớp | Chiều ngược lại: tên file không dấu, thư mục có dấu |
| 3 | `DTN - án phí` | `LE THANH NHAN` | Khớp (điểm thấp hơn) | R3: T, N khớp chữ cái đầu của THANH, NHAN; D không khớp nhưng 2/3 ≥ 50%. **Cần user xác nhận (mục 5D)** |
| 4 | `TN` | `LE THANH NHAN` | Khớp | R3 trọn vẹn |
| 5 | `THAN` | `LE THANH NHAN` | Khớp | R2, tiền tố của THANH |
| 6 | `ĐẶNG THÀNH NHÂN` | `LE THANH NHAN` | Khớp (xếp sau #1) | 2/3 token đạt |
| 7 | `LE VAN A` | `LE THANH NHAN` | **Không khớp** | Chỉ `le` đạt, 1/3 dưới 50% |
| 8 | `NGUYEN VAN A` | `LE THANH NHAN` | **Không khớp** | 0/3 token đạt |

### CR-25: Offline hoàn toàn

- **NFR-05** Khi chạy không có request mạng nào (kiểm bằng DevTools tab Network ở chế độ Offline: không có request lỗi; tìm trong `index.html` và `assets/*.css` không còn URL `http(s)://` ngoài `xmlns` và chú thích bản quyền).
- **NFR-06** Cấu trúc thư mục theo mục 5C; mọi đường dẫn tương đối.
- **NFR-07** pdf.js dùng worker cục bộ (`workerSrc` trỏ vào `assets/pdfjs/`). Agent phải test mở bằng `file://` và bằng `http://localhost`; nếu `file://` chặn Worker hoặc IndexedDB thì ghi lại và đề xuất file `.bat` mở server local.
- **NFR-08** Font có fallback hệ thống nếu file woff2 lỗi; font phải có tập con **vietnamese** để hiển thị đúng tiếng Việt.

---

## 5C. Nguồn tải tài nguyên offline (cho agent)

Tải về thư mục `assets/` rồi **ghi lại phiên bản đã tải** vào bảng này. Không được tham chiếu CDN trong `index.html`.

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
    fonts.css                      (agent tự viết @font-face, trỏ tới các file woff2 bên dưới)
    inter-<subset>-<weight>-normal.woff2
    jetbrains-mono-<subset>-<weight>-normal.woff2
```

| Tài nguyên | Phiên bản | Link tải trực tiếp | Lưu thành |
|------------|-----------|--------------------|-----------|
| Bootstrap CSS | 5.3.3 | https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css | `assets/bootstrap/bootstrap.min.css` |
| Bootstrap JS (bundle) | 5.3.3 | https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js | `assets/bootstrap/bootstrap.bundle.min.js` |
| Bootstrap Icons CSS | 1.11.3 | https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css | `assets/bootstrap-icons/bootstrap-icons.min.css` |
| Bootstrap Icons font woff2 | 1.11.3 | https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/fonts/bootstrap-icons.woff2 | `assets/bootstrap-icons/fonts/bootstrap-icons.woff2` |
| Bootstrap Icons font woff | 1.11.3 | https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/fonts/bootstrap-icons.woff | `assets/bootstrap-icons/fonts/bootstrap-icons.woff` |
| pdf.js | 3.11.174 | https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js | `assets/pdfjs/pdf.min.js` |
| pdf.js worker | 3.11.174 | https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js | `assets/pdfjs/pdf.worker.min.js` |
| Inter (Fontsource) | ghi lại bản 5.x đã tải | https://www.npmjs.com/package/@fontsource/inter | `assets/fonts/` (xem dưới) |
| JetBrains Mono (Fontsource) | ghi lại bản 5.x đã tải | https://www.npmjs.com/package/@fontsource/jetbrains-mono | `assets/fonts/` (xem dưới) |

**Cách lấy font:** chạy `npm pack @fontsource/inter @fontsource/jetbrains-mono`, giải nén hai file `.tgz`, copy các file `files/*.woff2` thuộc subset `latin`, `latin-ext`, `vietnamese`: Inter các weight 400, 500, 600, 700; JetBrains Mono các weight 400, 500. Chép `font-family`, `font-weight`, `unicode-range` từ file css cùng gói vào `assets/fonts/fonts.css`.

**Lưu ý:**
- Bootstrap Icons CSS tham chiếu `./fonts/bootstrap-icons.woff2` và `.woff` nên **phải giữ thư mục con `fonts/`** như cây ở trên.
- Xóa dòng chú thích `sourceMappingURL` ở cuối các file `.css` / `.js` đã tải để tránh trình duyệt tìm file `.map`.
- Nếu PDF dùng font không nhúng hoặc font CJK hiển thị lỗi, tải thêm `cmaps/` và `standard_fonts/` từ `npm pack pdfjs-dist@3.11.174` vào `assets/pdfjs/` và khai báo `cMapUrl`, `standardFontDataUrl` (tùy chọn).
- Kiểm tra sau khi tải: mở `index.html` khi tắt mạng, giao diện, icon, font tiếng Việt và preview PDF đều hoạt động.

---

## 5D. Câu hỏi mở cần user xác nhận

1. **Trình duyệt:** bro dùng Chrome hay Edge? FR-171, FR-191 (tự nạp file và thư mục con) cần File System Access API, chỉ có trên Chrome/Edge. Firefox/Safari thì phải chọn thư mục thủ công mỗi lần.
2. **CR-02:** mình chọn hướng (b), Move dùng tên mới làm nguồn nếu đã sinh Rename (FR-152), vì luồng phím tắt Rename → Move ngụ ý như vậy. Đúng ý bro không?
3. **Fuzzy `DTN`:** chữ D không trùng chữ cái đầu nào của `LE THANH NHAN`. Spec cho phép khớp một phần (từ 50% chữ cái), nên T, N khớp còn D bỏ qua (FR-205 #3). Đúng ý bro, hay `DTN` là kiểu viết tắt khác?
4. **Quy ước tên file:** chuỗi tìm lấy từ phần trước dấu " - " đầu tiên (ví dụ `THÀNH NHÂN` trong `THÀNH NHÂN - án phí`). Đúng quy ước đặt tên của bro không?
5. **Logs bị mất (BUG-15):** file `index.html` bro gửi vẫn còn khung CMD. Nếu bản đang chạy là bản khác mà agent đã sửa làm mất log, bro gửi bản đó để mình đối chiếu với SPEC (đúng loại lỗi mà SPEC này sinh ra để chặn).

**Giả định mặc định** (sẽ làm theo nếu user không phản đối): thư mục con chỉ nạp cấp 1; Xóa log reset tên mới trong danh sách; thêm ↑ ↓ chọn file trong danh sách; toast ở góc dưới phải; splitter giới hạn 320px đến 60%; có nút Fit height; Move gợi ý tối đa 8 mục.

---

## 6. Quy trình thay đổi (thu gọn từ Spec Kit)

| Bước | Spec Kit | Việc phải làm ở project này |
|------|----------|----------------------------|
| 1 | constitution | Kiểm tra thay đổi có vi phạm P1–P8 không. Nếu có, dừng và hỏi user. |
| 2 | specify | Thêm CR mới ở mục 5: **cái gì, vì sao**, FR bị ảnh hưởng, hành vi mong muốn. Chưa nói đến cách code. |
| 3 | clarify | Mơ hồ thì hỏi user (tối đa 5 câu); ghi câu trả lời vào CR. |
| 4 | *(user duyệt)* | Tick `☑` ở cột "Duyệt?". Chưa duyệt thì không sửa code. |
| 5 | plan | Ghi ngắn: sửa hàm / phần tử nào, có chạm FR khác không. |
| 6 | tasks | Chia việc nhỏ; mỗi task ghi FR liên quan. |
| 7 | implement | Sửa `index.html` đúng phạm vi CR. Không "tiện tay" đổi thứ khác. |
| 8 | analyze / converge | Chạy **Converge Checklist** (mục 7) cho **toàn bộ** FR, không chỉ FR vừa sửa. |
| 9 | ghi nhận | Cập nhật bảng FR (trạng thái), thêm dòng Changelog, tăng Spec version. |

**Khi thêm chức năng mới:** thêm dòng `FR-xxx` mới (ID chưa dùng, không tái sử dụng ID cũ), có hành vi, code anchor và checklist.
**Khi bỏ chức năng:** đổi trạng thái thành `REMOVED`, ghi lý do và CR đã duyệt; **không xóa dòng**.
**Khi sửa hành vi:** sửa cột "Hành vi bắt buộc" trước, rồi mới sửa code; ghi trong Changelog.

---

## 7. Converge Checklist (chạy sau MỌI lần sửa code)

Agent đọc lại `index.html` và xác nhận từng mục. Mục nào không còn đúng thì phải có CR được duyệt đi kèm.

**Cấu trúc**
- [ ] Tất cả ID trong cột "Code anchor" vẫn tồn tại trong `index.html`.
- [ ] Không có FR nào mất mà không có CR, và không có hành vi mới nào chưa được ghi vào spec.
- [ ] CDN và phiên bản khớp NFR-03 / P4; không có lời gọi mạng nào khác ngoài CDN (P2).

**Chức năng**
- [ ] FR-001/002/003/004/005/006: nguồn, yêu thích, chọn thư mục, danh sách, tự chọn file đầu, lọc PDF.
- [ ] FR-010/011/012/013: render PDF, tên file đang xem, chuyển trang, zoom.
- [ ] FR-020/021/022: điền tên, sinh Rename, Enter.
- [ ] FR-030/031/032/033/034: ô đích, sinh Move, Enter, gợi ý thư mục, highlight fuzzy.
- [ ] FR-040/041/042/043/044: ghi nối lệnh, tự cuộn, copy, xóa log, style terminal.
- [ ] FR-050/051/052/053/054/055: modal, lưu gợi ý, lưu yêu thích, mặc định, lưu và đóng, nạp khi mở trang.
- [ ] NFR-01/02/04: bố cục 2 cột, font, navbar.

**Chỉ kiểm khi CR v0.2 tương ứng đã implement (mục 5B)**
- [ ] FR-100 → 104: 2 panel full height, không navbar, splitter kéo được và nhớ tỉ lệ, panel trái cuộn nội bộ.
- [ ] FR-110 → 115: fit height mặc định, toolbar dọc overlay, **zoom in/out hoạt động**, chip tên file, tự fit khi resize, trạng thái trống.
- [ ] FR-120 → 122: không còn `alert(` / `confirm(` / `prompt(` trong `index.html`; toast không cướp focus.
- [ ] FR-130: màu nút đúng bảng vai trò; chỉ Xóa log và xóa dòng settings là đỏ.
- [ ] FR-140 → 143: Copy và Xóa log nằm ngoài code block, nội dung căn trên, khung CMD luôn thấy.
- [ ] FR-150 → 152: tên mới (xám, nghiêng) hiện cạnh tên gốc; Move dùng tên mới làm nguồn.
- [ ] FR-160 → 166: toàn bộ bảng phím tắt; luồng danh sách → Rename → Move chạy được chỉ bằng bàn phím.
- [ ] FR-170 → 174: chọn fav là tự nạp file; chỉ xin quyền đọc; chỉ nạp cấp 1.
- [ ] FR-180 → 185: Settings key/value 2 tab, kiểm tra dữ liệu, migrate dữ liệu cũ.
- [ ] FR-190 → 195: chọn thư mục gốc nạp thư mục con; ô Move gợi ý fuzzy.
- [ ] FR-200 → 205: đủ 8 trường hợp kiểm thử fuzzy cho kết quả đúng như bảng.
- [ ] NFR-05 → 08: tắt mạng vẫn chạy đủ; không còn URL `http(s)://` ngoài `xmlns`; font tiếng Việt hiển thị đúng.

**Kiểm thử tay tối thiểu (smoke test)**
1. Mở trang, chưa chọn gì: khung CMD hiện placeholder; Cài đặt có dữ liệu mặc định.
2. Chọn thư mục có vài PDF: list hiện đúng, badge đúng số, file đầu được chọn và preview hiện.
3. Gõ tên mới + bấm Sinh Rename: ra đúng 1 dòng `ren "..." "..."`, giữ đuôi.
4. Điền đích + bấm Sinh Move: ra đúng 1 dòng `move "..." "..."`, không dư dấu `\`.
5. Gõ trùng một phần tên thư mục gợi ý: mục đó được tô vàng.
6. Copy: clipboard chứa đủ các dòng; Xóa log: về placeholder.
7. Sửa Cài đặt → Lưu → tải lại trang: dữ liệu còn nguyên.
8. Lọc PDF Only: chỉ còn file `.pdf`; bấm lại: trở về đầy đủ.

---

## 8. Changelog

| Spec ver | Ngày | Thay đổi | CR |
|----------|------|---------|----|
| 0.1 | 2026-12-06 | Lập spec baseline từ `index.html` hiện tại: 31 FR + 4 NFR, ghi nhận 13 lỗi đã biết ở mục 5. Chưa sửa code. | — |
| 0.2 | 2026-12-06 | Thêm CR-14 → CR-25 (bố cục 2 panel + resize, preview fit height + toolbar dọc + sửa zoom, toast, màu nút, khung CMD, tên mới trong danh sách, phím tắt, tự nạp thư mục yêu thích, Settings key/value, thư mục gốc/con + fuzzy tiếng Việt, offline), CR-C1 sửa Constitution, BUG-14 → 18, mục 5C nguồn tải tài nguyên, mục 5D câu hỏi mở. **Chưa sửa code.** | CR-14 → 25, CR-C1 |
