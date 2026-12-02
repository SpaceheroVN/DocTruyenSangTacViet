'use strict';

// Chuyển đổi, nén và đồng bộ lưu trữ DocTruyenSTV_v2

// === Danh mục khóa và hằng số ===

export const phien_ban_chuan = '0.4.1';

export const phien_ban_phan_bo_luu_tru = 7;

// Bảng ánh xạ khóa lưu trữ cũ sang khóa tiếng Việt mới
export const bang_khoa_cu_sang_moi = {
    'speed': 'toc_do',
    'volume': 'am_luong',
    'tudongchuyenchuong': 'tu_dong_chuyen_chuong',
    'doctentruyen': 'doc_ten_truyen',
    'doctenchuong': 'doc_ten_chuong',
    'pauseComma': 'nghi_dau_phay',
    'pauseDot': 'nghi_dau_cham',
    'pausePara': 'nghi_xuong_dong',
    'batphimtat': 'bat_phim_tat',
    'customShortcuts': 'phim_tat_tuy_chinh',
    'customStopConfig': 'cau_hinh_dung_tuy_chinh',
    'stopAfterChapters': 'dung_sau_so_chuong',
    'stopTime': 'thoi_gian_dung',
    'stopRealtimeTarget': 'moc_thoi_gian_dung',
    'maydoc': 'may_doc',
    'voiceIndex': 'chi_so_giong',
    'voiceName': 'ten_giong',
    'thayNhanhWeb': 'thay_nhanh_web',
    'miniPlayerMode': 'che_do_trinh_phat_nho',
    'isMiniPlayerMinimized': 'dang_thu_gon_trinh_phat_nho',
    'mpLeft': 'trinh_phat_nho_trai',
    'mpBottom': 'trinh_phat_nho_duoi',
    'readingList': 'danh_sach_doc',
    'customDict': 'tu_dien_tuy_chinh',
    'customEngines': 'cong_cu_tuy_chinh',
    'azure_key': 'azure_khoa',
    'azure_region': 'azure_vung',
    'gcp_key': 'gcp_khoa',
    'sleepTargetTimestamp': 'moc_hen_gio_ngu',
    'last_active_state': 'trang_thai_hoat_dong_cuoi',
    'tu_dong_vuot_captcha': 'tu_dong_vuot_xac_thuc'
};

export const bang_khoa_moi_sang_cu = Object.fromEntries(
    Object.entries(bang_khoa_cu_sang_moi).map(([khoa_cu, khoa_moi]) => [khoa_moi, khoa_cu])
);

const danh_sach_khoa_cu = Object.keys(bang_khoa_cu_sang_moi);

const bang_phim_tat_cu_sang_moi = {
    'playPause': 'phat_tam_dung',
    'replay': 'phat_lai',
    'prevChap': 'truoc_chuong',
    'nextChap': 'tiep_chuong',
    'volUp': 'am_luong_tang',
    'volDown': 'am_luong_giam',
    'speedUp': 'toc_do_tang',
    'speedDown': 'toc_do_giam',
    'nextSeg': 'tiep_doan',
    'prevSeg': 'truoc_doan'
};

// Khóa cài đặt đồng bộ trên chrome.storage.sync
export const cac_khoa_dong_bo_chuan = [
    'toc_do',
    'am_luong',
    'tu_dong_chuyen_chuong',
    'giao_dien_chu_de',
    'doc_ten_truyen',
    'doc_ten_chuong',
    'nghi_dau_phay',
    'nghi_dau_cham',
    'nghi_xuong_dong',
    'bat_phim_tat',
    'phim_tat_tuy_chinh',
    'cau_hinh_dung_tuy_chinh',
    'dung_sau_so_chuong',
    'thoi_gian_dung',
    'moc_thoi_gian_dung',
    'may_doc',
    'chi_so_giong',
    'ten_giong',
    'thay_nhanh_web',
    'bat_nap_truoc',
    'so_doan_nap_truoc',
    'chia_doan_lon',
    'hien_chuong_thong_bao',
    'che_do_trinh_phat_nho',
    'dang_thu_gon_trinh_phat_nho',
    'trinh_phat_nho_trai',
    'trinh_phat_nho_duoi'
];

export const tap_khoa_dong_bo = new Set(cac_khoa_dong_bo_chuan);

// Khóa chỉ lưu cục bộ, không đồng bộ sync
export const khoa_chi_cuc_bo = [
    'danh_sach_doc',
    'tu_dien_tuy_chinh',
    'cong_cu_tuy_chinh',
    'azure_khoa',
    'azure_vung',
    'gcp_khoa',
    'moc_hen_gio_ngu',
    'trang_thai_hoat_dong_cuoi',
    'stv_tab_dang_phat',
    'moc_thong_bao_da_doc',
    'co_tin_moi_thong_bao',
    'noi_dung_thong_bao_cache',
    'moc_thong_bao_cache',
    'moc_kiem_tra_thong_bao_cuoi',
    'phien_ban_du_lieu',
    'phien_ban_phan_bo_luu_tru',
    'xem_truoc_v042',
    'moc_don_cache_cuoi'
];

// Khóa hợp lệ của bộ nhớ cục bộ storage.local
export const cac_khoa_cuc_bo_chuan = [
    'danh_sach_doc',
    'tu_dien_tuy_chinh',
    'cong_cu_tuy_chinh',
    'azure_khoa',
    'azure_vung',
    'gcp_khoa',
    'moc_thong_bao_da_doc',
    'phien_ban_du_lieu',
    'phien_ban_phan_bo_luu_tru',
    'xem_truoc_v042'
];

export const phim_tat_mac_dinh = {
    phat_tam_dung: 'K',
    phat_lai: 'R',
    truoc_chuong: 'ArrowLeft',
    tiep_chuong: 'ArrowRight',
    am_luong_tang: 'ArrowUp',
    am_luong_giam: 'ArrowDown',
    toc_do_tang: ']',
    toc_do_giam: '[',
    tiep_doan: '.',
    truoc_doan: ','
};

const quy_tac_mac_dinh_so = {
    toc_do: { mac_dinh: 1, nguyen: false },
    am_luong: { mac_dinh: 1, nguyen: false },
    nghi_dau_phay: { mac_dinh: 300, nguyen: true },
    nghi_dau_cham: { mac_dinh: 800, nguyen: true },
    nghi_xuong_dong: { mac_dinh: 1200, nguyen: true },
    chi_so_giong: { mac_dinh: 0, nguyen: true },
    so_doan_nap_truoc: { mac_dinh: 3, nguyen: true, toi_thieu: 1, toi_da: 12 }
};

const tap_co_hieu_mac_dinh_bat = new Set([
    'tu_dong_chuyen_chuong',
    'doc_ten_truyen',
    'doc_ten_chuong',
    'bat_phim_tat',
    'bat_nap_truoc',
    'chia_doan_lon',
    'hien_chuong_thong_bao'
]);

const tap_co_hieu_mac_dinh_tat = new Set([
    'dang_thu_gon_trinh_phat_nho',
    'co_tin_moi_thong_bao'
]);

const khoa_xoa_neu_rong = new Set([
    'ten_giong',
    'azure_khoa',
    'azure_vung',
    'gcp_khoa',
    'moc_thong_bao_cache',
    'moc_thong_bao_da_doc',
    'noi_dung_thong_bao_cache',
    'trinh_phat_nho_trai',
    'trinh_phat_nho_duoi',
    'moc_thoi_gian_dung'
]);

// Kiểm tra nguồn đọc cũ đã ngừng hỗ trợ
export function la_dong_co_ngung_ho_tro(loai_hoac_ma) {
    const chuoi = String(loai_hoac_ma || '').trim().toLowerCase();
    if (!chuoi) return false;
    return /^(?:elevenlabs|fpt|fish)(?:_|$)/.test(chuoi);
}

// === Giải mã và nén khóa lưu trữ ===

export function giai_ma_co_hieu(gia_tri, mac_dinh = false) {
    if (gia_tri === undefined || gia_tri === null) return mac_dinh;
    if (gia_tri === false || gia_tri === 0 || gia_tri === '0' || gia_tri === 'false') return false;
    return Boolean(gia_tri);
}

// Chuẩn hóa giá trị chủ đề sang sáng hoặc tối
export function giai_ma_chu_de(gia_tri) {
    if (gia_tri === 'light' || gia_tri === 'sang' || gia_tri === 1 || gia_tri === '1') return 'light';
    if (gia_tri === 'dark' || gia_tri === 'toi' || gia_tri === 0 || gia_tri === '0') return 'dark';
    return null;
}

// Chuẩn hóa chế độ thay nhanh sang web tạm
export function giai_ma_thay_nhanh_web(gia_tri) {
    if (gia_tri === 2 || gia_tri === '2' || gia_tri === 'extreme' || gia_tri === 'cuc_do') return 'extreme';
    if (gia_tri === 1 || gia_tri === '1' || gia_tri === true || gia_tri === 'true' || gia_tri === 'on' || gia_tri === 'bat') return 'on';
    return 'off';
}

// Chuẩn hóa chế độ điều hướng theo chương hoặc đoạn
export function giai_ma_che_do_nho_trinh_phat(gia_tri) {
    return (gia_tri === 1 || gia_tri === '1' || gia_tri === 'chunk' || gia_tri === 'doan') ? 'chunk' : 'chapter';
}

// Chuyển đổi đối tượng phím tắt về khóa chuẩn
export function chuan_hoa_doi_tuong_phim_tat(gia_tri) {
    if (!gia_tri || typeof gia_tri !== 'object' || Array.isArray(gia_tri)) return {};
    const ket_qua = {};
    for (const [khoa_cu, khoa_moi] of Object.entries(bang_phim_tat_cu_sang_moi)) {
        if (gia_tri[khoa_cu] !== undefined) ket_qua[khoa_moi] = gia_tri[khoa_cu];
    }
    for (const khoa_moi of Object.keys(phim_tat_mac_dinh)) {
        if (gia_tri[khoa_moi] !== undefined) ket_qua[khoa_moi] = gia_tri[khoa_moi];
    }
    return ket_qua;
}

// Chuẩn hóa một điều kiện dừng tùy chỉnh cũ
function chuan_hoa_mot_dieu_kien_dung(dieu_kien_tho) {
    if (!dieu_kien_tho || typeof dieu_kien_tho !== 'object' || Array.isArray(dieu_kien_tho)) return dieu_kien_tho;
    const dieu_kien = { ...dieu_kien_tho };
    if (dieu_kien['minutes'] !== undefined && dieu_kien.phut === undefined) dieu_kien.phut = dieu_kien['minutes'];
    if (dieu_kien['displayTime'] !== undefined && dieu_kien.hien_thi_gio === undefined) dieu_kien.hien_thi_gio = dieu_kien['displayTime'];
    if (dieu_kien['timestamp'] !== undefined && dieu_kien.moc_thoi_gian === undefined) dieu_kien.moc_thoi_gian = dieu_kien['timestamp'];
    delete dieu_kien['minutes'];
    delete dieu_kien['displayTime'];
    delete dieu_kien['timestamp'];
    return dieu_kien;
}

// Chuẩn hóa cấu hình dừng kết hợp trái phải
export function chuan_hoa_cau_hinh_dung(gia_tri) {
    if (!gia_tri || typeof gia_tri !== 'object' || Array.isArray(gia_tri)) return undefined;
    const ket_qua = { ...gia_tri };
    if (ket_qua['operator'] !== undefined && ket_qua.toan_tu === undefined) {
        ket_qua.toan_tu = ket_qua['operator'];
    }
    delete ket_qua['operator'];
    if (ket_qua['left']) ket_qua['left'] = chuan_hoa_mot_dieu_kien_dung(ket_qua['left']);
    if (ket_qua['right']) ket_qua['right'] = chuan_hoa_mot_dieu_kien_dung(ket_qua['right']);
    if (Array.isArray(ket_qua.dieu_kien)) {
        ket_qua.dieu_kien = ket_qua.dieu_kien.map(chuan_hoa_mot_dieu_kien_dung);
    }
    return Object.keys(ket_qua).length > 0 ? ket_qua : undefined;
}

// Hợp nhất phím tắt đã lưu với bộ mặc định
export function giai_ma_phim_tat(gia_tri) {
    if (gia_tri && typeof gia_tri === 'object' && !Array.isArray(gia_tri)) {
        return { ...phim_tat_mac_dinh, ...chuan_hoa_doi_tuong_phim_tat(gia_tri) };
    }
    return { ...phim_tat_mac_dinh };
}

// Nén cờ 0/1 và bỏ giá trị mặc định khi lưu
export function nen_gia_tri_khoa(khoa, gia_tri) {
    if (gia_tri === undefined || gia_tri === null) return undefined;
    if (khoa === 'smartPauses') return undefined;

    if (quy_tac_mac_dinh_so[khoa]) {
        const quy_tac = quy_tac_mac_dinh_so[khoa];
        let so = quy_tac.nguyen ? parseInt(gia_tri, 10) : Number(gia_tri);
        if (!Number.isFinite(so)) return undefined;
        if (quy_tac.toi_thieu !== undefined) so = Math.max(quy_tac.toi_thieu, so);
        if (quy_tac.toi_da !== undefined) so = Math.min(quy_tac.toi_da, so);
        if (so === quy_tac.mac_dinh) return undefined;
        return so;
    }

    if (tap_co_hieu_mac_dinh_bat.has(khoa)) {
        return giai_ma_co_hieu(gia_tri, true) ? undefined : 0;
    }

    if (tap_co_hieu_mac_dinh_tat.has(khoa)) {
        return giai_ma_co_hieu(gia_tri, false) ? 1 : undefined;
    }

    if (khoa === 'giao_dien_chu_de') {
        const cai_dat_tam = giai_ma_chu_de(gia_tri);
        return cai_dat_tam === 'light' ? 1 : (cai_dat_tam === 'dark' ? 0 : undefined);
    }

    if (khoa === 'thay_nhanh_web') {
        const thay_nhanh_tam = giai_ma_thay_nhanh_web(gia_tri);
        return thay_nhanh_tam === 'on' ? 1 : (thay_nhanh_tam === 'extreme' ? 2 : undefined);
    }

    if (khoa === 'che_do_trinh_phat_nho') {
        return giai_ma_che_do_nho_trinh_phat(gia_tri) === 'chunk' ? 1 : undefined;
    }

    if (khoa === 'may_doc') {
        const may_doc_tam = String(gia_tri || '').trim();
        if (!may_doc_tam || may_doc_tam === 'web' || may_doc_tam === 'auto' || la_dong_co_ngung_ho_tro(may_doc_tam)) return undefined;
        return may_doc_tam;
    }

    if (khoa === 'phim_tat_tuy_chinh') {
        if (!gia_tri || typeof gia_tri !== 'object' || Array.isArray(gia_tri)) return undefined;
        const nguon_phim = chuan_hoa_doi_tuong_phim_tat(gia_tri);
        const da_sua = {};
        for (const [ten_phim, phim_mac_dinh] of Object.entries(phim_tat_mac_dinh)) {
            if (nguon_phim[ten_phim] !== undefined && nguon_phim[ten_phim] !== phim_mac_dinh) {
                da_sua[ten_phim] = nguon_phim[ten_phim];
            }
        }
        return Object.keys(da_sua).length > 0 ? da_sua : undefined;
    }

    if (khoa === 'cau_hinh_dung_tuy_chinh') {
        return chuan_hoa_cau_hinh_dung(gia_tri);
    }

    if (khoa === 'dung_sau_so_chuong' || khoa === 'thoi_gian_dung') {
        const so = Number(gia_tri);
        return (Number.isFinite(so) && so > 0) ? so : undefined;
    }

    if (khoa === 'xem_truoc_v042') {
        if (!gia_tri || typeof gia_tri !== 'object' || Array.isArray(gia_tri)) return undefined;
        return Object.keys(gia_tri).length > 0 ? gia_tri : undefined;
    }

    if (khoa === 'danh_sach_doc' || khoa === 'tu_dien_tuy_chinh' || khoa === 'cong_cu_tuy_chinh') {
        return (Array.isArray(gia_tri) && gia_tri.length > 0) ? gia_tri : undefined;
    }

    if (khoa_xoa_neu_rong.has(khoa)) {
        return gia_tri ? gia_tri : undefined;
    }

    return gia_tri;
}

// Nén cả đối tượng dữ liệu lưu trữ theo từng khóa
export function nen_tap_du_lieu(du_lieu_doi_tuong) {
    const du_lieu_ghi = {};
    const khoa_xoa = [];
    if (!du_lieu_doi_tuong || typeof du_lieu_doi_tuong !== 'object') {
        return { du_lieu_ghi, khoa_xoa };
    }
    for (const [khoa, gia_tri] of Object.entries(du_lieu_doi_tuong)) {
        const gia_tri_da_nen = nen_gia_tri_khoa(khoa, gia_tri);
        if (gia_tri_da_nen === undefined) {
            khoa_xoa.push(khoa);
        } else {
            du_lieu_ghi[khoa] = gia_tri_da_nen;
        }
    }
    return { du_lieu_ghi, khoa_xoa };
}

// === Chuẩn hóa truyện và động cơ ===

// So sánh hai chuỗi phiên bản semver
export function so_sanh_phien_ban(phien_ban_1, phien_ban_2) {
    if (!phien_ban_1 && !phien_ban_2) return 0;
    if (!phien_ban_1) return -1;
    if (!phien_ban_2) return 1;
    const phan_1 = String(phien_ban_1).split('.').map(so_phan_tu => parseInt(so_phan_tu, 10) || 0);
    const phan_2 = String(phien_ban_2).split('.').map(so_phan_tu => parseInt(so_phan_tu, 10) || 0);
    const do_dai = Math.max(phan_1.length, phan_2.length);
    for (let i = 0; i < do_dai; i++) {
        const so_1 = phan_1[i] || 0;
        const so_2 = phan_2[i] || 0;
        if (so_1 > so_2) return 1;
        if (so_1 < so_2) return -1;
    }
    return 0;
}

