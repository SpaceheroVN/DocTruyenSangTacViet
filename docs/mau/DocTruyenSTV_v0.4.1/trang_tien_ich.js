// Điều khiển trang Tiện ích, giao diện và sao lưu
import {
    chuyen_doi_du_lieu_khoi_chay,
    chuyen_doi_du_lieu_nhap,
    ghi_de_du_lieu_nhap,
    tao_goi_du_lieu_xuat,
    tai_xuong_json,
    doc_cai_dat_hop_nhat,
    ghi_cai_dat_kep,
    giai_ma_co_hieu,
    giai_ma_chu_de
} from './chuyen_doi.js';

// === Cấu hình dùng chung và chủ đề ===

// Chuyển đổi giao diện sáng tối
function ap_dung_chu_de(chu_de) {
    const bo_quan_ly = globalThis.doc_truyen_stv_chu_de;
    if (bo_quan_ly && typeof bo_quan_ly.ap_dung_chu_de_len_goc === 'function') {
        bo_quan_ly.ap_dung_chu_de_len_goc(document.documentElement, chu_de);
    } else {
        document.documentElement.setAttribute('data-chu-de', chu_de);
        document.documentElement.style.backgroundColor = chu_de === 'light' ? '#eef2f8' : '#1c1c1e';
    }
    try {
        localStorage.setItem('stv_chu_de_cache', chu_de);
    } catch (bo_qua) {}
    const nut_doi_chu_de = document.getElementById('nut-cong-tac-chu-de');
    if (nut_doi_chu_de) {
        nut_doi_chu_de.title = chu_de === 'light' ? 'Chuyển sang chế độ Tối' : 'Chuyển sang chế độ Sáng';
    }
}

// Nạp chủ đề ban đầu, không tự ghi đè storage
function khoi_tao_chu_de_ngay() {
    const truy_van_mau = window.matchMedia('(prefers-color-scheme: light)');
    const ap_dung_hieu_luc = (gia_tri) => {
        const da_chinh = giai_ma_chu_de(gia_tri);
        ap_dung_chu_de(da_chinh || (truy_van_mau.matches ? 'light' : 'dark'));
    };

    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
        doc_cai_dat_hop_nhat('giao_dien_chu_de', (du_lieu) => {
            ap_dung_hieu_luc(du_lieu ? du_lieu.giao_dien_chu_de : undefined);
        });

        truy_van_mau.addEventListener('change', (e) => {
            doc_cai_dat_hop_nhat('giao_dien_chu_de', (du_lieu) => {
                if (!giai_ma_chu_de(du_lieu && du_lieu.giao_dien_chu_de)) {
                    ap_dung_chu_de(e.matches ? 'light' : 'dark');
                }
            });
        });

        chrome.storage.onChanged.addListener((thay_doi, vung_chon) => {
            if (vung_chon === (chrome.storage?.sync ? 'sync' : 'local') && thay_doi.giao_dien_chu_de) {
                ap_dung_hieu_luc(thay_doi.giao_dien_chu_de.newValue);
            }
        });
    } else {
        ap_dung_chu_de(truy_van_mau.matches ? 'light' : 'dark');
    }
}

khoi_tao_chu_de_ngay();

// Trạng thái xem trước v0.4.2
let da_mo_khoa_xem_truoc = false;

// Chuyển tab hiển thị
function chuyen_tab(ma_tab) {
    const danh_sach_nut_tab = document.querySelectorAll('.dieu-huong-muc');
    const danh_sach_khung_noi_dung = document.querySelectorAll('.noi-dung-phan');

    danh_sach_nut_tab.forEach(nut => {
        if (nut.getAttribute('data-tab') === ma_tab) {
            nut.classList.add('hoat-dong');
        } else {
            nut.classList.remove('hoat-dong');
        }
    });

    const id_khung_tab = ma_tab === 'huong_dan' ? 'tab-huong-dan' : (ma_tab === 'info' ? 'tab-thong-tin' : 'tab-cai-dat');
    danh_sach_khung_noi_dung.forEach(khung => {
        if (khung.id === id_khung_tab) {
            khung.classList.add('hoat-dong');
        } else {
            khung.classList.remove('hoat-dong');
        }
    });

    // Đồng bộ lớp phủ xem trước
    const lop_phu = document.getElementById('cai-dat-xem-truoc-lop-phu');
    if (lop_phu) {
        if (ma_tab === 'cai_dat' && !da_mo_khoa_xem_truoc) {
            lop_phu.style.display = 'flex';
            lop_phu.classList.remove('mo-dan-ra');
        } else {
            lop_phu.style.display = 'none';
        }
    }

    try {
        const bam_moi = '#' + ma_tab.replace('_', '-');
        if (window.location.hash !== bam_moi) {
            history.replaceState(null, '', bam_moi);
        }
    } catch (e) { }
}

// Điều hướng theo liên kết hash trên URL
function kiem_tra_bam_dieu_huong() {
    const hash = window.location.hash.toLowerCase();
    if (hash === '#huong-dan' || hash === '#huong_dan') {
        chuyen_tab('huong_dan');
    } else if (hash === '#info' || hash === '#thong-tin') {
        chuyen_tab('info');
    } else if (hash === '#cai-dat' || hash === '#cai_dat') {
        chuyen_tab('cai_dat');
    } else {
        // Mặc định tab cài đặt
        chuyen_tab('cai_dat');
    }
}

