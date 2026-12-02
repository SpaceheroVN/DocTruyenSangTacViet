'use strict';

// Động cơ đọc TTS và phân tích DOM Sáng Tác Việt

var doc_truyen_stv_tien_ich = window.doc_truyen_stv_tien_ich || {};

// === Khuếch đại âm thanh Web Audio ===

doc_truyen_stv_tien_ich.quan_ly_dong_co_am_thanh = {
    bo_nguon: null,
    bo_chinh_am: null,
    // Khởi tạo AudioContext và GainNode dùng chung
    lay_nguon() {
        if (!this.bo_nguon) {
            this.bo_nguon = new (window.AudioContext || window.webkitAudioContext)();
            this.bo_chinh_am = this.bo_nguon.createGain();
            this.bo_chinh_am.connect(this.bo_nguon.destination);
        }
        if (this.bo_nguon.state === 'suspended') this.bo_nguon.resume();
        return { bo_nguon: this.bo_nguon, bo_chinh_am: this.bo_chinh_am };
    },
    // Đảm bảo AudioContext sẵn sàng trước khi phát
    async khoi_phuc_nguon() {
        const nguon = this.lay_nguon();
        if (nguon.bo_nguon && nguon.bo_nguon.state === 'suspended' && typeof nguon.bo_nguon.resume === 'function') {
            try {
                await Promise.race([
                    nguon.bo_nguon.resume(),
                    new Promise(dong_y => setTimeout(dong_y, 400))
                ]);
            } catch (bo_qua) {}
        }
        return nguon;
    },
    // Tạm treo AudioContext khi không còn sử dụng
    dong_nguon() {
        if (this.bo_nguon && this.bo_nguon.state === 'running') {
            this.bo_nguon.suspend();
        }
    },
    // Tạm treo luồng AudioContext khi tạm dừng phát
    tam_dung() {
        if (this.bo_nguon && this.bo_nguon.state === 'running') this.bo_nguon.suspend();
    },
    // Khôi phục AudioContext khi tiếp tục phát
    tiep_tuc() {
        if (this.bo_nguon && this.bo_nguon.state === 'suspended') this.bo_nguon.resume();
    }
};

// === Bộ điều khiển phát âm thanh ===