// Chuẩn hóa mục truyện sang cấu trúc nội bộ
export function chuan_hoa_muc_truyen(truyen_tho) {
    if (!truyen_tho || typeof truyen_tho !== 'object') return null;
    const tieu_de = String(truyen_tho.title || truyen_tho.ten_truyen || truyen_tho.tieu_de || '').trim();
    if (!tieu_de) return null;

    let thoi_gian_luu = truyen_tho.ngay_luu || truyen_tho['savedAt'] || truyen_tho['saved_at'] || null;
    let moc_thoi_gian = truyen_tho.moc_thoi_gian || truyen_tho['timestamp'] || null;

    if (!moc_thoi_gian && thoi_gian_luu) {
        const d = new Date(thoi_gian_luu).getTime();
        if (!isNaN(d)) moc_thoi_gian = d;
    }
    if (!moc_thoi_gian) moc_thoi_gian = Date.now();
    if (!thoi_gian_luu) thoi_gian_luu = new Date(moc_thoi_gian).toISOString();

    let chi_so_doan = truyen_tho.doan_chi_so !== undefined
        ? truyen_tho.doan_chi_so
        : (truyen_tho['chunkIndex'] !== undefined
            ? truyen_tho['chunkIndex']
            : (truyen_tho['chunk_index'] !== undefined
                ? truyen_tho['chunk_index']
                : (truyen_tho.doan_dang_doc !== undefined ? truyen_tho.doan_dang_doc : 0)));
    if (chi_so_doan === null || isNaN(chi_so_doan) || chi_so_doan < 0) chi_so_doan = 0;

    let tong_so_doan = truyen_tho.doan_tong !== undefined
        ? truyen_tho.doan_tong
        : (truyen_tho['chunkTotal'] !== undefined
            ? truyen_tho['chunkTotal']
            : (truyen_tho['chunk_total'] !== undefined
                ? truyen_tho['chunk_total']
                : (truyen_tho.tong_so_doan !== undefined ? truyen_tho.tong_so_doan : null)));
    if (tong_so_doan !== null && (isNaN(tong_so_doan) || tong_so_doan < 0)) tong_so_doan = null;

    const ket_qua = {
        title: tieu_de,
        url: truyen_tho.url || truyen_tho.duong_dan || '',
        duong_dan_anh: truyen_tho.duong_dan_anh || truyen_tho['imgUrl'] || truyen_tho['img_url'] || truyen_tho.anh_bia || '',
        chuong: truyen_tho.chuong || truyen_tho['chap'] || truyen_tho.ten_chuong || '',
        ngay_luu: thoi_gian_luu,
        moc_thoi_gian: moc_thoi_gian,
        doan_chi_so: chi_so_doan,
        doan_tong: tong_so_doan
    };
    const tac_gia_tho = truyen_tho.tac_gia || truyen_tho['author'];
    const tac_gia = typeof tac_gia_tho === 'string' ? tac_gia_tho.trim() : '';
    if (tac_gia) ket_qua.tac_gia = tac_gia;
    const thong_ke = truyen_tho.thong_ke || truyen_tho['stats'];
    if (thong_ke && typeof thong_ke === 'object' && !Array.isArray(thong_ke)) {
        const thong_ke_moi = { ...thong_ke };
        if (thong_ke_moi['view'] !== undefined && thong_ke_moi.luot_xem === undefined) {
            thong_ke_moi.luot_xem = thong_ke_moi['view'];
        }
        if (thong_ke_moi['like'] !== undefined && thong_ke_moi.thich === undefined) {
            thong_ke_moi.thich = thong_ke_moi['like'];
        }
        delete thong_ke_moi['view'];
        delete thong_ke_moi['like'];
        ket_qua.thong_ke = thong_ke_moi;
    }
    return ket_qua;
}

// Chuẩn hóa toàn bộ danh sách truyện đọc
export function chuan_hoa_danh_sach_truyen(danh_sach_tho) {
    if (!Array.isArray(danh_sach_tho)) return [];
    const ket_qua = [];
    for (const phan_tu_muc of danh_sach_tho) {
        const muc_chuan = chuan_hoa_muc_truyen(phan_tu_muc);
        if (muc_chuan) ket_qua.push(muc_chuan);
    }
    return ket_qua;
}

const danh_sach_loai_dong_co = [
    'azure', 'gcp', 'gemini', 'zalo', 'vnpt',
    'cartesia', 'viettel', 'vieneu'
];

export const chuoi_kiem_tra_api = 'Xin chào';
export const so_lan_do_toc_do = 1;

// Kiểm tra nguồn giới hạn RPM không hỗ trợ nạp trước
export function la_nguon_khong_nap_truoc(cong_cu, danh_sach_dong_co = []) {
    const ma = String(cong_cu || '').trim().toLowerCase();
    if (!ma || ma === 'web' || ma === 'auto') return false;
    if (ma === 'gemini' || ma.startsWith('gemini_') || ma === 'vnpt' || ma.startsWith('vnpt_')) {
        return true;
    }
    if (Array.isArray(danh_sach_dong_co)) {
        const muc = danh_sach_dong_co.find(e => e && String(e.id || '').toLowerCase() === ma);
        const loai = muc ? String(muc.type || '').trim().toLowerCase() : '';
        if (loai === 'gemini' || loai === 'vnpt') return true;
    }
    return false;
}

// Tính số đoạn nạp trước hợp lệ trong chương hiện tại
export function tinh_so_doan_nap_truoc(bat_nap_truoc, so_doan_cai_dat, cong_cu, chi_so_hien_tai, tong_so_doan, danh_sach_dong_co = []) {
    if (!giai_ma_co_hieu(bat_nap_truoc, true)) return 0;
    const ma = String(cong_cu || '').trim().toLowerCase();
    if (!ma || ma === 'web' || ma === 'auto') return 0;
    if (la_nguon_khong_nap_truoc(ma, danh_sach_dong_co)) return 0;
    const tong = Math.max(0, Math.floor(Number(tong_so_doan) || 0));
    const hien_tai = Math.max(0, Math.floor(Number(chi_so_hien_tai) || 0));
    const con_lai = Math.max(0, tong - 1 - hien_tai);
    if (con_lai <= 0) return 0;
    const so_cai_dat = parseInt(so_doan_cai_dat, 10);
    const khep_kin = Number.isFinite(so_cai_dat) ? Math.max(1, Math.min(12, so_cai_dat)) : 3;
    return Math.min(khep_kin, con_lai);
}

// Quy đổi mức thay nhanh sang mili-giây giới hạn
export function lay_nguong_thay_nhanh_ms(thay_nhanh) {
    if (thay_nhanh === 'extreme' || thay_nhanh === 2 || thay_nhanh === '2' || thay_nhanh === 'cuc_do') {
        return 1000;
    }
    if (thay_nhanh === 'on' || thay_nhanh === true || thay_nhanh === 'true'
        || thay_nhanh === 1 || thay_nhanh === '1' || thay_nhanh === 'bat') {
        return 8000;
    }
    return 0;
}

// Tính độ trễ trung bình và ms/ký tự của API
export function tinh_toc_do_phan_hoi(danh_sach_ms, so_ky_tu = chuoi_kiem_tra_api.length) {
    if (!Array.isArray(danh_sach_ms)) return null;
    const mau_hop_le = danh_sach_ms
        .map((so) => Number(so))
        .filter((so) => Number.isFinite(so) && so > 0);
    if (mau_hop_le.length === 0) return null;

    const tong_ms = mau_hop_le.reduce((tong, muc) => tong + muc, 0);
    const trung_binh = Math.max(1, Math.round(tong_ms / mau_hop_le.length));
    const do_dai = Math.max(1, Number(so_ky_tu) || chuoi_kiem_tra_api.length);
    const ms_ky_tu = Math.max(0.01, Math.round((trung_binh / do_dai) * 100) / 100);
    return {
        thoi_gian_phan_hoi_ms: trung_binh,
        ms_moi_ky_tu: ms_ky_tu,
        so_mau_do: mau_hop_le.length
    };
}

// Cập nhật tốc độ API dần theo đoạn vừa tải xong
export function cap_nhat_toc_do_tu_doan(dong_co, thoi_gian_ms, so_ky_tu) {
    const ms_thuc = Number(thoi_gian_ms);
    const do_dai = Number(so_ky_tu);
    if (!Number.isFinite(ms_thuc) || ms_thuc <= 0 || !Number.isFinite(do_dai) || do_dai <= 0) {
        return null;
    }
    const ms_ky_tu_moi = ms_thuc / do_dai;
    const nen_cu = Number(dong_co?.thoi_gian_phan_hoi_ms) || 0;
    const ms_ky_tu_cu = Number(dong_co?.ms_moi_ky_tu) || 0;
    const so_mau_cu = Number(dong_co?.so_mau_do) || 0;

    if (ms_ky_tu_cu <= 0 || so_mau_cu <= 0) {
        return {
            thoi_gian_phan_hoi_ms: Math.max(1, Math.round(ms_thuc)),
            ms_moi_ky_tu: Math.max(0.01, Math.round(ms_ky_tu_moi * 100) / 100),
            so_mau_do: 1
        };
    }

    const ms_ky_tu_cap_nhat = ms_ky_tu_cu * 0.65 + ms_ky_tu_moi * 0.35;
    const phan_hoi_moi = (nen_cu > 0 && do_dai > 80)
        ? Math.round(nen_cu * 0.85 + Math.min(nen_cu * 2, ms_thuc) * 0.15)
        : Math.round((nen_cu > 0 ? nen_cu * 0.75 + ms_thuc * 0.25 : ms_thuc));

    return {
        thoi_gian_phan_hoi_ms: Math.max(1, phan_hoi_moi),
        ms_moi_ky_tu: Math.max(0.01, Math.round(ms_ky_tu_cap_nhat * 100) / 100),
        so_mau_do: Math.min(999, so_mau_cu + 1)
    };
}

// Ước tính thời gian tải trước khi gọi API
export function uoc_tinh_thoi_gian_tai_ms(dong_co, so_ky_tu) {
    if (!dong_co || typeof dong_co !== 'object') return 0;
    const ms_trung_binh = Number(dong_co.thoi_gian_phan_hoi_ms) || 0;
    const ms_ky_tu = Number(dong_co.ms_moi_ky_tu) || 0;
    const so_mau = Number(dong_co.so_mau_do) || 0;
    const do_dai = Math.max(1, Number(so_ky_tu) || 0);
    if (ms_trung_binh <= 0 && ms_ky_tu <= 0) return 0;

    if (so_mau > so_lan_do_toc_do && ms_ky_tu > 0) {
        return Math.round(Math.max(ms_trung_binh * 0.45, ms_ky_tu * do_dai));
    }
    if (ms_trung_binh > 0) {
        const do_tre_nen = ms_trung_binh * 0.7;
        const do_tre_theo_chu = ((ms_trung_binh * 0.3) / chuoi_kiem_tra_api.length) * do_dai;
        return Math.round(do_tre_nen + do_tre_theo_chu);
    }
    return Math.round(ms_ky_tu * do_dai);
}

// Kiểm tra URL dùng HTTPS hoặc HTTP loopback
export function kiem_tra_url_api_hop_le(url_tho) {
    const chuoi = typeof url_tho === 'string' ? url_tho.trim() : '';
    if (!chuoi) return '';
    try {
        const url_phan_tich = new URL(chuoi);
        const giao_thuc = url_phan_tich.protocol.toLowerCase();
        if (giao_thuc === 'https:') {
            return chuoi;
        }
        if (giao_thuc === 'http:') {
            const may_chu = url_phan_tich.hostname.toLowerCase();
            if (may_chu === 'localhost' || may_chu === '127.0.0.1' || may_chu === '[::1]' || may_chu === '::1') {
                return chuoi;
            }
        }
        return '';
    } catch (loi) {
        return '';
    }
}

// Chuẩn hóa động cơ TTS và gỡ bí danh cũ
export function chuan_hoa_dong_co_tuy_chinh(muc) {
    if (!muc || typeof muc !== 'object' || Array.isArray(muc)) return null;

    const ma = String(muc.id || muc.ma || '').trim();
    const ten = String(muc.name || muc.ten || '').trim();
    const url_chuan = String(muc.url || muc['endpoint'] || muc.duong_dan || '').trim();
    const khoa_api = String(muc.api_khoa || muc['apiKey'] || muc['api_key'] || muc.khoa_api || muc['key'] || '').trim();
    const ma_the_xac_thuc = String(muc.ma_the_xac_thuc || muc['ma_token'] || muc['token_id'] || '').trim();
    const khoa_the_xac_thuc = String(muc.khoa_the_xac_thuc || muc['khoa_token'] || muc['token_key'] || '').trim();
    if (!ma && !ten && !url_chuan && !khoa_api && !ma_the_xac_thuc && !khoa_the_xac_thuc) return null;

    let loai = String(muc.type || muc.loai || '').trim().toLowerCase();
    if (la_dong_co_ngung_ho_tro(loai) || la_dong_co_ngung_ho_tro(ma)) return null;
    if (!loai) {
        const loai_tu_ma = danh_sach_loai_dong_co.find((muc_loai) => ma.startsWith(`${muc_loai}_`));
        if (loai_tu_ma) loai = loai_tu_ma;
        else if (url_chuan || ma.startsWith('khac_') || ma.startsWith('custom_')) loai = 'custom';
    }

    const ket_qua = {};
    if (ma) ket_qua.id = ma;
    if (ten) ket_qua.name = ten;
    if (loai) ket_qua.type = loai;

    const la_dong_co_http = loai !== 'vieneu' && (
        loai === 'custom' || Boolean(url_chuan)
        || muc.mau_noi_dung !== undefined || muc.than_mau !== undefined || muc['bodyTemplate'] !== undefined
        || muc.duong_dan_am_thanh !== undefined || muc.duong_dan_phan_hoi !== undefined || muc['responsePath'] !== undefined || muc['audioPath'] !== undefined
    );

    if (la_dong_co_http) {
        const url_hop_le = kiem_tra_url_api_hop_le(url_chuan);
        const phuong_thuc = String(muc.method || muc.phuong_thuc || 'POST').trim().toUpperCase() || 'POST';
        if (!url_hop_le || (phuong_thuc !== 'GET' && phuong_thuc !== 'POST')) {
            return null;
        }
        ket_qua.url = url_hop_le;
        ket_qua.method = phuong_thuc;

        const tieu_de_tho = muc.headers !== undefined ? muc.headers : muc.tieu_de_http;
        if (tieu_de_tho && typeof tieu_de_tho === 'object' && !Array.isArray(tieu_de_tho)) {
            ket_qua.headers = Object.keys(tieu_de_tho).length > 0 ? JSON.stringify(tieu_de_tho) : '';
        } else {
            ket_qua.headers = typeof tieu_de_tho === 'string' ? tieu_de_tho.trim() : '';
        }

        const mau_tho = muc.mau_noi_dung !== undefined
            ? muc.mau_noi_dung
            : (muc.than_mau !== undefined ? muc.than_mau : muc['bodyTemplate']);
        if (mau_tho && typeof mau_tho === 'object') {
            ket_qua.mau_noi_dung = JSON.stringify(mau_tho);
        } else {
            ket_qua.mau_noi_dung = (mau_tho !== undefined && mau_tho !== null) ? String(mau_tho) : '';
        }

        ket_qua.duong_dan_am_thanh = String(
            muc.duong_dan_am_thanh || muc.duong_dan_phan_hoi || muc['responsePath'] || muc['audioPath'] || ''
        ).trim();
    } else if (url_chuan) {
        if (loai === 'vieneu') {
            const url_hop_le = kiem_tra_url_api_hop_le(url_chuan);
            if (!url_hop_le) return null;
            ket_qua.url = url_hop_le;
        } else {
            ket_qua.url = url_chuan;
        }
    }

    if (khoa_api) ket_qua.api_khoa = khoa_api;
    if (ma_the_xac_thuc) ket_qua.ma_the_xac_thuc = ma_the_xac_thuc;
    if (khoa_the_xac_thuc) ket_qua.khoa_the_xac_thuc = khoa_the_xac_thuc;

    const ma_mo_hinh = String(muc.ma_mo_hinh || muc['ma_model'] || '').trim();
    if (ma_mo_hinh) ket_qua.ma_mo_hinh = ma_mo_hinh;
    const ma_giong = String(muc.ma_giong || '').trim();
    if (ma_giong) ket_qua.ma_giong = ma_giong;

    if (Array.isArray(muc.voices) && muc.voices.length > 0) {
        ket_qua.voices = muc.voices.slice(0, 60).map((g) => {
            if (typeof g === 'string') return { id: g.trim(), ten: g.trim() };
            return { id: String(g.id || '').trim(), ten: String(g.ten || g.name || g.id || '').trim() };
        }).filter((g) => g.id);
    }

    const vung_tho = String(muc.region || muc.vung || '').trim();
    const vung = loai === 'azure' ? vung_tho.toLowerCase().replace(/\s+/g, '') : vung_tho;
    if (vung) ket_qua.region = vung;
    if (muc.da_vuot_han_muc ?? muc['isQuotaExceeded']) ket_qua.da_vuot_han_muc = true;
    const ms_phan_hoi = Number(muc.thoi_gian_phan_hoi_ms);
    if (Number.isFinite(ms_phan_hoi) && ms_phan_hoi > 0) {
        ket_qua.thoi_gian_phan_hoi_ms = Math.round(ms_phan_hoi);
    }
    const ms_ky_tu = Number(muc.ms_moi_ky_tu);
    if (Number.isFinite(ms_ky_tu) && ms_ky_tu > 0) {
        ket_qua.ms_moi_ky_tu = Math.round(ms_ky_tu * 100) / 100;
    }
    const so_mau = Number(muc.so_mau_do);
    if (Number.isFinite(so_mau) && so_mau > 0) {
        ket_qua.so_mau_do = Math.round(so_mau);
    }

    return ket_qua;
}

// === Di trú dữ liệu giữa các phiên bản ===

function doc_gia_tri_uu_tien(nguon_chinh, nguon_phu, khoa) {
    if (nguon_chinh && nguon_chinh[khoa] !== undefined) return nguon_chinh[khoa];
    if (nguon_phu && nguon_phu[khoa] !== undefined) return nguon_phu[khoa];
    const khoa_cu = bang_khoa_moi_sang_cu[khoa];
    if (khoa_cu) {
        if (nguon_chinh && nguon_chinh[khoa_cu] !== undefined) return nguon_chinh[khoa_cu];
        if (nguon_phu && nguon_phu[khoa_cu] !== undefined) return nguon_phu[khoa_cu];
    }
    return undefined;
}

