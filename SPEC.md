# SPEC.md — PDF Rename & Move CMD Generator

> **Spec version:** 0.1 (baseline = hành vi của `index.html` hiện tại)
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

## 2. Tổng quan

Công cụ giúp đổi tên và di chuyển hàng loạt file PDF nhanh: chọn thư mục → xem preview từng file → gõ tên mới / chọn thư mục đích → tool sinh lệnh `ren` / `move` để dán vào CMD.

**Luồng người dùng chính:** chọn thư mục → chọn file (xem preview) → sửa tên → sinh lệnh Rename và/hoặc Move → Copy → dán vào CMD.

---

## 3. Danh sách chức năng (Functional Requirements)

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