doc_truyen_stv_tien_ich.trinh_phat_am_thanh = {
    dang_phat: false,
    dang_tam_dung: false,
    dang_tai: false,
    cong_cu: 'auto',
    cong_cu_goc: 'auto',
    toc_do: 1,
    am_luong: 1,
    chi_so_giong: undefined,
    ten_giong_doc: '',
    thoi_gian_nghi: 1200,
    thoi_gian_nghi_phay: 300,
    thoi_gian_nghi_cham: 800,
    thoi_gian_nghi_xuong_dong: 1200,
    tu_dong_chuyen_chuong: true,
    bat_nap_truoc: true,
    so_doan_nap_truoc: 3,
    chia_doan_lon: true,
    tab_id_cua_toi: null,
    id_tab_dang_giu_phien: null,
    thong_tin_tab_khac_dang_phat: null,
    da_nap_cau_hinh_giong: false,
    dang_cho_di_tru: false,
    tam_du_phong_web: false,
    dang_phat_tam_web: false,
    lan_bam_lui_cuoi: null,
    lan_bam_tien_cuoi: null,

    cac_doan: [],
    chi_so_hien_tai: 0,

    doi_tuong_am_thanh: null,
    phat_ngon_hien_tai: null,
    duong_dan_bo_nho_dem: null,
    hang_doi_tai_truoc: [],

    dong_ho_giam_sat: null,
    dong_ho_duy_tri: null,
    dong_ho_luu_trang_thai: null,
    dong_ho_khoi_dong_lai: null,
    dong_ho_chuyen_doan: null,
    dong_ho_thu_lai: null,
    so_loi_lien_tiep: 0,
    so_loi_web_lien_tiep: 0,
    so_loi_kenh: 0,
    thoi_diem_lenh_cong_cu: 0,
    id_luot_phat: 0,
    ma_phien_trang: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    giay_da_troi: 0,
    dong_ho_thoi_gian: null,

    // --- Giọng đọc, công cụ và đồng bộ ---

    huy_tat_ca_hen_gio_phat() {
        if (this.dong_ho_khoi_dong_lai) { clearTimeout(this.dong_ho_khoi_dong_lai); this.dong_ho_khoi_dong_lai = null; }
        if (this.dong_ho_chuyen_doan) { clearTimeout(this.dong_ho_chuyen_doan); this.dong_ho_chuyen_doan = null; }
        if (this.dong_ho_thu_lai) { clearTimeout(this.dong_ho_thu_lai); this.dong_ho_thu_lai = null; }
        if (this.dong_ho_giai_phong_ket) { clearTimeout(this.dong_ho_giai_phong_ket); this.dong_ho_giai_phong_ket = null; }
    },

    // Dọn vòng lặp bảo vệ trên phần tử audio dùng chung
    huy_dong_ho_bao_ve() {
        if (this.doi_tuong_am_thanh) {
            if (this.doi_tuong_am_thanh.dong_ho_bao_ve) {
                clearInterval(this.doi_tuong_am_thanh.dong_ho_bao_ve);
                this.doi_tuong_am_thanh.dong_ho_bao_ve = null;
            }
            if (typeof this.doi_tuong_am_thanh._huy_bao_ve === 'function') {
                const ham_huy = this.doi_tuong_am_thanh._huy_bao_ve;
                this.doi_tuong_am_thanh._huy_bao_ve = null;
                ham_huy();
            }
        }
    },

    // Hẹn khởi động lại tự động khi phát chậm
    len_lich_khoi_dong_lai() {
        if (this.dong_ho_khoi_dong_lai) {
            clearTimeout(this.dong_ho_khoi_dong_lai);
            this.dong_ho_khoi_dong_lai = null;
        }
        const vi_tri_khoi_dong = this.chi_so_hien_tai;
        const luot_du_kien = this.id_luot_phat;
        this.dong_ho_khoi_dong_lai = setTimeout(() => {
            this.dong_ho_khoi_dong_lai = null;
            if (this.id_luot_phat === luot_du_kien) {
                this.bat_dau_phat(vi_tri_khoi_dong);
            }
        }, 60);
    },

    // Trả khoảng nghỉ đoạn, giữ 0 ms nếu tắt
    lay_thoi_gian_nghi_xuong_dong() {
        const gia_tri_tho = this.thoi_gian_nghi_xuong_dong !== undefined
            ? this.thoi_gian_nghi_xuong_dong
            : (this.thoi_gian_nghi !== undefined ? this.thoi_gian_nghi : 1200);
        const so = Number(gia_tri_tho);
        if (!Number.isFinite(so) || so < 0) return 1200;
        if (so === 0) return 0;
        return Math.max(50, so);
    },

    // Đồng bộ mức âm lượng lên GainNode và Audio
    ap_dung_am_luong_hien_tai() {
        const muc_am = Number.isFinite(Number(this.am_luong)) ? Math.max(0, Number(this.am_luong)) : 1.0;
        const bo_chinh_am = doc_truyen_stv_tien_ich.quan_ly_dong_co_am_thanh?.bo_chinh_am || null;
        if (bo_chinh_am) {
            bo_chinh_am.gain.value = muc_am;
        }
        if (this.doi_tuong_am_thanh) {
            this.doi_tuong_am_thanh.volume = bo_chinh_am ? 1.0 : Math.min(muc_am, 1.0);
        }
    },

    // Đổi công cụ và phát lại đoạn hiện tại
    cap_nhat_cong_cu_doc(may_moi, la_tu_tin_nhan = false, tuy_chon_giong = null) {
        const cong_cu_moi = may_moi || 'web';
        const da_thoat_du_phong = Boolean(this.tam_du_phong_web);
        this.tam_du_phong_web = false;
        this.dang_phat_tam_web = false;
        if (la_tu_tin_nhan) {
            this.thoi_diem_lenh_cong_cu = Date.now();
        }
        // Hủy trạng thái chờ cũ tránh ghi đè nguồn đọc
        if (this.cap_nhat_trang_thai_tre) {
            clearTimeout(this.cap_nhat_trang_thai_tre);
            this.cap_nhat_trang_thai_tre = null;
        }

        let da_doi_giong_chi_so = false;
        let da_doi_ten_giong = false;
        if (tuy_chon_giong && typeof tuy_chon_giong === 'object') {
            if (tuy_chon_giong.chi_so_giong !== undefined) {
                const gia_tri_giong = parseInt(tuy_chon_giong.chi_so_giong, 10);
                if (!isNaN(gia_tri_giong) && this.chi_so_giong !== gia_tri_giong) {
                    this.chi_so_giong = gia_tri_giong;
                    da_doi_giong_chi_so = true;
                }
            }
            if (tuy_chon_giong.ten_giong !== undefined) {
                const ten_chuan = String(tuy_chon_giong.ten_giong || '');
                if (this.ten_giong_doc !== ten_chuan) {
                    this.ten_giong_doc = ten_chuan;
                    da_doi_ten_giong = true;
                }
            }
        }

        const la_nguon_web = cong_cu_moi === 'web' || cong_cu_moi === 'auto';
        const can_khoi_dong_lai_giong = da_doi_giong_chi_so || (la_nguon_web && da_doi_ten_giong);
        if (cong_cu_moi === this.cong_cu && !can_khoi_dong_lai_giong) {
            if (da_thoat_du_phong) this.phat_tin_nhan_trang_thai(true);
            return da_thoat_du_phong;
        }

        const the_muc_tieu = (this.cac_doan[this.chi_so_hien_tai] && this.cac_doan[this.chi_so_hien_tai].phan_tu_dom) || null;
        const can_phat_lai = (this.dang_phat && !this.dang_tam_dung) || Boolean(this.dong_ho_khoi_dong_lai);

        this.cong_cu = cong_cu_moi;
        this.cong_cu_goc = cong_cu_moi;
        this.hang_doi_tai_truoc = [];
        this.so_lan_thu_lai = 0;
        this.so_loi_lien_tiep = 0;
        this.so_loi_kenh = 0;
        this.xoa_blob_cu();
        this.chuan_bi_cac_doan();

        if (the_muc_tieu && this.cac_doan.length > 0) {
            const chi_so_tim = this.cac_doan.findIndex(d => d && d.phan_tu_dom === the_muc_tieu);
            this.chi_so_hien_tai = chi_so_tim >= 0
                ? chi_so_tim
                : Math.min(this.chi_so_hien_tai, Math.max(0, this.cac_doan.length - 1));
        } else {
            this.chi_so_hien_tai = Math.min(this.chi_so_hien_tai, Math.max(0, this.cac_doan.length - 1));
        }

        if (can_phat_lai) {
            this.dung_phat({ giu_khoa_tab: true, giu_nguon_am: true });
            if (cong_cu_moi !== 'web' && cong_cu_moi !== 'auto') {
                this.dang_tai = true;
                this.phat_tin_nhan_trang_thai(true);
            }
            this.len_lich_khoi_dong_lai();
        } else if (this.dang_phat && this.dang_tam_dung) {
            this.huy_tat_ca_hen_gio_phat();
            const moc_cu = this.id_luot_phat;
            this.id_luot_phat++;
            this.huy_dong_ho_bao_ve();
            this.huy_tai_api(moc_cu);
            this.huy_am_thanh_web();
            this.huy_phan_tu_am_thanh();
            if (doc_truyen_stv_tien_ich.giao_dien_stv && typeof doc_truyen_stv_tien_ich.giao_dien_stv.cap_nhat_bang_dieu_khien === 'function') {
                doc_truyen_stv_tien_ich.giao_dien_stv.cap_nhat_bang_dieu_khien(this.chi_so_hien_tai, this.cac_doan.length, this.dang_phat, this.dang_tam_dung, this.dang_tai);
            }
        } else if (doc_truyen_stv_tien_ich.giao_dien_stv && typeof doc_truyen_stv_tien_ich.giao_dien_stv.cap_nhat_bang_dieu_khien === 'function') {
            doc_truyen_stv_tien_ich.giao_dien_stv.cap_nhat_bang_dieu_khien(this.chi_so_hien_tai, this.cac_doan.length, this.dang_phat, this.dang_tam_dung, this.dang_tai);
        }
        return true;
    },

    // Cập nhật giọng đọc và làm mới phát lại
    cap_nhat_chi_so_giong(chi_so_moi, ten_giong_moi) {
        const gia_tri = parseInt(chi_so_moi, 10);
        let da_doi_ten = false;
        if (ten_giong_moi !== undefined) {
            const ten_chuan = String(ten_giong_moi || '');
            if (this.ten_giong_doc !== ten_chuan) {
                this.ten_giong_doc = ten_chuan;
                da_doi_ten = true;
            }
        }
        let da_doi_chi_so = false;
        if (chi_so_moi !== undefined && !isNaN(gia_tri) && this.chi_so_giong !== gia_tri) {
            this.chi_so_giong = gia_tri;
            da_doi_chi_so = true;
        }
        if (!da_doi_chi_so && !da_doi_ten) return;

        // Tránh tự điền tên giọng API làm ngắt lượt phát
        const la_nguon_api = this.cong_cu && this.cong_cu !== 'web' && this.cong_cu !== 'auto';
        if (la_nguon_api && !da_doi_chi_so) return;

        const can_phat_lai = (this.dang_phat && !this.dang_tam_dung) || Boolean(this.dong_ho_khoi_dong_lai);
        this.hang_doi_tai_truoc = [];
        this.so_loi_lien_tiep = 0;
        if (can_phat_lai) {
            this.dung_phat({ giu_khoa_tab: true, giu_nguon_am: true });
            if (la_nguon_api) {
                this.dang_tai = true;
                this.phat_tin_nhan_trang_thai(true);
            }
            this.len_lich_khoi_dong_lai();
        } else if (this.dang_phat && this.dang_tam_dung) {
            this.huy_tat_ca_hen_gio_phat();
            const moc_cu = this.id_luot_phat;
            this.id_luot_phat++;
            this.huy_dong_ho_bao_ve();
            this.huy_tai_api(moc_cu);
            this.huy_am_thanh_web();
            this.huy_phan_tu_am_thanh();
        }
    },

    // Chọn giọng Web Speech, ưu tiên tiếng Việt
    lay_giong_web_hieu_qua(mang_giong) {
        if (!mang_giong || mang_giong.length === 0) return null;

        const danh_sach_giong_viet = mang_giong.filter(gia_tri_muc => gia_tri_muc.lang && gia_tri_muc.lang.toLowerCase().startsWith('vi'));

        // Khớp theo tên giọng đã chọn trước đó
        if (this.ten_giong_doc) {
            const giong_theo_ten = danh_sach_giong_viet.find(gia_tri_muc => gia_tri_muc.name === this.ten_giong_doc || gia_tri_muc.voiceURI === this.ten_giong_doc)
                || mang_giong.find(gia_tri_muc => gia_tri_muc.name === this.ten_giong_doc || gia_tri_muc.voiceURI === this.ten_giong_doc);
            if (giong_theo_ten) {
                this.chi_so_giong = mang_giong.indexOf(giong_theo_ten);
                return giong_theo_ten;
            }
        }

        if (danh_sach_giong_viet.length > 0) {
            // Kiểm tra chỉ số nếu là giọng tiếng Việt
            if (this.chi_so_giong !== undefined && mang_giong[this.chi_so_giong]) {
                const giong_hien_tai = mang_giong[this.chi_so_giong];
                if (giong_hien_tai.lang && giong_hien_tai.lang.toLowerCase().startsWith('vi')) {
                    this.ten_giong_doc = giong_hien_tai.name;
                    return giong_hien_tai;
                }
            }

            // Tự chọn giọng Việt tốt nhất khi chưa cấu hình
            const giong_viet_chuan = danh_sach_giong_viet.find(gia_tri_muc => gia_tri_muc.name.includes('Online') || gia_tri_muc.name.includes('Natural')) ||
                danh_sach_giong_viet.find(gia_tri_muc => gia_tri_muc.lang === 'vi-VN' && gia_tri_muc.name.includes('Google')) ||
                danh_sach_giong_viet.find(gia_tri_muc => gia_tri_muc.lang === 'vi-VN' && gia_tri_muc.name.includes('Microsoft')) ||
                danh_sach_giong_viet[0];

            if (giong_viet_chuan) {
                const chi_so_chuan = mang_giong.indexOf(giong_viet_chuan);
                if (
                    !this.dang_cho_di_tru &&
                    this.da_nap_cau_hinh_giong &&
                    (this.cong_cu === 'web' || this.cong_cu === 'auto') &&
                    this.chi_so_giong === undefined &&
                    !this.ten_giong_doc
                ) {
                    this.chi_so_giong = chi_so_chuan;
                    this.ten_giong_doc = giong_viet_chuan.name;
                    doc_truyen_stv_tien_ich.ghi_cai_dat_kep({ chi_so_giong: chi_so_chuan, ten_giong: giong_viet_chuan.name });
                }
                return giong_viet_chuan;
            }
        }

        if (this.chi_so_giong !== undefined && mang_giong[this.chi_so_giong]) {
            return mang_giong[this.chi_so_giong];
        }
        return null;
    },

    // Kiểm tra phiên phát tại tab khác để khóa
    kiem_tra_tab_khac_dang_phat(du_lieu_tab) {
        const id_tab_phat = du_lieu_tab ? (du_lieu_tab.tabId || du_lieu_tab.id_the || null) : null;
        this.id_tab_dang_giu_phien = id_tab_phat;
        const dang_phat_phien = Boolean(du_lieu_tab && (du_lieu_tab.la_dang_phat || du_lieu_tab.dang_phat));
        const dang_tam_dung_phien = Boolean(du_lieu_tab && (du_lieu_tab.la_tam_dung || du_lieu_tab.dang_tam_dung));

        // Chỉ khóa khi tab khác phát, mở khi tạm dừng
        if (id_tab_phat && this.tab_id_cua_toi && id_tab_phat !== this.tab_id_cua_toi && dang_phat_phien && !dang_tam_dung_phien) {
            this.thong_tin_tab_khac_dang_phat = du_lieu_tab;
            if (this.dang_phat || this.dang_tam_dung) {
                this.dung_phat({ nhuong_tab_khac: true });
            }
        } else {
            this.thong_tin_tab_khac_dang_phat = null;
        }
        if (doc_truyen_stv_tien_ich.giao_dien_stv && typeof doc_truyen_stv_tien_ich.giao_dien_stv.cap_nhat_khoa_tab_khac === 'function') {
            doc_truyen_stv_tien_ich.giao_dien_stv.cap_nhat_khoa_tab_khac(this.thong_tin_tab_khac_dang_phat);
        }
    },

    // Khởi tạo trình phát, lấy tab ID và lắng nghe lệnh
    khoi_tao() {
        if (!doc_truyen_stv_tien_ich.la_ngu_canh_hop_le()) return;
        try {
            chrome.runtime.sendMessage({ hanh_dong: 'lay_tab_id_hien_tai' }, phan_hoi => {
                if (chrome.runtime?.lastError || !doc_truyen_stv_tien_ich.la_ngu_canh_hop_le()) return;
                try {
                    if (phan_hoi && phan_hoi.tabId) {
                        this.tab_id_cua_toi = phan_hoi.tabId;
                        chrome.storage.local.get(['stv_tab_dang_phat'], du_lieu_phan_hoi => {
                            if (chrome.runtime?.lastError) return;
                            if (du_lieu_phan_hoi) this.kiem_tra_tab_khac_dang_phat(du_lieu_phan_hoi.stv_tab_dang_phat);
                        });
                    }
                } catch (bo_qua) {}
            });
        } catch (e) {}

        const khoa_doc_khoi_tao = [
            'phien_ban_du_lieu', 'toc_do', 'am_luong', 'tu_dong_chuyen_chuong', 'smartPauses', 'nghi_dau_phay',
            'nghi_dau_cham', 'nghi_xuong_dong', 'doc_ten_truyen', 'doc_ten_chuong',
            'may_doc', 'chi_so_giong', 'ten_giong', 'thay_nhanh_web',
            'bat_nap_truoc', 'so_doan_nap_truoc', 'chia_doan_lon'
        ];
        const ap_dung_cai_dat_khoi_tao = (du_lieu_phan_hoi) => {
            this.toc_do = du_lieu_phan_hoi.toc_do || 1.0;
            this.am_luong = du_lieu_phan_hoi.am_luong !== undefined ? du_lieu_phan_hoi.am_luong : 1.0;
            this.tu_dong_chuyen_chuong = doc_truyen_stv_tien_ich.giai_ma_co_hieu(du_lieu_phan_hoi.tu_dong_chuyen_chuong, true);
            this.thoi_gian_nghi_phay = du_lieu_phan_hoi.nghi_dau_phay !== undefined ? du_lieu_phan_hoi.nghi_dau_phay : 300;
            this.thoi_gian_nghi_cham = du_lieu_phan_hoi.nghi_dau_cham !== undefined ? du_lieu_phan_hoi.nghi_dau_cham : 800;
            const cho_phep_nghi_thong_minh = !du_lieu_phan_hoi.phien_ban_du_lieu && du_lieu_phan_hoi.smartPauses !== undefined;
            this.thoi_gian_nghi_xuong_dong = du_lieu_phan_hoi.nghi_xuong_dong !== undefined
                ? du_lieu_phan_hoi.nghi_xuong_dong
                : (cho_phep_nghi_thong_minh ? du_lieu_phan_hoi.smartPauses : 1200);
            this.thoi_gian_nghi = this.thoi_gian_nghi_xuong_dong;
            this.doc_ten_truyen = doc_truyen_stv_tien_ich.giai_ma_co_hieu(du_lieu_phan_hoi.doc_ten_truyen, true);
            this.doc_ten_chuong = doc_truyen_stv_tien_ich.giai_ma_co_hieu(du_lieu_phan_hoi.doc_ten_chuong, true);

            const may_da_luu = String(du_lieu_phan_hoi.may_doc || '');
            this.cong_cu = (!may_da_luu || /^(?:elevenlabs|fpt|fish)(?:_|$)/i.test(may_da_luu)) ? 'web' : may_da_luu;
            this.cong_cu_goc = this.cong_cu;
            this.tam_du_phong_web = false;
            this.chi_so_giong = du_lieu_phan_hoi.chi_so_giong !== undefined ? parseInt(du_lieu_phan_hoi.chi_so_giong, 10) : undefined;
            this.ten_giong_doc = du_lieu_phan_hoi.ten_giong || '';
            this.da_nap_cau_hinh_giong = true;
            this.thay_nhanh_web = doc_truyen_stv_tien_ich.giai_ma_thay_nhanh_web(du_lieu_phan_hoi.thay_nhanh_web);
            this.bat_nap_truoc = doc_truyen_stv_tien_ich.giai_ma_co_hieu(du_lieu_phan_hoi.bat_nap_truoc, true);
            const so_nap = parseInt(du_lieu_phan_hoi.so_doan_nap_truoc, 10);
            this.so_doan_nap_truoc = Number.isFinite(so_nap) ? Math.max(1, Math.min(12, so_nap)) : 3;
            this.chia_doan_lon = doc_truyen_stv_tien_ich.giai_ma_co_hieu(du_lieu_phan_hoi.chia_doan_lon, true);
        };

        const doc_khoa_040_cu = () => {
            const doc_vung = (vung) => (vung && typeof vung.get === 'function')
                ? new Promise(dong_y => {
                    try {
                        vung.get(['maydoc', 'voiceIndex'], d => {
                            dong_y(!chrome.runtime?.lastError && d ? d : {});
                        });
                    } catch (bo_qua) {
                        dong_y({});
                    }
                })
                : Promise.resolve({});
            return Promise.all([
                doc_vung(chrome.storage?.local),
                doc_vung(chrome.storage?.sync)
            ]).then(([cu_local, cu_sync]) => Boolean(
                cu_local.maydoc !== undefined ||
                cu_local.voiceIndex !== undefined ||
                cu_sync.maydoc !== undefined ||
                cu_sync.voiceIndex !== undefined
            )).catch(() => false);
        };

        doc_truyen_stv_tien_ich.doc_cai_dat_hop_nhat(
            khoa_doc_khoi_tao,
            async du_lieu_phan_hoi => {
                if (!du_lieu_phan_hoi || !doc_truyen_stv_tien_ich.la_ngu_canh_hop_le()) return;
                const co_khoa_040_cu = await doc_khoa_040_cu();
                if (!doc_truyen_stv_tien_ich.la_ngu_canh_hop_le()) return;
                if (!du_lieu_phan_hoi.phien_ban_du_lieu || co_khoa_040_cu) {
                    this.dang_cho_di_tru = true;
                    this.da_nap_cau_hinh_giong = false;
                    const doc_lai_sau_di_tru = () => {
                        if (!doc_truyen_stv_tien_ich.la_ngu_canh_hop_le()) {
                            this.dang_cho_di_tru = false;
                            return;
                        }
                        doc_truyen_stv_tien_ich.doc_cai_dat_hop_nhat(khoa_doc_khoi_tao, du_lieu_sau_di_tru => {
                            this.dang_cho_di_tru = false;
                            if (du_lieu_sau_di_tru) {
                                ap_dung_cai_dat_khoi_tao(du_lieu_sau_di_tru);
                            } else {
                                ap_dung_cai_dat_khoi_tao(du_lieu_phan_hoi);
                            }
                            if ((this.cong_cu === 'web' || this.cong_cu === 'auto') && typeof window !== 'undefined' && window.speechSynthesis) {
                                const mang_danh_sach = window.speechSynthesis.getVoices();
                                if (mang_danh_sach && mang_danh_sach.length > 0) {
                                    this.lay_giong_web_hieu_qua(mang_danh_sach);
                                }
                            }
                        });
                    };
                    try {
                        chrome.runtime.sendMessage({ hanh_dong: 'dam_bao_chuyen_doi_du_lieu' }, () => {
                            void chrome.runtime?.lastError;
                            doc_lai_sau_di_tru();
                        });
                    } catch (bo_qua) {
                        this.dang_cho_di_tru = false;
                        ap_dung_cai_dat_khoi_tao(du_lieu_phan_hoi);
                    }
                    return;
                }
                this.dang_cho_di_tru = false;
                ap_dung_cai_dat_khoi_tao(du_lieu_phan_hoi);
            }
        );

        if (typeof window !== 'undefined' && window.speechSynthesis) {
            window.speechSynthesis.addEventListener('voiceschanged', () => {
                if (this.dang_cho_di_tru || !this.da_nap_cau_hinh_giong) return;
                if (this.cong_cu !== 'web' && this.cong_cu !== 'auto') return;
                const mang_danh_sach = window.speechSynthesis.getVoices();
                if (mang_danh_sach && mang_danh_sach.length > 0) {
                    this.lay_giong_web_hieu_qua(mang_danh_sach);
                }
            });
        }

        chrome.storage.onChanged.addListener((thay_doi, vung_chon) => {
            if (vung_chon === 'local' && thay_doi.stv_tab_dang_phat) {
                this.kiem_tra_tab_khac_dang_phat(thay_doi.stv_tab_dang_phat.newValue);
            }
            const vung_nguon_sync = chrome.storage?.sync ? 'sync' : 'local';
            if (vung_chon === vung_nguon_sync) {
                if (thay_doi.may_doc) {
                    const may_moi_luu = thay_doi.may_doc.newValue || 'web';
                    const dang_trong_cua_so_chuyen = (Date.now() - (this.thoi_diem_lenh_cong_cu || 0)) < 1000;
                    if (!dang_trong_cua_so_chuyen || may_moi_luu === this.cong_cu) {
                        this.cap_nhat_cong_cu_doc(may_moi_luu, false);
                    }
                }
                if (thay_doi.chi_so_giong || thay_doi.ten_giong) {
                    const chi_so_cu = this.chi_so_giong;
                    const ten_cu = this.ten_giong_doc;
                    const chi_so_moi = thay_doi.chi_so_giong
                        ? (thay_doi.chi_so_giong.newValue !== undefined ? parseInt(thay_doi.chi_so_giong.newValue, 10) : 0)
                        : (chi_so_cu !== undefined ? chi_so_cu : 0);
                    const ten_moi = thay_doi.ten_giong
                        ? (thay_doi.ten_giong.newValue || '')
                        : ten_cu;
                    if ((Number.isFinite(chi_so_moi) && chi_so_moi !== chi_so_cu) || (thay_doi.ten_giong && ten_moi !== ten_cu)) {
                        this.cap_nhat_chi_so_giong(chi_so_moi, ten_moi);
                    }
                }
                if (thay_doi.thay_nhanh_web) {
                    this.thay_nhanh_web = doc_truyen_stv_tien_ich.giai_ma_thay_nhanh_web(thay_doi.thay_nhanh_web.newValue);
                }
                if (thay_doi.toc_do) {
                    this.toc_do = thay_doi.toc_do.newValue !== undefined ? thay_doi.toc_do.newValue : 1.0;
                    if (this.doi_tuong_am_thanh) this.doi_tuong_am_thanh.playbackRate = this.toc_do;
                }
                if (thay_doi.am_luong) {
                    this.am_luong = thay_doi.am_luong.newValue !== undefined ? thay_doi.am_luong.newValue : 1.0;
                    this.ap_dung_am_luong_hien_tai();
                }
                if (thay_doi.tu_dong_chuyen_chuong) {
                    this.tu_dong_chuyen_chuong = doc_truyen_stv_tien_ich.giai_ma_co_hieu(thay_doi.tu_dong_chuyen_chuong.newValue, true);
                }
                if (thay_doi.nghi_dau_phay) {
                    this.thoi_gian_nghi_phay = thay_doi.nghi_dau_phay.newValue !== undefined ? thay_doi.nghi_dau_phay.newValue : 300;
                }
                if (thay_doi.nghi_dau_cham) {
                    this.thoi_gian_nghi_cham = thay_doi.nghi_dau_cham.newValue !== undefined ? thay_doi.nghi_dau_cham.newValue : 800;
                }
                if (thay_doi.nghi_xuong_dong) {
                    this.thoi_gian_nghi_xuong_dong = thay_doi.nghi_xuong_dong.newValue !== undefined ? thay_doi.nghi_xuong_dong.newValue : 1200;
                    this.thoi_gian_nghi = this.thoi_gian_nghi_xuong_dong;
                }
                if (thay_doi.bat_nap_truoc) {
                    this.bat_nap_truoc = doc_truyen_stv_tien_ich.giai_ma_co_hieu(thay_doi.bat_nap_truoc.newValue, true);
                    if (!this.bat_nap_truoc) this.hang_doi_tai_truoc = [];
                }
                if (thay_doi.so_doan_nap_truoc) {
                    const so_nap = parseInt(thay_doi.so_doan_nap_truoc.newValue, 10);
                    this.so_doan_nap_truoc = Number.isFinite(so_nap) ? Math.max(1, Math.min(12, so_nap)) : 3;
                }
                if (thay_doi.chia_doan_lon) {
                    this.chia_doan_lon = doc_truyen_stv_tien_ich.giai_ma_co_hieu(thay_doi.chia_doan_lon.newValue, true);
                }
                if (thay_doi.doc_ten_truyen !== undefined || thay_doi.doc_ten_chuong !== undefined) {
                    let da_doi_tieu_de = false;
                    if (thay_doi.doc_ten_truyen) {
                        const doc_ten_moi = doc_truyen_stv_tien_ich.giai_ma_co_hieu(thay_doi.doc_ten_truyen.newValue, true);
                        if (doc_ten_moi !== this.doc_ten_truyen) {
                            this.doc_ten_truyen = doc_ten_moi;
                            da_doi_tieu_de = true;
                        }
                    }
                    if (thay_doi.doc_ten_chuong) {
                        const doc_chuong_moi = doc_truyen_stv_tien_ich.giai_ma_co_hieu(thay_doi.doc_ten_chuong.newValue, true);
                        if (doc_chuong_moi !== this.doc_ten_chuong) {
                            this.doc_ten_chuong = doc_chuong_moi;
                            da_doi_tieu_de = true;
                        }
                    }
                    if (da_doi_tieu_de) {
                        const phan_tu_dang_doc = this.cac_doan[this.chi_so_hien_tai]?.phan_tu_dom || null;
                        let doan_hien_tai = '';
                        if (this.cac_doan.length > 0 && this.chi_so_hien_tai < this.cac_doan.length) {
                            doan_hien_tai = this.cac_doan[this.chi_so_hien_tai].text;
                        }
                        this.hang_doi_tai_truoc = [];
                        this.chuan_bi_cac_doan();
                        let vi_tri_moi = phan_tu_dang_doc
                            ? this.cac_doan.findIndex(d => d && d.phan_tu_dom === phan_tu_dang_doc)
                            : -1;
                        if (vi_tri_moi === -1 && doan_hien_tai) {
                            vi_tri_moi = this.cac_doan.findIndex(d => d.text === doan_hien_tai);
                        }
                        if (vi_tri_moi !== -1) this.chi_so_hien_tai = vi_tri_moi;
                        else if (this.chi_so_hien_tai >= this.cac_doan.length) this.chi_so_hien_tai = Math.max(0, this.cac_doan.length - 1);
                        doc_truyen_stv_tien_ich.giao_dien_stv.boi_den_doan(this.chi_so_hien_tai, this.cac_doan, this.dang_phat, this.dang_tam_dung);
                    }
                }
            }
        });

        document.body.addEventListener('click', (e) => {
            const nut_bam = e.target.closest('a');
            if (nut_bam && nut_bam.href && nut_bam.href.includes('/truyen/')) {
                // Bấm liên kết thủ công sẽ hủy tự phát chương mới
                if (e.isTrusted) sessionStorage.removeItem('tu_dong_doc_khi_tai_trang');
                if (nut_bam.href !== window.location.href) {
                    this.dat_lai_bo_dem_doan();
                    setTimeout(() => {
                        doc_truyen_stv_tien_ich.phan_tich_stv?.xoa_cache_khung_noi_dung?.();
                        if (doc_truyen_stv_tien_ich.phan_tich_stv.tim_khung_noi_dung_hien_tai()) {
                            this.chuan_bi_cac_doan(true);
                            if (!this.dang_phat && !this.dang_tam_dung) {
                                this.phat_tin_nhan_trang_thai();
                            }
                        } else if (!this.dang_phat && !this.dang_tam_dung) {
                            doc_truyen_stv_tien_ich.giao_dien_stv?.cap_nhat_bang_dieu_khien(0, 0, false, false);
                        }
                    }, 600);
                }
            }
        });

        window.addEventListener('popstate', () => {
            this.dat_lai_bo_dem_doan();
            setTimeout(() => {
                doc_truyen_stv_tien_ich.phan_tich_stv?.xoa_cache_khung_noi_dung?.();
                if (doc_truyen_stv_tien_ich.phan_tich_stv.tim_khung_noi_dung_hien_tai()) {
                    this.chuan_bi_cac_doan(true);
                    if (!this.dang_phat && !this.dang_tam_dung) {
                        this.phat_tin_nhan_trang_thai();
                    }
                } else if (!this.dang_phat && !this.dang_tam_dung) {
                    doc_truyen_stv_tien_ich.giao_dien_stv?.cap_nhat_bang_dieu_khien(0, 0, false, false);
                }
            }, 300);
        });
    },

    // --- Chuẩn bị đoạn và vòng đời phát ---

    lay_cong_cu_thuc_te() {
        if (this.dang_phat_tam_web) return 'web';
        if (this.cong_cu && this.cong_cu.startsWith('khac_')) return this.cong_cu;
        const la_mac_dinh_web = this.cong_cu === 'auto' || this.cong_cu === 'google' || /^(?:elevenlabs|fpt|fish)(?:_|$)/i.test(String(this.cong_cu || ''));
        return la_mac_dinh_web ? 'web' : this.cong_cu;
    },

    lay_tong_so_doan() {
        return this.cac_doan.length;
    },

    lay_chi_so_hien_tai() {
        return this.chi_so_hien_tai;
    },

    // Quy đổi chỉ số đoạn sang vị trí chuẩn toàn chương
    lay_chi_so_toan_cuc() {
        if (!this.cac_the_da_luu || this.cac_doan.length === 0) return this.chi_so_hien_tai;
        let vi_tri_bu = 0;
        const do_dai_toi_da = this.lay_cong_cu_thuc_te() === 'web' ? 250 : 5000;
        if (!this.doc_ten_truyen) {
            let the_tieu_de = this.cac_the_da_luu.find(muc_truyen_tam => muc_truyen_tam.la_ten_truyen);
            if (the_tieu_de) vi_tri_bu += doc_truyen_stv_tien_ich.phan_tich_stv.tao_danh_sach_phat([the_tieu_de], do_dai_toi_da).length;
        }
        if (!this.doc_ten_chuong) {
            let the_chuong = this.cac_the_da_luu.find(muc_truyen_tam => muc_truyen_tam.la_ten_chuong);
            if (the_chuong) vi_tri_bu += doc_truyen_stv_tien_ich.phan_tich_stv.tao_danh_sach_phat([the_chuong], do_dai_toi_da).length;
        }
        return this.chi_so_hien_tai + vi_tri_bu;
    },

    // Quy đổi vị trí toàn chương sang chỉ số thực tế
    tinh_chi_so_thuc(vi_tri_tuyet_doi) {
        if (!this.cac_the_da_luu) return vi_tri_tuyet_doi;
        let vi_tri_bu = 0;
        const do_dai_toi_da = this.lay_cong_cu_thuc_te() === 'web' ? 250 : 5000;
        if (!this.doc_ten_truyen) {
            let the_tieu_de = this.cac_the_da_luu.find(muc_truyen_tam => muc_truyen_tam.la_ten_truyen);
            if (the_tieu_de) vi_tri_bu += doc_truyen_stv_tien_ich.phan_tich_stv.tao_danh_sach_phat([the_tieu_de], do_dai_toi_da).length;
        }
        if (!this.doc_ten_chuong) {
            let the_chuong = this.cac_the_da_luu.find(muc_truyen_tam => muc_truyen_tam.la_ten_chuong);
            if (the_chuong) vi_tri_bu += doc_truyen_stv_tien_ich.phan_tich_stv.tao_danh_sach_phat([the_chuong], do_dai_toi_da).length;
        }
        return Math.max(0, vi_tri_tuyet_doi - vi_tri_bu);
    },

    // Lấy nhanh tiêu đề truyện và chương hiện tại
    lay_thong_tin_chuong_nhanh() {
        const ten_truyen_nhanh = document.getElementById('booknameholder')?.innerText.trim()
            || document.getElementById('book_name2')?.innerText.trim()
            || '';
        const ten_chuong_dom = document.getElementById('bookchapnameholder')?.innerText.trim() || '';
        let ten_chuong_nhanh = (ten_chuong_dom && ten_chuong_dom !== '_') ? ten_chuong_dom : '';
        if (!ten_chuong_nhanh && this.cac_the_da_luu) {
            const the_chuong_tim = this.cac_the_da_luu.find(muc_truyen_tam => muc_truyen_tam.la_ten_chuong);
            if (the_chuong_tim && the_chuong_tim.text) ten_chuong_nhanh = the_chuong_tim.text.trim();
        }
        return {
            ten_truyen: ten_truyen_nhanh,
            ten_chuong: ten_chuong_nhanh,
            duong_dan_trang: typeof window !== 'undefined' ? window.location.href : ''
        };
    },

    // Tạo gói trạng thái hiện tại gửi popup
    tao_goi_trang_thai_hien_tai() {
        const thong_tin_nhanh = this.lay_thong_tin_chuong_nhanh();
        return {
            la_dang_phat: this.dang_phat,
            la_tam_dung: this.dang_tam_dung,
            dang_nap_dem: this.dang_tai,
            cong_cu: this.cong_cu,
            tam_du_phong_web: Boolean(this.tam_du_phong_web || this.dang_phat_tam_web),
            ten_truyen: thong_tin_nhanh.ten_truyen,
            ten_chuong: thong_tin_nhanh.ten_chuong,
            duong_dan_trang: thong_tin_nhanh.duong_dan_trang,
            thoi_gian_da_qua: this.giay_da_troi,
            co_doc_do: this.chi_so_hien_tai > 0,
            tien_do: this.cac_doan.length > 0 ? { hien_tai: this.chi_so_hien_tai + 1, tong: this.cac_doan.length } : null,
            tien_trinh_tuyet_doi: (this.cac_doan.length > 0 && Array.isArray(this.cac_the_da_luu) && this.cac_the_da_luu.length > 0) ? { hien_tai: this.lay_chi_so_toan_cuc() + 1 } : null
        };
    },

    // Gửi nhịp giây cho popup không vẽ lại Mini Player
    phat_nhip_thoi_gian_popup() {
        if (!doc_truyen_stv_tien_ich.la_ngu_canh_hop_le()) return;
        try {
            chrome.runtime.sendMessage({
                hanh_dong: 'thay_doi_trang_thai',
                trang_thai: this.tao_goi_trang_thai_hien_tai()
            }, () => {
                void chrome.runtime?.lastError;
            });
        } catch (bo_qua) {}
    },

    cap_nhat_trang_thai_tre: null,
    // Cập nhật Mini Player và gửi trạng thái về popup
    phat_tin_nhan_trang_thai(gui_ngay = false) {
        doc_truyen_stv_tien_ich.giao_dien_stv.cap_nhat_bang_dieu_khien(this.chi_so_hien_tai, this.cac_doan.length, this.dang_phat, this.dang_tam_dung, this.dang_tai);

        if (gui_ngay && this.cap_nhat_trang_thai_tre) {
            clearTimeout(this.cap_nhat_trang_thai_tre);
            this.cap_nhat_trang_thai_tre = null;
        }
        if (this.cap_nhat_trang_thai_tre) return;
        const gui_goi = () => {
            if (!doc_truyen_stv_tien_ich.la_ngu_canh_hop_le()) return;
            try {
                chrome.runtime.sendMessage({
                    hanh_dong: 'thay_doi_trang_thai',
                    trang_thai: this.tao_goi_trang_thai_hien_tai()
                }, () => {
                    if (chrome.runtime?.lastError) { }
                });
            } catch (bo_qua) {}
        };
        if (gui_ngay) {
            gui_goi();
            return;
        }
        this.cap_nhat_trang_thai_tre = setTimeout(() => {
            this.cap_nhat_trang_thai_tre = null;
            gui_goi();
        }, 200);
    },

    cac_the_da_luu: null,
    khung_noi_dung_da_phan_tich: null,
    dau_van_tay_khung: '',

    // === Chuẩn bị đoạn và phát âm thanh ===

    dat_lai_bo_dem_doan() {
        this.cac_the_da_luu = null;
        this.cac_doan = [];
        this.khung_noi_dung_da_phan_tich = null;
        this.dau_van_tay_khung = '';
        doc_truyen_stv_tien_ich.phan_tich_stv?.xoa_cache_khung_noi_dung?.();
    },

    // Kiểm tra chương có cần bóc tách lại DOM không
    can_phan_tich_lai_doan(buoc_kiem_tra_dom = false) {
        const the_luu = this.cac_the_da_luu;
        if (!the_luu || the_luu.length === 0 || !this.cac_doan || this.cac_doan.length === 0) {
            return true;
        }
        const cac_the_noi_dung = the_luu.filter(muc_truyen_tam => !muc_truyen_tam.la_ten_truyen && !muc_truyen_tam.la_ten_chuong);
        if (cac_the_noi_dung.length <= 1) return true;
        if (cac_the_noi_dung.some(muc_truyen_tam => !muc_truyen_tam || !muc_truyen_tam.phan_tu_dom || !muc_truyen_tam.phan_tu_dom.isConnected)) return true;

        if (buoc_kiem_tra_dom && doc_truyen_stv_tien_ich.phan_tich_stv) {
            const phan_tich = doc_truyen_stv_tien_ich.phan_tich_stv;
            const khung_hien_tai = phan_tich.tim_khung_noi_dung_hien_tai();
            if (khung_hien_tai) {
                if (khung_hien_tai !== this.khung_noi_dung_da_phan_tich) return true;
                if (phan_tich.tinh_dau_van_tay_khung(khung_hien_tai) !== this.dau_van_tay_khung) return true;
                if (phan_tich.co_noi_dung_chua_boc(khung_hien_tai)) return true;
            }
        }
        return false;
    },

    // Chuẩn bị danh sách đoạn phát từ DOM chương
    chuan_bi_cac_doan(buoc_lam_moi = false) {
        const cong_cu_thuc = this.lay_cong_cu_thuc_te();
        const do_dai_toi_da = cong_cu_thuc === 'web' ? 250 : 5000;

        if (buoc_lam_moi || this.can_phan_tich_lai_doan(true)) {
            const cac_the_moi = doc_truyen_stv_tien_ich.phan_tich_stv.chuan_bi_noi_dung_the(buoc_lam_moi);
            if (cac_the_moi && cac_the_moi.length > 0) {
                this.cac_the_da_luu = cac_the_moi;
                this.khung_noi_dung_da_phan_tich = doc_truyen_stv_tien_ich.phan_tich_stv.khung_vua_phan_tich || null;
                this.dau_van_tay_khung = this.khung_noi_dung_da_phan_tich
                    ? doc_truyen_stv_tien_ich.phan_tich_stv.tinh_dau_van_tay_khung(this.khung_noi_dung_da_phan_tich)
                    : '';
            } else if (buoc_lam_moi && (!this.khung_noi_dung_da_phan_tich || !this.khung_noi_dung_da_phan_tich.isConnected)) {
                this.cac_the_da_luu = null;
                this.khung_noi_dung_da_phan_tich = null;
                this.dau_van_tay_khung = '';
            }
        }

        let cac_the = (this.cac_the_da_luu || []).filter(muc_truyen_tam => {
            if (!this.doc_ten_truyen && muc_truyen_tam.la_ten_truyen) return false;
            if (!this.doc_ten_chuong && muc_truyen_tam.la_ten_chuong) return false;
            return true;
        });

        this.cac_doan = doc_truyen_stv_tien_ich.phan_tich_stv.tao_danh_sach_phat(cac_the, do_dai_toi_da);
    },

    // Đồng bộ lại đoạn nếu DOM chương vừa cập nhật
    dong_bo_doan_neu_thay_doi(tuy_chon = null) {
        const phan_tich = doc_truyen_stv_tien_ich.phan_tich_stv;
        if (!phan_tich) return false;

        const the_luu_cu = this.cac_the_da_luu;
        const so_doan_noi_dung_cu = the_luu_cu
            ? the_luu_cu.filter(muc_truyen_tam => !muc_truyen_tam.la_ten_truyen && !muc_truyen_tam.la_ten_chuong).length
            : 0;
        const khung_cu = this.khung_noi_dung_da_phan_tich;
        const dang_doc_on_dinh = Boolean(
            (this.dang_phat || this.dang_tam_dung) &&
            so_doan_noi_dung_cu > 1 &&
            khung_cu &&
            khung_cu.isConnected &&
            !phan_tich.co_noi_dung_chua_boc(khung_cu)
        );
        if (dang_doc_on_dinh) return false;

        if (tuy_chon && tuy_chon.cho_phep_xoa_cache) {
            phan_tich.xoa_cache_khung_noi_dung();
        }
        if (!this.can_phan_tich_lai_doan(true)) return false;

        const cac_doan_cu = Array.isArray(this.cac_doan) ? this.cac_doan : [];
        const tong_cu = cac_doan_cu.length;
        const chu_hien_tai = cac_doan_cu[this.chi_so_hien_tai]
            ? cac_doan_cu[this.chi_so_hien_tai].text
            : '';

        this.chuan_bi_cac_doan(true);

        if (chu_hien_tai && this.cac_doan.length > 0) {
            const vi_tri_moi = this.cac_doan.findIndex(d => d && d.text === chu_hien_tai);
            if (vi_tri_moi !== -1) this.chi_so_hien_tai = vi_tri_moi;
            else this.chi_so_hien_tai = Math.min(this.chi_so_hien_tai, this.cac_doan.length - 1);
        } else if (this.cac_doan.length > 0) {
            this.chi_so_hien_tai = Math.max(0, Math.min(this.chi_so_hien_tai, this.cac_doan.length - 1));
        } else {
            this.chi_so_hien_tai = 0;
        }

        if (this.dang_phat || this.dang_tam_dung) {
            doc_truyen_stv_tien_ich.giao_dien_stv?.boi_den_doan?.(
                this.chi_so_hien_tai,
                this.cac_doan,
                this.dang_phat,
                this.dang_tam_dung
            );
        }

        if (this.cac_doan.length !== tong_cu) return true;
        return this.cac_doan.some((d, i) => !cac_doan_cu[i] || d.text !== cac_doan_cu[i].text);
    },

    // Bắt đầu phiên đọc tại vị trí hiện tại hoặc chỉ định
    bat_dau_phat(tu_vi_tri = null) {
        if (this.thong_tin_tab_khac_dang_phat) {
            if (doc_truyen_stv_tien_ich.giao_dien_stv && typeof doc_truyen_stv_tien_ich.giao_dien_stv.tao_thong_bao_khoa_tab === 'function') {
                doc_truyen_stv_tien_ich.giao_dien_stv.hien_thong_bao_toast(doc_truyen_stv_tien_ich.giao_dien_stv.tao_thong_bao_khoa_tab(this.thong_tin_tab_khac_dang_phat));
            } else if (doc_truyen_stv_tien_ich.giao_dien_stv && typeof doc_truyen_stv_tien_ich.giao_dien_stv.hien_thong_bao_toast === 'function') {
                doc_truyen_stv_tien_ich.giao_dien_stv.hien_thong_bao_toast('Đang có trang truyện khác đang phát!');
            }
            return;
        }

        if (this.dong_ho_chong_doi_nhay_doan) {
            clearTimeout(this.dong_ho_chong_doi_nhay_doan);
            this.dong_ho_chong_doi_nhay_doan = null;
        }

        const nut_bam = document.getElementById('stv-nut-thu-lai-web');
        if (nut_bam) nut_bam.remove();

        this.dong_bo_doan_neu_thay_doi({ cho_phep_xoa_cache: true });
        if (this.cac_doan.length === 0) this.chuan_bi_cac_doan(true);
        if (this.cac_doan.length === 0) return;

        if (this.dong_ho_thoi_gian) { clearInterval(this.dong_ho_thoi_gian); this.dong_ho_thoi_gian = null; }
        this.giay_da_troi = 0;
        this.dong_ho_thoi_gian = setInterval(() => {
            if (this.dang_phat && !this.dang_tam_dung) {
                this.giay_da_troi++;
                this.phat_nhip_thoi_gian_popup();
            }
        }, 1000);

        if (tu_vi_tri !== null) {
            this.chi_so_hien_tai = Math.max(0, Math.min(Number(tu_vi_tri) || 0, this.cac_doan.length - 1));
        }

        this.huy_am_thanh_web(false);
        this.dang_phat = true;
        this.dang_tam_dung = false;
        this.dang_phat_tam_web = false;
        const moc_cu = this.id_luot_phat;
        this.id_luot_phat++;
        this.huy_dong_ho_bao_ve();
        this.huy_tai_api(moc_cu);

        let the_ten_truyen = null;
        document.querySelectorAll('#booknameholder, #book_name2').forEach(phan_tu_dom => {
            if ((phan_tu_dom.innerText || phan_tu_dom.textContent).trim().length > 0) the_ten_truyen = phan_tu_dom;
        });
        const ten_truyen = the_ten_truyen ? (the_ten_truyen.innerText || the_ten_truyen.textContent).trim() : (document.querySelector('h1')?.innerText.trim() || document.title);

        let the_ten_chuong = null;
        document.querySelectorAll('#bookchapnameholder').forEach(phan_tu_dom => {
            if ((phan_tu_dom.innerText || phan_tu_dom.textContent).trim().length > 0) the_ten_chuong = phan_tu_dom;
        });
        let ten_chuong = the_ten_chuong ? (the_ten_chuong.innerText || the_ten_chuong.textContent).trim() : '';
        if (!ten_chuong && this.cac_the_da_luu) {
            const the_chuong = this.cac_the_da_luu.find(muc_truyen_tam => muc_truyen_tam.la_ten_chuong);
            if (the_chuong && the_chuong.text) ten_chuong = the_chuong.text.trim();
        }
        if (!ten_chuong && document.title && document.title.includes('/')) {
            const cac_phan = document.title.split('/');
            if (cac_phan.length > 1) ten_chuong = cac_phan[cac_phan.length - 1].trim();
        }

        const du_lieu_phien_moi = {
            tabId: this.tab_id_cua_toi || null,
            id_the: this.tab_id_cua_toi || null,
            ten_truyen: ten_truyen || '',
            ten_chuong: ten_chuong || '',
            url: window.location.href,
            la_dang_phat: true,
            dang_phat: true,
            la_tam_dung: false,
            dang_tam_dung: false,
            cap_nhat_luc: Date.now()
        };

        if (doc_truyen_stv_tien_ich.la_ngu_canh_hop_le()) {
            try {
                chrome.runtime.sendMessage({
                    hanh_dong: 'chiem_quyen_phat_tab',
                    du_lieu_tab: du_lieu_phien_moi,
                    id_tab_cu: this.id_tab_dang_giu_phien
                }, phan_hoi => {
                    void chrome.runtime?.lastError;
                    if (phan_hoi && phan_hoi.tabId && !this.tab_id_cua_toi) {
                        this.tab_id_cua_toi = phan_hoi.tabId;
                    }
                });
            } catch (bo_qua) {}
        }

        this.so_loi_lien_tiep = 0;
        this.so_loi_web_lien_tiep = 0;
        this.so_loi_kenh = 0;
        this.so_lan_thu_lai = 0;
        this.phat_tin_nhan_trang_thai();

        const cong_cu_thuc = this.lay_cong_cu_thuc_te();
        if (cong_cu_thuc === 'web') this.phat_doan_web();
        else this.phat_doan_api();
    },

    // Dừng phát hoàn toàn và giải phóng tài nguyên
    dung_phat(tuy_chon = null) {
        const nhuong_tab_khac = Boolean(tuy_chon && tuy_chon.nhuong_tab_khac);
        const giu_khoa_tab = Boolean(tuy_chon && tuy_chon.giu_khoa_tab);
        const giu_nguon_am = Boolean(tuy_chon && tuy_chon.giu_nguon_am);
        const bo_qua_huy_giong_chung = nhuong_tab_khac || (!this.dang_phat && !this.dang_tam_dung && Boolean(this.thong_tin_tab_khac_dang_phat));

        if (this.dong_ho_hoan_nhay_doan) {
            clearTimeout(this.dong_ho_hoan_nhay_doan);
            this.dong_ho_hoan_nhay_doan = null;
        }
        this.huy_tat_ca_hen_gio_phat();

        const nut_bam = document.getElementById('stv-nut-thu-lai-web');
        if (nut_bam) nut_bam.remove();

        this.dang_phat = false;
        this.dang_tam_dung = false;
        this.dang_tai = false;
        this.dang_phat_tam_web = false;

        if (!nhuong_tab_khac && !giu_khoa_tab && this.tab_id_cua_toi && doc_truyen_stv_tien_ich.la_ngu_canh_hop_le()) {
            try {
                chrome.storage.local.get(['stv_tab_dang_phat'], du_lieu => {
                    if (chrome.runtime?.lastError) return;
                    try {
                        const phien = du_lieu && du_lieu.stv_tab_dang_phat;
                        const id_phien = phien ? (phien.tabId || phien.id_the) : null;
                        if (id_phien === this.tab_id_cua_toi && doc_truyen_stv_tien_ich.la_ngu_canh_hop_le()) {
                            chrome.storage.local.remove('stv_tab_dang_phat');
                        }
                    } catch (bo_qua) {}
                });
            } catch (bo_qua) {}
        }

        const moc_cu = this.id_luot_phat;
        this.id_luot_phat++;
        if (this.dong_ho_thoi_gian) { clearInterval(this.dong_ho_thoi_gian); this.dong_ho_thoi_gian = null; }
        this.giay_da_troi = 0;
        this.hang_doi_tai_truoc = [];
        this.huy_dong_ho_bao_ve();
        this.huy_tai_api(moc_cu);
        this.huy_am_thanh_web(bo_qua_huy_giong_chung);
        this.huy_phan_tu_am_thanh();
        if (!giu_nguon_am) {
            this.tam_du_phong_web = false;
            this.dang_phat_tam_web = false;
            if (this.cong_cu_goc && this.cong_cu !== this.cong_cu_goc) {
                this.cong_cu = this.cong_cu_goc;
            } else if (this.cong_cu === 'web' && doc_truyen_stv_tien_ich.la_ngu_canh_hop_le()) {
                doc_truyen_stv_tien_ich.doc_cai_dat_hop_nhat(['may_doc'], du_lieu => {
                    if (!du_lieu || this.dang_phat || this.tam_du_phong_web) return;
                    const may_da_luu = String(du_lieu.may_doc || '');
                    const nguon_chuan = (!may_da_luu || /^(?:elevenlabs|fpt|fish)(?:_|$)/i.test(may_da_luu)) ? 'web' : may_da_luu;
                    this.cong_cu_goc = nguon_chuan;
                    if (this.cong_cu !== nguon_chuan) {
                        this.cong_cu = nguon_chuan;
                        this.phat_tin_nhan_trang_thai(true);
                    }
                });
            }
            doc_truyen_stv_tien_ich.quan_ly_dong_co_am_thanh.dong_nguon();
        }
        if (this.duong_dan_bo_nho_dem) {
            URL.revokeObjectURL(this.duong_dan_bo_nho_dem);
            this.duong_dan_bo_nho_dem = null;
        }

        doc_truyen_stv_tien_ich.giao_dien_stv.xoa_boi_den();
        this.phat_tin_nhan_trang_thai(true);
    },

    // === Tạm dừng, tiếp tục và chuyển đoạn ===

    tam_dung_phat() {
        const dang_cho_chuyen_tiep = Boolean(this.dong_ho_chuyen_doan || this.dong_ho_hoan_nhay_doan);
        if (this.dong_ho_hoan_nhay_doan) {
            clearTimeout(this.dong_ho_hoan_nhay_doan);
            this.dong_ho_hoan_nhay_doan = null;
        }
        this.huy_tat_ca_hen_gio_phat();
        if (!this.dang_phat) return;
        this.dang_tam_dung = true;

        if (this.tab_id_cua_toi && doc_truyen_stv_tien_ich.la_ngu_canh_hop_le()) {
            try {
                chrome.storage.local.get(['stv_tab_dang_phat'], du_lieu => {
                    if (chrome.runtime?.lastError) return;
                    try {
                        const phien = du_lieu && du_lieu.stv_tab_dang_phat;
                        const id_phien = phien ? (phien.tabId || phien.id_the) : null;
                        if (id_phien === this.tab_id_cua_toi && doc_truyen_stv_tien_ich.la_ngu_canh_hop_le()) {
                            chrome.storage.local.set({
                                stv_tab_dang_phat: {
                                    ...phien,
                                    la_dang_phat: true,
                                    dang_phat: true,
                                    la_tam_dung: true,
                                    dang_tam_dung: true,
                                    cap_nhat_luc: Date.now()
                                }
                            });
                        }
                    } catch (bo_qua) {}
                });
            } catch (bo_qua) {}
        }

        this.phat_tin_nhan_trang_thai();

        if (this.lay_cong_cu_thuc_te() === 'web') {
            if (dang_cho_chuyen_tiep) {
                this.huy_am_thanh_web(false);
            } else {
                window.speechSynthesis.pause();
            }
        } else {
            if (this.doi_tuong_am_thanh) {
                const audio_da_het = this.doi_tuong_am_thanh.ended || !this.doi_tuong_am_thanh.onended;
                if (dang_cho_chuyen_tiep || audio_da_het) {
                    this.huy_dong_ho_bao_ve();
                    this.doi_tuong_am_thanh.onended = null;
                    this.doi_tuong_am_thanh.onerror = null;
                    this.doi_tuong_am_thanh.pause();
                    this.doi_tuong_am_thanh.removeAttribute('src');
                    this.doi_tuong_am_thanh.load();
                    this.xoa_blob_cu();
                } else {
                    this.doi_tuong_am_thanh.pause();
                }
            }
            doc_truyen_stv_tien_ich.quan_ly_dong_co_am_thanh.tam_dung();
        }
    },

    // Tiếp tục phát từ đoạn đang tạm dừng
    tiep_tuc_phat() {
        if (this.thong_tin_tab_khac_dang_phat) {
            if (doc_truyen_stv_tien_ich.giao_dien_stv && typeof doc_truyen_stv_tien_ich.giao_dien_stv.tao_thong_bao_khoa_tab === 'function') {
                doc_truyen_stv_tien_ich.giao_dien_stv.hien_thong_bao_toast(doc_truyen_stv_tien_ich.giao_dien_stv.tao_thong_bao_khoa_tab(this.thong_tin_tab_khac_dang_phat));
            } else if (doc_truyen_stv_tien_ich.giao_dien_stv && typeof doc_truyen_stv_tien_ich.giao_dien_stv.hien_thong_bao_toast === 'function') {
                doc_truyen_stv_tien_ich.giao_dien_stv.hien_thong_bao_toast('Đang có trang truyện khác đang phát!');
            }
            return;
        }

        if (!this.dang_phat || !this.dang_tam_dung) return;

        const cong_cu_thuc = this.lay_cong_cu_thuc_te();

        if (cong_cu_thuc !== 'web' && (
            !this.doi_tuong_am_thanh ||
            !this.doi_tuong_am_thanh.getAttribute('src') ||
            !this.doi_tuong_am_thanh.src ||
            this.doi_tuong_am_thanh.ended ||
            !this.doi_tuong_am_thanh.onended
        )) {
            this.bat_dau_phat(this.chi_so_hien_tai);
            return;
        } else if (cong_cu_thuc === 'web' && !window.speechSynthesis.speaking && !window.speechSynthesis.pending) {
            this.bat_dau_phat(this.chi_so_hien_tai);
            return;
        }

        this.dang_tam_dung = false;

        if (doc_truyen_stv_tien_ich.la_ngu_canh_hop_le()) {
            try {
                chrome.storage.local.get(['stv_tab_dang_phat'], du_lieu => {
                    if (chrome.runtime?.lastError) return;
                    try {
                        const phien = (du_lieu && du_lieu.stv_tab_dang_phat) || {};
                        const id_phien = phien.tabId || phien.id_the || null;
                        const du_lieu_phien = (id_phien && id_phien === this.tab_id_cua_toi)
                            ? { ...phien }
                            : {
                                ten_truyen: phien.ten_truyen || document.getElementById('booknameholder')?.innerText.trim() || document.title || '',
                                ten_chuong: phien.ten_chuong || document.getElementById('bookchapnameholder')?.innerText.trim() || '',
                                url: window.location.href
                            };
                        chrome.runtime.sendMessage({
                            hanh_dong: 'chiem_quyen_phat_tab',
                            du_lieu_tab: du_lieu_phien,
                            id_tab_cu: this.id_tab_dang_giu_phien
                        }, phan_hoi => {
                            void chrome.runtime?.lastError;
                            if (phan_hoi && phan_hoi.tabId && !this.tab_id_cua_toi) {
                                this.tab_id_cua_toi = phan_hoi.tabId;
                            }
                        });
                    } catch (bo_qua) {}
                });
            } catch (bo_qua) {}
        }

        this.phat_tin_nhan_trang_thai();

        if (cong_cu_thuc === 'web') {
            window.speechSynthesis.resume();
        } else {
            if (this.doi_tuong_am_thanh) this.doi_tuong_am_thanh.play();
            doc_truyen_stv_tien_ich.quan_ly_dong_co_am_thanh.tiep_tuc();
        }
    },

    // Áp dụng từ điển mới ngay vào đoạn đang phát
    cap_nhat_tu_dien_dong() {
        const chi_so_cu = this.chi_so_hien_tai;
        const dang_phat_truoc_do = this.dang_phat && !this.dang_tam_dung;

        const moc_cu = this.id_luot_phat;
        this.id_luot_phat++;
        this.huy_dong_ho_bao_ve();
        this.hang_doi_tai_truoc = [];
        this.huy_tai_api(moc_cu);

        if (this.dang_phat || this.dang_tam_dung) {
            this.huy_am_thanh_web();
            if (this.doi_tuong_am_thanh) {
                this.doi_tuong_am_thanh.onended = null;
                this.doi_tuong_am_thanh.onerror = null;
                this.doi_tuong_am_thanh.pause();
                this.doi_tuong_am_thanh.removeAttribute('src');
                this.doi_tuong_am_thanh.load();
            }
        }

        this.dat_lai_bo_dem_doan();
        document.querySelectorAll('.contentbox').forEach(khoa_muc => {
            delete khoa_muc.dataset.tien_ich_tts_xong;
            delete khoa_muc.dataset.tts_da_chuan_bi;
        });

        this.chuan_bi_cac_doan(true);
        const vi_tri_moi = Math.min(chi_so_cu, Math.max(0, this.cac_doan.length - 1));
        doc_truyen_stv_tien_ich.giao_dien_stv.boi_den_doan(
            vi_tri_moi,
            this.cac_doan, this.dang_phat, this.dang_tam_dung
        );

        if (dang_phat_truoc_do) {
            this.bat_dau_phat(vi_tri_moi);
        }
    },

    // Chuyển đổi qua lại giữa phát và tạm dừng
    dao_trang_thai_phat() {
        if (this.thong_tin_tab_khac_dang_phat) {
            if (doc_truyen_stv_tien_ich.giao_dien_stv && typeof doc_truyen_stv_tien_ich.giao_dien_stv.tao_thong_bao_khoa_tab === 'function') {
                doc_truyen_stv_tien_ich.giao_dien_stv.hien_thong_bao_toast(doc_truyen_stv_tien_ich.giao_dien_stv.tao_thong_bao_khoa_tab(this.thong_tin_tab_khac_dang_phat));
            } else if (doc_truyen_stv_tien_ich.giao_dien_stv && typeof doc_truyen_stv_tien_ich.giao_dien_stv.hien_thong_bao_toast === 'function') {
                doc_truyen_stv_tien_ich.giao_dien_stv.hien_thong_bao_toast('Đang có trang truyện khác đang phát!');
            }
            return;
        }
        if (!this.dang_phat) this.bat_dau_phat();
        else if (this.dang_tam_dung) this.tiep_tuc_phat();
        else this.tam_dung_phat();
    },

    dong_ho_hoan_nhay_doan: null,
    get dong_ho_chong_doi_nhay_doan() { return this.dong_ho_hoan_nhay_doan; },
    set dong_ho_chong_doi_nhay_doan(gia_tri_muc) { this.dong_ho_hoan_nhay_doan = gia_tri_muc; },

    // Nhảy sang đoạn trước hoặc đoạn tiếp theo
    nhay_doan(huong) {
        if (this.cac_doan.length === 0) return;
        let vi_tri_tiep = huong === 'tiep' ? this.chi_so_hien_tai + 1 : this.chi_so_hien_tai - 1;

        if (vi_tri_tiep >= this.cac_doan.length) {
            if (this.tu_dong_chuyen_chuong) this.phat_chuong_tiep_theo();
            return;
        }
        if (vi_tri_tiep < 0) {
            this.phat_chuong_truoc();
            return;
        }

        // Cập nhật chỉ số ngay cho UI phản hồi nhanh
        this.chi_so_hien_tai = vi_tri_tiep;
        doc_truyen_stv_tien_ich.giao_dien_stv.boi_den_doan(this.chi_so_hien_tai, this.cac_doan, this.dang_phat, this.dang_tam_dung);
        this.phat_tin_nhan_trang_thai();

        if (this.dong_ho_hoan_nhay_doan) {
            clearTimeout(this.dong_ho_hoan_nhay_doan);
            this.dong_ho_hoan_nhay_doan = null;
        }

        // Ngắt câu đang đọc và trễ 250ms chống spam
        if (this.dang_phat && !this.dang_tam_dung) {
            const moc_cu = this.id_luot_phat;
            this.id_luot_phat++;
            this.huy_dong_ho_bao_ve();
            this.huy_tai_api(moc_cu);
            this.huy_am_thanh_web();
            if (this.doi_tuong_am_thanh) this.doi_tuong_am_thanh.pause();

            this.dong_ho_hoan_nhay_doan = setTimeout(() => {
                this.dong_ho_hoan_nhay_doan = null;
                if (!this.dang_phat || this.dang_tam_dung) return;
                const cong_cu_thuc = this.lay_cong_cu_thuc_te();
                if (cong_cu_thuc === 'web') this.phat_doan_web();
                else this.phat_doan_api();
            }, 250);
        } else if (this.dang_phat && this.dang_tam_dung) {
            const moc_cu = this.id_luot_phat;
            this.id_luot_phat++;
            this.huy_dong_ho_bao_ve();
            this.huy_tai_api(moc_cu);
            this.huy_am_thanh_web();
            this.dang_tai = false;
            if (this.doi_tuong_am_thanh) {
                this.doi_tuong_am_thanh.onended = null;
                this.doi_tuong_am_thanh.onerror = null;
                this.doi_tuong_am_thanh.pause();
                this.doi_tuong_am_thanh.removeAttribute('src');
                this.doi_tuong_am_thanh.load();
            }
            this.xoa_blob_cu();
        }
    },

    // Bỏ qua liên kết rỗng, lặp chương hoặc về trang bìa
    la_lien_ket_trang_chu(lien_ket_hoac_duong_dan) {
        let href = lien_ket_hoac_duong_dan;
        if (lien_ket_hoac_duong_dan && typeof lien_ket_hoac_duong_dan === 'object') {
            const tho = (lien_ket_hoac_duong_dan.getAttribute('href') || '').trim();
            if (!tho || tho === '#' || /^javascript:/i.test(tho) || tho === 'about:blank') return true;
            href = lien_ket_hoac_duong_dan.href || tho;
        }
        const chuoi = String(href || '').trim();
        if (!chuoi || chuoi === '#' || /^javascript:/i.test(chuoi) || chuoi === 'about:blank') return true;
        try {
            const url = new URL(chuoi, window.location.origin);
            const cac_doan_van = url.pathname.split('/').filter(Boolean);
            if (cac_doan_van[0] !== 'truyen' || cac_doan_van.length <= 4) return true;
            const ma_chuong_lien_ket = cac_doan_van[4];
            if (!ma_chuong_lien_ket || ma_chuong_lien_ket === '0') return true;
            const cac_doan_hien_tai = window.location.pathname.split('/').filter(Boolean);
            const ma_chuong_hien_tai = (cac_doan_hien_tai[0] === 'truyen' && cac_doan_hien_tai.length >= 5) ? cac_doan_hien_tai[4] : '';
            if (ma_chuong_hien_tai && ma_chuong_lien_ket === ma_chuong_hien_tai) return true;
            return false;
        } catch (bo_qua) {
            return false;
        }
    },

    // Tạo URL trang thông tin chính của truyện
    lay_duong_dan_trang_chu() {
        const cac_doan_van = window.location.pathname.split('/').filter(Boolean);
        if (cac_doan_van[0] === 'truyen' && cac_doan_van.length >= 4) {
            return `${window.location.origin}/${cac_doan_van[0]}/${cac_doan_van[1]}/${cac_doan_van[2]}/${cac_doan_van[3]}/`;
        }
        return window.location.origin;
    },

    // Tìm nút chuyển chương theo hướng ('tiep' | 'truoc')
    tim_nut_chuyen_chuong(huong) {
        const la_tiep = huong === 'tiep';
        const ban_chon = la_tiep
            ? ['#navnexttop', '#navnextbot', '#navnext', '#nav_next', '#btnnext', '#btn_next', '.btn-next-chapter', 'a.next', '.chapter-next a', '[data-dieu-huong="next"]']
            : ['#navprevtop', '#navprevbot', '#navprev', '#nav_prev', '#btnprev', '#btn_prev', '.btn-prev-chapter', 'a.prev', '.chapter-prev a', '[data-dieu-huong="prev"]'];
        for (const chon of ban_chon) {
            const phan_tu_dom = document.querySelector(chon);
            if (phan_tu_dom) return phan_tu_dom;
        }
        const cac_lien_ket = Array.from(document.querySelectorAll('a, button'));
        return cac_lien_ket.find(phan_tu_dom => {
            const text = phan_tu_dom.textContent.toLowerCase().trim();
            return la_tiep
                ? (text === 'chương sau' || text === 'chương tiếp' || text === 'chương tiếp theo')
                : (text === 'chương trước' || text === 'chương trước đó');
        }) || null;
    },

    // Chuyển sang chương kế tiếp và phát tiếp
    phat_chuong_tiep_theo(la_tu_dong = false) {
        const phan_tich = doc_truyen_stv_tien_ich.phan_tich_stv;
        const loai_trang = phan_tich && typeof phan_tich.lay_loai_trang_stv === 'function'
            ? phan_tich.lay_loai_trang_stv()
            : 'doc_chuong';

        if (loai_trang === 'trang_chu' || loai_trang === 'khac') {
            const tin_nhan = 'Vui lòng mở trang truyện hoặc chương truyện.';
            doc_truyen_stv_tien_ich.giao_dien_stv.hien_thong_bao_toast(tin_nhan);
            return tin_nhan;
        }

        // Ở trang bìa: bấm chương sau sẽ mở chương đầu tiên
        if (loai_trang === 'gioi_thieu') {
            const nut_chuong_dau = document.querySelector('#chaptercontainerinner a.listchapitem')
                || document.querySelector('#chaptercontainerinner a');
            if (!nut_chuong_dau) {
                const tin_nhan = 'Chưa tìm thấy chương đầu tiên trong mục lục.';
                doc_truyen_stv_tien_ich.giao_dien_stv.hien_thong_bao_toast(tin_nhan);
                return tin_nhan;
            }
            this.lan_bam_tien_cuoi = null;
            this.dung_phat();
            const tin_nhan_mo = 'Đang mở chương đầu tiên...';
            if (!la_tu_dong) doc_truyen_stv_tien_ich.giao_dien_stv.hien_thong_bao_toast(tin_nhan_mo);
            if (la_tu_dong === true) {
                sessionStorage.setItem('tu_dong_doc_khi_tai_trang', 'true');
            } else {
                sessionStorage.removeItem('tu_dong_doc_khi_tai_trang');
            }
            nut_chuong_dau.click();
            return null;
        }

        const nut_tiep = this.tim_nut_chuyen_chuong('tiep');
        const la_het_chuong = !nut_tiep || nut_tiep.hasAttribute('disabled') || nut_tiep.classList.contains('disabled') || this.la_lien_ket_trang_chu(nut_tiep);

        if (la_het_chuong) {
            if (la_tu_dong === true) {
                this.lan_bam_tien_cuoi = null;
                this.dung_phat();
                const tin_nhan = 'Đây đã là chương mới nhất.';
                doc_truyen_stv_tien_ich.giao_dien_stv.hien_thong_bao_toast(tin_nhan);
                return tin_nhan;
            }
            const bay_gio = Date.now();
            if (this.lan_bam_tien_cuoi && (bay_gio - this.lan_bam_tien_cuoi <= 3000)) {
                this.lan_bam_tien_cuoi = null;
                this.dung_phat();
                const url_trang_chu = this.lay_duong_dan_trang_chu();
                doc_truyen_stv_tien_ich.giao_dien_stv.hien_thong_bao_toast('Đang về trang giới thiệu truyện...');
                window.location.href = url_trang_chu;
                return 'Đang trở về trang giới thiệu truyện...';
            }
            this.lan_bam_tien_cuoi = bay_gio;
            this.dung_phat();
            const tin_nhan = 'Đây đã là chương mới nhất.\nNhấn lần nữa để về trang giới thiệu truyện.';
            doc_truyen_stv_tien_ich.giao_dien_stv.hien_thong_bao_toast(tin_nhan);
            return tin_nhan;
        }

        this.lan_bam_tien_cuoi = null;
        this.dung_phat();
        if (!la_tu_dong) doc_truyen_stv_tien_ich.giao_dien_stv.hien_thong_bao_toast('Đang chuyển chương sau...');
        // Chỉ tự động phát khi hệ thống tự chuyển chương
        if (la_tu_dong === true) {
            sessionStorage.setItem('tu_dong_doc_khi_tai_trang', 'true');
        } else {
            sessionStorage.removeItem('tu_dong_doc_khi_tai_trang');
        }
        nut_tiep.click();
        return null;
    },

    // Quay lại chương trước đó của truyện
    phat_chuong_truoc() {
        const phan_tich = doc_truyen_stv_tien_ich.phan_tich_stv;
        const loai_trang = phan_tich && typeof phan_tich.lay_loai_trang_stv === 'function'
            ? phan_tich.lay_loai_trang_stv()
            : 'doc_chuong';

        if (loai_trang === 'trang_chu' || loai_trang === 'khac') {
            const tin_nhan = 'Vui lòng mở trang truyện hoặc chương truyện.';
            doc_truyen_stv_tien_ich.giao_dien_stv.hien_thong_bao_toast(tin_nhan);
            return tin_nhan;
        }

        if (loai_trang === 'gioi_thieu') {
            this.lan_bam_lui_cuoi = null;
            const tin_nhan = 'Đang ở trang giới thiệu truyện.';
            doc_truyen_stv_tien_ich.giao_dien_stv.hien_thong_bao_toast(tin_nhan);
            return tin_nhan;
        }

        const nut_truoc = this.tim_nut_chuyen_chuong('truoc');
        const la_het_chuong = !nut_truoc || nut_truoc.hasAttribute('disabled') || nut_truoc.classList.contains('disabled') || this.la_lien_ket_trang_chu(nut_truoc);

        if (la_het_chuong) {
            const bay_gio = Date.now();
            if (this.lan_bam_lui_cuoi && (bay_gio - this.lan_bam_lui_cuoi <= 3000)) {
                this.lan_bam_lui_cuoi = null;
                this.dung_phat();
                const url_trang_chu = this.lay_duong_dan_trang_chu();
                doc_truyen_stv_tien_ich.giao_dien_stv.hien_thong_bao_toast('Đang về trang giới thiệu truyện...');
                window.location.href = url_trang_chu;
                return 'Đang trở về trang giới thiệu truyện...';
            }
            this.lan_bam_lui_cuoi = bay_gio;
            const tin_nhan = 'Đang ở chương đầu tiên.\nNhấn lần nữa để về trang giới thiệu truyện.';
            doc_truyen_stv_tien_ich.giao_dien_stv.hien_thong_bao_toast(tin_nhan);
            return tin_nhan;
        }

        this.lan_bam_lui_cuoi = null;
        this.dung_phat();
        sessionStorage.removeItem('tu_dong_doc_khi_tai_trang');
        doc_truyen_stv_tien_ich.giao_dien_stv.hien_thong_bao_toast('Đang chuyển chương trước...');
        nut_truoc.click();
        return null;
    },

    dong_ho_giai_phong_ket: null,
    so_lan_thu_lai_trinh_duyet: 0,
    khoa_thu_lai_trinh_duyet: '',

    // Tách đoạn thành các câu nhỏ trong bộ đệm phát
    tach_cau_web(van_ban) {
        if (!van_ban) return [];
        const phan_tich = doc_truyen_stv_tien_ich.phan_tich_stv;
        if (phan_tich && typeof phan_tich.tach_doan_theo_cau === 'function' && this.chia_doan_lon !== false) {
            const cac_cau = phan_tich.tach_doan_theo_cau(van_ban, true, 250);
            if (cac_cau.length > 0) return cac_cau;
        }
        if (van_ban.length > 280 && phan_tich && typeof phan_tich.chia_cau_nho === 'function') {
            const cac_cau = phan_tich.chia_cau_nho(van_ban, 250);
            if (cac_cau.length > 0) return cac_cau;
        }
        return [van_ban];
    },

    // Tạo phát âm Web Speech theo giọng và tốc độ chọn
    tao_phat_ngon_web(noi_dung, bao_thieu_giong = true) {
        const u = new SpeechSynthesisUtterance(noi_dung);
        u.lang = 'vi-VN';
        u.rate = this.toc_do;
        u.pitch = 1.0;
        const muc_am = Number.isFinite(Number(this.am_luong)) ? Number(this.am_luong) : 1.0;
        u.volume = Math.min(Math.max(muc_am, 0), 1.0);

        const mang_giong = window.speechSynthesis.getVoices();
        if (bao_thieu_giong) {
            const co_giong_tieng_viet = mang_giong.some(gia_tri_muc => gia_tri_muc.lang && gia_tri_muc.lang.startsWith('vi'));
            if (mang_giong.length > 0 && !co_giong_tieng_viet && !this.da_canh_bao_thieu_giong) {
                this.da_canh_bao_thieu_giong = true;
                doc_truyen_stv_tien_ich.giao_dien_stv.hien_thong_bao_toast('Chưa phát hiện gói giọng đọc tiếng Việt trên máy/trình duyệt. Khuyên dùng API Gemini hoặc Azure.', 3500);
            }
        }

        const giong = this.lay_giong_web_hieu_qua(mang_giong);
        if (giong) u.voice = giong;
        return u;
    },

    // Chỉ giữ nhịp với giọng cục bộ tránh đứt giọng mạng
    bat_giu_nhip_cuc_bo(u) {
        if (this.dong_ho_duy_tri) clearInterval(this.dong_ho_duy_tri);
        if (u.voice && u.voice.localService === true) {
            this.dong_ho_duy_tri = setInterval(() => {
                if (window.speechSynthesis.speaking && !this.dang_tam_dung) {
                    window.speechSynthesis.pause();
                    window.speechSynthesis.resume();
                }
            }, 10000);
        }
    },

    // --- Phát Web Speech và chống kẹt ---

    huy_am_thanh_web(bo_qua_huy_chung = false) {
        if (this.dong_ho_giai_phong_ket) { clearTimeout(this.dong_ho_giai_phong_ket); this.dong_ho_giai_phong_ket = null; }
        if (this.dong_ho_thu_lai_web) { clearTimeout(this.dong_ho_thu_lai_web); this.dong_ho_thu_lai_web = null; }
        if (this.dong_ho_giam_sat) { clearTimeout(this.dong_ho_giam_sat); this.dong_ho_giam_sat = null; }
        if (this.dong_ho_duy_tri) { clearInterval(this.dong_ho_duy_tri); this.dong_ho_duy_tri = null; }
        if (this.phat_ngon_hien_tai) {
            this.phat_ngon_hien_tai.onend = null;
            this.phat_ngon_hien_tai.onerror = null;
            this.phat_ngon_hien_tai.onstart = null;
        }
        if (!bo_qua_huy_chung && typeof window !== 'undefined' && window.speechSynthesis) {
            window.speechSynthesis.cancel();
        }
    },

    // Đọc đoạn hiện tại bằng Web Speech theo từng câu
    phat_doan_web(chi_so_cau_con = 0) {
        const nut_cu = document.getElementById('stv-nut-thu-lai-web');
        if (nut_cu) nut_cu.remove();

        while (this.chi_so_hien_tai < this.cac_doan.length && !this.cac_doan[this.chi_so_hien_tai].text) {
            this.chi_so_hien_tai++;
        }

        if (!this.dang_phat || this.chi_so_hien_tai >= this.cac_doan.length) {
            if (this.chi_so_hien_tai >= this.cac_doan.length && this.tu_dong_chuyen_chuong && this.dang_phat) this.phat_chuong_tiep_theo(true);
            else this.dung_phat();
            return;
        }

        const doan = this.cac_doan[this.chi_so_hien_tai];
        doc_truyen_stv_tien_ich.giao_dien_stv.boi_den_doan(this.chi_so_hien_tai, this.cac_doan, this.dang_phat, this.dang_tam_dung);
        this.huy_am_thanh_web();

        const cac_cau_web = this.tach_cau_web(doan.text);
        const la_cau_con = cac_cau_web.length > 1;
        const chi_so_an_toan = Math.min(Math.max(0, chi_so_cau_con), Math.max(0, cac_cau_web.length - 1));
        const noi_dung_doc = cac_cau_web[chi_so_an_toan] || doan.text;
        const co_cau_tiep = la_cau_con && (chi_so_an_toan + 1 < cac_cau_web.length);

        const u = this.tao_phat_ngon_web(noi_dung_doc, true);
        this.phat_ngon_hien_tai = u;

        const id_luot = this.id_luot_phat;

        u.onstart = () => {
            if (this.id_luot_phat !== id_luot) return;
            this.so_loi_web_lien_tiep = 0;
            this.so_lan_thu_lai_trinh_duyet = 0;
            this.khoa_thu_lai_trinh_duyet = '';
            if (this.dong_ho_giai_phong_ket) {
                clearTimeout(this.dong_ho_giai_phong_ket);
                this.dong_ho_giai_phong_ket = null;
            }
            if (this.dong_ho_giam_sat) clearTimeout(this.dong_ho_giam_sat);
            this.bat_giu_nhip_cuc_bo(u);
        };

        u.onend = () => {
            if (this.id_luot_phat !== id_luot || !this.dang_phat || this.lay_cong_cu_thuc_te() !== 'web') return;
            this.so_loi_web_lien_tiep = 0;
            this.huy_am_thanh_web();
            if (this.dong_ho_chuyen_doan) clearTimeout(this.dong_ho_chuyen_doan);
            if (la_cau_con && co_cau_tiep) {
                this.dong_ho_chuyen_doan = setTimeout(() => {
                    this.dong_ho_chuyen_doan = null;
                    if (this.id_luot_phat === id_luot && this.dang_phat && this.lay_cong_cu_thuc_te() === 'web') {
                        this.phat_doan_web(chi_so_cau_con + 1);
                    }
                }, 120);
                return;
            }
            this.chi_so_hien_tai++;
            const thoi_gian_nghi_chuyen = this.lay_thoi_gian_nghi_xuong_dong();
            this.dong_ho_chuyen_doan = setTimeout(() => {
                this.dong_ho_chuyen_doan = null;
                if (this.id_luot_phat === id_luot && this.dang_phat && this.lay_cong_cu_thuc_te() === 'web') {
                    this.phat_doan_web();
                }
            }, thoi_gian_nghi_chuyen);
        };

        u.onerror = (muc_loai) => {
            if (this.id_luot_phat !== id_luot || !this.dang_phat || this.lay_cong_cu_thuc_te() !== 'web') return;
            this.huy_am_thanh_web();
            const ma_loi = muc_loai && muc_loai.error ? String(muc_loai.error) : '';
            if (ma_loi === 'canceled' || ma_loi === 'interrupted') return;

            if (ma_loi === 'not-allowed' || ma_loi === 'service-not-allowed') {
                this.so_loi_web_lien_tiep = 0;
                this.dung_phat();
                doc_truyen_stv_tien_ich.giao_dien_stv.hien_thong_bao_toast(
                    'Trình duyệt chặn tự động phát âm thanh (Web Speech). Vui lòng bấm Phát lại để tiếp tục.',
                    4000
                );
                return;
            }

            this.so_loi_web_lien_tiep = (this.so_loi_web_lien_tiep || 0) + 1;
            if (this.so_loi_web_lien_tiep >= 3) {
                this.so_loi_web_lien_tiep = 0;
                this.dung_phat();
                doc_truyen_stv_tien_ich.giao_dien_stv.hien_thong_bao_toast(
                    'Web Speech gặp lỗi liên tiếp - đã dừng đọc.',
                    3500
                );
                return;
            }

            if (la_cau_con && co_cau_tiep) {
                this.phat_doan_web(chi_so_cau_con + 1);
            } else {
                this.chi_so_hien_tai++;
                this.phat_doan_web();
            }
        };

        const thoi_gian_doc_uoc_tinh = Math.max(15000, Math.ceil((noi_dung_doc.length / Math.max(this.toc_do, 0.25)) * 200));
        this.dong_ho_giam_sat = setTimeout(() => {
            if (this.id_luot_phat !== id_luot || !this.dang_phat || this.lay_cong_cu_thuc_te() !== 'web') return;
            this.huy_am_thanh_web();
            if (la_cau_con && co_cau_tiep) {
                this.phat_doan_web(chi_so_cau_con + 1);
            } else {
                this.chi_so_hien_tai++;
                this.phat_doan_web();
            }
        }, thoi_gian_doc_uoc_tinh);

        // Mở kẹt nếu sau 1200ms chưa có onstart
        if (this.dong_ho_giai_phong_ket) clearTimeout(this.dong_ho_giai_phong_ket);
        this.dong_ho_giai_phong_ket = setTimeout(() => {
            this.dong_ho_giai_phong_ket = null;
            if (this.id_luot_phat === id_luot && this.dang_phat && !this.dang_tam_dung && this.lay_cong_cu_thuc_te() === 'web') {
                const khoa_thu = `${id_luot}_${this.chi_so_hien_tai}_${chi_so_an_toan}`;
                if (this.khoa_thu_lai_trinh_duyet !== khoa_thu) {
                    this.khoa_thu_lai_trinh_duyet = khoa_thu;
                    this.so_lan_thu_lai_trinh_duyet = 0;
                }
                this.so_lan_thu_lai_trinh_duyet++;
                window.speechSynthesis.cancel();
                window.speechSynthesis.resume();
                if (this.so_lan_thu_lai_trinh_duyet > 3) {
                    this.so_lan_thu_lai_trinh_duyet = 0;
                    if (la_cau_con && co_cau_tiep) {
                        this.phat_doan_web(chi_so_cau_con + 1);
                    } else {
                        this.chi_so_hien_tai++;
                        this.phat_doan_web();
                    }
                    return;
                }
                if (this.dong_ho_thu_lai_web) clearTimeout(this.dong_ho_thu_lai_web);
                this.dong_ho_thu_lai_web = setTimeout(() => {
                    this.dong_ho_thu_lai_web = null;
                    if (this.id_luot_phat === id_luot && this.dang_phat && !this.dang_tam_dung && this.lay_cong_cu_thuc_te() === 'web') {
                        this.phat_doan_web(chi_so_cau_con);
                    }
                }, 60);
            }
        }, 1200);

        if (this.dang_tam_dung) {
            window.speechSynthesis.pause();
        } else if (window.speechSynthesis.paused) {
            window.speechSynthesis.resume();
        }
        window.speechSynthesis.speak(u);
    },

    // --- Tải âm thanh nền và xử lý lỗi API ---

    hien_thi_nut_chuyen_web_tam_thoi(id_luot) {
        const doan = this.cac_doan[this.chi_so_hien_tai];
        if (!doan || !doan.phan_tu_dom) return;

        let nut_bam = document.getElementById('stv-nut-thu-lai-web');
        if (!nut_bam) {
            if (!document.getElementById('stv-thu-lai-web-phong-cach')) {
                const the_phong_cach = document.createElement('style');
                the_phong_cach.id = 'stv-thu-lai-web-phong-cach';
                the_phong_cach.textContent = `
                    #stv-nut-thu-lai-web {
                        position: relative;
                        display: inline-flex; align-items: center; margin-left: 12px;
                        background: linear-gradient(135deg, #ff4d4f, #ff7875); color: #fff;
                        border: none; padding: 4px 10px; border-radius: 6px; cursor: pointer;
                        font-size: 12px; font-weight: 600; vertical-align: middle;
                        box-shadow: 0 4px 10px rgba(255, 77, 79, 0.3);
                        transition: all 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.275);
                        letter-spacing: 0.2px; user-select: none;
                    }
                    #stv-nut-thu-lai-web:hover {
                        transform: scale(1.06) translateY(-1px);
                        box-shadow: 0 6px 14px rgba(255, 77, 79, 0.4);
                        filter: brightness(1.08);
                    }
                    #stv-nut-thu-lai-web:focus-visible {
                        outline: none !important;
                        box-shadow: 0 0 0 2px #ffffff, 0 0 0 4px #ff4d4f, 0 6px 14px rgba(255, 77, 79, 0.4);
                    }
                    #stv-nut-thu-lai-web:active {
                        transform: scale(0.96);
                        filter: brightness(0.96);
                    }
                    #stv-nut-thu-lai-web:hover::after {
                        content: ''; position: absolute; left: -2px; right: -2px; top: calc(100% - 2px); height: 6px;
                    }
                `;
                (document.head || document.documentElement).appendChild(the_phong_cach);
            }
            nut_bam = document.createElement('button');
            nut_bam.id = 'stv-nut-thu-lai-web';
            nut_bam.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 5px;"><polyline points="23 4 23 10 17 10"></polyline><polyline points="1 20 1 14 7 14"></polyline><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path></svg>Web tạm';
            nut_bam.title = 'Bấm để đọc đoạn này bằng Web Speech, sau đó sẽ tự động quay lại API cao cấp';

            nut_bam.onclick = (e) => {
                e.preventDefault();
                e.stopPropagation();
                nut_bam.remove();
                if (this.id_luot_phat !== id_luot || !this.dang_phat) return;

                const moc_cu = this.id_luot_phat;
                this.id_luot_phat++;
                const luot_moi = this.id_luot_phat;
                this.huy_dong_ho_bao_ve();

                if (this.doi_tuong_am_thanh) {
                    this.doi_tuong_am_thanh.onended = null;
                    this.doi_tuong_am_thanh.onerror = null;
                    this.doi_tuong_am_thanh.pause();
                }
                this.xoa_blob_cu();
                this.huy_tai_api(moc_cu);

                this.so_lan_thu_lai = 0;
                this.dang_tai = false;
                this.phat_tin_nhan_trang_thai();
                this.phat_mot_doan_web_roi_quay_lai_api(luot_moi);
            };
            doan.phan_tu_dom.appendChild(nut_bam);
        }
    },


    // === Hàng đợi tải và phát theo API ===

    huy_tai_api(moc_luot_toi_da = null) {
        try {
            if (doc_truyen_stv_tien_ich.la_ngu_canh_hop_le()) {
                const id_luot_toi_da = Number.isFinite(moc_luot_toi_da) ? moc_luot_toi_da : this.id_luot_phat;
                chrome.runtime.sendMessage({
                    hanh_dong: 'huy_tat_ca',
                    id_luot_toi_da,
                    ma_phien_trang: this.ma_phien_trang
                }, () => {
                    void chrome.runtime?.lastError;
                });
            }
        } catch (e) {
        }
    },

    // Yêu cầu Service Worker tạo hoặc lấy cache âm thanh
    async tai_am_thanh_truc_tiep(van_ban, khoa_cache, id_luot = null) {
        if (!doc_truyen_stv_tien_ich.la_ngu_canh_hop_le()) {
            throw new Error('Extension context invalidated');
        }

        const ma_yeu_cau = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
        const ma_luot = Number.isFinite(id_luot) ? id_luot : this.id_luot_phat;
        const phan_hoi = await chrome.runtime.sendMessage({
            hanh_dong: 'tai_am_thanh',
            van_ban,
            cong_cu: this.cong_cu,
            chi_so_giong: this.chi_so_giong,
            toc_do: this.toc_do,
            ma_yeu_cau,
            khoa_cache,
            thay_nhanh_web: this.thay_nhanh_web,
            id_luot: ma_luot,
            ma_phien_trang: this.ma_phien_trang
        });

        if (!phan_hoi) throw new Error('Không nhận được phản hồi từ background');
        if (phan_hoi.vuot_nguong_uoc_tinh) {
            return {
                vuot_nguong_uoc_tinh: true,
                nguong_giay: phan_hoi.nguong_giay,
                uoc_tinh_ms: phan_hoi.uoc_tinh_ms
            };
        }
        if (phan_hoi.bi_huy) throw new DOMException(phan_hoi.error || 'DaHuy', 'AbortError');
        if (phan_hoi.error) throw new Error(phan_hoi.error);

        const du_lieu_base64 = phan_hoi.am_thanh_base64;
        if (du_lieu_base64) {
            const loai_am_thanh = phan_hoi.am_thanh_loai || 'audio/mpeg';
            const kieu_chuan = String(loai_am_thanh).toLowerCase();
            if (kieu_chuan.startsWith('text/') || kieu_chuan.includes('json') || kieu_chuan.includes('html') || kieu_chuan.includes('xml')) {
                throw new Error(`Dữ liệu trả về không phải âm thanh (${loai_am_thanh})`);
            }
            const chuoi_nhi_phan = atob(du_lieu_base64);
            if (!chuoi_nhi_phan || chuoi_nhi_phan.length === 0) {
                throw new Error('Dữ liệu âm thanh API rỗng (0 byte)');
            }
            const mang_nhi_phan = new Uint8Array(chuoi_nhi_phan.length);
            for (let i = 0; i < chuoi_nhi_phan.length; i++) {
                mang_nhi_phan[i] = chuoi_nhi_phan.charCodeAt(i);
            }
            const blob = new Blob([mang_nhi_phan], { type: loai_am_thanh });
            return blob;
        }

        throw new Error('Background không trả về dữ liệu audio');
    },

    // --- Phân loại lỗi và chuyển dự phòng Web Speech ---

    phan_loai_loi_api(muc_loai) {
        const tin_nhan = String((muc_loai && muc_loai.message) || muc_loai || '').toLowerCase();
        return {
            la_huy: Boolean(muc_loai && muc_loai.name === 'AbortError') || tin_nhan.includes('dahuy') || tin_nhan.includes('aborted'),
            la_loi_ngu_canh: tin_nhan.includes('extension context') || !doc_truyen_stv_tien_ich.la_ngu_canh_hop_le(),
            la_loi_kenh: tin_nhan.includes('message channel')
                || tin_nhan.includes('receiving end does not exist')
                || tin_nhan.includes('could not establish connection'),
            la_loi_han_muc: tin_nhan.includes('quota') || tin_nhan.includes('429')
                || tin_nhan.includes('401') || tin_nhan.includes('402') || tin_nhan.includes('403')
                || tin_nhan.includes('rate limit')
                || tin_nhan.includes('unauthorized') || tin_nhan.includes('forbidden')
                || tin_nhan.includes('payment') || tin_nhan.includes('insufficient')
                || tin_nhan.includes('credit') || tin_nhan.includes('balance')
                || tin_nhan.includes('exceeded') || tin_nhan.includes('hạn mức') || tin_nhan.includes('hết lượt')
                || tin_nhan.includes('giới hạn') || tin_nhan.includes('lượt gọi'),
            la_loi_cau_hinh: tin_nhan.includes('thiếu api') || tin_nhan.includes('thiếu token')
                || tin_nhan.includes('thiếu key') || tin_nhan.includes('thiếu url')
                || tin_nhan.includes('chưa cấu hình') || tin_nhan.includes('không tìm thấy động cơ')
                || tin_nhan.includes('invalid api') || tin_nhan.includes('invalid key')
                || tin_nhan.includes('key không hợp lệ') || tin_nhan.includes('không hỗ trợ')
                || tin_nhan.includes('http 400') || tin_nhan.includes('http 404') || tin_nhan.includes('http 422')
                || tin_nhan.includes('400 bad') || tin_nhan.includes('404 not') || tin_nhan.includes('422'),
            la_loi_het_gio: tin_nhan.includes('hết thời gian') || tin_nhan.includes('timeout')
                || tin_nhan.includes('render') || tin_nhan.includes('network') || tin_nhan.includes('failed to fetch')
        };
    },

    // Dừng phát và báo lỗi khi tắt chế độ thay nhanh
    dung_phat_do_loi_api(thong_bao, danh_dau_han_muc = false) {
        if (danh_dau_han_muc && this.cong_cu && this.cong_cu !== 'web' && doc_truyen_stv_tien_ich.la_ngu_canh_hop_le()) {
            try {
                chrome.runtime.sendMessage({
                    hanh_dong: 'danh_dau_han_muc_dong_co',
                    id_dong_co: this.cong_cu,
                    trang_thai_han_muc: true
                }, () => {
                    void (chrome.runtime && chrome.runtime.lastError);
                });
            } catch (bo_qua) {}
        }
        this.dung_phat();
        doc_truyen_stv_tien_ich.giao_dien_stv.hien_thong_bao_toast(
            thong_bao || 'Nguồn API gặp lỗi hoặc hết hạn mức - đã dừng đọc',
            4500
        );
    },

    // Chuyển sang giọng Web Speech khi nguồn API lỗi
    chuyen_sang_web_du_phong(thong_bao, danh_dau_han_muc = false) {
        this.huy_tat_ca_hen_gio_phat();
        this.so_lan_thu_lai = 0;
        this.so_loi_lien_tiep = 0;
        this.so_loi_kenh = 0;
        this.hang_doi_tai_truoc = [];
        this.dang_tai = false;
        this.dang_phat_tam_web = false;
        const moc_cu = this.id_luot_phat;
        this.id_luot_phat++;
        this.huy_dong_ho_bao_ve();
        this.huy_tai_api(moc_cu);
        this.huy_phan_tu_am_thanh();
        this.xoa_blob_cu();

        const nut_bam = document.getElementById('stv-nut-thu-lai-web');
        if (nut_bam) nut_bam.remove();

        if (danh_dau_han_muc && this.cong_cu && this.cong_cu !== 'web' && doc_truyen_stv_tien_ich.la_ngu_canh_hop_le()) {
            try {
                chrome.runtime.sendMessage({
                    hanh_dong: 'danh_dau_han_muc_dong_co',
                    id_dong_co: this.cong_cu,
                    trang_thai_han_muc: true
                }, () => {
                    void (chrome.runtime && chrome.runtime.lastError);
                });
            } catch (bo_qua) {}
        }

        if (!this.tam_du_phong_web && this.cong_cu && this.cong_cu !== 'web' && this.cong_cu !== 'auto') {
            this.cong_cu_goc = this.cong_cu;
        }
        this.tam_du_phong_web = true;
        this.cong_cu = 'web';
        this.phat_tin_nhan_trang_thai();
        doc_truyen_stv_tien_ich.giao_dien_stv.hien_thong_bao_toast(
            thong_bao || 'Lỗi API - ưu tiên chuyển sang Web Speech',
            3500
        );
        this.phat_doan_web();
    },

    // Phân loại lỗi API để thử lại hoặc thay nhanh web
    xu_ly_loi_api(muc_loai, id_luot) {
        this.dang_tai = false;
        this.phat_tin_nhan_trang_thai();

        if (this.id_luot_phat !== id_luot || !this.dang_phat) return true;
        const phan_loai = this.phan_loai_loi_api(muc_loai);

        console.warn('[DocTruyenSTV] Lỗi API:', muc_loai);

        if (phan_loai.la_loi_ngu_canh) {
            console.warn('[DocTruyenSTV] Extension đã được cập nhật hoặc tải lại. Vui lòng F5 trang.');
            this.dang_phat = false;
            this.dang_tam_dung = false;
            this.dang_tai = false;
            this.huy_am_thanh_web();
            this.huy_phan_tu_am_thanh();
            doc_truyen_stv_tien_ich.giao_dien_stv.xoa_boi_den();
            doc_truyen_stv_tien_ich.giao_dien_stv.cap_nhat_bang_dieu_khien(this.chi_so_hien_tai, this.cac_doan.length, false, false);
            doc_truyen_stv_tien_ich.giao_dien_stv.hien_thong_bao_toast('Extension đã cập nhật, vui lòng F5 tải lại trang', 3500);
            return true;
        }

        if (phan_loai.la_loi_kenh) {
            this.so_loi_kenh = (this.so_loi_kenh || 0) + 1;
            if (this.so_loi_kenh <= 2) {
                console.warn('[DocTruyenSTV] Lỗi kênh, thử kết nối lại lần', this.so_loi_kenh);
                if (this.dong_ho_thu_lai) clearTimeout(this.dong_ho_thu_lai);
                this.dong_ho_thu_lai = setTimeout(() => {
                    this.dong_ho_thu_lai = null;
                    if (this.id_luot_phat === id_luot && this.dang_phat) this.phat_doan_api();
                }, 600);
                return true;
            }
            if (this.thay_nhanh_web === 'off') {
                this.dung_phat_do_loi_api('Mất kết nối background - đã dừng đọc', false);
                return true;
            }
            this.chuyen_sang_web_du_phong('Mất kết nối background - ưu tiên chuyển sang Web Speech', false);
            return true;
        }

        if (phan_loai.la_loi_han_muc) {
            if (this.thay_nhanh_web === 'off') {
                this.dung_phat_do_loi_api('API hết hạn mức ký tự hoặc lỗi xác thực - đã dừng đọc', true);
                return true;
            }
            this.chuyen_sang_web_du_phong('API chạm giới hạn hoặc lỗi xác thực - chuyển sang Web Speech', true);
            return true;
        }

        if (phan_loai.la_loi_cau_hinh) {
            if (this.thay_nhanh_web === 'off') {
                this.dung_phat_do_loi_api('Cấu hình API chưa hợp lệ - đã dừng đọc', false);
                return true;
            }
            this.chuyen_sang_web_du_phong('Cấu hình API chưa hợp lệ - ưu tiên chuyển sang Web Speech', false);
            return true;
        }

        if (this.thay_nhanh_web === 'off') {
            const chi_tiet = String((muc_loai && muc_loai.message) || muc_loai || '').trim();
            const thong_diep = chi_tiet
                ? `Lỗi nguồn API (${chi_tiet.slice(0, 80)}) - đã dừng đọc`
                : 'Lỗi tải nguồn API - đã dừng đọc';
            this.dung_phat_do_loi_api(thong_diep, false);
            return true;
        }

        this.so_loi_lien_tiep = (this.so_loi_lien_tiep || 0) + 1;
        if (this.so_loi_lien_tiep < 2) {
            const muc_giay = this.thay_nhanh_web === 'extreme' ? 1 : 8;
            doc_truyen_stv_tien_ich.giao_dien_stv.hien_thong_bao_toast(
                `Tải API quá ${muc_giay}s hoặc lỗi, tạm đổi sang Web Speech`,
                2600
            );
            const nut_bam = document.getElementById('stv-nut-thu-lai-web');
            if (nut_bam) nut_bam.remove();

            this.huy_phan_tu_am_thanh();
            this.xoa_blob_cu();
            this.phat_mot_doan_web_roi_quay_lai_api(id_luot);
            return true;
        }

        this.chuyen_sang_web_du_phong('Lỗi tải API - ưu tiên chuyển sang Web Speech', false);
        return true;
    },

    // Đọc hết đoạn bằng Web Speech rồi quay lại API
    phat_mot_doan_web_roi_quay_lai_api(id_luot, chi_so_cau_con = 0) {
        if (this.id_luot_phat !== id_luot || !this.dang_phat) return;
        const doan = this.cac_doan[this.chi_so_hien_tai];
        if (!doan) return;

        this.huy_am_thanh_web();
        this.dang_tai = false;
        this.dang_phat_tam_web = true;
        this.phat_tin_nhan_trang_thai();

        const cac_cau_web = this.tach_cau_web(doan.text);
        if (cac_cau_web.length === 0) {
            this.dang_phat_tam_web = false;
            this.phat_tin_nhan_trang_thai();
            this.chi_so_hien_tai++;
            this.phat_doan_api();
            return;
        }
        const chi_so_an_toan = Math.min(Math.max(0, chi_so_cau_con), cac_cau_web.length - 1);
        const van_ban_tam = cac_cau_web[chi_so_an_toan];
        const co_cau_tiep = chi_so_an_toan + 1 < cac_cau_web.length;

        const u = this.tao_phat_ngon_web(van_ban_tam, true);
        this.phat_ngon_hien_tai = u;

        let da_ket_thuc = false;
        const ket_thuc_tam_web = () => {
            if (da_ket_thuc) return;
            da_ket_thuc = true;
            this.huy_am_thanh_web();
            if (this.id_luot_phat !== id_luot || !this.dang_phat) {
                this.dang_phat_tam_web = false;
                this.phat_tin_nhan_trang_thai();
                return;
            }
            if (this.dong_ho_chuyen_doan) clearTimeout(this.dong_ho_chuyen_doan);

            // Đọc hết các câu con trong đoạn trước khi qua đoạn
            if (co_cau_tiep) {
                this.dong_ho_chuyen_doan = setTimeout(() => {
                    this.dong_ho_chuyen_doan = null;
                    if (this.id_luot_phat === id_luot && this.dang_phat) {
                        this.phat_mot_doan_web_roi_quay_lai_api(id_luot, chi_so_an_toan + 1);
                    }
                }, 120);
                return;
            }

            this.dang_phat_tam_web = false;
            this.phat_tin_nhan_trang_thai();
            this.chi_so_hien_tai++;
            const nghi_xuong_dong = this.lay_thoi_gian_nghi_xuong_dong();
            this.dong_ho_chuyen_doan = setTimeout(() => {
                this.dong_ho_chuyen_doan = null;
                if (this.id_luot_phat === id_luot && this.dang_phat && this.lay_cong_cu_thuc_te() !== 'web') {
                    this.phat_doan_api();
                }
            }, nghi_xuong_dong);
        };

        u.onstart = () => {
            if (this.id_luot_phat === id_luot) this.bat_giu_nhip_cuc_bo(u);
        };
        u.onend = ket_thuc_tam_web;
        u.onerror = (e) => {
            if (e && (e.error === 'canceled' || e.error === 'interrupted')) return;
            ket_thuc_tam_web();
        };

        const thoi_gian_cho = Math.max(15000, Math.ceil((van_ban_tam.length / Math.max(this.toc_do, 0.25)) * 200));
        this.dong_ho_giam_sat = setTimeout(() => {
            if (this.id_luot_phat === id_luot && this.dang_phat && !this.dang_tam_dung) ket_thuc_tam_web();
        }, thoi_gian_cho);

        if (this.dang_tam_dung) {
            window.speechSynthesis.pause();
        } else if (window.speechSynthesis.paused) {
            window.speechSynthesis.resume();
        }
        window.speechSynthesis.speak(u);
    },

    // Đọc tiếp các câu con bằng Web Speech khi lỗi API
    async phat_chuoi_tam_web(chuoi, id_luot) {
        const cac_cau_tam = this.tach_cau_web(chuoi);
        for (let chi_so_phu = 0; chi_so_phu < cac_cau_tam.length; chi_so_phu++) {
            if (this.id_luot_phat !== id_luot || !this.dang_phat) return;
            const cau_tam = cac_cau_tam[chi_so_phu];
            await new Promise((dong_y) => {
                const u = this.tao_phat_ngon_web(cau_tam, false);
                this.phat_ngon_hien_tai = u;

                let da_giai_quyet = false;
                let gioi_han_cho = null;
                let kiem_tra_huy = null;
                const ket_thuc_cau = () => {
                    if (da_giai_quyet) return;
                    da_giai_quyet = true;
                    if (kiem_tra_huy) clearInterval(kiem_tra_huy);
                    if (gioi_han_cho) clearTimeout(gioi_han_cho);
                    if (this.dong_ho_duy_tri) { clearInterval(this.dong_ho_duy_tri); this.dong_ho_duy_tri = null; }
                    dong_y();
                };

                kiem_tra_huy = setInterval(() => {
                    if (this.id_luot_phat !== id_luot || !this.dang_phat) {
                        if (!this.thong_tin_tab_khac_dang_phat && typeof window !== 'undefined' && window.speechSynthesis) {
                            window.speechSynthesis.cancel();
                        }
                        ket_thuc_cau();
                    }
                }, 150);

                const thoi_gian_cho = Math.max(15000, Math.ceil((cau_tam.length / Math.max(this.toc_do, 0.25)) * 200));
                gioi_han_cho = setTimeout(() => {
                    if (!this.dang_tam_dung) ket_thuc_cau();
                }, thoi_gian_cho);

                u.onstart = () => {
                    if (this.id_luot_phat === id_luot) this.bat_giu_nhip_cuc_bo(u);
                };
                u.onend = ket_thuc_cau;
                u.onerror = (e) => {
                    if (e && (e.error === 'canceled' || e.error === 'interrupted') && this.id_luot_phat === id_luot && this.dang_phat) return;
                    ket_thuc_cau();
                };

                if (this.dang_tam_dung) {
                    window.speechSynthesis.pause();
                } else if (window.speechSynthesis.paused) {
                    window.speechSynthesis.resume();
                }
                window.speechSynthesis.speak(u);
            });

            if (chi_so_phu < cac_cau_tam.length - 1 && this.id_luot_phat === id_luot && this.dang_phat) {
                await new Promise(r => setTimeout(r, 120));
            }
        }
    },

    // Giải phóng URL blob âm thanh cũ khỏi bộ nhớ
    xoa_blob_cu() {
        if (this.duong_dan_bo_nho_dem) {
            URL.revokeObjectURL(this.duong_dan_bo_nho_dem);
            this.duong_dan_bo_nho_dem = null;
        }
    },

    // Ngắt và giải phóng phần tử audio cùng nguồn
    huy_phan_tu_am_thanh() {
        this.huy_dong_ho_bao_ve();
        if (this.doi_tuong_am_thanh) {
            this.doi_tuong_am_thanh.onended = null;
            this.doi_tuong_am_thanh.onerror = null;
            this.doi_tuong_am_thanh.pause();
            this.doi_tuong_am_thanh.removeAttribute('src');
            this.doi_tuong_am_thanh = null;
        }
        if (this.nguon_phat_da_phuong_tien) {
            try { this.nguon_phat_da_phuong_tien.disconnect(); } catch {}
            this.nguon_phat_da_phuong_tien = null;
        }
    },

    // Lấy chuỗi phụ phân biệt giọng, model và URL
    lay_dinh_danh_bo_dem_dong_co() {
        const danh_sach_cache = doc_truyen_stv_tien_ich.giao_dien_stv?.danh_sach_dong_co_cache;
        const dong_co = Array.isArray(danh_sach_cache)
            ? danh_sach_cache.find(muc => muc && String(muc.id) === String(this.cong_cu))
            : null;
        return [
            this.ten_giong_doc || '',
            dong_co?.['ma_mo_hinh'] || '',
            dong_co?.['ma_giong'] || '',
            dong_co?.url || ''
        ].join('|');
    },

    // Tạo phần tử Audio và nối qua GainNode chung
    dam_bao_am_thanh_phan_tu() {
        if (!this.doi_tuong_am_thanh) {
            const { bo_nguon, bo_chinh_am } = doc_truyen_stv_tien_ich.quan_ly_dong_co_am_thanh.lay_nguon();
            this.doi_tuong_am_thanh = new Audio();
            this.nguon_phat_da_phuong_tien = bo_nguon.createMediaElementSource(this.doi_tuong_am_thanh);
            this.nguon_phat_da_phuong_tien.connect(bo_chinh_am);
        }
        return this.doi_tuong_am_thanh;
    },

    // Kiểm tra nguồn giới hạn RPM không hỗ trợ nạp trước
    la_nguon_han_che_nap_truoc() {
        const ma = String(this.cong_cu || '').trim().toLowerCase();
        if (!ma || ma === 'web' || ma === 'auto') return true;
        if (ma === 'gemini' || ma.startsWith('gemini_') || ma === 'vnpt' || ma.startsWith('vnpt_')) {
            return true;
        }
        const danh_sach = doc_truyen_stv_tien_ich.giao_dien_stv?.danh_sach_dong_co_cache;
        if (Array.isArray(danh_sach)) {
            const muc = danh_sach.find(e => e && String(e.id || '').toLowerCase() === ma);
            const loai = muc ? String(muc.type || '').trim().toLowerCase() : '';
            if (loai === 'gemini' || loai === 'vnpt') return true;
        }
        return false;
    },

    // === Tải trước hàng đợi và phát API ===

    dam_bao_tai_truoc(id_luot, hien_tai_doan, hien_tai_cau, so_luong) {
        if (this.id_luot_phat !== id_luot || !this.dang_phat) return;
        if (so_luong <= 0 || !this.cac_doan || this.cac_doan.length === 0) {
            this.hang_doi_tai_truoc = [];
            return;
        }
        if (!this.hang_doi_tai_truoc) this.hang_doi_tai_truoc = [];

        this.hang_doi_tai_truoc = this.hang_doi_tai_truoc.filter(p => p.id_luot === id_luot);

        const tach_cau = (van_ban) => {
            if (typeof doc_truyen_stv_tien_ich.phan_tich_stv.tach_doan_theo_cau === 'function') {
                return doc_truyen_stv_tien_ich.phan_tich_stv.tach_doan_theo_cau(van_ban, this.chia_doan_lon !== false, 500);
            }
            return doc_truyen_stv_tien_ich.phan_tich_stv.chia_cau_nho(van_ban, 500);
        };

        const gioi_han_doan = Math.min(this.cac_doan.length - 1, hien_tai_doan + so_luong);
        let duyet_doan = hien_tai_doan;
        let duyet_cau = hien_tai_cau;
        let cac_cau_hien_tai = tach_cau(this.cac_doan[duyet_doan].text);

        while (this.hang_doi_tai_truoc.length < so_luong) {
            duyet_cau++;
            if (duyet_cau >= cac_cau_hien_tai.length) {
                duyet_doan++;
                while (duyet_doan <= gioi_han_doan && duyet_doan < this.cac_doan.length && !this.cac_doan[duyet_doan].text) {
                    duyet_doan++;
                }
                if (duyet_doan > gioi_han_doan || duyet_doan >= this.cac_doan.length) break;
                cac_cau_hien_tai = tach_cau(this.cac_doan[duyet_doan].text);
                duyet_cau = 0;
            }
            if (duyet_cau >= cac_cau_hien_tai.length) continue;

            const chuoi = cac_cau_hien_tai[duyet_cau];
            if (!doc_truyen_stv_tien_ich.phan_tich_stv.co_noi_dung_doc_duoc(chuoi)) continue;
            const da_co = this.hang_doi_tai_truoc.find(p =>
                (p.chi_so_doan === duyet_doan || p.doan_chi_so === duyet_doan)
                && (p.chi_so_cau === duyet_cau || p.cau_chi_so === duyet_cau)
                && p.id_luot === id_luot
                && (p.van_ban === chuoi || p.text === chuoi)
            );
            if (!da_co) {
                const khoa = doc_truyen_stv_tien_ich.phan_tich_stv.tao_khoa_luu_tru(
                    chuoi, this.cong_cu, this.chi_so_giong, this.lay_dinh_danh_bo_dem_dong_co()
                );
                const tien_trinh = this.tai_am_thanh_truc_tiep(chuoi, khoa, id_luot).catch(e => ({ error: e }));
                this.hang_doi_tai_truoc.push({
                    doan_chi_so: duyet_doan,
                    chi_so_doan: duyet_doan,
                    cau_chi_so: duyet_cau,
                    chi_so_cau: duyet_cau,
                    id_luot: id_luot,
                    text: chuoi,
                    van_ban: chuoi,
                    loi_hua_cho: tien_trinh,
                    tien_trinh_tai: tien_trinh
                });
            }
        }
    },

    // --- Phát đoạn bằng API và hồi phục lỗi ---

    async phat_doan_api() {
        while (this.chi_so_hien_tai < this.cac_doan.length && !this.cac_doan[this.chi_so_hien_tai].text) {
            this.chi_so_hien_tai++;
        }

        if (!this.dang_phat || this.chi_so_hien_tai >= this.cac_doan.length) {
            if (this.chi_so_hien_tai >= this.cac_doan.length && this.tu_dong_chuyen_chuong && this.dang_phat)
                this.phat_chuong_tiep_theo(true);
            else
                this.dung_phat();
            return;
        }

        const doan = this.cac_doan[this.chi_so_hien_tai];
        doc_truyen_stv_tien_ich.giao_dien_stv.boi_den_doan(this.chi_so_hien_tai, this.cac_doan, this.dang_phat, this.dang_tam_dung);
        const id_luot = this.id_luot_phat;

        const nut_cu = document.getElementById('stv-nut-thu-lai-web');
        if (nut_cu) nut_cu.remove();
        this.hien_thi_nut_chuyen_web_tam_thoi(id_luot);

        const cac_cau = (typeof doc_truyen_stv_tien_ich.phan_tich_stv.tach_doan_theo_cau === 'function')
            ? doc_truyen_stv_tien_ich.phan_tich_stv.tach_doan_theo_cau(doan.text, this.chia_doan_lon !== false, 500)
            : doc_truyen_stv_tien_ich.phan_tich_stv.chia_cau_nho(doan.text, 500);

        let so_lan_huy_nham = 0;
        let cau_dang_thu = -1;
        for (let i = 0; i < cac_cau.length; i++) {
            if (this.id_luot_phat !== id_luot || !this.dang_phat) return;
            if (cau_dang_thu !== i) {
                cau_dang_thu = i;
                so_lan_huy_nham = 0;
            }

            const chuoi = cac_cau[i];
            if (!doc_truyen_stv_tien_ich.phan_tich_stv.co_noi_dung_doc_duoc(chuoi)) continue;
            const khoa = doc_truyen_stv_tien_ich.phan_tich_stv.tao_khoa_luu_tru(
                chuoi, this.cong_cu, this.chi_so_giong, this.lay_dinh_danh_bo_dem_dong_co()
            );

            // Giới hạn nạp trước trong chương và bỏ qua nguồn RPM
            const so_cai_dat = Math.max(1, Math.min(12, parseInt(this.so_doan_nap_truoc, 10) || 3));
            const bi_han_che = this.la_nguon_han_che_nap_truoc();
            const so_tai_truoc = (!this.bat_nap_truoc || bi_han_che) ? 0 : so_cai_dat;

            let blob;
            let dong_ho_tai = null;
            try {
                let tien_trinh_tai;
                if (!this.hang_doi_tai_truoc) this.hang_doi_tai_truoc = [];
                const chi_so_hang_doi = this.hang_doi_tai_truoc.findIndex(p =>
                    (p.chi_so_doan === this.chi_so_hien_tai || p.doan_chi_so === this.chi_so_hien_tai)
                    && (p.chi_so_cau === i || p.cau_chi_so === i)
                    && p.id_luot === id_luot
                    && (p.van_ban === chuoi || p.text === chuoi)
                );
                if (chi_so_hang_doi !== -1) {
                    tien_trinh_tai = this.hang_doi_tai_truoc[chi_so_hang_doi].tien_trinh_tai || this.hang_doi_tai_truoc[chi_so_hang_doi].loi_hua_cho;
                    this.hang_doi_tai_truoc.splice(chi_so_hang_doi, 1);
                } else {
                    if (!this.dang_tai) {
                        this.dang_tai = true;
                        this.phat_tin_nhan_trang_thai(true);
                    }
                    tien_trinh_tai = this.tai_am_thanh_truc_tiep(chuoi, khoa, id_luot);
                }

                dong_ho_tai = setTimeout(() => {
                    if (this.id_luot_phat === id_luot && this.dang_phat && !this.dang_tai) {
                        this.dang_tai = true;
                        this.phat_tin_nhan_trang_thai(true);
                    }
                }, 100);

                try {
                    blob = await tien_trinh_tai;
                } finally {
                    if (dong_ho_tai) {
                        clearTimeout(dong_ho_tai);
                        dong_ho_tai = null;
                    }
                }

                if (blob && blob.vuot_nguong_uoc_tinh && this.thay_nhanh_web !== 'off') {
                    this.dang_tai = false;
                    this.dang_phat_tam_web = true;
                    this.phat_tin_nhan_trang_thai();
                    doc_truyen_stv_tien_ich.giao_dien_stv.hien_thong_bao_toast(
                        `Ước tính tải quá ${blob.nguong_giay}s, tạm đổi sang Web Speech`,
                        2800
                    );
                    await this.phat_chuoi_tam_web(chuoi, id_luot);
                    if (this.id_luot_phat !== id_luot) return;
                    this.dang_phat_tam_web = false;
                    this.phat_tin_nhan_trang_thai();
                    if (!this.dang_phat) return;
                    if (i < cac_cau.length - 1) {
                        const nghi = chuoi.trim().endsWith(',')
                            ? (this.thoi_gian_nghi_phay !== undefined ? this.thoi_gian_nghi_phay : 300)
                            : (this.thoi_gian_nghi_cham !== undefined ? this.thoi_gian_nghi_cham : (this.thoi_gian_nghi || 800));
                        if (nghi > 0) {
                            await new Promise(r => setTimeout(r, nghi));
                            if (this.id_luot_phat !== id_luot || !this.dang_phat) return;
                        }
                    }
                    continue;
                }
                if (blob && blob.vuot_nguong_uoc_tinh && this.thay_nhanh_web === 'off') {
                    if (!this.dang_tai) {
                        this.dang_tai = true;
                        this.phat_tin_nhan_trang_thai(true);
                    }
                    // Tải lại trực tiếp nếu đã tắt thay nhanh
                    blob = await this.tai_am_thanh_truc_tiep(chuoi, khoa, id_luot);
                }

                if (blob && blob.error) throw blob.error;
                if (!(blob instanceof Blob)) {
                    throw new Error('Dữ liệu âm thanh API không hợp lệ');
                }
            } catch (muc_loai) {
                // Xử lý lỗi API và ưu tiên chuyển Web Speech khi cần
                if (this.id_luot_phat !== id_luot || !this.dang_phat) return;
                const phan_loai = this.phan_loai_loi_api(muc_loai);
                let loi_hien_tai = muc_loai;
                if (phan_loai.la_huy) {
                    if (so_lan_huy_nham < 1) {
                        so_lan_huy_nham++;
                        this.hang_doi_tai_truoc = [];
                        await new Promise(r => setTimeout(r, 120));
                        if (this.id_luot_phat !== id_luot || !this.dang_phat) return;
                        i--;
                        continue;
                    }
                    loi_hien_tai = new Error('Yêu cầu âm thanh API bị gián đoạn');
                }

                const phan_loai_moi = this.phan_loai_loi_api(loi_hien_tai);
                if (phan_loai_moi.la_loi_ngu_canh || phan_loai_moi.la_loi_kenh || phan_loai_moi.la_loi_han_muc || phan_loai_moi.la_loi_cau_hinh || this.thay_nhanh_web === 'off') {
                    this.xu_ly_loi_api(loi_hien_tai, id_luot);
                    return;
                }

                this.so_loi_lien_tiep = (this.so_loi_lien_tiep || 0) + 1;
                if (this.so_loi_lien_tiep >= 2) {
                    this.chuyen_sang_web_du_phong('API liên tục gặp lỗi - ưu tiên chuyển sang Web Speech', false);
                    return;
                }

                const muc_giay = this.thay_nhanh_web === 'extreme' ? 1 : 8;
                doc_truyen_stv_tien_ich.giao_dien_stv.hien_thong_bao_toast(
                    phan_loai_moi.la_loi_het_gio
                        ? `Tải API quá ${muc_giay}s, tạm đổi sang Web Speech`
                        : 'Lỗi tạm API, tạm đổi sang Web Speech',
                    2600
                );
                this.dang_tai = false;
                this.dang_phat_tam_web = true;
                this.phat_tin_nhan_trang_thai();

                await this.phat_chuoi_tam_web(chuoi, id_luot);

                if (this.id_luot_phat !== id_luot) return;
                this.dang_phat_tam_web = false;
                this.phat_tin_nhan_trang_thai();

                if (!this.dang_phat) return;
                if (i < cac_cau.length - 1) {
                    const nghi = chuoi.trim().endsWith(',')
                        ? (this.thoi_gian_nghi_phay !== undefined ? this.thoi_gian_nghi_phay : 300)
                        : (this.thoi_gian_nghi_cham !== undefined ? this.thoi_gian_nghi_cham : (this.thoi_gian_nghi || 800));
                    if (nghi > 0) {
                        await new Promise(r => setTimeout(r, nghi));
                        if (this.id_luot_phat !== id_luot || !this.dang_phat) return;
                    }
                }
                continue;
            }

            if (this.id_luot_phat !== id_luot || !this.dang_phat) return;

            // Tải trước nối tiếp sau câu hiện tại tránh nghẽn API
            this.dam_bao_tai_truoc(id_luot, this.chi_so_hien_tai, i, so_tai_truoc);

            this.dang_tai = false;
            this.phat_tin_nhan_trang_thai();

            this.xoa_blob_cu();
            this.duong_dan_bo_nho_dem = URL.createObjectURL(blob);

            await doc_truyen_stv_tien_ich.quan_ly_dong_co_am_thanh.khoi_phuc_nguon();
            if (this.id_luot_phat !== id_luot || !this.dang_phat) return;
            const am_thanh = this.dam_bao_am_thanh_phan_tu();
            this.huy_dong_ho_bao_ve();
            am_thanh.onended = null;
            am_thanh.onerror = null;
            am_thanh.pause();
            am_thanh.src = this.duong_dan_bo_nho_dem;
            this.ap_dung_am_luong_hien_tai();
            am_thanh.playbackRate = this.toc_do;

            const ket_qua_phat = await new Promise((dong_y) => {
                const bao_ve = id_luot;
                let da_hoan_tat = false;
                let kiem_tra = null;
                const hoan_tat = (ket_qua) => {
                    if (da_hoan_tat) return;
                    da_hoan_tat = true;
                    if (kiem_tra) {
                        clearInterval(kiem_tra);
                        if (am_thanh.dong_ho_bao_ve === kiem_tra) {
                            am_thanh.dong_ho_bao_ve = null;
                        }
                        kiem_tra = null;
                    }
                    am_thanh._huy_bao_ve = null;
                    if (this.id_luot_phat === bao_ve) {
                        am_thanh.onended = null;
                        am_thanh.onerror = null;
                    }
                    dong_y(ket_qua);
                };
                am_thanh._huy_bao_ve = () => hoan_tat({ bi_huy: true });
                am_thanh.onended = () => hoan_tat({ thanh_cong: true });
                am_thanh.onerror = () => hoan_tat({
                    bi_loi: this.id_luot_phat === bao_ve && this.dang_phat,
                    thong_diep: 'Lỗi phát tệp âm thanh từ API'
                });
                am_thanh.play().then(() => {
                    if (this.dang_tam_dung) am_thanh.pause();
                }).catch((loi_phat) => hoan_tat({
                    bi_loi: this.id_luot_phat === bao_ve && this.dang_phat,
                    thong_diep: (loi_phat && loi_phat.message) || 'Không thể phát âm thanh API'
                }));

                kiem_tra = setInterval(() => {
                    if (this.id_luot_phat !== bao_ve || !this.dang_phat) {
                        hoan_tat({ bi_huy: true });
                    }
                }, 100);
                am_thanh.dong_ho_bao_ve = kiem_tra;
            });

            if (am_thanh.dong_ho_bao_ve) { clearInterval(am_thanh.dong_ho_bao_ve); am_thanh.dong_ho_bao_ve = null; }
            if (this.id_luot_phat !== id_luot || !this.dang_phat) return;

            if (ket_qua_phat && ket_qua_phat.bi_loi) {
                this.xu_ly_loi_api(new Error(ket_qua_phat.thong_diep || 'Lỗi phát tệp âm thanh API'), id_luot);
                return;
            }

            this.so_loi_lien_tiep = 0;
            this.so_loi_kenh = 0;
            this.so_lan_thu_lai = 0;

            if (i < cac_cau.length - 1) {
                const nghi = chuoi.trim().endsWith(',')
                    ? (this.thoi_gian_nghi_phay !== undefined ? this.thoi_gian_nghi_phay : 300)
                    : (this.thoi_gian_nghi_cham !== undefined ? this.thoi_gian_nghi_cham : (this.thoi_gian_nghi || 800));
                if (nghi > 0) {
                    await new Promise(r => setTimeout(r, nghi));
                    if (this.id_luot_phat !== id_luot || !this.dang_phat) return;
                }
            }
        }

        this.chi_so_hien_tai++;
        const nghi_xuong_dong = this.lay_thoi_gian_nghi_xuong_dong();
        if (this.dong_ho_chuyen_doan) clearTimeout(this.dong_ho_chuyen_doan);
        this.dong_ho_chuyen_doan = setTimeout(() => {
            this.dong_ho_chuyen_doan = null;
            if (this.id_luot_phat === id_luot && this.dang_phat && this.lay_cong_cu_thuc_te() !== 'web') {
                this.phat_doan_api();
            }
        }, nghi_xuong_dong);
    },

    // === Lưu trạng thái và lịch sử đọc ===

    luu_trang_thai_chong_doi() {
        if (this.dong_ho_luu_trang_thai) clearTimeout(this.dong_ho_luu_trang_thai);
        this.dong_ho_luu_trang_thai = setTimeout(async () => {
            let the_ten_truyen = null;
            document.querySelectorAll('#booknameholder, #book_name2').forEach(phan_tu_dom => {
                if ((phan_tu_dom.innerText || phan_tu_dom.textContent).trim().length > 0) the_ten_truyen = phan_tu_dom;
            });
            const ten = the_ten_truyen ? (the_ten_truyen.innerText || the_ten_truyen.textContent).trim() : '';

            let the_ten_chuong = null;
            document.querySelectorAll('#bookchapnameholder').forEach(phan_tu_dom => {
                if ((phan_tu_dom.innerText || phan_tu_dom.textContent).trim().length > 0) the_ten_chuong = phan_tu_dom;
            });
            const chuong = the_ten_chuong ? (the_ten_chuong.innerText || the_ten_chuong.textContent).trim() : '';
            if (!ten) return;

            const trang_thai = {
                dang_phat: this.dang_phat,
                dang_tam_dung: this.dang_tam_dung,
                cong_cu: this.cong_cu,
                tien_do_hien_tai: this.chi_so_hien_tai + 1,
                tong_so_doan: this.cac_doan.length,
                chi_so_tuyet_doi: this.lay_chi_so_toan_cuc() + 1,
                ten_truyen: ten,
                ten_chuong: chuong,
                duong_dan_trang: window.location.href
            };

            doc_truyen_stv_tien_ich.luu_tru_stv.luu_tien_trinh_doc(trang_thai).catch(e => console.log('Không thể lưu tiến trình:', e.message));
        }, 5000);
    }
};