// Chuyển mã hex sang rgba
function chuyen_hex_sang_mau(hex, do_mo) {
    let sach = hex.replace('#', '');
    if (sach.length === 3) {
        sach = sach.split('').map(muc_ba => muc_ba + muc_ba).join('');
    }
    const r = parseInt(sach.substring(0, 2), 16) || 0;
    const g = parseInt(sach.substring(2, 4), 16) || 0;
    const muc_hai = parseInt(sach.substring(4, 6), 16) || 0;
    return `rgba(${r}, ${g}, ${muc_hai}, ${do_mo})`;
}

const cac_khoa_xem_truoc_v042_cu = [
    'cai_dat_ten_mien',
    'tu_dong_cuon_trang',
    'tu_dong_vuot_xac_thuc',
    'mau_chu_doc',
    'mau_nen_doc',
    'do_mo_nen_doc'
];

const mau_bo_chon_trang_phu = {
    ten_mien: 'truyenfull.live',
    bo_chon_ten_truyen: 'a.truyen-title, h3.title',
    bo_chon_ten_chuong: 'a.chapter-title',
    bo_chon_noi_dung: '#chapter-c, .chapter-c',
    bo_chon_dieu_huong: '#prev_chap, #next_chap',
    html_mau: ''
};

// === Cấu hình bản xem trước v0.4.2 ===

let bo_nho_xem_truoc_v042 = {};
let ban_va_cho_luu_v042 = null;
let bo_hen_luu_v042 = null;

// Đọc gói xem trước v0.4.2 và dọn khóa rời cũ
function doc_xem_truoc_v042(xu_ly) {
    if (typeof chrome === 'undefined' || !chrome.storage || !chrome.storage.local) return;
    const cac_khoa = ['xem_truoc_v042', ...cac_khoa_xem_truoc_v042_cu];
    chrome.storage.local.get(cac_khoa, (d) => {
        if (chrome.runtime?.lastError) {
            xu_ly({});
            return;
        }
        const du_lieu_nhan = d || {};
        const goc = (du_lieu_nhan.xem_truoc_v042 && typeof du_lieu_nhan.xem_truoc_v042 === 'object' && !Array.isArray(du_lieu_nhan.xem_truoc_v042))
            ? { ...du_lieu_nhan.xem_truoc_v042 }
            : {};
        const khoa_cu_ton_tai = [];
        for (const khoa_muc of cac_khoa_xem_truoc_v042_cu) {
            if (du_lieu_nhan[khoa_muc] !== undefined) khoa_cu_ton_tai.push(khoa_muc);
            if (goc[khoa_muc] === undefined && du_lieu_nhan[khoa_muc] !== undefined) {
                goc[khoa_muc] = du_lieu_nhan[khoa_muc];
            }
        }
        bo_nho_xem_truoc_v042 = goc;
        if (khoa_cu_ton_tai.length > 0) {
            chrome.storage.local.set({ xem_truoc_v042: goc }, () => {
                if (chrome.runtime?.lastError) return;
                chrome.storage.local.remove(khoa_cu_ton_tai);
            });
        }
        xu_ly(goc);
    });
}

// Ghi gói xem trước v0.4.2 kèm gom đợt
function luu_xem_truoc_v042(cap_nhat, tuy_chon = {}) {
    if (typeof chrome === 'undefined' || !chrome.storage || !chrome.storage.local || !cap_nhat || typeof cap_nhat !== 'object') return;

    const hop_nhat_vao = (nen, ban_va) => {
        const ket_qua = { ...nen, ...ban_va };
        if (ban_va.cau_hinh_html_tuy_chinh && typeof ban_va.cau_hinh_html_tuy_chinh === 'object') {
            ket_qua.cau_hinh_html_tuy_chinh = {
                ...(nen.cau_hinh_html_tuy_chinh || {}),
                ...ban_va.cau_hinh_html_tuy_chinh
            };
        }
        return ket_qua;
    };

    bo_nho_xem_truoc_v042 = hop_nhat_vao(bo_nho_xem_truoc_v042, cap_nhat);
    ban_va_cho_luu_v042 = hop_nhat_vao(ban_va_cho_luu_v042 || {}, cap_nhat);

    const thuc_thi_ghi = () => {
        const ban_va_ghi = ban_va_cho_luu_v042;
        ban_va_cho_luu_v042 = null;
        bo_hen_luu_v042 = null;
        if (!ban_va_ghi) return;

        chrome.storage.local.get(['xem_truoc_v042'], (d) => {
            if (chrome.runtime?.lastError) return;
            const hien_tai = (d && d.xem_truoc_v042 && typeof d.xem_truoc_v042 === 'object' && !Array.isArray(d.xem_truoc_v042))
                ? { ...d.xem_truoc_v042 }
                : {};
            const hop_nhat = hop_nhat_vao(hien_tai, ban_va_ghi);
            bo_nho_xem_truoc_v042 = hop_nhat;
            chrome.storage.local.set({ xem_truoc_v042: hop_nhat }, () => {
                if (chrome.runtime?.lastError) return;
                chrome.storage.local.remove(cac_khoa_xem_truoc_v042_cu);
                if (chrome.storage.sync) {
                    chrome.storage.sync.remove(cac_khoa_xem_truoc_v042_cu);
                }
            });
        });
    };

    if (bo_hen_luu_v042) {
        clearTimeout(bo_hen_luu_v042);
        bo_hen_luu_v042 = null;
    }

    if (tuy_chon && tuy_chon.ngay_lap_tuc) {
        thuc_thi_ghi();
    } else {
        bo_hen_luu_v042 = setTimeout(thuc_thi_ghi, 250);
    }
}