// Chuẩn hóa bản ghi thông tin phụ của truyện
export function chuan_hoa_thong_tin_truyen(thong_tin_tho) {
    if (!thong_tin_tho || typeof thong_tin_tho !== 'object' || Array.isArray(thong_tin_tho)) return null;
    const ket_qua = {
        gia_tri_muc: Number(thong_tin_tho.gia_tri_muc || thong_tin_tho['v']) || 3,
        tac_gia: String(thong_tin_tho.tac_gia || thong_tin_tho['author'] || '').trim(),
        thong_ke: null,
        tham_so: Number(thong_tin_tho.tham_so || thong_tin_tho['ts']) || Date.now()
    };
    const thong_ke_tho = thong_tin_tho.thong_ke || thong_tin_tho['stats'];
    if (thong_ke_tho && typeof thong_ke_tho === 'object' && !Array.isArray(thong_ke_tho)) {
        ket_qua.thong_ke = {
            luot_xem: String(thong_ke_tho.luot_xem || thong_ke_tho['view'] || '').trim(),
            thich: String(thong_ke_tho.thich || thong_ke_tho.luot_thich || thong_ke_tho['like'] || '').trim(),
            status: String(thong_ke_tho.status || '').trim()
        };
    }
    return ket_qua;
}

// Chuẩn hóa trạng thái trang hoạt động gần nhất
export function chuan_hoa_trang_thai_cuoi(trang_thai_tho) {
    if (!trang_thai_tho || typeof trang_thai_tho !== 'object' || Array.isArray(trang_thai_tho)) return undefined;
    const ket_qua = { ...trang_thai_tho };
    if (ket_qua['bookTitle'] !== undefined && ket_qua.truyen_tieu_de === undefined) {
        ket_qua.truyen_tieu_de = ket_qua['bookTitle'];
    }
    if (ket_qua['chapTitle'] !== undefined && ket_qua.chuong_tieu_de === undefined) {
        ket_qua.chuong_tieu_de = ket_qua['chapTitle'];
    }
    if (ket_qua['pageUrl'] !== undefined && ket_qua.trang_url === undefined) {
        ket_qua.trang_url = ket_qua['pageUrl'];
    }
    if (ket_qua['coverUrl'] !== undefined && ket_qua.duong_dan_bia === undefined) {
        ket_qua.duong_dan_bia = ket_qua['coverUrl'];
    }
    if (ket_qua['timestamp'] !== undefined && ket_qua.moc_thoi_gian === undefined) {
        ket_qua.moc_thoi_gian = ket_qua['timestamp'];
    }
    delete ket_qua['bookTitle'];
    delete ket_qua['chapTitle'];
    delete ket_qua['pageUrl'];
    delete ket_qua['coverUrl'];
    delete ket_qua['timestamp'];
    return ket_qua;
}

// Gom khóa xem trước v0.4.2 rời về đối tượng chung
function trich_xuat_xem_truoc_v042(nguon_chinh, nguon_phu) {
    const goc = doc_gia_tri_uu_tien(nguon_chinh, nguon_phu, 'xem_truoc_v042');
    const ket_qua = (goc && typeof goc === 'object' && !Array.isArray(goc)) ? { ...goc } : {};
    if (ket_qua['tu_dong_vuot_captcha'] !== undefined && ket_qua.tu_dong_vuot_xac_thuc === undefined) {
        ket_qua.tu_dong_vuot_xac_thuc = ket_qua['tu_dong_vuot_captcha'];
    }
    delete ket_qua['tu_dong_vuot_captcha'];
    const khoa_xem_truoc = ['cai_dat_ten_mien', 'tu_dong_cuon_trang', 'tu_dong_vuot_xac_thuc', 'mau_chu_doc', 'mau_nen_doc', 'do_mo_nen_doc'];
    for (const khoa_muc of khoa_xem_truoc) {
        if (ket_qua[khoa_muc] !== undefined) continue;
        const gia_tri_tam = doc_gia_tri_uu_tien(nguon_chinh, nguon_phu, khoa_muc);
        if (gia_tri_tam !== undefined) ket_qua[khoa_muc] = gia_tri_tam;
    }
    return Object.keys(ket_qua).length > 0 ? ket_qua : undefined;
}

const bang_anh_xa_gcp_040 = [0, 1, 6, 7, 8, 9, 2, 3, 4, 5];

const bang_ten_giong_gcp = [
    'Neural2 A (Nữ)',
    'Neural2 D (Nam)',
    'Standard A (Nữ)',
    'Standard B (Nam)',
    'Standard C (Nữ)',
    'Standard D (Nam)',
    'Wavenet A (Nữ)',
    'Wavenet B (Nam)',
    'Wavenet C (Nữ)',
    'Wavenet D (Nam)'
];
const tap_ten_giong_gcp = new Set(bang_ten_giong_gcp);

function doc_khoa_tho_truc_tiep(nguon_chinh, nguon_phu, khoa) {
    if (nguon_chinh && nguon_chinh[khoa] !== undefined) return nguon_chinh[khoa];
    if (nguon_phu && nguon_phu[khoa] !== undefined) return nguon_phu[khoa];
    return undefined;
}

function doc_gia_tri_040_uu_tien(nguon_chinh, nguon_phu, khoa_moi) {
    const khoa_cu = bang_khoa_moi_sang_cu[khoa_moi];
    if (khoa_cu) {
        const gia_tri_cu = doc_khoa_tho_truc_tiep(nguon_chinh, nguon_phu, khoa_cu);
        if (gia_tri_cu !== undefined) return gia_tri_cu;
    }
    return doc_gia_tri_uu_tien(nguon_chinh, nguon_phu, khoa_moi);
}

function la_nguon_gcp(may_doc, danh_sach_dong_co) {
    const ma_may_doc = String(may_doc || '').trim();
    if (!ma_may_doc) return false;
    const dong_co_khop = Array.isArray(danh_sach_dong_co)
        ? danh_sach_dong_co.find(muc => muc && String(muc.id) === ma_may_doc)
        : null;
    const loai_dong_co = dong_co_khop ? String(dong_co_khop.type || '').trim().toLowerCase() : '';
    return ma_may_doc === 'gcp' || ma_may_doc.startsWith('gcp_') || loai_dong_co === 'gcp';
}

// Ánh xạ chỉ số giọng v0.4.0 sang v0.4.1 cho GCP
function anh_xa_chi_so_giong_040(chi_so, may_doc, danh_sach_dong_co) {
    const chi_so_so = typeof chi_so === 'number'
        ? chi_so
        : (typeof chi_so === 'string' && /^\d+$/.test(chi_so.trim()) ? Number(chi_so.trim()) : NaN);
    if (!Number.isInteger(chi_so_so) || chi_so_so < 0 || chi_so_so >= bang_anh_xa_gcp_040.length) {
        return chi_so;
    }

    if (!la_nguon_gcp(may_doc, danh_sach_dong_co)) return chi_so;

    return bang_anh_xa_gcp_040[chi_so_so];
}

// Chuẩn hóa cấu hình giọng đọc với ưu tiên khóa v0.4.0 và ánh xạ GCP
function chuan_hoa_giong_doc_040_sang_041(nguon_chinh, nguon_phu) {
    const co_maydoc_040 = doc_khoa_tho_truc_tiep(nguon_chinh, nguon_phu, 'maydoc') !== undefined;
    const co_voice_index_040 = doc_khoa_tho_truc_tiep(nguon_chinh, nguon_phu, 'voiceIndex') !== undefined;
    const co_khoa_giong_040 = co_maydoc_040 || co_voice_index_040;

    const may_doc_tho = co_khoa_giong_040
        ? doc_gia_tri_040_uu_tien(nguon_chinh, nguon_phu, 'may_doc')
        : doc_gia_tri_uu_tien(nguon_chinh, nguon_phu, 'may_doc');

    if (la_dong_co_ngung_ho_tro(may_doc_tho)) {
        return {
            co_khoa_giong_040,
            ngung_ho_tro: true,
            may_doc: undefined,
            chi_so_giong: undefined,
            ten_giong: undefined
        };
    }

    const danh_sach_dong_co = doc_gia_tri_uu_tien(nguon_chinh, nguon_phu, 'cong_cu_tuy_chinh');
    const la_gcp = la_nguon_gcp(may_doc_tho, danh_sach_dong_co);
    const voice_name_040 = doc_khoa_tho_truc_tiep(nguon_chinh, nguon_phu, 'voiceName');
    let ten_giong_tho = co_khoa_giong_040
        ? doc_gia_tri_040_uu_tien(nguon_chinh, nguon_phu, 'ten_giong')
        : doc_gia_tri_uu_tien(nguon_chinh, nguon_phu, 'ten_giong');

    let chi_so_tho;
    if (co_khoa_giong_040) {
        const voice_index_040 = doc_khoa_tho_truc_tiep(nguon_chinh, nguon_phu, 'voiceIndex');
        if (voice_index_040 !== undefined) {
            chi_so_tho = voice_index_040;
        } else if (la_gcp && !tap_ten_giong_gcp.has(String(ten_giong_tho || '').trim())) {
            // Tránh đọc chi_so_giong bị tab STV ghi nhiễu trước khi di trú
            chi_so_tho = 0;
        } else {
            chi_so_tho = doc_gia_tri_uu_tien(nguon_chinh, nguon_phu, 'chi_so_giong');
        }
    } else {
        chi_so_tho = doc_gia_tri_uu_tien(nguon_chinh, nguon_phu, 'chi_so_giong');
    }

    const can_anh_xa_gcp = la_gcp && (co_khoa_giong_040 || !String(ten_giong_tho || '').trim());
    if (can_anh_xa_gcp) {
        const chi_so_goc = chi_so_tho !== undefined ? chi_so_tho : 0;
        const chi_so_da_anh_xa = anh_xa_chi_so_giong_040(chi_so_goc, may_doc_tho, danh_sach_dong_co);
        chi_so_tho = chi_so_da_anh_xa;
        const chi_so_so = typeof chi_so_da_anh_xa === 'number'
            ? chi_so_da_anh_xa
            : (typeof chi_so_da_anh_xa === 'string' && /^\d+$/.test(chi_so_da_anh_xa.trim()) ? Number(chi_so_da_anh_xa.trim()) : NaN);
        const ten_gcp_kiem_tra = String((voice_name_040 !== undefined ? voice_name_040 : ten_giong_tho) || '').trim();
        const co_ten_gcp_hop_le = tap_ten_giong_gcp.has(ten_gcp_kiem_tra);
        if (Number.isInteger(chi_so_so) && chi_so_so >= 0 && chi_so_so < bang_ten_giong_gcp.length && !co_ten_gcp_hop_le) {
            ten_giong_tho = bang_ten_giong_gcp[chi_so_so];
        } else if (co_khoa_giong_040 && !co_ten_gcp_hop_le) {
            ten_giong_tho = undefined;
        }
    }

    return {
        co_khoa_giong_040,
        ngung_ho_tro: false,
        may_doc: nen_gia_tri_khoa('may_doc', may_doc_tho),
        chi_so_giong: nen_gia_tri_khoa('chi_so_giong', chi_so_tho),
        ten_giong: nen_gia_tri_khoa('ten_giong', ten_giong_tho)
    };
}

// Chuẩn hóa và nén các cài đặt phụ khi di trú
function chuan_hoa_cai_dat_bo_sung(ket_qua, nguon_chinh, nguon_phu) {
    const gan_nen = (khoa, gia_tri_tho) => {
        const gia_tri_da_nen = nen_gia_tri_khoa(khoa, gia_tri_tho);
        if (gia_tri_da_nen !== undefined) ket_qua[khoa] = gia_tri_da_nen;
    };

    const ket_qua_giong = chuan_hoa_giong_doc_040_sang_041(nguon_chinh, nguon_phu);
    if (!ket_qua_giong.ngung_ho_tro) {
        for (const khoa of ['may_doc', 'chi_so_giong', 'ten_giong']) {
            if (ket_qua_giong[khoa] !== undefined) ket_qua[khoa] = ket_qua_giong[khoa];
        }
    }

    const khoa_bo_sung = [
        'thay_nhanh_web',
        'bat_nap_truoc',
        'so_doan_nap_truoc',
        'chia_doan_lon',
        'hien_chuong_thong_bao',
        'che_do_trinh_phat_nho',
        'dang_thu_gon_trinh_phat_nho',
        'trinh_phat_nho_trai',
        'trinh_phat_nho_duoi'
    ];
    for (const khoa of khoa_bo_sung) {
        gan_nen(khoa, doc_gia_tri_uu_tien(nguon_chinh, nguon_phu, khoa));
    }
}

// Chuyển đổi cấu hình sync 0.4.0 sang 0.4.1
export function chuyen_doi_dong_bo_040_sang_041(du_lieu_dong_bo_tho, du_lieu_cuc_bo_tho = {}) {
    const nguon = du_lieu_dong_bo_tho && typeof du_lieu_dong_bo_tho === 'object' ? du_lieu_dong_bo_tho : {};
    const nguon_bo_sung = du_lieu_cuc_bo_tho && typeof du_lieu_cuc_bo_tho === 'object' ? du_lieu_cuc_bo_tho : {};
    const ket_qua = {};

    const gan_nen = (khoa, gia_tri_tho) => {
        const gia_tri_da_nen = nen_gia_tri_khoa(khoa, gia_tri_tho);
        if (gia_tri_da_nen !== undefined) ket_qua[khoa] = gia_tri_da_nen;
    };

    const khoa_don = [
        'toc_do',
        'am_luong',
        'tu_dong_chuyen_chuong',
        'doc_ten_truyen',
        'doc_ten_chuong',
        'bat_phim_tat',
        'giao_dien_chu_de',
        'phim_tat_tuy_chinh',
        'cau_hinh_dung_tuy_chinh',
        'dung_sau_so_chuong',
        'thoi_gian_dung',
        'moc_thoi_gian_dung'
    ];
    for (const khoa of khoa_don) {
        gan_nen(khoa, doc_gia_tri_uu_tien(nguon, nguon_bo_sung, khoa));
    }

    // Di trú khoảng nghỉ từ smartPauses bản 0.4.0
    const tho_phay = doc_gia_tri_uu_tien(nguon, nguon_bo_sung, 'nghi_dau_phay');
    const tho_cham = doc_gia_tri_uu_tien(nguon, nguon_bo_sung, 'nghi_dau_cham');
    const tho_doan = doc_gia_tri_uu_tien(nguon, nguon_bo_sung, 'nghi_xuong_dong');
    const tho_thong_minh = doc_gia_tri_uu_tien(nguon, nguon_bo_sung, 'smartPauses');
    const gia_tri_phay = tho_phay !== undefined ? parseInt(tho_phay, 10) : undefined;
    const gia_tri_cham = tho_cham !== undefined ? parseInt(tho_cham, 10) : undefined;
    const gia_tri_doan = tho_doan !== undefined ? parseInt(tho_doan, 10) : undefined;
    const gia_tri_thong_minh = tho_thong_minh !== undefined ? parseInt(tho_thong_minh, 10) : undefined;

    if (gia_tri_phay !== undefined && !isNaN(gia_tri_phay)) {
        gan_nen('nghi_dau_phay', gia_tri_phay);
    } else if (gia_tri_thong_minh !== undefined && !isNaN(gia_tri_thong_minh) && gia_tri_thong_minh <= 500) {
        // Khôi phục dấu phẩy từ smartPauses
        gan_nen('nghi_dau_phay', gia_tri_thong_minh);
    }

    if (gia_tri_cham !== undefined && !isNaN(gia_tri_cham)) {
        gan_nen('nghi_dau_cham', gia_tri_cham);
    }

    if (gia_tri_doan !== undefined && !isNaN(gia_tri_doan)) {
        gan_nen('nghi_xuong_dong', gia_tri_doan);
    } else if (gia_tri_thong_minh !== undefined && !isNaN(gia_tri_thong_minh) && gia_tri_thong_minh > 500) {
        gan_nen('nghi_xuong_dong', gia_tri_thong_minh);
    }

    chuan_hoa_cai_dat_bo_sung(ket_qua, nguon, nguon_bo_sung);

    return ket_qua;
}

// Chuẩn hóa 1 mục từ điển phát âm về cặp [tu_goc, doc_thanh]
function chuan_hoa_muc_tu_dien(muc) {
    if (Array.isArray(muc)) {
        if (muc.length < 2 || typeof muc[0] !== 'string' || muc[0].trim() === '') return null;
        const doc_thanh = muc[1] !== undefined && muc[1] !== null ? String(muc[1]) : '';
        return [muc[0], doc_thanh];
    }
    if (muc && typeof muc === 'object') {
        const tu_goc = muc.tu_goc ?? muc.tuGoc ?? muc.from ?? muc.goc;
        if (typeof tu_goc !== 'string' || tu_goc.trim() === '') return null;
        const doc_thanh_tho = muc.doc_thanh ?? muc.tu_thay_the ?? muc.tuThayThe ?? muc.to ?? muc.thay;
        if (doc_thanh_tho === undefined || doc_thanh_tho === null) return null;
        return [tu_goc, String(doc_thanh_tho)];
    }
    return null;
}

function chuan_hoa_danh_sach_tu_dien(danh_sach_tho) {
    if (!Array.isArray(danh_sach_tho)) return [];
    const ket_qua = [];
    for (const muc of danh_sach_tho) {
        const muc_chuan = chuan_hoa_muc_tu_dien(muc);
        if (muc_chuan) ket_qua.push(muc_chuan);
    }
    return ket_qua;
}