// === Phân tích DOM và trích văn bản STV ===

doc_truyen_stv_tien_ich.phan_tich_stv = {
    // Kiểm tra chuỗi có chữ cái hoặc chữ số đọc được
    co_noi_dung_doc_duoc(van_ban) {
        return /[\p{L}\p{N}]/u.test(String(van_ban || ''));
    },

    // Loại bỏ chuỗi rác, ký tự ẩn trong văn bản
    lam_sach_van_ban(van_ban) {
        if (!van_ban) return '';
        try {
            let chuoi_van_ban = van_ban
                .replace(/Đang tải nội dung chương\.\.\./gi, '')
                .replace(/@Bạn đang đọc bản lưu\s+trong\s+hệ\s+thống/gi, '')
                .replace(/@Bạn đang đọc bản lưu[^\r\n]*/gi, '')
                .replace(/@Thực hiện bởi Sáng Tác Việt[^\r\n]*/gi, '')
                .replace(/Đọc trên (web|sangtacviet\.com) để có chất lượng dịch cao và ủng hộ website\./gi,
                    'Đọc trên Sáng Tác Việt Chấm Cơm để có chất lượng dịch cao và ủng hộ website.')
                .replace(/[\u200B-\u200F\u202A-\u202E\u2060\uFEFF\uFFFD]/g, '')
                .replace(/[\x00-\x09\x0B-\x1F\x7F-\x9F]/g, '')
                .replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]|[\uD800-\uDFFF]/g, m => (m.length === 2 ? m : ''))
                .replace(/\s+/g, ' ')
                .trim();

            const tu_dien = doc_truyen_stv_tien_ich.luu_tru_stv?.tu_dien_da_bien_dich || [];
            for (const quy_tac of tu_dien) {
                try {
                    const thay = quy_tac ? quy_tac.thay_the : undefined;
                    if (quy_tac && quy_tac.regex && thay !== undefined) {
                        chuoi_van_ban = chuoi_van_ban.replace(quy_tac.regex, thay);
                    }
                } catch (e) {}
            }
            return chuoi_van_ban.replace(/\s+/g, ' ').trim();
        } catch (loi_bat_duoc) {
            return String(van_ban || '').trim();
        }
    },

    // Phát hiện chữ bị mã hóa ký tự riêng tư PUA
    kiem_tra_ma_hoa() {
        const cac_khung = document.querySelectorAll('.contentbox');
        let bi_ma_hoa = false;
        for (let khung of cac_khung) {
            if (/[\uE000-\uF8FF]/.test(khung.textContent)) { bi_ma_hoa = true; break; }
        }

        if (bi_ma_hoa && !document.getElementById('stv-canh-bao-ma-hoa')) {
            let canh_bao = document.createElement('div');
            canh_bao.id = 'stv-canh-bao-ma-hoa';
            canh_bao.style.cssText = "background: #ff4d4f; color: white; padding: 10px; text-align: center; font-weight: bold;";
            canh_bao.innerText = "Cảnh báo: Chương này bị mã hóa font! Máy sẽ không đọc chuẩn được.";
            if (cac_khung[0]) cac_khung[0].parentNode.insertBefore(canh_bao, cac_khung[0]);
        }
        return bi_ma_hoa;
    },

    // Chuẩn hóa trạng thái truyện STV
    chuan_hoa_trang_thai_truyen(gia_tri) {
        const thuong = String(gia_tri || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
        if (!thuong) return '';
        if (thuong === '1' || thuong.includes('còn tiếp') || thuong.includes('đang ra') || thuong.includes('đang cập nhật')) {
            return 'Còn tiếp';
        }
        if (thuong === '2' || thuong.includes('tạm ngưng') || thuong.includes('tạm dừng')) {
            return 'Tạm ngưng';
        }
        if (
            thuong === '3' ||
            thuong.includes('hoàn thành') ||
            thuong.includes('hoàn tất') ||
            thuong.includes('đã hoàn') ||
            thuong.includes('toàn bản') ||
            thuong.includes('kết thúc') ||
            thuong === 'full'
        ) {
            return 'Hoàn thành';
        }
        return '';
    },

    // Trích tác giả và thống kê từ tài liệu STV
    trich_xuat_thong_tin_phu_tu_dom(tai_lieu = document) {
        const doc = tai_lieu || document;
        let ten_tac_gia = '';

        const cac_dong_thong_tin = doc.querySelectorAll('.blk .blk-body');
        for (const dong of cac_dong_thong_tin) {
            const van_ban = (dong.textContent || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
            const khop = van_ban.match(/^Tác giả\s*:\s*(.+)$/i);
            if (khop && khop[1]) {
                ten_tac_gia = khop[1].trim();
                break;
            }
        }
        if (!ten_tac_gia) {
            const the_tac_gia = doc.querySelector('#author, [itemprop="author"]');
            if (the_tac_gia) {
                ten_tac_gia = (the_tac_gia.textContent || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
            }
        }
        if (!ten_tac_gia) {
            const tieu_de_chinh = doc.querySelector('#book_name2, h1');
            const vung_tieu_de = tieu_de_chinh?.parentElement;
            const bieu_tuong_nguoi = vung_tieu_de?.querySelector('i.fa-user, i.fa-user-edit, i.fa-feather');
            if (bieu_tuong_nguoi && bieu_tuong_nguoi.parentElement) {
                const van_ban_nguoi = (bieu_tuong_nguoi.parentElement.textContent || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
                if (van_ban_nguoi && van_ban_nguoi.length < 80 && !/đăng nhập|tài khoản|không rõ danh tính/i.test(van_ban_nguoi)) {
                    ten_tac_gia = van_ban_nguoi;
                }
            }
        }
        if (!ten_tac_gia) {
            const the_thong_tin_tac_gia = doc.querySelector('meta[property="og:novel:author"], meta[name="og:novel:author"]');
            const noi_dung_tac_gia = the_thong_tin_tac_gia?.getAttribute('content') || '';
            if (noi_dung_tac_gia.trim()) {
                ten_tac_gia = noi_dung_tac_gia.trim();
            }
        }

        let luot_xem = '', thich = '', status = '';
        const cac_phan_tu_thong_ke = doc.querySelectorAll('.blk-item');
        if (cac_phan_tu_thong_ke.length >= 2) {
            cac_phan_tu_thong_ke.forEach(phan_tu_dom => {
                const van_ban = (phan_tu_dom.textContent || '').trim().replace(/\s+/g, ' ');
                if (phan_tu_dom.querySelector('.fa-eye')) {
                    const so = van_ban.replace(/[^\dKkMm\.,]/g, '');
                    if (so && !luot_xem) luot_xem = so;
                } else if (phan_tu_dom.querySelector('.fa-thumbs-up')) {
                    const so = van_ban.replace(/[^\dKkMm\.,]/g, '');
                    if (so && !thich) thich = so;
                } else if (phan_tu_dom.id === 'bookstatus' || phan_tu_dom.querySelector('.fa-star-half-alt, .fa-star-half') || (!phan_tu_dom.getAttribute('onclick') && phan_tu_dom.querySelector('.fa-star'))) {
                    if (!status) {
                        status = this.chuan_hoa_trang_thai_truyen(van_ban);
                        if (!status) {
                            if (phan_tu_dom.querySelector('.fa-star-half-alt')) status = 'Còn tiếp';
                            else if (phan_tu_dom.querySelector('.fa-star-half')) status = 'Tạm ngưng';
                            else if (phan_tu_dom.querySelector('.fa-star')) status = 'Hoàn thành';
                        }
                    }
                }
            });
        }

        // Ưu tiên khung thông tin hơn thẻ meta cũ trên STV
        if (!status) {
            const cac_ma_chay = doc.querySelectorAll('script');
            for (const the_ma_chay of cac_ma_chay) {
                const ma_nguon = the_ma_chay.textContent || '';
                const khop = ma_nguon.match(/\b(?:var|let|const)?\s*bookstep\s*=\s*['"]?([123])['"]?\b/);
                if (khop && khop[1]) {
                    status = this.chuan_hoa_trang_thai_truyen(khop[1]);
                    if (status) break;
                }
            }
        }
        if (!status) {
            const the_thong_tin_trang_thai = doc.querySelector('meta[property="og:novel:status"], meta[name="og:novel:status"]');
            if (the_thong_tin_trang_thai) {
                status = this.chuan_hoa_trang_thai_truyen(the_thong_tin_trang_thai.getAttribute('content'));
            }
        }

        const thong_ke = (luot_xem || thich || status) ? { luot_xem, thich, status } : null;

        return { tac_gia: ten_tac_gia, thong_ke: thong_ke };
    },

    // Trích xuất và chuẩn hóa URL ảnh bìa từ DOM
    trich_xuat_anh_bia_tu_dom(tai_lieu = document, tuy_chon = {}) {
        const doc = tai_lieu || document;
        const cho_phep_thong_tin = tuy_chon?.cho_phep_thong_tin !== false;
        const goc_url = tuy_chon?.goc_url || window.location.href || window.location.origin;

        const chuan_hoa_url_anh = (duong_dan_tho) => {
            const gia_tri = String(duong_dan_tho || '').trim();
            if (!gia_tri || gia_tri === 'about:blank') return '';
            if (/^(?:data:|javascript:|blob:)/i.test(gia_tri)) return '';
            let duong_dan_chuan = '';
            try {
                const url_doi_tuong = new URL(gia_tri, goc_url);
                if (url_doi_tuong.protocol !== 'http:' && url_doi_tuong.protocol !== 'https:') return '';
                duong_dan_chuan = url_doi_tuong.href;
            } catch (bo_qua) {
                return '';
            }
            if (/\/(?:favicon|default)\.[a-z0-9]+(?:[?#]|$)/i.test(duong_dan_chuan) || /icon128\.png/i.test(duong_dan_chuan)) {
                return '';
            }
            if (duong_dan_chuan.toLowerCase().startsWith('http://')) {
                duong_dan_chuan = 'https://' + duong_dan_chuan.substring(7);
            }
            return duong_dan_chuan;
        };

        const danh_sach_the_anh = ['#thumb-prop', '#book_img', '.book-thumb img', '.book-cover img', '.itembox img'];
        const danh_sach_thuoc_tinh = ['src', 'data-src', 'data-original', 'data-lazy-src'];
        for (const the of danh_sach_the_anh) {
            const cac_anh = doc.querySelectorAll(the);
            for (const anh of cac_anh) {
                for (const ten_thuoc_tinh of danh_sach_thuoc_tinh) {
                    const url_sach = chuan_hoa_url_anh(anh.getAttribute(ten_thuoc_tinh));
                    if (url_sach) return url_sach;
                }
            }
        }

        const khung_nen_bia = doc.querySelector('#thumb-lay');
        if (khung_nen_bia) {
            const kieu_nen = khung_nen_bia.getAttribute('style') || khung_nen_bia.style?.background || '';
            const khop_nen = kieu_nen.match(/url\(\s*['"]?([^'")\s]+)['"]?\s*\)/i);
            if (khop_nen && khop_nen[1]) {
                const url_sach = chuan_hoa_url_anh(khop_nen[1]);
                if (url_sach) return url_sach;
            }
        }

        if (!cho_phep_thong_tin) return '';

        const danh_sach_thong_tin = [
            'meta[property="og:image"]',
            'meta[name="og:image"]',
            'meta[name="twitter:image"]',
            'meta[itemprop="image"]',
            'meta[name="thumbnail"]'
        ];
        for (const the_thong_tin of danh_sach_thong_tin) {
            const phan_tu = doc.querySelector(the_thong_tin);
            const url_sach = chuan_hoa_url_anh(phan_tu?.getAttribute('content'));
            if (url_sach) return url_sach;
        }

        const cac_ma_chay = doc.querySelectorAll('script');
        for (const the_ma_chay of cac_ma_chay) {
            const ma_nguon = the_ma_chay.textContent || '';
            if (!ma_nguon.includes('thumb')) continue;
            const khop_anh_nho = ma_nguon.match(/(?:["']thumb["']|\bthumb\b)\s*:\s*(['"])([^'"\\]*(?:\\.[^'"\\]*)*)\1/);
            if (khop_anh_nho && khop_anh_nho[2]) {
                let gia_tri_giai_ma = khop_anh_nho[2].replace(/\\\//g, '/');
                try {
                    gia_tri_giai_ma = JSON.parse(`"${khop_anh_nho[2].replace(/"/g, '\\"')}"`);
                } catch (bo_qua) {}
                const url_sach = chuan_hoa_url_anh(gia_tri_giai_ma);
                if (url_sach) return url_sach;
            }
        }
        return '';
    },

    // Phân loại trang STV hiện tại theo URL
    lay_loai_trang_stv() {
        const ten_mien = window.location.hostname || '';
        if (!ten_mien.includes('sangtacviet.')) return 'khac';
        const cac_doan_van = window.location.pathname.split('/').filter(Boolean);
        if (cac_doan_van[0] !== 'truyen' || cac_doan_van.length < 4) return 'trang_chu';
        if (cac_doan_van.length >= 5 && cac_doan_van[4] && cac_doan_van[4] !== '0') return 'doc_chuong';
        if (document.querySelector('#content-container .contentbox[cid]')) return 'doc_chuong';
        const co_tieu_de_chuong = Array.from(document.querySelectorAll('#bookchapnameholder'))
            .some(phan_tu_dom => {
                const muc_truyen_tam = (phan_tu_dom.innerText || phan_tu_dom.textContent || '').trim();
                return muc_truyen_tam.length > 0 && muc_truyen_tam !== '_';
            });
        if (co_tieu_de_chuong) return 'doc_chuong';
        return 'gioi_thieu';
    },

    // Nhận diện trang chủ hoặc trang giới thiệu STV
    la_trang_gioi_thieu_stv() {
        const loai = this.lay_loai_trang_stv();
        return loai === 'gioi_thieu' || loai === 'trang_chu';
    },

    khung_noi_dung_cache: null,
    duong_dan_khung_cache: '',
    khung_cache_khop_ma: false,
    khung_cache_da_du_doan: false,
    khung_vua_phan_tich: null,
    dang_boc_dom: false,

    // Xóa cache khung nội dung khi đổi chương
    xoa_cache_khung_noi_dung() {
        this.khung_noi_dung_cache = null;
        this.duong_dan_khung_cache = '';
        this.khung_cache_khop_ma = false;
        this.khung_cache_da_du_doan = false;
    },

    // Kiểm tra khung nội dung bị ẩn tránh khung bẫy
    la_khung_noi_dung_an(khung) {
        if (!khung || khung.nodeType !== 1) return true;
        if (khung.hidden || (typeof khung.hasAttribute === 'function' && khung.hasAttribute('hidden'))) return true;
        if (typeof khung.closest === 'function' && khung.closest('[hidden]')) return true;

        const kieu_inline = khung.style;
        if (kieu_inline && typeof kieu_inline.getPropertyValue === 'function') {
            const kieu_hien = kieu_inline.getPropertyValue('display');
            const kieu_an = kieu_inline.getPropertyValue('visibility');
            const chieu_cao = kieu_inline.getPropertyValue('height');
            if (kieu_hien === 'none' || kieu_an === 'hidden' || chieu_cao === '0' || chieu_cao === '0px') {
                return true;
            }
        }
        const chuoi_kieu = typeof khung.getAttribute === 'function' ? (khung.getAttribute('style') || '') : '';
        if (chuoi_kieu && (
            /(?:^|;)\s*display\s*:\s*none\b/i.test(chuoi_kieu) ||
            /(?:^|;)\s*visibility\s*:\s*hidden\b/i.test(chuoi_kieu) ||
            /(?:^|;)\s*height\s*:\s*0(?:px)?\s*(?:;|$)/i.test(chuoi_kieu)
        )) {
            return true;
        }
        if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
            try {
                const kieu_tinh = window.getComputedStyle(khung);
                if (kieu_tinh && typeof kieu_tinh.getPropertyValue === 'function') {
                    const hien = kieu_tinh.getPropertyValue('display');
                    const nhin = kieu_tinh.getPropertyValue('visibility');
                    if (hien === 'none' || nhin === 'hidden') return true;
                }
            } catch (bo_qua) {}
        }
        return false;
    },

    // Đánh giá khung hợp lệ, bỏ khung ẩn và tải
    kiem_tra_khung_noi_dung(khung) {
        if (this.la_khung_noi_dung_an(khung)) {
            return { hop_le: false, dang_tai: false, co_nhieu_doan: false, do_dai_sach: 0 };
        }
        const van_ban_khung = khung.innerText !== undefined
            ? String(khung.innerText || '')
            : String(khung.textContent || '');
        if (van_ban_khung.includes('Đang tải nội dung') || van_ban_khung.includes('Đang tải...')) {
            return { hop_le: false, dang_tai: true, co_nhieu_doan: false, do_dai_sach: 0 };
        }
        const loc_mau_trang = (chuoi) => this.lam_sach_van_ban(chuoi)
            .replace(/Đọc trên Sáng Tác Việt Chấm Cơm để có chất lượng dịch cao và ủng hộ website\./gi, '')
            .replace(/Đọc trên (?:web|sangtacviet\.com) để có chất lượng dịch cao và ủng hộ website\./gi, '')
            .trim();
        const chuoi_kiem_tra = loc_mau_trang(van_ban_khung);

        let so_doan_co_chu = 0;
        const cac_doan_con = khung.querySelectorAll ? khung.querySelectorAll('.tts-doan') : [];
        for (const the_doan of cac_doan_con) {
            if (the_doan.id === 'bookchapnameholder' || the_doan.id === 'booknameholder' || the_doan.id === 'book_name2') continue;
            const chu_sach = loc_mau_trang(the_doan.innerText || the_doan.textContent || '');
            if (chu_sach.length > 2) {
                so_doan_co_chu++;
                if (so_doan_co_chu > 1) break;
            }
        }
        const co_nhieu_doan = so_doan_co_chu > 1;
        const hop_le = co_nhieu_doan || chuoi_kiem_tra.length > 50;
        return { hop_le, dang_tai: false, co_nhieu_doan, do_dai_sach: chuoi_kiem_tra.length };
    },

    // Tạo dấu vân tay phát hiện DOM chương đổi sau khi tải
    tinh_dau_van_tay_khung(khung) {
        if (!khung) return '';
        const so_con = khung.childNodes ? khung.childNodes.length : 0;
        const so_the_doan = khung.querySelectorAll ? khung.querySelectorAll('.tts-doan').length : 0;
        const so_ngat = khung.querySelectorAll ? khung.querySelectorAll('p, br, div, h1, h2, h3, li').length : 0;
        const nut_thu_lai = khung.querySelector ? khung.querySelector('#stv-nut-thu-lai-web') : null;
        const do_dai_nut = nut_thu_lai ? String(nut_thu_lai.textContent || '').length : 0;
        const do_dai_chu = Math.max(0, String(khung.textContent || '').length - do_dai_nut);
        return `${so_con}|${so_the_doan}|${so_ngat}|${do_dai_chu}`;
    },

    // Kiểm tra còn chữ nằm ngoài thẻ tts-doan cần bọc lại
    co_noi_dung_chua_boc(khung) {
        if (!khung || !khung.childNodes) return false;
        const bo_qua_the = new Set(['SCRIPT', 'STYLE']);
        const bo_qua_id = new Set(['stv-nut-thu-lai-web', 'booknameholder', 'book_name2', 'bookchapnameholder']);
        const duyet = (the_cha) => {
            if (!the_cha || !the_cha.childNodes) return false;
            for (const the_con of the_cha.childNodes) {
                if (the_con.nodeType === 3) {
                    const chu_con = String(the_con.textContent || '')
                        .replace(/[\u200B-\u200D\uFEFF\s]+/g, ' ')
                        .replace(/@Bạn đang đọc bản lưu\s+trong\s+hệ\s+thống/gi, '')
                        .replace(/@Bạn đang đọc bản lưu[^\r\n]*/gi, '')
                        .trim();
                    if (chu_con.length > 0) return true;
                } else if (the_con.nodeType === 1) {
                    if (bo_qua_the.has(the_con.nodeName)) continue;
                    if (the_con.id && bo_qua_id.has(the_con.id)) continue;
                    if (the_con.classList && the_con.classList.contains('tts-doan')) continue;
                    if (duyet(the_con)) return true;
                }
            }
            return false;
        };
        return duyet(khung);
    },

    // Tìm khung nội dung có chữ, bỏ khung ẩn và khung tải
    tim_khung_noi_dung_hien_tai() {
        if (this.la_trang_gioi_thieu_stv()) {
            this.xoa_cache_khung_noi_dung();
            return null;
        }
        const duong_dan_hien_tai = window.location.href;
        const p = window.location.pathname.split('/').filter(Boolean);
        const ma_chuong_hien_tai = p.length >= 5 ? p[4] : (p.length >= 4 ? p[3] : null);
        const co_ma_so = Boolean(ma_chuong_hien_tai && /^\d+$/.test(ma_chuong_hien_tai));

        if (
            this.khung_noi_dung_cache &&
            this.khung_noi_dung_cache.isConnected &&
            this.duong_dan_khung_cache === duong_dan_hien_tai &&
            this.khung_cache_da_du_doan &&
            (!co_ma_so || this.khung_cache_khop_ma) &&
            !this.la_khung_noi_dung_an(this.khung_noi_dung_cache)
        ) {
            return this.khung_noi_dung_cache;
        }
        this.xoa_cache_khung_noi_dung();

        // Ưu tiên 1: tìm khung theo ID chương trên URL
        let co_khung_ma_dang_tai = false;
        if (co_ma_so) {
            const cac_khung_ma = document.querySelectorAll(`.contentbox[cid="${ma_chuong_hien_tai}"], .contentbox[id*="${ma_chuong_hien_tai}"]`);
            for (const khung of cac_khung_ma) {
                const ket_qua = this.kiem_tra_khung_noi_dung(khung);
                if (ket_qua.dang_tai) co_khung_ma_dang_tai = true;
                if (ket_qua.hop_le) {
                    this.khung_noi_dung_cache = khung;
                    this.duong_dan_khung_cache = duong_dan_hien_tai;
                    this.khung_cache_khop_ma = true;
                    this.khung_cache_da_du_doan = Boolean(ket_qua.co_nhieu_doan || khung.dataset?.tien_ich_tts_xong === 'true');
                    return khung;
                }
            }
            if (co_khung_ma_dang_tai) return null;
        }

        // Ưu tiên 2: quét khung trong #content-container
        const chon_khung_tot_nhat = (danh_sach) => {
            let khung_tot = null;
            let do_dai_tot = -1;
            let ket_qua_tot = null;
            for (const khung of danh_sach) {
                const ket_qua = this.kiem_tra_khung_noi_dung(khung);
                if (!ket_qua.hop_le) continue;
                if (ket_qua.do_dai_sach >= do_dai_tot) {
                    khung_tot = khung;
                    do_dai_tot = ket_qua.do_dai_sach;
                    ket_qua_tot = ket_qua;
                }
            }
            if (!khung_tot) return null;
            this.khung_noi_dung_cache = khung_tot;
            this.duong_dan_khung_cache = duong_dan_hien_tai;
            this.khung_cache_khop_ma = false;
            this.khung_cache_da_du_doan = Boolean(ket_qua_tot.co_nhieu_doan || khung_tot.dataset?.tien_ich_tts_xong === 'true');
            return khung_tot;
        };

        const khung_trong = chon_khung_tot_nhat(document.querySelectorAll('#content-container .contentbox'));
        if (khung_trong) return khung_trong;

        // Ưu tiên 3: quét dự phòng .contentbox toàn trang
        return chon_khung_tot_nhat(document.querySelectorAll('.contentbox'));
    },

    // Bọc và thu thập các thẻ văn bản trong chương
    chuan_bi_noi_dung_the(buoc_boc_lai = false) {
        if (this.la_trang_gioi_thieu_stv()) {
            this.khung_vua_phan_tich = null;
            return [];
        }
        doc_truyen_stv_tien_ich.giao_dien_stv.them_phong_cach(doc_truyen_stv_tien_ich.giao_dien_stv.chu_de_hien_tai);
        let danh_sach_the = [];
        let id_dem_the = 0;

        const them_the = (the_phan_tu, chuoi, thuoc_tinh_them = {}) => {
            chuoi = this.lam_sach_van_ban(chuoi);
            if (chuoi.length > 0 && this.co_noi_dung_doc_duoc(chuoi)) {
                if (!the_phan_tu.id) {
                    the_phan_tu.id = `tts-chunk-t-${id_dem_the}`;
                    id_dem_the++;
                }
                the_phan_tu.classList.add('tts-doan');
                danh_sach_the.push({ id: the_phan_tu.id, text: chuoi, phan_tu_dom: the_phan_tu, ...thuoc_tinh_them });
            }
        };

        let the_ten_truyen = null;
        document.querySelectorAll('#booknameholder, #book_name2').forEach(phan_tu_dom => {
            if ((phan_tu_dom.innerText || phan_tu_dom.textContent).trim().length > 0) the_ten_truyen = phan_tu_dom;
        });
        if (the_ten_truyen) them_the(the_ten_truyen, the_ten_truyen.innerText || the_ten_truyen.textContent, { la_ten_truyen: true });

        let the_ten_chuong = null;
        document.querySelectorAll('#bookchapnameholder').forEach(phan_tu_dom => {
            if ((phan_tu_dom.innerText || phan_tu_dom.textContent).trim().length > 0) the_ten_chuong = phan_tu_dom;
        });
        if (the_ten_chuong) them_the(the_ten_chuong, the_ten_chuong.innerText || the_ten_chuong.textContent, { la_ten_chuong: true });

        const the_khoi = new Set([
            'BR', 'DIV', 'P', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6',
            'HR', 'TABLE', 'UL', 'OL', 'LI', 'SECTION', 'ARTICLE', 'BLOCKQUOTE', 'MAIN'
        ]);
        const boc_cac_the = (khung_chua) => {
            let the_span_hien_tai = null;
            const cac_phan_tu_con = Array.from(khung_chua.childNodes);
            cac_phan_tu_con.forEach(node => {
                if (the_khoi.has(node.nodeName)) {
                    the_span_hien_tai = null;
                    if (node.nodeType === 1 && !['BR', 'HR'].includes(node.nodeName)) {
                        boc_cac_the(node);
                    }
                } else {
                    if (['SCRIPT', 'STYLE'].includes(node.nodeName)) return;
                    if (node.nodeType === 1 && ['bookchapnameholder', 'booknameholder', 'book_name2', 'stv-nut-thu-lai-web'].includes(node.id)) return;
                    if (
                        node.nodeType === 1 &&
                        !(node.classList && node.classList.contains('tts-doan')) &&
                        node.querySelector &&
                        node.querySelector('br, p, div, h1, h2, h3, h4, h5, h6, li, blockquote')
                    ) {
                        the_span_hien_tai = null;
                        boc_cac_the(node);
                        return;
                    }
                    if (node.nodeType === 3 && !node.textContent.replace(/\u200B/g, '').trim()) {
                        if (the_span_hien_tai) the_span_hien_tai.appendChild(node);
                        return;
                    }
                    if (!the_span_hien_tai) {
                        the_span_hien_tai = document.createElement('span');
                        the_span_hien_tai.className = 'tts-doan';
                        the_span_hien_tai.id = `tts-c-${id_dem_the}`;
                        id_dem_the++;
                        khung_chua.insertBefore(the_span_hien_tai, node);
                    }
                    the_span_hien_tai.appendChild(node);
                }
            });
        };

        // Chỉ dùng khung hợp lệ đang hiển thị
        const khung_uu_tien = this.tim_khung_noi_dung_hien_tai();
        if (!khung_uu_tien) {
            this.khung_vua_phan_tich = null;
            return [];
        }

        const cac_khung_noi_dung = [khung_uu_tien];
        cac_khung_noi_dung.forEach(khung => {
            const ket_qua = this.kiem_tra_khung_noi_dung(khung);
            if (!ket_qua.hop_le) return;

            const so_luong_doan_tts = khung.querySelectorAll('.tts-doan').length;
            const can_boc_lai = buoc_boc_lai || !khung.dataset.tien_ich_tts_xong || so_luong_doan_tts <= 1 || this.co_noi_dung_chua_boc(khung);
            if (can_boc_lai) {
                this.dang_boc_dom = true;
                try {
                    if (so_luong_doan_tts > 0) {
                        khung.querySelectorAll('.tts-doan').forEach(the_doan => {
                            if (['bookchapnameholder', 'booknameholder', 'book_name2'].includes(the_doan.id)) return;
                            if (!the_doan.parentNode) return;
                            while (the_doan.firstChild) the_doan.parentNode.insertBefore(the_doan.firstChild, the_doan);
                            the_doan.remove();
                        });
                    }
                    boc_cac_the(khung);
                } finally {
                    this.dang_boc_dom = false;
                }
            }

            let dem_doan_khung = 0;
            khung.querySelectorAll('.tts-doan').forEach(the_doan => {
                if (the_doan.id === 'bookchapnameholder' || the_doan.id === 'booknameholder' || the_doan.id === 'book_name2') return;
                let chuoi_van_ban = this.lam_sach_van_ban(the_doan.innerText || the_doan.textContent || '');
                if (chuoi_van_ban.length > 2 && this.co_noi_dung_doc_duoc(chuoi_van_ban)) {
                    danh_sach_the.push({ id: the_doan.id, text: chuoi_van_ban, phan_tu_dom: the_doan });
                    dem_doan_khung++;
                }
            });

            if (dem_doan_khung > 1) {
                khung.dataset.tien_ich_tts_xong = 'true';
                khung.dataset.tts_da_chuan_bi = 'true';
                if (this.khung_noi_dung_cache === khung) {
                    this.khung_cache_da_du_doan = true;
                }
            } else {
                delete khung.dataset.tien_ich_tts_xong;
                delete khung.dataset.tts_da_chuan_bi;
                if (this.khung_noi_dung_cache === khung) {
                    this.khung_cache_da_du_doan = false;
                }
            }
        });

        const co_doan_than_chuong = danh_sach_the.some(muc_truyen_tam => !muc_truyen_tam.la_ten_truyen && !muc_truyen_tam.la_ten_chuong);
        if (!co_doan_than_chuong) {
            this.khung_vua_phan_tich = null;
            return [];
        }

        this.khung_vua_phan_tich = khung_uu_tien;
        return danh_sach_the;
    },

    // Chia câu dài quá hạn mức thành mảnh nhỏ hơn
    chia_cau_nho(van_ban, do_dai_toi_da = 500) {
        const chuoi_van_ban = van_ban.replace(/\s+/g, ' ').trim();
        if (chuoi_van_ban.length <= do_dai_toi_da) return [chuoi_van_ban];

        const ket_qua = [];
        const cac_manh_chinh = chuoi_van_ban.split(/(?<=[.!?。…]+["']?)\s+/);
        for (const manh of cac_manh_chinh) {
            if (!manh.trim()) continue;
            if (manh.length <= do_dai_toi_da) {
                ket_qua.push(manh.trim());
            } else {
                let con = manh.trim();
                while (con.length > do_dai_toi_da) {
                    let vi_tri_cat = con.lastIndexOf(',', do_dai_toi_da);
                    if (vi_tri_cat <= 0) vi_tri_cat = con.lastIndexOf(' ', do_dai_toi_da);
                    if (vi_tri_cat <= 0) vi_tri_cat = do_dai_toi_da;
                    if (vi_tri_cat > 1 && con.charCodeAt(vi_tri_cat - 1) >= 0xD800 && con.charCodeAt(vi_tri_cat - 1) <= 0xDBFF) {
                        vi_tri_cat--;
                    }
                    
                    let manh_cat = con.slice(0, vi_tri_cat + (con[vi_tri_cat] === ',' ? 1 : 0)).trim();
                    if (manh_cat && this.co_noi_dung_doc_duoc(manh_cat)) ket_qua.push(manh_cat);
                    con = con.slice(vi_tri_cat + (con[vi_tri_cat] === ',' ? 1 : 0)).trim();
                }
                if (con && this.co_noi_dung_doc_duoc(con)) ket_qua.push(con);
            }
        }
        return ket_qua.filter(muc_ba => muc_ba.length > 0 && this.co_noi_dung_doc_duoc(muc_ba));
    },

    // Tách ngầm đoạn 3+ câu thành câu nhỏ trong bộ đệm
    tach_doan_theo_cau(van_ban, chia_doan_lon = true, do_dai_toi_da = 500) {
        const chuoi_sach = String(van_ban || '').replace(/\s+/g, ' ').trim();
        if (!chuoi_sach || !this.co_noi_dung_doc_duoc(chuoi_sach)) return [];
        if (!chia_doan_lon) {
            return this.chia_cau_nho(chuoi_sach, do_dai_toi_da);
        }

        const cac_cau = chuoi_sach
            .split(/(?<=[.!?。…]+["']?)\s+/)
            .map(muc_ba => muc_ba.trim())
            .filter(muc_ba => muc_ba.length > 0 && this.co_noi_dung_doc_duoc(muc_ba));
        if (cac_cau.length < 3) {
            return this.chia_cau_nho(chuoi_sach, do_dai_toi_da);
        }

        const ket_qua = [];
        for (let chi_so = 0; chi_so < cac_cau.length; chi_so++) {
            let cau = cac_cau[chi_so];
            if (cau.length < 22 && chi_so + 1 < cac_cau.length && (cau.length + cac_cau[chi_so + 1].length + 1) <= Math.min(180, do_dai_toi_da)) {
                cau = cau + ' ' + cac_cau[chi_so + 1];
                chi_so++;
            }
            if (cau.length > do_dai_toi_da) {
                ket_qua.push(...this.chia_cau_nho(cau, do_dai_toi_da));
            } else {
                ket_qua.push(cau);
            }
        }
        return ket_qua.length > 0 ? ket_qua : this.chia_cau_nho(chuoi_sach, do_dai_toi_da);
    },

    // Gom câu ngắn thành đoạn dưới ngưỡng độ dài
    chia_doan_van_ban(van_ban, do_dai_toi_da) {
        const cac_doan = [];
        const cac_cau = van_ban.split(/(?<=[.!?。…]+["']?)\s+/);
        let hien_tai = '';

        for (const cau of cac_cau) {
            if (!cau.trim()) continue;
            if ((hien_tai + ' ' + cau).trim().length <= do_dai_toi_da) {
                hien_tai = (hien_tai + ' ' + cau).trim();
            } else {
                if (hien_tai) cac_doan.push(hien_tai);
                hien_tai = '';
                if (cau.length > do_dai_toi_da) {
                    const cac_pha = cau.split(/(?<=[,;:])\s+/);
                    let pha_hien_tai = '';
                    for (const pha of cac_pha) {
                        if ((pha_hien_tai + ' ' + pha).trim().length <= do_dai_toi_da) {
                            pha_hien_tai = (pha_hien_tai + ' ' + pha).trim();
                        } else {
                            if (pha_hien_tai) cac_doan.push(pha_hien_tai);
                            pha_hien_tai = '';
                            let phan_con_lai = pha;
                            while (phan_con_lai.length > do_dai_toi_da) {
                                let diem_cat = phan_con_lai.lastIndexOf(' ', do_dai_toi_da);
                                if (diem_cat <= 0) diem_cat = do_dai_toi_da;
                                if (diem_cat > 1 && phan_con_lai.charCodeAt(diem_cat - 1) >= 0xD800 && phan_con_lai.charCodeAt(diem_cat - 1) <= 0xDBFF) {
                                    diem_cat--;
                                }
                                cac_doan.push(phan_con_lai.slice(0, diem_cat));
                                phan_con_lai = phan_con_lai.slice(diem_cat).trim();
                            }
                            if (phan_con_lai) cac_doan.push(phan_con_lai);
                        }
                    }
                    if (pha_hien_tai) cac_doan.push(pha_hien_tai);
                } else {
                    hien_tai = cau.trim();
                }
            }
        }
        if (hien_tai) cac_doan.push(hien_tai);
        const ket_qua = cac_doan.filter(muc_ba => muc_ba.trim().length > 0 && this.co_noi_dung_doc_duoc(muc_ba));
        return ket_qua.length > 0 ? ket_qua : (this.co_noi_dung_doc_duoc(van_ban) ? [van_ban] : []);
    },

    // Chuyển danh sách thẻ thành danh sách đoạn phát
    tao_danh_sach_phat(danh_sach_the, do_dai_toi_da) {
        let danh_sach_cuoi = [];
        for (const the of danh_sach_the) {
            const cac_van_ban = this.chia_doan_van_ban(the.text, do_dai_toi_da);
            for (const chuoi of cac_van_ban) {
                danh_sach_cuoi.push({ text: chuoi, phan_tu_dom: the.phan_tu_dom });
            }
        }
        return danh_sach_cuoi;
    },

    // Tạo khóa băm FNV hai phần cho cache âm thanh
    tao_khoa_luu_tru(van_ban, cong_cu, chi_so_giong, dinh_danh_bo_sung = '') {
        const chi_so_chuan = chi_so_giong !== undefined && chi_so_giong !== null ? chi_so_giong : 0;
        const phan_phu = String(dinh_danh_bo_sung || '').trim();
        const tho = van_ban.replace(/\s+/g, '') + '_' + cong_cu + '_' + chi_so_chuan + (phan_phu ? '_' + phan_phu : '');
        let bam1 = 5381, bam2 = 0;
        for (let i = 0; i < tho.length; i++) {
            bam1 = ((bam1 << 5) + bam1) ^ tho.charCodeAt(i);
            bam2 = ((bam2 * 31) + tho.charCodeAt(i)) | 0;
        }
        return (bam1 >>> 0).toString(36) + '_' + (bam2 >>> 0).toString(36) + '_' + tho.length;
    }
};

// === Dọn dẹp khi đóng trang ===

window.addEventListener('pagehide', () => {
    try {
        if (!doc_truyen_stv_tien_ich.la_ngu_canh_hop_le()) return;
        if (doc_truyen_stv_tien_ich.trinh_phat_am_thanh && doc_truyen_stv_tien_ich.trinh_phat_am_thanh.tab_id_cua_toi) {
            chrome.storage.local.get(['stv_tab_dang_phat'], du_lieu => {
                if (chrome.runtime?.lastError) return;
                try {
                    const phien = du_lieu && du_lieu.stv_tab_dang_phat;
                    const id_phien = phien ? (phien.tabId || phien.id_the) : null;
                    if (id_phien === doc_truyen_stv_tien_ich.trinh_phat_am_thanh.tab_id_cua_toi) {
                        if (doc_truyen_stv_tien_ich.la_ngu_canh_hop_le()) {
                            chrome.storage.local.remove('stv_tab_dang_phat');
                        }
                    }
                } catch (bo_qua) {}
            });
        }
    } catch (bo_qua) {}
});