// Cập nhật khung cấu hình bóc tách HTML theo tên miền
function cap_nhat_khung_html_tuy_chinh(gia_tri, du_lieu_xem_truoc) {
    const khung = document.getElementById('khung-cau-hinh-ten-mien-khac');
    if (!khung) return;

    const tieu_de = document.getElementById('tieu-de-cau-hinh-ten-mien-khac');
    const o_mien_khac = document.getElementById('o-url-ten-mien-khac');
    const o_ten_truyen = document.getElementById('bo-chon-html-ten-truyen');
    const o_ten_chuong = document.getElementById('bo-chon-html-ten-chuong');
    const o_noi_dung = document.getElementById('bo-chon-html-noi-dung');
    const o_dieu_huong = document.getElementById('bo-chon-html-dieu-huong');
    const o_html_mau = document.getElementById('mau-html-tho');

    const ten_sach = String(gia_tri || '').trim().toLowerCase();
    if (!ten_sach || ten_sach === 'sangtacviet.com') {
        khung.style.display = 'none';
        return;
    }

    khung.style.display = 'flex';
    const la_trang_phu = ten_sach === 'truyenfull.live';
    const nguon_cau_hinh = la_trang_phu
        ? mau_bo_chon_trang_phu
        : ((du_lieu_xem_truoc && du_lieu_xem_truoc.cau_hinh_html_tuy_chinh && typeof du_lieu_xem_truoc.cau_hinh_html_tuy_chinh === 'object')
            ? du_lieu_xem_truoc.cau_hinh_html_tuy_chinh
            : {});

    if (tieu_de) {
        tieu_de.textContent = la_trang_phu
            ? 'Bộ chọn tham chiếu cho truyenfull.live (Sườn v0.4.2)'
            : 'Cấu hình bóc tách HTML trang web khác (Sườn v0.4.2)';
    }
    if (o_mien_khac) {
        o_mien_khac.value = la_trang_phu ? mau_bo_chon_trang_phu.ten_mien : (nguon_cau_hinh.ten_mien || (ten_sach !== 'khac' ? ten_sach : ''));
        o_mien_khac.readOnly = la_trang_phu;
    }
    if (o_ten_truyen) {
        o_ten_truyen.value = nguon_cau_hinh.bo_chon_ten_truyen || '';
        o_ten_truyen.readOnly = la_trang_phu;
    }
    if (o_ten_chuong) {
        o_ten_chuong.value = nguon_cau_hinh.bo_chon_ten_chuong || '';
        o_ten_chuong.readOnly = la_trang_phu;
    }
    if (o_noi_dung) {
        o_noi_dung.value = nguon_cau_hinh.bo_chon_noi_dung || '';
        o_noi_dung.readOnly = la_trang_phu;
    }
    if (o_dieu_huong) {
        o_dieu_huong.value = nguon_cau_hinh.bo_chon_dieu_huong || '';
        o_dieu_huong.readOnly = la_trang_phu;
    }
    if (o_html_mau) {
        o_html_mau.value = la_trang_phu ? '' : (nguon_cau_hinh.html_mau || '');
        o_html_mau.readOnly = la_trang_phu;
    }
}

// === Tên miền và cấu hình HTML ngoài ===