// Chuyển đổi dữ liệu cục bộ 0.4.0 sang 0.4.1
export function chuyen_doi_cuc_bo_040_sang_041(du_lieu_cuc_bo_tho, du_lieu_dong_bo_tho = {}) {
    const nguon = du_lieu_cuc_bo_tho && typeof du_lieu_cuc_bo_tho === 'object' ? du_lieu_cuc_bo_tho : {};
    const nguon_bo_sung = du_lieu_dong_bo_tho && typeof du_lieu_dong_bo_tho === 'object' ? du_lieu_dong_bo_tho : {};
    const ket_qua = {};

    // Chuẩn hóa danh sách truyện nếu không rỗng
    const danh_sach_doc_tho = doc_gia_tri_uu_tien(nguon, nguon_bo_sung, 'danh_sach_doc');
    if (Array.isArray(danh_sach_doc_tho)) {
        const danh_sach_chuan = chuan_hoa_danh_sach_truyen(danh_sach_doc_tho);
        if (danh_sach_chuan.length > 0) ket_qua.danh_sach_doc = danh_sach_chuan;
    }

    // Lưu từ điển vào local nếu không rỗng
    const tu_dien_tho = doc_gia_tri_uu_tien(nguon, nguon_bo_sung, 'tu_dien_tuy_chinh');
    if (Array.isArray(tu_dien_tho)) {
        const tu_dien_sach = chuan_hoa_danh_sach_tu_dien(tu_dien_tho);
        if (tu_dien_sach.length > 0) ket_qua.tu_dien_tuy_chinh = tu_dien_sach;
    }

    // Chuẩn hóa và lưu danh sách động cơ tùy chỉnh
    const dong_co_tho = doc_gia_tri_uu_tien(nguon, nguon_bo_sung, 'cong_cu_tuy_chinh');
    if (Array.isArray(dong_co_tho)) {
        const dong_co_sach = dong_co_tho.map(chuan_hoa_dong_co_tuy_chinh).filter(Boolean);
        if (dong_co_sach.length > 0) ket_qua.cong_cu_tuy_chinh = dong_co_sach;
    }

    // Giữ nguyên các khóa API còn hỗ trợ
    const khoa_azure = doc_gia_tri_uu_tien(nguon, nguon_bo_sung, 'azure_khoa');
    const vung_azure = doc_gia_tri_uu_tien(nguon, nguon_bo_sung, 'azure_vung');
    const khoa_gcp = doc_gia_tri_uu_tien(nguon, nguon_bo_sung, 'gcp_khoa');
    if (khoa_azure) ket_qua.azure_khoa = khoa_azure;
    if (vung_azure) ket_qua.azure_vung = vung_azure;
    if (khoa_gcp) ket_qua.gcp_khoa = khoa_gcp;

    const moc_da_doc = doc_gia_tri_uu_tien(nguon, nguon_bo_sung, 'moc_thong_bao_da_doc');
    if (typeof moc_da_doc === 'string' && moc_da_doc) {
        ket_qua.moc_thong_bao_da_doc = moc_da_doc;
    }

    // Giữ lại gói xem trước v0.4.2 ở local
    const xem_truoc = trich_xuat_xem_truoc_v042(nguon, nguon_bo_sung);
    if (xem_truoc) {
        ket_qua.xem_truoc_v042 = xem_truoc;
    }

    // Đánh dấu phiên bản dữ liệu và phân bổ lưu trữ
    ket_qua.phien_ban_du_lieu = phien_ban_chuan;
    ket_qua.phien_ban_phan_bo_luu_tru = phien_ban_phan_bo_luu_tru;

    return ket_qua;
}

// Bọc chrome.storage.get kiểm tra lastError
function doc_luu_tru_bat_dong_bo(vung_luu, cac_khoa) {
    return new Promise((resolve, reject) => {
        try {
            vung_luu.get(cac_khoa, du_lieu => {
                const loi = (typeof chrome !== 'undefined' && chrome.runtime) ? chrome.runtime.lastError : null;
                if (loi) reject(new Error(loi.message || String(loi)));
                else resolve(du_lieu || {});
            });
        } catch (loi_bat_duoc) {
            reject(loi_bat_duoc);
        }
    });
}

// Bọc chrome.storage kiểm tra lastError
function goi_luu_tru_bat_dong_bo(thuc_thi) {
    return new Promise((resolve, reject) => {
        try {
            thuc_thi(() => {
                const loi = (typeof chrome !== 'undefined' && chrome.runtime) ? chrome.runtime.lastError : null;
                if (loi) reject(new Error(loi.message || String(loi)));
                else resolve();
            });
        } catch (loi_bat_duoc) {
            reject(loi_bat_duoc);
        }
    });
}

// Ghi và xóa đồng bộ hai vùng nhớ tiện ích
function luu_va_don_dep_luu_tru(cuc_bo_ghi, dong_bo_ghi, khoa_xoa_cuc_bo, khoa_xoa_dong_bo) {
    const buoc_ghi = [];
    if (cuc_bo_ghi && Object.keys(cuc_bo_ghi).length > 0) {
        buoc_ghi.push(goi_luu_tru_bat_dong_bo(ham_goi_lai => chrome.storage.local.set(cuc_bo_ghi, ham_goi_lai)));
    }
    if (dong_bo_ghi && Object.keys(dong_bo_ghi).length > 0 && chrome.storage.sync) {
        buoc_ghi.push(goi_luu_tru_bat_dong_bo(ham_goi_lai => chrome.storage.sync.set(dong_bo_ghi, ham_goi_lai)));
    }

    return Promise.all(buoc_ghi).then(() => {
        const buoc_xoa = [];
        if (khoa_xoa_cuc_bo && khoa_xoa_cuc_bo.length > 0) {
            buoc_xoa.push(goi_luu_tru_bat_dong_bo(ham_goi_lai => chrome.storage.local.remove(khoa_xoa_cuc_bo, ham_goi_lai)));
        }
        if (khoa_xoa_dong_bo && khoa_xoa_dong_bo.length > 0 && chrome.storage.sync) {
            buoc_xoa.push(goi_luu_tru_bat_dong_bo(ham_goi_lai => chrome.storage.sync.remove(khoa_xoa_dong_bo, ham_goi_lai)));
        }
        return Promise.all(buoc_xoa);
    });
}

// Ghi đè sync/local theo đúng vùng lưu trữ tách biệt
export async function ghi_de_du_lieu_nhap(
    du_lieu_cuc_bo = {},
    du_lieu_dong_bo = {},
    {
        bo_qua_dong_bo = false,
        xoa_khoa_dong_bo_thieu = true,
        xoa_tu_dien_neu_thieu = false,
        xoa_danh_sach_rong_neu_thieu = false
    } = {}
) {
    if (typeof chrome === 'undefined' || !chrome.storage || !chrome.storage.local) return;

    const nguon_cuc_bo = (du_lieu_cuc_bo && typeof du_lieu_cuc_bo === 'object') ? { ...du_lieu_cuc_bo } : {};
    for (const khoa_db of cac_khoa_dong_bo_chuan) {
        delete nguon_cuc_bo[khoa_db];
    }
    const { du_lieu_ghi: cuc_bo_ghi, khoa_xoa: khoa_xoa_cuc_bo } = nen_tap_du_lieu(nguon_cuc_bo);
    const dong_bo_ghi = {};
    const tap_chi_cuc_bo = new Set(khoa_chi_cuc_bo);
    const khoa_xoa_dong_bo = bo_qua_dong_bo
        ? []
        : [
            ...khoa_chi_cuc_bo,
            ...danh_sach_khoa_cu,
            'smartPauses',
            'miniPlayerPos',
            'cai_dat_ten_mien',
            'tu_dong_cuon_trang',
            'tu_dong_vuot_xac_thuc',
            'mau_chu_doc',
            'mau_nen_doc',
            'do_mo_nen_doc'
        ];

    for (const khoa_rac of ['smartPauses', 'fpt_key', 'miniPlayerPos', ...danh_sach_khoa_cu, ...cac_khoa_dong_bo_chuan]) {
        if (!khoa_xoa_cuc_bo.includes(khoa_rac)) {
            khoa_xoa_cuc_bo.push(khoa_rac);
        }
    }
    if ((xoa_tu_dien_neu_thieu || xoa_danh_sach_rong_neu_thieu)
        && !Object.prototype.hasOwnProperty.call(cuc_bo_ghi, 'tu_dien_tuy_chinh')
        && !khoa_xoa_cuc_bo.includes('tu_dien_tuy_chinh')) {
        khoa_xoa_cuc_bo.push('tu_dien_tuy_chinh');
    }
    if (xoa_danh_sach_rong_neu_thieu) {
        for (const khoa_muc of ['danh_sach_doc', 'cong_cu_tuy_chinh', 'trang_thai_hoat_dong_cuoi']) {
            if (!Object.prototype.hasOwnProperty.call(cuc_bo_ghi, khoa_muc) && !khoa_xoa_cuc_bo.includes(khoa_muc)) {
                khoa_xoa_cuc_bo.push(khoa_muc);
            }
        }
    }

    if (!bo_qua_dong_bo) {
        for (const khoa of cac_khoa_dong_bo_chuan) {
            if (tap_chi_cuc_bo.has(khoa)) continue;
            const gia_tri = (du_lieu_dong_bo && du_lieu_dong_bo[khoa] !== undefined)
                ? du_lieu_dong_bo[khoa]
                : (du_lieu_cuc_bo && du_lieu_cuc_bo[khoa] !== undefined ? du_lieu_cuc_bo[khoa] : undefined);
            const gia_tri_da_nen = nen_gia_tri_khoa(khoa, gia_tri);
            if (gia_tri_da_nen !== undefined) {
                dong_bo_ghi[khoa] = gia_tri_da_nen;
            } else if (xoa_khoa_dong_bo_thieu || gia_tri !== undefined) {
                khoa_xoa_dong_bo.push(khoa);
            }
        }
    }

    await thuc_thi_khoa_danh_sach_doc(() => thuc_thi_khoa_dong_co(
        () => luu_va_don_dep_luu_tru(cuc_bo_ghi, dong_bo_ghi, khoa_xoa_cuc_bo, khoa_xoa_dong_bo)
    ));
}

// Tạo hàm khóa tuần tự đa ngữ cảnh theo tên khóa
function tao_ham_khoa_tuan_tu(ten_khoa) {
    let hang_doi_khoa = Promise.resolve();
    return async function (ham_xu_ly) {
        if (typeof ham_xu_ly !== 'function') return undefined;
        if (typeof navigator !== 'undefined' && navigator.locks && typeof navigator.locks.request === 'function') {
            return navigator.locks.request(ten_khoa, async () => ham_xu_ly());
        }
        const luot_chay = hang_doi_khoa.then(() => ham_xu_ly(), () => ham_xu_ly());
        hang_doi_khoa = luot_chay.catch(() => {});
        return luot_chay;
    };
}

const khoa_danh_sach_doc = tao_ham_khoa_tuan_tu('stv_khoa_danh_sach_doc');
const khoa_dong_co = tao_ham_khoa_tuan_tu('stv_khoa_dong_co');

// Khóa tuần tự đọc-sửa-ghi danh sách đọc đa ngữ cảnh
export async function thuc_thi_khoa_danh_sach_doc(ham_xu_ly) {
    return khoa_danh_sach_doc(ham_xu_ly);
}

// Khóa tuần tự đọc-sửa-ghi nguồn đọc tùy chỉnh
export async function thuc_thi_khoa_dong_co(ham_xu_ly) {
    return khoa_dong_co(ham_xu_ly);
}

// === Xuất và nhập sao lưu JSON ===

const tap_khoa_nhay_cam_chuan = new Set([
    'apikey',
    'xapikey',
    'key',
    'token',
    'accesstoken',
    'tokenid',
    'tokenkey',
    'auth',
    'authorization',
    'proxyauthorization',
    'xauthtoken',
    'secret',
    'signature',
    'sig',
    'password',
    'pass',
    'cookie',
    'ocpapimsubscriptionkey',
    'xgoogapikey',
    'xiapikey',
    'subscriptionkey',
    'secretkey',
    'clientsecret',
    'privatekey'
]);

function chuan_hoa_ten_khoa_nhay_cam(ten_khoa) {
    return String(ten_khoa || '').trim().replace(/[-_]/g, '').toLowerCase();
}

function la_khoa_nhay_cam_xuat(ten_khoa) {
    const chuan = chuan_hoa_ten_khoa_nhay_cam(ten_khoa);
    return chuan !== '' && tap_khoa_nhay_cam_chuan.has(chuan);
}

function la_bien_mau_xuat(gia_tri) {
    return typeof gia_tri === 'string' && /^\{\{[^}]+\}\}$/.test(gia_tri.trim());
}

function che_chuoi_tho_xuat(chuoi_tho) {
    return chuoi_tho.replace(
        /(^|[^A-Za-z0-9_%-])(["']?)([A-Za-z0-9_%-]+)\2(\s*[=:]\s*)(?:"([^"]*)"|'([^']*)'|((?:(?:Bearer|Basic|Digest|Token)\s+)?[^&\s"',}]+))/gi,
        (toan_bo, tien_to, dau_nhay_khoa, ten_khoa_tho, dau_noi, gt_nhay_kep, gt_nhay_don, gt_tran) => {
            let ten_giai_ma = ten_khoa_tho;
            try { ten_giai_ma = decodeURIComponent(ten_khoa_tho); } catch {}
            if (!la_khoa_nhay_cam_xuat(ten_giai_ma)) return toan_bo;

            if (gt_nhay_kep !== undefined) {
                if (!gt_nhay_kep.trim() || la_bien_mau_xuat(gt_nhay_kep)) return toan_bo;
                return `${tien_to}${dau_nhay_khoa}${ten_khoa_tho}${dau_nhay_khoa}${dau_noi}"***"`;
            }
            if (gt_nhay_don !== undefined) {
                if (!gt_nhay_don.trim() || la_bien_mau_xuat(gt_nhay_don)) return toan_bo;
                return `${tien_to}${dau_nhay_khoa}${ten_khoa_tho}${dau_nhay_khoa}${dau_noi}'***'`;
            }
            if (gt_tran !== undefined) {
                if (la_bien_mau_xuat(gt_tran)) return toan_bo;
                return `${tien_to}${dau_nhay_khoa}${ten_khoa_tho}${dau_nhay_khoa}${dau_noi}***`;
            }
            return toan_bo;
        }
    );
}

