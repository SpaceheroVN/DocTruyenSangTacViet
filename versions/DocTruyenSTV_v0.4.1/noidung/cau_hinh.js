'use strict';

// Cấu hình, lưu trữ hợp nhất và cache IndexedDB

var doc_truyen_stv_tien_ich = window.doc_truyen_stv_tien_ich || {};

// === Ngữ cảnh và đọc/ghi cài đặt ===

// Kiểm tra ngữ cảnh extension còn hợp lệ
doc_truyen_stv_tien_ich.la_ngu_canh_hop_le = function() {
    try {
        return Boolean(typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.id);
    } catch (bo_qua) {
        return false;
    }
};

doc_truyen_stv_tien_ich.tap_khoa_dong_bo = new Set([
    'toc_do', 'am_luong', 'tu_dong_chuyen_chuong', 'giao_dien_chu_de', 'doc_ten_truyen', 'doc_ten_chuong',
    'nghi_dau_phay', 'nghi_dau_cham', 'nghi_xuong_dong', 'bat_phim_tat', 'phim_tat_tuy_chinh', 'cau_hinh_dung_tuy_chinh',
    'dung_sau_so_chuong', 'thoi_gian_dung', 'moc_thoi_gian_dung', 'may_doc', 'chi_so_giong', 'ten_giong',
    'thay_nhanh_web', 'bat_nap_truoc', 'so_doan_nap_truoc', 'chia_doan_lon',
    'hien_chuong_thong_bao', 'che_do_trinh_phat_nho', 'dang_thu_gon_trinh_phat_nho', 'trinh_phat_nho_trai', 'trinh_phat_nho_duoi'
]);

// Đọc cài đặt tách biệt từ sync và local
doc_truyen_stv_tien_ich.doc_cai_dat_hop_nhat = function(cac_khoa, xu_ly) {
    if (!doc_truyen_stv_tien_ich.la_ngu_canh_hop_le()) return;
    try {
        if (typeof chrome === 'undefined' || !chrome.storage || !chrome.storage.local) return;
        const mang = Array.isArray(cac_khoa) ? cac_khoa : [cac_khoa];
        const khoa_dong_bo = mang.filter(khoa_muc => doc_truyen_stv_tien_ich.tap_khoa_dong_bo.has(khoa_muc));
        const khoa_cuc_bo = mang.filter(khoa_muc => !doc_truyen_stv_tien_ich.tap_khoa_dong_bo.has(khoa_muc));
        const doc_local = khoa_cuc_bo.length > 0
            ? new Promise(ket_qua_phan_hoi => chrome.storage.local.get(khoa_cuc_bo, d => {
                ket_qua_phan_hoi(!chrome.runtime?.lastError && d ? d : {});
            }))
            : Promise.resolve({});
        const doc_sync = khoa_dong_bo.length > 0
            ? (chrome.storage.sync
                ? new Promise(ket_qua_phan_hoi => chrome.storage.sync.get(khoa_dong_bo, d => {
                    ket_qua_phan_hoi(!chrome.runtime?.lastError && d ? d : {});
                }))
                : new Promise(ket_qua_phan_hoi => chrome.storage.local.get(khoa_dong_bo, d => {
                    ket_qua_phan_hoi(!chrome.runtime?.lastError && d ? d : {});
                })))
            : Promise.resolve({});
        Promise.all([doc_local, doc_sync]).then(([ban_cuc_bo, ban_dong_bo]) => {
            if (!doc_truyen_stv_tien_ich.la_ngu_canh_hop_le()) return;
            const ket_qua = { ...ban_cuc_bo, ...ban_dong_bo };
            if (typeof xu_ly === 'function') xu_ly(ket_qua);
        }).catch(() => {});
    } catch (bo_qua) {}
};