function khoi_tao_cai_dat_ten_mien(du_lieu_xem_truoc_san = null) {
    const o_nhap_ten_mien = document.getElementById('ten-mien-nhap-lieu');
    const nut_mo_danh_sach = document.getElementById('ten-mien-danh-sach-tha-kich-hoat');
    const trinh_don_tuy_chon = document.getElementById('ten-mien-tuy-chon-trinh-don');
    const boc_ket_hop = document.getElementById('ten-mien-ket-hop-boc');
    if (!o_nhap_ten_mien || !trinh_don_tuy_chon) return;

    const cac_muc_chon = trinh_don_tuy_chon.querySelectorAll('.ten-mien-tuy-chon-muc');
    const cac_truong_html_khac = [
        document.getElementById('o-url-ten-mien-khac'),
        document.getElementById('bo-chon-html-ten-truyen'),
        document.getElementById('bo-chon-html-ten-chuong'),
        document.getElementById('bo-chon-html-noi-dung'),
        document.getElementById('bo-chon-html-dieu-huong'),
        document.getElementById('mau-html-tho')
    ].filter(Boolean);

    const dong_trinh_don = () => trinh_don_tuy_chon.classList.remove('hien');
    const mo_trinh_don = () => {
        if (o_nhap_ten_mien.disabled) return;
        trinh_don_tuy_chon.classList.add('hien');
    };

    // Đánh dấu mục tên miền đang chọn trong dropdown
    function cap_nhat_muc_duoc_chon(gia_tri) {
        cac_muc_chon.forEach(phan_tu_muc => {
            if (phan_tu_muc.getAttribute('data-gia-tri-muc') === gia_tri) {
                phan_tu_muc.classList.add('da-chon');
            } else {
                phan_tu_muc.classList.remove('da-chon');
            }
        });
    }

    const ap_dung_du_lieu_ten_mien = (du_lieu) => {
        const gia_tri = (du_lieu && du_lieu.cai_dat_ten_mien) || 'sangtacviet.com';
        o_nhap_ten_mien.value = gia_tri;
        cap_nhat_muc_duoc_chon(gia_tri);
        cap_nhat_khung_html_tuy_chinh(gia_tri, du_lieu);
    };

    if (du_lieu_xem_truoc_san && typeof du_lieu_xem_truoc_san === 'object') {
        ap_dung_du_lieu_ten_mien(du_lieu_xem_truoc_san);
    } else {
        doc_xem_truoc_v042(ap_dung_du_lieu_ten_mien);
    }

    // Lưu tên miền trang truyện được chọn khi xem trước
    function luu_ten_mien(gia_tri) {
        if (o_nhap_ten_mien.disabled) return;
        const gia_tri_sach = gia_tri.trim().toLowerCase();
        luu_xem_truoc_v042({ cai_dat_ten_mien: gia_tri_sach });
    }

    // Lưu các selector HTML tùy chỉnh cho tên miền khác
    function luu_cau_hinh_html_khac() {
        if (o_nhap_ten_mien.disabled || o_nhap_ten_mien.value.trim().toLowerCase() === 'truyenfull.live') return;
        luu_xem_truoc_v042({
            cau_hinh_html_tuy_chinh: {
                ten_mien: (document.getElementById('o-url-ten-mien-khac')?.value || '').trim().toLowerCase(),
                bo_chon_ten_truyen: (document.getElementById('bo-chon-html-ten-truyen')?.value || '').trim(),
                bo_chon_ten_chuong: (document.getElementById('bo-chon-html-ten-chuong')?.value || '').trim(),
                bo_chon_noi_dung: (document.getElementById('bo-chon-html-noi-dung')?.value || '').trim(),
                bo_chon_dieu_huong: (document.getElementById('bo-chon-html-dieu-huong')?.value || '').trim(),
                html_mau: document.getElementById('mau-html-tho')?.value || ''
            }
        });
    }

    cac_truong_html_khac.forEach(truong => {
        truong.addEventListener('input', () => {
            if (truong.disabled || truong.readOnly) return;
            luu_cau_hinh_html_khac();
        });
    });

    if (nut_mo_danh_sach) {
        nut_mo_danh_sach.addEventListener('click', (e) => {
            e.stopPropagation();
            if (nut_mo_danh_sach.disabled || o_nhap_ten_mien.disabled) return;
            trinh_don_tuy_chon.classList.toggle('hien');
        });
    }

    o_nhap_ten_mien.addEventListener('focus', () => mo_trinh_don());

    // Lọc danh sách khi gõ
    o_nhap_ten_mien.addEventListener('input', () => {
        if (o_nhap_ten_mien.disabled) return;
        const tu_khoa = o_nhap_ten_mien.value.trim().toLowerCase();
        mo_trinh_don();
        cac_muc_chon.forEach(phan_tu_muc => {
            const ten = phan_tu_muc.getAttribute('data-gia-tri-muc').toLowerCase();
            if (ten.includes(tu_khoa)) {
                phan_tu_muc.style.display = 'flex';
            } else {
                phan_tu_muc.style.display = 'none';
            }
        });

        const tieu_de_nhom = trinh_don_tuy_chon.querySelectorAll('.ten-mien-nhom-tieu-de');
        tieu_de_nhom.forEach(nhom => {
            if (tu_khoa) {
                let co_muc_hien = false;
                let tiep_theo = nhom.nextElementSibling;
                while (tiep_theo && !tiep_theo.classList.contains('ten-mien-nhom-tieu-de')) {
                    if (tiep_theo.style.display !== 'none') co_muc_hien = true;
                    tiep_theo = tiep_theo.nextElementSibling;
                }
                nhom.style.display = co_muc_hien ? 'block' : 'none';
            } else {
                nhom.style.display = 'block';
            }
        });

        cap_nhat_khung_html_tuy_chinh(o_nhap_ten_mien.value, bo_nho_xem_truoc_v042);
        luu_ten_mien(o_nhap_ten_mien.value);
    });

    // Chọn tên miền
    cac_muc_chon.forEach(phan_tu_muc => {
        phan_tu_muc.addEventListener('click', () => {
            if (o_nhap_ten_mien.disabled) return;
            const gia_tri = phan_tu_muc.getAttribute('data-gia-tri-muc');
            o_nhap_ten_mien.value = gia_tri;
            cap_nhat_muc_duoc_chon(gia_tri);
            cap_nhat_khung_html_tuy_chinh(gia_tri, bo_nho_xem_truoc_v042);
            luu_ten_mien(gia_tri);
            dong_trinh_don();
        });
    });

    // Đóng danh sách khi bấm ra ngoài
    document.addEventListener('click', (e) => {
        if (boc_ket_hop && !boc_ket_hop.contains(e.target)) {
            dong_trinh_don();
        }
    });
}

// === Tùy biến màu sắc khi đọc ===