// Che thông tin đăng nhập và tham số nhạy cảm URL
function che_url_xuat(url_tho) {
    if (typeof url_tho !== 'string' || !url_tho.trim()) return url_tho;
    const co_mau_bien = /\{\{[^}]+\}\}/.test(url_tho);
    if (!co_mau_bien) {
        try {
            const phan_tich = new URL(url_tho);
            if (!phan_tich.username && !phan_tich.password && !phan_tich.search) return url_tho;
            const xac_thuc = (phan_tich.username || phan_tich.password) ? '***@' : '';
            const truy_van = phan_tich.search ? '?***' : '';
            return `${phan_tich.protocol}//${xac_thuc}${phan_tich.host}${phan_tich.pathname}${truy_van}${phan_tich.hash}`;
        } catch {}
    }

    const url_da_che = url_tho.replace(/^([a-zA-Z][a-zA-Z0-9+.-]*:\/\/)([^/?#@\s]+)@/, '$1***@');
    if (!url_da_che.includes('?')) return url_da_che;

    const vi_tri_hoi = url_da_che.indexOf('?');
    const vi_tri_neo = url_da_che.indexOf('#', vi_tri_hoi);
    const phan_dau = url_da_che.slice(0, vi_tri_hoi);
    const chuoi_truy_van = vi_tri_neo === -1
        ? url_da_che.slice(vi_tri_hoi + 1)
        : url_da_che.slice(vi_tri_hoi + 1, vi_tri_neo);
    const phan_neo = vi_tri_neo === -1 ? '' : url_da_che.slice(vi_tri_neo);

    const truy_van_sach = chuoi_truy_van.split('&').map((cap) => {
        const dau_bang = cap.indexOf('=');
        if (dau_bang === -1) return cap;
        const ten_tham_so = cap.slice(0, dau_bang);
        const gia_tri_tham_so = cap.slice(dau_bang + 1);
        let ten_giai_ma = ten_tham_so;
        try { ten_giai_ma = decodeURIComponent(ten_tham_so); } catch {}
        if (la_khoa_nhay_cam_xuat(ten_giai_ma) && !la_bien_mau_xuat(gia_tri_tham_so)) {
            return `${ten_tham_so}=***`;
        }
        return cap;
    }).join('&');
    return `${phan_dau}?${truy_van_sach}${phan_neo}`;
}

// Che khóa bí mật trong mẫu nội dung khi xuất
function che_noi_dung_xuat(mau_tho) {
    const che_doi_tuong = (gia_tri) => {
        if (Array.isArray(gia_tri)) return gia_tri.map(che_doi_tuong);
        if (!gia_tri || typeof gia_tri !== 'object') return gia_tri;
        const ket_qua_sach = {};
        for (const [khoa_muc, gia_tri_muc] of Object.entries(gia_tri)) {
            if (la_khoa_nhay_cam_xuat(khoa_muc)) {
                if (gia_tri_muc && typeof gia_tri_muc === 'object') {
                    ket_qua_sach[khoa_muc] = che_doi_tuong(gia_tri_muc);
                } else if (typeof gia_tri_muc === 'string') {
                    ket_qua_sach[khoa_muc] = (gia_tri_muc.trim() && !la_bien_mau_xuat(gia_tri_muc)) ? '***' : gia_tri_muc;
                } else if (gia_tri_muc !== null && gia_tri_muc !== undefined) {
                    ket_qua_sach[khoa_muc] = '***';
                } else {
                    ket_qua_sach[khoa_muc] = gia_tri_muc;
                }
            } else {
                ket_qua_sach[khoa_muc] = che_doi_tuong(gia_tri_muc);
            }
        }
        return ket_qua_sach;
    };

    if (mau_tho && typeof mau_tho === 'object') {
        return che_doi_tuong(mau_tho);
    }
    if (typeof mau_tho !== 'string') return mau_tho;
    const chuoi_sach = mau_tho.trim();
    if (chuoi_sach.startsWith('{') || chuoi_sach.startsWith('[')) {
        try {
            return JSON.stringify(che_doi_tuong(JSON.parse(chuoi_sach)));
        } catch {}
    }
    return che_chuoi_tho_xuat(mau_tho);
}

// Che thông tin nhạy cảm của động cơ khi xuất
export function lam_sach_dong_co_xuat(dong_co) {
    if (!dong_co || typeof dong_co !== 'object') return dong_co;
    const ban_sao = { ...dong_co };
    for (const khoa_bi_mat of ['api_khoa', 'khoa_api', 'ma_the_xac_thuc', 'khoa_the_xac_thuc', 'ma_token', 'khoa_token']) {
        delete ban_sao[khoa_bi_mat];
    }
    for (const khoa_muc of Object.keys(ban_sao)) {
        if (la_khoa_nhay_cam_xuat(khoa_muc)) {
            delete ban_sao[khoa_muc];
        }
    }

    if (typeof ban_sao.url === 'string' && ban_sao.url) {
        ban_sao.url = che_url_xuat(ban_sao.url);
    }
    if (ban_sao.mau_noi_dung !== undefined && ban_sao.mau_noi_dung !== '') {
        ban_sao.mau_noi_dung = che_noi_dung_xuat(ban_sao.mau_noi_dung);
    }

    if (ban_sao.headers && typeof ban_sao.headers === 'object' && !Array.isArray(ban_sao.headers)) {
        const truong_http_sach = {};
        for (const [khoa_muc, gia_tri_muc] of Object.entries(ban_sao.headers)) {
            const can_che = la_khoa_nhay_cam_xuat(khoa_muc) && !la_bien_mau_xuat(gia_tri_muc);
            truong_http_sach[khoa_muc] = can_che ? '***' : gia_tri_muc;
        }
        ban_sao.headers = truong_http_sach;
    } else if (typeof ban_sao.headers === 'string' && ban_sao.headers.trim()) {
        if (ban_sao.headers.trim().startsWith('{')) {
            try {
                const du_lieu_json = JSON.parse(ban_sao.headers);
                if (du_lieu_json && typeof du_lieu_json === 'object' && !Array.isArray(du_lieu_json)) {
                    for (const khoa_muc of Object.keys(du_lieu_json)) {
                        if (la_khoa_nhay_cam_xuat(khoa_muc) && !la_bien_mau_xuat(du_lieu_json[khoa_muc])) {
                            du_lieu_json[khoa_muc] = '***';
                        }
                    }
                    ban_sao.headers = JSON.stringify(du_lieu_json);
                }
            } catch (loi_bat_duoc) {
                ban_sao.headers = che_chuoi_tho_xuat(ban_sao.headers);
            }
        } else {
            ban_sao.headers = che_chuoi_tho_xuat(ban_sao.headers);
        }
    }
    return ban_sao;
}

// Giải mã JSON cấu hình an toàn khi xuất sao lưu
function phan_tich_json_an_toan_cho_xuat(gia_tri_tho, mac_dinh) {
    if (gia_tri_tho && typeof gia_tri_tho === 'object') return gia_tri_tho;
    if (typeof gia_tri_tho !== 'string') return mac_dinh;
    const chuoi = gia_tri_tho.trim();
    if (!chuoi) return mac_dinh;
    if (chuoi.startsWith('{') || chuoi.startsWith('[')) {
        try {
            return JSON.parse(chuoi);
        } catch (loi_bat_duoc) {
            return chuoi;
        }
    }
    return chuoi;
}

// Tạo gói JSON sao lưu gọn, bỏ giá trị mặc định
export function tao_goi_du_lieu_xuat(ban_cuc_bo = {}, ban_dong_bo = {}, phien_ban = phien_ban_chuan) {
    const phien_ban_xuat = phien_ban || ((typeof chrome !== 'undefined' && chrome.runtime?.getManifest) ? chrome.runtime.getManifest().version : phien_ban_chuan);
    const cuc_bo = (ban_cuc_bo && typeof ban_cuc_bo === 'object') ? ban_cuc_bo : {};
    const dong_bo = (ban_dong_bo && typeof ban_dong_bo === 'object') ? ban_dong_bo : {};
    const nguon_cai_dat = {};
    for (const khoa of cac_khoa_dong_bo_chuan) {
        const gia_tri_muc = doc_gia_tri_uu_tien(dong_bo, cuc_bo, khoa);
        if (gia_tri_muc !== undefined) nguon_cai_dat[khoa] = gia_tri_muc;
    }

    const chu_de = giai_ma_chu_de(nguon_cai_dat.giao_dien_chu_de);
    const thay_nhanh_tam = giai_ma_thay_nhanh_web(nguon_cai_dat.thay_nhanh_web);
    const thay_nhanh_chu = thay_nhanh_tam === 'extreme' ? 'cuc_do' : (thay_nhanh_tam === 'on' ? 'bat' : 'tat');
    const che_do_nho = giai_ma_che_do_nho_trinh_phat(nguon_cai_dat.che_do_trinh_phat_nho) === 'chunk' ? 'doan' : 'chuong';

    const chi_so_tho = nguon_cai_dat.chi_so_giong !== undefined ? parseInt(nguon_cai_dat.chi_so_giong, 10) : 0;
    const nghi_phay_tho = nguon_cai_dat.nghi_dau_phay !== undefined ? parseInt(nguon_cai_dat.nghi_dau_phay, 10) : 300;
    const nghi_cham_tho = nguon_cai_dat.nghi_dau_cham !== undefined ? parseInt(nguon_cai_dat.nghi_dau_cham, 10) : 800;
    const gia_tri_nghi_doan = nguon_cai_dat.nghi_xuong_dong !== undefined ? nguon_cai_dat.nghi_xuong_dong : cuc_bo.smartPauses;
    const nghi_doan_tho = gia_tri_nghi_doan !== undefined ? parseInt(gia_tri_nghi_doan, 10) : 1200;

    const cai_dat_chung = {};
    if (chu_de === 'light' || chu_de === 'dark') {
        cai_dat_chung.giao_dien_chu_de = chu_de === 'light' ? 'sang' : 'toi';
    }
    const may_doc = String(nguon_cai_dat.may_doc || 'web').trim() || 'web';
    if (may_doc !== 'web' && may_doc !== 'auto' && !la_dong_co_ngung_ho_tro(may_doc)) {
        cai_dat_chung.may_doc = may_doc;
    }
    if (Number.isFinite(chi_so_tho) && chi_so_tho > 0) cai_dat_chung.chi_so_giong = chi_so_tho;
    const ten_giong = String(nguon_cai_dat.ten_giong || '').trim();
    if (ten_giong) cai_dat_chung.ten_giong_doc = ten_giong;

    const toc_do = nguon_cai_dat.toc_do !== undefined && Number.isFinite(Number(nguon_cai_dat.toc_do)) ? Number(nguon_cai_dat.toc_do) : 1;
    if (toc_do !== 1) cai_dat_chung.toc_do = toc_do;
    const am_luong = nguon_cai_dat.am_luong !== undefined && Number.isFinite(Number(nguon_cai_dat.am_luong)) ? Number(nguon_cai_dat.am_luong) : 1;
    if (am_luong !== 1) cai_dat_chung.am_luong = am_luong;
    if (Number.isFinite(nghi_phay_tho) && nghi_phay_tho >= 0 && nghi_phay_tho !== 300) {
        cai_dat_chung.nghi_dau_phay_ms = nghi_phay_tho;
    }
    if (Number.isFinite(nghi_cham_tho) && nghi_cham_tho >= 0 && nghi_cham_tho !== 800) {
        cai_dat_chung.nghi_dau_cham_ms = nghi_cham_tho;
    }
    if (Number.isFinite(nghi_doan_tho) && nghi_doan_tho >= 0 && nghi_doan_tho !== 1200) {
        cai_dat_chung.nghi_xuong_dong_ms = nghi_doan_tho;
    }
    if (!giai_ma_co_hieu(nguon_cai_dat.tu_dong_chuyen_chuong, true)) cai_dat_chung.tu_dong_chuyen_chuong = false;
    if (!giai_ma_co_hieu(nguon_cai_dat.doc_ten_truyen, true)) cai_dat_chung.doc_ten_truyen = false;
    if (!giai_ma_co_hieu(nguon_cai_dat.doc_ten_chuong, true)) cai_dat_chung.doc_ten_chuong = false;
    if (!giai_ma_co_hieu(nguon_cai_dat.bat_phim_tat, true)) cai_dat_chung.bat_phim_tat = false;
    if (!giai_ma_co_hieu(nguon_cai_dat.hien_chuong_thong_bao, true)) cai_dat_chung.hien_chuong_thong_bao = false;
    if (thay_nhanh_chu !== 'tat') cai_dat_chung.thay_nhanh_web = thay_nhanh_chu;
    if (che_do_nho !== 'chuong') cai_dat_chung.che_do_trinh_phat_nho = che_do_nho;
    const vung_azure_xuat = doc_gia_tri_uu_tien(cuc_bo, dong_bo, 'azure_vung');
    if (vung_azure_xuat) cai_dat_chung.vung_azure = String(vung_azure_xuat);
    if (!giai_ma_co_hieu(nguon_cai_dat.bat_nap_truoc, true)) cai_dat_chung.bat_nap_truoc = false;
    const so_doan_nap = nguon_cai_dat.so_doan_nap_truoc !== undefined ? parseInt(nguon_cai_dat.so_doan_nap_truoc, 10) : 3;
    if (Number.isFinite(so_doan_nap) && so_doan_nap !== 3) {
        cai_dat_chung.so_doan_nap_truoc = Math.max(1, Math.min(12, so_doan_nap));
    }
    if (!giai_ma_co_hieu(nguon_cai_dat.chia_doan_lon, true)) cai_dat_chung.chia_doan_lon = false;
    const phim_sua = nen_gia_tri_khoa('phim_tat_tuy_chinh', nguon_cai_dat.phim_tat_tuy_chinh);
    if (phim_sua) cai_dat_chung.phim_tat = phim_sua;

    const hen_gio_dung = {};
    if (Number(nguon_cai_dat.dung_sau_so_chuong) > 0) hen_gio_dung.sau_so_chuong = Number(nguon_cai_dat.dung_sau_so_chuong);
    if (Number(nguon_cai_dat.thoi_gian_dung) > 0) hen_gio_dung.phut_dung = Number(nguon_cai_dat.thoi_gian_dung);
    if (nguon_cai_dat.moc_thoi_gian_dung) hen_gio_dung.moc_thoi_gian = String(nguon_cai_dat.moc_thoi_gian_dung);
    const cau_hinh_dung_xuat = chuan_hoa_cau_hinh_dung(nguon_cai_dat.cau_hinh_dung_tuy_chinh);
    if (cau_hinh_dung_xuat) {
        hen_gio_dung.tuy_chinh = cau_hinh_dung_xuat;
    }

    const tu_dien_xuat_tho = doc_gia_tri_uu_tien(cuc_bo, dong_bo, 'tu_dien_tuy_chinh');
    const danh_sach_tu_dien_tho = Array.isArray(tu_dien_xuat_tho) ? tu_dien_xuat_tho : [];
    const tu_dien_phat_am = [];
    for (const muc of danh_sach_tu_dien_tho) {
        const muc_chuan = chuan_hoa_muc_tu_dien(muc);
        if (muc_chuan) {
            tu_dien_phat_am.push({ tu_goc: muc_chuan[0], doc_thanh: muc_chuan[1] });
        }
    }

    const danh_sach_truyen_chuan = chuan_hoa_danh_sach_truyen(doc_gia_tri_uu_tien(cuc_bo, dong_bo, 'danh_sach_doc'));
    const danh_sach_truyen = danh_sach_truyen_chuan.map(muc_truyen_tam => {
        const muc_xuat = {
            ten_truyen: muc_truyen_tam.title,
            ten_chuong: muc_truyen_tam.chuong || '',
            doan_dang_doc: muc_truyen_tam.doan_chi_so ?? 0,
            duong_dan: muc_truyen_tam.url || ''
        };
        if (muc_truyen_tam.doan_tong !== null && muc_truyen_tam.doan_tong !== undefined) muc_xuat.tong_so_doan = muc_truyen_tam.doan_tong;
        if (muc_truyen_tam.duong_dan_anh) muc_xuat.anh_bia = muc_truyen_tam.duong_dan_anh;
        if (muc_truyen_tam.tac_gia) muc_xuat.tac_gia = muc_truyen_tam.tac_gia;
        if (muc_truyen_tam.ngay_luu) muc_xuat.ngay_luu = muc_truyen_tam.ngay_luu;
        if (muc_truyen_tam.thong_ke) muc_xuat.thong_ke = { ...muc_truyen_tam.thong_ke };
        return muc_xuat;
    });

    const dong_co_xuat_tho = doc_gia_tri_uu_tien(cuc_bo, dong_bo, 'cong_cu_tuy_chinh');
    const danh_sach_dong_co_tho = Array.isArray(dong_co_xuat_tho) ? dong_co_xuat_tho : [];
    const dong_co_tuy_chinh = [];
    for (const dong_co_ban_tho of danh_sach_dong_co_tho) {
        const dong_co_da_chuan = chuan_hoa_dong_co_tuy_chinh(dong_co_ban_tho);
        if (!dong_co_da_chuan) continue;
        const dong_co_da_sach = lam_sach_dong_co_xuat(dong_co_da_chuan);
        const muc_dong_co_xuat = {
            ma: dong_co_da_sach.id || '',
            ten: dong_co_da_sach.name || ''
        };
        if (dong_co_da_sach.type) muc_dong_co_xuat.loai = dong_co_da_sach.type;
        const la_http = dong_co_da_sach.type === 'custom' || (dong_co_da_sach.type !== 'vieneu' && Boolean(dong_co_da_sach.url));
        if (la_http) {
            muc_dong_co_xuat.duong_dan = dong_co_da_sach.url || '';
            muc_dong_co_xuat.phuong_thuc = (dong_co_da_sach.method || 'POST').toUpperCase();
            const tieu_de_http = phan_tich_json_an_toan_cho_xuat(dong_co_da_sach.headers, {});
            muc_dong_co_xuat.tieu_de_http = (tieu_de_http && typeof tieu_de_http === 'object' && !Array.isArray(tieu_de_http)) ? tieu_de_http : {};
            muc_dong_co_xuat.mau_noi_dung = phan_tich_json_an_toan_cho_xuat(dong_co_da_sach.mau_noi_dung, '');
            muc_dong_co_xuat.duong_dan_am_thanh = dong_co_da_sach.duong_dan_am_thanh || '';
        } else if (dong_co_da_sach.url) {
            muc_dong_co_xuat.duong_dan = dong_co_da_sach.url;
        }
        if (dong_co_da_sach.ma_mo_hinh) muc_dong_co_xuat.ma_mo_hinh = dong_co_da_sach.ma_mo_hinh;
        if (dong_co_da_sach.ma_giong) muc_dong_co_xuat.ma_giong = dong_co_da_sach.ma_giong;
        if (Array.isArray(dong_co_da_sach.voices) && dong_co_da_sach.voices.length > 0) muc_dong_co_xuat.voices = dong_co_da_sach.voices;
        if (dong_co_da_sach.region) muc_dong_co_xuat.vung = dong_co_da_sach.region;
        dong_co_tuy_chinh.push(muc_dong_co_xuat);
    }

    const goi_xuat = {
        dinh_dang_sao_luu: 'DocTruyenSTV_v2',
        phien_ban: phien_ban_xuat,
        ngay_xuat: new Date().toISOString(),
        cai_dat_chung
    };
    if (Object.keys(hen_gio_dung).length > 0) goi_xuat.hen_gio_dung = hen_gio_dung;
    const xem_truoc_xuat = trich_xuat_xem_truoc_v042(cuc_bo, dong_bo);
    if (xem_truoc_xuat) {
        goi_xuat.xem_truoc_v042 = xem_truoc_xuat;
    }
    if (tu_dien_phat_am.length > 0) goi_xuat.tu_dien_phat_am = tu_dien_phat_am;
    if (danh_sach_truyen.length > 0) goi_xuat.danh_sach_truyen = danh_sach_truyen;
    if (dong_co_tuy_chinh.length > 0) goi_xuat.dong_co_tuy_chinh = dong_co_tuy_chinh;
    return goi_xuat;
}

// Tạo data URI JSON an toàn trên Edge
export function tao_duong_dan_du_lieu_json(du_lieu_doi_tuong, gioi_han_kich_thuoc = 1048576) {
    const chuoi_json = JSON.stringify(du_lieu_doi_tuong, null, 2);
    if (typeof TextEncoder !== 'function' || typeof btoa !== 'function') {
        return { url_tai: null, chuoi_json, kich_thuoc: chuoi_json.length };
    }
    const mang_du_lieu_nhi_phan = new TextEncoder().encode(chuoi_json);
    const kich_thuoc = mang_du_lieu_nhi_phan.length;
    if (kich_thuoc > gioi_han_kich_thuoc) {
        return { url_tai: null, chuoi_json, kich_thuoc };
    }
    try {
        const buoc_nhay = 8192;
        let chuoi_nhi_phan = '';
        for (let vi_tri = 0; vi_tri < kich_thuoc; vi_tri += buoc_nhay) {
            chuoi_nhi_phan += String.fromCharCode(...mang_du_lieu_nhi_phan.subarray(vi_tri, vi_tri + buoc_nhay));
        }
        return {
            url_tai: `data:application/json;charset=utf-8;base64,${btoa(chuoi_nhi_phan)}`,
            chuoi_json,
            kich_thuoc
        };
    } catch (loi) {
        console.warn('[DocTruyenSTV] Lỗi mã hóa base64 khi xuất JSON:', loi);
        return { url_tai: null, chuoi_json, kich_thuoc };
    }
}

// Tải JSON qua data URI hoặc blob fallback
export async function tai_xuong_json(du_lieu_doi_tuong, ten_tep) {
    if (typeof document === 'undefined' || !document.body) {
        return { thanh_cong: false, phuong_thuc: 'khong_co_dom' };
    }
    const { url_tai: url_du_lieu, chuoi_json, kich_thuoc } = tao_duong_dan_du_lieu_json(du_lieu_doi_tuong, 1048576);
    const tep_blob = url_du_lieu
        ? null
        : new Blob([chuoi_json], { type: 'application/json;charset=utf-8' });
    const kich_thuoc_tep = url_du_lieu ? kich_thuoc : tep_blob.size;
    let url_tai = url_du_lieu || '';
    let la_url_blob = false;
    const phuong_thuc = url_du_lieu ? 'data' : 'blob';

    if (!url_tai) {
        url_tai = URL.createObjectURL(tep_blob);
        la_url_blob = true;
    }

    const the_a = document.createElement('a');
    the_a.href = url_tai;
    the_a.download = ten_tep;
    the_a.style.display = 'none';
    document.body.appendChild(the_a);
    try {
        the_a.click();
    } finally {
        the_a.remove();
        if (la_url_blob) {
            setTimeout(() => URL.revokeObjectURL(url_tai), 60000);
        }
    }
    return { thanh_cong: true, phuong_thuc, kich_thuoc: kich_thuoc_tep };
}

let tien_trinh_khoi_chay = null;

// Cập nhật bản sao bộ nhớ sau khi ghi và xóa
function ap_dung_ban_sao_sau_luu(goc, ghi, xoa) {
    const ban_sao = { ...(goc || {}), ...(ghi || {}) };
    for (const khoa of (xoa || [])) {
        delete ban_sao[khoa];
    }
    return ban_sao;
}

// Kiểm tra và di trú lưu trữ khi khởi chạy
export async function chuyen_doi_du_lieu_khoi_chay() {
    if (tien_trinh_khoi_chay) return tien_trinh_khoi_chay;

    const thuc_thi_chuyen_doi = async () => {
        if (typeof chrome === 'undefined' || !chrome.storage || !chrome.storage.local) {
            return { da_chuyen_doi: false, ly_do: 'Khong_co_chrome_storage' };
        }

        try {
            const ban_cuc_bo = await doc_luu_tru_bat_dong_bo(chrome.storage.local, null);
            const ban_dong_bo = chrome.storage.sync
                ? await doc_luu_tru_bat_dong_bo(chrome.storage.sync, null)
                : {};
            const da_chuan_hoa_041 = Boolean(
                ban_cuc_bo && ban_cuc_bo.phien_ban_du_lieu && so_sanh_phien_ban(ban_cuc_bo.phien_ban_du_lieu, phien_ban_chuan) >= 0
            );
            const da_phan_bo_moi = Boolean(
                ban_cuc_bo && typeof ban_cuc_bo.phien_ban_phan_bo_luu_tru === 'number'
                && ban_cuc_bo.phien_ban_phan_bo_luu_tru >= phien_ban_phan_bo_luu_tru
            );
            const co_khoa_cu_cuc_bo = Boolean(
                ban_cuc_bo && (
                    danh_sach_khoa_cu.some(khoa_cu => ban_cuc_bo[khoa_cu] !== undefined)
                    || Object.keys(ban_cuc_bo).some(khoa_muc => khoa_muc.startsWith('meta_') && ban_cuc_bo[khoa_muc] && (ban_cuc_bo[khoa_muc]['author'] !== undefined || ban_cuc_bo[khoa_muc]['stats'] !== undefined || ban_cuc_bo[khoa_muc]['v'] !== undefined))
                )
            );
            const co_khoa_cu_dong_bo = Boolean(
                ban_dong_bo && danh_sach_khoa_cu.some(khoa_cu => ban_dong_bo[khoa_cu] !== undefined)
            );
            const co_tan_du = Boolean(
                co_khoa_cu_cuc_bo
                || co_khoa_cu_dong_bo
                || (ban_dong_bo && la_dong_co_ngung_ho_tro(ban_dong_bo.may_doc || ban_dong_bo['maydoc']))
                || (ban_cuc_bo && (
                    ban_cuc_bo.fpt_key !== undefined
                    || ban_cuc_bo['miniPlayerPos'] !== undefined
                    || cac_khoa_dong_bo_chuan.some(khoa_muc => ban_cuc_bo[khoa_muc] !== undefined)
                    || la_dong_co_ngung_ho_tro(ban_cuc_bo.may_doc || ban_cuc_bo['maydoc'])
                    || (Array.isArray(ban_cuc_bo.cong_cu_tuy_chinh) && ban_cuc_bo.cong_cu_tuy_chinh.some(dong_co =>
                        dong_co && (la_dong_co_ngung_ho_tro(dong_co.type || dong_co.loai) || la_dong_co_ngung_ho_tro(dong_co.id || dong_co.ma))
                    ))
                ))
            );

            // Bỏ qua nếu đã chuẩn hóa và không còn tàn dư
            if (da_chuan_hoa_041 && da_phan_bo_moi && !co_tan_du) {
                return { da_chuyen_doi: false, ly_do: 'Da_chuan_hoa_truoc_do', du_lieu_cuc_bo: ban_cuc_bo };
            }

            const khoa_xem_truoc_le = ['cai_dat_ten_mien', 'tu_dong_cuon_trang', 'tu_dong_vuot_xac_thuc', 'tu_dong_vuot_captcha', 'mau_chu_doc', 'mau_nen_doc', 'do_mo_nen_doc'];
            const danh_sach_khoa_giong_hoi = ['may_doc', 'chi_so_giong', 'ten_giong', 'maydoc', 'voiceIndex', 'voiceName'];
            const them_khoa_xoa_giong_ngung_ho_tro = (xoa_cuc_bo, xoa_dong_bo) => {
                for (const khoa_hoi of danh_sach_khoa_giong_hoi) {
                    if (!xoa_cuc_bo.includes(khoa_hoi)) xoa_cuc_bo.push(khoa_hoi);
                    if (!xoa_dong_bo.includes(khoa_hoi)) xoa_dong_bo.push(khoa_hoi);
                }
            };

            const di_tru_thong_tin_va_trang_thai = (dich_cuc_bo) => {
                const moc_hen = doc_gia_tri_uu_tien(ban_cuc_bo, ban_dong_bo, 'moc_hen_gio_ngu');
                if (typeof moc_hen === 'number' && moc_hen > 0 && dich_cuc_bo.moc_hen_gio_ngu === undefined) {
                    dich_cuc_bo.moc_hen_gio_ngu = moc_hen;
                }
                const trang_thai_cuoi = chuan_hoa_trang_thai_cuoi(doc_gia_tri_uu_tien(ban_cuc_bo, ban_dong_bo, 'trang_thai_hoat_dong_cuoi'));
                if (trang_thai_cuoi) {
                    dich_cuc_bo.trang_thai_hoat_dong_cuoi = trang_thai_cuoi;
                }
                if (ban_cuc_bo) {
                    for (const [khoa_muc, gia_tri_muc] of Object.entries(ban_cuc_bo)) {
                        if (khoa_muc.startsWith('meta_') && gia_tri_muc && typeof gia_tri_muc === 'object') {
                            const thong_tin_chuan = chuan_hoa_thong_tin_truyen(gia_tri_muc);
                            if (thong_tin_chuan && JSON.stringify(thong_tin_chuan) !== JSON.stringify(gia_tri_muc)) {
                                dich_cuc_bo[khoa_muc] = thong_tin_chuan;
                            }
                        }
                    }
                }
            };

            if (!da_chuan_hoa_041) {
                const cuc_bo_moi = chuyen_doi_cuc_bo_040_sang_041(ban_cuc_bo, ban_dong_bo);
                delete cuc_bo_moi.phien_ban_du_lieu;
                delete cuc_bo_moi.phien_ban_phan_bo_luu_tru;
                for (const khoa_muc of cac_khoa_dong_bo_chuan) delete cuc_bo_moi[khoa_muc];
                di_tru_thong_tin_va_trang_thai(cuc_bo_moi);

                const dong_bo_moi = chuyen_doi_dong_bo_040_sang_041(ban_dong_bo, ban_cuc_bo);
                const khoa_xoa_cuc_bo = [
                    'smartPauses',
                    'can_xoa_cache_tts', 'fpt_key', 'miniPlayerPos',
                    ...khoa_xem_truoc_le, ...danh_sach_khoa_cu, ...cac_khoa_dong_bo_chuan
                ].filter(khoa_muc => ban_cuc_bo && ban_cuc_bo[khoa_muc] !== undefined);
                if (ban_cuc_bo?.tu_dien_tuy_chinh !== undefined && cuc_bo_moi.tu_dien_tuy_chinh === undefined && !khoa_xoa_cuc_bo.includes('tu_dien_tuy_chinh')) {
                    khoa_xoa_cuc_bo.push('tu_dien_tuy_chinh');
                }
                const khoa_xoa_dong_bo = [];
                for (const khoa_cu of ['smartPauses', 'miniPlayerPos', ...danh_sach_khoa_cu, ...khoa_chi_cuc_bo]) {
                    if (ban_dong_bo && ban_dong_bo[khoa_cu] !== undefined && !khoa_xoa_dong_bo.includes(khoa_cu)) {
                        khoa_xoa_dong_bo.push(khoa_cu);
                    }
                }
                for (const khoa_muc of cac_khoa_dong_bo_chuan) {
                    if (ban_dong_bo && ban_dong_bo[khoa_muc] !== undefined && dong_bo_moi[khoa_muc] === undefined && !khoa_xoa_dong_bo.includes(khoa_muc)) {
                        khoa_xoa_dong_bo.push(khoa_muc);
                    }
                }
                const may_doc_cu = doc_gia_tri_040_uu_tien(ban_dong_bo, ban_cuc_bo, 'may_doc');
                if (la_dong_co_ngung_ho_tro(may_doc_cu)) {
                    them_khoa_xoa_giong_ngung_ho_tro(khoa_xoa_cuc_bo, khoa_xoa_dong_bo);
                }
                for (const khoa_muc of khoa_xem_truoc_le) {
                    if (ban_dong_bo && ban_dong_bo[khoa_muc] !== undefined && !khoa_xoa_dong_bo.includes(khoa_muc)) khoa_xoa_dong_bo.push(khoa_muc);
                }

                await luu_va_don_dep_luu_tru(cuc_bo_moi, dong_bo_moi, khoa_xoa_cuc_bo, khoa_xoa_dong_bo);
                const co_hoan_tat = {
                    phien_ban_du_lieu: phien_ban_chuan,
                    phien_ban_phan_bo_luu_tru: phien_ban_phan_bo_luu_tru
                };
                await goi_luu_tru_bat_dong_bo(ham_goi_lai => chrome.storage.local.set(co_hoan_tat, ham_goi_lai));
                const cuc_bo_sau = ap_dung_ban_sao_sau_luu(ban_cuc_bo, { ...cuc_bo_moi, ...co_hoan_tat }, khoa_xoa_cuc_bo);
                const dong_bo_sau = ap_dung_ban_sao_sau_luu(ban_dong_bo, dong_bo_moi, khoa_xoa_dong_bo);
                return { da_chuyen_doi: true, phien_ban_moi: phien_ban_chuan, du_lieu_cuc_bo: cuc_bo_sau, du_lieu_dong_bo: dong_bo_sau };
            }

            // Nâng cấp phân bổ lưu trữ tách biệt sync và local
            const cuc_bo_cap_nhat = {};
            const dong_bo_cap_nhat = {};
            const khoa_xoa_cuc_bo = [
                'smartPauses',
                'can_xoa_cache_tts', 'fpt_key', 'miniPlayerPos',
                ...khoa_xem_truoc_le, ...danh_sach_khoa_cu, ...cac_khoa_dong_bo_chuan
            ].filter(khoa_muc => ban_cuc_bo && ban_cuc_bo[khoa_muc] !== undefined);
            for (const khoa_rong of ['danh_sach_doc', 'tu_dien_tuy_chinh', 'cong_cu_tuy_chinh', 'azure_khoa', 'azure_vung', 'gcp_khoa']) {
                if (ban_cuc_bo && ban_cuc_bo[khoa_rong] !== undefined && nen_gia_tri_khoa(khoa_rong, ban_cuc_bo[khoa_rong]) === undefined && !khoa_xoa_cuc_bo.includes(khoa_rong)) {
                    khoa_xoa_cuc_bo.push(khoa_rong);
                }
            }
            const khoa_xoa_dong_bo = [];
            for (const khoa_cu of ['smartPauses', 'miniPlayerPos', ...danh_sach_khoa_cu, ...khoa_chi_cuc_bo]) {
                if (ban_dong_bo && ban_dong_bo[khoa_cu] !== undefined && !khoa_xoa_dong_bo.includes(khoa_cu)) {
                    khoa_xoa_dong_bo.push(khoa_cu);
                }
            }
            const ket_qua_giong_hien_tai = chuan_hoa_giong_doc_040_sang_041(ban_dong_bo, ban_cuc_bo);
            const may_doc_ngung_ho_tro = ket_qua_giong_hien_tai.ngung_ho_tro;
            if (may_doc_ngung_ho_tro) {
                them_khoa_xoa_giong_ngung_ho_tro(khoa_xoa_cuc_bo, khoa_xoa_dong_bo);
            } else if (ket_qua_giong_hien_tai.co_khoa_giong_040) {
                for (const khoa_cu_giong of ['maydoc', 'voiceIndex', 'voiceName']) {
                    if (!khoa_xoa_cuc_bo.includes(khoa_cu_giong)) khoa_xoa_cuc_bo.push(khoa_cu_giong);
                    if (!khoa_xoa_dong_bo.includes(khoa_cu_giong)) khoa_xoa_dong_bo.push(khoa_cu_giong);
                }
                for (const khoa_muc of ['may_doc', 'chi_so_giong', 'ten_giong']) {
                    const gia_tri_nen = ket_qua_giong_hien_tai[khoa_muc];
                    if (gia_tri_nen !== undefined) {
                        if (!ban_dong_bo || JSON.stringify(ban_dong_bo[khoa_muc]) !== JSON.stringify(gia_tri_nen)) {
                            dong_bo_cap_nhat[khoa_muc] = gia_tri_nen;
                        }
                    } else if (ban_dong_bo && ban_dong_bo[khoa_muc] !== undefined && !khoa_xoa_dong_bo.includes(khoa_muc)) {
                        khoa_xoa_dong_bo.push(khoa_muc);
                    }
                }
            }
            for (const khoa_muc of khoa_xem_truoc_le) {
                if (ban_dong_bo && ban_dong_bo[khoa_muc] !== undefined && !khoa_xoa_dong_bo.includes(khoa_muc)) khoa_xoa_dong_bo.push(khoa_muc);
            }

            // Di trú truyện, từ điển, động cơ và khóa API
            const danh_sach_truyen_tho = doc_gia_tri_uu_tien(ban_cuc_bo, ban_dong_bo, 'danh_sach_doc');
            if (Array.isArray(danh_sach_truyen_tho)) {
                const danh_sach_chuan = chuan_hoa_danh_sach_truyen(danh_sach_truyen_tho);
                if (danh_sach_chuan.length > 0 && (!ban_cuc_bo || JSON.stringify(ban_cuc_bo.danh_sach_doc) !== JSON.stringify(danh_sach_chuan))) {
                    cuc_bo_cap_nhat.danh_sach_doc = danh_sach_chuan;
                }
            }

            const tu_dien_tho = doc_gia_tri_uu_tien(ban_cuc_bo, ban_dong_bo, 'tu_dien_tuy_chinh');
            if (Array.isArray(tu_dien_tho)) {
                const tu_dien_chuan = chuan_hoa_danh_sach_tu_dien(tu_dien_tho);
                if (tu_dien_chuan.length === 0) {
                    if (ban_cuc_bo?.tu_dien_tuy_chinh !== undefined && !khoa_xoa_cuc_bo.includes('tu_dien_tuy_chinh')) {
                        khoa_xoa_cuc_bo.push('tu_dien_tuy_chinh');
                    }
                } else if (!ban_cuc_bo || JSON.stringify(ban_cuc_bo.tu_dien_tuy_chinh) !== JSON.stringify(tu_dien_chuan)) {
                    cuc_bo_cap_nhat.tu_dien_tuy_chinh = tu_dien_chuan;
                }
            }

            const dong_co_tho = doc_gia_tri_uu_tien(ban_cuc_bo, ban_dong_bo, 'cong_cu_tuy_chinh');
            if (Array.isArray(dong_co_tho)) {
                const dong_co_chuan = dong_co_tho.map(chuan_hoa_dong_co_tuy_chinh).filter(Boolean);
                if (dong_co_chuan.length === 0) {
                    if (ban_cuc_bo?.cong_cu_tuy_chinh !== undefined && !khoa_xoa_cuc_bo.includes('cong_cu_tuy_chinh')) {
                        khoa_xoa_cuc_bo.push('cong_cu_tuy_chinh');
                    }
                } else if (!ban_cuc_bo || JSON.stringify(dong_co_chuan) !== JSON.stringify(ban_cuc_bo.cong_cu_tuy_chinh)) {
                    cuc_bo_cap_nhat.cong_cu_tuy_chinh = dong_co_chuan;
                }
            }

            for (const khoa_api of ['azure_khoa', 'azure_vung', 'gcp_khoa']) {
                const gia_tri_api = doc_gia_tri_uu_tien(ban_cuc_bo, ban_dong_bo, khoa_api);
                if (gia_tri_api && (!ban_cuc_bo || ban_cuc_bo[khoa_api] !== gia_tri_api)) {
                    cuc_bo_cap_nhat[khoa_api] = gia_tri_api;
                }
            }

            di_tru_thong_tin_va_trang_thai(cuc_bo_cap_nhat);

            // Gom cấu hình xem trước v0.4.2 rời về cục bộ
            const xem_truoc = trich_xuat_xem_truoc_v042(ban_cuc_bo, ban_dong_bo);
            if (xem_truoc && (!ban_cuc_bo || JSON.stringify(ban_cuc_bo.xem_truoc_v042) !== JSON.stringify(xem_truoc))) {
                cuc_bo_cap_nhat.xem_truoc_v042 = xem_truoc;
            }

            // Chỉ khôi phục nghỉ xuống dòng khi phân bổ < 4
            const phien_ban_phan_bo_cu = typeof ban_cuc_bo?.phien_ban_phan_bo_luu_tru === 'number' ? ban_cuc_bo.phien_ban_phan_bo_luu_tru : 0;
            const tam_dung_xuong_dong_goc = doc_gia_tri_uu_tien(ban_dong_bo, ban_cuc_bo, 'nghi_xuong_dong');
            const nghi_thong_minh_goc = doc_gia_tri_uu_tien(ban_dong_bo, ban_cuc_bo, 'smartPauses');

            for (const khoa_muc of cac_khoa_dong_bo_chuan) {
                if ((may_doc_ngung_ho_tro || ket_qua_giong_hien_tai.co_khoa_giong_040)
                    && (khoa_muc === 'may_doc' || khoa_muc === 'chi_so_giong' || khoa_muc === 'ten_giong')) {
                    continue;
                }
                let gia_tri_goc = doc_gia_tri_uu_tien(ban_dong_bo, ban_cuc_bo, khoa_muc);
                if (khoa_muc === 'nghi_xuong_dong' && gia_tri_goc === undefined && nghi_thong_minh_goc !== undefined && phien_ban_phan_bo_cu < 4) {
                    gia_tri_goc = nghi_thong_minh_goc;
                }
                if (gia_tri_goc === undefined && khoa_muc !== 'nghi_xuong_dong') continue;
                if (gia_tri_goc === undefined && tam_dung_xuong_dong_goc === undefined && (nghi_thong_minh_goc === undefined || phien_ban_phan_bo_cu >= 4)) continue;

                const gia_tri_nen = nen_gia_tri_khoa(khoa_muc, gia_tri_goc);
                if (gia_tri_nen !== undefined) {
                    if (!ban_dong_bo || JSON.stringify(ban_dong_bo[khoa_muc]) !== JSON.stringify(gia_tri_nen)) {
                        dong_bo_cap_nhat[khoa_muc] = gia_tri_nen;
                    }
                } else if (ban_dong_bo && ban_dong_bo[khoa_muc] !== undefined && !khoa_xoa_dong_bo.includes(khoa_muc)) {
                    khoa_xoa_dong_bo.push(khoa_muc);
                }
            }

            await luu_va_don_dep_luu_tru(cuc_bo_cap_nhat, dong_bo_cap_nhat, khoa_xoa_cuc_bo, khoa_xoa_dong_bo);
            const co_phan_bo = { phien_ban_phan_bo_luu_tru: phien_ban_phan_bo_luu_tru };
            if (!da_phan_bo_moi) {
                await goi_luu_tru_bat_dong_bo(ham_goi_lai => chrome.storage.local.set(co_phan_bo, ham_goi_lai));
            }
            const cuc_bo_sau = ap_dung_ban_sao_sau_luu(ban_cuc_bo, { ...cuc_bo_cap_nhat, ...co_phan_bo }, khoa_xoa_cuc_bo);
            const dong_bo_sau = ap_dung_ban_sao_sau_luu(ban_dong_bo, dong_bo_cap_nhat, khoa_xoa_dong_bo);
            return {
                da_chuyen_doi: true,
                phien_ban_moi: phien_ban_chuan,
                da_can_bang_luu_tru: true,
                du_lieu_cuc_bo: cuc_bo_sau,
                du_lieu_dong_bo: dong_bo_sau
            };
        } catch (loi_bat_duoc) {
            return { da_chuyen_doi: false, loi: loi_bat_duoc };
        }
    };

    tien_trinh_khoi_chay = (typeof navigator !== 'undefined' && navigator.locks && typeof navigator.locks.request === 'function')
        ? navigator.locks.request('stv_khoa_chuyen_doi', thuc_thi_chuyen_doi)
        : thuc_thi_chuyen_doi();

    return tien_trinh_khoi_chay.finally(() => {
        tien_trinh_khoi_chay = null;
    });
}

const tap_khoa_nhan_dien_nhap = new Set([
    ...cac_khoa_cuc_bo_chuan,
    ...cac_khoa_dong_bo_chuan,
    ...danh_sach_khoa_cu,
    'smartPauses',
    'cai_dat_ten_mien',
    'tu_dong_cuon_trang',
    'tu_dong_vuot_xac_thuc',
    'mau_chu_doc',
    'mau_nen_doc',
    'do_mo_nen_doc',
    'cau_hinh_html_tuy_chinh'
]);

// Kiểm tra phiên bản và cấu trúc tệp JSON nhập
export function kiem_tra_phien_ban_nhap(du_lieu_tho) {
    if (!du_lieu_tho || typeof du_lieu_tho !== 'object' || Array.isArray(du_lieu_tho)) {
        throw new Error('Dữ liệu JSON không hợp lệ');
    }

    const co_truong_phien_ban = Object.prototype.hasOwnProperty.call(du_lieu_tho, 'phien_ban')
        || Object.prototype.hasOwnProperty.call(du_lieu_tho, 'phienBan');
    if (co_truong_phien_ban) {
        const phien_ban_tho = du_lieu_tho.phien_ban !== undefined ? du_lieu_tho.phien_ban : du_lieu_tho['phienBan'];
        const phien_ban_sach = typeof phien_ban_tho === 'string' ? phien_ban_tho.trim() : '';
        if (!/^\d+\.\d+(?:\.\d+)?$/.test(phien_ban_sach)) {
            throw new Error(`Phiên bản tệp không hợp lệ: ${String(phien_ban_tho)}`);
        }
        if (so_sanh_phien_ban(phien_ban_sach, '0.4.0') < 0 || so_sanh_phien_ban(phien_ban_sach, '0.5.0') >= 0) {
            throw new Error(`Phiên bản tệp (${phien_ban_sach}) không được hỗ trợ`);
        }
    }

    if (du_lieu_tho.dinh_dang_sao_luu !== undefined
        && du_lieu_tho.dinh_dang_sao_luu !== 'DocTruyenSTV_v2'
        && du_lieu_tho.dinh_dang_sao_luu !== 'chuyen_doi_v0.4.1') {
        throw new Error(`Định dạng sao lưu không được hỗ trợ: ${String(du_lieu_tho.dinh_dang_sao_luu)}`);
    }

    const la_goi_chuan = du_lieu_tho.dinh_dang_sao_luu === 'DocTruyenSTV_v2'
        || du_lieu_tho.dinh_dang_sao_luu === 'chuyen_doi_v0.4.1'
        || (!du_lieu_tho.local && !du_lieu_tho.cuc_bo && !du_lieu_tho.sync && !du_lieu_tho.dong_bo
            && (du_lieu_tho.cai_dat_chung !== undefined || du_lieu_tho.tu_dien_phat_am !== undefined
                || du_lieu_tho.danh_sach_truyen !== undefined || du_lieu_tho.dong_co_tuy_chinh !== undefined
                || du_lieu_tho.hen_gio_dung !== undefined || du_lieu_tho.xem_truoc_v042 !== undefined));
    const co_phan_tang = Boolean(du_lieu_tho.local || du_lieu_tho.cuc_bo || du_lieu_tho.sync || du_lieu_tho.dong_bo);

    if (co_phan_tang) {
        for (const khoa_tang of ['local', 'cuc_bo', 'sync', 'dong_bo']) {
            const vung = du_lieu_tho[khoa_tang];
            if (vung !== undefined && (!vung || typeof vung !== 'object' || Array.isArray(vung))) {
                throw new Error(`Cấu trúc vùng ${khoa_tang} không hợp lệ`);
            }
        }
        if (!co_truong_phien_ban) {
            const tap_khoa_tang = [
                ...Object.keys(du_lieu_tho.local || du_lieu_tho.cuc_bo || {}),
                ...Object.keys(du_lieu_tho.sync || du_lieu_tho.dong_bo || {})
            ];
            if (!tap_khoa_tang.some(khoa_muc => tap_khoa_nhan_dien_nhap.has(khoa_muc))) {
                throw new Error('Tệp JSON không phải sao lưu của Đọc Truyện STV');
            }
        }
    } else if (!la_goi_chuan) {
        const co_khoa_stv = Object.keys(du_lieu_tho).some(khoa_muc => tap_khoa_nhan_dien_nhap.has(khoa_muc));
        if (!co_khoa_stv) {
            throw new Error('Tệp JSON không phải sao lưu của Đọc Truyện STV');
        }
    }

    return true;
}

// Kiểm tra giá trị nhập có phải số hữu hạn
function la_so_nhap_hop_le(gia_tri) {
    return gia_tri !== '' && gia_tri !== null && typeof gia_tri !== 'boolean'
        && typeof gia_tri !== 'object' && Number.isFinite(Number(gia_tri));
}

// Kiểm tra giá trị nhập có phải cờ boolean hợp lệ
function la_co_nhap_hop_le(gia_tri) {
    return typeof gia_tri === 'boolean' || gia_tri === 0 || gia_tri === 1
        || gia_tri === '0' || gia_tri === '1' || gia_tri === 'true' || gia_tri === 'false';
}

// Kiểm tra phần tử lỗi trong các mảng nhập
function thu_thap_loi_phan_tu_mang(ghi_loi, mang_truyen, mang_tu_dien, mang_dong_co) {
    if (Array.isArray(mang_truyen)) {
        mang_truyen.forEach((muc_truyen, chi_so) => {
            if (!chuan_hoa_muc_truyen(muc_truyen)) {
                ghi_loi(`danh_sach_doc[${chi_so}]`);
            }
        });
    }
    if (Array.isArray(mang_tu_dien)) {
        mang_tu_dien.forEach((muc_tu_dien, chi_so) => {
            if (!chuan_hoa_muc_tu_dien(muc_tu_dien)) {
                ghi_loi(`tu_dien_tuy_chinh[${chi_so}]`);
            }
        });
    }
    if (Array.isArray(mang_dong_co)) {
        mang_dong_co.forEach((muc_dong_co, chi_so) => {
            const la_nguon_ngung = Boolean(
                muc_dong_co && typeof muc_dong_co === 'object' && !Array.isArray(muc_dong_co)
                && (la_dong_co_ngung_ho_tro(muc_dong_co.type || muc_dong_co.loai)
                    || la_dong_co_ngung_ho_tro(muc_dong_co.id || muc_dong_co.ma))
            );
            if (!la_nguon_ngung && !chuan_hoa_dong_co_tuy_chinh(muc_dong_co)) {
                ghi_loi(`cong_cu_tuy_chinh[${chi_so}]`);
            }
        });
    }
}

// Kiểm tra kiểu dữ liệu khi nhập JSON bản cũ
function thu_thap_loi_kieu_nhap(nguon_chinh, nguon_phu = {}) {
    const cac_muc_loi = [];
    const ghi_loi = (ten_khoa) => {
        if (!cac_muc_loi.includes(ten_khoa)) cac_muc_loi.push(ten_khoa);
    };

    const khoa_mang = ['danh_sach_doc', 'tu_dien_tuy_chinh', 'cong_cu_tuy_chinh'];
    for (const khoa_muc of khoa_mang) {
        const gia_tri_muc = doc_gia_tri_uu_tien(nguon_chinh, nguon_phu, khoa_muc);
        if (gia_tri_muc !== undefined && !Array.isArray(gia_tri_muc)) {
            ghi_loi(khoa_muc);
        }
    }

    const khoa_doi_tuong = ['phim_tat_tuy_chinh', 'cau_hinh_dung_tuy_chinh', 'xem_truoc_v042'];
    for (const khoa_muc of khoa_doi_tuong) {
        const gia_tri_muc = doc_gia_tri_uu_tien(nguon_chinh, nguon_phu, khoa_muc);
        if (gia_tri_muc !== undefined && (!gia_tri_muc || typeof gia_tri_muc !== 'object' || Array.isArray(gia_tri_muc))) {
            ghi_loi(khoa_muc);
        }
    }

    const khoa_so = ['toc_do', 'am_luong', 'nghi_dau_phay', 'nghi_dau_cham', 'nghi_xuong_dong', 'chi_so_giong', 'so_doan_nap_truoc', 'dung_sau_so_chuong', 'thoi_gian_dung'];
    for (const khoa_muc of khoa_so) {
        const gia_tri_muc = doc_gia_tri_uu_tien(nguon_chinh, nguon_phu, khoa_muc);
        if (gia_tri_muc !== undefined && !la_so_nhap_hop_le(gia_tri_muc)) {
            ghi_loi(khoa_muc);
        }
    }

    const khoa_co = ['tu_dong_chuyen_chuong', 'doc_ten_truyen', 'doc_ten_chuong', 'bat_phim_tat', 'bat_nap_truoc', 'chia_doan_lon', 'hien_chuong_thong_bao', 'dang_thu_gon_trinh_phat_nho'];
    for (const khoa_muc of khoa_co) {
        const gia_tri_muc = doc_gia_tri_uu_tien(nguon_chinh, nguon_phu, khoa_muc);
        if (gia_tri_muc !== undefined && !la_co_nhap_hop_le(gia_tri_muc)) {
            ghi_loi(khoa_muc);
        }
    }

    const moc_gio = doc_gia_tri_uu_tien(nguon_chinh, nguon_phu, 'moc_thoi_gian_dung');
    if (moc_gio !== undefined && typeof moc_gio !== 'string') {
        ghi_loi('moc_thoi_gian_dung');
    }

    const chu_de = doc_gia_tri_uu_tien(nguon_chinh, nguon_phu, 'giao_dien_chu_de');
    if (chu_de !== undefined && giai_ma_chu_de(chu_de) === null) {
        ghi_loi('giao_dien_chu_de');
    }

    const mang_truyen = doc_gia_tri_uu_tien(nguon_chinh, nguon_phu, 'danh_sach_doc');
    const mang_tu_dien = doc_gia_tri_uu_tien(nguon_chinh, nguon_phu, 'tu_dien_tuy_chinh');
    const mang_dong_co = doc_gia_tri_uu_tien(nguon_chinh, nguon_phu, 'cong_cu_tuy_chinh');
    thu_thap_loi_phan_tu_mang(ghi_loi, mang_truyen, mang_tu_dien, mang_dong_co);

    return cac_muc_loi;
}

// Kiểm tra và chuẩn hóa gói dữ liệu nhập v0.4.1
function chuyen_doi_nhap_v041(du_lieu_tho) {
    const cac_muc_loi = [];
    const ghi_loi = (ten) => { if (!cac_muc_loi.includes(ten)) cac_muc_loi.push(ten); };

    if (du_lieu_tho.cai_dat_chung !== undefined && (!du_lieu_tho.cai_dat_chung || typeof du_lieu_tho.cai_dat_chung !== 'object' || Array.isArray(du_lieu_tho.cai_dat_chung))) {
        ghi_loi('cai_dat_chung');
    }
    if (du_lieu_tho.hen_gio_dung !== undefined && (!du_lieu_tho.hen_gio_dung || typeof du_lieu_tho.hen_gio_dung !== 'object' || Array.isArray(du_lieu_tho.hen_gio_dung))) {
        ghi_loi('hen_gio_dung');
    }
    if (du_lieu_tho.xem_truoc_v042 !== undefined && (!du_lieu_tho.xem_truoc_v042 || typeof du_lieu_tho.xem_truoc_v042 !== 'object' || Array.isArray(du_lieu_tho.xem_truoc_v042))) {
        ghi_loi('xem_truoc_v042');
    }
    for (const [khoa_xuat, khoa_noi_bo] of [['tu_dien_phat_am', 'tu_dien_tuy_chinh'], ['danh_sach_truyen', 'danh_sach_doc'], ['dong_co_tuy_chinh', 'cong_cu_tuy_chinh']]) {
        if (du_lieu_tho[khoa_xuat] !== undefined && !Array.isArray(du_lieu_tho[khoa_xuat])) {
            ghi_loi(khoa_noi_bo);
        }
    }

    const cai_dat_tam = (!cac_muc_loi.includes('cai_dat_chung') && du_lieu_tho.cai_dat_chung) ? du_lieu_tho.cai_dat_chung : {};
    const hen_gio_tam = (!cac_muc_loi.includes('hen_gio_dung') && du_lieu_tho.hen_gio_dung) ? du_lieu_tho.hen_gio_dung : {};
    const nguon_chuan = {};

    const anh_xa_so = [
        ['chi_so_giong', 'chi_so_giong'],
        ['toc_do', 'toc_do'],
        ['am_luong', 'am_luong'],
        ['nghi_dau_phay_ms', 'nghi_dau_phay'],
        ['nghi_dau_cham_ms', 'nghi_dau_cham'],
        ['nghi_xuong_dong_ms', 'nghi_xuong_dong'],
        ['so_doan_nap_truoc', 'so_doan_nap_truoc']
    ];
    for (const [khoa_xuat, khoa_noi_bo] of anh_xa_so) {
        const gia_tri_muc = cai_dat_tam[khoa_xuat];
        if (gia_tri_muc !== undefined) {
            if (!la_so_nhap_hop_le(gia_tri_muc)) {
                ghi_loi(khoa_noi_bo);
            } else {
                nguon_chuan[khoa_noi_bo] = Number(gia_tri_muc);
            }
        }
    }

    if (cai_dat_tam.giao_dien_chu_de !== undefined) {
        if (giai_ma_chu_de(cai_dat_tam.giao_dien_chu_de) === null) ghi_loi('giao_dien_chu_de');
        else nguon_chuan.giao_dien_chu_de = cai_dat_tam.giao_dien_chu_de;
    }
    if (cai_dat_tam.may_doc !== undefined) {
        if (typeof cai_dat_tam.may_doc !== 'string') ghi_loi('may_doc');
        else nguon_chuan.may_doc = cai_dat_tam.may_doc;
    }
    if (cai_dat_tam.ten_giong_doc !== undefined) {
        if (typeof cai_dat_tam.ten_giong_doc !== 'string') ghi_loi('ten_giong_doc');
        else nguon_chuan.ten_giong = cai_dat_tam.ten_giong_doc;
    }
    const cac_co_nhap = [
        ['tu_dong_chuyen_chuong', 'tu_dong_chuyen_chuong'],
        ['doc_ten_truyen', 'doc_ten_truyen'],
        ['doc_ten_chuong', 'doc_ten_chuong'],
        ['bat_phim_tat', 'bat_phim_tat'],
        ['bat_nap_truoc', 'bat_nap_truoc'],
        ['chia_doan_lon', 'chia_doan_lon'],
        ['hien_chuong_thong_bao', 'hien_chuong_thong_bao']
    ];
    for (const [ten_xuat, ten_noi_bo] of cac_co_nhap) {
        if (cai_dat_tam[ten_xuat] !== undefined) {
            if (!la_co_nhap_hop_le(cai_dat_tam[ten_xuat])) ghi_loi(ten_xuat);
            else nguon_chuan[ten_noi_bo] = cai_dat_tam[ten_xuat];
        }
    }
    if (cai_dat_tam.thay_nhanh_web !== undefined) {
        const hop_le_thay_nhanh = [0, 1, 2, '0', '1', '2', true, false, 'true', 'false', 'on', 'off', 'extreme', 'bat', 'tat', 'cuc_do'];
        if (!hop_le_thay_nhanh.includes(cai_dat_tam.thay_nhanh_web)) ghi_loi('thay_nhanh_web');
        else nguon_chuan.thay_nhanh_web = cai_dat_tam.thay_nhanh_web;
    }
    if (cai_dat_tam.che_do_trinh_phat_nho !== undefined) {
        const hop_le_che_do = [0, 1, '0', '1', 'chunk', 'chapter', 'doan', 'chuong'];
        if (!hop_le_che_do.includes(cai_dat_tam.che_do_trinh_phat_nho)) ghi_loi('che_do_trinh_phat_nho');
        else nguon_chuan.che_do_trinh_phat_nho = cai_dat_tam.che_do_trinh_phat_nho;
    }
    if (cai_dat_tam.vung_azure !== undefined) {
        if (typeof cai_dat_tam.vung_azure !== 'string') ghi_loi('vung_azure');
        else nguon_chuan.azure_vung = cai_dat_tam.vung_azure;
    }
    if (cai_dat_tam.phim_tat !== undefined) {
        if (!cai_dat_tam.phim_tat || typeof cai_dat_tam.phim_tat !== 'object' || Array.isArray(cai_dat_tam.phim_tat)) ghi_loi('phim_tat_tuy_chinh');
        else nguon_chuan.phim_tat_tuy_chinh = cai_dat_tam.phim_tat;
    }

    if (hen_gio_tam.sau_so_chuong !== undefined) {
        if (!la_so_nhap_hop_le(hen_gio_tam.sau_so_chuong) || Number(hen_gio_tam.sau_so_chuong) < 0) ghi_loi('sau_so_chuong');
        else nguon_chuan.dung_sau_so_chuong = Number(hen_gio_tam.sau_so_chuong);
    }
    if (hen_gio_tam.phut_dung !== undefined) {
        if (!la_so_nhap_hop_le(hen_gio_tam.phut_dung) || Number(hen_gio_tam.phut_dung) < 0) ghi_loi('phut_dung');
        else nguon_chuan.thoi_gian_dung = Number(hen_gio_tam.phut_dung);
    }
    if (hen_gio_tam.moc_thoi_gian !== undefined) {
        if (typeof hen_gio_tam.moc_thoi_gian !== 'string') ghi_loi('moc_thoi_gian');
        else nguon_chuan.moc_thoi_gian_dung = hen_gio_tam.moc_thoi_gian;
    }
    if (hen_gio_tam.tuy_chinh !== undefined) {
        if (!hen_gio_tam.tuy_chinh || typeof hen_gio_tam.tuy_chinh !== 'object' || Array.isArray(hen_gio_tam.tuy_chinh)) ghi_loi('cau_hinh_dung_tuy_chinh');
        else nguon_chuan.cau_hinh_dung_tuy_chinh = hen_gio_tam.tuy_chinh;
    }

    if (!cac_muc_loi.includes('xem_truoc_v042') && du_lieu_tho.xem_truoc_v042) {
        if (du_lieu_tho.xem_truoc_v042.do_mo_nen_doc !== undefined && !la_so_nhap_hop_le(du_lieu_tho.xem_truoc_v042.do_mo_nen_doc)) {
            ghi_loi('xem_truoc_v042.do_mo_nen_doc');
        } else {
            const xem_truoc_nhap = trich_xuat_xem_truoc_v042({ xem_truoc_v042: du_lieu_tho.xem_truoc_v042 }, {});
            if (xem_truoc_nhap) nguon_chuan.xem_truoc_v042 = xem_truoc_nhap;
        }
    }

    const co_loi_nhom = (ten_nhom) => cac_muc_loi.some(phan_tu => phan_tu === ten_nhom || String(phan_tu).startsWith(`${ten_nhom}[`));

    thu_thap_loi_phan_tu_mang(
        ghi_loi,
        !co_loi_nhom('danh_sach_doc') ? du_lieu_tho.danh_sach_truyen : undefined,
        !co_loi_nhom('tu_dien_tuy_chinh') ? du_lieu_tho.tu_dien_phat_am : undefined,
        !co_loi_nhom('cong_cu_tuy_chinh') ? du_lieu_tho.dong_co_tuy_chinh : undefined
    );

    if (!co_loi_nhom('tu_dien_tuy_chinh') && Array.isArray(du_lieu_tho.tu_dien_phat_am)) {
        nguon_chuan.tu_dien_tuy_chinh = chuan_hoa_danh_sach_tu_dien(du_lieu_tho.tu_dien_phat_am);
    }

    if (!co_loi_nhom('danh_sach_doc') && Array.isArray(du_lieu_tho.danh_sach_truyen)) {
        nguon_chuan.danh_sach_doc = chuan_hoa_danh_sach_truyen(du_lieu_tho.danh_sach_truyen);
    }

    if (!co_loi_nhom('cong_cu_tuy_chinh') && Array.isArray(du_lieu_tho.dong_co_tuy_chinh)) {
        nguon_chuan.cong_cu_tuy_chinh = du_lieu_tho.dong_co_tuy_chinh.map(chuan_hoa_dong_co_tuy_chinh).filter(Boolean);
    }

    const cuc_bo_hop_le = {};
    for (const khoa of cac_khoa_cuc_bo_chuan) {
        const gia_tri_da_nen = nen_gia_tri_khoa(khoa, nguon_chuan[khoa]);
        if (gia_tri_da_nen !== undefined) cuc_bo_hop_le[khoa] = gia_tri_da_nen;
    }
    const dong_bo_hop_le = {};
    for (const khoa of cac_khoa_dong_bo_chuan) {
        const gia_tri_da_nen = nen_gia_tri_khoa(khoa, nguon_chuan[khoa]);
        if (gia_tri_da_nen !== undefined) dong_bo_hop_le[khoa] = gia_tri_da_nen;
    }

    cuc_bo_hop_le.phien_ban_du_lieu = phien_ban_chuan;
    cuc_bo_hop_le.phien_ban_phan_bo_luu_tru = phien_ban_phan_bo_luu_tru;

    return {
        phien_ban: du_lieu_tho.phien_ban || phien_ban_chuan,
        dinh_dang_sao_luu: 'DocTruyenSTV_v2',
        local: cuc_bo_hop_le,
        sync: dong_bo_hop_le,
        da_chuyen_doi: false,
        cac_muc_loi
    };
}

// Chuyển đổi gói JSON nhập sang phân tầng v0.4.1
export function chuyen_doi_du_lieu_nhap(du_lieu_tho) {
    kiem_tra_phien_ban_nhap(du_lieu_tho);

    const la_goi_chuan = du_lieu_tho.dinh_dang_sao_luu === 'DocTruyenSTV_v2'
        || du_lieu_tho.dinh_dang_sao_luu === 'chuyen_doi_v0.4.1'
        || (!du_lieu_tho.local && !du_lieu_tho.cuc_bo && !du_lieu_tho.sync && !du_lieu_tho.dong_bo
            && (du_lieu_tho.cai_dat_chung !== undefined || du_lieu_tho.tu_dien_phat_am !== undefined
                || du_lieu_tho.danh_sach_truyen !== undefined || du_lieu_tho.dong_co_tuy_chinh !== undefined
                || du_lieu_tho.hen_gio_dung !== undefined || du_lieu_tho.xem_truoc_v042 !== undefined));
    if (la_goi_chuan) {
        return chuyen_doi_nhap_v041(du_lieu_tho);
    }

    const phien_ban = du_lieu_tho.phien_ban || du_lieu_tho['phienBan'];
    const co_phan_tang = Boolean(du_lieu_tho.local || du_lieu_tho.cuc_bo || du_lieu_tho.sync || du_lieu_tho.dong_bo);

    // Nén dữ liệu nếu tệp đã phân tầng
    if (phien_ban && so_sanh_phien_ban(phien_ban, phien_ban_chuan) >= 0 && co_phan_tang) {
        const nguon_cuc_bo = du_lieu_tho.local || du_lieu_tho.cuc_bo || {};
        const nguon_dong_bo = du_lieu_tho.sync || du_lieu_tho.dong_bo || {};
        const cac_muc_loi = thu_thap_loi_kieu_nhap(nguon_cuc_bo, nguon_dong_bo);
        const co_loi_khoa = (ten_khoa) => cac_muc_loi.some(phan_tu => phan_tu === ten_khoa || String(phan_tu).startsWith(`${ten_khoa}[`));

        const cuc_bo_hop_le = {};
        for (const khoa of cac_khoa_cuc_bo_chuan) {
            if (co_loi_khoa(khoa)) continue;
            if (khoa === 'xem_truoc_v042') {
                const xem_truoc = trich_xuat_xem_truoc_v042(nguon_cuc_bo, nguon_dong_bo);
                if (xem_truoc) cuc_bo_hop_le.xem_truoc_v042 = xem_truoc;
                continue;
            }
            let gia_tri = doc_gia_tri_uu_tien(nguon_cuc_bo, nguon_dong_bo, khoa);
            if (khoa === 'nghi_xuong_dong' && gia_tri === undefined) {
                gia_tri = doc_gia_tri_uu_tien(nguon_cuc_bo, nguon_dong_bo, 'smartPauses');
            }
            if (khoa === 'danh_sach_doc' && Array.isArray(gia_tri)) {
                gia_tri = chuan_hoa_danh_sach_truyen(gia_tri);
            }
            if (khoa === 'tu_dien_tuy_chinh' && Array.isArray(gia_tri)) {
                gia_tri = chuan_hoa_danh_sach_tu_dien(gia_tri);
            }
            if (khoa === 'cong_cu_tuy_chinh' && Array.isArray(gia_tri)) {
                gia_tri = gia_tri.map(chuan_hoa_dong_co_tuy_chinh).filter(Boolean);
            }
            const gia_tri_da_nen = nen_gia_tri_khoa(khoa, gia_tri);
            if (gia_tri_da_nen !== undefined) cuc_bo_hop_le[khoa] = gia_tri_da_nen;
        }

        const dong_bo_hop_le = {};
        const may_doc_nhap = doc_gia_tri_uu_tien(nguon_dong_bo, nguon_cuc_bo, 'may_doc');
        const may_doc_nhap_ngung_ho_tro = la_dong_co_ngung_ho_tro(may_doc_nhap);
        for (const khoa of cac_khoa_dong_bo_chuan) {
            if (co_loi_khoa(khoa)) continue;
            if (may_doc_nhap_ngung_ho_tro && (khoa === 'may_doc' || khoa === 'chi_so_giong' || khoa === 'ten_giong')) continue;
            let gia_tri = doc_gia_tri_uu_tien(nguon_dong_bo, nguon_cuc_bo, khoa);
            if (khoa === 'nghi_xuong_dong' && gia_tri === undefined) {
                gia_tri = doc_gia_tri_uu_tien(nguon_dong_bo, nguon_cuc_bo, 'smartPauses');
            }
            const gia_tri_da_nen = nen_gia_tri_khoa(khoa, gia_tri);
            if (gia_tri_da_nen !== undefined) dong_bo_hop_le[khoa] = gia_tri_da_nen;
        }

        cuc_bo_hop_le.phien_ban_du_lieu = phien_ban_chuan;
        cuc_bo_hop_le.phien_ban_phan_bo_luu_tru = phien_ban_phan_bo_luu_tru;

        return {
            phien_ban: phien_ban,
            local: cuc_bo_hop_le,
            sync: dong_bo_hop_le,
            da_chuyen_doi: false,
            cac_muc_loi
        };
    }

    // Bóc tách và di trú nếu là tệp bản cũ
    const phan_cuc_bo = (du_lieu_tho.local && typeof du_lieu_tho.local === 'object' && !Array.isArray(du_lieu_tho.local))
        ? du_lieu_tho.local
        : ((du_lieu_tho.cuc_bo && typeof du_lieu_tho.cuc_bo === 'object' && !Array.isArray(du_lieu_tho.cuc_bo)) ? du_lieu_tho.cuc_bo : {});
    const phan_dong_bo = (du_lieu_tho.sync && typeof du_lieu_tho.sync === 'object' && !Array.isArray(du_lieu_tho.sync))
        ? du_lieu_tho.sync
        : ((du_lieu_tho.dong_bo && typeof du_lieu_tho.dong_bo === 'object' && !Array.isArray(du_lieu_tho.dong_bo)) ? du_lieu_tho.dong_bo : {});
    const nguon_phang = co_phan_tang ? { ...phan_cuc_bo, ...phan_dong_bo } : du_lieu_tho;
    const cac_muc_loi = thu_thap_loi_kieu_nhap(nguon_phang);
    const co_loi_khoa = (ten_khoa) => cac_muc_loi.some(phan_tu => phan_tu === ten_khoa || String(phan_tu).startsWith(`${ten_khoa}[`));

    const cuc_bo_chuan = chuyen_doi_cuc_bo_040_sang_041(nguon_phang);
    const dong_bo_chuan = chuyen_doi_dong_bo_040_sang_041(nguon_phang);

    // Lọc bỏ khóa lạ hoặc khóa sai kiểu
    const cuc_bo_cuoi_cung = {};
    for (const khoa of cac_khoa_cuc_bo_chuan) {
        if (!co_loi_khoa(khoa) && cuc_bo_chuan[khoa] !== undefined) cuc_bo_cuoi_cung[khoa] = cuc_bo_chuan[khoa];
    }

    const dong_bo_cuoi_cung = {};
    for (const khoa of cac_khoa_dong_bo_chuan) {
        if (!co_loi_khoa(khoa) && dong_bo_chuan[khoa] !== undefined) dong_bo_cuoi_cung[khoa] = dong_bo_chuan[khoa];
    }

    return {
        phien_ban: phien_ban_chuan,
        local: cuc_bo_cuoi_cung,
        sync: dong_bo_cuoi_cung,
        da_chuyen_doi: true,
        cac_muc_loi
    };
}

// Đọc cài đặt tách biệt từ sync và local
export function doc_cai_dat_hop_nhat(cac_khoa, xu_ly) {
    if (typeof chrome === 'undefined' || !chrome.storage || !chrome.storage.local) return;
    const mang = Array.isArray(cac_khoa) ? cac_khoa : [cac_khoa];
    const khoa_dong_bo = mang.filter(khoa_muc => tap_khoa_dong_bo.has(khoa_muc));
    const khoa_cuc_bo = mang.filter(khoa_muc => !tap_khoa_dong_bo.has(khoa_muc));
    const doc_cuc_bo = khoa_cuc_bo.length > 0
        ? doc_luu_tru_bat_dong_bo(chrome.storage.local, khoa_cuc_bo).catch(() => ({}))
        : Promise.resolve({});
    const doc_dong_bo = khoa_dong_bo.length > 0
        ? (chrome.storage.sync
            ? doc_luu_tru_bat_dong_bo(chrome.storage.sync, khoa_dong_bo).catch(() => ({}))
            : doc_luu_tru_bat_dong_bo(chrome.storage.local, khoa_dong_bo).catch(() => ({})))
        : Promise.resolve({});
    Promise.all([doc_cuc_bo, doc_dong_bo]).then(([ban_cuc_bo, ban_dong_bo]) => {
        const ket_qua = { ...ban_cuc_bo, ...ban_dong_bo };
        if (typeof xu_ly === 'function') xu_ly(ket_qua);
    });
}

// Ghi từng khóa vào đúng vùng sync hoặc local
export function ghi_cai_dat_kep(du_lieu) {
    if (typeof chrome === 'undefined' || !chrome.storage || !chrome.storage.local || !du_lieu || typeof du_lieu !== 'object') return;
    const { du_lieu_ghi, khoa_xoa } = nen_tap_du_lieu(du_lieu);
    const bao_loi = (nguon) => (loi_bat_duoc) => {
        if (loi_bat_duoc) console.warn(`[DocTruyenSTV] Lỗi lưu ${nguon}:`, loi_bat_duoc.message || loi_bat_duoc);
    };
    const ghi_dong_bo = {};
    const ghi_cuc_bo = {};
    for (const [khoa_muc, gia_tri_muc] of Object.entries(du_lieu_ghi)) {
        if (tap_khoa_dong_bo.has(khoa_muc) && chrome.storage.sync) ghi_dong_bo[khoa_muc] = gia_tri_muc;
        else ghi_cuc_bo[khoa_muc] = gia_tri_muc;
    }
    const xoa_dong_bo = khoa_xoa.filter(khoa_muc => tap_khoa_dong_bo.has(khoa_muc) && chrome.storage.sync);
    const xoa_cuc_bo = khoa_xoa.filter(khoa_muc => !tap_khoa_dong_bo.has(khoa_muc) || !chrome.storage.sync);

    if (Object.keys(ghi_cuc_bo).length > 0) {
        goi_luu_tru_bat_dong_bo(ham_goi_lai => chrome.storage.local.set(ghi_cuc_bo, ham_goi_lai)).catch(bao_loi('local.set'));
    }
    if (Object.keys(ghi_dong_bo).length > 0 && chrome.storage.sync) {
        goi_luu_tru_bat_dong_bo(ham_goi_lai => chrome.storage.sync.set(ghi_dong_bo, ham_goi_lai)).catch(bao_loi('sync.set'));
    }
    if (xoa_cuc_bo.length > 0) {
        goi_luu_tru_bat_dong_bo(ham_goi_lai => chrome.storage.local.remove(xoa_cuc_bo, ham_goi_lai)).catch(bao_loi('local.remove'));
    }
    if (xoa_dong_bo.length > 0 && chrome.storage.sync) {
        goi_luu_tru_bat_dong_bo(ham_goi_lai => chrome.storage.sync.remove(xoa_dong_bo, ham_goi_lai)).catch(bao_loi('sync.remove'));
    }
}

// === Xuất đối tượng toàn cục ===

// Gắn lên phạm vi toàn cục
if (typeof self !== 'undefined') {
    self.doc_truyen_stv_chuyen_doi = {
        la_nguon_khong_nap_truoc,
        tinh_so_doan_nap_truoc,
        chuoi_kiem_tra_api,
        so_lan_do_toc_do,
        lay_nguong_thay_nhanh_ms,
        tinh_toc_do_phan_hoi,
        cap_nhat_toc_do_tu_doan,
        uoc_tinh_thoi_gian_tai_ms,
        phien_ban_chuan,
        phien_ban_phan_bo_luu_tru,
        bang_khoa_cu_sang_moi,
        bang_khoa_moi_sang_cu,
        khoa_chi_cuc_bo,
        cac_khoa_cuc_bo_chuan,
        cac_khoa_dong_bo_chuan,
        phim_tat_mac_dinh,
        la_dong_co_ngung_ho_tro,
        doc_cai_dat_hop_nhat,
        ghi_cai_dat_kep,
        giai_ma_co_hieu,
        giai_ma_chu_de,
        giai_ma_thay_nhanh_web,
        giai_ma_che_do_nho_trinh_phat,
        chuan_hoa_doi_tuong_phim_tat,
        chuan_hoa_cau_hinh_dung,
        chuan_hoa_thong_tin_truyen,
        chuan_hoa_trang_thai_cuoi,
        giai_ma_phim_tat,
        nen_gia_tri_khoa,
        nen_tap_du_lieu,
        so_sanh_phien_ban,
        chuan_hoa_muc_truyen,
        chuan_hoa_danh_sach_truyen,
        kiem_tra_url_api_hop_le,
        chuan_hoa_dong_co_tuy_chinh,
        chuyen_doi_dong_bo_040_sang_041,
        chuyen_doi_cuc_bo_040_sang_041,
        chuyen_doi_du_lieu_khoi_chay,
        kiem_tra_phien_ban_nhap,
        chuyen_doi_du_lieu_nhap,
        ghi_de_du_lieu_nhap,
        thuc_thi_khoa_danh_sach_doc,
        thuc_thi_khoa_dong_co,
        lam_sach_dong_co_xuat,
        tao_goi_du_lieu_xuat,
        tai_xuong_json
    };
}