// Mặc định và nén cài đặt đồng bộ chuyen_doi.js
doc_truyen_stv_tien_ich.phim_tat_mac_dinh = {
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

doc_truyen_stv_tien_ich.giai_ma_co_hieu = function(gia_tri, mac_dinh = false) {
    if (gia_tri === undefined || gia_tri === null) return mac_dinh;
    if (gia_tri === false || gia_tri === 0 || gia_tri === '0' || gia_tri === 'false') return false;
    return Boolean(gia_tri);
};

doc_truyen_stv_tien_ich.giai_ma_chu_de = function(gia_tri) {
    if (gia_tri === 'light' || gia_tri === 'sang' || gia_tri === 1 || gia_tri === '1') return 'light';
    if (gia_tri === 'dark' || gia_tri === 'toi' || gia_tri === 0 || gia_tri === '0') return 'dark';
    return null;
};

doc_truyen_stv_tien_ich.giai_ma_thay_nhanh_web = function(gia_tri) {
    if (gia_tri === 2 || gia_tri === '2' || gia_tri === 'extreme' || gia_tri === 'cuc_do') return 'extreme';
    if (gia_tri === 1 || gia_tri === '1' || gia_tri === true || gia_tri === 'true' || gia_tri === 'on' || gia_tri === 'bat') return 'on';
    return 'off';
};

doc_truyen_stv_tien_ich.giai_ma_che_do_nho_trinh_phat = function(gia_tri) {
    return (gia_tri === 1 || gia_tri === '1' || gia_tri === 'chunk' || gia_tri === 'doan') ? 'chunk' : 'chapter';
};

doc_truyen_stv_tien_ich.giai_ma_phim_tat = function(gia_tri) {
    if (gia_tri && typeof gia_tri === 'object' && !Array.isArray(gia_tri)) {
        return { ...doc_truyen_stv_tien_ich.phim_tat_mac_dinh, ...gia_tri };
    }
    return { ...doc_truyen_stv_tien_ich.phim_tat_mac_dinh };
};

doc_truyen_stv_tien_ich.chuan_hoa_ghi_kep = function(du_lieu) {
    const so_mac_dinh = { toc_do: 1, am_luong: 1, nghi_dau_phay: 300, nghi_dau_cham: 800, nghi_xuong_dong: 1200, chi_so_giong: 0 };
    const co_hieu_mac_dinh_bat = new Set([
        'tu_dong_chuyen_chuong', 'doc_ten_truyen', 'doc_ten_chuong', 'bat_phim_tat',
        'bat_nap_truoc', 'chia_doan_lon', 'hien_chuong_thong_bao'
    ]);
    const co_hieu_mac_dinh_tat = new Set(['dang_thu_gon_trinh_phat_nho', 'co_tin_moi_thong_bao']);
    const khoa_xoa_neu_rong = new Set([
        'ten_giong', 'azure_khoa', 'azure_vung', 'gcp_khoa',
        'moc_thong_bao_cache', 'moc_thong_bao_da_doc', 'noi_dung_thong_bao_cache',
        'trinh_phat_nho_trai', 'trinh_phat_nho_duoi', 'moc_thoi_gian_dung'
    ]);
    const khoa_mang = new Set(['danh_sach_doc', 'tu_dien_tuy_chinh', 'cong_cu_tuy_chinh']);
    const du_lieu_ghi = {};
    const khoa_xoa = [];

    for (const [khoa_muc, gia_tri_muc] of Object.entries(du_lieu || {})) {
        if (khoa_muc === 'smartPauses' || gia_tri_muc === undefined || gia_tri_muc === null) {
            khoa_xoa.push(khoa_muc);
            continue;
        }
        let gia_tri_da_nen = gia_tri_muc;
        if (Object.prototype.hasOwnProperty.call(so_mac_dinh, khoa_muc)) {
            const so = Number(gia_tri_muc);
            gia_tri_da_nen = (!Number.isFinite(so) || so === so_mac_dinh[khoa_muc]) ? undefined : so;
        } else if (khoa_muc === 'so_doan_nap_truoc') {
            const so = parseInt(gia_tri_muc, 10);
            const khep_kin = Number.isFinite(so) ? Math.max(1, Math.min(12, so)) : 3;
            gia_tri_da_nen = khep_kin === 3 ? undefined : khep_kin;
        } else if (co_hieu_mac_dinh_bat.has(khoa_muc)) {
            gia_tri_da_nen = doc_truyen_stv_tien_ich.giai_ma_co_hieu(gia_tri_muc, true) ? undefined : 0;
        } else if (co_hieu_mac_dinh_tat.has(khoa_muc)) {
            gia_tri_da_nen = doc_truyen_stv_tien_ich.giai_ma_co_hieu(gia_tri_muc, false) ? 1 : undefined;
        } else if (khoa_muc === 'giao_dien_chu_de') {
            const cai_dat_tam = doc_truyen_stv_tien_ich.giai_ma_chu_de(gia_tri_muc);
            gia_tri_da_nen = cai_dat_tam === 'light' ? 1 : (cai_dat_tam === 'dark' ? 0 : undefined);
        } else if (khoa_muc === 'thay_nhanh_web') {
            const thay_nhanh_tam = doc_truyen_stv_tien_ich.giai_ma_thay_nhanh_web(gia_tri_muc);
            gia_tri_da_nen = thay_nhanh_tam === 'on' ? 1 : (thay_nhanh_tam === 'extreme' ? 2 : undefined);
        } else if (khoa_muc === 'che_do_trinh_phat_nho') {
            gia_tri_da_nen = doc_truyen_stv_tien_ich.giai_ma_che_do_nho_trinh_phat(gia_tri_muc) === 'chunk' ? 1 : undefined;
        } else if (khoa_muc === 'may_doc') {
            const may_doc_tam = String(gia_tri_muc || '').trim();
            gia_tri_da_nen = (!may_doc_tam || may_doc_tam === 'web' || may_doc_tam === 'auto' || /^(?:elevenlabs|fpt|fish)(?:_|$)/i.test(may_doc_tam))
                ? undefined
                : may_doc_tam;
        } else if (khoa_muc === 'dung_sau_so_chuong' || khoa_muc === 'thoi_gian_dung') {
            const so = Number(gia_tri_muc);
            gia_tri_da_nen = (Number.isFinite(so) && so > 0) ? so : undefined;
        } else if (khoa_muc === 'phim_tat_tuy_chinh') {
            if (!gia_tri_muc || typeof gia_tri_muc !== 'object' || Array.isArray(gia_tri_muc)) {
                gia_tri_da_nen = undefined;
            } else {
                const da_sua = {};
                for (const [ten_phim_tat, phim_mac_dinh] of Object.entries(doc_truyen_stv_tien_ich.phim_tat_mac_dinh)) {
                    if (gia_tri_muc[ten_phim_tat] !== undefined && gia_tri_muc[ten_phim_tat] !== phim_mac_dinh) da_sua[ten_phim_tat] = gia_tri_muc[ten_phim_tat];
                }
                gia_tri_da_nen = Object.keys(da_sua).length > 0 ? da_sua : undefined;
            }
        } else if (khoa_muc === 'cau_hinh_dung_tuy_chinh') {
            gia_tri_da_nen = (gia_tri_muc && typeof gia_tri_muc === 'object' && !Array.isArray(gia_tri_muc) && Object.keys(gia_tri_muc).length > 0) ? gia_tri_muc : undefined;
        } else if (khoa_mang.has(khoa_muc)) {
            gia_tri_da_nen = (Array.isArray(gia_tri_muc) && gia_tri_muc.length > 0) ? gia_tri_muc : undefined;
        } else if (khoa_xoa_neu_rong.has(khoa_muc)) {
            gia_tri_da_nen = gia_tri_muc ? gia_tri_muc : undefined;
        }

        if (gia_tri_da_nen !== undefined) du_lieu_ghi[khoa_muc] = gia_tri_da_nen;
        else khoa_xoa.push(khoa_muc);
    }

    return { du_lieu_ghi, khoa_xoa };
};

// Ghi từng khóa vào đúng sync hoặc local, nén cờ 0/1
doc_truyen_stv_tien_ich.ghi_cai_dat_kep = function(du_lieu) {
    if (!doc_truyen_stv_tien_ich.la_ngu_canh_hop_le() || !du_lieu || typeof du_lieu !== 'object') return;
    const { du_lieu_ghi, khoa_xoa } = doc_truyen_stv_tien_ich.chuan_hoa_ghi_kep(du_lieu);
    const bao_loi_sync = (tac_vu) => () => {
        if (chrome.runtime?.lastError) {
            console.warn(`[DocTruyenSTV] Lỗi sync ${tac_vu}:`, chrome.runtime.lastError.message);
        }
    };
    const co_sync = Boolean(chrome.storage && chrome.storage.sync);
    const ghi_cuc_bo = {};
    const ghi_dong_bo = {};
    for (const [khoa_muc, gia_tri_muc] of Object.entries(du_lieu_ghi)) {
        if (co_sync && doc_truyen_stv_tien_ich.tap_khoa_dong_bo.has(khoa_muc)) ghi_dong_bo[khoa_muc] = gia_tri_muc;
        else ghi_cuc_bo[khoa_muc] = gia_tri_muc;
    }
    const xoa_dong_bo = khoa_xoa.filter(khoa_muc => co_sync && doc_truyen_stv_tien_ich.tap_khoa_dong_bo.has(khoa_muc));
    const xoa_cuc_bo = khoa_xoa.filter(khoa_muc => !co_sync || !doc_truyen_stv_tien_ich.tap_khoa_dong_bo.has(khoa_muc));
    try {
        if (Object.keys(ghi_cuc_bo).length > 0 && chrome.storage && chrome.storage.local) {
            chrome.storage.local.set(ghi_cuc_bo, () => void chrome.runtime?.lastError);
        }
        if (Object.keys(ghi_dong_bo).length > 0 && co_sync) {
            chrome.storage.sync.set(ghi_dong_bo, bao_loi_sync('set'));
        }
        if (xoa_cuc_bo.length > 0 && chrome.storage && chrome.storage.local) {
            chrome.storage.local.remove(xoa_cuc_bo, () => void chrome.runtime?.lastError);
        }
        if (xoa_dong_bo.length > 0 && co_sync) {
            chrome.storage.sync.remove(xoa_dong_bo, bao_loi_sync('remove'));
        }
    } catch (bo_qua) {}
};

// Xóa từng khóa đúng vùng sync hoặc local
doc_truyen_stv_tien_ich.xoa_cai_dat_kep = function(cac_khoa) {
    if (!doc_truyen_stv_tien_ich.la_ngu_canh_hop_le()) return;
    const mang = Array.isArray(cac_khoa) ? cac_khoa : [cac_khoa];
    if (mang.length === 0) return;
    const bao_loi_sync = () => {
        if (chrome.runtime?.lastError) {
            console.warn('[DocTruyenSTV] Lỗi sync remove:', chrome.runtime.lastError.message);
        }
    };
    const co_sync = Boolean(chrome.storage && chrome.storage.sync);
    const xoa_dong_bo = mang.filter(khoa_muc => co_sync && doc_truyen_stv_tien_ich.tap_khoa_dong_bo.has(khoa_muc));
    const xoa_cuc_bo = mang.filter(khoa_muc => !co_sync || !doc_truyen_stv_tien_ich.tap_khoa_dong_bo.has(khoa_muc));
    try {
        if (xoa_cuc_bo.length > 0 && chrome.storage && chrome.storage.local) {
            chrome.storage.local.remove(xoa_cuc_bo, () => void chrome.runtime?.lastError);
        }
        if (xoa_dong_bo.length > 0 && co_sync) {
            chrome.storage.sync.remove(xoa_dong_bo, bao_loi_sync);
        }
    } catch (bo_qua) {}
};

// Bỏ qua lỗi khi add-on bị tải lại
if (typeof window !== 'undefined') {
    window.addEventListener('error', (su_kien) => {
        if (su_kien && su_kien.message && su_kien.message.includes('Extension context invalidated')) {
            su_kien.preventDefault();
            return true;
        }
    }, true);

    window.addEventListener('unhandledrejection', (su_kien) => {
        if (su_kien && su_kien.reason && String(su_kien.reason.message || su_kien.reason).includes('Extension context invalidated')) {
            su_kien.preventDefault();
        }
    });
}

// === Từ điển, cache và tiến trình đọc ===
doc_truyen_stv_tien_ich.luu_tru_stv = {
    tu_dien_tuy_chinh: [],
    tu_dien_da_bien_dich: [],
    dong_ho_cho: null,
    du_lieu_luu_cho: null,
    cache_thong_tin: {},
    bo_nho_bia: {},
    dang_tai_tai_lieu: {},

    // Khởi tạo lưu trữ truyện và dọn cache cũ
    async khoi_tao() {
        return new Promise(dong_y => {
            if (!doc_truyen_stv_tien_ich.la_ngu_canh_hop_le()) return dong_y();
            try {
                // Dọn tàn dư IDB cũ trên web origin một lần
                try {
                    if (localStorage.getItem('stv_da_don_cache_cu') !== '2') {
                        localStorage.removeItem('STV_last_cleanup');
                        if (typeof indexedDB !== 'undefined' && indexedDB.deleteDatabase) {
                            indexedDB.deleteDatabase('STV_TTS_Cache');
                            indexedDB.deleteDatabase('stv_tts_cache');
                        }
                        localStorage.setItem('stv_da_don_cache_cu', '2');
                    }
                } catch (bo_qua) {}

                const thong_tin_truyen = this.lay_lien_ket_va_id_truyen();
                const khoa_can_doc = ['tu_dien_tuy_chinh'];
                const khoa_thong_tin = thong_tin_truyen ? `meta_${thong_tin_truyen.id_truyen}` : '';
                const khoa_bia = thong_tin_truyen ? `bia_${thong_tin_truyen.id_truyen}` : '';
                const khoa_bia_cu = thong_tin_truyen ? `cover_${thong_tin_truyen.id_truyen}` : '';
                if (khoa_thong_tin) khoa_can_doc.push(khoa_thong_tin, khoa_bia, khoa_bia_cu);

                chrome.storage.local.get(khoa_can_doc, du_lieu => {
                    if (chrome.runtime?.lastError) return dong_y();
                    this.tu_dien_tuy_chinh = (du_lieu && du_lieu.tu_dien_tuy_chinh) || [];
                    this.cap_nhat_tu_dien(this.tu_dien_tuy_chinh);
                    if (thong_tin_truyen && du_lieu) {
                        if (du_lieu[khoa_thong_tin] && du_lieu[khoa_thong_tin].gia_tri_muc === 3) {
                            this.cache_thong_tin[thong_tin_truyen.id_truyen] = du_lieu[khoa_thong_tin];
                        }
                        const url_bia_luu = (du_lieu[khoa_bia] && String(du_lieu[khoa_bia]).startsWith('http'))
                            ? String(du_lieu[khoa_bia])
                            : ((du_lieu[khoa_bia_cu] && String(du_lieu[khoa_bia_cu]).startsWith('http')) ? String(du_lieu[khoa_bia_cu]) : '');
                        if (url_bia_luu) {
                            const url_bia_chuan = url_bia_luu.toLowerCase().startsWith('http://')
                                ? 'https://' + url_bia_luu.substring(7)
                                : url_bia_luu;
                            this.bo_nho_bia[thong_tin_truyen.id_truyen] = url_bia_chuan;
                            if (url_bia_chuan !== du_lieu[khoa_bia] && doc_truyen_stv_tien_ich.la_ngu_canh_hop_le()) {
                                try { chrome.storage.local.set({ [khoa_bia]: url_bia_chuan }); } catch (bo_qua) {}
                            }
                        }
                    }
                    if (!sessionStorage.getItem('stv_da_don_bo_dem_bia')) {
                        sessionStorage.setItem('stv_da_don_bo_dem_bia', '1');
                        setTimeout(() => this.don_dep_cache_truyen_cu(thong_tin_truyen?.id_truyen || ''), 5000);
                    }
                    dong_y();
                });
            } catch (bo_qua) {
                dong_y();
            }
        });
    },

    // Dọn cache thông tin/bìa quá 30 ngày ngoài thư viện
    don_dep_cache_truyen_cu(id_truyen_hien_tai = '') {
        if (!doc_truyen_stv_tien_ich.la_ngu_canh_hop_le()) return;
        const han_cache_ms = 30 * 24 * 60 * 60 * 1000;
        const bay_gio = Date.now();
        try {
            chrome.storage.local.get(null, du_lieu => {
                if (chrome.runtime?.lastError || !du_lieu) return;
                const danh_sach_truyen = Array.isArray(du_lieu.danh_sach_doc) ? du_lieu.danh_sach_doc : [];
                const tap_id_da_luu = new Set();
                if (id_truyen_hien_tai) tap_id_da_luu.add(String(id_truyen_hien_tai));
                for (const muc of danh_sach_truyen) {
                    if (!muc || !muc.url) continue;
                    try {
                        const cac_phan = new URL(muc.url, 'https://sangtacviet.com').pathname.split('/').filter(Boolean);
                        if (cac_phan[0] === 'truyen' && cac_phan[3]) {
                            tap_id_da_luu.add(String(cac_phan[3]));
                        }
                    } catch (bo_qua) {}
                }

                const khoa_can_xoa = [];
                for (const khoa of Object.keys(du_lieu)) {
                    const khop = khoa.match(/^(meta|bia|cover)_(.+)$/);
                    if (!khop) continue;
                    const tien_to = khop[1];
                    const ma_truyen = khop[2];
                    if (tap_id_da_luu.has(ma_truyen)) continue;

                    const ban_ghi_thong_tin = du_lieu[`meta_${ma_truyen}`];
                    const moc_thoi_gian = ban_ghi_thong_tin && Number(ban_ghi_thong_tin.tham_so);
                    if (tien_to === 'cover') {
                        if (!du_lieu[`bia_${ma_truyen}`] && moc_thoi_gian && (bay_gio - moc_thoi_gian <= han_cache_ms)) {
                            continue;
                        }
                        khoa_can_xoa.push(khoa);
                    } else if (!moc_thoi_gian || (bay_gio - moc_thoi_gian > han_cache_ms)) {
                        khoa_can_xoa.push(khoa);
                    }
                }
                if (khoa_can_xoa.length > 0 && doc_truyen_stv_tien_ich.la_ngu_canh_hop_le()) {
                    try {
                        chrome.storage.local.remove(khoa_can_xoa, () => void chrome.runtime?.lastError);
                    } catch (bo_qua) {}
                }
            });
        } catch (bo_qua) {}
    },

    // Biên dịch danh sách quy tắc từ điển phát âm
    cap_nhat_tu_dien(tu_dien) {
        if (!Array.isArray(tu_dien)) return;
        this.tu_dien_da_bien_dich = tu_dien.map(quy_tac => {
            try {
                if (!quy_tac || !quy_tac[0] || typeof quy_tac[0] !== 'string') return null;
                const tu_goc = quy_tac[0].trim();
                if (!tu_goc) return null;
                const bat_dau_dau = tu_goc.startsWith('^');
                const ket_thuc_duoi = tu_goc.endsWith('$');
                const tu_da_cat = tu_goc.slice(bat_dau_dau ? 1 : 0, ket_thuc_duoi ? -1 : undefined).trim();
                if (!tu_da_cat) return null;
                let the_hien_re = this.thoat_ky_tu_regex(tu_da_cat);

                if (bat_dau_dau && ket_thuc_duoi) {
                    the_hien_re = '^' + the_hien_re + '$';
                } else if (bat_dau_dau) {
                    the_hien_re = '^' + the_hien_re + '(?=[^\\p{L}\\p{N}_]|$)';
                } else if (ket_thuc_duoi) {
                    the_hien_re = '(^|[^\\p{L}\\p{N}_])' + the_hien_re + '$';
                } else {
                    the_hien_re = '(^|[^\\p{L}\\p{N}_])' + the_hien_re + '(?=[^\\p{L}\\p{N}_]|$)';
                }
                return {
                    regex: new RegExp(the_hien_re, 'giu'),
                    thay_the: (bat_dau_dau ? '' : '$1') + (quy_tac[1] || '').replace(/\$/g, '$$$$')
                };
            } catch(muc_loai) { return null; }
        }).filter(Boolean);
    },

    // Thoát ký tự đặc biệt trước khi tạo Regex
    thoat_ky_tu_regex(chuoi) {
        return chuoi.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    },

    // Lấy đường dẫn và mã truyện từ trang hiện tại
    lay_lien_ket_va_id_truyen() {
        const tach_duong_dan = (gia_tri) => {
            if (!gia_tri) return [];
            const chuoi_tho = String(gia_tri).trim();
            if (!chuoi_tho || chuoi_tho.startsWith('#') || /^javascript:/i.test(chuoi_tho)) return [];
            try {
                const url_doi_tuong = new URL(chuoi_tho, 'https://sangtacviet.com');
                return url_doi_tuong.pathname.split('/').filter(Boolean);
            } catch (bo_qua) {
                return chuoi_tho.split(/[?#]/)[0].split('/').filter(Boolean);
            }
        };

        let lien_ket_truyen = '';
        let cac_phan = [];
        const the_ten_truyen = document.getElementById('booknameholder');
        const lien_ket_ten_truyen = the_ten_truyen ? the_ten_truyen.getAttribute('href') : '';
        const cac_phan_duong_dan = tach_duong_dan(lien_ket_ten_truyen);
        if (cac_phan_duong_dan.length >= 4 && cac_phan_duong_dan[0] === 'truyen') {
            lien_ket_truyen = lien_ket_ten_truyen;
            cac_phan = cac_phan_duong_dan;
        } else {
            const phan_url = tach_duong_dan(window.location.pathname);
            if (phan_url.length >= 4 && phan_url[0] === 'truyen') {
                lien_ket_truyen = `/${phan_url[0]}/${phan_url[1]}/${phan_url[2]}/${phan_url[3]}/`;
                cac_phan = phan_url;
            }
        }
        if (!lien_ket_truyen || cac_phan.length < 4) return null;

        return {
            lien_ket_truyen: lien_ket_truyen,
            id_truyen: cac_phan[3]
        };
    },

    // Tải trang thông tin truyện và phân tích HTML
    async tai_tai_lieu_truyen(lien_ket_truyen) {
        if (!lien_ket_truyen) return null;
        if (this.dang_tai_tai_lieu[lien_ket_truyen]) {
            return this.dang_tai_tai_lieu[lien_ket_truyen];
        }
        const yeu_cau = (async () => {
            try {
                const bo_dieu_khien = new AbortController();
                const dong_ho = setTimeout(() => bo_dieu_khien.abort(), 15000);
                const phan_hoi = await fetch(lien_ket_truyen, { signal: bo_dieu_khien.signal });
                clearTimeout(dong_ho);
                if (!phan_hoi.ok) return null;
                const html = await phan_hoi.text();
                return new DOMParser().parseFromString(html, 'text/html');
            } catch (bo_qua) {
                return null;
            } finally {
                delete this.dang_tai_tai_lieu[lien_ket_truyen];
            }
        })();
        this.dang_tai_tai_lieu[lien_ket_truyen] = yeu_cau;
        return yeu_cau;
    },

    // Gộp từng trường thống kê tránh mất dữ liệu lẻ
    gop_thong_ke(uu_tien, du_phong) {
        if (!uu_tien && !du_phong) return null;
        const gop = {
            luot_xem: uu_tien?.luot_xem || du_phong?.luot_xem || '',
            thich: uu_tien?.thich || du_phong?.thich || '',
            status: uu_tien?.status || du_phong?.status || ''
        };
        return (gop.luot_xem || gop.thich || gop.status) ? gop : null;
    },

    // Lưu cache tác giả, ảnh bìa và thống kê truyện
    luu_cache_thong_tin_truyen(id_truyen, du_lieu_thong_tin) {
        if (!id_truyen || !du_lieu_thong_tin) return;
        const ban_ghi = {
            gia_tri_muc: 3,
            tac_gia: (du_lieu_thong_tin.tac_gia || '').trim(),
            thong_ke: du_lieu_thong_tin.thong_ke || null,
            tham_so: Date.now()
        };
        if (!ban_ghi.tac_gia && !ban_ghi.thong_ke) return;
        this.cache_thong_tin[id_truyen] = ban_ghi;
        if (doc_truyen_stv_tien_ich.la_ngu_canh_hop_le()) {
            try { chrome.storage.local.set({ [`meta_${id_truyen}`]: ban_ghi }); } catch (bo_qua) {}
        }
    },

    // Lấy URL ảnh bìa truyện ưu tiên cache hoặc fetch
    async lay_anh_bia() {
        const thong_tin = this.lay_lien_ket_va_id_truyen();
        if (!thong_tin) return null;
        const { lien_ket_truyen, id_truyen } = thong_tin;
        const khoa = `bia_${id_truyen}`;
        const khoa_cu = `cover_${id_truyen}`;
        const bo_phan_tich = doc_truyen_stv_tien_ich.phan_tich_stv;

        const chuan_hoa_bia_hop_le = (url_tho) => {
            const gia_tri = String(url_tho || '').trim();
            if (!/^https?:\/\//i.test(gia_tri)) return '';
            if (/\/(?:favicon|default)\.[a-z0-9]+(?:[?#]|$)|icon128\.png/i.test(gia_tri)) return '';
            return gia_tri.toLowerCase().startsWith('http://') ? 'https://' + gia_tri.substring(7) : gia_tri;
        };

        // Ưu tiên trích từ DOM hiện tại nếu có
        if (bo_phan_tich?.trich_xuat_anh_bia_tu_dom) {
            const co_the_doc_thong_tin = Boolean(bo_phan_tich.la_trang_gioi_thieu_stv && bo_phan_tich.la_trang_gioi_thieu_stv());
            const anh_truc_tiep = chuan_hoa_bia_hop_le(bo_phan_tich.trich_xuat_anh_bia_tu_dom(document, { cho_phep_thong_tin: co_the_doc_thong_tin }));
            if (anh_truc_tiep) {
                this.bo_nho_bia[id_truyen] = anh_truc_tiep;
                if (doc_truyen_stv_tien_ich.la_ngu_canh_hop_le()) {
                    try { chrome.storage.local.set({ [khoa]: anh_truc_tiep }); } catch (bo_qua) {}
                }
                return anh_truc_tiep;
            }
        }

        const cache_bo_nho = chuan_hoa_bia_hop_le(this.bo_nho_bia[id_truyen]);
        if (cache_bo_nho) return cache_bo_nho;

        return new Promise(dong_y => {
            if (!doc_truyen_stv_tien_ich.la_ngu_canh_hop_le()) return dong_y(null);
            try {
                chrome.storage.local.get([khoa, khoa_cu], async du_lieu => {
                    if (chrome.runtime?.lastError || !du_lieu) return dong_y(null);
                    const anh_khoa = chuan_hoa_bia_hop_le(du_lieu[khoa]);
                    if (anh_khoa) {
                        this.bo_nho_bia[id_truyen] = anh_khoa;
                        dong_y(anh_khoa);
                        return;
                    }
                    const anh_khoa_cu = chuan_hoa_bia_hop_le(du_lieu[khoa_cu]);
                    if (anh_khoa_cu) {
                        this.bo_nho_bia[id_truyen] = anh_khoa_cu;
                        if (doc_truyen_stv_tien_ich.la_ngu_canh_hop_le()) {
                            try { chrome.storage.local.set({ [khoa]: anh_khoa_cu }); } catch (bo_qua) {}
                        }
                        dong_y(anh_khoa_cu);
                        return;
                    }
                    try {
                        const doc = await this.tai_tai_lieu_truyen(lien_ket_truyen);
                        if (!doc) return dong_y(null);

                        const duong_dan_anh = chuan_hoa_bia_hop_le(
                            bo_phan_tich?.trich_xuat_anh_bia_tu_dom ? bo_phan_tich.trich_xuat_anh_bia_tu_dom(doc) : ''
                        );
                        if (bo_phan_tich?.trich_xuat_thong_tin_phu_tu_dom) {
                            const thong_tin_tu_doc = bo_phan_tich.trich_xuat_thong_tin_phu_tu_dom(doc);
                            if (thong_tin_tu_doc.tac_gia || thong_tin_tu_doc.thong_ke) {
                                this.luu_cache_thong_tin_truyen(id_truyen, thong_tin_tu_doc);
                            }
                        }

                        if (duong_dan_anh) {
                            this.bo_nho_bia[id_truyen] = duong_dan_anh;
                            if (doc_truyen_stv_tien_ich.la_ngu_canh_hop_le()) {
                                try { chrome.storage.local.set({ [khoa]: duong_dan_anh }); } catch (bo_qua) {}
                            }
                            dong_y(duong_dan_anh);
                        } else dong_y(null);
                    } catch { dong_y(null); }
                });
            } catch (bo_qua) {
                dong_y(null);
            }
        });
    },

// === Ảnh bìa, thông tin và tiến trình đọc ===

    async lay_thong_tin_truyen_bo_sung() {
        const thong_tin = this.lay_lien_ket_va_id_truyen();
        if (!thong_tin) return null;
        const { lien_ket_truyen, id_truyen } = thong_tin;
        const khoa_thong_tin = `meta_${id_truyen}`;
        const bo_phan_tich = doc_truyen_stv_tien_ich.phan_tich_stv;
        const thong_tin_dom = bo_phan_tich?.trich_xuat_thong_tin_phu_tu_dom
            ? bo_phan_tich.trich_xuat_thong_tin_phu_tu_dom(document)
            : { tac_gia: '', thong_ke: null };

        if (thong_tin_dom.tac_gia && thong_tin_dom.thong_ke && thong_tin_dom.thong_ke.status) {
            this.luu_cache_thong_tin_truyen(id_truyen, thong_tin_dom);
            return { ma_truyen: id_truyen, tac_gia: thong_tin_dom.tac_gia, thong_ke: thong_tin_dom.thong_ke };
        }

        return new Promise(dong_y => {
            if (!doc_truyen_stv_tien_ich.la_ngu_canh_hop_le()) return dong_y(null);
            try {
                chrome.storage.local.get([khoa_thong_tin, `bia_${id_truyen}`], async du_lieu => {
                    if (chrome.runtime?.lastError) return dong_y(null);
                    try {
                        const da_luu_tho = (du_lieu && du_lieu[khoa_thong_tin]) || null;
                        const da_luu = (da_luu_tho && da_luu_tho.gia_tri_muc === 3) ? da_luu_tho : null;
                        const thoi_gian_cache = 30 * 60 * 1000;
                        const cache_con_moi = Boolean(
                            da_luu &&
                            da_luu.tham_so &&
                            (Date.now() - da_luu.tham_so < thoi_gian_cache) &&
                            da_luu.tac_gia &&
                            da_luu.thong_ke?.status
                        );

                        if (cache_con_moi) {
                            const tac_gia_ghep = thong_tin_dom.tac_gia || da_luu.tac_gia || '';
                            const thong_ke_ghep = this.gop_thong_ke(thong_tin_dom.thong_ke, da_luu.thong_ke);
                            this.cache_thong_tin[id_truyen] = { gia_tri_muc: 3, tac_gia: tac_gia_ghep, thong_ke: thong_ke_ghep, tham_so: da_luu.tham_so };
                            dong_y({ ma_truyen: id_truyen, tac_gia: tac_gia_ghep, thong_ke: thong_ke_ghep });
                            return;
                        }

                        const doc = await this.tai_tai_lieu_truyen(lien_ket_truyen);
                        const thong_tin_trang = (doc && bo_phan_tich?.trich_xuat_thong_tin_phu_tu_dom)
                            ? bo_phan_tich.trich_xuat_thong_tin_phu_tu_dom(doc)
                            : { tac_gia: '', thong_ke: null };

                        let anh_bia_moi = '';
                        if (doc && !(du_lieu && du_lieu[`bia_${id_truyen}`]) && bo_phan_tich?.trich_xuat_anh_bia_tu_dom) {
                            const anh_moi = bo_phan_tich.trich_xuat_anh_bia_tu_dom(doc);
                            if (anh_moi) {
                                anh_bia_moi = anh_moi;
                                this.bo_nho_bia[id_truyen] = anh_moi;
                                if (doc_truyen_stv_tien_ich.la_ngu_canh_hop_le()) {
                                    try { chrome.storage.local.set({ [`bia_${id_truyen}`]: anh_moi }); } catch (bo_qua) {}
                                }
                            }
                        }

                        const tac_gia_cuoi = thong_tin_dom.tac_gia || thong_tin_trang.tac_gia || (da_luu ? da_luu.tac_gia : '') || '';
                        const thong_ke_cuoi = this.gop_thong_ke(
                            thong_tin_dom.thong_ke,
                            this.gop_thong_ke(thong_tin_trang.thong_ke, da_luu ? da_luu.thong_ke : null)
                        );
                        if (tac_gia_cuoi || thong_ke_cuoi || anh_bia_moi) {
                            this.luu_cache_thong_tin_truyen(id_truyen, { tac_gia: tac_gia_cuoi, thong_ke: thong_ke_cuoi });
                            dong_y({
                                ma_truyen: id_truyen,
                                tac_gia: tac_gia_cuoi,
                                thong_ke: thong_ke_cuoi,
                                duong_dan_anh: anh_bia_moi || undefined
                            });
                        } else {
                            dong_y(null);
                        }
                    } catch (bo_qua) {
                        dong_y(null);
                    }
                });
            } catch (bo_qua) {
                dong_y(null);
            }
        });
    },

    // Cập nhật và lưu tiến độ chương đoạn đang đọc
    async luu_tien_trinh_doc(trang_thai) {
        const ten_truyen = trang_thai.ten_truyen;
        const tong_so_doan = trang_thai.tong_so_doan;
        if (!ten_truyen || tong_so_doan === 0) return;

        const chi_so_tuyet_doi = trang_thai.chi_so_tuyet_doi;
        const tien_do_hien_tai = trang_thai.tien_do_hien_tai;
        const doan_hien_tai = chi_so_tuyet_doi || tien_do_hien_tai;

        const dang_phat = trang_thai.dang_phat;
        const dang_tam_dung = trang_thai.dang_tam_dung;
        const cong_cu = trang_thai.cong_cu;
        const ten_chuong = trang_thai.ten_chuong;
        const duong_dan_trang = trang_thai.duong_dan_trang;

        const trang_thai_gon = {
            id_the: doc_truyen_stv_tien_ich.trinh_phat_am_thanh?.tab_id_cua_toi || null,
            la_dang_phat: Boolean(dang_phat),
            la_tam_dung: Boolean(dang_tam_dung),
            cong_cu: cong_cu,
            tien_do: { hien_tai: doan_hien_tai, tong: tong_so_doan },
            truyen_tieu_de: ten_truyen,
            chuong_tieu_de: ten_chuong,
            trang_url: duong_dan_trang
        };
        if (doc_truyen_stv_tien_ich.la_ngu_canh_hop_le()) {
            try {
                if (dang_phat || dang_tam_dung) {
                    chrome.storage.local.set({ trang_thai_hoat_dong_cuoi: trang_thai_gon });
                } else {
                    chrome.storage.local.remove('trang_thai_hoat_dong_cuoi');
                }
            } catch (bo_qua) {}
        }

        this.thuc_hien_luu_danh_sach({
            ...trang_thai_gon,
            dang_phat: dang_phat,
            dang_tam_dung: dang_tam_dung,
            cong_cu: cong_cu,
            ten_truyen: ten_truyen,
            ten_chuong: ten_chuong,
            duong_dan_trang: duong_dan_trang
        });
    },

    // Gom chậm thao tác lưu danh sách đọc sau 3 giây
    thuc_hien_luu_danh_sach(du_lieu_goc) {
        this.du_lieu_luu_cho = du_lieu_goc;
        if (this.dong_ho_cho) {
            clearTimeout(this.dong_ho_cho);
        }
        this.dong_ho_cho = setTimeout(() => {
            this.ghi_luu_danh_sach_ngay();
        }, 3000);
    },

    // Gửi ngay tiến độ chờ xuống Service Worker để lưu
    ghi_luu_danh_sach_ngay() {
        if (this.dong_ho_cho) {
            clearTimeout(this.dong_ho_cho);
            this.dong_ho_cho = null;
        }
        const du_lieu_goc = this.du_lieu_luu_cho;
        const ten_truyen = du_lieu_goc ? (du_lieu_goc.ten_truyen || du_lieu_goc.truyen_tieu_de) : null;
        if (!du_lieu_goc || !ten_truyen) return;
        this.du_lieu_luu_cho = null;

        if (!doc_truyen_stv_tien_ich.la_ngu_canh_hop_le()) return;
        // Gửi về Service Worker để khóa an toàn khi pagehide
        try {
            chrome.runtime.sendMessage({
                hanh_dong: 'cap_nhat_tien_do_danh_sach',
                ten_truyen: String(ten_truyen),
                duong_dan_trang: du_lieu_goc.duong_dan_trang || du_lieu_goc.trang_url || '',
                ten_chuong: du_lieu_goc.ten_chuong || du_lieu_goc.chuong_tieu_de || '',
                chi_so_doan: du_lieu_goc.tien_do ? du_lieu_goc.tien_do.hien_tai : null
            }, () => {
                void (chrome.runtime && chrome.runtime.lastError);
            });
        } catch (bo_qua) {}
    }
};
