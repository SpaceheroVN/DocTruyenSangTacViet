// Quản lý cấu hình popup và ghi kép sync/local

import {
    cac_khoa_dong_bo_chuan,
    la_dong_co_ngung_ho_tro,
    nen_gia_tri_khoa,
    nen_tap_du_lieu,
    thuc_thi_khoa_dong_co
} from '../chuyen_doi.js';

// === Hằng số và bộ đệm ===

const tap_khoa_dong_bo = new Set(cac_khoa_dong_bo_chuan);
const khoa_luu_ngay_dong_bo = new Set([
    'giao_dien_chu_de', 'may_doc', 'chi_so_giong', 'ten_giong', 'thay_nhanh_web', 'hien_chuong_thong_bao'
]);

export const cau_hinh = {
    da_san_sang: false,
    du_lieu_dong_bo: {},
    du_lieu_cuc_bo: {},
    dong_ho_dong_bo: null,
    dong_ho_cuc_bo: null,
    khoa_cho_dong_bo: new Set(),
    khoa_xoa_dong_bo: new Set(),
    khoa_cho_cuc_bo: new Set(),
    khoa_xoa_cuc_bo: new Set(),

    // === Khởi tạo và đồng bộ ===

    async khoi_tao(du_lieu_khoi_chay = null) {
        const lay_cuc_bo = du_lieu_khoi_chay && du_lieu_khoi_chay.du_lieu_cuc_bo
            ? Promise.resolve().then(() => {
                this.du_lieu_cuc_bo = { ...du_lieu_khoi_chay.du_lieu_cuc_bo };
                if (!this.du_lieu_cuc_bo.cong_cu_tuy_chinh) this.du_lieu_cuc_bo.cong_cu_tuy_chinh = [];
            })
            : new Promise(dong_y => {
                chrome.storage.local.get(null, du_lieu => {
                    if (chrome.runtime?.lastError) {
                        console.warn('[DocTruyenSTV] Lỗi đọc local:', chrome.runtime.lastError.message);
                    }
                    this.du_lieu_cuc_bo = du_lieu || {};
                    if (!this.du_lieu_cuc_bo.cong_cu_tuy_chinh) this.du_lieu_cuc_bo.cong_cu_tuy_chinh = [];
                    dong_y();
                });
            });

        const lay_dong_bo = du_lieu_khoi_chay && du_lieu_khoi_chay.du_lieu_dong_bo
            ? Promise.resolve().then(() => {
                this.du_lieu_dong_bo = { ...du_lieu_khoi_chay.du_lieu_dong_bo };
            })
            : new Promise(dong_y => {
                if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.sync) {
                    chrome.storage.sync.get(null, du_lieu => {
                        if (chrome.runtime?.lastError) {
                            console.warn('[DocTruyenSTV] Lỗi đọc sync:', chrome.runtime.lastError.message);
                        }
                        this.du_lieu_dong_bo = du_lieu || {};
                        dong_y();
                    });
                } else {
                    this.du_lieu_dong_bo = {};
                    dong_y();
                }
            });

        return Promise.all([lay_dong_bo, lay_cuc_bo]).then(async () => {
            // Xóa smartPauses và fpt_key cũ
            if (this.du_lieu_cuc_bo.phien_ban_du_lieu) {
                const khoa_cuc_bo_rac = ['smartPauses', 'fpt_key'].filter(khoa_muc => this.du_lieu_cuc_bo[khoa_muc] !== undefined);
                const can_xoa_dong_bo_cu = this.du_lieu_dong_bo.smartPauses !== undefined;
                delete this.du_lieu_cuc_bo.smartPauses;
                delete this.du_lieu_cuc_bo['fpt_key'];
                delete this.du_lieu_dong_bo.smartPauses;
                if (khoa_cuc_bo_rac.length > 0) chrome.storage.local.remove(khoa_cuc_bo_rac, () => void chrome.runtime?.lastError);
                if (can_xoa_dong_bo_cu && typeof chrome !== 'undefined' && chrome.storage?.sync) {
                    chrome.storage.sync.remove('smartPauses', () => void chrome.runtime?.lastError);
                }
            }

            // Chỉ giữ cài đặt đồng bộ ở sync, bỏ chép local
            // Gỡ các nguồn ngừng hỗ trợ và hồi về Web Speech
            const tap_id_ngung = new Set();
            const co_nguon_ngung = Array.isArray(this.du_lieu_cuc_bo.cong_cu_tuy_chinh)
                && this.du_lieu_cuc_bo.cong_cu_tuy_chinh.some(dong_co_muc => la_dong_co_ngung_ho_tro(dong_co_muc?.type || dong_co_muc?.id));
            if (co_nguon_ngung) {
                await thuc_thi_khoa_dong_co(async () => {
                    const du_lieu_moi = await new Promise(ket_qua_phan_hoi => chrome.storage.local.get('cong_cu_tuy_chinh', ket_qua_phan_hoi));
                    const danh_sach_hien_tai = Array.isArray(du_lieu_moi?.cong_cu_tuy_chinh) ? du_lieu_moi.cong_cu_tuy_chinh : [];
                    const danh_sach_sach = [];
                    for (const dong_co_muc of danh_sach_hien_tai) {
                        if (la_dong_co_ngung_ho_tro(dong_co_muc?.type || dong_co_muc?.id)) {
                            if (dong_co_muc?.id) tap_id_ngung.add(String(dong_co_muc.id));
                            continue;
                        }
                        danh_sach_sach.push(dong_co_muc);
                    }
                    this.du_lieu_cuc_bo.cong_cu_tuy_chinh = danh_sach_sach;
                    if (danh_sach_sach.length !== danh_sach_hien_tai.length) {
                        await new Promise(ket_qua_phan_hoi => chrome.storage.local.set({ cong_cu_tuy_chinh: danh_sach_sach }, ket_qua_phan_hoi));
                    }
                });
            }
            const may_dong_bo = String(this.du_lieu_dong_bo.may_doc || '');
            const la_ngung = (ma) => Boolean(ma) && (tap_id_ngung.has(ma) || la_dong_co_ngung_ho_tro(ma));
            if (la_ngung(may_dong_bo)) {
                delete this.du_lieu_dong_bo.may_doc;
                delete this.du_lieu_dong_bo.chi_so_giong;
                delete this.du_lieu_dong_bo.ten_giong;
                this.ghi_vung_dong_bo({}, undefined, ['may_doc', 'chi_so_giong', 'ten_giong']);
            }
            this.da_san_sang = true;
        });
    },

    // === Đọc, ghi và xếp hàng ===

    ghi_vung_dong_bo(du_lieu_luu, ham_xong, khoa_xoa = []) {
        const buoc = [];
        const ghi_an_toan = (thao_tac) => new Promise(ket_qua_phan_hoi => thao_tac(() => {
            if (chrome.runtime?.lastError) {
                console.warn('[DocTruyenSTV] Lỗi lưu trữ:', chrome.runtime.lastError.message);
            }
            ket_qua_phan_hoi();
        }));
        const vung_dich = (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.sync)
            ? chrome.storage.sync
            : chrome.storage?.local;
        if (vung_dich && du_lieu_luu && Object.keys(du_lieu_luu).length > 0) {
            buoc.push(ghi_an_toan(ham_goi_lai => vung_dich.set(du_lieu_luu, ham_goi_lai)));
        }
        if (vung_dich && Array.isArray(khoa_xoa) && khoa_xoa.length > 0) {
            buoc.push(ghi_an_toan(ham_goi_lai => vung_dich.remove(khoa_xoa, ham_goi_lai)));
        }
        return Promise.all(buoc).then(() => {
            if (typeof ham_xong === 'function') ham_xong();
        });
    },

    // Ghi và xóa các khóa chỉ định trong local
    ghi_vung_cuc_bo(du_lieu_luu, khoa_xoa = []) {
        if (du_lieu_luu && Object.keys(du_lieu_luu).length > 0) {
            chrome.storage.local.set(du_lieu_luu, () => void chrome.runtime?.lastError);
        }
        if (Array.isArray(khoa_xoa) && khoa_xoa.length > 0) {
            chrome.storage.local.remove(khoa_xoa, () => void chrome.runtime?.lastError);
        }
    },

    // Đọc giá trị cấu hình theo khóa đồng bộ hay cục bộ
    lay(khoa, la_dong_bo = true) {
        const dung_dong_bo = tap_khoa_dong_bo.has(khoa) && la_dong_bo !== false;
        if (dung_dong_bo) {
            return this.du_lieu_dong_bo[khoa];
        }
        return this.du_lieu_cuc_bo[khoa];
    },

    // Đẩy hàng đợi thay đổi xuống bộ nhớ đồng bộ
    xa_hang_cho_dong_bo() {
        const du_lieu_luu = {};
        for (const khoa_cho of this.khoa_cho_dong_bo) {
            if (this.du_lieu_dong_bo[khoa_cho] !== undefined) {
                du_lieu_luu[khoa_cho] = this.du_lieu_dong_bo[khoa_cho];
            }
        }
        const khoa_xoa = Array.from(this.khoa_xoa_dong_bo);
        this.khoa_cho_dong_bo.clear();
        this.khoa_xoa_dong_bo.clear();
        if (Object.keys(du_lieu_luu).length > 0 || khoa_xoa.length > 0) {
            this.ghi_vung_dong_bo(du_lieu_luu, undefined, khoa_xoa);
        }
    },

    // Đẩy hàng đợi thay đổi xuống bộ nhớ cục bộ
    xa_hang_cho_cuc_bo() {
        const du_lieu_luu = {};
        for (const khoa_cho of this.khoa_cho_cuc_bo) {
            if (this.du_lieu_cuc_bo[khoa_cho] !== undefined) {
                du_lieu_luu[khoa_cho] = this.du_lieu_cuc_bo[khoa_cho];
            }
        }
        const khoa_xoa = Array.from(this.khoa_xoa_cuc_bo);
        this.khoa_cho_cuc_bo.clear();
        this.khoa_xoa_cuc_bo.clear();
        this.ghi_vung_cuc_bo(du_lieu_luu, khoa_xoa);
    },

    // Lưu giá trị cấu hình vào vùng nhớ phù hợp
    dat(khoa, gia_tri, la_dong_bo = true, ngay_lap_tuc = false) {
        const gia_tri_nen = nen_gia_tri_khoa(khoa, gia_tri);
        const ghi_dong_bo = tap_khoa_dong_bo.has(khoa);
        if (ghi_dong_bo) {
            if (khoa === 'nghi_xuong_dong' && this.du_lieu_dong_bo.smartPauses !== undefined) {
                delete this.du_lieu_dong_bo.smartPauses;
                this.khoa_xoa_dong_bo.add('smartPauses');
            }
            if (gia_tri_nen === undefined) {
                delete this.du_lieu_dong_bo[khoa];
                this.khoa_cho_dong_bo.delete(khoa);
                this.khoa_xoa_dong_bo.add(khoa);
            } else {
                this.du_lieu_dong_bo[khoa] = gia_tri_nen;
                this.khoa_xoa_dong_bo.delete(khoa);
                this.khoa_cho_dong_bo.add(khoa);
            }
            clearTimeout(this.dong_ho_dong_bo);
            if (ngay_lap_tuc || khoa_luu_ngay_dong_bo.has(khoa)) {
                this.xa_hang_cho_dong_bo();
            } else {
                this.dong_ho_dong_bo = setTimeout(() => this.xa_hang_cho_dong_bo(), 550);
            }
        } else {
            if (gia_tri_nen === undefined) {
                delete this.du_lieu_cuc_bo[khoa];
                this.khoa_cho_cuc_bo.delete(khoa);
                this.khoa_xoa_cuc_bo.add(khoa);
            } else {
                this.du_lieu_cuc_bo[khoa] = gia_tri_nen;
                this.khoa_xoa_cuc_bo.delete(khoa);
                this.khoa_cho_cuc_bo.add(khoa);
            }
            clearTimeout(this.dong_ho_cuc_bo);
            if (ngay_lap_tuc) {
                this.xa_hang_cho_cuc_bo();
            } else {
                this.dong_ho_cuc_bo = setTimeout(() => this.xa_hang_cho_cuc_bo(), 300);
            }
        }
    },

    // Lưu hàng loạt nhiều khóa cấu hình đồng bộ
    dat_nhieu_dong_bo(du_lieu_doi_tuong, ham_xong) {
        if (!du_lieu_doi_tuong || typeof du_lieu_doi_tuong !== 'object') {
            if (typeof ham_xong === 'function') ham_xong();
            return Promise.resolve();
        }
        const { du_lieu_ghi, khoa_xoa } = nen_tap_du_lieu(du_lieu_doi_tuong);
        if (Object.prototype.hasOwnProperty.call(du_lieu_doi_tuong, 'nghi_xuong_dong')
            && this.du_lieu_dong_bo.smartPauses !== undefined) {
            delete this.du_lieu_dong_bo.smartPauses;
            if (!khoa_xoa.includes('smartPauses')) khoa_xoa.push('smartPauses');
        }
        for (const [khoa_muc, gia_tri_muc] of Object.entries(du_lieu_ghi)) {
            this.du_lieu_dong_bo[khoa_muc] = gia_tri_muc;
            this.khoa_cho_dong_bo.delete(khoa_muc);
            this.khoa_xoa_dong_bo.delete(khoa_muc);
        }
        for (const khoa_muc of khoa_xoa) {
            delete this.du_lieu_dong_bo[khoa_muc];
            this.khoa_cho_dong_bo.delete(khoa_muc);
            this.khoa_xoa_dong_bo.delete(khoa_muc);
        }
        return this.ghi_vung_dong_bo(du_lieu_ghi, ham_xong, khoa_xoa);
    },

    // Xóa nhiều khóa khỏi bộ nhớ đồng bộ
    xoa_nhieu_dong_bo(danh_sach_khoa, ham_xong) {
        const mang = Array.isArray(danh_sach_khoa) ? danh_sach_khoa : [danh_sach_khoa];
        for (const khoa_muc of mang) {
            delete this.du_lieu_dong_bo[khoa_muc];
            this.khoa_cho_dong_bo.delete(khoa_muc);
            this.khoa_xoa_dong_bo.delete(khoa_muc);
        }
        const xoa_an_toan = (thao_tac) => new Promise(ket_qua_phan_hoi => thao_tac(() => {
            if (chrome.runtime?.lastError) {
                console.warn('[DocTruyenSTV] Lỗi xóa:', chrome.runtime.lastError.message);
            }
            ket_qua_phan_hoi();
        }));
        const vung_dich = (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.sync)
            ? chrome.storage.sync
            : chrome.storage?.local;
        const buoc = vung_dich ? [xoa_an_toan(ham_goi_lai => vung_dich.remove(mang, ham_goi_lai))] : [];
        return Promise.all(buoc).then(() => {
            if (typeof ham_xong === 'function') ham_xong();
        });
    },

    // Xả ngay hàng đợi cấu hình chưa kịp ghi
    luu_ngay_lap_tuc() {
        if (this.khoa_cho_dong_bo.size > 0 || this.khoa_xoa_dong_bo.size > 0) {
            clearTimeout(this.dong_ho_dong_bo);
            this.xa_hang_cho_dong_bo();
        }
        if (this.khoa_cho_cuc_bo.size > 0 || this.khoa_xoa_cuc_bo.size > 0) {
            clearTimeout(this.dong_ho_cuc_bo);
            this.xa_hang_cho_cuc_bo();
        }
    },

    // Lưu hoặc xóa danh sách quy tắc từ điển
    luu_tu_dien(tu_dien) {
        if (!Array.isArray(tu_dien) || tu_dien.length === 0) {
            delete this.du_lieu_cuc_bo.tu_dien_tuy_chinh;
            chrome.storage.local.remove('tu_dien_tuy_chinh');
            return;
        }
        this.du_lieu_cuc_bo.tu_dien_tuy_chinh = tu_dien;
        chrome.storage.local.set({ tu_dien_tuy_chinh: tu_dien });
    }
};