function khoi_tao_tuy_bien_mau_sac(du_lieu_xem_truoc_san = null) {
    const bo_chon_mau_chu = document.getElementById('cai-dat-van-ban-mau');
    const nhap_lieu_hex_chu = document.getElementById('cai-dat-van-ban-mau-hex');
    const o_mau_chu = document.getElementById('o-mau-van-ban-boc');

    const bo_chon_mau_nen = document.getElementById('cai-dat-nen-mau');
    const nhap_lieu_hex_nen = document.getElementById('cai-dat-nen-mau-hex');
    const thanh_truot_do_mo = document.getElementById('cai-dat-nen-do-mo');
    const nhan_do_mo = document.getElementById('nen-do-mo-nhan');
    const o_mau_nen = document.getElementById('o-mau-nen-boc');

    const cau_xem_truoc = document.getElementById('xem-truoc-hoat-dong-cau');
    const nut_dat_lai = document.getElementById('nut-dat-lai-xem-truoc');

    if (!bo_chon_mau_chu || !cau_xem_truoc) return;

    // Cập nhật khung xem trước thẻ cá nhân hóa và lưu màu
    function cap_nhat_xem_truoc(luu_tru = true) {
        const mau_chu = bo_chon_mau_chu.value || '#e8a045';
        const mau_nen = bo_chon_mau_nen.value || '#e8a045';
        const do_mo_gia_tri = parseInt(thanh_truot_do_mo.value, 10) || 15;
        const do_mo_ty_le = do_mo_gia_tri / 100;

        cau_xem_truoc.style.color = mau_chu;
        cau_xem_truoc.style.backgroundColor = chuyen_hex_sang_mau(mau_nen, do_mo_ty_le);

        if (nhap_lieu_hex_chu) nhap_lieu_hex_chu.value = mau_chu.toUpperCase();
        if (o_mau_chu) o_mau_chu.style.backgroundColor = mau_chu;

        if (nhap_lieu_hex_nen) nhap_lieu_hex_nen.value = mau_nen.toUpperCase();
        if (o_mau_nen) o_mau_nen.style.backgroundColor = mau_nen;
        if (nhan_do_mo) nhan_do_mo.textContent = do_mo_gia_tri + '%';

        if (luu_tru && !bo_chon_mau_chu.disabled) {
            luu_xem_truoc_v042({
                mau_chu_doc: mau_chu,
                mau_nen_doc: mau_nen,
                do_mo_nen_doc: do_mo_gia_tri
            });
        }
    }

    // Nạp màu đã lưu từ gói xem trước
    const ap_dung_du_lieu_mau_sac = (du_lieu) => {
        if (du_lieu) {
            if (du_lieu.mau_chu_doc) bo_chon_mau_chu.value = du_lieu.mau_chu_doc;
            if (du_lieu.mau_nen_doc) bo_chon_mau_nen.value = du_lieu.mau_nen_doc;
            if (typeof du_lieu.do_mo_nen_doc === 'number') thanh_truot_do_mo.value = du_lieu.do_mo_nen_doc;
            cap_nhat_xem_truoc(false);
        }
    };

    if (du_lieu_xem_truoc_san && typeof du_lieu_xem_truoc_san === 'object') {
        ap_dung_du_lieu_mau_sac(du_lieu_xem_truoc_san);
    } else {
        doc_xem_truoc_v042(ap_dung_du_lieu_mau_sac);
    }

    // Màu chữ: input đổi UI, change mới lưu
    bo_chon_mau_chu.addEventListener('input', () => cap_nhat_xem_truoc(false));
    bo_chon_mau_chu.addEventListener('change', () => cap_nhat_xem_truoc(true));
    if (nhap_lieu_hex_chu) {
        nhap_lieu_hex_chu.addEventListener('change', () => {
            if (bo_chon_mau_chu.disabled) return;
            let gia_tri_chon = nhap_lieu_hex_chu.value.trim();
            if (!gia_tri_chon.startsWith('#')) gia_tri_chon = '#' + gia_tri_chon;
            if (/^#[0-9A-Fa-f]{6}$/.test(gia_tri_chon)) {
                bo_chon_mau_chu.value = gia_tri_chon;
                cap_nhat_xem_truoc(true);
            }
        });
    }

    // Màu nền và độ mờ: tách xem trước và lưu
    bo_chon_mau_nen.addEventListener('input', () => cap_nhat_xem_truoc(false));
    bo_chon_mau_nen.addEventListener('change', () => cap_nhat_xem_truoc(true));
    if (nhap_lieu_hex_nen) {
        nhap_lieu_hex_nen.addEventListener('change', () => {
            if (bo_chon_mau_nen.disabled) return;
            let gia_tri_chon = nhap_lieu_hex_nen.value.trim();
            if (!gia_tri_chon.startsWith('#')) gia_tri_chon = '#' + gia_tri_chon;
            if (/^#[0-9A-Fa-f]{6}$/.test(gia_tri_chon)) {
                bo_chon_mau_nen.value = gia_tri_chon;
                cap_nhat_xem_truoc(true);
            }
        });
    }
    if (thanh_truot_do_mo) {
        thanh_truot_do_mo.addEventListener('input', () => cap_nhat_xem_truoc(false));
        thanh_truot_do_mo.addEventListener('change', () => cap_nhat_xem_truoc(true));
    }

    // Bảng màu chữ có sẵn
    document.querySelectorAll('#van-ban-mau-cac-mau-san .mau-san-dau-cham').forEach(dot => {
        dot.addEventListener('click', () => {
            if (dot.disabled || bo_chon_mau_chu.disabled) return;
            document.querySelectorAll('#van-ban-mau-cac-mau-san .mau-san-dau-cham').forEach(d => d.classList.remove('hoat-dong'));
            dot.classList.add('hoat-dong');
            bo_chon_mau_chu.value = dot.getAttribute('data-mau');
            cap_nhat_xem_truoc(true);
        });
    });

    // Bảng màu nền có sẵn
    document.querySelectorAll('#nen-mau-cac-mau-san .mau-san-dau-cham').forEach(dot => {
        dot.addEventListener('click', () => {
            if (dot.disabled || bo_chon_mau_nen.disabled) return;
            document.querySelectorAll('#nen-mau-cac-mau-san .mau-san-dau-cham').forEach(d => d.classList.remove('hoat-dong'));
            dot.classList.add('hoat-dong');
            bo_chon_mau_nen.value = dot.getAttribute('data-mau');
            cap_nhat_xem_truoc(true);
        });
    });

    // Đặt lại màu chuẩn
    if (nut_dat_lai) {
        nut_dat_lai.addEventListener('click', () => {
            if (nut_dat_lai.disabled) return;
            bo_chon_mau_chu.value = '#e8a045';
            bo_chon_mau_nen.value = '#e8a045';
            thanh_truot_do_mo.value = 15;
            cap_nhat_xem_truoc(true);
        });
    }

    cap_nhat_xem_truoc(false);
}

// === Tự động hóa khi đọc truyện ===

