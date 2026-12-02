// Trình phát chính popup, đa tab và danh sách giọng
import { cau_hinh } from './quan_ly_cau_hinh.js';
import { quan_ly_thu_vien } from './quan_ly_thu_vien.js';
import { giao_dien_cai_dat } from './giao_dien_cai_dat.js';
import { hien_thong_bao } from './tien_ich.js';
import { chuyen_doi_du_lieu_khoi_chay, giai_ma_co_hieu, giai_ma_phim_tat, thuc_thi_khoa_danh_sach_doc } from '../chuyen_doi.js';

// === Khởi tạo trình phát ===
export const dieu_khien_trinh_phat = {
    id_tab_hien_tai: null,
    la_tab_ngoai_stv: false,
    dang_dieu_khien_tu_xa: false,
    ma_dong_bo_trung_tam: 0,
    da_gan_nut_mo_stv: false,
    thong_tin_truyen_hien_tai: null,
    thong_tin_tab_khac_dang_phat: null,
    trang_thai_phat_hien_tai: null,
    thoi_diem_doi_dong_co_tay: 0,
    dong_ho_cap_nhat_tab: null,
    bo_dem_bo_sung_cho: null,
    dong_ho_tai_bo_sung: null,
    dong_ho_cho_tien_do: null,
    dang_tai_bo_sung_hien_tai: false,

    // Hủy bộ đếm hẹn hỏi tiến độ đang chờ
    huy_hen_hoi_tien_do() {
        if (this.dong_ho_cho_tien_do) {
            clearTimeout(this.dong_ho_cho_tien_do);
            this.dong_ho_cho_tien_do = null;
        }
    },

    // Lên lịch hỏi lại tiến độ phát từ tab
    len_lich_hoi_tien_do(id_tab_muc_tieu, lan_thu = 0) {
        this.huy_hen_hoi_tien_do();
        if (lan_thu >= 3 || !id_tab_muc_tieu || id_tab_muc_tieu !== this.id_tab_hien_tai) return;
        if (typeof chrome === 'undefined' || !chrome.tabs || typeof chrome.tabs.sendMessage !== 'function') return;
        const do_tre_cho = [600, 1200, 2000][lan_thu] || 2000;
        this.dong_ho_cho_tien_do = setTimeout(() => {
            this.dong_ho_cho_tien_do = null;
            if (!id_tab_muc_tieu || id_tab_muc_tieu !== this.id_tab_hien_tai) return;
            try {
                chrome.tabs.sendMessage(id_tab_muc_tieu, { hanh_dong: 'lay_trang_thai' }, (phan_hoi) => {
                    if (chrome.runtime?.lastError || id_tab_muc_tieu !== this.id_tab_hien_tai) return;
                    const tien_do_moi = phan_hoi ? (phan_hoi.tien_do || phan_hoi.tien_trinh) : null;
                    const tong_moi = tien_do_moi
                        ? (tien_do_moi.tong !== undefined ? tien_do_moi.tong : (tien_do_moi.tong_so || 0))
                        : 0;
                    if (phan_hoi && tong_moi > 0) {
                        this.cap_nhat_trang_thai_phat(phan_hoi);
                        if (tong_moi <= 1) this.len_lich_hoi_tien_do(id_tab_muc_tieu, lan_thu + 1);
                    } else {
                        this.len_lich_hoi_tien_do(id_tab_muc_tieu, lan_thu + 1);
                    }
                });
            } catch (bo_qua) {}
        }, do_tre_cho);
    },

    // Kiểm tra phiên tab có đang phát hay tạm dừng
    la_phien_dang_hoat_dong(tab_phat) {
        if (!tab_phat || typeof tab_phat !== 'object') return false;
        const id_tab_phat = tab_phat.tabId || tab_phat.id_the;
        if (!id_tab_phat) return false;
        return Boolean(tab_phat.la_dang_phat || tab_phat.dang_phat || tab_phat.la_tam_dung || tab_phat.dang_tam_dung);
    },

    // Kiểm tra tab khác có đang giữ khóa phát
    la_tab_khac_dang_khoa(tab_phat, id_tab_muc_tieu) {
        if (!tab_phat || !id_tab_muc_tieu) return false;
        const id_tab_phat = tab_phat.tabId || tab_phat.id_the;
        if (!id_tab_phat || id_tab_phat === id_tab_muc_tieu) return false;
        const dang_phat_phien = Boolean(tab_phat.la_dang_phat || tab_phat.dang_phat);
        const dang_tam_dung_phien = Boolean(tab_phat.la_tam_dung || tab_phat.dang_tam_dung);
        return dang_phat_phien && !dang_tam_dung_phien;
    },

    // Gắn sự kiện cho nút mở nhanh Sáng Tác Việt
    khoi_tao_nut_mo_stv() {
        if (this.da_gan_nut_mo_stv) return;
        const nut_mo_stv = document.getElementById('nut-mo-stv');
        if (!nut_mo_stv) return;
        this.da_gan_nut_mo_stv = true;
        const lay_ten_mien_luu = (xu_ly) => {
            const chon_ten_mien_hop_le = (ban_cuc_bo = {}) => {
                const xem_truoc = ban_cuc_bo.xem_truoc_v042;
                let mien = (xem_truoc && xem_truoc.cai_dat_ten_mien) || ban_cuc_bo.cai_dat_ten_mien || '';
                if (mien === 'khac') {
                    mien = (xem_truoc && xem_truoc.cau_hinh_html_tuy_chinh && xem_truoc.cau_hinh_html_tuy_chinh.ten_mien) || '';
                }
                mien = String(mien || '').trim().replace(/^https?:\/\//i, '').replace(/\/.*$/, '');
                return mien || 'sangtacviet.com';
            };
            if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
                chrome.storage.local.get(['xem_truoc_v042', 'cai_dat_ten_mien'], d => {
                    xu_ly(chon_ten_mien_hop_le(d || {}));
                });
            } else {
                xu_ly(chon_ten_mien_hop_le(cau_hinh ? cau_hinh.du_lieu_cuc_bo : {}));
            }
        };
        lay_ten_mien_luu((ten_mien) => {
            nut_mo_stv.textContent = `Mở trang ${ten_mien} ngay!`;
        });
        nut_mo_stv.addEventListener('click', () => {
            lay_ten_mien_luu((ten_mien) => {
                const url_tho = ten_mien.startsWith('http') ? ten_mien : `https://${ten_mien}/`;
                try {
                    const url_chuan = new URL(url_tho);
                    if (url_chuan.protocol === 'https:' || url_chuan.protocol === 'http:') {
                        chrome.tabs.create({ url: url_chuan.href });
                        return;
                    }
                } catch (bo_qua) {}
                chrome.tabs.create({ url: 'https://sangtacviet.com/' });
            });
        });
    },

    // Hiển thị giao diện chờ khi ở ngoài Sáng Tác Việt
    hien_thi_man_hinh_ngoai_stv() {
        this.id_tab_hien_tai = null;
        this.dang_dieu_khien_tu_xa = false;
        this.thong_tin_truyen_hien_tai = null;
        this.thong_tin_tab_khac_dang_phat = null;
        this.trang_thai_phat_hien_tai = null;
        this.bo_dem_bo_sung_cho = null;
        this.dang_tai_bo_sung_hien_tai = false;
        if (this.dong_ho_tai_bo_sung) {
            clearTimeout(this.dong_ho_tai_bo_sung);
            this.dong_ho_tai_bo_sung = null;
        }
        this.huy_hen_hoi_tien_do();
        this.khoi_tao_nut_mo_stv();
        this.dat_che_do_trinh_phat(false);

        const khung_the_sach = document.getElementById('truyen-the-noi-dung');
        if (khung_the_sach) khung_the_sach.classList.add('trang-thai-trong');
        const trang_thai_trong = document.getElementById('truyen-rong-trang-thai');
        if (trang_thai_trong) trang_thai_trong.style.display = 'block';
        const hang_tren = document.getElementById('truyen-tren-hang');
        if (hang_tren) hang_tren.style.display = 'none';
        const hang_hanh_dong = document.getElementById('truyen-hanh-dong-hang');
        if (hang_hanh_dong) hang_hanh_dong.style.display = 'none';
        const khung_anh_bia_an = document.getElementById('bia-vo-boc');
        if (khung_anh_bia_an) khung_anh_bia_an.style.display = 'none';
        const the_anh_bia_an = document.getElementById('bia-anh');
        if (the_anh_bia_an) the_anh_bia_an.style.display = 'none';
        const nut_luu_an = document.getElementById('nut-luu');
        if (nut_luu_an) nut_luu_an.style.display = 'none';
        const the_tac_gia_an = document.getElementById('hien-tai-tac-gia');
        if (the_tac_gia_an) the_tac_gia_an.style.display = 'none';
        const khung_thong_ke_an = document.getElementById('truyen-thong-ke');
        if (khung_thong_ke_an) {
            khung_thong_ke_an.innerHTML = '';
            khung_thong_ke_an.style.display = 'none';
        }
        const khung_dieu_khien = document.querySelector('.dieu-khien');
        if (khung_dieu_khien) khung_dieu_khien.style.display = 'none';
        const thanh_trang_thai = document.querySelector('.trang-thai-thanh');
        if (thanh_trang_thai) thanh_trang_thai.style.display = 'none';
        const nut_phat = document.getElementById('nut-phat');
        if (nut_phat) nut_phat.classList.remove('tab-da-khoa');

        const dong_co_hien_tai = cau_hinh.lay('may_doc', true) || 'web';
        this.cap_nhat_giao_dien_cong_cu(dong_co_hien_tai, true);
    },

    // Kiểm tra tab đang phát còn tồn tại không
    async kiem_tra_tab_con_song(id_tab_muc_tieu) {
        if (!id_tab_muc_tieu || typeof chrome === 'undefined' || !chrome.tabs || typeof chrome.tabs.get !== 'function') {
            return null;
        }
        return new Promise((giai_quyet) => {
            try {
                chrome.tabs.get(id_tab_muc_tieu, (tab) => {
                    if (chrome.runtime?.lastError || !tab) {
                        giai_quyet(null);
                        return;
                    }
                    giai_quyet(tab);
                });
            } catch (bo_qua) {
                giai_quyet(null);
            }
        });
    },

    // Đồng bộ điều khiển từ xa ngoài Sáng Tác Việt
    async dong_bo_trung_tam_phuong_tien(tab_dang_phat) {
        if (!this.la_tab_ngoai_stv) return;
        const ma_lan = ++this.ma_dong_bo_trung_tam;
        if (!this.la_phien_dang_hoat_dong(tab_dang_phat)) {
            this.hien_thi_man_hinh_ngoai_stv();
            return;
        }

        const id_tab_phat = tab_dang_phat.tabId || tab_dang_phat.id_the;
        if (this.dang_dieu_khien_tu_xa && this.id_tab_hien_tai === id_tab_phat && this.thong_tin_truyen_hien_tai) {
            const dang_tam_dung_phien = Boolean(tab_dang_phat.la_tam_dung || tab_dang_phat.dang_tam_dung);
            const trang_thai_tam = {
                ...(this.trang_thai_phat_hien_tai || {}),
                la_dang_phat: true,
                dang_phat: true,
                la_tam_dung: dang_tam_dung_phien,
                dang_tam_dung: dang_tam_dung_phien
            };
            this.cap_nhat_trang_thai_phat(trang_thai_tam);
            return;
        }

        const tab_muc_tieu = await this.kiem_tra_tab_con_song(id_tab_phat);
        if (ma_lan !== this.ma_dong_bo_trung_tam) return;
        if (!tab_muc_tieu || !tab_muc_tieu.url || !tab_muc_tieu.url.includes('sangtacviet.com')) {
            try { chrome.storage.local.remove('stv_tab_dang_phat'); } catch (bo_qua) {}
            this.hien_thi_man_hinh_ngoai_stv();
            return;
        }

        this.id_tab_hien_tai = id_tab_phat;
        this.dang_dieu_khien_tu_xa = true;
        this.thong_tin_tab_khac_dang_phat = null;
        this.thong_tin_truyen_hien_tai = null;
        this.trang_thai_phat_hien_tai = null;
        this.bo_dem_bo_sung_cho = null;

        const thanh_cong = await this.yeu_cau_trang_thai_ban_dau(true);
        if (ma_lan !== this.ma_dong_bo_trung_tam) return;
        if (!thanh_cong) {
            try {
                chrome.storage.local.get(['stv_tab_dang_phat'], (du_lieu) => {
                    const phien = du_lieu && du_lieu.stv_tab_dang_phat;
                    const id_phien = phien ? (phien.tabId || phien.id_the) : null;
                    if (id_phien === id_tab_phat) {
                        chrome.storage.local.remove('stv_tab_dang_phat');
                    }
                });
            } catch (bo_qua) {}
            this.hien_thi_man_hinh_ngoai_stv();
        }
    },

    // Khởi tạo trung tâm điều khiển ngoài Sáng Tác Việt
    khoi_tao_trung_tam_ngoai_stv() {
        return new Promise((giai_quyet) => {
            if (typeof chrome === 'undefined' || !chrome.storage || !chrome.storage.local) {
                this.hien_thi_man_hinh_ngoai_stv();
                giai_quyet();
                return;
            }
            chrome.storage.local.get(['stv_tab_dang_phat'], async (du_lieu) => {
                try {
                    await this.dong_bo_trung_tam_phuong_tien(du_lieu ? du_lieu.stv_tab_dang_phat : null);
                } catch (bo_qua) {
                    this.hien_thi_man_hinh_ngoai_stv();
                }
                giai_quyet();
            });
        });
    },

    // Khởi tạo trình phát và nạp trạng thái ban đầu
    async khoi_tao() {
        const the_phien_ban = document.getElementById('phien-ban-huy-hieu');
        if (the_phien_ban) the_phien_ban.textContent = 'v' + chrome.runtime.getManifest().version;

        const du_lieu_som = this.du_lieu_tai_som_tam;
        const tab = du_lieu_som && du_lieu_som.cho_tab
            ? await du_lieu_som.cho_tab
            : (await chrome.tabs.query({ active: true, currentWindow: true }))[0];

        const the_anh_bia = document.getElementById('bia-anh');
        const khung_anh_bia = document.getElementById('bia-vo-boc');
        if (the_anh_bia) {
            const hoan_tat_tai_anh = () => {
                the_anh_bia.classList.add('da-tai');
                if (khung_anh_bia) khung_anh_bia.classList.remove('dang-tai');
            };
            the_anh_bia.addEventListener('load', hoan_tat_tai_anh);
            the_anh_bia.addEventListener('error', function() {
                if (!this.src || !this.src.endsWith('icons/icon128.png')) {
                    this.src = 'icons/icon128.png';
                } else {
                    hoan_tat_tai_anh();
                }
            });
        }

        const co_trang_stv = Boolean(tab && tab.url && tab.url.includes('sangtacviet.com'));
        this.la_tab_ngoai_stv = !co_trang_stv;
        if (co_trang_stv) {
            this.id_tab_hien_tai = tab.id;
            this.dang_dieu_khien_tu_xa = false;
        } else {
            this.du_lieu_tai_som_tam = null;
            this.hien_thi_man_hinh_ngoai_stv();
        }

        this.gan_su_kien();
        this.khoi_tao_chuyen_nhanh_dong_co();

        chrome.runtime.onMessage.addListener((tin_nhan, nguoi_gui) => {
            const hanh_dong = tin_nhan.hanh_dong;
            const id_tab_gui = nguoi_gui?.tab?.id ?? null;
            // Chỉ nhận cập nhật từ đúng tab mục tiêu đang gắn
            if (!this.id_tab_hien_tai || id_tab_gui !== this.id_tab_hien_tai) return;
            if (hanh_dong === 'thay_doi_trang_thai' && (tin_nhan.trang_thai)) {
                this.cap_nhat_trang_thai_phat(tin_nhan.trang_thai);
            } else if (hanh_dong === 'cap_nhat_anh_bia' && (tin_nhan.duong_dan_anh)) {
                const lien_ket_anh = tin_nhan.duong_dan_anh;
                const id_hien_tai = this.lay_id_truyen_tu_thong_tin(this.thong_tin_truyen_hien_tai);
                const id_gui = tin_nhan.ma_truyen || '';
                if (!id_hien_tai || !id_gui || id_hien_tai === id_gui) {
                    this.dat_anh_bia(lien_ket_anh);
                    if (this.thong_tin_truyen_hien_tai) {
                        this.thong_tin_truyen_hien_tai.duong_dan_anh = lien_ket_anh;
                    }
                }
            } else if (hanh_dong === 'cap_nhat_thong_tin_truyen_bo_sung') {
                this.ap_dung_thong_tin_bo_sung(tin_nhan, id_tab_gui);
            }
        });

        this.cap_nhat_chu_thich_phim_tat();

        const cho_trang_thai_ban_dau = co_trang_stv
            ? this.yeu_cau_trang_thai_ban_dau(false)
            : this.khoi_tao_trung_tam_ngoai_stv();

        if (co_trang_stv) {
            chrome.storage.local.get(['stv_tab_dang_phat'], du_lieu => {
                this.kiem_tra_khoa_tab_khac(du_lieu.stv_tab_dang_phat);
            });
        }

        if (typeof chrome !== 'undefined' && chrome.tabs && chrome.tabs.onRemoved) {
            chrome.tabs.onRemoved.addListener((id_tab_dong) => {
                if (this.la_tab_ngoai_stv && this.dang_dieu_khien_tu_xa && id_tab_dong === this.id_tab_hien_tai) {
                    this.ma_dong_bo_trung_tam++;
                    this.hien_thi_man_hinh_ngoai_stv();
                }
            });
        }

        if (typeof chrome !== 'undefined' && chrome.tabs && chrome.tabs.onUpdated) {
            chrome.tabs.onUpdated.addListener((id_tab_cap_nhat, thay_doi_tab) => {
                if (id_tab_cap_nhat !== this.id_tab_hien_tai) return;
                if (this.la_tab_ngoai_stv && !this.dang_dieu_khien_tu_xa) return;
                if (thay_doi_tab && thay_doi_tab.url) {
                    const tren_ten_mien_stv = thay_doi_tab.url.includes('sangtacviet.com');
                    const co_trang_truyen = tren_ten_mien_stv && thay_doi_tab.url.includes('/truyen/');
                    if ((this.la_tab_ngoai_stv && !co_trang_truyen) || (!this.la_tab_ngoai_stv && !tren_ten_mien_stv)) {
                        this.ma_dong_bo_trung_tam++;
                        if (this.dong_ho_cap_nhat_tab) {
                            clearTimeout(this.dong_ho_cap_nhat_tab);
                            this.dong_ho_cap_nhat_tab = null;
                        }
                        if (this.la_tab_ngoai_stv) this.hien_thi_man_hinh_ngoai_stv();
                        return;
                    }
                }
                if ((thay_doi_tab && thay_doi_tab.url) || thay_doi_tab?.status === 'complete') {
                    if (this.dong_ho_cap_nhat_tab) clearTimeout(this.dong_ho_cap_nhat_tab);
                    this.dong_ho_cap_nhat_tab = setTimeout(() => {
                        this.dong_ho_cap_nhat_tab = null;
                        if (id_tab_cap_nhat === this.id_tab_hien_tai) {
                            this.yeu_cau_trang_thai_ban_dau(false);
                        }
                    }, 150);
                }
            });
        }

        chrome.storage.onChanged.addListener((thay_doi, vung_chon) => {
            if (vung_chon === 'local' && thay_doi.stv_tab_dang_phat) {
                if (this.la_tab_ngoai_stv) {
                    this.dong_bo_trung_tam_phuong_tien(thay_doi.stv_tab_dang_phat.newValue);
                } else {
                    this.kiem_tra_khoa_tab_khac(thay_doi.stv_tab_dang_phat.newValue);
                }
            }
            if (vung_chon === 'local' && thay_doi.cong_cu_tuy_chinh) {
                if (cau_hinh && cau_hinh.du_lieu_cuc_bo) {
                    cau_hinh.du_lieu_cuc_bo.cong_cu_tuy_chinh = Array.isArray(thay_doi.cong_cu_tuy_chinh.newValue)
                        ? thay_doi.cong_cu_tuy_chinh.newValue
                        : [];
                }
                giao_dien_cai_dat?.hien_thi_danh_sach_dong_co?.();
                this.lam_moi_trinh_don_nhanh_dong_co?.();
            }
            const vung_nguon_sync = chrome.storage?.sync ? 'sync' : 'local';
            if (vung_chon === vung_nguon_sync && thay_doi.toc_do) {
                const toc_do_moi = thay_doi.toc_do.newValue !== undefined ? thay_doi.toc_do.newValue : 1.0;
                if (cau_hinh) {
                    const dich = vung_chon === 'sync' ? cau_hinh.du_lieu_dong_bo : cau_hinh.du_lieu_cuc_bo;
                    if (dich) dich.toc_do = toc_do_moi;
                }
                const thanh_toc_do = document.getElementById('toc-do-thanh-truot');
                const chu_toc_do = document.getElementById('toc-do-gia-tri');
                if (thanh_toc_do) thanh_toc_do.value = String(toc_do_moi);
                if (chu_toc_do) chu_toc_do.textContent = `${toc_do_moi}×`;
                giao_dien_cai_dat?.cap_nhat_kim_toc_do?.(toc_do_moi);
            }
            if (vung_chon === vung_nguon_sync && thay_doi.am_luong) {
                const am_luong_moi = thay_doi.am_luong.newValue !== undefined ? thay_doi.am_luong.newValue : 1.0;
                if (cau_hinh) {
                    const dich = vung_chon === 'sync' ? cau_hinh.du_lieu_dong_bo : cau_hinh.du_lieu_cuc_bo;
                    if (dich) dich.am_luong = am_luong_moi;
                }
                const thanh_am_luong = document.getElementById('am-luong-thanh-truot');
                const chu_am_luong = document.getElementById('am-luong-gia-tri');
                if (thanh_am_luong) thanh_am_luong.value = String(am_luong_moi);
                if (chu_am_luong) chu_am_luong.textContent = `${Math.round(am_luong_moi * 100)}%`;
                giao_dien_cai_dat?.cap_nhat_bieu_tuong_am_luong?.(am_luong_moi);
            }
            if (vung_chon === vung_nguon_sync && (thay_doi.phim_tat_tuy_chinh || thay_doi.bat_phim_tat)) {
                const dong_bo_cache = (khoa, gia_tri_moi) => {
                    if (!cau_hinh) return;
                    const dich = vung_chon === 'sync' ? cau_hinh.du_lieu_dong_bo : cau_hinh.du_lieu_cuc_bo;
                    if (gia_tri_moi === undefined) delete dich[khoa];
                    else dich[khoa] = gia_tri_moi;
                };
                if (thay_doi.phim_tat_tuy_chinh) dong_bo_cache('phim_tat_tuy_chinh', thay_doi.phim_tat_tuy_chinh.newValue);
                if (thay_doi.bat_phim_tat) dong_bo_cache('bat_phim_tat', thay_doi.bat_phim_tat.newValue);
                this.cap_nhat_chu_thich_phim_tat();
            }
            if (vung_chon === 'local' && this.thong_tin_truyen_hien_tai) {
                const id_hien_tai = this.lay_id_truyen_tu_thong_tin(this.thong_tin_truyen_hien_tai);
                if (id_hien_tai) {
                    const khoa_thong_tin = `meta_${id_hien_tai}`;
                    const du_lieu_phu_moi = thay_doi[khoa_thong_tin]?.newValue;
                    if (du_lieu_phu_moi && du_lieu_phu_moi.gia_tri_muc === 3) {
                        this.ap_dung_thong_tin_bo_sung({
                            ma_truyen: id_hien_tai,
                            tac_gia: du_lieu_phu_moi.tac_gia || '',
                            thong_ke: du_lieu_phu_moi.thong_ke || null,
                            da_tai_xong: true
                        }, this.id_tab_hien_tai);
                    }
                    const khoa_bia = `bia_${id_hien_tai}`;
                    const anh_moi = thay_doi[khoa_bia]?.newValue;
                    if (anh_moi && typeof anh_moi === 'string') {
                        this.dat_anh_bia(anh_moi);
                        this.thong_tin_truyen_hien_tai.duong_dan_anh = anh_moi;
                    }
                }
            }
        });

        if (cho_trang_thai_ban_dau) {
            await Promise.race([
                cho_trang_thai_ban_dau,
                new Promise(giai_quyet => setTimeout(giai_quyet, 200))
            ]);
        }

        // Chờ một nhịp bố cục trước khi hiện khung
        await new Promise(giai_quyet => setTimeout(giai_quyet, 16));
        document.body.style.opacity = '1';
    },

    // Cập nhật ảnh bìa hiển thị và nền mờ popup
    dat_anh_bia(duong_dan) {
        const the_anh_bia = document.getElementById('bia-anh');
        const khung_anh_bia = document.getElementById('bia-vo-boc');
        if (!the_anh_bia) return;

        let anh_dich = (duong_dan && String(duong_dan).trim()) ? String(duong_dan).trim() : 'icons/icon128.png';
        if (anh_dich.toLowerCase().startsWith('http://')) {
            anh_dich = 'https://' + anh_dich.substring(7);
        }
        if (the_anh_bia.getAttribute('src') === anh_dich && the_anh_bia.complete && the_anh_bia.naturalWidth > 0) {
            the_anh_bia.classList.add('da-tai');
            if (khung_anh_bia) khung_anh_bia.classList.remove('dang-tai');
            return;
        }

        the_anh_bia.classList.remove('da-tai');
        if (khung_anh_bia) khung_anh_bia.classList.add('dang-tai');
        the_anh_bia.src = anh_dich;
        if (the_anh_bia.complete && the_anh_bia.naturalWidth > 0) {
            the_anh_bia.classList.add('da-tai');
            if (khung_anh_bia) khung_anh_bia.classList.remove('dang-tai');
        }
    },

    // Rút gọn tên phím mũi tên cho tooltip
    dinh_dang_phim_chu_thich(phim) {
        if (!phim) return '';
        const anh_xa_mui_ten = {
            ArrowLeft: '←',
            ArrowRight: '→',
            ArrowUp: '↑',
            ArrowDown: '↓'
        };
        return String(phim)
            .split('+')
            .map(phan => anh_xa_mui_ten[phan] || phan)
            .join('+');
    },

    // Bọc phím chú thích bằng nháy đơn tránh lồng ngoặc
    boc_phim_chu_thich(phim) {
        return `'${this.dinh_dang_phim_chu_thich(phim)}'`;
    },

    // Cập nhật tooltip phím tắt ở Trang chủ
    cap_nhat_chu_thich_phim_tat(phim_tat_truyen_vao = null) {
        const bat_phim_tat = cau_hinh ? giai_ma_co_hieu(cau_hinh.lay('bat_phim_tat', true), true) : true;
        const phim_tat = phim_tat_truyen_vao
            ? giai_ma_phim_tat(phim_tat_truyen_vao)
            : giai_ma_phim_tat(cau_hinh ? cau_hinh.lay('phim_tat_tuy_chinh', true) : null);

        const danh_sach_nut = [
            { id: 'nut-truoc-doan', nhan: 'Lùi lại một đoạn', khoa: 'truoc_doan', ngoac: 'tron' },
            { id: 'nut-tiep-doan', nhan: 'Chuyển đoạn tiếp theo', khoa: 'tiep_doan', ngoac: 'tron' },
            { id: 'nut-truoc', nhan: 'Chương trước', khoa: 'truoc_chuong', ngoac: 'vuong' },
            { id: 'nut-phat-lai', nhan: 'Đọc lại từ đầu', khoa: 'phat_lai', ngoac: 'vuong' },
            { id: 'nut-dung', nhan: 'Dừng hẳn', phim_co_dinh: 'Esc', ngoac: 'vuong' },
            { id: 'nut-tiep', nhan: 'Chương sau', khoa: 'tiep_chuong', ngoac: 'vuong' }
        ];

        for (const muc of danh_sach_nut) {
            const phan_tu_dom = document.getElementById(muc.id);
            if (!phan_tu_dom) continue;
            if (!bat_phim_tat) {
                phan_tu_dom.title = muc.nhan;
                continue;
            }
            const ky_hieu = this.dinh_dang_phim_chu_thich(muc.phim_co_dinh || phim_tat[muc.khoa]);
            const ky_hieu_boc = /[[\]]/.test(ky_hieu) ? `'${ky_hieu}'` : `[${ky_hieu}]`;
            phan_tu_dom.title = muc.ngoac === 'tron'
                ? `${muc.nhan} (${ky_hieu})`
                : `${muc.nhan}  ${ky_hieu_boc}`;
        }

        const nut_phat = document.getElementById('nut-phat');
        if (nut_phat && !this.thong_tin_tab_khac_dang_phat) {
            if (!bat_phim_tat) {
                nut_phat.title = 'Phát / tạm dừng';
            } else {
                const phim_phat = phim_tat.phat_tam_dung || 'K';
                const ky_hieu_phat = this.dinh_dang_phim_chu_thich(phim_phat);
                const ky_hieu_phat_boc = /[[\]]/.test(ky_hieu_phat) ? `'${ky_hieu_phat}'` : `[${ky_hieu_phat}]`;
                nut_phat.title = phim_phat === 'Space'
                    ? 'Phát / tạm dừng [Space]'
                    : `Phát / tạm dừng ${ky_hieu_phat_boc} hoặc [Space]`;
            }
        }

        const nhan_toc_do = document.querySelector('.nhan-toc-do');
        const thanh_toc_do = document.getElementById('toc-do-thanh-truot');
        const thanh_am_luong = document.getElementById('am-luong-thanh-truot');
        if (bat_phim_tat) {
            const tip_toc_do = `Tốc độ (giảm: ${this.boc_phim_chu_thich(phim_tat.toc_do_giam)} | tăng: ${this.boc_phim_chu_thich(phim_tat.toc_do_tang)})`;
            const tip_am_luong = `Âm lượng (giảm: ${this.boc_phim_chu_thich(phim_tat.am_luong_giam)} | tăng: ${this.boc_phim_chu_thich(phim_tat.am_luong_tang)})`;
            if (nhan_toc_do) nhan_toc_do.title = tip_toc_do;
            if (thanh_toc_do) thanh_toc_do.title = tip_toc_do;
            if (thanh_am_luong) thanh_am_luong.title = tip_am_luong;
        } else {
            if (nhan_toc_do) nhan_toc_do.removeAttribute('title');
            if (thanh_toc_do) thanh_toc_do.removeAttribute('title');
            if (thanh_am_luong) thanh_am_luong.removeAttribute('title');
        }
    },

    // Tạo chuỗi tooltip khi tab khác đang phát
    tao_chu_thich_tab_khoa(tab_dang_phat) {
        let chuoi_chu_thich = 'Đang có truyện khác đang phát...';
        const ten_truyen = tab_dang_phat ? (tab_dang_phat.ten_truyen) : '';
        const ten_chuong = tab_dang_phat ? (tab_dang_phat.ten_chuong) : '';
        if (ten_truyen) {
            chuoi_chu_thich = ten_chuong
                ? `${ten_truyen}: ${ten_chuong} đang phát...`
                : `${ten_truyen} đang phát...`;
        }
        return chuoi_chu_thich;
    },

    // Khóa nút phát khi tab khác đang giữ phiên
    ap_dung_giao_dien_khoa_tab(tab_dang_phat) {
        const nut_phat = document.getElementById('nut-phat');
        const the_bieu_tuong = document.getElementById('nut-phat-icon');
        const the_van_ban_nut = document.getElementById('nut-phat-van-ban');
        const the_cham_trang_thai = document.getElementById('trang-thai-dau-cham');
        const the_bieu_tuong_trang_thai = document.getElementById('trang-thai-icon');
        const the_chu_trang_thai = document.getElementById('trang-thai-van-ban');

        if (the_bieu_tuong) the_bieu_tuong.innerHTML = '<polygon points="5 3 19 12 5 21 5 3"/>';
        if (the_van_ban_nut) the_van_ban_nut.textContent = 'Nghe';
        if (nut_phat) {
            nut_phat.classList.remove('trang-thai-tam-dung', 'trang-thai-tiep-tuc');
            nut_phat.classList.add('trang-thai-nghe', 'tab-da-khoa');
            nut_phat.title = this.tao_chu_thich_tab_khoa(tab_dang_phat);
        }
        if (the_cham_trang_thai) the_cham_trang_thai.className = 'trang-thai-dau-cham da-khoa';
        if (the_bieu_tuong_trang_thai) the_bieu_tuong_trang_thai.className = '';
        if (the_chu_trang_thai) {
            the_chu_trang_thai.textContent = 'Khóa (tab khác đang phát)';
            the_chu_trang_thai.style.color = 'var(--van-ban-da-tat-tieng)';
        }
    },

    // Kiểm tra và áp dụng trạng thái khóa tab khác
    kiem_tra_khoa_tab_khac(tab_dang_phat) {
        if (this.la_tab_khac_dang_khoa(tab_dang_phat, this.id_tab_hien_tai)) {
            this.thong_tin_tab_khac_dang_phat = tab_dang_phat;
            this.ap_dung_giao_dien_khoa_tab(tab_dang_phat);
        } else {
            this.thong_tin_tab_khac_dang_phat = null;
            const nut_phat = document.getElementById('nut-phat');
            if (nut_phat) {
                nut_phat.classList.remove('tab-da-khoa');
            }
            this.cap_nhat_chu_thich_phim_tat();
            if (this.trang_thai_phat_hien_tai) {
                this.cap_nhat_trang_thai_phat(this.trang_thai_phat_hien_tai);
            }
        }
    },

    // Rút gọn tên giọng Web Speech API cho gọn
    rut_gon_ten_giong_web(ten_goc) {
        const goc = String(ten_goc || '').trim();
        if (!goc) return 'Mặc định';
        if (/ho[àa]i\s*my/i.test(goc)) return 'Hoài My (Nữ)';
        if (/nam\s*minh/i.test(goc)) return 'Nam Minh (Nam)';
        if (/(?:^|\b)(?:microsoft\s*)?an\b.*viet|mstts_v110_vivn_an|^microsoft\s+an(?:\s|$|-)/i.test(goc)) return 'An (Nam)';
        let ten = goc
            .replace(/ - Vietnamese \(Vietnam\)/i, '')
            .replace(/ \(Vietnam\)/i, '')
            .replace(/Microsoft /i, 'MS ')
            .replace(/Google /i, 'GG ');
        if (ten.length > 22) ten = ten.substring(0, 20) + '...';
        return ten;
    },

    // Sắp xếp giọng Web Speech ưu tiên tiếng Việt và A-Z
    xep_thu_tu_giong_web(danh_sach_giong) {
        if (!Array.isArray(danh_sach_giong)) return [];
        const la_tieng_viet = (gia_tri_muc) => {
            const ten = String(gia_tri_muc?.name || '');
            return Boolean(
                (gia_tri_muc?.lang && gia_tri_muc.lang.startsWith('vi')) ||
                /ho[àa]i\s*my|nam\s*minh|(?:^|\b)(?:microsoft\s*)?an\b.*viet|mstts_v110_vivn_an|^microsoft\s+an(?:\s|$|-)/i.test(ten)
            );
        };
        return [...danh_sach_giong].sort((a, muc_hai) => {
            const khac_biet = (la_tieng_viet(a) ? 0 : 1) - (la_tieng_viet(muc_hai) ? 0 : 1);
            if (khac_biet !== 0) return khac_biet;
            return this.rut_gon_ten_giong_web(a?.name).localeCompare(
                this.rut_gon_ten_giong_web(muc_hai?.name),
                'vi',
                { sensitivity: 'base', numeric: true }
            );
        });
    },

    // Mở trang GitHub chứa tệp kích hoạt giọng An
    tai_cong_cu_kich_hoat_giong() {
        const url_huong_dan = 'https://github.com/SpaceheroVN/DocTruyenSangTacViet/blob/main/Kich_hoat_giong_An.bat';
        try {
            window.open(url_huong_dan, '_blank', 'noopener,noreferrer');
            hien_thong_bao('Đã mở trang GitHub chứa công cụ kích hoạt giọng An!', 'info');
        } catch (bo_qua) {
            window.open(url_huong_dan, '_blank');
        }
    },

    // Cập nhật gợi ý khi thiếu gói giọng tiếng Việt
    cap_nhat_goi_y_giong_web(danh_sach_giong, la_web_giong_noi, la_du_lieu_tam = false) {
        const thanh_nhac = document.getElementById('canh-bao-thieu-giong-web');
        const chu_nhac = document.getElementById('noi-dung-thieu-giong-web');
        const hop_cai_dat = document.getElementById('khung-kich-hoat-giong-web');
        const mo_ta_cai_dat = document.getElementById('mo-ta-kich-hoat-giong-web');

        if (!la_web_giong_noi || la_du_lieu_tam || !Array.isArray(danh_sach_giong)) {
            if (thanh_nhac) thanh_nhac.style.display = 'none';
            if (hop_cai_dat) hop_cai_dat.style.display = 'none';
            return;
        }

        const co_hoai_my = danh_sach_giong.some(gia_tri_muc => /ho[àa]i\s*my/i.test(String(gia_tri_muc?.name || '')));
        const co_nam_minh = danh_sach_giong.some(gia_tri_muc => /nam\s*minh/i.test(String(gia_tri_muc?.name || '')));
        const co_an = danh_sach_giong.some(gia_tri_muc => /(?:^|\b)(?:microsoft\s*)?an\b.*viet|mstts_v110_vivn_an|^microsoft\s+an(?:\s|$|-)/i.test(String(gia_tri_muc?.name || '')));
        const la_trinh_duyet_nay = typeof navigator !== 'undefined' && /Edg\//i.test(navigator.userAgent || '');

        if (co_hoai_my && co_nam_minh && co_an) {
            if (thanh_nhac) thanh_nhac.style.display = 'none';
            if (hop_cai_dat) hop_cai_dat.style.display = 'none';
            return;
        }

        let van_ban_nhac = '';
        let mo_ta_day_du = '';
        if (!co_an && (!co_hoai_my || !co_nam_minh)) {
            van_ban_nhac = la_trinh_duyet_nay
                ? 'Thiếu giọng Việt · Mở GitHub tải công cụ kích hoạt'
                : 'Thiếu giọng Việt · Dùng Edge hoặc cài giọng An';
            mo_ta_day_du = la_trinh_duyet_nay
                ? 'Chưa có giọng An (gói tiếng Việt Windows) và Hoài My/Nam Minh Online.'
                : 'Chrome chưa hỗ trợ 2 giọng Online của Edge. Mở trang GitHub để tải công cụ cài giọng An offline cho Windows.';
        } else if (!co_an) {
            van_ban_nhac = 'Thiếu giọng An (Windows) · Mở GitHub tải công cụ kích hoạt';
            mo_ta_day_du = 'Máy chưa cài hoặc chưa mở khóa giọng Microsoft An offline trên Windows.';
        } else {
            van_ban_nhac = la_trinh_duyet_nay
                ? 'Chưa thấy Hoài My/Nam Minh Online · Kiểm tra mạng'
                : 'Thiếu Hoài My/Nam Minh (chỉ có trên Microsoft Edge)';
            mo_ta_day_du = la_trinh_duyet_nay
                ? '2 giọng Hoài My & Nam Minh Online cần kết nối mạng trên Microsoft Edge.'
                : '2 giọng Hoài My & Nam Minh do Microsoft Edge cấp miễn phí, trình duyệt khác chưa có.';
        }

        if (chu_nhac) chu_nhac.textContent = van_ban_nhac;
        if (thanh_nhac) thanh_nhac.style.display = 'flex';
        if (mo_ta_cai_dat) mo_ta_cai_dat.textContent = mo_ta_day_du;
        if (hop_cai_dat) hop_cai_dat.style.display = 'flex';
    },

    // Đồng bộ danh sách giọng theo công cụ
    cap_nhat_danh_sach_giong(ma_dong_co, chi_lam_moi_ui = false) {
        if (!cau_hinh || !cau_hinh.da_san_sang) {
            if (!this.dang_cho_di_tru_popup) {
                this.dang_cho_di_tru_popup = chuyen_doi_du_lieu_khoi_chay()
                    .then((kq) => (cau_hinh && !cau_hinh.da_san_sang ? cau_hinh.khoi_tao(kq) : null))
                    .catch(() => {})
                    .finally(() => {
                        this.dang_cho_di_tru_popup = null;
                        const dong_co_chuan = cau_hinh ? (cau_hinh.lay('may_doc', true) || 'web') : 'web';
                        this.cap_nhat_danh_sach_giong(dong_co_chuan, chi_lam_moi_ui);
                    });
            }
            return;
        }
        const the_chon = document.getElementById('giong-chon');
        const the_thong_tin = document.getElementById('thong-tin-giong');
        const the_chu_giong_tuy_chinh = document.getElementById('tuy-chinh-giong-van-ban');
        if (!the_chon) return;
        const gia_tri_cu = cau_hinh.lay('chi_so_giong', true);
        const co_chi_so_luu = gia_tri_cu !== undefined && gia_tri_cu !== null && gia_tri_cu !== '';

        const gan_chu_thich_giong = (nhan_giong_day_du) => {
            const gia_tri_chu_thich = (nhan_giong_day_du || '').trim() || 'Chưa rõ';
            if (the_thong_tin) the_thong_tin.title = gia_tri_chu_thich;
            if (the_chu_giong_tuy_chinh) the_chu_giong_tuy_chinh.title = gia_tri_chu_thich;
            const nut_kich_hoat = document.getElementById('tuy-chinh-giong-kich-hoat');
            if (nut_kich_hoat) nut_kich_hoat.title = gia_tri_chu_thich;
        };

        const tao_danh_sach_lua_chon = (cac_giong) => {
            const cac_muc = cac_giong.map((ten, chi_so) => ({ ten, chi_so }));
            cac_muc.sort((a, muc_hai) => {
                const a_tuy_chinh = a.ten.startsWith('Giọng tùy chỉnh (');
                const muc_hai_tuy_chinh = muc_hai.ten.startsWith('Giọng tùy chỉnh (');
                if (a_tuy_chinh !== muc_hai_tuy_chinh) return a_tuy_chinh ? -1 : 1;
                return a.ten.localeCompare(muc_hai.ten, 'vi', { sensitivity: 'base', numeric: true });
            });
            let chi_so_chon = co_chi_so_luu ? parseInt(gia_tri_cu, 10) : 0;
            if (!Number.isFinite(chi_so_chon)) chi_so_chon = 0;
            const ten_da_luu = cau_hinh.lay('ten_giong', true);
            if (ten_da_luu) {
                const muc_theo_ten = cac_muc.find(m => m.ten === ten_da_luu || m.ten.toLowerCase() === ten_da_luu.toLowerCase());
                if (muc_theo_ten) chi_so_chon = muc_theo_ten.chi_so;
            }
            const hop_le = chi_so_chon >= 0 && chi_so_chon < cac_giong.length;
            const can_dat_dau_danh_sach = !chi_lam_moi_ui && !ten_da_luu && !co_chi_so_luu && cac_muc[0] && cac_muc[0].chi_so !== 0;
            if (!hop_le || can_dat_dau_danh_sach) {
                chi_so_chon = cac_muc[0] ? cac_muc[0].chi_so : 0;
                if (!chi_lam_moi_ui) {
                    cau_hinh.dat('chi_so_giong', chi_so_chon, true, true);
                    cau_hinh.dat('ten_giong', cac_giong[chi_so_chon] || '', true, true);
                    this.gui_lenh('doi_giong_doc', { chi_so_giong: chi_so_chon, ten_giong: cac_giong[chi_so_chon] || '' });
                }
            } else if (!chi_lam_moi_ui && (!ten_da_luu || !cac_giong.includes(ten_da_luu)) && cac_giong[chi_so_chon]) {
                cau_hinh.dat('ten_giong', cac_giong[chi_so_chon], true, true);
            }
            the_chon.innerHTML = cac_muc.map(({ ten, chi_so }) => {
                const ten_an_toan = ten.replace(/[&<>"'`=\/]/g, chuoi_tam => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','/':'&#x2F;','`':'&#x60;','=':'&#x3D;'}[chuoi_tam]));
                return `<option value="${chi_so}" data-giong-ten="${ten_an_toan}" title="${ten_an_toan}" ${chi_so == chi_so_chon ? 'selected' : ''}>${ten_an_toan}</option>`;
            }).join('');
            the_chon.value = String(chi_so_chon);
            giao_dien_cai_dat.cap_nhat_giao_dien('giong-chon');
            const lua_chon_hien_tai = the_chon.options[the_chon.selectedIndex];
            const ten_giong = lua_chon_hien_tai ? lua_chon_hien_tai.text : (cac_giong[0] || 'Mặc định');
            const ten_giong_day_du = lua_chon_hien_tai
                ? (lua_chon_hien_tai.getAttribute('title') || lua_chon_hien_tai.getAttribute('data-giong-ten') || ten_giong)
                : ten_giong;
            if (the_thong_tin) the_thong_tin.textContent = ten_giong;
            if (the_chu_giong_tuy_chinh) the_chu_giong_tuy_chinh.textContent = ten_giong;
            gan_chu_thich_giong(ten_giong_day_du);
        };

        if (ma_dong_co === 'web' || !ma_dong_co) {
            if (!this.da_gan_su_kien_doi_giong_popup && typeof window !== 'undefined' && window.speechSynthesis) {
                this.da_gan_su_kien_doi_giong_popup = true;
                window.speechSynthesis.addEventListener('voiceschanged', () => {
                    if (!cau_hinh || !cau_hinh.da_san_sang) return;
                    const dong_co_hien_tai = cau_hinh.lay('may_doc', true) || 'web';
                    if (dong_co_hien_tai === 'web') this.cap_nhat_danh_sach_giong('web');
                });
            }

            const nap_giong_web = (danh_sach_giong, la_du_lieu_tam = false) => {
                if (!danh_sach_giong || danh_sach_giong.length === 0) {
                    this.cap_nhat_goi_y_giong_web([], true, false);
                    tao_danh_sach_lua_chon(['Giọng mặc định hệ thống']);
                    return;
                }
                const danh_sach_sap_xep = this.xep_thu_tu_giong_web(danh_sach_giong);
                const co_giong_tieng_viet = danh_sach_sap_xep.some(gia_tri_muc => gia_tri_muc.lang && gia_tri_muc.lang.startsWith('vi'));
                if (!la_du_lieu_tam && !co_giong_tieng_viet && !this.da_canh_bao_thieu_giong_web) {
                    this.da_canh_bao_thieu_giong_web = true;
                    hien_thong_bao('Chưa có giọng tiếng Việt. Hãy nhấn kích hoạt hoặc thêm API!', 'warning');
                }
                const ten_giong_luu = cau_hinh.lay('ten_giong', true);
                let chi_so_chon = co_chi_so_luu ? parseInt(gia_tri_cu, 10) : 0;
                if (!Number.isFinite(chi_so_chon)) chi_so_chon = 0;
                let da_khop_theo_ten = false;
                if (ten_giong_luu) {
                    const tim_theo_ten = danh_sach_sap_xep.find(gia_tri_muc => gia_tri_muc.name === ten_giong_luu || (gia_tri_muc.voiceURI && gia_tri_muc.voiceURI === ten_giong_luu) || gia_tri_muc.name.toLowerCase() === ten_giong_luu.toLowerCase());
                    if (tim_theo_ten) {
                        chi_so_chon = tim_theo_ten.chi_so;
                        da_khop_theo_ten = true;
                    }
                }
                const muc_hien_tai = danh_sach_sap_xep.find(gia_tri_muc => gia_tri_muc.chi_so == chi_so_chon);
                const can_tu_chon_viet = !chi_lam_moi_ui && !la_du_lieu_tam && !da_khop_theo_ten && (!muc_hien_tai || (!ten_giong_luu && !(muc_hien_tai.lang && muc_hien_tai.lang.toLowerCase().startsWith('vi'))));
                if (can_tu_chon_viet) {
                    const giong_viet_uu_tien = danh_sach_sap_xep.find(gia_tri_muc => gia_tri_muc.lang && gia_tri_muc.lang.toLowerCase().startsWith('vi') && (gia_tri_muc.name.includes('Online') || gia_tri_muc.name.includes('Natural')))
                        || danh_sach_sap_xep.find(gia_tri_muc => gia_tri_muc.lang && gia_tri_muc.lang.toLowerCase().startsWith('vi'));
                    if (giong_viet_uu_tien) {
                        chi_so_chon = giong_viet_uu_tien.chi_so;
                        cau_hinh.dat('chi_so_giong', chi_so_chon, true, true);
                        cau_hinh.dat('ten_giong', giong_viet_uu_tien.name, true, true);
                        this.gui_lenh('doi_giong_doc', { chi_so_giong: chi_so_chon, ten_giong: giong_viet_uu_tien.name });
                    } else if (!muc_hien_tai) {
                        chi_so_chon = danh_sach_sap_xep[0] ? danh_sach_sap_xep[0].chi_so : 0;
                    }
                }
                the_chon.innerHTML = danh_sach_sap_xep.map(gia_tri_muc => {
                    const ten = this.rut_gon_ten_giong_web(gia_tri_muc.name);
                    const thoat_html = (chuoi_tam) => String(chuoi_tam || '').replace(/[&<>"'`=\/]/g, muc_ba => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','/':'&#x2F;','`':'&#x60;','=':'&#x3D;'}[muc_ba]));
                    const ten_an_toan = thoat_html(ten);
                    const chi_so_an_toan = String(gia_tri_muc.chi_so).replace(/[^0-9]/g, '');
                    const ten_goc_an_toan = thoat_html(gia_tri_muc.name || '');
                    const la_ms_viet = ten === 'Hoài My (Nữ)' || ten === 'Nam Minh (Nam)' || ten === 'An (Nam)';
                    const chu_thich_an_toan = la_ms_viet ? ten_an_toan : (ten_goc_an_toan || ten_an_toan || 'Chưa rõ');
                    return `<option value="${chi_so_an_toan}" data-giong-ten="${ten_goc_an_toan}" title="${chu_thich_an_toan}" ${chi_so_an_toan == chi_so_chon ? 'selected' : ''}>${ten_an_toan}</option>`;
                }).join('');
                the_chon.value = String(chi_so_chon);
                giao_dien_cai_dat.cap_nhat_giao_dien('giong-chon');
                const lua_chon_hien_tai = the_chon.options[the_chon.selectedIndex];
                const ten_giong = lua_chon_hien_tai ? lua_chon_hien_tai.text : 'Mặc định';
                const ten_giong_day_du = lua_chon_hien_tai
                    ? (lua_chon_hien_tai.getAttribute('title') || lua_chon_hien_tai.getAttribute('data-giong-ten') || ten_giong)
                    : ten_giong;
                if (the_thong_tin) the_thong_tin.textContent = ten_giong;
                if (the_chu_giong_tuy_chinh) the_chu_giong_tuy_chinh.textContent = ten_giong;
                gan_chu_thich_giong(ten_giong_day_du);
                this.cap_nhat_goi_y_giong_web(danh_sach_sap_xep, true, la_du_lieu_tam);
            };

            if (this.id_tab_hien_tai) {
                chrome.tabs.sendMessage(this.id_tab_hien_tai, { hanh_dong: 'lay_giong_doc' }, phan_hoi => {
                    if (chrome.runtime.lastError || !phan_hoi || !phan_hoi.voices) {
                        this.nap_giong_web_fallback(nap_giong_web);
                    } else {
                        nap_giong_web(phan_hoi.voices);
                    }
                });
            } else {
                chrome.tabs.query({ url: '*://*.sangtacviet.com/*' }, tabs => {
                    const tab_stv = (tabs && tabs.length > 0) ? tabs[0] : null;
                    if (tab_stv && tab_stv.id) {
                        chrome.tabs.sendMessage(tab_stv.id, { hanh_dong: 'lay_giong_doc' }, phan_hoi => {
                            if (!chrome.runtime.lastError && phan_hoi && phan_hoi.voices && phan_hoi.voices.length > 0) {
                                nap_giong_web(phan_hoi.voices);
                                return;
                            }
                            this.nap_giong_web_fallback(nap_giong_web);
                        });
                    } else {
                        this.nap_giong_web_fallback(nap_giong_web);
                    }
                });
            }
        } else {
            this.cap_nhat_goi_y_giong_web([], false);
            const cac_dong_co = cau_hinh.lay('cong_cu_tuy_chinh', false) || [];
            const dong_co = cac_dong_co.find(e => String(e.id) === String(ma_dong_co));
            const loai_dong_co = (dong_co?.type || ma_dong_co.split('_')[0] || '').toLowerCase();
            const bang_giong_mac_dinh = {
                azure: ['Hoài My (Nữ)', 'Nam Minh (Nam)'],
                gcp: ['Neural2 A (Nữ)', 'Neural2 D (Nam)', 'Standard A (Nữ)', 'Standard B (Nam)', 'Standard C (Nữ)', 'Standard D (Nam)', 'Wavenet A (Nữ)', 'Wavenet B (Nam)', 'Wavenet C (Nữ)', 'Wavenet D (Nam)'],
                gemini: ['Aoede (Nữ)', 'Charon (Nam)', 'Fenrir (Nam)', 'Kore (Nữ)', 'Leda (Nữ)', 'Orus (Nam)', 'Puck (Nam)', 'Zephyr (Nữ)'],
                zalo: ['Miền Bắc (Nam)', 'Miền Bắc 1 (Nữ)', 'Miền Bắc 2 (Nữ)', 'Miền Nam (Nam)', 'Miền Nam 1 (Nữ)', 'Miền Nam 2 (Nữ)'],
                vnpt: ['Miền Bắc (Nam)', 'Miền Bắc (Nữ)', 'Miền Nam (Nam)', 'Miền Nam (Nữ)', 'Miền Trung (Nữ)'],
                cartesia: ['Bao (Nam)', 'Hai (Nam)', 'Huong (Nữ)', 'Ngoc (Nữ)', 'Tram (Nữ)'],
                viettel: ['Diễm My (Nữ)', 'Mai Ngọc (Nữ)', 'Phương Ly (Nữ)', 'Phương Trang (Nữ)', 'Quỳnh Anh (Nữ)', 'Thanh Hà (Nữ)', 'Thanh Tùng (Nam)', 'Thảo Chi (Nữ)', 'Thùy Dung (Nữ)'],
                vieneu: ['Mai Anh (mặc định)']
            };
            const bang_id_mac_dinh = {
                gemini: ['Aoede', 'Charon', 'Fenrir', 'Kore', 'Leda', 'Orus', 'Puck', 'Zephyr'],
                zalo: ['4', '2', '5', '3', '1', '6'],
                cartesia: ['4aed132b-81d7-4afb-b0a5-487ca91a37a4', '311de63c-7fb4-4a21-b920-a006550b3c98', 'b1ef4710-125e-4304-923e-ec243fbe0f9c', '097283b8-f785-42e2-bbf0-83738e0be65a', '882d4b0b-d812-4252-8cd4-fbe25cb09f61'],
                vieneu: ['Mai Anh']
            };

            if (dong_co && Array.isArray(dong_co.voices) && dong_co.voices.length > 0) {
                const mang_giong = dong_co.voices.map((g) => (typeof g === 'object' ? (g.ten || g.name || g.id || 'Mặc định') : String(g)));
                tao_danh_sach_lua_chon(mang_giong);
            } else if (bang_giong_mac_dinh[loai_dong_co]) {
                let mang_giong = [...bang_giong_mac_dinh[loai_dong_co]];
                const ma_rieng = dong_co && dong_co.ma_giong ? String(dong_co.ma_giong).trim() : '';
                if (ma_rieng) {
                    const danh_sach_id_con = bang_id_mac_dinh[loai_dong_co] || [];
                    mang_giong = mang_giong.filter((bo_qua, chi_so_muc) => danh_sach_id_con[chi_so_muc] !== ma_rieng);
                    if (loai_dong_co === 'cartesia') mang_giong = [`Giọng tùy chỉnh (${ma_rieng})`];
                    else mang_giong.unshift(`Giọng tùy chỉnh (${ma_rieng})`);
                }
                tao_danh_sach_lua_chon(mang_giong);
            } else if (ma_dong_co.startsWith('khac_')) {
                const danh_sach_ten_giong = Array.from({ length: 10 }, (bo_qua, i) => `Giọng đọc ${i + 1}`);
                tao_danh_sach_lua_chon(danh_sach_ten_giong);
            } else {
                const ma_rieng = dong_co && dong_co.ma_giong ? String(dong_co.ma_giong).trim() : '';
                tao_danh_sach_lua_chon(ma_rieng ? [`Giọng tùy chỉnh (${ma_rieng})`] : ['Mặc định']);
            }
        }
    },

    // Nạp danh sách giọng Web Speech khi gọi trực tiếp
    nap_giong_web_fallback(nap_giong_web) {
        const giong_cuc_bo = (typeof window !== 'undefined' && window.speechSynthesis) ? window.speechSynthesis.getVoices().map((gia_tri_muc, i) => ({ name: gia_tri_muc.name, lang: gia_tri_muc.lang, chi_so: i })) : [];
        const giong_cuc_bo_viet = giong_cuc_bo.filter(gia_tri_muc => gia_tri_muc.lang && gia_tri_muc.lang.startsWith('vi'));
        if (giong_cuc_bo_viet.length > 0) {
            const ten_luu = cau_hinh.lay('ten_giong', true);
            const chi_so_luu = parseInt(cau_hinh.lay('chi_so_giong', true), 10);
            const muc_da_chon = (ten_luu
                ? giong_cuc_bo.find(g => g.name === ten_luu || (g.name || '').toLowerCase() === ten_luu.toLowerCase())
                : null)
                || (Number.isInteger(chi_so_luu) ? giong_cuc_bo.find(g => g.chi_so === chi_so_luu) : null);
            if (muc_da_chon && !giong_cuc_bo_viet.some(g => g.chi_so === muc_da_chon.chi_so)) {
                giong_cuc_bo_viet.push(muc_da_chon);
            }
            nap_giong_web(giong_cuc_bo_viet, false);
        } else if (giong_cuc_bo.length > 0) {
            nap_giong_web(giong_cuc_bo, false);
        } else {
            const ten_luu = cau_hinh.lay('ten_giong', true);
            const chi_so_luu = parseInt(cau_hinh.lay('chi_so_giong', true), 10) || 0;
            if (ten_luu) {
                nap_giong_web([{ name: ten_luu, lang: 'vi-VN', chi_so: chi_so_luu }], true);
            } else {
                nap_giong_web([{ name: 'Hoài My (Nữ)', lang: 'vi-VN', chi_so: 0 }], true);
            }
        }
    },

    // === Đồng bộ động cơ và lệnh trang ===

    bat_dau_tai_som() {
        if (this.du_lieu_tai_som_tam) return this.du_lieu_tai_som_tam;
        if (typeof chrome === 'undefined' || !chrome.tabs || !chrome.tabs.query) return null;

        // Tải trước thông tin tab và chương khi mở
        let cho_thong_tin = null;
        let id_tab_cho = null;

        const cho_tab = new Promise((giai_quyet) => {
            try {
                chrome.tabs.query({ active: true, currentWindow: true }, (danh_sach_tab) => {
                    void chrome.runtime?.lastError;
                    const tab_hien_tai = Array.isArray(danh_sach_tab) ? danh_sach_tab[0] : null;
                    if (tab_hien_tai && tab_hien_tai.url && tab_hien_tai.url.includes('sangtacviet.com')) {
                        try {
                            const duong_dan = new URL(tab_hien_tai.url).pathname;
                            const phan_doan = duong_dan.split('/').filter(Boolean);
                            if (phan_doan[0] === 'truyen' && phan_doan.length >= 5) {
                                // Mở sẵn khung phát khi đang ở trang chương
                                this.dat_che_do_trinh_phat(true);
                            }
                        } catch (bo_qua) {
                            // Bỏ qua nếu URL không hợp lệ
                        }
                        if (tab_hien_tai.id && chrome.tabs.sendMessage) {
                            id_tab_cho = tab_hien_tai.id;
                            cho_thong_tin = new Promise((xong_tin) => {
                                chrome.tabs.sendMessage(tab_hien_tai.id, { hanh_dong: 'lay_thong_tin' }, (phan_hoi) => {
                                    const loi_ket_noi = Boolean(chrome.runtime?.lastError);
                                    xong_tin({ phan_hoi: loi_ket_noi ? null : phan_hoi, loi_ket_noi });
                                });
                            });
                        }
                    }
                    giai_quyet(tab_hien_tai);
                });
            } catch (bo_qua) {
                giai_quyet(null);
            }
        });

        this.du_lieu_tai_som_tam = {
            cho_tab,
            lay_thong_tin(id_tab) {
                if (!cho_thong_tin || id_tab !== id_tab_cho) return null;
                const ket_qua = cho_thong_tin;
                cho_thong_tin = null;
                return ket_qua;
            }
        };
        return this.du_lieu_tai_som_tam;
    },

    // Bật hoặc tắt chế độ trình phát thu gọn
    dat_che_do_trinh_phat(kich_hoat) {
        this.cho_phep_che_do_trinh_phat = Boolean(kich_hoat);
        this.dong_bo_lop_che_do_trinh_phat();
    },

    // Đồng bộ lớp CSS chế độ trình phát trên popup
    dong_bo_lop_che_do_trinh_phat() {
        if (typeof document === 'undefined') return;
        const khung_chinh = typeof document.getElementById === 'function'
            ? document.getElementById('bang-chinh')
            : null;
        const dang_o_tab_chinh = !(khung_chinh && khung_chinh.classList && typeof khung_chinh.classList.contains === 'function')
            || khung_chinh.classList.contains('hoat-dong');
        const trang_thai = Boolean(this.cho_phep_che_do_trinh_phat && dang_o_tab_chinh);
        for (const phan_tu of [document.documentElement, document.body]) {
            const danh_sach_lop = phan_tu && phan_tu.classList;
            if (!danh_sach_lop) continue;
            if (typeof danh_sach_lop.toggle === 'function') {
                danh_sach_lop.toggle('che-do-trinh-phat', trang_thai);
            } else if (trang_thai && typeof danh_sach_lop.add === 'function') {
                danh_sach_lop.add('che-do-trinh-phat');
            } else if (!trang_thai && typeof danh_sach_lop.remove === 'function') {
                danh_sach_lop.remove('che-do-trinh-phat');
            }
        }
    },

    // Ẩn hoặc hiện cụm điều khiển phát nhạc
    dat_hien_thi_dieu_khien(kich_hoat) {
        const hien_thi = Boolean(kich_hoat);
        const khung_dieu_khien = document.querySelector('.dieu-khien');
        if (khung_dieu_khien) khung_dieu_khien.style.display = hien_thi ? 'flex' : 'none';
        const thanh_trang_thai = document.querySelector('.trang-thai-thanh');
        if (thanh_trang_thai) thanh_trang_thai.style.display = hien_thi ? 'flex' : 'none';
        this.dat_che_do_trinh_phat(hien_thi);
    },

    // Hỏi trạng thái phát hiện tại từ tab truyện
    async yeu_cau_trang_thai_ban_dau(la_tu_xa = false) {
        const dong_co_hien_tai = cau_hinh.lay('may_doc', true) || 'web';
        this.cap_nhat_danh_sach_giong(dong_co_hien_tai);

        if (!this.id_tab_hien_tai) {
            this.du_lieu_tai_som_tam = null;
            this.dat_che_do_trinh_phat(false);
            return false;
        }
        const du_lieu_som = la_tu_xa ? null : this.du_lieu_tai_som_tam;
        if (!la_tu_xa) this.du_lieu_tai_som_tam = null;
        const cho_ket_qua = (du_lieu_som && du_lieu_som.lay_thong_tin
            ? du_lieu_som.lay_thong_tin(this.id_tab_hien_tai)
            : null) || new Promise((giai_quyet) => {
            chrome.tabs.sendMessage(this.id_tab_hien_tai, { hanh_dong: 'lay_thong_tin' }, (phan_hoi) => {
                const loi_ket_noi = Boolean(chrome.runtime.lastError);
                giai_quyet({ phan_hoi: loi_ket_noi ? null : phan_hoi, loi_ket_noi });
            });
        });

        const ket_qua = await cho_ket_qua;
        if (ket_qua && ket_qua.loi_ket_noi) {
            if (!la_tu_xa) {
                hien_thong_bao('Không thể kết nối đến trang', 'warning');
                this.dat_che_do_trinh_phat(false);
            }
            return false;
        }
        if (ket_qua && ket_qua.phan_hoi) {
            const phan_hoi = ket_qua.phan_hoi;
            if (la_tu_xa) {
                const co_truyen = Boolean(phan_hoi.truyen_tieu_de || phan_hoi.ten_truyen);
                const dang_hoat_dong = Boolean(
                    phan_hoi.la_dang_phat || phan_hoi.dang_phat || phan_hoi.la_tam_dung || phan_hoi.dang_tam_dung
                );
                if (!co_truyen || !dang_hoat_dong) return false;
            }
            this.cap_nhat_thong_tin_truyen(phan_hoi);
            return true;
        }
        if (!la_tu_xa) this.dat_che_do_trinh_phat(false);
        return false;
    },

    // Gửi thông điệp điều khiển tới content script tab
    gui_lenh(hanh_dong, tham_so_them = {}, phan_hoi_goi_lai = null) {
        if (!this.id_tab_hien_tai) return;
        chrome.tabs.sendMessage(this.id_tab_hien_tai, { hanh_dong: hanh_dong, ...tham_so_them }, (ket_qua_phan_hoi) => {
            if (chrome.runtime.lastError) {  }
            if (typeof phan_hoi_goi_lai === 'function') phan_hoi_goi_lai(ket_qua_phan_hoi);
        });
    },

    // Cập nhật thanh tiến trình khi chuyển đoạn
    cap_nhat_thanh_tien_do_doan(buoc_nhay, lenh) {
        const the_nhap = document.getElementById('tien-do-nhap-lieu');
        const the_tong_so = document.getElementById('tien-do-tong');
        if (the_nhap && the_tong_so) {
            const hien_tai = parseInt(the_nhap.value, 10) || 0;
            const tong_so = parseInt(the_tong_so.textContent, 10) || 0;
            const hop_le = buoc_nhay > 0 ? hien_tai < tong_so : hien_tai > 1;
            if (hop_le) {
                const gia_tri_moi = hien_tai + buoc_nhay;
                the_nhap.value = gia_tri_moi;
                const thanh_dien = document.getElementById('tien-do-thanh-lap-day');
                const the_phan_tram = document.getElementById('tien-do-phan-tram');
                if (thanh_dien && tong_so > 0) {
                    const ty_le = Math.min(1, Math.max(0, gia_tri_moi / tong_so));
                    thanh_dien.style.width = '100%';
                    thanh_dien.style.transformOrigin = 'left';
                    thanh_dien.style.transform = `scaleX(${ty_le})`;
                    if (the_phan_tram) the_phan_tram.textContent = Math.round(ty_le * 100) + '%';
                }
            }
        }
        this.gui_lenh(lenh);
    },

    // --- Huy hiệu động cơ và trạng thái phát ---

    khoi_tao_chuyen_nhanh_dong_co() {
        const the_huy_hieu = document.getElementById('tts-huy-hieu');
        const trinh_don = document.getElementById('tts-nhanh-trinh-don');
        if (!the_huy_hieu || !trinh_don) return;

        const dong_trinh_don = () => {
            trinh_don.classList.remove('hien');
            the_huy_hieu.classList.remove('hoat-dong');
            the_huy_hieu.setAttribute('aria-expanded', 'false');
        };
        this.dong_trinh_don_nhanh_dong_co = dong_trinh_don;

        const mo_trinh_don = () => {
            const the_chon_dong_co = document.getElementById('cong-cu-chon');
            if (!the_chon_dong_co) return;
            document.querySelectorAll('.tuy-chinh-chon-danh-sach-tha.hien').forEach(d => {
                if (d !== trinh_don) giao_dien_cai_dat.dat_trang_thai_danh_sach_chon(d, false);
            });

            const gia_tri_hien_tai = this.dong_co_hien_tai_giao_dien || cau_hinh.lay('may_doc', true) || 'web';
            const mang_dong_co = cau_hinh.lay('cong_cu_tuy_chinh', false) || [];
            const dang_tam_web = the_huy_hieu.textContent === 'Web tạm';

            trinh_don.innerHTML = '';
            if (dang_tam_web) {
                const tieu_de = document.createElement('div');
                tieu_de.className = 'tuy-chinh-nhom-tuy-chon';
                tieu_de.style.paddingTop = '4px';
                tieu_de.textContent = 'Đang dùng Web tạm · Đổi nguồn';
                trinh_don.appendChild(tieu_de);
            }

            Array.from(the_chon_dong_co.options).forEach(phan_tu_chon => {
                const muc = document.createElement('div');
                muc.className = 'tuy-chinh-tuy-chon tts-nhanh-muc';
                if (phan_tu_chon.value === gia_tri_hien_tai && !(dang_tam_web && phan_tu_chon.value !== 'web')) {
                    muc.classList.add('da-chon');
                }
                const nhan_goc = phan_tu_chon.textContent || phan_tu_chon.value;
                const ten_hien_thi = phan_tu_chon.value === 'web'
                    ? 'Web Speech API'
                    : String(nhan_goc).replace(/\s+-\s+Tạm giới hạn$/i, '');
                const nhan_ten = document.createElement('span');
                nhan_ten.className = 'tts-nhanh-ten';
                nhan_ten.textContent = ten_hien_thi;
                muc.title = ten_hien_thi;
                muc.appendChild(nhan_ten);

                const dong_co_muc = mang_dong_co.find(d => d.id === phan_tu_chon.value);
                if (dong_co_muc && dong_co_muc.da_vuot_han_muc) {
                    const nhan = document.createElement('span');
                    nhan.className = 'tts-nhanh-the-loi';
                    nhan.textContent = 'Tạm giới hạn';
                    muc.appendChild(nhan);
                } else if (phan_tu_chon.value === 'web') {
                    const nhan = document.createElement('span');
                    nhan.className = 'tts-nhanh-the-tot';
                    nhan.textContent = 'Ổn định';
                    muc.appendChild(nhan);
                }

                muc.addEventListener('click', (e) => {
                    e.stopPropagation();
                    dong_trinh_don();
                    the_chon_dong_co.value = phan_tu_chon.value;
                    the_chon_dong_co.dispatchEvent(new Event('change'));
                });
                trinh_don.appendChild(muc);
            });

            const thanh_cha = trinh_don.parentElement;
            if (thanh_cha) {
                const gioi_han_trai = Math.max(0, thanh_cha.clientWidth - trinh_don.offsetWidth);
                trinh_don.style.left = `${Math.max(0, Math.min(the_huy_hieu.offsetLeft, gioi_han_trai))}px`;
                void trinh_don.offsetWidth;
            }
            trinh_don.classList.add('hien');
            the_huy_hieu.classList.add('hoat-dong');
            the_huy_hieu.setAttribute('aria-expanded', 'true');
        };

        this.lam_moi_trinh_don_nhanh_dong_co = () => {
            if (trinh_don.classList.contains('hien')) mo_trinh_don();
        };

        the_huy_hieu.addEventListener('click', (e) => {
            e.stopPropagation();
            if (trinh_don.classList.contains('hien')) dong_trinh_don();
            else mo_trinh_don();
        });

        document.addEventListener('click', (e) => {
            if ((trinh_don.classList.contains('hien') || the_huy_hieu.classList.contains('hoat-dong'))
                && !trinh_don.contains(e.target) && !the_huy_hieu.contains(e.target)) {
                dong_trinh_don();
            }
        });

        // Đóng danh sách nguồn nhanh khi nhấn Esc
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && (trinh_don.classList.contains('hien') || the_huy_hieu.classList.contains('hoat-dong'))) {
                e.preventDefault();
                e.stopPropagation();
                dong_trinh_don();
            }
        });
    },

    // Cập nhật UI nguồn đọc và thanh điều chỉnh
    cap_nhat_giao_dien_cong_cu(id_dong_co, bo_qua_gui_am_luong = false, chi_lam_moi_ui = false) {
        if (!id_dong_co) return;
        this.dong_co_hien_tai_giao_dien = id_dong_co;

        const the_huy_hieu = document.getElementById('tts-huy-hieu');
        const the_dong_co_chan_trang = document.getElementById('chan-trang-cong-cu');
        const nut_kich_hoat_giong = document.getElementById('tuy-chinh-giong-kich-hoat');
        
        let ten_dong_co = 'Web Speech API';
        let co_danh_sach_giong = true;

        if (id_dong_co === 'web') {
            ten_dong_co = 'Web Speech';
            if (the_dong_co_chan_trang) the_dong_co_chan_trang.textContent = 'Web Speech API';
        } else {
            const cac_dong_co_tuy_chinh = cau_hinh.lay('cong_cu_tuy_chinh', false) || [];
            const dong_co_khop = cac_dong_co_tuy_chinh.find(e => e.id === id_dong_co);
            const bang_ten_mac_dinh = {
                azure: 'Azure TTS',
                gcp: 'GCP TTS',
                gemini: 'Gemini TTS',
                zalo: 'Zalo AI TTS',
                vnpt: 'VNPT SmartVoice',
                cartesia: 'Cartesia AI',
                viettel: 'Viettel AI TTS',
                vieneu: 'VieNeu-TTS'
            };
            const loai_tu_id = (id_dong_co.split('_')[0] || '').toLowerCase();
            if (dong_co_khop) {
                ten_dong_co = dong_co_khop.name;
            } else if (bang_ten_mac_dinh[loai_tu_id]) {
                ten_dong_co = bang_ten_mac_dinh[loai_tu_id];
            } else {
                ten_dong_co = 'Custom TTS';
            }
            if (the_dong_co_chan_trang) the_dong_co_chan_trang.textContent = ten_dong_co;

            const ho_tro_giong = Boolean(dong_co_khop) || Boolean(bang_ten_mac_dinh[loai_tu_id]) || id_dong_co.startsWith('khac_');
            if (!ho_tro_giong && id_dong_co !== 'web') {
                co_danh_sach_giong = false;
            }
        }

        const tt_hien_tai = this.trang_thai_phat_hien_tai;
        const dang_web_tam = Boolean(
            tt_hien_tai && tt_hien_tai.tam_du_phong_web &&
            ((tt_hien_tai.dang_phat ?? tt_hien_tai.la_dang_phat) || (tt_hien_tai.dang_dem ?? tt_hien_tai.dang_nap_dem))
        );
        const may_luu_hien_tai = (cau_hinh && cau_hinh.lay('may_doc', true)) || 'web';
        if (the_huy_hieu) {
            the_huy_hieu.textContent = (chi_lam_moi_ui && dang_web_tam && id_dong_co === may_luu_hien_tai)
                ? 'Web tạm'
                : ten_dong_co;
        }

        if (nut_kich_hoat_giong && nut_kich_hoat_giong.parentElement) {
            nut_kich_hoat_giong.parentElement.style.display = co_danh_sach_giong ? 'block' : 'none';
            const hang_tuy_chon = nut_kich_hoat_giong.parentElement.parentElement;
            if (hang_tuy_chon && hang_tuy_chon.classList.contains('tuy-chon-hang')) {
                hang_tuy_chon.style.justifyContent = co_danh_sach_giong ? 'flex-start' : 'flex-end';
            }
        }

        const the_chon_dong_co = document.getElementById('cong-cu-chon');
        if (the_chon_dong_co && Array.from(the_chon_dong_co.options).some(o => String(o.value) === String(id_dong_co))
            && the_chon_dong_co.value !== id_dong_co) {
            the_chon_dong_co.value = id_dong_co;
            if (giao_dien_cai_dat && typeof giao_dien_cai_dat.cap_nhat_giao_dien === 'function') {
                giao_dien_cai_dat.cap_nhat_giao_dien('cong-cu-chon');
            }
        }

        const thanh_truot_am_luong = document.getElementById('am-luong-thanh-truot');
        if (thanh_truot_am_luong) {
            const am_luong_toi_da = (id_dong_co === 'web' || id_dong_co === 'auto') ? 1.0 : 2.0;
            const am_luong_luu = parseFloat(cau_hinh?.lay('am_luong', true));
            const gia_tri_hien_tai = Number.isFinite(am_luong_luu)
                ? am_luong_luu
                : (parseFloat(thanh_truot_am_luong.value) || 1.0);
            thanh_truot_am_luong.max = am_luong_toi_da;
            const the_gia_tri = document.getElementById('am-luong-gia-tri');
            if (gia_tri_hien_tai > am_luong_toi_da) {
                thanh_truot_am_luong.value = am_luong_toi_da;
                if (the_gia_tri) the_gia_tri.textContent = Math.round(am_luong_toi_da * 100) + '%';
                giao_dien_cai_dat?.cap_nhat_bieu_tuong_am_luong?.(am_luong_toi_da);
                if (cau_hinh) cau_hinh.dat('am_luong', am_luong_toi_da, true, true);
                if (!bo_qua_gui_am_luong) {
                    this.gui_lenh('cap_nhat_cai_dat', { am_luong: am_luong_toi_da });
                }
            } else {
                thanh_truot_am_luong.value = String(gia_tri_hien_tai);
                if (the_gia_tri) the_gia_tri.textContent = Math.round(gia_tri_hien_tai * 100) + '%';
                giao_dien_cai_dat?.cap_nhat_bieu_tuong_am_luong?.(gia_tri_hien_tai);
            }
            if (giao_dien_cai_dat && typeof giao_dien_cai_dat.cap_nhat_giao_dien === 'function') {
                giao_dien_cai_dat.cap_nhat_giao_dien('am-luong-thanh-truot');
            }
        }

        this.cap_nhat_danh_sach_giong(id_dong_co, chi_lam_moi_ui);
    },

    // Hiện ngay trạng thái đang tải khi đổi nguồn ngoài
    hien_trang_thai_dang_tai_nguon_moi(id_dong_co) {
        if (id_dong_co && id_dong_co !== this.dong_co_hien_tai_giao_dien) {
            this.cap_nhat_giao_dien_cong_cu(id_dong_co, true);
        }
        const the_bieu_tuong = document.getElementById('nut-phat-icon');
        const the_van_ban_nut = document.getElementById('nut-phat-van-ban');
        const the_cham_trang_thai = document.getElementById('trang-thai-dau-cham');
        const the_chu_trang_thai = document.getElementById('trang-thai-van-ban');
        const nut_phat = document.getElementById('nut-phat');
        if (the_bieu_tuong) the_bieu_tuong.innerHTML = '<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>';
        if (the_van_ban_nut) the_van_ban_nut.textContent = 'Tạm dừng';
        if (nut_phat) {
            nut_phat.classList.remove('trang-thai-nghe', 'trang-thai-tiep-tuc');
            nut_phat.classList.add('trang-thai-tam-dung');
        }
        if (the_cham_trang_thai) the_cham_trang_thai.className = 'trang-thai-dau-cham dang-tai';
        if (the_chu_trang_thai) {
            the_chu_trang_thai.textContent = 'Đang tải audio...';
            the_chu_trang_thai.style.color = 'var(--canh-bao)';
        }
    },

    // === Giao diện phát và thông tin truyện ===

    cap_nhat_trang_thai_phat(trang_thai) {
        if (!trang_thai) return;
        this.trang_thai_phat_hien_tai = trang_thai;

        const ten_truyen_moi = (trang_thai.truyen_tieu_de || trang_thai.ten_truyen || '').trim();
        const ten_chuong_moi = (trang_thai.chuong_tieu_de || trang_thai.ten_chuong || '').trim();
        const duong_dan_moi = (trang_thai.trang_url || trang_thai.duong_dan_trang || '').trim();
        if (ten_chuong_moi && this.thong_tin_truyen_hien_tai) {
            const chuong_cu = (this.thong_tin_truyen_hien_tai.chuong_tieu_de || this.thong_tin_truyen_hien_tai.ten_chuong || '').trim();
            if (chuong_cu !== ten_chuong_moi) {
                this.thong_tin_truyen_hien_tai.chuong_tieu_de = ten_chuong_moi;
                this.thong_tin_truyen_hien_tai.ten_chuong = ten_chuong_moi;
                const the_chuong = document.getElementById('hien-tai-chuong');
                if (the_chuong) {
                    the_chuong.style.display = 'block';
                    the_chuong.textContent = ten_chuong_moi;
                    the_chuong.title = ten_chuong_moi;
                }
            }
        }
        if (duong_dan_moi && this.thong_tin_truyen_hien_tai) {
            this.thong_tin_truyen_hien_tai.trang_url = duong_dan_moi;
            this.thong_tin_truyen_hien_tai.duong_dan_trang = duong_dan_moi;
        }
        if (ten_truyen_moi && this.thong_tin_truyen_hien_tai) {
            const truyen_cu = (this.thong_tin_truyen_hien_tai.truyen_tieu_de || this.thong_tin_truyen_hien_tai.ten_truyen || '').trim();
            if (truyen_cu && truyen_cu !== ten_truyen_moi) {
                this.yeu_cau_trang_thai_ban_dau(false);
            }
        }

        const cong_cu = trang_thai.cong_cu;
        const may_luu = (typeof cau_hinh !== 'undefined' && cau_hinh && cau_hinh.lay('may_doc', true)) || 'web';
        if (cong_cu && cong_cu === may_luu && !trang_thai.tam_du_phong_web) {
            this.thoi_diem_doi_dong_co_tay = 0;
        }
        const vua_doi_thu_cong = this.thoi_diem_doi_dong_co_tay && (Date.now() - this.thoi_diem_doi_dong_co_tay < 1500);
        const goi_cu_khi_doi = Boolean(vua_doi_thu_cong && cong_cu && cong_cu !== may_luu && !trang_thai.tam_du_phong_web);
        if (goi_cu_khi_doi) {
            return;
        }

        const dang_phat = trang_thai.dang_phat !== undefined ? trang_thai.dang_phat : trang_thai.la_dang_phat;
        const dang_tam_dung = trang_thai.dang_tam_dung !== undefined ? trang_thai.dang_tam_dung : trang_thai.la_tam_dung;
        const dang_dem = trang_thai.dang_dem !== undefined ? trang_thai.dang_dem : trang_thai.dang_nap_dem;
        const dang_hoat_dong = dang_phat && !dang_tam_dung;

        const thoi_gian_troi_qua = trang_thai.thoi_gian_troi_qua || trang_thai.thoi_gian_da_qua || 0;
        const trinh_phat_gio = Math.floor(thoi_gian_troi_qua / 3600);
        const trinh_phat_phut = Math.floor((thoi_gian_troi_qua % 3600) / 60).toString().padStart(2, '0');
        const trinh_phat_giay = (thoi_gian_troi_qua % 60).toString().padStart(2, '0');
        const the_chu_hen_gio = document.getElementById('dong-ho-van-ban');
        if (the_chu_hen_gio) {
            the_chu_hen_gio.textContent = trinh_phat_gio > 0 ? `${trinh_phat_gio}:${trinh_phat_phut}:${trinh_phat_giay}` : `${trinh_phat_phut}:${trinh_phat_giay}`;
        }

        const the_bieu_tuong = document.getElementById('nut-phat-icon');
        const the_van_ban_nut = document.getElementById('nut-phat-van-ban');
        
        const svg_phat = '<polygon points="5 3 19 12 5 21 5 3"/>';
        const svg_tam_dung = '<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>';

        const the_cham_trang_thai = document.getElementById('trang-thai-dau-cham');
        const the_chu_trang_thai = document.getElementById('trang-thai-van-ban');

        if (!the_bieu_tuong || !the_van_ban_nut || !the_cham_trang_thai || !the_chu_trang_thai) return;
        
        const nut_phat = document.getElementById('nut-phat');
        const cap_nhat_mau_nut_phat = (lop_trang_thai) => {
            if (!nut_phat) return;
            nut_phat.classList.remove('trang-thai-nghe', 'trang-thai-tam-dung', 'trang-thai-tiep-tuc');
            nut_phat.classList.add(lop_trang_thai);
        };

        if (dang_dem) {
            the_bieu_tuong.innerHTML = svg_tam_dung;
            the_van_ban_nut.textContent = 'Tạm dừng';
            cap_nhat_mau_nut_phat('trang-thai-tam-dung');
            the_cham_trang_thai.className = 'trang-thai-dau-cham dang-tai';
            the_chu_trang_thai.textContent = 'Đang tải audio...';
            the_chu_trang_thai.style.color = 'var(--canh-bao)';
        } else if (dang_hoat_dong) {
            the_bieu_tuong.innerHTML = svg_tam_dung;
            the_van_ban_nut.textContent = 'Tạm dừng';
            cap_nhat_mau_nut_phat('trang-thai-tam-dung');
            the_cham_trang_thai.className = 'trang-thai-dau-cham dang-phat';
            the_chu_trang_thai.textContent = 'Đang đọc...';
            the_chu_trang_thai.style.color = 'var(--thanh-cong)';
        } else if (dang_phat && dang_tam_dung) {
            the_bieu_tuong.innerHTML = svg_phat;
            the_van_ban_nut.textContent = 'Tiếp tục';
            cap_nhat_mau_nut_phat('trang-thai-tiep-tuc');
            the_cham_trang_thai.className = 'trang-thai-dau-cham tam-dung';
            the_chu_trang_thai.textContent = 'Đang tạm dừng';
            the_chu_trang_thai.style.color = 'var(--canh-bao)';
        } else {
            the_bieu_tuong.innerHTML = svg_phat;
            const co_doc_do = trang_thai.co_doc_do;
            the_van_ban_nut.textContent = co_doc_do ? 'Tiếp tục' : 'Nghe';
            cap_nhat_mau_nut_phat(co_doc_do ? 'trang-thai-tiep-tuc' : 'trang-thai-nghe');
            the_cham_trang_thai.className = 'trang-thai-dau-cham';
            the_chu_trang_thai.textContent = co_doc_do ? 'Đã lưu vị trí' : 'Sẵn sàng';
            the_chu_trang_thai.style.color = 'var(--van-ban-da-tat-tieng)';
        }

        // Khóa nút phát nếu tab khác đang phát
        if (this.thong_tin_tab_khac_dang_phat) {
            this.ap_dung_giao_dien_khoa_tab(this.thong_tin_tab_khac_dang_phat);
        }

        const tien_do = trang_thai.tien_do || trang_thai.tien_trinh;
        if (tien_do) {
            const the_nhap = document.getElementById('tien-do-nhap-lieu');
            const the_tong_so = document.getElementById('tien-do-tong');
            const thanh_tien_trinh = document.getElementById('tien-do-thanh-lap-day');
            const the_phan_tram = document.getElementById('tien-do-phan-tram');
            const doan_hien_tai = tien_do.hien_tai;
            const tong_doan = tien_do.tong !== undefined ? tien_do.tong : tien_do.tong_so;
            if (this.thong_tin_truyen_hien_tai && tong_doan > 0) {
                this.thong_tin_truyen_hien_tai.tien_do = { hien_tai: doan_hien_tai, tong: tong_doan };
                if (!this.cho_phep_che_do_trinh_phat) {
                    this.dat_hien_thi_dieu_khien(true);
                }
            }
            if (tong_doan > 1) {
                this.huy_hen_hoi_tien_do();
            }
            if (the_nhap && !the_nhap.getAttribute('data-dang-sua')) the_nhap.value = doan_hien_tai;
            if (the_tong_so) the_tong_so.textContent = tong_doan;
            if (thanh_tien_trinh && the_phan_tram && tong_doan > 0) {
                const phan_tram = Math.round((doan_hien_tai / tong_doan) * 100);
                thanh_tien_trinh.style.width = '100%';
                thanh_tien_trinh.style.transformOrigin = 'left';
                thanh_tien_trinh.style.transform = `scaleX(${doan_hien_tai / tong_doan})`;
                the_phan_tram.textContent = phan_tram + '%';
            }
        }

        const la_du_phong_web = Boolean(trang_thai.tam_du_phong_web);
        const the_huy_hieu = document.getElementById('tts-huy-hieu');
        // Tránh trạng thái tạm ghi đè lựa chọn nguồn đọc
        if (la_du_phong_web && (dang_phat || dang_dem)) {
            if (the_huy_hieu) the_huy_hieu.textContent = 'Web tạm';
        } else if (cong_cu && cong_cu === may_luu && !la_du_phong_web && cong_cu !== this.dong_co_hien_tai_giao_dien) {
            this.cap_nhat_giao_dien_cong_cu(cong_cu);
        } else if (the_huy_hieu && the_huy_hieu.textContent === 'Web tạm') {
            this.cap_nhat_giao_dien_cong_cu(may_luu, true, true);
        }

        if (typeof trang_thai.toc_do === 'number' && Number.isFinite(trang_thai.toc_do)) {
            const thanh_toc_do = document.getElementById('toc-do-thanh-truot');
            const chu_toc_do = document.getElementById('toc-do-gia-tri');
            if (thanh_toc_do && document.activeElement !== thanh_toc_do && Math.abs(parseFloat(thanh_toc_do.value) - trang_thai.toc_do) > 0.001) {
                thanh_toc_do.value = String(trang_thai.toc_do);
                if (chu_toc_do) chu_toc_do.textContent = `${trang_thai.toc_do}×`;
                giao_dien_cai_dat?.cap_nhat_kim_toc_do?.(trang_thai.toc_do);
            }
        }
        if (typeof trang_thai.am_luong === 'number' && Number.isFinite(trang_thai.am_luong)) {
            const thanh_am_luong = document.getElementById('am-luong-thanh-truot');
            const chu_am_luong = document.getElementById('am-luong-gia-tri');
            const tran_am = thanh_am_luong ? (parseFloat(thanh_am_luong.max) || 2.0) : 2.0;
            const muc_am = Math.min(Math.max(trang_thai.am_luong, 0), tran_am);
            if (thanh_am_luong && document.activeElement !== thanh_am_luong && Math.abs(parseFloat(thanh_am_luong.value) - muc_am) > 0.001) {
                thanh_am_luong.value = String(muc_am);
                if (chu_am_luong) chu_am_luong.textContent = `${Math.round(muc_am * 100)}%`;
                giao_dien_cai_dat?.cap_nhat_bieu_tuong_am_luong?.(muc_am);
            }
        }
    },

    // Cập nhật đồng bộ khung hiển thị thông tin truyện
    dat_khung_thong_tin_truyen({ hien_hanh_dong, tieu_de, tac_gia, dang_tai_bo_sung, hien_anh_bia, hien_dieu_khien }) {
        const khung_the_sach = document.getElementById('truyen-the-noi-dung');
        if (khung_the_sach) khung_the_sach.classList.remove('trang-thai-trong');
        const trang_thai_trong = document.getElementById('truyen-rong-trang-thai');
        if (trang_thai_trong) trang_thai_trong.style.display = 'none';
        const hang_tren = document.getElementById('truyen-tren-hang');
        if (hang_tren) hang_tren.style.display = 'flex';
        const thong_tin_sach = document.getElementById('truyen-thong-tin');
        if (thong_tin_sach) thong_tin_sach.style.display = 'block';
        const hang_hanh_dong = document.getElementById('truyen-hanh-dong-hang');
        if (hang_hanh_dong) hang_hanh_dong.style.display = hien_hanh_dong ? 'flex' : 'none';
        const the_tieu_de = document.getElementById('hien-tai-tieu-de');
        if (the_tieu_de) the_tieu_de.textContent = tieu_de;
        this.cap_nhat_hien_thi_tac_gia(tac_gia, dang_tai_bo_sung);
        if (!hien_anh_bia) {
            const the_chuong_an = document.getElementById('hien-tai-chuong');
            if (the_chuong_an) the_chuong_an.style.display = 'none';
        }
        const khung_anh_bia = document.getElementById('bia-vo-boc');
        if (khung_anh_bia) khung_anh_bia.style.display = hien_anh_bia ? 'block' : 'none';
        const the_anh_bia = document.getElementById('bia-anh');
        if (the_anh_bia) the_anh_bia.style.display = hien_anh_bia ? 'block' : 'none';
        const nut_luu = document.getElementById('nut-luu');
        if (nut_luu) nut_luu.style.display = hien_anh_bia ? 'inline-flex' : 'none';
        this.dat_hien_thi_dieu_khien(hien_dieu_khien);
    },

    // === Đồng bộ thông tin truyện và nút Lưu ===

    cap_nhat_thong_tin_truyen(thong_tin) {
        if (!thong_tin) return;
        this.thong_tin_truyen_hien_tai = thong_tin;
        if (this.dong_ho_tai_bo_sung) {
            clearTimeout(this.dong_ho_tai_bo_sung);
            this.dong_ho_tai_bo_sung = null;
        }
        this.huy_hen_hoi_tien_do();
        this.dang_tai_bo_sung_hien_tai = false;

        const id_truyen = this.lay_id_truyen_tu_thong_tin(thong_tin);
        const bo_sung_cho = this.bo_dem_bo_sung_cho;
        if (bo_sung_cho) {
            this.bo_dem_bo_sung_cho = null;
            const id_dem = String(bo_sung_cho.ma_truyen || '');
            const cung_tab = !bo_sung_cho.id_tab || !this.id_tab_hien_tai || bo_sung_cho.id_tab === this.id_tab_hien_tai;
            if (cung_tab && (!id_truyen || !id_dem || id_truyen === id_dem)) {
                if (!thong_tin.tac_gia && (bo_sung_cho.tac_gia)) {
                    thong_tin.tac_gia = bo_sung_cho.tac_gia;
                }
                if (!thong_tin.thong_ke && (bo_sung_cho.thong_ke)) {
                    thong_tin.thong_ke = bo_sung_cho.thong_ke;
                }
                if (bo_sung_cho.da_tai_xong) thong_tin.dang_tai_bo_sung = false;
            }
        }
        
        const duong_dan_trang = thong_tin.trang_url || thong_tin.duong_dan_trang;
        const ten_truyen = thong_tin.truyen_tieu_de || thong_tin.ten_truyen;
        const ten_tac_gia = (thong_tin.tac_gia || '').trim();
        const ten_chuong = thong_tin.chuong_tieu_de || thong_tin.ten_chuong;
        const lien_ket_anh = thong_tin.duong_dan_anh;

        let doan_duong_dan = [];
        if (duong_dan_trang) {
            try {
                doan_duong_dan = new URL(duong_dan_trang).pathname.split('/').filter(Boolean);
            } catch (bo_qua) {
                doan_duong_dan = [];
            }
        }
        const co_chuong_url = doan_duong_dan[0] === 'truyen' && doan_duong_dan.length >= 5 && doan_duong_dan[4] !== '0';
        const la_trang_chu = Boolean(duong_dan_trang) && (doan_duong_dan[0] !== 'truyen' || doan_duong_dan.length < 4);
        const la_trang_gioi_thieu_stv = Boolean(
            duong_dan_trang &&
            doan_duong_dan[0] === 'truyen' &&
            !ten_chuong &&
            !co_chuong_url
        );
        const thong_ke_ban_dau = thong_tin.thong_ke || null;
        const thieu_tac_gia = !ten_tac_gia;
        const thieu_thong_ke = !(thong_ke_ban_dau && (thong_ke_ban_dau.luot_xem || thong_ke_ban_dau.thich || thong_ke_ban_dau.status));
        if (ten_truyen && !la_trang_chu && id_truyen && (thieu_tac_gia || thieu_thong_ke || thong_tin.dang_tai_bo_sung)) {
            this.dang_tai_bo_sung_hien_tai = true;
            this.dong_ho_tai_bo_sung = setTimeout(() => {
                this.dong_ho_tai_bo_sung = null;
                if (this.thong_tin_truyen_hien_tai === thong_tin) {
                    this.ap_dung_thong_tin_bo_sung({ ma_truyen: id_truyen, da_tai_xong: true }, this.id_tab_hien_tai);
                }
            }, 12000);
        }
        
        if (ten_truyen) {
            const la_dang_doc_chuong = Boolean(ten_chuong);
            const dang_hoat_dong = Boolean(thong_tin.la_dang_phat || thong_tin.dang_phat || thong_tin.la_tam_dung || thong_tin.dang_tam_dung);
            const hien_dieu_khien = !la_trang_gioi_thieu_stv
                ? (la_dang_doc_chuong || thong_tin.tien_do)
                : dang_hoat_dong;
            this.dat_khung_thong_tin_truyen({
                hien_hanh_dong: true,
                tieu_de: ten_truyen,
                tac_gia: ten_tac_gia,
                dang_tai_bo_sung: this.dang_tai_bo_sung_hien_tai && thieu_tac_gia,
                hien_anh_bia: true,
                hien_dieu_khien
            });
        } else if (la_trang_chu) {
            this.dat_khung_thong_tin_truyen({
                hien_hanh_dong: false,
                tieu_de: 'Đang ở trang chủ / tìm kiếm',
                tac_gia: '',
                dang_tai_bo_sung: false,
                hien_anh_bia: false,
                hien_dieu_khien: false
            });
        } else {
            this.dat_che_do_trinh_phat(false);
        }
        
        const the_tieu_de = document.getElementById('hien-tai-tieu-de');
        if (the_tieu_de) {
            the_tieu_de.title = (ten_truyen && ten_truyen.trim())
                ? ten_truyen.trim()
                : (la_trang_chu ? 'Đang ở trang chủ / tìm kiếm' : 'Chưa rõ');
        }

        const the_chuong = document.getElementById('hien-tai-chuong');
        if (ten_chuong) {
            if (the_chuong) {
                the_chuong.style.display = 'block';
                the_chuong.textContent = ten_chuong;
                the_chuong.title = ten_chuong.trim() || 'Chưa rõ';
            }
        } else if (thong_ke_ban_dau) {
            if (the_chuong) {
                the_chuong.style.display = 'none';
                the_chuong.textContent = '';
                the_chuong.removeAttribute('title');
            }
        } else {
            if (the_chuong) {
                the_chuong.style.display = la_trang_chu ? 'none' : 'block';
                if (!la_trang_chu) {
                    the_chuong.textContent = '-';
                    the_chuong.title = 'Chưa rõ';
                }
            }
        }
        this.cap_nhat_hien_thi_thong_ke(
            la_trang_chu ? null : thong_ke_ban_dau,
            Boolean(ten_chuong),
            !la_trang_chu && this.dang_tai_bo_sung_hien_tai && thieu_thong_ke
        );
        
        if (lien_ket_anh) {
            this.dat_anh_bia(lien_ket_anh);
        } else if (ten_truyen) {
            const khung_anh_bia = document.getElementById('bia-vo-boc');
            if (khung_anh_bia) khung_anh_bia.classList.add('dang-tai');
        }
        
        const khoa_thong_tin = id_truyen ? `meta_${id_truyen}` : '';
        const khoa_bia = id_truyen ? `bia_${id_truyen}` : '';
        if (ten_truyen && (quan_ly_thu_vien.danh_sach_doc || khoa_thong_tin || khoa_bia)) {
            const khoa_can_doc = ['danh_sach_doc'];
            if (khoa_thong_tin) khoa_can_doc.push(khoa_thong_tin);
            if (khoa_bia) khoa_can_doc.push(khoa_bia);
            thuc_thi_khoa_danh_sach_doc(() => new Promise(hoan_tat => {
                chrome.storage.local.get(khoa_can_doc, du_lieu => {
                    try {
                        const thong_tin_tho = khoa_thong_tin && du_lieu ? du_lieu[khoa_thong_tin] : null;
                        const thong_tin_luu = (thong_tin_tho && thong_tin_tho.gia_tri_muc === 3) ? thong_tin_tho : null;
                        let tac_gia_hien_co = (thong_tin.tac_gia || ten_tac_gia || '').trim();
                        if (!tac_gia_hien_co && thong_tin_luu && thong_tin_luu.tac_gia) {
                            tac_gia_hien_co = thong_tin_luu.tac_gia.trim();
                            if (tac_gia_hien_co) {
                                thong_tin.tac_gia = tac_gia_hien_co;
                                this.cap_nhat_hien_thi_tac_gia(tac_gia_hien_co, false);
                            }
                        }
                        let thong_ke_hien_co = thong_tin.thong_ke || thong_ke_ban_dau;
                        if (!(thong_ke_hien_co && (thong_ke_hien_co.luot_xem || thong_ke_hien_co.thich || thong_ke_hien_co.status)) && thong_tin_luu && thong_tin_luu.thong_ke) {
                            thong_ke_hien_co = thong_tin_luu.thong_ke;
                            thong_tin.thong_ke = thong_ke_hien_co;
                            this.cap_nhat_hien_thi_thong_ke(thong_ke_hien_co, Boolean(ten_chuong), false);
                        }

                        const danh_sach = (du_lieu && du_lieu.danh_sach_doc) || [];
                        const vi_tri = danh_sach.findIndex(i => (i.title || '').trim().toLowerCase() === ten_truyen.trim().toLowerCase());

                        // Lấy URL bìa mới nhất tránh ghi đè
                        const hien_tai_moi_nhat = this.thong_tin_truyen_hien_tai;
                        const cung_sach_hien_tai = Boolean(
                            hien_tai_moi_nhat && (
                                !id_truyen ||
                                this.lay_id_truyen_tu_thong_tin(hien_tai_moi_nhat) === id_truyen
                            )
                        );
                        const loc_anh_bia_hop_le = (url_tho) => {
                            const gia_tri = String(url_tho || '').trim();
                            if (!gia_tri) return '';
                            if (/^(?:data:|javascript:|blob:)/i.test(gia_tri)) return '';
                            if (/\/(?:favicon|default)\.[a-z0-9]+(?:[?#]|$)/i.test(gia_tri) || /icon128\.png/i.test(gia_tri)) return '';
                            return gia_tri.toLowerCase().startsWith('http://')
                                ? 'https://' + gia_tri.substring(7)
                                : gia_tri;
                        };
                        const anh_da_nhan = loc_anh_bia_hop_le(
                            (cung_sach_hien_tai && (hien_tai_moi_nhat.duong_dan_anh)) || lien_ket_anh
                        );
                        const anh_cache_cuc_bo = loc_anh_bia_hop_le(
                            (khoa_bia && du_lieu && du_lieu[khoa_bia] && String(du_lieu[khoa_bia]).startsWith('http'))
                                ? String(du_lieu[khoa_bia])
                                : ''
                        );
                        const anh_thu_vien = loc_anh_bia_hop_le((vi_tri !== -1 && danh_sach[vi_tri].duong_dan_anh) ? danh_sach[vi_tri].duong_dan_anh : '');
                        const anh_uu_tien = anh_da_nhan || anh_cache_cuc_bo || anh_thu_vien;

                        if ((!lien_ket_anh || !loc_anh_bia_hop_le(lien_ket_anh)) && anh_uu_tien) {
                            this.dat_anh_bia(anh_uu_tien);
                            if (cung_sach_hien_tai) {
                                hien_tai_moi_nhat.duong_dan_anh = anh_uu_tien;
                            }
                        } else if (!anh_uu_tien) {
                            this.dat_anh_bia('icons/icon128.png');
                        }

                        if (quan_ly_thu_vien.danh_sach_doc && vi_tri !== -1) {
                            this.dat_trang_thai_luu(true);
                            let da_cap_nhat = false;
                            const truyen_hien_tai = danh_sach[vi_tri];
                            if (tac_gia_hien_co && truyen_hien_tai.tac_gia !== tac_gia_hien_co) {
                                truyen_hien_tai.tac_gia = tac_gia_hien_co;
                                da_cap_nhat = true;
                            } else if (!tac_gia_hien_co && truyen_hien_tai.tac_gia) {
                                tac_gia_hien_co = truyen_hien_tai.tac_gia.trim();
                                thong_tin.tac_gia = tac_gia_hien_co;
                                this.cap_nhat_hien_thi_tac_gia(tac_gia_hien_co, false);
                            }
                            let la_duong_dan_gioi_thieu = false;
                            if (typeof duong_dan_trang === 'string' && duong_dan_trang) {
                                try {
                                    la_duong_dan_gioi_thieu = new URL(duong_dan_trang).pathname.split('/').filter(Boolean).length <= 4;
                                } catch (bo_qua) {
                                    la_duong_dan_gioi_thieu = duong_dan_trang.split('?')[0].split('#')[0].split('/').filter(Boolean).length <= 4;
                                }
                            }
                            const la_trang_gioi_thieu_luu = !ten_chuong || la_duong_dan_gioi_thieu;
                            if (!la_trang_gioi_thieu_luu) {
                                if (duong_dan_trang && truyen_hien_tai.url !== duong_dan_trang) { truyen_hien_tai.url = duong_dan_trang; da_cap_nhat = true; }
                                if (ten_chuong && truyen_hien_tai.chuong !== ten_chuong) { truyen_hien_tai.chuong = ten_chuong; da_cap_nhat = true; }
                            }
                            const anh_moi_cap_nhat = anh_da_nhan || anh_cache_cuc_bo;
                            if (anh_moi_cap_nhat && truyen_hien_tai.duong_dan_anh !== anh_moi_cap_nhat) {
                                let anh_an_toan = anh_moi_cap_nhat;
                                if (anh_an_toan.startsWith('data:')) anh_an_toan = '';
                                if (anh_an_toan.toLowerCase().startsWith('http://')) anh_an_toan = 'https://' + anh_an_toan.substring(7);
                                truyen_hien_tai.duong_dan_anh = anh_an_toan;
                                da_cap_nhat = true;
                            }
                            const tien_do_chuan = thong_tin.tuyet_doi_tien_do || thong_tin.tien_do;
                            const doan_moi = (tien_do_chuan && tien_do_chuan.hien_tai !== undefined)
                                ? tien_do_chuan.hien_tai
                                : null;
                            if (doan_moi !== null && truyen_hien_tai.doan_chi_so !== doan_moi) {
                                truyen_hien_tai.doan_chi_so = doan_moi;
                                da_cap_nhat = true;
                            }
                            if (da_cap_nhat) {
                                truyen_hien_tai.moc_thoi_gian = Date.now();
                                chrome.storage.local.set({ danh_sach_doc: danh_sach }, () => {
                                    quan_ly_thu_vien.danh_sach_doc = danh_sach;
                                    if (quan_ly_thu_vien.la_tab_thu_vien_dang_mo?.()) {
                                        quan_ly_thu_vien.hien_thi_danh_sach(quan_ly_thu_vien.sap_xep_danh_sach(danh_sach));
                                    } else {
                                        quan_ly_thu_vien.can_ve_lai_danh_sach = true;
                                    }
                                    hoan_tat();
                                });
                            } else {
                                hoan_tat();
                            }
                        } else {
                            if (quan_ly_thu_vien.danh_sach_doc) {
                                this.dat_trang_thai_luu(false);
                            }
                            hoan_tat();
                        }

                        const tac_gia_sau_cache = (thong_tin.tac_gia || '').trim();
                        const thong_ke_sau_cache = thong_tin.thong_ke || null;
                        const da_du_bo_sung = Boolean(tac_gia_sau_cache && thong_ke_sau_cache && thong_ke_sau_cache.status);
                        if (da_du_bo_sung) {
                            this.dang_tai_bo_sung_hien_tai = false;
                            if (this.dong_ho_tai_bo_sung) {
                                clearTimeout(this.dong_ho_tai_bo_sung);
                                this.dong_ho_tai_bo_sung = null;
                            }
                        } else if (id_truyen && this.id_tab_hien_tai && chrome.tabs?.sendMessage) {
                            const id_tab_yeu_cau = this.id_tab_hien_tai;
                            chrome.tabs.sendMessage(id_tab_yeu_cau, { hanh_dong: 'tai_thong_tin_bo_sung' }, (bo_sung) => {
                                const loi_ket_noi = Boolean(chrome.runtime?.lastError);
                                if (id_tab_yeu_cau !== this.id_tab_hien_tai) return;
                                if (loi_ket_noi || !bo_sung) {
                                    this.ap_dung_thong_tin_bo_sung({ ma_truyen: id_truyen, da_tai_xong: true }, id_tab_yeu_cau);
                                    return;
                                }
                                this.ap_dung_thong_tin_bo_sung({ ...bo_sung, da_tai_xong: true }, id_tab_yeu_cau);
                            });
                        }
                        return;
                    } catch (e) {
                        console.error('[DocTruyenSTV] Lỗi cập nhật thư viện:', e);
                    }
                    hoan_tat();
                });
            }));
        }
        
        this.cap_nhat_trang_thai_phat({
            la_dang_phat: thong_tin.la_dang_phat !== undefined ? thong_tin.la_dang_phat : thong_tin.dang_phat,
            la_tam_dung: thong_tin.la_tam_dung !== undefined ? thong_tin.la_tam_dung : thong_tin.dang_tam_dung,
            dang_nap_dem: thong_tin.dang_nap_dem !== undefined ? thong_tin.dang_nap_dem : thong_tin.dang_dem,
            cong_cu: thong_tin.tts_cong_cu || thong_tin.cong_cu,
            tam_du_phong_web: Boolean(thong_tin.tam_du_phong_web),
            thoi_gian_da_qua: thong_tin.thoi_gian_da_qua || thong_tin.thoi_gian_troi_qua || 0,
            co_doc_do: thong_tin.co_doc_do,
            tien_do: thong_tin.tien_do || thong_tin.tien_trinh
        });

        const tien_do_ban_dau = thong_tin.tien_do || thong_tin.tien_trinh;
        const tong_doan_dau = tien_do_ban_dau
            ? (tien_do_ban_dau.tong !== undefined ? tien_do_ban_dau.tong : (tien_do_ban_dau.tong_so || 0))
            : 0;
        if (!la_trang_chu && !la_trang_gioi_thieu_stv && (co_chuong_url || Boolean(ten_chuong)) && tong_doan_dau <= 1 && this.id_tab_hien_tai) {
            this.len_lich_hoi_tien_do(this.id_tab_hien_tai, 0);
        }
    },

    // === Hiển thị tác giả, thống kê và nút Lưu ===

    ap_dung_thong_tin_bo_sung(du_lieu_bo_sung, id_tab_nguon = null) {
        if (!du_lieu_bo_sung) return;
        const id_gui = String(du_lieu_bo_sung.ma_truyen || '').trim();
        const tac_gia_moi = String(du_lieu_bo_sung.tac_gia || '').trim();
        const thong_ke_tho = du_lieu_bo_sung.thong_ke || null;
        const thong_ke_moi = (thong_ke_tho && (thong_ke_tho.luot_xem || thong_ke_tho.thich || thong_ke_tho.status))
            ? thong_ke_tho
            : null;
        const duong_dan_anh_moi = String(du_lieu_bo_sung.duong_dan_anh || '').trim();
        const da_tai_xong = Boolean(du_lieu_bo_sung.da_tai_xong);

        if (id_tab_nguon !== null && this.id_tab_hien_tai && id_tab_nguon !== this.id_tab_hien_tai) return;

        const hien_tai = this.thong_tin_truyen_hien_tai;
        if (!hien_tai) {
            this.bo_dem_bo_sung_cho = { id_tab: id_tab_nguon || this.id_tab_hien_tai || null, ...du_lieu_bo_sung };
            return;
        }

        const id_hien_tai = this.lay_id_truyen_tu_thong_tin(hien_tai);
        if (id_hien_tai && id_gui && id_hien_tai !== id_gui) return;

        const co_chuong = Boolean(hien_tai.chuong_tieu_de || hien_tai.ten_chuong);
        if (da_tai_xong) {
            this.dang_tai_bo_sung_hien_tai = false;
            if (this.dong_ho_tai_bo_sung) {
                clearTimeout(this.dong_ho_tai_bo_sung);
                this.dong_ho_tai_bo_sung = null;
            }
        }

        if (tac_gia_moi) {
            hien_tai.tac_gia = tac_gia_moi;
            this.cap_nhat_hien_thi_tac_gia(tac_gia_moi, false);
        } else if (da_tai_xong && !hien_tai.tac_gia) {
            this.cap_nhat_hien_thi_tac_gia('', false);
        }

        if (thong_ke_moi) {
            const thong_ke_cu = hien_tai.thong_ke || {};
            const thong_ke_gop = {
                luot_xem: thong_ke_moi.luot_xem || thong_ke_cu.luot_xem || '',
                thich: thong_ke_moi.thich || thong_ke_cu.thich || '',
                status: thong_ke_moi.status || thong_ke_cu.status || ''
            };
            hien_tai.thong_ke = thong_ke_gop;
            this.cap_nhat_hien_thi_thong_ke(thong_ke_gop, co_chuong, false);
        } else if (da_tai_xong) {
            const thong_ke_hien_co = hien_tai.thong_ke || null;
            const co_thong_ke = Boolean(thong_ke_hien_co && (thong_ke_hien_co.luot_xem || thong_ke_hien_co.thich || thong_ke_hien_co.status));
            if (!co_thong_ke) this.cap_nhat_hien_thi_thong_ke(null, co_chuong, false);
        }

        if (duong_dan_anh_moi && !hien_tai.duong_dan_anh) {
            this.dat_anh_bia(duong_dan_anh_moi);
            hien_tai.duong_dan_anh = duong_dan_anh_moi;
        }

        const ten_truyen = (hien_tai.truyen_tieu_de || hien_tai.ten_truyen || '').trim();
        if (tac_gia_moi && ten_truyen && quan_ly_thu_vien.danh_sach_doc) {
            thuc_thi_khoa_danh_sach_doc(() => new Promise(hoan_tat => {
                chrome.storage.local.get('danh_sach_doc', du_lieu => {
                    const danh_sach = (du_lieu && du_lieu.danh_sach_doc) || [];
                    const vi_tri = danh_sach.findIndex(i => (i.title || '').trim().toLowerCase() === ten_truyen.toLowerCase());
                    if (vi_tri !== -1 && danh_sach[vi_tri].tac_gia !== tac_gia_moi) {
                        danh_sach[vi_tri].tac_gia = tac_gia_moi;
                        chrome.storage.local.set({ danh_sach_doc: danh_sach }, () => {
                            quan_ly_thu_vien.danh_sach_doc = danh_sach;
                            if (quan_ly_thu_vien.la_tab_thu_vien_dang_mo?.()) {
                                quan_ly_thu_vien.hien_thi_danh_sach(quan_ly_thu_vien.sap_xep_danh_sach(danh_sach));
                            } else {
                                quan_ly_thu_vien.can_ve_lai_danh_sach = true;
                            }
                            hoan_tat();
                        });
                    } else {
                        hoan_tat();
                    }
                });
            }));
        }
    },

    // Trích mã truyện từ thông tin hoặc URL
    lay_id_truyen_tu_thong_tin(thong_tin) {
        if (!thong_tin) return '';
        if (thong_tin.ma_truyen) return String(thong_tin.ma_truyen);
        const lien_ket = thong_tin.duong_dan_truyen || thong_tin.trang_url || thong_tin.duong_dan_trang || '';
        if (!lien_ket) return '';
        try {
            const cac_phan = new URL(lien_ket, 'https://sangtacviet.com').pathname.split('/').filter(Boolean);
            return (cac_phan[0] === 'truyen' && cac_phan.length >= 4) ? cac_phan[3] : '';
        } catch (bo_qua) {
            return '';
        }
    },

    // Hiển thị thống kê lượt xem, thích và trạng thái
    cap_nhat_hien_thi_thong_ke(thong_ke, co_chuong = false, dang_tai = false) {
        const khung_thong_ke = document.getElementById('truyen-thong-ke');
        if (!khung_thong_ke) return;
        khung_thong_ke.innerHTML = '';
        khung_thong_ke.classList.remove('dang-tai-thong-tin-phu');
        if (!thong_ke || (!thong_ke.luot_xem && !thong_ke.thich && !thong_ke.status)) {
            if (dang_tai) {
                const the_tai = document.createElement('span');
                the_tai.className = 'muc-tai-thong-tin-phu';
                the_tai.textContent = 'Đang tải thông tin...';
                khung_thong_ke.appendChild(the_tai);
                khung_thong_ke.classList.add('dang-tai-thong-tin-phu');
                khung_thong_ke.style.display = 'flex';
                khung_thong_ke.title = 'Đang tải thông tin truyện';
                return;
            }
            khung_thong_ke.style.display = 'none';
            khung_thong_ke.removeAttribute('title');
            return;
        }
        const tao_muc_thong_ke = (svg_html, gia_tri, mau = '') => {
            if (!gia_tri) return;
            const the_doan = document.createElement('span');
            the_doan.className = 'truyen-thong-ke-muc';
            if (mau) the_doan.style.color = mau;
            the_doan.innerHTML = svg_html;
            the_doan.appendChild(document.createTextNode(gia_tri));
            khung_thong_ke.appendChild(the_doan);
        };
        tao_muc_thong_ke(
            '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>',
            thong_ke.luot_xem
        );
        tao_muc_thong_ke(
            '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"></path></svg>',
            thong_ke.thich
        );
        if (thong_ke.status) {
            const la_con_tiep = thong_ke.status === 'Còn tiếp';
            const la_tam_ngung = thong_ke.status === 'Tạm ngưng';
            let icon_trang_thai = '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>';
            let mau_trang_thai = 'var(--thanh-cong)';
            if (la_con_tiep) {
                icon_trang_thai = '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>';
                mau_trang_thai = 'var(--nhan-mau)';
            } else if (la_tam_ngung) {
                icon_trang_thai = '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>';
                mau_trang_thai = 'var(--canh-bao)';
            }
            tao_muc_thong_ke(icon_trang_thai, thong_ke.status, mau_trang_thai);
        }
        khung_thong_ke.style.display = khung_thong_ke.childNodes.length > 0 ? 'flex' : 'none';
        khung_thong_ke.title = co_chuong ? 'Thông tin truyện' : 'Thông tin truyện (chưa mở chương)';
    },

    // Hiển thị tên tác giả của truyện hiện tại
    cap_nhat_hien_thi_tac_gia(ten_tac_gia, dang_tai = false) {
        const the_tac_gia = document.getElementById('hien-tai-tac-gia');
        const the_chu_tac_gia = document.getElementById('hien-tai-tac-gia-van-ban');
        if (!the_tac_gia || !the_chu_tac_gia) return;
        const sach = (ten_tac_gia || '').trim();
        the_tac_gia.classList.remove('dang-tai-thong-tin-phu');
        if (sach) {
            the_chu_tac_gia.textContent = sach;
            the_tac_gia.title = `Tác giả: ${sach}`;
            the_tac_gia.style.display = 'flex';
        } else if (dang_tai) {
            the_chu_tac_gia.textContent = 'Đang tải tác giả...';
            the_tac_gia.title = 'Đang tải thông tin tác giả';
            the_tac_gia.classList.add('dang-tai-thong-tin-phu');
            the_tac_gia.style.display = 'flex';
        } else {
            the_chu_tac_gia.textContent = '';
            the_tac_gia.removeAttribute('title');
            the_tac_gia.style.display = 'none';
        }
    },

    // Cập nhật biểu tượng đã lưu hoặc chưa lưu truyện
    dat_trang_thai_luu(da_luu) {
        const nut = document.getElementById('nut-luu');
        if (!nut) return;
        nut.className = da_luu ? 'nut-luu da-luu' : 'nut-luu';
        nut.innerHTML = da_luu ? 
            `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
                <path d="m9 10 2 2 4-4"></path>
            </svg><span>Đã lưu</span>` : 
            `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
            </svg><span>Lưu</span>`;
    },

    // === Sự kiện điều khiển phát và nhảy đoạn ===

    gan_su_kien() {
        document.getElementById('nut-phat')?.addEventListener('click', () => {
            if (this.thong_tin_tab_khac_dang_phat) {
                hien_thong_bao('Đang có truyện khác đang phát!', 'warning');
                return;
            }
            this.gui_lenh('dao_trang_thai_phat');
            const nut_phat = document.getElementById('nut-phat');
            if (nut_phat) {
                nut_phat.classList.add('hoat-dong');
                setTimeout(() => nut_phat.classList.remove('hoat-dong'), 200);
            }
        });
        document.getElementById('nut-dung')?.addEventListener('click', () => this.gui_lenh('dung_phat'));
        document.getElementById('nut-tiep')?.addEventListener('click', () => {
            this.gui_lenh('chuong_tiep', {}, phan_hoi => {
                if (phan_hoi && phan_hoi.thong_bao) hien_thong_bao(phan_hoi.thong_bao, 'info');
            });
        });
        document.getElementById('nut-truoc')?.addEventListener('click', () => {
            this.gui_lenh('chuong_truoc', {}, phan_hoi => {
                if (phan_hoi && phan_hoi.thong_bao) hien_thong_bao(phan_hoi.thong_bao, 'info');
            });
        });
        document.getElementById('nut-phat-lai')?.addEventListener('click', () => {
            if (this.thong_tin_tab_khac_dang_phat) {
                hien_thong_bao('Đang có truyện khác đang phát!', 'warning');
                return;
            }
            this.gui_lenh('phat_lai');
        });
        document.getElementById('nut-kich-hoat-giong-nhanh')?.addEventListener('click', () => this.tai_cong_cu_kich_hoat_giong());
        document.getElementById('nut-kich-hoat-giong-web')?.addEventListener('click', () => this.tai_cong_cu_kich_hoat_giong());

        // Mở Lightbox xem ảnh bìa ngoài trang
        const vo_boc_anh_bia = document.getElementById('bia-vo-boc');
        const the_anh_bia = document.getElementById('bia-anh');
        if (vo_boc_anh_bia) {
            vo_boc_anh_bia.addEventListener('click', () => {
                const duong_dan_anh = the_anh_bia ? the_anh_bia.src : '';
                if (!duong_dan_anh || duong_dan_anh.includes('icon128.png')) {
                    hien_thong_bao('Chưa có ảnh bìa để phóng to', 'warning');
                    return;
                }
                const ten_truyen = (this.thong_tin_truyen_hien_tai && (this.thong_tin_truyen_hien_tai.ten_truyen || this.thong_tin_truyen_hien_tai.truyen_tieu_de))
                    ? (this.thong_tin_truyen_hien_tai.ten_truyen || this.thong_tin_truyen_hien_tai.truyen_tieu_de)
                    : 'Ảnh bìa truyện';

                // Gửi lệnh mở Lightbox tới tab
                if (this.id_tab_hien_tai && chrome.tabs?.sendMessage) {
                    const chu_de_hien_tai = document.documentElement.getAttribute('data-chu-de') || 'dark';
                    chrome.tabs.sendMessage(this.id_tab_hien_tai, {
                        hanh_dong: 'mo_modal_xem_anh',
                        duong_dan_anh: duong_dan_anh,
                        ten_truyen: ten_truyen,
                        chu_de: chu_de_hien_tai
                    }, (phan_hoi) => {
                        if (chrome.runtime?.lastError || !phan_hoi || phan_hoi.thanh_cong === false) {
                            // Mở tab mới nếu chưa tiêm script
                            window.open(duong_dan_anh, '_blank', 'noopener,noreferrer');
                            return;
                        }
                        if (this.dang_dieu_khien_tu_xa && chrome.tabs?.update) {
                            chrome.tabs.update(this.id_tab_hien_tai, { active: true }, (tab) => {
                                void chrome.runtime?.lastError;
                                if (tab?.windowId && chrome.windows?.update) {
                                    chrome.windows.update(tab.windowId, { focused: true }, () => {
                                        void chrome.runtime?.lastError;
                                    });
                                }
                                setTimeout(() => window.close(), 80);
                            });
                        } else {
                            // Đóng popup để xem modal giữa trang
                            setTimeout(() => window.close(), 80);
                        }
                    });
                } else {
                    window.open(duong_dan_anh, '_blank', 'noopener,noreferrer');
                }
            });
        }

        const nut_luu = document.getElementById('nut-luu');
        if (nut_luu) {
            nut_luu.addEventListener('click', () => {
                const hien_tai = this.thong_tin_truyen_hien_tai;
                const ten_truyen = hien_tai ? (hien_tai.ten_truyen || hien_tai.truyen_tieu_de) : null;
                if (!hien_tai || !ten_truyen) {
                    hien_thong_bao('Không có truyện nào đang mở', 'warning');
                    return;
                }

                thuc_thi_khoa_danh_sach_doc(() => new Promise(hoan_tat => {
                    chrome.storage.local.get('danh_sach_doc', du_lieu => {
                        try {
                            const danh_sach = du_lieu.danh_sach_doc || [];
                            const vi_tri = danh_sach.findIndex(i => (i.title || '').trim().toLowerCase() === ten_truyen.trim().toLowerCase());

                            if (vi_tri !== -1) {
                                danh_sach.splice(vi_tri, 1);
                                chrome.storage.local.set({ danh_sach_doc: danh_sach }, () => {
                                    quan_ly_thu_vien.danh_sach_doc = danh_sach;
                                    if (quan_ly_thu_vien.la_tab_thu_vien_dang_mo?.()) {
                                        quan_ly_thu_vien.hien_thi_danh_sach(quan_ly_thu_vien.sap_xep_danh_sach(danh_sach));
                                    } else {
                                        quan_ly_thu_vien.can_ve_lai_danh_sach = true;
                                    }
                                    quan_ly_thu_vien.cap_nhat_dung_luong();
                                    this.dat_trang_thai_luu(false);
                                    const the_dem_thong_tin = document.getElementById('thong-tin-so-luong');
                                    if (the_dem_thong_tin) the_dem_thong_tin.textContent = `${danh_sach.length} truyện`;
                                    hien_thong_bao('Đã bỏ lưu truyện', 'info');
                                    hoan_tat();
                                });
                                return;
                            } else {
                                let anh_an_toan = String((hien_tai.duong_dan_anh) || '').trim();
                                if (/^(?:data:|javascript:|blob:)/i.test(anh_an_toan)
                                    || /\/(?:favicon|default)\.[a-z0-9]+(?:[?#]|$)/i.test(anh_an_toan)
                                    || /icon128\.png/i.test(anh_an_toan)) {
                                    anh_an_toan = '';
                                }
                                if (anh_an_toan.toLowerCase().startsWith('http://')) anh_an_toan = 'https://' + anh_an_toan.substring(7);
                                const tien_do_chuan = hien_tai.tuyet_doi_tien_do || hien_tai.tien_do;
                                const doan_so = (tien_do_chuan && tien_do_chuan.hien_tai !== undefined)
                                    ? tien_do_chuan.hien_tai
                                    : 0;
                                const chuong_luu = (hien_tai.ten_chuong || hien_tai.chuong_tieu_de || '').trim() || 'Chưa đọc';
                                danh_sach.push({
                                    title: ten_truyen,
                                    tac_gia: (hien_tai.tac_gia || '').trim(),
                                    url: hien_tai.duong_dan_trang || hien_tai.trang_url || hien_tai.duong_dan_truyen || '',
                                    duong_dan_anh: anh_an_toan,
                                    moc_thoi_gian: Date.now(),
                                    ngay_luu: new Date().toLocaleDateString('vi-VN'),
                                    chuong: chuong_luu,
                                    doan_chi_so: chuong_luu === 'Chưa đọc' ? 0 : doan_so
                                });
                                chrome.storage.local.set({ danh_sach_doc: danh_sach }, () => {
                                    quan_ly_thu_vien.danh_sach_doc = danh_sach;
                                    if (quan_ly_thu_vien.la_tab_thu_vien_dang_mo?.()) {
                                        quan_ly_thu_vien.hien_thi_danh_sach(quan_ly_thu_vien.sap_xep_danh_sach(danh_sach));
                                    } else {
                                        quan_ly_thu_vien.can_ve_lai_danh_sach = true;
                                    }
                                    quan_ly_thu_vien.cap_nhat_dung_luong();
                                    this.dat_trang_thai_luu(true);
                                    const the_dem_thong_tin = document.getElementById('thong-tin-so-luong');
                                    if (the_dem_thong_tin) the_dem_thong_tin.textContent = `${danh_sach.length} truyện`;
                                    hien_thong_bao('Đã lưu truyện thành công!', 'success');
                                    hoan_tat();
                                });
                                return;
                            }
                        } catch (e) {
                            console.error('[DocTruyenSTV] Lỗi lưu truyện:', e);
                        }
                        hoan_tat();
                    });
                }));
            });
        }

        document.querySelectorAll('.tab').forEach(nut => {
            nut.addEventListener('click', (e) => {
                this.dong_trinh_don_nhanh_dong_co?.();
                const dang_hoat_dong = e.currentTarget.classList.contains('hoat-dong');
                const la_tab_chinh = e.currentTarget.dataset.tab === 'main';
                
                document.querySelectorAll('.tab').forEach(muc_hai => muc_hai.classList.remove('hoat-dong'));
                document.querySelectorAll('.bang').forEach(p => p.classList.remove('hoat-dong'));
                
                if (dang_hoat_dong && !la_tab_chinh) {
                    const khung_chinh = document.getElementById('bang-chinh');
                    if (khung_chinh) khung_chinh.classList.add('hoat-dong');
                    if (quan_ly_thu_vien && quan_ly_thu_vien.tam_dung_marquee) {
                        quan_ly_thu_vien.tam_dung_marquee();
                    }
                    giao_dien_cai_dat.tam_dung_marquee_tu_dien?.();
                } else {
                    const ten_tab = e.currentTarget.dataset.tab;
                    e.currentTarget.classList.add('hoat-dong');
                    const id_khung = ten_tab === 'reading-list' ? 'bang-dang-doc-danh-sach' : (ten_tab === 'settings' ? 'bang-cai-dat' : 'bang-chinh');
                    const bang = document.getElementById(id_khung);
                    if (bang) bang.classList.add('hoat-dong');
                    if (ten_tab === 'reading-list' && quan_ly_thu_vien) {
                        quan_ly_thu_vien.hien_thi_danh_sach_khi_mo_tab?.();
                        quan_ly_thu_vien.kich_hoat_marquee?.();
                    } else if (quan_ly_thu_vien && quan_ly_thu_vien.tam_dung_marquee) {
                        quan_ly_thu_vien.tam_dung_marquee();
                    }
                    if (ten_tab === 'settings') {
                        giao_dien_cai_dat.kich_hoat_marquee_tu_dien?.();
                        giao_dien_cai_dat.tai_lai_du_lieu_tu_dong_dung();
                        giao_dien_cai_dat.tai_lai_du_lieu_may_doc();
                    } else {
                        giao_dien_cai_dat.tam_dung_marquee_tu_dien?.();
                    }
                }
                
                this.dong_bo_lop_che_do_trinh_phat();
            });
        });

        document.addEventListener('dragstart', e => { if (!e.target?.closest?.('input, textarea, .than-hop-thong-bao')) e.preventDefault(); });

        // Kích hoạt nút giả bằng phím Enter hoặc Space
        document.addEventListener('keydown', (e) => {
            if (e.key !== 'Enter' && e.key !== ' ') return;
            const muc_tieu = e.target;
            if (!muc_tieu || !muc_tieu.matches) return;
            if (muc_tieu.matches('input, textarea, select, button, a, .phim-tat-nhap-lieu, #chu-so-gio, #chu-so-phut, .dang-sua') || muc_tieu.isContentEditable) return;
            const nut_gia = muc_tieu.closest('[role="button"][tabindex="0"]');
            if (!nut_gia || nut_gia.classList.contains('dang-sua')) return;
            e.preventDefault();
            nut_gia.click();
        });

        const nut_chuyen_doan_sau = document.getElementById('nut-tiep-doan');
        if (nut_chuyen_doan_sau) {
            nut_chuyen_doan_sau.addEventListener('click', () => this.cap_nhat_thanh_tien_do_doan(1, 'doan_tiep'));
        }

        const nut_chuyen_doan_truoc = document.getElementById('nut-truoc-doan');
        if (nut_chuyen_doan_truoc) {
            nut_chuyen_doan_truoc.addEventListener('click', () => this.cap_nhat_thanh_tien_do_doan(-1, 'doan_truoc'));
        }

        const thanh_tien_trinh = document.getElementById('tien-do-nhap-lieu');
        if (thanh_tien_trinh) {
            thanh_tien_trinh.addEventListener('focus', () => { thanh_tien_trinh.setAttribute('data-dang-sua', '1'); });
            thanh_tien_trinh.addEventListener('blur', () => { thanh_tien_trinh.removeAttribute('data-dang-sua'); });
            thanh_tien_trinh.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    const gia_tri = parseInt(thanh_tien_trinh.value, 10);
                    const tong_so = parseInt(document.getElementById('tien-do-tong')?.textContent || '0', 10);
                    if (gia_tri >= 1 && gia_tri <= tong_so) {
                        this.gui_lenh('nhay_den_doan', { chi_so: gia_tri - 1 });
                    }
                    thanh_tien_trinh.blur();
                }
            });
        }
    }
};

// Kích hoạt tải sớm ngay khi nạp mô-đun
if (typeof window !== 'undefined' && window.location && typeof window.location.href === 'string' && window.location.href.startsWith('chrome-extension:')) {
    dieu_khien_trinh_phat.bat_dau_tai_som();
}