function khoi_tao_chuyen_doi_tu_dong(du_lieu_xem_truoc_san = null) {
    const nut_cuon_trang = document.getElementById('cai-dat-tu-dong-cuon');
    const nut_xac_thuc = document.getElementById('cai-dat-tu-dong-xac-thuc');

    const ap_dung_du_lieu_tu_dong = (du_lieu) => {
        if (du_lieu) {
            if (nut_cuon_trang) {
                nut_cuon_trang.checked = giai_ma_co_hieu(du_lieu.tu_dong_cuon_trang, true);
            }
            if (nut_xac_thuc) {
                nut_xac_thuc.checked = giai_ma_co_hieu(du_lieu.tu_dong_vuot_xac_thuc, false);
            }
        }
    };

    if (du_lieu_xem_truoc_san && typeof du_lieu_xem_truoc_san === 'object') {
        ap_dung_du_lieu_tu_dong(du_lieu_xem_truoc_san);
    } else {
        doc_xem_truoc_v042(ap_dung_du_lieu_tu_dong);
    }

    if (nut_cuon_trang) {
        nut_cuon_trang.addEventListener('change', () => {
            if (nut_cuon_trang.disabled) return;
            luu_xem_truoc_v042({ tu_dong_cuon_trang: nut_cuon_trang.checked });
        });
    }

    if (nut_xac_thuc) {
        nut_xac_thuc.addEventListener('change', () => {
            if (nut_xac_thuc.disabled) return;
            luu_xem_truoc_v042({ tu_dong_vuot_xac_thuc: nut_xac_thuc.checked });
        });
    }
}

// === Sao lưu và khôi phục dữ liệu ===

function khoi_tao_nhap_xuat_cai_dat() {
    const nut_xuat = document.getElementById('nut-xuat-cai-dat');
    const nut_nhap = document.getElementById('nut-nhap-cai-dat');
    const the_chon_tep = document.getElementById('nhap-lieu-nhap-cai-dat-tep');
    const thong_bao = document.getElementById('cai-dat-toast-tin-nhan');
    let dong_ho_an_thong_bao = null;

    // Hiển thị toast thông báo kết quả nhập xuất dữ liệu
    function hien_thong_bao(noi_dung, loai = 'success') {
        if (!thong_bao) return;
        thong_bao.textContent = noi_dung;
        const lop_loai = (loai === 'error' || loai === 'loi') ? 'loi' : ((loai === 'warning' || loai === 'canh-bao') ? 'canh-bao' : ((loai === 'info' || loai === 'thong-tin') ? 'thong-tin' : 'thanh-cong'));
        thong_bao.className = `cai-dat-toast-tin-nhan ${lop_loai}`;
        thong_bao.style.display = 'block';
        if (dong_ho_an_thong_bao) clearTimeout(dong_ho_an_thong_bao);
        dong_ho_an_thong_bao = setTimeout(() => {
            thong_bao.style.display = 'none';
            dong_ho_an_thong_bao = null;
        }, 3500);
    }

    // Xuất dữ liệu sao lưu
    if (nut_xuat) {
        nut_xuat.addEventListener('click', () => {
            if (nut_xuat.disabled) return;
            if (typeof chrome === 'undefined' || !chrome.storage) {
                hien_thong_bao('Không thể truy cập bộ nhớ tiện ích', 'error');
                return;
            }

            chrome.storage.local.get(null, ban_cuc_bo => {
                if (chrome.runtime?.lastError) {
                    hien_thong_bao('Không thể đọc dữ liệu nội bộ để xuất!', 'error');
                    return;
                }
                const xuat_voi_dong_bo = async (ban_dong_bo) => {
                    try {
                        const phien_ban = (typeof chrome !== 'undefined' && chrome.runtime?.getManifest)
                            ? chrome.runtime.getManifest().version
                            : '0.4.1';
                        const du_lieu_xuat = tao_goi_du_lieu_xuat(ban_cuc_bo || {}, ban_dong_bo || {}, phien_ban);
                        await tai_xuong_json(
                            du_lieu_xuat,
                            `DocTruyenSTV_Backup_${new Date().toISOString().slice(0, 10)}.json`
                        );
                        hien_thong_bao('Đã xuất toàn bộ dữ liệu sao lưu thành công!', 'success');
                    } catch (loi) {
                        hien_thong_bao('Không thể xuất tệp sao lưu!', 'error');
                    }
                };
                if (chrome.storage.sync) {
                    chrome.storage.sync.get(null, ban_dong_bo => {
                        if (chrome.runtime?.lastError) {
                            hien_thong_bao('Không thể đọc dữ liệu đồng bộ để xuất!', 'error');
                            return;
                        }
                        xuat_voi_dong_bo(ban_dong_bo);
                    });
                } else {
                    xuat_voi_dong_bo({});
                }
            });
        });
    }

    // Nhập dữ liệu sao lưu
    if (nut_nhap && the_chon_tep) {
        nut_nhap.addEventListener('click', () => {
            if (nut_nhap.disabled) return;
            the_chon_tep.value = '';
            the_chon_tep.click();
        });

        the_chon_tep.addEventListener('change', (e) => {
            if (nut_nhap.disabled) return;
            const tep = e.target.files?.[0];
            if (!tep) return;

            const trinh_doc = new FileReader();
            trinh_doc.onload = async (su_kien) => {
                try {
                    const du_lieu = JSON.parse(su_kien.target.result);
                    if (typeof du_lieu !== 'object' || du_lieu === null || Array.isArray(du_lieu)) {
                        throw new Error('File không hợp lệ');
                    }

                    const ket_qua_chuyen_doi = chuyen_doi_du_lieu_nhap(du_lieu);
                    if (Array.isArray(ket_qua_chuyen_doi.cac_muc_loi) && ket_qua_chuyen_doi.cac_muc_loi.length > 0) {
                        hien_thong_bao(`Từ chối nhập vì sai kiểu dữ liệu ở: ${ket_qua_chuyen_doi.cac_muc_loi.join(', ')}`, 'error');
                        return;
                    }
                    const cuc_bo_sach = ket_qua_chuyen_doi.local || {};
                    const dong_bo_sach = ket_qua_chuyen_doi.sync || {};

                    if (Object.keys(cuc_bo_sach).length === 0 && Object.keys(dong_bo_sach).length === 0) {
                        throw new Error('Không có dữ liệu hợp lệ');
                    }

                    await ghi_de_du_lieu_nhap(cuc_bo_sach, dong_bo_sach, {
                        xoa_khoa_dong_bo_thieu: true,
                        xoa_tu_dien_neu_thieu: true,
                        xoa_danh_sach_rong_neu_thieu: true
                    });

                    const chu_de_nhap = giai_ma_chu_de(dong_bo_sach.giao_dien_chu_de);
                    ap_dung_chu_de(chu_de_nhap || (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'));

                    // Nạp lại UI xem trước v0.4.2 sau khi nhập
                    const xem_truoc_nhap = (cuc_bo_sach.xem_truoc_v042 && typeof cuc_bo_sach.xem_truoc_v042 === 'object' && !Array.isArray(cuc_bo_sach.xem_truoc_v042))
                        ? cuc_bo_sach.xem_truoc_v042
                        : {};
                    bo_nho_xem_truoc_v042 = xem_truoc_nhap;
                    const ten_mien_nhap = xem_truoc_nhap.cai_dat_ten_mien || cuc_bo_sach.cai_dat_ten_mien || 'sangtacviet.com';
                    const o_mien = document.getElementById('ten-mien-nhap-lieu');
                    if (o_mien) o_mien.value = ten_mien_nhap;
                    document.querySelectorAll('#ten-mien-tuy-chon-trinh-don .ten-mien-tuy-chon-muc').forEach(phan_tu_muc => {
                        phan_tu_muc.classList.toggle('da-chon', phan_tu_muc.getAttribute('data-gia-tri-muc') === ten_mien_nhap);
                    });
                    cap_nhat_khung_html_tuy_chinh(ten_mien_nhap, xem_truoc_nhap);

                    const cuon_nhap = xem_truoc_nhap.tu_dong_cuon_trang !== undefined ? xem_truoc_nhap.tu_dong_cuon_trang : cuc_bo_sach.tu_dong_cuon_trang;
                    const vuot_ma_nhap = xem_truoc_nhap.tu_dong_vuot_xac_thuc !== undefined ? xem_truoc_nhap.tu_dong_vuot_xac_thuc : cuc_bo_sach.tu_dong_vuot_xac_thuc;
                    const nut_cuon = document.getElementById('cai-dat-tu-dong-cuon');
                    if (nut_cuon) nut_cuon.checked = giai_ma_co_hieu(cuon_nhap, true);
                    const nut_cap = document.getElementById('cai-dat-tu-dong-xac-thuc');
                    if (nut_cap) nut_cap.checked = giai_ma_co_hieu(vuot_ma_nhap, false);

                    const bo_chon_mau_chu = document.getElementById('cai-dat-van-ban-mau');
                    if (bo_chon_mau_chu) bo_chon_mau_chu.value = xem_truoc_nhap.mau_chu_doc || cuc_bo_sach.mau_chu_doc || '#e8a045';
                    const bo_chon_mau_nen = document.getElementById('cai-dat-nen-mau');
                    if (bo_chon_mau_nen) bo_chon_mau_nen.value = xem_truoc_nhap.mau_nen_doc || cuc_bo_sach.mau_nen_doc || '#e8a045';
                    const so_luong_mo = document.getElementById('cai-dat-nen-do-mo');
                    const do_mo_nhap = xem_truoc_nhap.do_mo_nen_doc !== undefined ? xem_truoc_nhap.do_mo_nen_doc : cuc_bo_sach.do_mo_nen_doc;
                    if (so_luong_mo) so_luong_mo.value = typeof do_mo_nhap === 'number' ? do_mo_nhap : 15;

                    // Làm mới UI xem trước khi đổi độ mờ
                    if (bo_chon_mau_chu) bo_chon_mau_chu.dispatchEvent(new Event('input'));

                    hien_thong_bao('Đã phục hồi toàn bộ dữ liệu tiện ích thành công!', 'success');
                } catch (loi) {
                    const thong_diep = (loi instanceof SyntaxError)
                        ? 'Tệp JSON bị lỗi cú pháp'
                        : (loi?.message || 'Tệp sao lưu không hợp lệ!');
                    hien_thong_bao(thong_diep, 'error');
                }
            };
            trinh_doc.readAsText(tep);
        });
    }
}

// === Lớp phủ xem trước và khởi tạo ===

function khoi_tao_che_do_xem_truoc_v042() {
    const nut_mo_khoa = document.getElementById('nut-mo-khoa-xem-truoc');
    const nut_khoa_lai = document.getElementById('nut-khoa-lai-xem-truoc');
    const lop_phu = document.getElementById('cai-dat-xem-truoc-lop-phu');
    const khung_noi_dung = document.getElementById('cai-dat-noi-dung-boc');

    if (nut_mo_khoa && lop_phu && khung_noi_dung) {
        nut_mo_khoa.addEventListener('click', () => {
            da_mo_khoa_xem_truoc = true;
            lop_phu.classList.add('mo-dan-ra');
            khung_noi_dung.classList.remove('dang-lam-mo');
            setTimeout(() => {
                lop_phu.style.display = 'none';
            }, 350);
        });
    }

    if (nut_khoa_lai && lop_phu && khung_noi_dung) {
        nut_khoa_lai.addEventListener('click', () => {
            da_mo_khoa_xem_truoc = false;
            lop_phu.style.display = 'flex';
            void lop_phu.offsetWidth; // Vẽ lại giao diện
            lop_phu.classList.remove('mo-dan-ra');
            khung_noi_dung.classList.add('dang-lam-mo');
        });
    }
}

// === Kiểm tra giọng Web Speech và tải kích hoạt ===

function khoi_tao_kiem_tra_giong_web() {
    const khung_trang_thai = document.getElementById('trang-thai-giong-web');
    if (!khung_trang_thai) return;

    const nut_tai_giong_an = '<a href="https://github.com/SpaceheroVN/DocTruyenSangTacViet/blob/main/Kich_hoat_giong_An.bat" id="link-tai-kich-hoat-giong-an" target="_blank" rel="noopener noreferrer" class="lien-ket-van-ban" style="color: var(--nguy-hiem); border-bottom-color: var(--nguy-hiem); font-weight: 700;" title="Mở trang GitHub chứa công cụ kích hoạt giọng An">Mở trang GitHub</a>';
    const nhan_dung_trinh_duyet = '<strong style="color: var(--nguy-hiem);">Vui lòng sử dụng Edge</strong>';

    const cap_nhat_bang_giong = () => {
        const mang_giong = (typeof window !== 'undefined' && window.speechSynthesis)
            ? window.speechSynthesis.getVoices()
            : [];
        const co_hoai_my = mang_giong.some(gia_tri_muc => /ho[àa]i\s*my/i.test(String(gia_tri_muc?.name || '')));
        const co_nam_minh = mang_giong.some(gia_tri_muc => /nam\s*minh/i.test(String(gia_tri_muc?.name || '')));
        const co_an = mang_giong.some(gia_tri_muc => /(?:^|\b)(?:microsoft\s*)?an\b.*viet|mstts_v110_vivn_an|^microsoft\s+an(?:\s|$|-)/i.test(String(gia_tri_muc?.name || '')));

        const tao_hang = (ten, gioi_tinh, co_san, html_thieu) => {
            const trang_thai = co_san
                ? '<strong style="color: var(--thanh-cong);">Đã sẵn sàng</strong>'
                : html_thieu;
            return `<tr><td><strong>${ten}</strong></td><td>${gioi_tinh}</td><td>${trang_thai}</td></tr>`;
        };

        khung_trang_thai.innerHTML = `
            <div><strong>Kiểm tra trực tiếp trên trình duyệt của bạn:</strong></div>
            <table class="bang-kiem-tra-giong">
                <thead>
                    <tr>
                        <th>Tên</th>
                        <th>Giới tính</th>
                        <th>Trạng thái</th>
                    </tr>
                </thead>
                <tbody>
                    ${tao_hang('Hoài My', 'Nữ', co_hoai_my, nhan_dung_trinh_duyet)}
                    ${tao_hang('Nam Minh', 'Nam', co_nam_minh, nhan_dung_trinh_duyet)}
                    ${tao_hang('An', 'Nam', co_an, nut_tai_giong_an)}
                </tbody>
            </table>
        `;
    };

    if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.addEventListener('voiceschanged', cap_nhat_bang_giong);
        cap_nhat_bang_giong();
        setTimeout(cap_nhat_bang_giong, 450);
    } else {
        khung_trang_thai.textContent = 'Trình duyệt hiện tại không hỗ trợ Web Speech API.';
    }
}

// Khởi tạo trang khi tải xong
document.addEventListener('DOMContentLoaded', async () => {
    const ket_qua_di_tru = await chuyen_doi_du_lieu_khoi_chay();
    if (ket_qua_di_tru && ket_qua_di_tru.loi) {
        console.warn('[DocTruyenSTV] Lỗi di trú:', ket_qua_di_tru.loi);
    }
    khoi_tao_kiem_tra_giong_web();

    const chu_de_hien_tai = document.documentElement.getAttribute('data-chu-de');
    if (chu_de_hien_tai) ap_dung_chu_de(chu_de_hien_tai);

    const nut_doi_chu_de = document.getElementById('nut-cong-tac-chu-de');
    if (nut_doi_chu_de) {
        nut_doi_chu_de.addEventListener('click', () => {
            const la_dang_sang = document.documentElement.getAttribute('data-chu-de') === 'light';
            const chu_de_moi = la_dang_sang ? 'dark' : 'light';
            ap_dung_chu_de(chu_de_moi);
            ghi_cai_dat_kep({ giao_dien_chu_de: chu_de_moi });
        });
    }

    const danh_sach_nut_tab = document.querySelectorAll('.dieu-huong-muc');
    danh_sach_nut_tab.forEach(nut_tab => {
        nut_tab.addEventListener('click', () => {
            chuyen_tab(nut_tab.getAttribute('data-tab'));
        });
    });

    window.addEventListener('hashchange', kiem_tra_bam_dieu_huong);
    kiem_tra_bam_dieu_huong();

    // Nạp một lần cấu hình xem trước cho 3 nhóm
    khoi_tao_che_do_xem_truoc_v042();
    khoi_tao_nhap_xuat_cai_dat();
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
        doc_xem_truoc_v042((du_lieu_xem_truoc) => {
            khoi_tao_cai_dat_ten_mien(du_lieu_xem_truoc);
            khoi_tao_tuy_bien_mau_sac(du_lieu_xem_truoc);
            khoi_tao_chuyen_doi_tu_dong(du_lieu_xem_truoc);
        });
    } else {
        khoi_tao_cai_dat_ten_mien({});
        khoi_tao_tuy_bien_mau_sac({});
        khoi_tao_chuyen_doi_tu_dong({});
    }
});
