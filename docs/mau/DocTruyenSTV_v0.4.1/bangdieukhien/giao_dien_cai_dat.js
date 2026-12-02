// Giao diện cài đặt giọng, tốc độ, hẹn giờ và API

import { cau_hinh } from './quan_ly_cau_hinh.js';
import { hien_thong_bao, hien_xac_nhan, tao_nhom_marquee_dong_bo } from './tien_ich.js';
import {
    giai_ma_co_hieu,
    giai_ma_thay_nhanh_web,
    giai_ma_phim_tat,
    kiem_tra_url_api_hop_le,
    thuc_thi_khoa_dong_co,
    la_nguon_khong_nap_truoc
} from '../chuyen_doi.js';

// === Khởi tạo cài đặt cơ bản ===

export const giao_dien_cai_dat = {
    danh_sach_marquee_tu_dien: [],
    da_gan_quan_sat_tu_dien: false,
    bo_huy_kiem_tra_api: null,
    bo_dieu_phoi: {
        dieu_khien_trinh_phat: null
    },

    // Gắn mô-đun trình phát tránh phụ thuộc vòng tròn
    gan_bo_dieu_phoi(dieu_phoi = {}) {
        Object.assign(this.bo_dieu_phoi, dieu_phoi);
    },

    // Khởi tạo toàn bộ giao diện và sự kiện cài đặt
    khoi_tao() {
        this.khoi_tao_cau_hinh_giao_dien();
        this.khoi_tao_tuy_chon();
        this.khoi_tao_tu_dong_dung();
        this.khoi_tao_dong_ho_tron();
        this.khoi_tao_tu_dien();
        this.gan_su_kien_cai_dat();
        this.gan_su_kien_phim_tat();
    },

    // Nạp giá trị cấu hình đã lưu lên các ô nhập
    khoi_tao_cau_hinh_giao_dien() {
        const dien_gia_tri = (id, khoa, la_dong_bo = true, loai = 'value', mac_dinh = undefined) => {
            let gia_tri = cau_hinh.lay(khoa, la_dong_bo);
            const phan_tu = document.getElementById(id);
            if (!phan_tu) return;
            if (loai === 'checked') {
                phan_tu.checked = giai_ma_co_hieu(gia_tri, Boolean(mac_dinh));
                return;
            }
            if (gia_tri === undefined && mac_dinh !== undefined) gia_tri = mac_dinh;
            if (gia_tri === undefined) return;
            if (loai === 'value') phan_tu.value = gia_tri;
        };

        const may_doc_luu = cau_hinh.lay('may_doc', true) || 'web';
        const thanh_am_luong = document.getElementById('am-luong-thanh-truot');
        if (thanh_am_luong) {
            thanh_am_luong.max = (may_doc_luu === 'web' || may_doc_luu === 'auto') ? 1.0 : 2.0;
        }
        dien_gia_tri('toc-do-thanh-truot', 'toc_do', true, 'value', 1.0);
        dien_gia_tri('am-luong-thanh-truot', 'am_luong', true, 'value', 1.0);
        dien_gia_tri('cong-cu-chon', 'may_doc', true, 'value', 'web');
        dien_gia_tri('giong-chon', 'chi_so_giong', true, 'value', 0);
        dien_gia_tri('o-tich-tu-chuyen-chuong', 'tu_dong_chuyen_chuong', true, 'checked', true);
        dien_gia_tri('o-tich-phim-tat', 'bat_phim_tat', true, 'checked', true);
        dien_gia_tri('o-tich-doc-truyen', 'doc_ten_truyen', true, 'checked', true);
        dien_gia_tri('o-tich-doc-chuong', 'doc_ten_chuong', true, 'checked', true);
        const the_du_phong = document.getElementById('chon-tu-dong-fallback');
        if (the_du_phong) the_du_phong.value = giai_ma_thay_nhanh_web(cau_hinh.lay('thay_nhanh_web', true));
        dien_gia_tri('cong-tac-nap-truoc', 'bat_nap_truoc', true, 'checked', true);
        dien_gia_tri('so-doan-nap-truoc', 'so_doan_nap_truoc', true, 'value', 3);
        dien_gia_tri('cong-tac-chia-doan-lon', 'chia_doan_lon', true, 'checked', true);
        dien_gia_tri('tam-dung-dau-phay', 'nghi_dau_phay', true, 'value', 300);
        dien_gia_tri('tam-dung-dau-cham', 'nghi_dau_cham', true, 'value', 800);
        dien_gia_tri('tam-dung-xuong-dong', 'nghi_xuong_dong', true, 'value', 1200);

        const the_gia_tri_toc_do = document.getElementById('toc-do-gia-tri');
        const the_thanh_truot_toc_do = document.getElementById('toc-do-thanh-truot');
        if (the_gia_tri_toc_do && the_thanh_truot_toc_do) {
            the_gia_tri_toc_do.textContent = the_thanh_truot_toc_do.value + '×';
            this.cap_nhat_kim_toc_do(the_thanh_truot_toc_do.value);
        }

        const the_gia_tri_am_luong = document.getElementById('am-luong-gia-tri');
        const the_thanh_truot_am_luong = document.getElementById('am-luong-thanh-truot');
        if (the_gia_tri_am_luong && the_thanh_truot_am_luong) {
            the_gia_tri_am_luong.textContent = Math.round(the_thanh_truot_am_luong.value * 100) + '%';
            this.cap_nhat_bieu_tuong_am_luong(the_thanh_truot_am_luong.value);
        }

        this.cap_nhat_trang_thai_nap_truoc(may_doc_luu);
    },

    // Cập nhật giao diện Nạp trước theo giới hạn RPM
    cap_nhat_trang_thai_nap_truoc(cong_cu_hien_tai) {
        const cong_tac_chinh = document.getElementById('cong-tac-nap-truoc');
        const o_so_doan = document.getElementById('so-doan-nap-truoc');
        const nut_giam = document.getElementById('giam-doan-nap-truoc');
        const nut_tang = document.getElementById('tang-doan-nap-truoc');
        const khung_gioi_han = document.getElementById('ghi-chu-nap-truoc-gioi-han');
        const danh_sach_dong_co = cau_hinh.lay('cong_cu_tuy_chinh', false) || [];
        const ma_nguon = String(cong_cu_hien_tai || cau_hinh.lay('may_doc', true) || 'web');
        const bi_han_che = la_nguon_khong_nap_truoc(ma_nguon, danh_sach_dong_co);

        if (cong_tac_chinh) {
            cong_tac_chinh.disabled = bi_han_che;
            cong_tac_chinh.checked = bi_han_che
                ? false
                : giai_ma_co_hieu(cau_hinh.lay('bat_nap_truoc', true), true);
        }
        [o_so_doan, nut_giam, nut_tang].forEach((phan_tu) => {
            if (phan_tu) phan_tu.disabled = bi_han_che;
        });
        if (khung_gioi_han) {
            khung_gioi_han.style.display = bi_han_che ? 'block' : 'none';
            if (bi_han_che) {
                khung_gioi_han.textContent = 'Nguồn đọc hiện tại giới hạn RPM nên tự động tắt nạp trước.';
            }
        }
    },

    // Cập nhật sóng âm và dấu X trong biểu tượng âm lượng
    cap_nhat_bieu_tuong_am_luong(am_luong) {
        const song_lon = document.getElementById('am-luong-song-lon');
        const song_nho = document.getElementById('am-luong-song-nho');
        const bieu_tuong_tat_tieng = document.getElementById('am-luong-tat-tieng-bieu-tuong');
        if (!song_lon || !song_nho || !bieu_tuong_tat_tieng) return;

        const gia_tri = parseFloat(am_luong);
        const muc = isNaN(gia_tri) ? 1.0 : Math.max(0, gia_tri);

        if (muc <= 0.5) {
            song_lon.style.opacity = '0';
            song_lon.style.display = 'none';
        } else {
            song_lon.style.display = '';
            song_lon.style.opacity = muc >= 1.0 ? '1' : String(Math.round((muc - 0.5) * 2 * 100) / 100);
        }

        if (muc <= 0) {
            song_nho.style.opacity = '0';
            song_nho.style.display = 'none';
            bieu_tuong_tat_tieng.style.display = '';
        } else {
            song_nho.style.display = '';
            song_nho.style.opacity = muc >= 0.5 ? '1' : String(Math.round(muc * 2 * 100) / 100);
            bieu_tuong_tat_tieng.style.display = 'none';
        }
    },

    // Xoay kim biểu tượng tốc độ theo mức thanh trượt
    cap_nhat_kim_toc_do(toc_do) {
        const kim = document.getElementById('toc-do-kim');
        if (!kim) return;
        const gia_tri = parseFloat(toc_do);
        const toc_do_hop_le = isNaN(gia_tri) ? 1.0 : Math.min(3.0, Math.max(0.5, gia_tri));
        const goc = Math.round((toc_do_hop_le - 1.0) * 45 * 100) / 100;
        if (goc === 0) kim.removeAttribute('transform');
        else kim.setAttribute('transform', `rotate(${goc} 10 10)`);
    },

    // Gắn sự kiện thay đổi cho các tùy chọn cài đặt
    gan_su_kien_cai_dat() {
        const gan_dau_vao = (id, khoa, la_dong_bo = true, loai = 'value') => {
            const phan_tu = document.getElementById(id);
            if (!phan_tu) return;
            phan_tu.addEventListener('change', (e) => {
                const trinh_phat = this.bo_dieu_phoi.dieu_khien_trinh_phat;
                let gia_tri = loai === 'checked' ? e.target.checked : (loai === 'number' ? parseFloat(e.target.value) : e.target.value);
                if (loai === 'number' && (isNaN(gia_tri) || gia_tri < 0)) { gia_tri = 0; e.target.value = 0; }
                cau_hinh.dat(khoa, gia_tri, la_dong_bo, true);
                if (khoa === 'bat_phim_tat') {
                    trinh_phat?.cap_nhat_chu_thich_phim_tat?.();
                }
                trinh_phat?.gui_lenh?.('cap_nhat_cai_dat', { [khoa]: gia_tri });
            });
        };

        const the_toc_do = document.getElementById('toc-do-thanh-truot');
        const the_am_luong = document.getElementById('am-luong-thanh-truot');

        if (the_toc_do) {
            the_toc_do.addEventListener('input', (e) => {
                document.getElementById('toc-do-gia-tri').textContent = e.target.value + '×';
                this.cap_nhat_kim_toc_do(e.target.value);
            });
            the_toc_do.addEventListener('change', (e) => {
                this.cap_nhat_kim_toc_do(e.target.value);
                cau_hinh.dat('toc_do', parseFloat(e.target.value), true, false);
                this.bo_dieu_phoi.dieu_khien_trinh_phat?.gui_lenh?.('cap_nhat_cai_dat', { toc_do: parseFloat(e.target.value) });
            });
        }

        if (the_am_luong) {
            the_am_luong.addEventListener('input', (e) => {
                document.getElementById('am-luong-gia-tri').textContent = Math.round(e.target.value * 100) + '%';
                this.cap_nhat_bieu_tuong_am_luong(e.target.value);
            });
            the_am_luong.addEventListener('change', (e) => {
                this.cap_nhat_bieu_tuong_am_luong(e.target.value);
                cau_hinh.dat('am_luong', parseFloat(e.target.value), true, false);
                this.bo_dieu_phoi.dieu_khien_trinh_phat?.gui_lenh?.('cap_nhat_cai_dat', { am_luong: parseFloat(e.target.value) });
            });
        }

        const the_chon_giong = document.getElementById('giong-chon');
        if (the_chon_giong) {
            the_chon_giong.addEventListener('change', (e) => {
                const chi_so = parseInt(e.target.value, 10);
                const tuy_chon_duoc_chon = e.target.options[e.target.selectedIndex];
                const chu_giong = tuy_chon_duoc_chon ? tuy_chon_duoc_chon.text : 'Mặc định';
                const ten_giong_day_du = tuy_chon_duoc_chon ? (tuy_chon_duoc_chon.getAttribute('data-giong-ten') || chu_giong) : '';

                // Cho lưu mọi giọng, chỉ nhắc nhẹ nếu ngoại ngữ
                const ten_thuong = (ten_giong_day_du || chu_giong).toLowerCase();
                const la_giong_ngoai = ten_thuong.includes('david') || ten_thuong.includes('zira') || ten_thuong.includes('english');
                if (la_giong_ngoai) {
                    hien_thong_bao('Bạn đang chọn giọng tiếng Anh, đọc truyện tiếng Việt có thể không chuẩn', 'warning');
                }

                if (!isNaN(chi_so)) cau_hinh.dat('chi_so_giong', chi_so, true, true);
                cau_hinh.dat('ten_giong', ten_giong_day_du || '', true, true);

                const the_thong_tin = document.getElementById('thong-tin-giong');
                const nhan_giong_day_du = (tuy_chon_duoc_chon && tuy_chon_duoc_chon.getAttribute('title')) || chu_giong || ten_giong_day_du || 'Chưa rõ';
                if (the_thong_tin) {
                    the_thong_tin.textContent = chu_giong;
                    the_thong_tin.title = nhan_giong_day_du;
                }
                const van_ban_giong_tuy_chinh = document.getElementById('tuy-chinh-giong-van-ban');
                if (van_ban_giong_tuy_chinh) {
                    van_ban_giong_tuy_chinh.textContent = chu_giong;
                    van_ban_giong_tuy_chinh.title = nhan_giong_day_du;
                }
                const nut_kich_hoat_giong = document.getElementById('tuy-chinh-giong-kich-hoat');
                if (nut_kich_hoat_giong) nut_kich_hoat_giong.title = nhan_giong_day_du;
                this.bo_dieu_phoi.dieu_khien_trinh_phat?.gui_lenh?.('doi_giong_doc', { chi_so_giong: chi_so, ten_giong: ten_giong_day_du });
            });
        }
        gan_dau_vao('o-tich-tu-chuyen-chuong', 'tu_dong_chuyen_chuong', true, 'checked');
        gan_dau_vao('o-tich-phim-tat', 'bat_phim_tat', true, 'checked');
        gan_dau_vao('o-tich-doc-truyen', 'doc_ten_truyen', true, 'checked');
        gan_dau_vao('o-tich-doc-chuong', 'doc_ten_chuong', true, 'checked');
        gan_dau_vao('chon-tu-dong-fallback', 'thay_nhanh_web', true);

        // Cài đặt khoảng nghỉ dấu câu và xuống dòng
        const thiet_lap_o_nghi = (ma_o, khoa_cau_hinh) => {
            const the_nhap = document.getElementById(ma_o);
            if (!the_nhap) return;
            const gia_tri_nho_nhat = parseInt(the_nhap.getAttribute('min'), 10) || 0;
            const luu_gia_tri = (e) => {
                let gia_tri = parseFloat(the_nhap.value);
                if (isNaN(gia_tri) || gia_tri < gia_tri_nho_nhat) {
                    gia_tri = gia_tri_nho_nhat;
                    if (e && e.type === 'change') {
                        the_nhap.value = gia_tri_nho_nhat;
                        if (gia_tri_nho_nhat > 0) {
                            hien_thong_bao(`Khoảng nghỉ tối thiểu là ${gia_tri_nho_nhat}ms để chống nuốt đoạn trình duyệt`, 'warning');
                        }
                    }
                }
                if (e && e.type === 'input') {
                    cau_hinh.dat(khoa_cau_hinh, gia_tri, true, false);
                    return;
                }
                cau_hinh.dat(khoa_cau_hinh, gia_tri, true, true);
                this.bo_dieu_phoi.dieu_khien_trinh_phat?.gui_lenh?.('cap_nhat_cai_dat', { [khoa_cau_hinh]: gia_tri });
            };
            the_nhap.addEventListener('change', luu_gia_tri);
            the_nhap.addEventListener('input', luu_gia_tri);
        };
        thiet_lap_o_nghi('tam-dung-dau-phay', 'nghi_dau_phay');
        thiet_lap_o_nghi('tam-dung-dau-cham', 'nghi_dau_cham');
        thiet_lap_o_nghi('tam-dung-xuong-dong', 'nghi_xuong_dong');

        const the_chon_dong_co = document.getElementById('cong-cu-chon');

        if (the_chon_dong_co) {
            the_chon_dong_co.addEventListener('change', (e) => {
                const trinh_phat = this.bo_dieu_phoi.dieu_khien_trinh_phat;
                const may_cu = cau_hinh.lay('may_doc', true) || 'web';
                const ma_cong_cu_chon = e.target.value;
                cau_hinh.dat('may_doc', ma_cong_cu_chon, true, true);
                if (ma_cong_cu_chon !== may_cu) {
                    cau_hinh.dat('chi_so_giong', 0, true, true);
                    cau_hinh.dat('ten_giong', '', true, true);
                }
                const mang_dong_co = cau_hinh.lay('cong_cu_tuy_chinh', false) || [];
                const dong_co_khop = mang_dong_co.find(d => d.id === ma_cong_cu_chon);

                const da_doi_nguon = ma_cong_cu_chon !== may_cu;
                const du_lieu_cap_nhat = da_doi_nguon
                    ? { may_doc: ma_cong_cu_chon, chi_so_giong: 0, ten_giong: '', am_luong: 1.0 }
                    : { may_doc: ma_cong_cu_chon };

                const the_thanh_truot_am_luong = document.getElementById('am-luong-thanh-truot');
                if (the_thanh_truot_am_luong) {
                    const am_luong_toi_da = (ma_cong_cu_chon === 'web' || ma_cong_cu_chon === 'auto') ? 1.0 : 2.0;
                    const am_luong_luu = parseFloat(cau_hinh.lay('am_luong', true));
                    const muc_am_cu = Number.isFinite(am_luong_luu)
                        ? am_luong_luu
                        : (parseFloat(the_thanh_truot_am_luong.value) || 1.0);
                    the_thanh_truot_am_luong.max = am_luong_toi_da;
                    if (da_doi_nguon) {
                        the_thanh_truot_am_luong.value = '1';
                        const the_gia_tri_am_luong = document.getElementById('am-luong-gia-tri');
                        if (the_gia_tri_am_luong) the_gia_tri_am_luong.textContent = '100%';
                        this.cap_nhat_bieu_tuong_am_luong(1.0);
                        cau_hinh.dat('am_luong', 1.0, true, true);
                    } else if (muc_am_cu > am_luong_toi_da) {
                        the_thanh_truot_am_luong.value = am_luong_toi_da;
                        const the_gia_tri_am_luong = document.getElementById('am-luong-gia-tri');
                        if (the_gia_tri_am_luong) the_gia_tri_am_luong.textContent = Math.round(am_luong_toi_da * 100) + '%';
                        this.cap_nhat_bieu_tuong_am_luong(am_luong_toi_da);
                        cau_hinh.dat('am_luong', am_luong_toi_da, true, true);
                        du_lieu_cap_nhat.am_luong = am_luong_toi_da;
                    }
                } else if (da_doi_nguon) {
                    cau_hinh.dat('am_luong', 1.0, true, true);
                }

                this.hien_thi_danh_sach_dong_co();
                this.cap_nhat_trang_thai_nap_truoc(ma_cong_cu_chon);
                if (trinh_phat) {
                    trinh_phat.thoi_diem_doi_dong_co_tay = Date.now();
                    if (trinh_phat.trang_thai_phat_hien_tai) {
                        trinh_phat.trang_thai_phat_hien_tai.tam_du_phong_web = false;
                    }
                    trinh_phat.gui_lenh('cap_nhat_cai_dat', du_lieu_cap_nhat);
                    trinh_phat.cap_nhat_giao_dien_cong_cu(ma_cong_cu_chon, true);
                }

                const trang_thai = trinh_phat?.trang_thai_phat_hien_tai;
                const dang_phat_truc_tiep = Boolean(trang_thai && (trang_thai.dang_phat ?? trang_thai.la_dang_phat) && !(trang_thai.dang_tam_dung ?? trang_thai.la_tam_dung));
                if (dang_phat_truc_tiep && ma_cong_cu_chon !== 'web' && ma_cong_cu_chon !== 'auto' && ma_cong_cu_chon !== may_cu) {
                    trinh_phat?.hien_trang_thai_dang_tai_nguon_moi?.(ma_cong_cu_chon);
                }

                // Chỉ gỡ nhãn Tạm giới hạn khi gọi API thành công
                if (dong_co_khop && (dong_co_khop.da_vuot_han_muc || dong_co_khop['isQuotaExceeded'])) {
                    if (!dang_phat_truc_tiep || !trinh_phat?.id_tab_hien_tai) {
                        const chi_so_giong = ma_cong_cu_chon !== may_cu ? 0 : (parseInt(cau_hinh.lay('chi_so_giong', true), 10) || 0);
                        this.kiem_tra_lai_han_muc_dong_co(dong_co_khop, chi_so_giong);
                    }
                }
            });
            setTimeout(() => {
                const gia_tri_may_doc = String((cau_hinh && cau_hinh.lay('may_doc', true)) || 'web');
                if (Array.from(the_chon_dong_co.options).some(o => String(o.value) === gia_tri_may_doc)) {
                    the_chon_dong_co.value = gia_tri_may_doc;
                }
                if (the_chon_dong_co.cap_nhat_giao_dien_chon) {
                    the_chon_dong_co.cap_nhat_giao_dien_chon();
                }
                this.bo_dieu_phoi.dieu_khien_trinh_phat?.cap_nhat_giao_dien_cong_cu?.(the_chon_dong_co.value || 'web', true, true);
            }, 100);
        }

        const nut_mac_dinh_nap_truoc = document.getElementById('nut-mac-dinh-nap-truoc');
        if (nut_mac_dinh_nap_truoc) {
            this.gan_hieu_ung_xoay_mac_dinh(nut_mac_dinh_nap_truoc, () => {
                const goi_mac_dinh = {
                    bat_nap_truoc: true,
                    so_doan_nap_truoc: 3,
                    chia_doan_lon: true
                };
                cau_hinh.dat_nhieu_dong_bo(goi_mac_dinh);
                const o_so = document.getElementById('so-doan-nap-truoc');
                if (o_so) o_so.value = 3;
                const cong_tac_chia = document.getElementById('cong-tac-chia-doan-lon');
                if (cong_tac_chia) cong_tac_chia.checked = true;
                this.cap_nhat_trang_thai_nap_truoc();
                this.bo_dieu_phoi.dieu_khien_trinh_phat?.gui_lenh?.('cap_nhat_cai_dat', goi_mac_dinh);
                hien_thong_bao('Đã khôi phục nạp trước mặc định', 'success');
            });
        }

        const nut_banh_rang_nap_truoc = document.getElementById('nut-cai-dat-nap-truoc');
        const khung_cai_dat_nap_truoc = document.getElementById('khung-cai-dat-nap-truoc');
        if (nut_banh_rang_nap_truoc && khung_cai_dat_nap_truoc) {
            nut_banh_rang_nap_truoc.addEventListener('click', (e) => {
                e.stopPropagation();
                const dang_mo = khung_cai_dat_nap_truoc.style.display === 'flex';
                khung_cai_dat_nap_truoc.style.display = dang_mo ? 'none' : 'flex';
                nut_banh_rang_nap_truoc.classList.toggle('hoat-dong', !dang_mo);
                nut_banh_rang_nap_truoc.setAttribute('aria-expanded', dang_mo ? 'false' : 'true');
            });
        }

        const cong_tac_nap_truoc = document.getElementById('cong-tac-nap-truoc');
        if (cong_tac_nap_truoc) {
            cong_tac_nap_truoc.addEventListener('change', (e) => {
                const gia_tri = Boolean(e.target.checked);
                cau_hinh.dat('bat_nap_truoc', gia_tri, true, true);
                this.bo_dieu_phoi.dieu_khien_trinh_phat?.gui_lenh?.('cap_nhat_cai_dat', { bat_nap_truoc: gia_tri });
            });
        }

        const cong_tac_chia_doan = document.getElementById('cong-tac-chia-doan-lon');
        if (cong_tac_chia_doan) {
            cong_tac_chia_doan.addEventListener('change', (e) => {
                const gia_tri = Boolean(e.target.checked);
                cau_hinh.dat('chia_doan_lon', gia_tri, true, true);
                this.bo_dieu_phoi.dieu_khien_trinh_phat?.gui_lenh?.('cap_nhat_cai_dat', { chia_doan_lon: gia_tri });
            });
        }

        const o_so_doan_nap_truoc = document.getElementById('so-doan-nap-truoc');
        const luu_so_doan_nap_truoc = (gia_tri_tho) => {
            let so = parseInt(gia_tri_tho, 10);
            if (!Number.isFinite(so)) so = 3;
            so = Math.max(1, Math.min(12, so));
            if (o_so_doan_nap_truoc) o_so_doan_nap_truoc.value = so;
            cau_hinh.dat('so_doan_nap_truoc', so, true, true);
            this.bo_dieu_phoi.dieu_khien_trinh_phat?.gui_lenh?.('cap_nhat_cai_dat', { so_doan_nap_truoc: so });
        };
        if (o_so_doan_nap_truoc) {
            o_so_doan_nap_truoc.addEventListener('change', (e) => luu_so_doan_nap_truoc(e.target.value));
        }
        const nut_giam_nap_truoc = document.getElementById('giam-doan-nap-truoc');
        if (nut_giam_nap_truoc && o_so_doan_nap_truoc) {
            nut_giam_nap_truoc.addEventListener('click', () => {
                luu_so_doan_nap_truoc((parseInt(o_so_doan_nap_truoc.value, 10) || 3) - 1);
            });
        }
        const nut_tang_nap_truoc = document.getElementById('tang-doan-nap-truoc');
        if (nut_tang_nap_truoc && o_so_doan_nap_truoc) {
            nut_tang_nap_truoc.addEventListener('click', () => {
                luu_so_doan_nap_truoc((parseInt(o_so_doan_nap_truoc.value, 10) || 3) + 1);
            });
        }

        const nut_tat_tieng = document.getElementById('nut-tat-tieng');
        if (nut_tat_tieng && the_am_luong) {
            nut_tat_tieng.addEventListener('click', () => {
                if (parseFloat(the_am_luong.value) > 0) {
                    this.am_luong_truoc = parseFloat(the_am_luong.value);
                    the_am_luong.value = 0;
                } else {
                    the_am_luong.value = this.am_luong_truoc || 1;
                }
                the_am_luong.dispatchEvent(new Event('input'));
                the_am_luong.dispatchEvent(new Event('change'));
            });
        }

        document.querySelectorAll('.tam-dung-buoc-nut').forEach(nut_bam => {
            nut_bam.addEventListener('click', () => {
                const input = document.getElementById(nut_bam.getAttribute('data-muc-tieu'));
                if (!input) return;
                const buoc_thay_doi = parseInt(nut_bam.getAttribute('data-buoc-thay-doi'), 10);
                const gia_tri_nho_nhat = parseInt(input.getAttribute('min'), 10) || 0;
                const hien_tai = parseInt(input.value, 10) || 0;
                let tiep_theo;
                if (buoc_thay_doi < 0) {
                    if (hien_tai <= gia_tri_nho_nhat) {
                        tiep_theo = gia_tri_nho_nhat;
                    } else if (hien_tai - 100 < gia_tri_nho_nhat) {
                        tiep_theo = gia_tri_nho_nhat;
                    } else {
                        tiep_theo = hien_tai + buoc_thay_doi;
                    }
                } else {
                    if (hien_tai === gia_tri_nho_nhat && gia_tri_nho_nhat % 100 !== 0) {
                        tiep_theo = Math.ceil(gia_tri_nho_nhat / 100) * 100;
                    } else {
                        tiep_theo = hien_tai + buoc_thay_doi;
                    }
                }
                input.value = Math.max(gia_tri_nho_nhat, tiep_theo);
                input.dispatchEvent(new Event('input'));
                input.dispatchEvent(new Event('change'));
            });
        });

        const nut_khoi_phuc_ngat_nghi = document.getElementById('nut-dat-lai-tam-dung-mac-dinh');
        if (nut_khoi_phuc_ngat_nghi) {
            this.gan_hieu_ung_xoay_mac_dinh(nut_khoi_phuc_ngat_nghi, () => {
                const mac_dinh = {
                    'tam-dung-dau-phay': 300,
                    'tam-dung-dau-cham': 800,
                    'tam-dung-xuong-dong': 1200
                };
                Object.entries(mac_dinh).forEach(([ma_o, gia_tri]) => {
                    const the_nhap = document.getElementById(ma_o);
                    if (the_nhap) the_nhap.value = gia_tri;
                });
                const goi_mac_dinh = Object.fromEntries([
                    ['nghi_dau_phay', 300],
                    ['nghi_dau_cham', 800],
                    ['nghi_xuong_dong', 1200]
                ]);
                cau_hinh.dat_nhieu_dong_bo(goi_mac_dinh);
                this.bo_dieu_phoi.dieu_khien_trinh_phat?.gui_lenh?.('cap_nhat_cai_dat', goi_mac_dinh);
                hien_thong_bao('Đã khôi phục khoảng nghỉ mặc định', 'success');
            });
        }

        const nut_banh_rang_nghi = document.getElementById('nut-cai-dat-nghi');
        const khung_cai_dat_nghi = document.getElementById('khung-cai-dat-nghi');
        if (nut_banh_rang_nghi && khung_cai_dat_nghi) {
            nut_banh_rang_nghi.addEventListener('click', (e) => {
                e.stopPropagation();
                const dang_mo = khung_cai_dat_nghi.style.display === 'flex';
                khung_cai_dat_nghi.style.display = dang_mo ? 'none' : 'flex';
                nut_banh_rang_nghi.classList.toggle('hoat-dong', !dang_mo);
                nut_banh_rang_nghi.setAttribute('aria-expanded', dang_mo ? 'false' : 'true');
            });
        }

        const nut_ghi_chu = document.getElementById('nut-hien-tam-dung-ghi-chu');
        const noi_dung_ghi_chu = document.getElementById('tam-dung-ghi-chu-noi-dung');
        if (nut_ghi_chu && noi_dung_ghi_chu) {
            nut_ghi_chu.addEventListener('click', (e) => {
                e.stopPropagation();
                const dang_an = noi_dung_ghi_chu.style.display === 'none';
                noi_dung_ghi_chu.style.display = dang_an ? 'block' : 'none';
                const ma_bieu_tuong = `<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`;
                nut_ghi_chu.innerHTML = dang_an ? `${ma_bieu_tuong} Ẩn lưu ý` : `${ma_bieu_tuong} Xem lưu ý`;
            });
        }
    },

// === Từ điển phát âm và danh sách công cụ ===

    huy_toan_bo_marquee_tu_dien() {
        if (this.danh_sach_marquee_tu_dien && this.danh_sach_marquee_tu_dien.length > 0) {
            this.danh_sach_marquee_tu_dien.forEach(muc_phan_tu => muc_phan_tu.huy());
            this.danh_sach_marquee_tu_dien = [];
        }
    },

    // Kích hoạt cuộn chữ dài trong danh sách từ điển
    kich_hoat_marquee_tu_dien() {
        if (this.danh_sach_marquee_tu_dien && this.danh_sach_marquee_tu_dien.length > 0) {
            requestAnimationFrame(() => {
                this.danh_sach_marquee_tu_dien.forEach(muc_phan_tu => {
                    muc_phan_tu.tinh_toan();
                    if (muc_phan_tu.dang_hover()) muc_phan_tu.bat_dau();
                });
            });
        }
    },

    // Tạm dừng hiệu ứng cuộn chữ của từ điển
    tam_dung_marquee_tu_dien() {
        if (this.danh_sach_marquee_tu_dien && this.danh_sach_marquee_tu_dien.length > 0) {
            this.danh_sach_marquee_tu_dien.forEach(muc_phan_tu => muc_phan_tu.dung(false));
        }
    },

    // Hiển thị danh sách quy tắc từ điển phát âm
    hien_thi_tu_dien() {
        const danh_sach_tu_dien = document.getElementById('tu-dien-danh-sach');
        if (!danh_sach_tu_dien) return;
        this.huy_toan_bo_marquee_tu_dien();
        const mang_tu_dien = cau_hinh.lay('tu_dien_tuy_chinh', false) || [];
        danh_sach_tu_dien.innerHTML = '';
        if (mang_tu_dien.length === 0) {
            danh_sach_tu_dien.innerHTML = '<div style="font-size: var(--co-chu-co-ban, 13px); color: var(--van-ban-da-tat-tieng); text-align: center; padding: 10px 0; font-style: italic;">Chưa có quy tắc nào</div>';
            return;
        }

        mang_tu_dien.forEach((phan_tu_muc, chi_so) => {
            const div = document.createElement('div');
            div.className = 'tu-dien-muc-hang';
            const thoat_html = (chuoi_tam) => (chuoi_tam || '').replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
            const tu_goc = phan_tu_muc[0] || '';
            const tu_thay = phan_tu_muc[1] || '';
            div.innerHTML = `
                <div class="khung-chu-tu-dien o-tu-goc marquee-duong-dan"><span class="chu-tu-dien marquee-van-ban">${thoat_html(tu_goc)}</span></div>
                <svg class="mui-ten-tu-dien" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--van-ban-da-tat-tieng)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="opacity: 0.7;"><path d="M5 12h14"/><path d="m13 18 6-6-6-6"/></svg>
                <div class="khung-chu-tu-dien o-tu-thay marquee-duong-dan"><span class="chu-tu-dien marquee-van-ban">${thoat_html(tu_thay)}</span></div>
                <button type="button" class="nut-xoa nut-xoa-tu-dien" data-chi-so="${chi_so}" title="Xóa quy tắc" aria-label="Xóa quy tắc">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                </button>
            `;
            danh_sach_tu_dien.appendChild(div);

            const khung_goc = div.querySelector('.o-tu-goc');
            const chu_goc = khung_goc ? khung_goc.querySelector('.chu-tu-dien') : null;
            const khung_thay = div.querySelector('.o-tu-thay');
            const chu_thay = khung_thay ? khung_thay.querySelector('.chu-tu-dien') : null;
            const nhom_marquee = tao_nhom_marquee_dong_bo(
                div,
                [
                    { khung: khung_goc, chu: chu_goc, tieu_de_goc: tu_goc },
                    { khung: khung_thay, chu: chu_thay, tieu_de_goc: tu_thay }
                ],
                { lop_chay_chu: 'dang-chay-chu', cap_nhat_tieu_de: true }
            );
            this.danh_sach_marquee_tu_dien.push(nhom_marquee);
        });

        this.kich_hoat_marquee_tu_dien();

        danh_sach_tu_dien.querySelectorAll('.nut-xoa-tu-dien').forEach(nut_bam => {
            nut_bam.addEventListener('click', (e) => {
                const chi_so_muc = parseInt(e.currentTarget.getAttribute('data-chi-so'));
                let tu_dien_hien_tai = cau_hinh.lay('tu_dien_tuy_chinh', false) || [];
                tu_dien_hien_tai.splice(chi_so_muc, 1);
                cau_hinh.luu_tu_dien(tu_dien_hien_tai);
                this.hien_thi_tu_dien();
                hien_thong_bao('Đã xóa quy tắc!', 'success');
            });
        });
    },

    // Khởi tạo khung thêm và quản lý từ điển
    khoi_tao_tu_dien() {
        const cap_nhat_tieu_de_o_nhap = (o_nhap) => {
            if (!o_nhap) return;
            if (o_nhap.value && o_nhap.scrollWidth > o_nhap.clientWidth + 1) {
                o_nhap.setAttribute('title', o_nhap.value);
            } else {
                o_nhap.removeAttribute('title');
            }
        };

        const cap_nhat_ba_cham_o_nhap = (o_nhap) => {
            if (!o_nhap) return;
            const khung_boc = o_nhap.closest('.khung-o-nhap-tu-dien');
            if (!khung_boc) return;
            const dang_focus = document.activeElement === o_nhap;
            if (!dang_focus || !o_nhap.value) {
                khung_boc.classList.remove('hien-ba-cham-trai', 'hien-ba-cham-phai');
                return;
            }
            const co_trai = o_nhap.scrollLeft > 1;
            const co_phai = (o_nhap.scrollLeft + o_nhap.clientWidth) < (o_nhap.scrollWidth - 1);
            khung_boc.classList.toggle('hien-ba-cham-trai', co_trai);
            khung_boc.classList.toggle('hien-ba-cham-phai', co_phai);
        };

        const hen_cap_nhat_ba_cham = (o_nhap) => {
            cap_nhat_ba_cham_o_nhap(o_nhap);
            if (typeof requestAnimationFrame === 'function') {
                requestAnimationFrame(() => cap_nhat_ba_cham_o_nhap(o_nhap));
            }
        };

        const o_tu_goc_nhap = document.getElementById('tu-dien-nguon-goc');
        const o_tu_thay_nhap = document.getElementById('tu-dien-thay-the');
        for (const o_nhap of [o_tu_goc_nhap, o_tu_thay_nhap]) {
            if (!o_nhap) continue;
            o_nhap.addEventListener('input', () => {
                cap_nhat_tieu_de_o_nhap(o_nhap);
                hen_cap_nhat_ba_cham(o_nhap);
            });
            o_nhap.addEventListener('scroll', () => cap_nhat_ba_cham_o_nhap(o_nhap));
            o_nhap.addEventListener('keyup', () => hen_cap_nhat_ba_cham(o_nhap));
            o_nhap.addEventListener('click', () => hen_cap_nhat_ba_cham(o_nhap));
            o_nhap.addEventListener('focus', () => hen_cap_nhat_ba_cham(o_nhap));
            o_nhap.addEventListener('compositionend', () => {
                cap_nhat_tieu_de_o_nhap(o_nhap);
                hen_cap_nhat_ba_cham(o_nhap);
            });
            o_nhap.addEventListener('blur', () => {
                o_nhap.scrollLeft = 0;
                cap_nhat_tieu_de_o_nhap(o_nhap);
                const khung_boc = o_nhap.closest('.khung-o-nhap-tu-dien');
                if (khung_boc) khung_boc.classList.remove('hien-ba-cham-trai', 'hien-ba-cham-phai');
            });
        }

        if (!this.da_gan_quan_sat_tu_dien) {
            this.da_gan_quan_sat_tu_dien = true;
            const bang_chinh = document.getElementById('bang-cai-dat');
            if (bang_chinh && window.ResizeObserver) {
                const quan_sat = new ResizeObserver((muc_doi) => {
                    for (const muc of muc_doi) {
                        if (muc.contentRect.width > 50) this.kich_hoat_marquee_tu_dien();
                        else this.tam_dung_marquee_tu_dien();
                    }
                });
                quan_sat.observe(bang_chinh);
            }
        }

        this.hien_thi_tu_dien();
        const nut_them_tu_dien = document.getElementById('nut-them-tu-dien');
        if (nut_them_tu_dien) {
            nut_them_tu_dien.addEventListener('click', () => {
                const o_tu_goc = document.getElementById('tu-dien-nguon-goc');
                const o_tu_thay_the = document.getElementById('tu-dien-thay-the');
                if (!o_tu_goc || !o_tu_thay_the) return;
                const origin = o_tu_goc.value.trim();
                const replace = o_tu_thay_the.value.trim();
                if (!origin) {
                    hien_thong_bao('Vui lòng nhập từ lỗi cần sửa!', 'warning');
                    return;
                }
                let tu_dien = cau_hinh.lay('tu_dien_tuy_chinh', false) || [];
                const chi_so_muc = tu_dien.findIndex(phan_tu_muc => phan_tu_muc[0].toLowerCase() === origin.toLowerCase());
                if (chi_so_muc !== -1) tu_dien[chi_so_muc][1] = replace;
                else tu_dien.push([origin, replace]);

                cau_hinh.luu_tu_dien(tu_dien);
                o_tu_goc.value = '';
                o_tu_thay_the.value = '';
                o_tu_goc.scrollLeft = 0;
                o_tu_thay_the.scrollLeft = 0;
                o_tu_goc.removeAttribute('title');
                o_tu_thay_the.removeAttribute('title');
                cap_nhat_ba_cham_o_nhap(o_tu_goc);
                cap_nhat_ba_cham_o_nhap(o_tu_thay_the);
                this.hien_thi_tu_dien();
                hien_thong_bao('Đã lưu quy tắc thành công!', 'success');
            });
        }
    },

    // Khởi tạo SVG mũi tên cho khung chọn tùy chỉnh
    dam_bao_mui_ten_chon(hop_chua) {
        if (!hop_chua) return null;
        const kich_hoat = hop_chua.querySelector('.tuy-chinh-chon-kich-hoat');
        if (!kich_hoat) return null;
        let mui_ten = kich_hoat.querySelector('.tuy-chinh-chon-mui-ten');
        if (!mui_ten) {
            const ns = 'http://www.w3.org/2000/svg';
            mui_ten = document.createElementNS(ns, 'svg');
            mui_ten.setAttribute('class', 'tuy-chinh-chon-mui-ten');
            mui_ten.setAttribute('viewBox', '0 0 24 24');
            mui_ten.setAttribute('fill', 'none');
            mui_ten.setAttribute('stroke', 'currentColor');
            mui_ten.setAttribute('stroke-width', '2.5');
            mui_ten.setAttribute('stroke-linecap', 'round');
            mui_ten.setAttribute('stroke-linejoin', 'round');
            mui_ten.setAttribute('aria-hidden', 'true');
            const net = document.createElementNS(ns, 'polyline');
            net.setAttribute('points', '6 9 12 15 18 9');
            mui_ten.appendChild(net);
            kich_hoat.appendChild(mui_ten);
        }
        if (mui_ten.dataset.gocXoay === undefined) {
            const goc_mac_dinh = hop_chua.classList.contains('tha-tang') ? 180 : 0;
            mui_ten.dataset.gocXoay = String(goc_mac_dinh);
            mui_ten.dataset.dangMo = 'false';
            mui_ten.style.transform = `rotate(${goc_mac_dinh}deg)`;
        }
        return mui_ten;
    },

    // Cập nhật trạng thái mở và xoay mũi tên 180°
    dat_trang_thai_danh_sach_chon(danh_sach, mo_moi) {
        if (!danh_sach) return;
        const dang_mo_moi = Boolean(mo_moi);
        danh_sach.classList.toggle('hien', dang_mo_moi);
        const hop_chua = danh_sach.closest('.tuy-chinh-chon-khung-chua');
        const mui_ten = this.dam_bao_mui_ten_chon(hop_chua);
        if (!mui_ten) return;
        const dang_mo_truoc = mui_ten.dataset.dangMo === 'true';
        if (dang_mo_truoc === dang_mo_moi) return;
        const goc_moi = (Number(mui_ten.dataset.gocXoay) || 0) + 180;
        mui_ten.dataset.gocXoay = String(goc_moi);
        mui_ten.dataset.dangMo = String(dang_mo_moi);
        mui_ten.style.transform = `rotate(${goc_moi}deg)`;
    },

    // Khởi tạo danh sách chọn tùy chỉnh và mũi tên
    khoi_tao_tuy_chon() {
        document.querySelectorAll('.tuy-chinh-chon-khung-chua').forEach(hop_chua => {
            this.dam_bao_mui_ten_chon(hop_chua);
        });
        // Đóng các danh sách chọn và gỡ trạng thái nút
        const dong_tat_ca_danh_sach_chon = (tru_danh_sach = null) => {
            document.querySelectorAll('.tuy-chinh-chon-danh-sach-tha.hien').forEach(d => {
                if (d !== tru_danh_sach) this.dat_trang_thai_danh_sach_chon(d, false);
            });
            if (!tru_danh_sach || tru_danh_sach.id !== 'tts-nhanh-trinh-don') {
                const huy_hieu = document.getElementById('tts-huy-hieu');
                if (huy_hieu) {
                    huy_hieu.classList.remove('hoat-dong');
                    huy_hieu.setAttribute('aria-expanded', 'false');
                }
            }
        };

        document.addEventListener('click', (e) => {
            if (e.target.closest('#tts-nhanh-trinh-don')) return;
            const trong_vung = e.target.closest('.tuy-chinh-chon-khung-chua');
            if (!trong_vung) {
                dong_tat_ca_danh_sach_chon();
                return;
            }
            const nut_bam = e.target.closest('.tuy-chinh-chon-kich-hoat');
            if (nut_bam) {
                const hop_chua = nut_bam.closest('.tuy-chinh-chon-khung-chua');
                const danh_sach = hop_chua.querySelector('.tuy-chinh-chon-danh-sach-tha');
                dong_tat_ca_danh_sach_chon(danh_sach);
                if (danh_sach) this.dat_trang_thai_danh_sach_chon(danh_sach, !danh_sach.classList.contains('hien'));
            }
        });

        this.cai_dat_o_chon_tinh('tuy-chinh-trai-loai', 'van-ban-trai-loai', 'danh-sach-tha-trai-loai');
        this.cai_dat_o_chon_tinh('tuy-chinh-phai-loai', 'van-ban-phai-loai', 'danh-sach-tha-phai-loai');
        this.cai_dat_o_chon_tinh('tuy-chinh-toan-tu', 'van-ban-toan-tu', 'danh-sach-tha-toan-tu');

        const the_chon_dong_co = document.getElementById('cong-cu-chon');
        if (the_chon_dong_co) {
            the_chon_dong_co.cap_nhat_giao_dien_chon = () => this.hien_thi_danh_sach_dong_co();
        }
        this.hien_thi_danh_sach_dong_co();
        this.cai_dat_o_chon_tinh('chon-tu-dong-dung', 'tuy-chinh-tu-dung-van-ban', 'tuy-chinh-tu-dung-danh-sach-tha', true);
        this.cai_dat_o_chon_tinh('giong-chon', 'tuy-chinh-giong-van-ban', 'tuy-chinh-giong-danh-sach-tha', true);
        const the_phan_doan_du_phong = document.getElementById('fallback-doan');
        const the_chon_du_phong = document.getElementById('chon-tu-dong-fallback');
        if (the_phan_doan_du_phong && the_chon_du_phong) {
            const cap_nhat_phan_doan = () => {
                const gia_tri_chon = the_chon_du_phong.value;
                the_phan_doan_du_phong.setAttribute('data-gia-tri', gia_tri_chon);
                the_phan_doan_du_phong.querySelectorAll('.doan-muc').forEach(phan_tu_muc => {
                    if (phan_tu_muc.getAttribute('data-gia-tri') === gia_tri_chon) phan_tu_muc.classList.add('hoat-dong');
                    else phan_tu_muc.classList.remove('hoat-dong');
                });
            };
            the_chon_du_phong.addEventListener('change', cap_nhat_phan_doan);
            the_chon_du_phong.cap_nhat_giao_dien_chon = cap_nhat_phan_doan;
            
            the_phan_doan_du_phong.querySelectorAll('.doan-muc').forEach(phan_tu_muc => {
                phan_tu_muc.addEventListener('click', () => {
                    the_chon_du_phong.value = phan_tu_muc.getAttribute('data-gia-tri');
                    the_chon_du_phong.dispatchEvent(new Event('change'));
                });
            });
            setTimeout(cap_nhat_phan_doan, 50);
        }
        
        const nut_xoa_dong_co = document.getElementById('nut-xoa-cong-cu');
        if (nut_xoa_dong_co) {
            nut_xoa_dong_co.addEventListener('click', () => this.xoa_dong_co_hien_tai());
        }
    },

    // === Thành phần ô chọn và mục danh sách ===

    tach_nhan_va_sao(van_ban) {
        const noi_dung = String(van_ban || '');
        const khop_sao = noi_dung.match(/^(.*?)\s+(\((?:\d+(?:\.\d+)?★|Miễn phí)\))$/i);
        if (!khop_sao) return { nhan: noi_dung, sao: '' };
        return { nhan: khop_sao[1], sao: khop_sao[2] };
    },

    // Tách tên giọng đọc và giới tính khỏi nhãn
    tach_nhan_va_gioi_tinh(van_ban) {
        const noi_dung = String(van_ban || '');
        const khop = noi_dung.match(/^(.*?)\s+\((Nam|Nữ)\)$/i);
        if (!khop) return { nhan: noi_dung, gioi_tinh: '' };
        return { nhan: khop[1], gioi_tinh: khop[2] };
    },

    // Thiết lập dropdown tùy chỉnh cho thẻ select tĩnh
    cai_dat_o_chon_tinh(id_chon_goc, id_van_ban, id_khung_chon, them_id_van_ban = false) {
        const o_chon_goc = document.getElementById(id_chon_goc);
        const khung_chon = document.getElementById(id_khung_chon);
        let van_ban_hien_thi = document.getElementById(id_van_ban);

        if (them_id_van_ban && !van_ban_hien_thi && o_chon_goc && khung_chon) {
            const hop_chua = khung_chon.closest('.tuy-chinh-chon-khung-chua');
            if (hop_chua) {
                const kich_hoat = hop_chua.querySelector('.tuy-chinh-chon-kich-hoat');
                if (kich_hoat) {
                    if (kich_hoat.querySelector('span')) van_ban_hien_thi = kich_hoat.querySelector('span');
                    else {
                        kich_hoat.innerHTML = `<span id="${id_van_ban}"></span>`;
                        van_ban_hien_thi = document.getElementById(id_van_ban);
                    }
                }
            }
        }

        if (!o_chon_goc || !khung_chon || !van_ban_hien_thi) return;

        const lay_ten_day_du_tuy_chon = (phan_tu_chon) => {
            if (!phan_tu_chon) return 'Chưa rõ';
            return (phan_tu_chon.getAttribute('title') || phan_tu_chon.getAttribute('data-giong-ten') || phan_tu_chon.textContent || '').trim() || 'Chưa rõ';
        };

        const gan_chu_thich_nut_chon = (ten_day_du) => {
            const gia_tri_chu_thich = (ten_day_du || '').trim() || 'Chưa rõ';
            van_ban_hien_thi.title = gia_tri_chu_thich;
            const nut_kich_hoat = van_ban_hien_thi.closest('.tuy-chinh-chon-kich-hoat');
            if (nut_kich_hoat) nut_kich_hoat.title = gia_tri_chu_thich;
        };

        const cap_nhat = () => {
            khung_chon.innerHTML = '';
            const lua_chon_da_chon = o_chon_goc.options[o_chon_goc.selectedIndex];
            if (lua_chon_da_chon) {
                van_ban_hien_thi.textContent = id_chon_goc === 'dong-co-loai'
                    ? this.tach_nhan_va_sao(lua_chon_da_chon.textContent).nhan
                    : lua_chon_da_chon.textContent;
                gan_chu_thich_nut_chon(lay_ten_day_du_tuy_chon(lua_chon_da_chon));
            } else {
                gan_chu_thich_nut_chon('Chưa rõ');
            }

            Array.from(o_chon_goc.children).forEach(con => {
                if (con.tagName === 'OPTGROUP') {
                    const nhom = document.createElement('div');
                    nhom.className = 'tuy-chinh-nhom-tuy-chon';
                    nhom.textContent = con.label;
                    khung_chon.appendChild(nhom);
                    Array.from(con.children).forEach(phan_tu_chon => {
                        khung_chon.appendChild(this.tao_muc(phan_tu_chon, true, o_chon_goc, khung_chon));
                    });
                } else if (con.tagName === 'OPTION') {
                    khung_chon.appendChild(this.tao_muc(con, false, o_chon_goc, khung_chon));
                }
            });
        };

        o_chon_goc.addEventListener('change', cap_nhat);
        o_chon_goc.cap_nhat_giao_dien_chon = cap_nhat;
        cap_nhat();
    },

    // Tạo một dòng tùy chọn trong dropdown tùy chỉnh
    tao_muc(phan_tu_chon, co_thut_le, o_chon_goc, khung_chon, cho_phep_xoa = false) {
        const muc = document.createElement('div');
        muc.className = 'tuy-chinh-tuy-chon';
        if (co_thut_le) muc.style.paddingLeft = '24px';
        if (phan_tu_chon.selected) muc.classList.add('da-chon');
        if (phan_tu_chon.disabled) muc.classList.add('vo-hieu');
        const noi_dung_muc = phan_tu_chon.textContent || '';
        const { nhan, sao } = this.tach_nhan_va_sao(noi_dung_muc);
        const { nhan: nhan_giong, gioi_tinh } = sao ? { nhan: noi_dung_muc, gioi_tinh: '' } : this.tach_nhan_va_gioi_tinh(noi_dung_muc);
        const co_nut_xoa = Boolean(cho_phep_xoa && phan_tu_chon.value && phan_tu_chon.value !== 'web');
        if (co_nut_xoa) {
            muc.classList.add('tuy-chon-co-xoa');
            const bi_gioi_han = /\s+-\s+Tạm giới hạn$/i.test(noi_dung_muc);
            const ten_sach = noi_dung_muc.replace(/\s+-\s+Tạm giới hạn$/i, '');
            const phan_nhan = document.createElement('span');
            phan_nhan.className = 'tuy-chinh-tuy-chon-nhan';
            phan_nhan.textContent = ten_sach;
            const nut_xoa = document.createElement('button');
            nut_xoa.type = 'button';
            nut_xoa.className = 'nut-xoa nut-xoa-dong-co';
            nut_xoa.title = 'Xóa nguồn đọc này';
            nut_xoa.setAttribute('aria-label', 'Xóa nguồn đọc này');
            nut_xoa.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
            nut_xoa.addEventListener('click', (e) => {
                e.stopPropagation();
                this.dat_trang_thai_danh_sach_chon(khung_chon, false);
                this.xoa_dong_co_theo_id(phan_tu_chon.value, ten_sach);
            });
            muc.appendChild(phan_nhan);
            if (bi_gioi_han) {
                const the_gioi_han = document.createElement('span');
                the_gioi_han.className = 'tts-nhanh-the-loi';
                the_gioi_han.textContent = 'Tạm giới hạn';
                muc.appendChild(the_gioi_han);
            }
            muc.appendChild(nut_xoa);
        } else if (sao) {
            muc.classList.add('tuy-chinh-tuy-chon-co-sao');
            const phan_nhan = document.createElement('span');
            phan_nhan.className = 'tuy-chinh-tuy-chon-nhan';
            phan_nhan.textContent = nhan;
            const phan_sao = document.createElement('span');
            phan_sao.className = 'tuy-chinh-tuy-chon-sao';
            phan_sao.textContent = sao.replace(/^\(|\)$/g, '');
            muc.appendChild(phan_nhan);
            muc.appendChild(phan_sao);
        } else if (gioi_tinh) {
            muc.classList.add('tuy-chinh-tuy-chon-co-sao');
            const phan_nhan = document.createElement('span');
            phan_nhan.className = 'tuy-chinh-tuy-chon-nhan';
            phan_nhan.textContent = nhan_giong;
            const phan_gioi_tinh = document.createElement('span');
            const la_nam = gioi_tinh.toLowerCase() === 'nam';
            phan_gioi_tinh.className = `the-gioi-tinh-giong ${la_nam ? 'gioi-tinh-nam' : 'gioi-tinh-nu'}`;
            phan_gioi_tinh.textContent = la_nam ? 'Nam' : 'Nữ';
            muc.appendChild(phan_nhan);
            muc.appendChild(phan_gioi_tinh);
        } else {
            muc.textContent = noi_dung_muc;
        }
        muc.title = (phan_tu_chon.getAttribute('title') || phan_tu_chon.getAttribute('data-giong-ten') || noi_dung_muc).trim() || 'Chưa rõ';
        muc.addEventListener('click', (e) => {
            e.stopPropagation();
            if (phan_tu_chon.disabled) return;
            phan_tu_chon.selected = true;
            o_chon_goc.value = phan_tu_chon.value;
            this.dat_trang_thai_danh_sach_chon(khung_chon, false);
            o_chon_goc.dispatchEvent(new Event('change'));
        });
        return muc;
    },

    // Làm mới giao diện hiển thị của dropdown tùy chỉnh
    cap_nhat_giao_dien(id_chon_goc) {
        const o_chon_goc = document.getElementById(id_chon_goc);
        if (o_chon_goc && typeof o_chon_goc.cap_nhat_giao_dien_chon === 'function') {
            o_chon_goc.cap_nhat_giao_dien_chon();
        }
    },

    // === Danh sách công cụ và nút thao tác ===

    hien_thi_danh_sach_dong_co() {
        const the_chon_dong_co = document.getElementById('cong-cu-chon');
        const khung_chon = document.getElementById('tuy-chinh-cong-cu-danh-sach-tha');
        let van_ban_hien_thi = document.getElementById('tuy-chinh-cong-cu-van-ban');

        if (!the_chon_dong_co || !khung_chon) return;

        if (!van_ban_hien_thi) {
            const hop_chua = khung_chon.closest('.tuy-chinh-chon-khung-chua');
            if (hop_chua) {
                const kich_hoat = hop_chua.querySelector('.tuy-chinh-chon-kich-hoat');
                if (kich_hoat) {
                    if (kich_hoat.querySelector('span')) van_ban_hien_thi = kich_hoat.querySelector('span');
                    else {
                        kich_hoat.innerHTML = `<span id="tuy-chinh-cong-cu-van-ban"></span>`;
                        van_ban_hien_thi = document.getElementById('tuy-chinh-cong-cu-van-ban');
                    }
                }
            }
        }

        khung_chon.innerHTML = '';
        
        const cac_dong_co_tuy_chinh = cau_hinh.lay('cong_cu_tuy_chinh', false) || [];
        const tap_id_dong_co = new Set(cac_dong_co_tuy_chinh.map(e => String(e.id)));
        Array.from(the_chon_dong_co.options).forEach(phan_tu_chon => {
            if (phan_tu_chon.value !== 'web' && !tap_id_dong_co.has(String(phan_tu_chon.value))) {
                phan_tu_chon.remove();
            }
        });
        cac_dong_co_tuy_chinh.forEach(cong_cu => {
            const id_chuan = String(cong_cu.id);
            const nhan_hien_thi = cong_cu.da_vuot_han_muc ? `${cong_cu.name} - Tạm giới hạn` : cong_cu.name;
            const tuy_chon_cu = Array.from(the_chon_dong_co.options).find(o => String(o.value) === id_chuan);
            if (!tuy_chon_cu) {
                const phan_tu_chon = document.createElement('option');
                phan_tu_chon.value = id_chuan;
                phan_tu_chon.textContent = nhan_hien_thi;
                the_chon_dong_co.appendChild(phan_tu_chon);
            } else if (tuy_chon_cu.textContent !== nhan_hien_thi) {
                tuy_chon_cu.textContent = nhan_hien_thi;
            }
        });

        // Khôi phục máy đọc sau khi nạp danh sách
        const may_doc_luu = String((cau_hinh && cau_hinh.lay('may_doc', true)) || 'web');
        const co_lua_chon_luu = Array.from(the_chon_dong_co.options).some(o => String(o.value) === may_doc_luu);
        the_chon_dong_co.value = co_lua_chon_luu ? may_doc_luu : 'web';

        const lua_chon_da_chon = the_chon_dong_co.options[the_chon_dong_co.selectedIndex];
        if (van_ban_hien_thi) {
            const ten_dong_co = lua_chon_da_chon ? lua_chon_da_chon.textContent.trim() : '';
            if (lua_chon_da_chon) van_ban_hien_thi.textContent = lua_chon_da_chon.textContent;
            const gia_tri_chu_thich = ten_dong_co || 'Chưa rõ';
            van_ban_hien_thi.title = gia_tri_chu_thich;
            const nut_kich_hoat = van_ban_hien_thi.closest('.tuy-chinh-chon-kich-hoat');
            if (nut_kich_hoat) nut_kich_hoat.title = gia_tri_chu_thich;
        }

        const nut_xoa = document.getElementById('nut-xoa-cong-cu');
        const la_nguon_ngoai = Boolean(the_chon_dong_co.value && the_chon_dong_co.value !== 'web');
        if (nut_xoa) {
            nut_xoa.style.display = la_nguon_ngoai ? 'inline-flex' : 'none';
            nut_xoa.disabled = !la_nguon_ngoai;
            nut_xoa.setAttribute('aria-hidden', la_nguon_ngoai ? 'false' : 'true');
            if (la_nguon_ngoai) nut_xoa.removeAttribute('tabindex');
            else nut_xoa.setAttribute('tabindex', '-1');
        }

        Array.from(the_chon_dong_co.children).forEach(con => {
            if (con.tagName === 'OPTGROUP') {
                const nhom = document.createElement('div');
                nhom.className = 'tuy-chinh-nhom-tuy-chon';
                nhom.textContent = con.label;
                khung_chon.appendChild(nhom);
                Array.from(con.children).forEach(phan_tu_chon => {
                    khung_chon.appendChild(this.tao_muc(phan_tu_chon, true, the_chon_dong_co, khung_chon, true));
                });
            } else if (con.tagName === 'OPTION' && !con.value.startsWith('khac_')) {
                khung_chon.appendChild(this.tao_muc(con, false, the_chon_dong_co, khung_chon, true));
            }
        });

        const dong_co_tuy_chinh_thuc = cac_dong_co_tuy_chinh.filter(e => e.id.startsWith('khac_'));
        if (dong_co_tuy_chinh_thuc.length > 0) {
            const nhom_tuy_chinh = document.createElement('div');
            nhom_tuy_chinh.className = 'tuy-chinh-nhom-tuy-chon';
            nhom_tuy_chinh.textContent = 'Nguồn đọc khác';
            khung_chon.appendChild(nhom_tuy_chinh);

            dong_co_tuy_chinh_thuc.forEach(cong_cu => {
                const phan_tu_chon = Array.from(the_chon_dong_co.options).find(o => o.value === cong_cu.id);
                if (phan_tu_chon) khung_chon.appendChild(this.tao_muc(phan_tu_chon, true, the_chon_dong_co, khung_chon, true));
            });
        }

        const nut_them = document.createElement('div');
        nut_them.className = 'tuy-chinh-tuy-chon';
        nut_them.style.color = 'var(--nhan-mau)';
        nut_them.style.fontWeight = 'bold';
        nut_them.style.textAlign = 'center';
        nut_them.style.marginTop = '6px';
        nut_them.style.paddingTop = '10px';
        nut_them.style.borderTop = '1px solid rgba(232, 160, 69, 0.2)';
        nut_them.style.display = 'flex';
        nut_them.style.alignItems = 'center';
        nut_them.style.justifyContent = 'center';
        nut_them.style.gap = '6px';
        nut_them.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg> Thêm nguồn đọc mới';
        nut_them.addEventListener('click', (e) => {
            e.stopPropagation();
            this.dat_trang_thai_danh_sach_chon(khung_chon, false);
            this.hien_bang_them_dong_co();
        });
        khung_chon.appendChild(nut_them);
    },

    // === Hộp thoại thêm công cụ tùy chỉnh ===

    lay_bang_cau_hinh_nguon() {
        return {
            gemini: {
                ten_mac_dinh: 'Google Gemini TTS',
                nhan_khoa: 'Nhập API Key',
                hien_khoa: true,
                bat_buoc_khoa: true,
                hien_mo_hinh: true,
                mo_hinh_mac_dinh: 'gemini-3.8-flash-lite-tts',
                goi_y_mo_hinh: 'Model (mặc định: gemini-3.8-flash-lite-tts)',
                hien_giong: true,
                goi_y_giong: 'Voice ID (để trống sẽ tự nạp)',
                goi_y: '3★ · Tháng: không giới hạn cứng | Ngày: ~50-100 RPD | Phút: ~2-10 RPM, ~10k-32k TPM (rất dễ chạm trần 429).'
            },
            zalo: {
                ten_mac_dinh: 'Zalo AI TTS',
                nhan_khoa: 'Nhập API Key',
                hien_khoa: true,
                bat_buoc_khoa: true,
                goi_y: '3★ · Tháng: ~60.000 ký tự | Ngày: 2.000 ký tự/ngày (tối đa 2.000 ký tự/lần gọi, reset sau 0h).'
            },
            vnpt: {
                ten_mac_dinh: 'VNPT SmartVoice',
                nhan_khoa: 'Nhập Access token',
                hien_khoa: true,
                bat_buoc_khoa: true,
                hien_vnpt: true,
                goi_y: '3.5★ · Tháng: 30.000 ký tự | Ngày: giới hạn gắt ~15-20 lượt gọi (RPD/RPM), tối đa 500 ký tự/lần (dễ báo hết lượt dù còn 29k ký tự).'
            },
            cartesia: {
                ten_mac_dinh: 'Cartesia AI',
                nhan_khoa: 'Nhập API Key',
                hien_khoa: true,
                bat_buoc_khoa: true,
                hien_mo_hinh: true,
                mo_hinh_mac_dinh: 'sonic-3.6',
                goi_y_mo_hinh: 'Model (mặc định: sonic-3.6)',
                hien_giong: true,
                goi_y_giong: 'Voice ID (để trống sẽ tự nạp)',
                goi_y: '3.5★ · Tháng: 20.000 credits (ký tự)/tháng | Giới hạn: 2 luồng đồng thời (Concurrency). Dùng Standard Key (sk_car_...).'
            },
            viettel: {
                ten_mac_dinh: 'Viettel AI TTS',
                nhan_khoa: 'Nhập API Key',
                hien_khoa: true,
                bat_buoc_khoa: true,
                goi_y: '1.5★ · Tặng 50.000 ký tự một lần duy nhất khi tạo tài khoản mới (không cấp lại theo ngày/tháng), chất lượng đọc ổn định.'
            },
            azure: {
                ten_mac_dinh: 'Microsoft Azure TTS',
                nhan_khoa: 'Nhập API Key',
                hien_khoa: true,
                bat_buoc_khoa: true,
                hien_vung: true,
                goi_y: '5★ · Cần thẻ Visa · Tháng: 500.000 ký tự Neural/tháng (gói Free F0) | Phút: 20 RPM.'
            },
            gcp: {
                ten_mac_dinh: 'Google Cloud TTS',
                nhan_khoa: 'Nhập API Key',
                hien_khoa: true,
                bat_buoc_khoa: true,
                canh_bao: true,
                goi_y: '3★ · Cần thẻ Visa · Tháng: 4M ký tự Standard/WaveNet hoặc 1M Neural2 | Phút: 1.000 RPM (vượt mức sẽ tự trừ tiền).'
            },
            vieneu: {
                ten_mac_dinh: 'VieNeu-TTS',
                nhan_khoa: 'Nhập API Key',
                hien_khoa: true,
                bat_buoc_khoa: false,
                hien_url_cuc_bo: true,
                url_mac_dinh: 'http://127.0.0.1:8000',
                hien_mo_hinh: true,
                mo_hinh_mac_dinh: 'vieneu-v3-turbo',
                goi_y_mo_hinh: 'Model (mặc định: vieneu-v3-turbo)',
                hien_giong: true,
                goi_y_giong: 'Voice ID (để trống sẽ tự nạp)',
                goi_y: 'Cài đặt cá nhân offline (0 giới hạn). Hãy bật máy chủ cục bộ trước khi thêm.'
            },
            'custom': {
                ten_mac_dinh: '',
                hien_tuy_chinh: true,
                goi_y: 'Cá nhân hóa: Tự cấu hình Endpoint, Headers và Body JSON theo ý muốn.'
            }
        };
    },

    // Đóng modal thêm nguồn đọc và hủy request kiểm tra
    dong_hop_thoai_them_dong_co() {
        if (this.bo_huy_kiem_tra_api) {
            this.bo_huy_kiem_tra_api.abort();
            this.bo_huy_kiem_tra_api = null;
        }
        const bang = document.getElementById('modal-them-cong-cu');
        if (bang) {
            bang.querySelectorAll('.tuy-chinh-chon-danh-sach-tha.hien').forEach(d => {
                this.dat_trang_thai_danh_sach_chon(d, false);
            });
            bang.classList.remove('hien');
        }
    },

    // Mở hộp thoại thêm hoặc sửa nguồn đọc API
    hien_bang_them_dong_co() {
        const bang_nguon = this.lay_bang_cau_hinh_nguon();
        let bang = document.getElementById('modal-them-cong-cu');
        if (!bang) {
            bang = document.createElement('div');
            bang.id = 'modal-them-cong-cu';
            bang.className = 'modal-lop-phu';
            bang.innerHTML = `
                <div class="modal">
                    <div class="modal-tieu-de" style="display: flex; justify-content: space-between; align-items: center;">
                        <span>Thêm nguồn đọc mới</span>
                        <div class="dong-co-tieu-de-nhom-phai">
                            <a href="trang_tien_ich.html#huong-dan" target="_blank" title="Xem hướng dẫn cấu hình API" class="lien-ket-huong-dan-api">
                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
                            </a>
                            <button type="button" class="nut-dong-hop-thong-bao" id="dong-co-nut-dong" title="Đóng (ESC)" aria-label="Đóng hộp thoại thêm nguồn đọc">
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                    <g class="nut-dong-hop-nhom">
                                        <line x1="18" y1="6" x2="6" y2="18" />
                                        <line x1="6" y1="6" x2="18" y2="18" />
                                    </g>
                                </svg>
                            </button>
                        </div>
                    </div>
                    <div class="modal-than" style="display: flex; flex-direction: column; gap: 8px; margin-bottom: 14px; white-space: normal;">
                        <div class="tuy-chinh-chon-khung-chua" style="width: 100%; flex: none;">
                            <div class="tuy-chinh-chon-kich-hoat" id="dong-co-loai-kich-hoat" role="button" tabindex="0" aria-label="Chọn nhà cung cấp TTS" style="border-radius: 8px; background-color: var(--be-mat-phu);">
                                <span id="dong-co-loai-van-ban">-- Chọn nhà cung cấp TTS --</span>
                                <svg class="tuy-chinh-chon-mui-ten" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg>
                            </div>
                            <div class="tuy-chinh-chon-danh-sach-tha" id="dong-co-loai-danh-sach-tha" style="width: 100%; max-height: 190px;"></div>
                            <select id="dong-co-loai" style="display: none;">
                                <option value="">-- Chọn nhà cung cấp TTS --</option>
                                <optgroup label="1. Gói Free (không cần thẻ)">
                                    <option value="cartesia">Cartesia AI (3.5★)</option>
                                    <option value="vnpt">VNPT SmartVoice (3.5★)</option>
                                    <option value="gemini">Google Gemini TTS (3★)</option>
                                    <option value="zalo">Zalo AI TTS (3★)</option>
                                    <option value="viettel">Viettel AI TTS (1.5★)</option>
                                </optgroup>
                                <optgroup label="2. Cần thẻ Visa">
                                    <option value="azure">Microsoft Azure TTS (5★)</option>
                                    <option value="gcp">Google Cloud TTS (3★)</option>
                                </optgroup>
                                <optgroup label="3. Cài đặt cá nhân">
                                    <option value="vieneu">VieNeu-TTS</option>
                                    <option value="custom">Khác</option>
                                </optgroup>
                            </select>
                        </div>

                        <div id="dong-co-khung-nhap-lieu">
                            <input type="text" id="dong-co-ten" class="dong-co-nhap-lieu" placeholder="Tên nguồn (VD: Gemini TTS)" title="Tên nguồn hiển thị trong danh sách">

                            <div id="dong-co-tuy-chinh-truong" style="display: none; flex-direction: column; gap: 8px;">
                                <input type="text" id="dong-co-url" class="dong-co-nhap-lieu" placeholder="API URL" title="API URL">
                                <div class="tuy-chinh-chon-khung-chua" style="width: 100%; flex: none;">
                                    <select id="dong-co-phuong-thuc" style="display: none;">
                                        <option value="POST">POST</option>
                                        <option value="GET">GET</option>
                                    </select>
                                    <div class="tuy-chinh-chon-kich-hoat" role="button" tabindex="0" aria-label="Chọn phương thức HTTP" style="border-radius: 8px; background-color: var(--be-mat-phu);">
                                        <span id="dong-co-phuong-thuc-van-ban">POST</span>
                                        <svg class="tuy-chinh-chon-mui-ten" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg>
                                    </div>
                                    <div class="tuy-chinh-chon-danh-sach-tha" id="dong-co-phuong-thuc-danh-sach-tha" style="width: 100%;"></div>
                                </div>
                                <textarea id="dong-co-tieu-de-http" class="dong-co-nhap-lieu" placeholder="Headers JSON" title='Ví dụ: {"Authorization": "Bearer XXX"}' style="height: 34px; min-height: 34px; resize: none; font-family: monospace; overflow: hidden;"></textarea>
                                <textarea id="dong-co-than" class="dong-co-nhap-lieu" placeholder="Body Template" title='Ví dụ: {"text": "{{van_ban}}"}' style="height: 34px; min-height: 34px; resize: none; font-family: monospace; overflow: hidden;"></textarea>
                                <input type="text" id="dong-co-duong-dan-am-thanh" class="dong-co-nhap-lieu" placeholder="Audio Path (để trống = Blob)" title="Đường dẫn đến file Audio trong JSON trả về (VD: data.audioUrl). Để trống nếu API trả trực tiếp file Blob.">
                            </div>

                            <div id="dong-co-cao-cap-truong" style="display: none; flex-direction: column; gap: 8px;">
                                <input type="text" id="dong-co-url-cuc-bo" class="dong-co-nhap-lieu" placeholder="Địa chỉ máy chủ (mặc định: http://127.0.0.1:8000)" title="Địa chỉ máy chủ VieNeu-TTS cục bộ" style="display: none;">
                                <div id="dong-co-khoi-vnpt" style="display: none; flex-direction: column; gap: 8px;">
                                    <input type="text" id="dong-co-vnpt-id" class="dong-co-nhap-lieu" placeholder="Nhập Token id" title="Token id từ VNPT SmartVoice">
                                    <input type="password" id="dong-co-vnpt-khoa" class="dong-co-nhap-lieu" placeholder="Nhập Token key" title="Token key từ VNPT SmartVoice">
                                </div>
                                <div id="dong-co-khoi-khoa" style="position: relative; width: 100%;">
                                    <input type="password" id="dong-co-api-khoa" class="dong-co-nhap-lieu" placeholder="Nhập API Key" title="Nhập API Key" style="width: 100%; padding-right: 32px;">
                                    <div id="dong-co-cong-tac-khoa-hien-thi" role="button" tabindex="0" aria-label="Hiện hoặc ẩn API Key" style="position: absolute; right: 8px; top: 50%; transform: translateY(-50%); cursor: pointer; color: var(--van-ban-da-tat-tieng); display: flex; align-items: center; justify-content: center;" title="Hiện / ẩn API Key">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                                    </div>
                                </div>
                                <input type="text" id="dong-co-api-vung" class="dong-co-nhap-lieu" placeholder="Azure Region (VD: southeastasia)" title="Azure Region (VD: southeastasia)" style="display: none;">
                                <input type="text" id="dong-co-mo-hinh" class="dong-co-nhap-lieu" placeholder="Model ID" title="Mã model sử dụng" style="display: none;">
                                <input type="text" id="dong-co-giong-id" class="dong-co-nhap-lieu" placeholder="Voice ID (để trống sẽ tự nạp)" title="Voice ID (để trống sẽ tự nạp)" style="display: none;">
                            </div>
                            <div id="ket-qua-kiem-tra-api" style="display: none; font-size: var(--co-chu-phu); color: var(--van-ban-da-tat-tieng); padding: 6px 8px; border-radius: 6px; background: var(--be-mat-phu); border: 1px solid var(--vien); line-height: 1.35; max-width: 100%; box-sizing: border-box; overflow-wrap: anywhere; word-break: break-word;"></div>
                        </div>
                    </div>
                    <div class="modal-chan-trang">
                        <button type="button" id="nut-kiem-tra-api" class="nut-modal-phu nut-modal-co-dan" style="display: none;">Test API</button>
                        <button type="button" id="dong-co-nut-luu" class="nut-modal-chinh nut-modal-co-dan">Thêm</button>
                    </div>
                </div>
            `;
            document.body.appendChild(bang);

            const nut_chuyen_hien_khoa = document.getElementById('dong-co-cong-tac-khoa-hien-thi');
            const the_nhap_khoa = document.getElementById('dong-co-api-khoa');
            if (nut_chuyen_hien_khoa && the_nhap_khoa) {
                nut_chuyen_hien_khoa.addEventListener('click', () => {
                    const muc_truyen_tam = the_nhap_khoa.getAttribute('type') === 'password' ? 'text' : 'password';
                    the_nhap_khoa.setAttribute('type', muc_truyen_tam);
                    if (muc_truyen_tam === 'text') {
                        nut_chuyen_hien_khoa.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>';
                    } else {
                        nut_chuyen_hien_khoa.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>';
                    }
                });
            }

            this.cai_dat_o_chon_tinh('dong-co-loai', 'dong-co-loai-van-ban', 'dong-co-loai-danh-sach-tha');
            this.cai_dat_o_chon_tinh('dong-co-phuong-thuc', 'dong-co-phuong-thuc-van-ban', 'dong-co-phuong-thuc-danh-sach-tha');
            bang.querySelectorAll('.tuy-chinh-chon-khung-chua').forEach(hop_chua => {
                this.dam_bao_mui_ten_chon(hop_chua);
            });

            // Tự động giãn ô nhập khi gõ JSON mẫu
            ['dong-co-tieu-de-http', 'dong-co-than'].forEach(id => {
                const phan_tu_dom = document.getElementById(id);
                if (phan_tu_dom) {
                    phan_tu_dom.addEventListener('input', function() {
                        this.style.height = '34px';
                        this.style.height = (this.scrollHeight + 2) + 'px';
                    });
                }
            });

            const loai_chon = document.getElementById('dong-co-loai');
            const cap_nhat_chon_loai = (type) => {
                const khung_nhap = document.getElementById('dong-co-khung-nhap-lieu');
                const cac_truong_tuy_chinh = document.getElementById('dong-co-tuy-chinh-truong');
                const cac_truong_cao_cap = document.getElementById('dong-co-cao-cap-truong');
                const o_nhap_ten = document.getElementById('dong-co-ten');
                const o_nhap_khu_vuc = document.getElementById('dong-co-api-vung');
                const o_nhap_khoa = document.getElementById('dong-co-api-khoa');
                const khoi_khoa = document.getElementById('dong-co-khoi-khoa');
                const khoi_vnpt = document.getElementById('dong-co-khoi-vnpt');
                const o_mo_hinh = document.getElementById('dong-co-mo-hinh');
                const o_giong = document.getElementById('dong-co-giong-id');
                const o_url_cuc_bo = document.getElementById('dong-co-url-cuc-bo');
                const nut_kiem_tra = document.getElementById('nut-kiem-tra-api');
                const khung_ket_qua = document.getElementById('ket-qua-kiem-tra-api');

                this.ket_qua_do_gan_nhat = null;
                if (khung_ket_qua) {
                    khung_ket_qua.style.display = 'none';
                    khung_ket_qua.textContent = '';
                    khung_ket_qua.className = '';
                }

                const cau_hinh_nguon = bang_nguon[type];
                if (!type || !cau_hinh_nguon) {
                    if (khung_nhap) khung_nhap.style.display = 'none';
                    if (nut_kiem_tra) nut_kiem_tra.style.display = 'none';
                    return;
                }

                if (nut_kiem_tra) nut_kiem_tra.style.display = 'inline-flex';
                if (khung_nhap) khung_nhap.style.display = 'flex';
                if (o_nhap_ten) o_nhap_ten.value = cau_hinh_nguon.ten_mac_dinh || '';

                if (cau_hinh_nguon.hien_tuy_chinh) {
                    if (cac_truong_tuy_chinh) cac_truong_tuy_chinh.style.display = 'flex';
                    if (cac_truong_cao_cap) cac_truong_cao_cap.style.display = 'none';
                    return;
                }

                if (cac_truong_tuy_chinh) cac_truong_tuy_chinh.style.display = 'none';
                if (cac_truong_cao_cap) cac_truong_cao_cap.style.display = 'flex';

                if (khoi_khoa) khoi_khoa.style.display = cau_hinh_nguon.hien_khoa ? 'block' : 'none';
                if (o_nhap_khoa) {
                    o_nhap_khoa.value = '';
                    o_nhap_khoa.placeholder = cau_hinh_nguon.nhan_khoa || 'Nhập API Key';
                }
                if (khoi_vnpt) khoi_vnpt.style.display = cau_hinh_nguon.hien_vnpt ? 'flex' : 'none';
                if (o_nhap_khu_vuc) {
                    o_nhap_khu_vuc.style.display = cau_hinh_nguon.hien_vung ? 'block' : 'none';
                    o_nhap_khu_vuc.value = '';
                }
                if (o_url_cuc_bo) {
                    o_url_cuc_bo.style.display = cau_hinh_nguon.hien_url_cuc_bo ? 'block' : 'none';
                    o_url_cuc_bo.value = cau_hinh_nguon.url_mac_dinh || '';
                }
                if (o_mo_hinh) {
                    o_mo_hinh.style.display = cau_hinh_nguon.hien_mo_hinh ? 'block' : 'none';
                    o_mo_hinh.value = cau_hinh_nguon.mo_hinh_mac_dinh || '';
                    o_mo_hinh.placeholder = cau_hinh_nguon.goi_y_mo_hinh || 'Model ID';
                }
                if (o_giong) {
                    o_giong.style.display = cau_hinh_nguon.hien_giong ? 'block' : 'none';
                    o_giong.value = '';
                    o_giong.placeholder = cau_hinh_nguon.goi_y_giong || 'Voice ID (để trống sẽ tự nạp)';
                }
            };

            if (loai_chon) {
                loai_chon.addEventListener('change', () => cap_nhat_chon_loai(loai_chon.value));
            }

            [
                'dong-co-api-khoa', 'dong-co-api-vung', 'dong-co-vnpt-id', 'dong-co-vnpt-khoa',
                'dong-co-mo-hinh', 'dong-co-giong-id', 'dong-co-url-cuc-bo', 'dong-co-url',
                'dong-co-phuong-thuc', 'dong-co-tieu-de-http', 'dong-co-than', 'dong-co-duong-dan-am-thanh'
            ].forEach((id_o) => {
                const o_nhap = document.getElementById(id_o);
                if (o_nhap) {
                    o_nhap.addEventListener('input', () => { this.ket_qua_do_gan_nhat = null; });
                    o_nhap.addEventListener('change', () => { this.ket_qua_do_gan_nhat = null; });
                }
            });

            document.getElementById('dong-co-nut-dong')?.addEventListener('click', () => this.dong_hop_thoai_them_dong_co());
            document.getElementById('nut-kiem-tra-api').addEventListener('click', () => this.chay_kiem_tra_api_trong_hop_thoai());
            document.getElementById('dong-co-nut-luu').addEventListener('click', () => this.xac_nhan_them_dong_co());
            bang.addEventListener('click', (e) => {
                if (e.target === bang) this.dong_hop_thoai_them_dong_co();
            });
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && bang.classList.contains('hien')) {
                    e.preventDefault();
                    e.stopPropagation();
                    this.dong_hop_thoai_them_dong_co();
                }
            });
        }

        [
            'dong-co-ten', 'dong-co-api-khoa', 'dong-co-api-vung', 'dong-co-vnpt-id', 'dong-co-vnpt-khoa',
            'dong-co-mo-hinh', 'dong-co-giong-id', 'dong-co-url-cuc-bo', 'dong-co-url', 'dong-co-tieu-de-http', 'dong-co-than', 'dong-co-duong-dan-am-thanh'
        ].forEach(id => {
            const phan_tu_dom = document.getElementById(id);
            if (phan_tu_dom) phan_tu_dom.value = '';
        });

        const o_khoa_mat_khau = document.getElementById('dong-co-api-khoa');
        if (o_khoa_mat_khau) o_khoa_mat_khau.setAttribute('type', 'password');
        const nut_mat_khau = document.getElementById('dong-co-cong-tac-khoa-hien-thi');
        if (nut_mat_khau) {
            nut_mat_khau.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>';
        }
        ['dong-co-tieu-de-http', 'dong-co-than'].forEach(id => {
            const phan_tu_dom = document.getElementById(id);
            if (phan_tu_dom) phan_tu_dom.style.height = '34px';
        });
        const the_phuong_thuc = document.getElementById('dong-co-phuong-thuc');
        if (the_phuong_thuc) {
            the_phuong_thuc.value = 'POST';
            this.cap_nhat_giao_dien('dong-co-phuong-thuc');
        }

        const khung_ket_qua = document.getElementById('ket-qua-kiem-tra-api');
        if (khung_ket_qua) {
            khung_ket_qua.style.display = 'none';
            khung_ket_qua.textContent = '';
            khung_ket_qua.className = '';
        }
        this.ket_qua_do_gan_nhat = null;

        bang.classList.add('hien');
        const the_loai = document.getElementById('dong-co-loai');
        if (the_loai) {
            the_loai.value = '';
            this.cap_nhat_giao_dien('dong-co-loai');
            the_loai.dispatchEvent(new Event('change'));
        }
        const danh_sach_tha_loai = document.getElementById('dong-co-loai-danh-sach-tha');
        if (danh_sach_tha_loai) this.dat_trang_thai_danh_sach_chon(danh_sach_tha_loai, false);
        const danh_sach_tha_pt = document.getElementById('dong-co-phuong-thuc-danh-sach-tha');
        if (danh_sach_tha_pt) this.dat_trang_thai_danh_sach_chon(danh_sach_tha_pt, false);
    },

    // === Lưu và xóa công cụ tùy chỉnh ===

    // Gọi Service Worker kiểm tra API đồng bộ với phát thật
    async kiem_tra_ket_noi_api_dong_co(loai, khoa, vung, tuy_chon = {}, bao_tien_do = null) {
        if (typeof chrome === 'undefined' || !chrome.runtime || typeof chrome.runtime.sendMessage !== 'function') {
            return { hop_le: false, thong_bao: 'Không thể kết nối nền để kiểm tra API' };
        }
        if (typeof bao_tien_do === 'function') bao_tien_do(1, 1);

        const ma_yeu_cau = `kt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
        const tin_hieu_huy = this.bo_huy_kiem_tra_api?.signal;
        if (tin_hieu_huy?.aborted) {
            return { hop_le: false, bi_huy: true, thong_bao: 'Đã hủy kiểm tra API' };
        }

        return await new Promise((dong_y) => {
            let da_xong = false;
            const hoan_tat = (ket_qua) => {
                if (da_xong) return;
                da_xong = true;
                clearTimeout(dong_ho);
                if (tin_hieu_huy) tin_hieu_huy.removeEventListener('abort', khi_huy);
                dong_y(ket_qua);
            };
            const khi_huy = () => {
                try {
                    chrome.runtime.sendMessage({ hanh_dong: 'huy_kiem_tra_ket_noi_dong_co', ma_yeu_cau }, () => {
                        void chrome.runtime?.lastError;
                    });
                } catch (bo_qua) {}
                hoan_tat({ hop_le: false, bi_huy: true, thong_bao: 'Đã hủy kiểm tra API' });
            };
            const dong_ho = setTimeout(() => {
                hoan_tat({ hop_le: false, thong_bao: 'Hết thời gian kiểm tra API' });
            }, 22000);
            if (tin_hieu_huy) tin_hieu_huy.addEventListener('abort', khi_huy, { once: true });

            try {
                chrome.runtime.sendMessage(
                    { hanh_dong: 'kiem_tra_ket_noi_dong_co', loai, khoa, vung, tuy_chon, ma_yeu_cau },
                    (phan_hoi) => {
                        if (chrome.runtime?.lastError) {
                            hoan_tat({ hop_le: false, thong_bao: `Lỗi kết nối nền: ${chrome.runtime.lastError.message}` });
                            return;
                        }
                        hoan_tat(phan_hoi || { hop_le: false, thong_bao: 'Không nhận được phản hồi từ nền' });
                    }
                );
            } catch (loi) {
                hoan_tat({ hop_le: false, thong_bao: loi?.message || 'Lỗi gửi yêu cầu kiểm tra API' });
            }
        });
    },

    // Đọc và kiểm tra hợp lệ dữ liệu từ hộp thoại thêm
    doc_cau_hinh_trong_hop_thoai(can_ten = true) {
        const lay_gia_tri_nhap = (id) => (document.getElementById(id)?.value ?? '');
        const type = lay_gia_tri_nhap('dong-co-loai');
        const name = lay_gia_tri_nhap('dong-co-ten').trim();
        const bang_nguon = this.lay_bang_cau_hinh_nguon();
        const cau_hinh_loai = bang_nguon[type];

        if (!type) {
            hien_thong_bao('Vui lòng chọn nhà cung cấp TTS', 'warning');
            return null;
        }
        if (can_ten) {
            if (!name) {
                hien_thong_bao('Vui lòng nhập tên nguồn đọc', 'warning');
                return null;
            }
            const cac_dong_co_tuy_chinh = cau_hinh.lay('cong_cu_tuy_chinh', false) || [];
            if (cac_dong_co_tuy_chinh.find(e => String(e?.name || '').trim().toLowerCase() === name.toLowerCase())) {
                hien_thong_bao('Tên nguồn đọc đã tồn tại', 'warning');
                return null;
            }
        }

        if (type === 'custom') {
            const url_tho = lay_gia_tri_nhap('dong-co-url').trim();
            const method = (lay_gia_tri_nhap('dong-co-phuong-thuc') || 'POST').trim().toUpperCase();
            const headers = lay_gia_tri_nhap('dong-co-tieu-de-http').trim();
            const mau_noi_dung = lay_gia_tri_nhap('dong-co-than').trim();
            const duong_dan_am_thanh = lay_gia_tri_nhap('dong-co-duong-dan-am-thanh').trim();
            if (!url_tho) {
                hien_thong_bao('Vui lòng nhập URL', 'warning');
                return null;
            }
            const url = kiem_tra_url_api_hop_le(url_tho);
            if (!url) {
                hien_thong_bao('URL phải dùng HTTPS hoặc HTTP loopback (localhost, 127.0.0.1, [::1])', 'warning');
                return null;
            }
            if (method !== 'GET' && method !== 'POST') {
                hien_thong_bao('Phương thức HTTP chỉ hỗ trợ GET hoặc POST', 'warning');
                return null;
            }
            if (headers) {
                try { JSON.parse(headers); } catch (e) {
                    hien_thong_bao('Headers phải là JSON hợp lệ', 'warning');
                    return null;
                }
            }
            const tuy_chon = { url, method, headers, mau_noi_dung, duong_dan_am_thanh };
            const chu_ky = JSON.stringify({ type, ...tuy_chon });
            return { type, name, key: '', region: '', tuy_chon, chu_ky };
        }

        const key = lay_gia_tri_nhap('dong-co-api-khoa').replace(/[\x00-\x1F\x7F\s]/g, '');
        const can_khoa = cau_hinh_loai ? Boolean(cau_hinh_loai.bat_buoc_khoa) : true;
        if (can_khoa && !key) {
            hien_thong_bao(type === 'vnpt' ? 'Vui lòng nhập Access Token VNPT' : 'Vui lòng nhập API Key', 'warning');
            return null;
        }
        const ma_the_xac_thuc = lay_gia_tri_nhap('dong-co-vnpt-id').replace(/[\x00-\x1F\x7F\s]/g, '');
        const khoa_the_xac_thuc = lay_gia_tri_nhap('dong-co-vnpt-khoa').replace(/[\x00-\x1F\x7F\s]/g, '');
        if (type === 'vnpt' && (!ma_the_xac_thuc || !khoa_the_xac_thuc)) {
            hien_thong_bao('Vui lòng nhập đủ Token-id và Token-key VNPT', 'warning');
            return null;
        }
        const vung_tho = lay_gia_tri_nhap('dong-co-api-vung').trim().toLowerCase().replace(/\s+/g, '');
        const region = type === 'azure' ? (vung_tho || 'southeastasia') : '';
        if (type === 'azure' && !/^[a-z0-9-]{2,30}$/.test(region)) {
            hien_thong_bao('Azure Region không hợp lệ (VD: southeastasia)', 'warning');
            return null;
        }
        const url_cuc_bo = lay_gia_tri_nhap('dong-co-url-cuc-bo').trim();
        if (type === 'vieneu') {
            if (!url_cuc_bo) {
                hien_thong_bao('Vui lòng nhập địa chỉ máy chủ VieNeu-TTS', 'warning');
                return null;
            }
            if (!kiem_tra_url_api_hop_le(url_cuc_bo)) {
                hien_thong_bao('Địa chỉ máy chủ VieNeu-TTS chỉ hỗ trợ HTTPS hoặc HTTP loopback (VD: http://127.0.0.1:8000)', 'warning');
                return null;
            }
        }
        const ma_mo_hinh = lay_gia_tri_nhap('dong-co-mo-hinh').trim();
        const ma_giong = lay_gia_tri_nhap('dong-co-giong-id').trim();
        const tuy_chon = { ma_the_xac_thuc, khoa_the_xac_thuc, ma_mo_hinh, ma_giong, url: url_cuc_bo };
        const chu_ky = JSON.stringify({ type, key, region, ...tuy_chon });
        return { type, name, key, region, tuy_chon, chu_ky };
    },

    // Chạy Test API trực tiếp trên hộp thoại thêm nguồn
    async chay_kiem_tra_api_trong_hop_thoai() {
        const du_lieu = this.doc_cau_hinh_trong_hop_thoai(false);
        if (!du_lieu) return;

        const nut_kiem_tra = document.getElementById('nut-kiem-tra-api');
        const nut_luu = document.getElementById('dong-co-nut-luu');
        const khung_ket_qua = document.getElementById('ket-qua-kiem-tra-api');
        if (nut_kiem_tra) {
            nut_kiem_tra.disabled = true;
            nut_kiem_tra.textContent = 'Đang test...';
        }
        if (nut_luu) nut_luu.disabled = true;
        if (khung_ket_qua) {
            khung_ket_qua.style.display = 'none';
            khung_ket_qua.textContent = '';
        }

        this.bo_huy_kiem_tra_api = new AbortController();
        try {
            const ket_qua = await this.kiem_tra_ket_noi_api_dong_co(
                du_lieu.type,
                du_lieu.key,
                du_lieu.region,
                du_lieu.tuy_chon,
                () => {
                    if (nut_kiem_tra) nut_kiem_tra.textContent = 'Đang test...';
                }
            );
            const hop_thoai_dong_co = document.getElementById('modal-them-cong-cu');
            if (ket_qua.bi_huy && (!hop_thoai_dong_co || !hop_thoai_dong_co.classList.contains('hien'))) {
                return;
            }
            if (!ket_qua.hop_le) {
                if (khung_ket_qua) {
                    khung_ket_qua.style.display = 'block';
                    khung_ket_qua.className = 'trang-thai-loi';
                    khung_ket_qua.textContent = ket_qua.thong_bao || 'Kiểm tra API thất bại';
                }
                hien_thong_bao(ket_qua.thong_bao || 'API không hợp lệ hoặc lỗi kết nối', 'warning');
                return;
            }

            this.ket_qua_do_gan_nhat = { chu_ky: du_lieu.chu_ky, ket_qua };
            const thong_tin = ket_qua.thoi_gian_phan_hoi_ms
                ? `Kết nối OK · TB ${ket_qua.thoi_gian_phan_hoi_ms} ms (${ket_qua.ms_moi_ky_tu} ms/ký tự, ${ket_qua.so_mau_do} lần)`
                : (ket_qua.canh_bao || `Kết nối ${du_lieu.type.toUpperCase()} OK`);
            if (khung_ket_qua) {
                khung_ket_qua.style.display = 'block';
                khung_ket_qua.className = ket_qua.canh_bao ? 'trang-thai-canh-bao' : 'trang-thai-thanh-cong';
                khung_ket_qua.textContent = thong_tin;
            }
            hien_thong_bao(thong_tin, ket_qua.canh_bao ? 'warning' : 'success');
        } finally {
            this.bo_huy_kiem_tra_api = null;
            if (nut_kiem_tra) {
                nut_kiem_tra.disabled = false;
                nut_kiem_tra.textContent = 'Test API';
            }
            if (nut_luu) nut_luu.disabled = false;
        }
    },

    // Kiểm tra lại nguồn bị giới hạn bằng âm thanh thực
    kiem_tra_lai_han_muc_dong_co(dong_co, chi_so_giong = 0) {
        if (!dong_co || !dong_co.id || !chrome?.runtime?.sendMessage) return;
        const ma_kiem_tra = (this.ma_kiem_tra_han_muc || 0) + 1;
        this.ma_kiem_tra_han_muc = ma_kiem_tra;
        const ten_nguon = String(dong_co.name || dong_co.id);
        hien_thong_bao(`Đang kiểm tra lại ${ten_nguon}...`, 'info');

        chrome.runtime.sendMessage(
            {
                hanh_dong: 'kiem_tra_han_muc_cong_cu',
                cong_cu: dong_co.id,
                chi_so_giong: parseInt(chi_so_giong, 10) || 0
            },
            (phan_hoi) => {
                if (chrome.runtime.lastError) {
                    if (this.ma_kiem_tra_han_muc === ma_kiem_tra) {
                        hien_thong_bao(`Không kiểm tra được ${ten_nguon}: ${chrome.runtime.lastError.message}`, 'warning');
                    }
                    return;
                }
                if (phan_hoi && phan_hoi.hop_le) {
                    const mang_danh_sach = cau_hinh.lay('cong_cu_tuy_chinh', false) || [];
                    const muc = mang_danh_sach.find(d => String(d.id) === String(dong_co.id));
                    if (muc && (muc.da_vuot_han_muc || muc['isQuotaExceeded'])) {
                        muc.da_vuot_han_muc = false;
                        delete muc['isQuotaExceeded'];
                        cau_hinh.du_lieu_cuc_bo.cong_cu_tuy_chinh = mang_danh_sach;
                    }
                    this.hien_thi_danh_sach_dong_co();
                    this.bo_dieu_phoi.dieu_khien_trinh_phat?.lam_moi_trinh_don_nhanh_dong_co?.();
                    if (this.ma_kiem_tra_han_muc === ma_kiem_tra) {
                        hien_thong_bao(`${ten_nguon} đã hoạt động trở lại!`, 'success');
                    }
                    return;
                }
                if (this.ma_kiem_tra_han_muc === ma_kiem_tra) {
                    const chi_tiet = phan_hoi?.error ? `: ${String(phan_hoi.error).slice(0, 90)}` : '';
                    hien_thong_bao(`${ten_nguon} vẫn đang tạm giới hạn${chi_tiet}`, 'warning');
                }
            }
        );
    },

    // Lưu cấu hình nguồn đọc mới sau khi kiểm tra hợp lệ
    async xac_nhan_them_dong_co() {
        const du_lieu = this.doc_cau_hinh_trong_hop_thoai(true);
        if (!du_lieu) return;

        const { type, name, key, region, tuy_chon, chu_ky } = du_lieu;
        const nut_luu = document.getElementById('dong-co-nut-luu');
        const nut_kiem_tra = document.getElementById('nut-kiem-tra-api');

        let ket_qua = this.ket_qua_do_gan_nhat && this.ket_qua_do_gan_nhat.chu_ky === chu_ky
            ? this.ket_qua_do_gan_nhat.ket_qua
            : null;

        if (!ket_qua) {
            if (nut_luu) {
                nut_luu.disabled = true;
                nut_luu.textContent = 'Đang kiểm tra...';
            }
            if (nut_kiem_tra) nut_kiem_tra.disabled = true;
            this.bo_huy_kiem_tra_api = new AbortController();
            try {
                ket_qua = await this.kiem_tra_ket_noi_api_dong_co(type, key, region, tuy_chon, () => {
                    if (nut_luu) nut_luu.textContent = 'Đang kiểm tra...';
                });
                const hop_thoai_dong_co = document.getElementById('modal-them-cong-cu');
                if (ket_qua.bi_huy && (!hop_thoai_dong_co || !hop_thoai_dong_co.classList.contains('hien'))) {
                    return;
                }
                if (!ket_qua.hop_le) {
                    const khung_ket_qua = document.getElementById('ket-qua-kiem-tra-api');
                    if (khung_ket_qua) {
                        khung_ket_qua.style.display = 'block';
                        khung_ket_qua.className = 'trang-thai-loi';
                        khung_ket_qua.textContent = ket_qua.thong_bao || 'API Key không hợp lệ hoặc đã hết hạn ngạch';
                    }
                    hien_thong_bao(ket_qua.thong_bao || 'API Key không hợp lệ hoặc đã hết hạn ngạch', 'warning');
                    return;
                }
            } finally {
                this.bo_huy_kiem_tra_api = null;
                if (nut_luu) {
                    nut_luu.disabled = false;
                    nut_luu.textContent = 'Thêm';
                }
                if (nut_kiem_tra) nut_kiem_tra.disabled = false;
            }
        }

        const canh_bao_luu = ket_qua.canh_bao || '';
        const id_dong_co = (type === 'custom' ? 'khac_' : `${type}_`) + Date.now().toString();
        const dong_co_moi = type === 'custom'
            ? {
                id: id_dong_co,
                name,
                url: tuy_chon.url,
                method: tuy_chon.method,
                headers: tuy_chon.headers,
                mau_noi_dung: tuy_chon.mau_noi_dung,
                duong_dan_am_thanh: tuy_chon.duong_dan_am_thanh,
                type: 'custom'
            }
            : { id: id_dong_co, name, type };

        if (type !== 'custom') {
            if (key) dong_co_moi.api_khoa = key;
            if (type === 'azure') dong_co_moi.region = region;
            if (type === 'vnpt') {
                dong_co_moi.ma_the_xac_thuc = tuy_chon.ma_the_xac_thuc;
                dong_co_moi.khoa_the_xac_thuc = tuy_chon.khoa_the_xac_thuc;
            }
            if (type === 'vieneu') dong_co_moi.url = tuy_chon.url;
            if (tuy_chon.ma_mo_hinh) dong_co_moi.ma_mo_hinh = tuy_chon.ma_mo_hinh;
            if (tuy_chon.ma_giong) dong_co_moi.ma_giong = tuy_chon.ma_giong;

            if (Array.isArray(ket_qua.voices) && ket_qua.voices.length > 0) {
                let mang_giong = ket_qua.voices;
                if (tuy_chon.ma_giong) {
                    mang_giong = [
                        { id: tuy_chon.ma_giong, ten: `Giọng tùy chỉnh (${tuy_chon.ma_giong})` },
                        ...mang_giong.filter((gia_tri_muc) => gia_tri_muc.id !== tuy_chon.ma_giong)
                    ];
                }
                dong_co_moi.voices = mang_giong;
            }
        }

        if (ket_qua.thoi_gian_phan_hoi_ms > 0) {
            dong_co_moi.thoi_gian_phan_hoi_ms = ket_qua.thoi_gian_phan_hoi_ms;
            dong_co_moi.ms_moi_ky_tu = ket_qua.ms_moi_ky_tu;
            dong_co_moi.so_mau_do = ket_qua.so_mau_do;
        }

        await thuc_thi_khoa_dong_co(async () => {
            const du_lieu = await new Promise(ket_qua_phan_hoi => chrome.storage.local.get(['cong_cu_tuy_chinh'], ket_qua_phan_hoi));
            const danh_sach_hien_tai = Array.isArray(du_lieu?.cong_cu_tuy_chinh) ? [...du_lieu.cong_cu_tuy_chinh] : [];
            danh_sach_hien_tai.push(dong_co_moi);
            cau_hinh.du_lieu_cuc_bo.cong_cu_tuy_chinh = danh_sach_hien_tai;
            await new Promise(ket_qua_phan_hoi => chrome.storage.local.set({ cong_cu_tuy_chinh: danh_sach_hien_tai }, ket_qua_phan_hoi));
        });

        const modal_them = document.getElementById('modal-them-cong-cu');
        if (modal_them) {
            modal_them.querySelectorAll('.tuy-chinh-chon-danh-sach-tha.hien').forEach(d => {
                this.dat_trang_thai_danh_sach_chon(d, false);
            });
            modal_them.classList.remove('hien');
        }

        this.hien_thi_danh_sach_dong_co();

        const the_chon_dong_co = document.getElementById('cong-cu-chon');
        the_chon_dong_co.value = id_dong_co;
        the_chon_dong_co.dispatchEvent(new Event('change'));

        hien_thong_bao(canh_bao_luu || 'Đã thêm nguồn đọc mới', canh_bao_luu ? 'warning' : 'success');
    },

    // Xác nhận và xóa nguồn đọc tùy chỉnh theo mã
    xoa_dong_co_theo_id(id_xoa, ten_hien_thi = '') {
        if (!id_xoa || id_xoa === 'web') return;
        const ten_hien = String(ten_hien_thi || '').trim();
        const noi_dung = ten_hien
            ? `Bạn có chắc chắn muốn xóa nguồn đọc "${ten_hien}" không?`
            : 'Bạn có chắc chắn muốn xóa nguồn đọc này không?';

        hien_xac_nhan('Xác nhận xóa', noi_dung, async () => {
            let danh_sach_sau_xoa = [];
            await thuc_thi_khoa_dong_co(async () => {
                const du_lieu = await new Promise(ket_qua_phan_hoi => chrome.storage.local.get(['cong_cu_tuy_chinh'], ket_qua_phan_hoi));
                const danh_sach_cu = Array.isArray(du_lieu?.cong_cu_tuy_chinh) ? du_lieu.cong_cu_tuy_chinh : [];
                const danh_sach_moi = danh_sach_cu.filter(e => String(e.id) !== String(id_xoa));
                danh_sach_sau_xoa = danh_sach_moi;
                cau_hinh.du_lieu_cuc_bo.cong_cu_tuy_chinh = danh_sach_moi;
                if (danh_sach_moi.length > 0) {
                    await new Promise(ket_qua_phan_hoi => chrome.storage.local.set({ cong_cu_tuy_chinh: danh_sach_moi }, ket_qua_phan_hoi));
                } else {
                    await new Promise(ket_qua_phan_hoi => chrome.storage.local.remove('cong_cu_tuy_chinh', ket_qua_phan_hoi));
                }
            });

            // Chỉ xóa khóa khi không còn nguồn cùng loại
            const con_nguon_loai = (loai) => danh_sach_sau_xoa.some(
                muc => muc && (muc.type === loai || String(muc.id || '').startsWith(`${loai}_`))
            );
            if (id_xoa.startsWith('azure_') && !con_nguon_loai('azure')) {
                cau_hinh.dat('azure_khoa', '', false, true);
                cau_hinh.dat('azure_vung', '', false, true);
            } else if (id_xoa.startsWith('gcp_') && !con_nguon_loai('gcp')) {
                cau_hinh.dat('gcp_khoa', '', false, true);
            }

            const the_chon_dong_co = document.getElementById('cong-cu-chon');
            const may_hien_tai = String(cau_hinh.lay('may_doc', true) || 'web');
            const dang_chon_bi_xoa = may_hien_tai === String(id_xoa)
                || Boolean(the_chon_dong_co && String(the_chon_dong_co.value) === String(id_xoa));

            if (the_chon_dong_co) {
                const nut_tuy_chon = Array.from(the_chon_dong_co.options).find(o => String(o.value) === String(id_xoa));
                if (nut_tuy_chon) nut_tuy_chon.remove();
            }

            if (dang_chon_bi_xoa) {
                if (the_chon_dong_co) {
                    the_chon_dong_co.value = 'web';
                    the_chon_dong_co.dispatchEvent(new Event('change'));
                } else {
                    cau_hinh.dat('may_doc', 'web', true, true);
                    cau_hinh.dat('chi_so_giong', 0, true, true);
                    cau_hinh.dat('ten_giong', '', true, true);
                    cau_hinh.dat('am_luong', 1.0, true, true);
                }
            } else {
                this.hien_thi_danh_sach_dong_co();
                this.bo_dieu_phoi.dieu_khien_trinh_phat?.gui_lenh?.('cap_nhat_cai_dat', { may_doc: may_hien_tai });
            }
            hien_thong_bao('Đã xóa nguồn đọc', 'success');
        });
    },

    // Xóa nguồn đọc đang chọn trên danh sách
    xoa_dong_co_hien_tai() {
        const the_chon_dong_co = document.getElementById('cong-cu-chon');
        if (!the_chon_dong_co) return;
        const lua_chon = the_chon_dong_co.options[the_chon_dong_co.selectedIndex];
        this.xoa_dong_co_theo_id(the_chon_dong_co.value, lua_chon ? lua_chon.textContent : '');
    },

    // === Hẹn giờ tắt và đồng hồ tròn ===

    khoi_tao_tu_dong_dung() {
        this.gia_tri_gio_vong_tron = 0;
        this.gia_tri_phut_vong_tron = 0;
        this.la_dau_cong = true;
        this.bo_qua_thong_bao = false;

        this.gan_su_kien_buoi_gio();
        this.gan_su_kien_trinh_don_tu_dong_dung();
        this.gan_su_kien_cac_nut_ap_dung();
        this.gan_su_kien_phim_nhanh();

        const nut_dau_hieu = document.getElementById('nut-cong-tac-dau');
        if (nut_dau_hieu) {
            nut_dau_hieu.addEventListener('click', () => {
                this.la_dau_cong = !this.la_dau_cong;
                nut_dau_hieu.textContent = this.la_dau_cong ? '+' : '-';
                nut_dau_hieu.style.color = this.la_dau_cong ? 'var(--nhan-mau)' : 'var(--nguy-hiem)';
                nut_dau_hieu.style.borderColor = this.la_dau_cong ? 'var(--nhan-mau)' : 'var(--nguy-hiem)';
            });
        }

        this.tao_nhap_lieu_dieu_kien('tuy-chinh-trai-nhap-lieu', '');
        this.tao_nhap_lieu_dieu_kien('tuy-chinh-phai-nhap-lieu', '');

        this.tai_lai_du_lieu_tu_dong_dung();
    },

    // Làm mới danh sách nguồn đọc sau khi nạp lại
    tai_lai_du_lieu_may_doc() {
        const the_chon_dong_co = document.getElementById('cong-cu-chon');
        if (the_chon_dong_co) {
            this.hien_thi_danh_sach_dong_co();
            this.bo_dieu_phoi.dieu_khien_trinh_phat?.cap_nhat_giao_dien_cong_cu?.(the_chon_dong_co.value || 'web', true, true);
        }
    },

    // Đồng bộ lại toàn bộ giao diện cài đặt
    lam_moi_giao_dien_cai_dat() {
        this.khoi_tao_cau_hinh_giao_dien();
        this.cap_nhat_giao_dien('giong-chon');
        this.cap_nhat_giao_dien('chon-tu-dong-fallback');
        this.tai_lai_du_lieu_may_doc();
        this.hien_thi_tu_dien();
        this.tai_lai_du_lieu_tu_dong_dung();
        if (typeof this.tai_lai_phim_tat === 'function') {
            this.tai_lai_phim_tat();
        }
    },

    // Đọc nhiều khóa cấu hình từ bộ nhớ hoặc cache
    doc_nhieu_dong_bo(khoa, xu_ly) {
        const mang_khoa = Array.isArray(khoa) ? khoa : [khoa];
        if (typeof cau_hinh !== 'undefined' && cau_hinh && (Object.keys(cau_hinh.du_lieu_cuc_bo || {}).length > 0 || Object.keys(cau_hinh.du_lieu_dong_bo || {}).length > 0)) {
            const ket_qua = {};
            for (const khoa_muc of mang_khoa) {
                const gia_tri_muc = cau_hinh.lay(khoa_muc, true);
                if (gia_tri_muc !== undefined) ket_qua[khoa_muc] = gia_tri_muc;
            }
            xu_ly(ket_qua);
            return;
        }
        if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.sync) {
            chrome.storage.sync.get(mang_khoa, d => xu_ly(d || {}));
            return;
        }
        if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
            chrome.storage.local.get(mang_khoa, d => xu_ly(d || {}));
            return;
        }
        xu_ly({});
    },

    // Nạp lại trạng thái hẹn giờ dừng lên giao diện
    tai_lai_du_lieu_tu_dong_dung() {
        this.doc_nhieu_dong_bo(['thoi_gian_dung', 'moc_thoi_gian_dung', 'dung_sau_so_chuong', 'cau_hinh_dung_tuy_chinh'], du_lieu => {
            const the_chon_tu_dong_dung = document.getElementById('chon-tu-dong-dung');
            if (!the_chon_tu_dong_dung) return;

            if (du_lieu.cau_hinh_dung_tuy_chinh) the_chon_tu_dong_dung.value = 'custom';
            else if (du_lieu.moc_thoi_gian_dung) the_chon_tu_dong_dung.value = 'realtime';
            else if (du_lieu.dung_sau_so_chuong) the_chon_tu_dong_dung.value = 'chapters';
            else if (du_lieu.thoi_gian_dung) the_chon_tu_dong_dung.value = 'time';
            else the_chon_tu_dong_dung.value = 'off';

            this.cap_nhat_giao_dien('chon-tu-dong-dung');

            this.bo_qua_thong_bao = true;
            the_chon_tu_dong_dung.dispatchEvent(new Event('change'));
            this.bo_qua_thong_bao = false;
        });
    },

    // Cập nhật giờ, phút và vòng tròn đồng hồ
    cap_nhat_gia_tri_vong_tron(kieu, gia_tri_tam) {
        if (kieu === 'hour') this.gia_tri_gio_vong_tron = Math.min(23, Math.max(0, gia_tri_tam));
        if (kieu === 'minute') this.gia_tri_phut_vong_tron = Math.min(59, Math.max(0, gia_tri_tam));

        const nut_gio = document.getElementById('gio-xu-ly');
        const nut_phut = document.getElementById('phut-xu-ly');
        const so_gio = document.getElementById('chu-so-gio');
        const so_phut = document.getElementById('chu-so-phut');
        const tien_trinh_gio = document.getElementById('gio-tien-do');
        const tien_trinh_phut = document.getElementById('phut-tien-do');
        if (!nut_gio || !nut_phut) return;
        // Bán kính giờ 58px, phút 92px
        const giua = 120, ban_kinh_gio = 58, ban_kinh_phut = 92;

        // Đặt tọa độ tay kéo trên vòng tròn SVG
        function dat_vi_tri(tay_keo, ban_kinh, goc_do) {
            const goc_ung = (goc_do - 90) * (Math.PI / 180);
            tay_keo.setAttribute('cx', giua + ban_kinh * Math.cos(goc_ung));
            tay_keo.setAttribute('cy', giua + ban_kinh * Math.sin(goc_ung));
        }
        // Cập nhật cung tiến độ giờ phút trên SVG
        function dat_tien_trinh(tien_do, ban_kinh, goc_do) {
            const muc_ba = 2 * Math.PI * ban_kinh;
            tien_do.style.strokeDasharray = `${muc_ba * (goc_do / 360)}, ${muc_ba}`;
        }

        const lay_12_gio = (gio_hai_bon) => { const gio_so = gio_hai_bon % 12; return gio_so === 0 ? 12 : gio_so; };

        if (kieu === 'hour') {
            if (so_gio) {
                const hien_thi = lay_12_gio(this.gia_tri_gio_vong_tron);
                so_gio.textContent = String(hien_thi).padStart(2, '0');
            }
            const goc_do = (360 / 12) * (lay_12_gio(this.gia_tri_gio_vong_tron) % 12);
            dat_vi_tri(nut_gio, ban_kinh_gio, goc_do);
            dat_tien_trinh(tien_trinh_gio, ban_kinh_gio, goc_do);
        } else {
            if (so_phut) so_phut.textContent = String(this.gia_tri_phut_vong_tron).padStart(2, '0');
            const goc_do = (360 / 60) * this.gia_tri_phut_vong_tron;
            dat_vi_tri(nut_phut, ban_kinh_phut, goc_do);
            dat_tien_trinh(tien_trinh_phut, ban_kinh_phut, goc_do);
        }

        const buoi_gio = this.gia_tri_gio_vong_tron >= 12 ? 'CH' : 'SA';
        const chu_buoi_gio = document.getElementById('buoi-gio-van-ban');
        if (chu_buoi_gio) chu_buoi_gio.textContent = buoi_gio;
        document.querySelectorAll('#buoi-gio-danh-sach-tha .tuy-chinh-tuy-chon').forEach(phan_tu_chon => {
            phan_tu_chon.classList.toggle('da-chon', phan_tu_chon.getAttribute('data-gia-tri') === buoi_gio);
        });
    },

    // Khởi tạo đồng hồ tròn kéo chọn giờ phút
    khoi_tao_dong_ho_tron() {
        const nut_gio = document.getElementById('gio-xu-ly');
        const nut_phut = document.getElementById('phut-xu-ly');
        if (!nut_gio || !nut_phut) return;

        const giua = 120, ban_kinh_gio = 58, ban_kinh_phut = 92;

        // Vạch chia giờ với 12 mốc bên trong
        const nhom_gio = document.getElementById('nhom-vach-gio');
        if (nhom_gio) {
            nhom_gio.innerHTML = '';
            for (let i = 0; i < 12; i++) {
                const goc_do = i * 30 - 90, goc_ung = goc_do * Math.PI / 180;
                const vong_ngoai = ban_kinh_gio + 5, vong_trong = ban_kinh_gio - 5;
                const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
                line.setAttribute('x1', giua + vong_ngoai * Math.cos(goc_ung));
                line.setAttribute('y1', giua + vong_ngoai * Math.sin(goc_ung));
                line.setAttribute('x2', giua + vong_trong * Math.cos(goc_ung));
                line.setAttribute('y2', giua + vong_trong * Math.sin(goc_ung));
                line.setAttribute('class', 'vach-danh-dau vach-gio');
                nhom_gio.appendChild(line);
            }
        }

        // Vạch chia phút với 60 mốc bên ngoài
        const nhom_phut = document.getElementById('nhom-vach-phut');
        if (nhom_phut) {
            nhom_phut.innerHTML = '';
            for (let i = 0; i < 60; i++) {
                const goc_do = i * 6 - 90, goc_ung = goc_do * Math.PI / 180;
                const lon = i % 5 === 0;
                const vong_ngoai = ban_kinh_phut + (lon ? 6 : 3), vong_trong = ban_kinh_phut - (lon ? 6 : 3);
                const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
                line.setAttribute('x1', giua + vong_ngoai * Math.cos(goc_ung));
                line.setAttribute('y1', giua + vong_ngoai * Math.sin(goc_ung));
                line.setAttribute('x2', giua + vong_trong * Math.cos(goc_ung));
                line.setAttribute('y2', giua + vong_trong * Math.sin(goc_ung));
                line.setAttribute('class', 'vach-danh-dau' + (lon ? ' lon' : ''));
                nhom_phut.appendChild(line);
            }
        }

        const lay_12_gio = (gio_hai_bon) => { const gio_so = gio_hai_bon % 12; return gio_so === 0 ? 12 : gio_so; };
        const doi_24_gio = (gio_muoi_hai, buoi_gio) => {
            if (buoi_gio === 'SA') return gio_muoi_hai === 12 ? 0 : gio_muoi_hai;
            return gio_muoi_hai === 12 ? 12 : gio_muoi_hai + 12;
        };
        const lay_buoi_gio_hien_tai = () => document.getElementById('buoi-gio-van-ban')?.textContent || 'SA';

        const so_gio = document.getElementById('chu-so-gio');
        const so_phut = document.getElementById('chu-so-phut');
        if (so_gio && so_phut) {
            const bat_dau_nhap = (the_chu_so, type) => {
                if (the_chu_so.classList.contains('dang-sua')) return;
                if (typeof this.don_dep_nhap_vong_tron === 'function') {
                    this.don_dep_nhap_vong_tron();
                }
                the_chu_so.classList.add('dang-sua');
                let dem = '';
                const chot_gia_tri = () => {
                    const num = dem ? parseInt(dem, 10) : (type === 'hour' ? lay_12_gio(this.gia_tri_gio_vong_tron) : this.gia_tri_phut_vong_tron);
                    if (type === 'hour') this.cap_nhat_gia_tri_vong_tron('hour', doi_24_gio(Math.max(1, Math.min(12, num)), lay_buoi_gio_hien_tai()));
                    else this.cap_nhat_gia_tri_vong_tron('minute', Math.min(59, num));
                    dem = '';
                };
                const huy_bo_lang_nghe = () => {
                    the_chu_so.classList.remove('dang-sua');
                    document.removeEventListener('keydown', xu_ly_phim, true);
                    document.removeEventListener('mousedown', nhan_ra_ngoai, true);
                    if (this.don_dep_nhap_vong_tron === don_dep_phien) {
                        this.don_dep_nhap_vong_tron = null;
                    }
                };
                const don_dep_phien = () => {
                    if (this.dong_ho_chuyen_phut_vong_tron) {
                        clearTimeout(this.dong_ho_chuyen_phut_vong_tron);
                        this.dong_ho_chuyen_phut_vong_tron = null;
                    }
                    chot_gia_tri();
                    huy_bo_lang_nghe();
                };
                const xu_ly_phim = (e) => {
                    const key = e.key;
                    if (key >= '0' && key <= '9') {
                        e.preventDefault();
                        e.stopPropagation();
                        dem += key;
                        the_chu_so.textContent = dem.length === 1 ? '0' + key : dem.slice(-2);
                        if (dem.length >= 2) {
                            let num = parseInt(dem.slice(-2), 10);
                            if (type === 'hour') {
                                num = Math.max(1, Math.min(12, num));
                                this.cap_nhat_gia_tri_vong_tron('hour', doi_24_gio(num, lay_buoi_gio_hien_tai()));
                            } else {
                                num = Math.min(59, num);
                                this.cap_nhat_gia_tri_vong_tron('minute', num);
                            }
                            dem = '';
                            huy_bo_lang_nghe();
                            if (type === 'hour') {
                                this.dong_ho_chuyen_phut_vong_tron = setTimeout(() => {
                                    this.dong_ho_chuyen_phut_vong_tron = null;
                                    bat_dau_nhap(so_phut, 'minute');
                                }, 60);
                            }
                        }
                    } else if (key === 'Backspace') {
                        e.preventDefault();
                        e.stopPropagation();
                        dem = dem.slice(0, -1);
                        if (!dem) the_chu_so.textContent = type === 'hour'
                            ? String(lay_12_gio(this.gia_tri_gio_vong_tron)).padStart(2, '0')
                            : String(this.gia_tri_phut_vong_tron).padStart(2, '0');
                    } else if (['Enter', 'Tab', 'Escape', ' '].includes(key)) {
                        if (key !== 'Tab') e.preventDefault();
                        e.stopPropagation();
                        chot_gia_tri();
                        huy_bo_lang_nghe();
                    }
                };
                const nhan_ra_ngoai = (e) => {
                    if (!the_chu_so.contains(e.target)) {
                        chot_gia_tri();
                        huy_bo_lang_nghe();
                    }
                };
                this.don_dep_nhap_vong_tron = don_dep_phien;
                document.addEventListener('keydown', xu_ly_phim, true);
                setTimeout(() => {
                    if (the_chu_so.classList.contains('dang-sua')) {
                        document.addEventListener('mousedown', nhan_ra_ngoai, true);
                    }
                }, 0);
            };
            so_gio.addEventListener('click', () => bat_dau_nhap(so_gio, 'hour'));
            so_phut.addEventListener('click', () => bat_dau_nhap(so_phut, 'minute'));
            so_gio.addEventListener('wheel', (e) => {
                e.preventDefault();
                const gio_muoi_hai_hien_tai = lay_12_gio(this.gia_tri_gio_vong_tron);
                const gio_muoi_hai_tiep = ((gio_muoi_hai_hien_tai - 1 + (e.deltaY < 0 ? 1 : -1) + 12) % 12) + 1;
                this.cap_nhat_gia_tri_vong_tron('hour', doi_24_gio(gio_muoi_hai_tiep, lay_buoi_gio_hien_tai()));
            }, { passive: false });
            so_phut.addEventListener('wheel', (e) => {
                e.preventDefault();
                this.cap_nhat_gia_tri_vong_tron('minute', (this.gia_tri_phut_vong_tron + (e.deltaY < 0 ? 1 : -1) + 60) % 60);
            }, { passive: false });
        }

        const the_svg = document.getElementById('tron-dong-ho-svg') || nut_gio.ownerSVGElement;
        const tien_trinh_gio = document.getElementById('gio-tien-do');
        const tien_trinh_phut = document.getElementById('phut-tien-do');

        const cap_nhat_theo_toa_do = (toa_do_x, toa_do_y, kieu) => {
            const r = the_svg.getBoundingClientRect();
            const che_do_sap_xep_moi = 240 / r.width, sy = 240 / r.height;
            const toa_do_chuot_ngang = (toa_do_x - r.left) * che_do_sap_xep_moi, my = (toa_do_y - r.top) * sy;
            const goc_do = (Math.atan2(my - giua, toa_do_chuot_ngang - giua) * (180 / Math.PI) + 90 + 360) % 360;

            if (kieu === 'hour') {
                const buoc = Math.round(goc_do / (360 / 12));
                const gio_muoi_hai = buoc === 0 ? 12 : buoc;
                this.cap_nhat_gia_tri_vong_tron('hour', doi_24_gio(gio_muoi_hai, lay_buoi_gio_hien_tai()));
            } else {
                const phut_moi = Math.round(goc_do / (360 / 60)) % 60;
                this.cap_nhat_gia_tri_vong_tron('minute', phut_moi);
            }
        };

        const bat_dau_keo = (toa_do_x, toa_do_y, kieu_uu_tien) => {
            const r = the_svg.getBoundingClientRect();
            const che_do_sap_xep_moi = 240 / r.width, sy = 240 / r.height;
            const toa_do_chuot_ngang = (toa_do_x - r.left) * che_do_sap_xep_moi, my = (toa_do_y - r.top) * sy;
            const khoang_cach_tam = Math.hypot(toa_do_chuot_ngang - giua, my - giua);

            // <= 75px chỉnh giờ, > 75px chỉnh phút
            let kieu = kieu_uu_tien;
            if (!kieu) {
                kieu = khoang_cach_tam <= 75 ? 'hour' : 'minute';
            }

            const tay_keo = kieu === 'hour' ? nut_gio : nut_phut;
            const tien_do = kieu === 'hour' ? tien_trinh_gio : tien_trinh_phut;

            tay_keo.classList.add('dang-keo');
            if (tien_do) tien_do.classList.add('dang-keo');

            cap_nhat_theo_toa_do(toa_do_x, toa_do_y, kieu);

            const khi_di_chuyen = (e) => {
                const cx = e.touches ? e.touches[0].clientX : e.clientX;
                const cy = e.touches ? e.touches[0].clientY : e.clientY;
                cap_nhat_theo_toa_do(cx, cy, kieu);
            };

            const khi_ket_thuc = () => {
                tay_keo.classList.remove('dang-keo');
                if (tien_do) tien_do.classList.remove('dang-keo');
                window.removeEventListener('mousemove', khi_di_chuyen);
                window.removeEventListener('mouseup', khi_ket_thuc);
                window.removeEventListener('touchmove', khi_di_chuyen);
                window.removeEventListener('touchend', khi_ket_thuc);
            };

            window.addEventListener('mousemove', khi_di_chuyen);
            window.addEventListener('mouseup', khi_ket_thuc);
            window.addEventListener('touchmove', khi_di_chuyen, { passive: false });
            window.addEventListener('touchend', khi_ket_thuc);
        };

        nut_gio.addEventListener('mousedown', (e) => { e.preventDefault(); bat_dau_keo(e.clientX, e.clientY, 'hour'); });
        nut_gio.addEventListener('touchstart', (e) => { e.preventDefault(); bat_dau_keo(e.touches[0].clientX, e.touches[0].clientY, 'hour'); }, { passive: false });

        nut_phut.addEventListener('mousedown', (e) => { e.preventDefault(); bat_dau_keo(e.clientX, e.clientY, 'minute'); });
        nut_phut.addEventListener('touchstart', (e) => { e.preventDefault(); bat_dau_keo(e.touches[0].clientX, e.touches[0].clientY, 'minute'); }, { passive: false });

        the_svg.addEventListener('mousedown', (e) => {
            if (e.target === nut_gio || e.target === nut_phut) return;
            e.preventDefault();
            bat_dau_keo(e.clientX, e.clientY, null);
        });
        the_svg.addEventListener('touchstart', (e) => {
            if (e.target === nut_gio || e.target === nut_phut) return;
            e.preventDefault();
            bat_dau_keo(e.touches[0].clientX, e.touches[0].clientY, null);
        }, { passive: false });

        this.cap_nhat_gia_tri_vong_tron('hour', this.gia_tri_gio_vong_tron);
        this.cap_nhat_gia_tri_vong_tron('minute', this.gia_tri_phut_vong_tron);
    },

    // Gắn sự kiện chọn buổi sáng hoặc chiều tối
    gan_su_kien_buoi_gio() {
        const khung_chua_buoi_gio = document.getElementById('buoi-gio-khung-chua');
        if (khung_chua_buoi_gio) {
            khung_chua_buoi_gio.addEventListener('click', (e) => {
                const phan_tu_chon = e.target.closest('.tuy-chinh-tuy-chon');
                if (phan_tu_chon) {
                    const la_chieu_toi = phan_tu_chon.getAttribute('data-gia-tri') === 'CH';
                    if (la_chieu_toi && this.gia_tri_gio_vong_tron < 12) this.gia_tri_gio_vong_tron += 12;
                    else if (!la_chieu_toi && this.gia_tri_gio_vong_tron >= 12) this.gia_tri_gio_vong_tron -= 12;
                    this.cap_nhat_gia_tri_vong_tron('hour', this.gia_tri_gio_vong_tron);
                    const danh_sach_tha = document.getElementById('buoi-gio-danh-sach-tha');
                    if (danh_sach_tha) this.dat_trang_thai_danh_sach_chon(danh_sach_tha, false);
                }
            });
        }
    },

    // Ẩn toàn bộ nhóm nhập liệu tự động dừng
    an_tat_nhom_tu_dong_dung() {
        const cac_nhom = [
            document.getElementById('nhom-dung-thoi-gian'),
            document.getElementById('nhom-dung-thoi-gian-thuc'),
            document.getElementById('nhom-dung-chuong'),
            document.getElementById('nhom-dung-tuy-chinh')
        ];
        cac_nhom.forEach(nhom => { if (nhom) nhom.style.display = 'none'; });
    },

    // Gắn sự kiện cho menu chọn chế độ tự dừng
    gan_su_kien_trinh_don_tu_dong_dung() {
        const the_chon_tu_dong_dung = document.getElementById('chon-tu-dong-dung');
        if (!the_chon_tu_dong_dung) return;

        the_chon_tu_dong_dung.addEventListener('change', (e) => {
            const gia_tri_muc = e.target.value;
            this.an_tat_nhom_tu_dong_dung();

            if (gia_tri_muc === 'time') {
                const so_phan_tu = document.getElementById('nhom-dung-thoi-gian');
                if (so_phan_tu) {
                    so_phan_tu.style.display = 'flex';
                    this.doc_nhieu_dong_bo('thoi_gian_dung', d => {
                        let gio_so = 0, muc_phan_tu = 30;
                        if (d.thoi_gian_dung) {
                            gio_so = Math.floor(d.thoi_gian_dung / 60);
                            muc_phan_tu = d.thoi_gian_dung % 60;
                        }
                        const nhap_gio = document.getElementById('nhap-lieu-dung-gio');
                        const nhap_phut = document.getElementById('nhap-lieu-dung-phut');
                        if (nhap_gio) nhap_gio.value = gio_so;
                        if (nhap_phut) nhap_phut.value = muc_phan_tu;
                    });
                }
            } else if (gia_tri_muc === 'chapters') {
                const so_phan_tu = document.getElementById('nhom-dung-chuong');
                if (so_phan_tu) {
                    so_phan_tu.style.display = 'flex';
                    this.doc_nhieu_dong_bo('dung_sau_so_chuong', d => {
                        const nhap_chuong = document.getElementById('nhap-lieu-dung-chuong');
                        if (nhap_chuong) nhap_chuong.value = d.dung_sau_so_chuong || 1;
                    });
                }
            } else if (gia_tri_muc === 'realtime') {
                const so_phan_tu = document.getElementById('nhom-dung-thoi-gian-thuc');
                if (so_phan_tu) {
                    so_phan_tu.style.display = 'flex';
                    this.doc_nhieu_dong_bo('moc_thoi_gian_dung', d => {
                        let muc_tieu_gio = 12, muc_tieu_phut = 0;
                        if (d.moc_thoi_gian_dung) {
                            const [chuoi_gio, chuoi_phut] = d.moc_thoi_gian_dung.split(':');
                            const gio_so = parseInt(chuoi_gio, 10);
                            const phut_so = parseInt(chuoi_phut, 10);
                            muc_tieu_gio = Number.isFinite(gio_so) ? gio_so : 12;
                            muc_tieu_phut = Number.isFinite(phut_so) ? phut_so : 0;
                        } else {
                            const bay_gio = new Date();
                            muc_tieu_gio = bay_gio.getHours();
                            muc_tieu_phut = bay_gio.getMinutes();
                        }
                        this.cap_nhat_gia_tri_vong_tron('hour', muc_tieu_gio);
                        this.cap_nhat_gia_tri_vong_tron('minute', muc_tieu_phut);

                    });
                }
            } else if (gia_tri_muc === 'custom') {
                const so_phan_tu = document.getElementById('nhom-dung-tuy-chinh');
                if (so_phan_tu) {
                    so_phan_tu.style.display = 'flex';
                    this.doc_nhieu_dong_bo('cau_hinh_dung_tuy_chinh', d => {
                        if (d.cau_hinh_dung_tuy_chinh) {
                            const op = document.getElementById('tuy-chinh-toan-tu');
                            if (op) {
                                op.value = (d.cau_hinh_dung_tuy_chinh.toan_tu || 'or').toLowerCase();
                                this.cap_nhat_giao_dien('tuy-chinh-toan-tu');
                            }
                            const trai_co = Boolean(d.cau_hinh_dung_tuy_chinh.left?.type);
                            const phai_co = Boolean(d.cau_hinh_dung_tuy_chinh.right?.type);
                            const loai_trai_mac_dinh = (!trai_co && !phai_co) ? 'time' : '';
                            const loai_phai_mac_dinh = (!trai_co && !phai_co) ? 'chapters' : '';
                            const loai_trai = document.getElementById('tuy-chinh-trai-loai');
                            if (loai_trai) {
                                loai_trai.value = d.cau_hinh_dung_tuy_chinh.left?.type || loai_trai_mac_dinh;
                                loai_trai.dispatchEvent(new Event('change'));
                            }
                            const loai_phai = document.getElementById('tuy-chinh-phai-loai');
                            if (loai_phai) {
                                loai_phai.value = d.cau_hinh_dung_tuy_chinh.right?.type || loai_phai_mac_dinh;
                                loai_phai.dispatchEvent(new Event('change'));
                            }
                            setTimeout(() => {
                                const li = document.getElementById('tuy-chinh-trai-nhap-lieu');
                                const ri = document.getElementById('tuy-chinh-phai-nhap-lieu');
                                const cap_nhat_danh_sach_nhanh = (khung_chua, cau_hinh_tam) => {
                                    if (!khung_chua || !cau_hinh_tam) return;
                                    if (cau_hinh_tam.type === 'time') {
                                        const dieu_kien_hen_gio = khung_chua.querySelector('.cc-gio');
                                        const chuoi_dieu_kien = khung_chua.querySelector('.cc-phut');
                                        if (dieu_kien_hen_gio) dieu_kien_hen_gio.value = Math.floor(cau_hinh_tam.phut / 60);
                                        if (chuoi_dieu_kien) chuoi_dieu_kien.value = cau_hinh_tam.phut % 60;
                                    } else if (cau_hinh_tam.type === 'realtime') {
                                        const dieu_kien_thoi_gian = khung_chua.querySelector('.cc-thoi-gian');
                                        if (dieu_kien_thoi_gian) dieu_kien_thoi_gian.value = cau_hinh_tam.hien_thi_gio;
                                    } else if (cau_hinh_tam.type === 'chapters') {
                                        const dieu_kien_chuong = khung_chua.querySelector('.cc-chuong');
                                        if (dieu_kien_chuong) dieu_kien_chuong.value = cau_hinh_tam.count;
                                    }
                                };
                                cap_nhat_danh_sach_nhanh(li, d.cau_hinh_dung_tuy_chinh.left);
                                cap_nhat_danh_sach_nhanh(ri, d.cau_hinh_dung_tuy_chinh.right);
                            }, 50);
                        }
                    });
                }
            } else if (gia_tri_muc === 'off') {
                if (this.bo_qua_thong_bao) {
                    this.an_tat_nhom_tu_dong_dung?.();
                    return;
                }
                const trinh_phat = this.bo_dieu_phoi.dieu_khien_trinh_phat;
                trinh_phat?.gui_lenh?.('hen_gio_ngu', { phut: 0 });
                trinh_phat?.gui_lenh?.('dung_sau_chuong', { count: 0 });
                trinh_phat?.gui_lenh?.('dung_tuy_chinh', { cau_hinh_tuy_chinh: null });
                chrome.storage.local.remove('moc_hen_gio_ngu');
                cau_hinh.xoa_nhieu_dong_bo(['thoi_gian_dung', 'moc_thoi_gian_dung', 'cau_hinh_dung_tuy_chinh', 'dung_sau_so_chuong']);
                hien_thong_bao('Đã tắt tự động dừng', 'info');
            }
        });

        const loai_trai_tuy_chinh = document.getElementById('tuy-chinh-trai-loai');
        const loai_phai_tuy_chinh = document.getElementById('tuy-chinh-phai-loai');

        const cap_nhat_khoa_tuy_chinh = () => {
            if (!loai_trai_tuy_chinh || !loai_phai_tuy_chinh) return;
            const gia_tri_trai = loai_trai_tuy_chinh.value;
            const gia_tri_phai = loai_phai_tuy_chinh.value;

            Array.from(loai_trai_tuy_chinh.options).forEach(phan_tu_chon => {
                if (phan_tu_chon.value && phan_tu_chon.value !== '' && phan_tu_chon.value === gia_tri_phai) phan_tu_chon.disabled = true;
                else phan_tu_chon.disabled = false;
            });
            Array.from(loai_phai_tuy_chinh.options).forEach(phan_tu_chon => {
                if (phan_tu_chon.value && phan_tu_chon.value !== '' && phan_tu_chon.value === gia_tri_trai) phan_tu_chon.disabled = true;
                else phan_tu_chon.disabled = false;
            });

            if (loai_trai_tuy_chinh.cap_nhat_giao_dien_chon) loai_trai_tuy_chinh.cap_nhat_giao_dien_chon();
            if (loai_phai_tuy_chinh.cap_nhat_giao_dien_chon) loai_phai_tuy_chinh.cap_nhat_giao_dien_chon();
        };

        if (loai_trai_tuy_chinh) loai_trai_tuy_chinh.addEventListener('change', e => {
            this.tao_nhap_lieu_dieu_kien('tuy-chinh-trai-nhap-lieu', e.target.value);
            cap_nhat_khoa_tuy_chinh();
        });
        if (loai_phai_tuy_chinh) loai_phai_tuy_chinh.addEventListener('change', e => {
            this.tao_nhap_lieu_dieu_kien('tuy-chinh-phai-nhap-lieu', e.target.value);
            cap_nhat_khoa_tuy_chinh();
        });
    },

    // === Phím tắt và điều kiện kết hợp ===

    gan_hieu_ung_xoay_mac_dinh(nut, khi_bam) {
        if (!nut) return;
        let dang_khoi_phuc = false;
        let chuot_tren_nut = false;

        const dat_lai_goc_xoay_im_lang = () => {
            nut.classList.add('khong-chuyen-dong');
            nut.classList.remove('da-khoi-phuc');
            void nut.offsetWidth;
            nut.classList.remove('khong-chuyen-dong');
            dang_khoi_phuc = false;
        };

        nut.addEventListener('mouseenter', () => {
            chuot_tren_nut = true;
        });

        nut.addEventListener('mouseleave', () => {
            chuot_tren_nut = false;
            if (dang_khoi_phuc) {
                dat_lai_goc_xoay_im_lang();
            }
        });

        nut.addEventListener('click', () => {
            if (dang_khoi_phuc) {
                dat_lai_goc_xoay_im_lang();
            }

            // Xoay nốt nửa vòng còn lại
            requestAnimationFrame(() => {
                nut.classList.add('da-khoi-phuc');
                dang_khoi_phuc = true;

                setTimeout(() => {
                    // Đặt lại góc 0 khi chuột đã rời nút
                    if (!chuot_tren_nut && dang_khoi_phuc) {
                        dat_lai_goc_xoay_im_lang();
                    }
                }, 700);
            });

            if (typeof khi_bam === 'function') khi_bam();
        });
    },

    // Gắn sự kiện tùy chỉnh các phím tắt điều khiển
    gan_su_kien_phim_tat() {
        const nut_cai_dat = document.getElementById('nut-phim-tat-cai-dat');
        const danh_sach_tha = document.getElementById('phim-tat-danh-sach-tha');
        if (nut_cai_dat && danh_sach_tha) {
            nut_cai_dat.addEventListener('click', () => {
                const mo_ra = danh_sach_tha.style.display === 'none';
                danh_sach_tha.style.display = mo_ra ? 'flex' : 'none';
                nut_cai_dat.classList.toggle('hoat-dong', mo_ra);
            });

            const phim_tat_mac_dinh = {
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

            const cac_o_nhap = {
                phat_tam_dung: document.getElementById('phim-tat-phat-tam-dung'),
                phat_lai: document.getElementById('phim-tat-phat-lai'),
                truoc_chuong: document.getElementById('phim-tat-truoc-chuong'),
                tiep_chuong: document.getElementById('phim-tat-tiep-chuong'),
                am_luong_tang: document.getElementById('phim-tat-am-luong-tang'),
                am_luong_giam: document.getElementById('phim-tat-am-luong-giam'),
                toc_do_tang: document.getElementById('phim-tat-toc-do-tang'),
                toc_do_giam: document.getElementById('phim-tat-toc-do-giam'),
                tiep_doan: document.getElementById('phim-tat-tiep-doan'),
                truoc_doan: document.getElementById('phim-tat-truoc-doan')
            };

            const thoat_html = (chuoi) => String(chuoi || '')
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#39;');

            const hien_thi_phim = (key) => {
                if (!key) return '';
                
                const cac_phan = key.split('+');
                return cac_phan.map((phan, chi_so) => {
                    let html_phim = '';
                    if (phan === 'ArrowUp') html_phim = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px"><path d="M12 19V5M5 12l7-7 7 7"/></svg>`;
                    else if (phan === 'ArrowDown') html_phim = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px"><path d="M12 5v14M19 12l-7 7-7-7"/></svg>`;
                    else if (phan === 'ArrowLeft') html_phim = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>`;
                    else if (phan === 'ArrowRight') html_phim = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px"><path d="M5 12h14M12 5l7 7-7 7"/></svg>`;
                    else {
                        html_phim = thoat_html(phan);
                        if (phan === ',' || phan === '.') {
                            return `<span style="font-size: var(--co-chu-tieu-de, 15px); font-weight: 900; line-height: 1; padding-bottom: 4px; display: inline-block;">${html_phim}</span>`;
                        }
                    }
                    if (chi_so < cac_phan.length - 1) return `<span>${html_phim}</span> <span style="font-size: var(--co-chu-phu, 11px); opacity:0.6">+</span> `;
                    return `<span>${html_phim}</span>`;
                }).join('');
            };

            this.tai_lai_phim_tat = () => {
                this.doc_nhieu_dong_bo('phim_tat_tuy_chinh', data => {
                    const phim_tat = giai_ma_phim_tat(data.phim_tat_tuy_chinh);
                    if (cac_o_nhap.phat_tam_dung) { cac_o_nhap.phat_tam_dung.dataset.key = phim_tat.phat_tam_dung || phim_tat_mac_dinh.phat_tam_dung; cac_o_nhap.phat_tam_dung.innerHTML = hien_thi_phim(cac_o_nhap.phat_tam_dung.dataset.key); }
                    if (cac_o_nhap.phat_lai) { cac_o_nhap.phat_lai.dataset.key = phim_tat.phat_lai || phim_tat_mac_dinh.phat_lai; cac_o_nhap.phat_lai.innerHTML = hien_thi_phim(cac_o_nhap.phat_lai.dataset.key); }
                    if (cac_o_nhap.truoc_chuong) { cac_o_nhap.truoc_chuong.dataset.key = phim_tat.truoc_chuong || phim_tat_mac_dinh.truoc_chuong; cac_o_nhap.truoc_chuong.innerHTML = hien_thi_phim(cac_o_nhap.truoc_chuong.dataset.key); }
                    if (cac_o_nhap.tiep_chuong) { cac_o_nhap.tiep_chuong.dataset.key = phim_tat.tiep_chuong || phim_tat_mac_dinh.tiep_chuong; cac_o_nhap.tiep_chuong.innerHTML = hien_thi_phim(cac_o_nhap.tiep_chuong.dataset.key); }
                    if (cac_o_nhap.am_luong_tang) { cac_o_nhap.am_luong_tang.dataset.key = phim_tat.am_luong_tang || phim_tat_mac_dinh.am_luong_tang; cac_o_nhap.am_luong_tang.innerHTML = hien_thi_phim(cac_o_nhap.am_luong_tang.dataset.key); }
                    if (cac_o_nhap.am_luong_giam) { cac_o_nhap.am_luong_giam.dataset.key = phim_tat.am_luong_giam || phim_tat_mac_dinh.am_luong_giam; cac_o_nhap.am_luong_giam.innerHTML = hien_thi_phim(cac_o_nhap.am_luong_giam.dataset.key); }
                    if (cac_o_nhap.toc_do_tang) { cac_o_nhap.toc_do_tang.dataset.key = phim_tat.toc_do_tang || phim_tat_mac_dinh.toc_do_tang; cac_o_nhap.toc_do_tang.innerHTML = hien_thi_phim(cac_o_nhap.toc_do_tang.dataset.key); }
                    if (cac_o_nhap.toc_do_giam) { cac_o_nhap.toc_do_giam.dataset.key = phim_tat.toc_do_giam || phim_tat_mac_dinh.toc_do_giam; cac_o_nhap.toc_do_giam.innerHTML = hien_thi_phim(cac_o_nhap.toc_do_giam.dataset.key); }
                    if (cac_o_nhap.tiep_doan) { cac_o_nhap.tiep_doan.dataset.key = phim_tat.tiep_doan || phim_tat_mac_dinh.tiep_doan; cac_o_nhap.tiep_doan.innerHTML = hien_thi_phim(cac_o_nhap.tiep_doan.dataset.key); }
                    if (cac_o_nhap.truoc_doan) { cac_o_nhap.truoc_doan.dataset.key = phim_tat.truoc_doan || phim_tat_mac_dinh.truoc_doan; cac_o_nhap.truoc_doan.innerHTML = hien_thi_phim(cac_o_nhap.truoc_doan.dataset.key); }
                    this.bo_dieu_phoi.dieu_khien_trinh_phat?.cap_nhat_chu_thich_phim_tat?.(phim_tat);
                });
            };
            this.tai_lai_phim_tat();

            const thiet_lap_o_nhap = (ten_phim) => {
                const phan_tu_dom = cac_o_nhap[ten_phim];
                if (!phan_tu_dom) return;

                phan_tu_dom.addEventListener('focus', () => {
                    phan_tu_dom.innerHTML = '...';
                });

                phan_tu_dom.addEventListener('blur', () => {
                    phan_tu_dom.innerHTML = hien_thi_phim(phan_tu_dom.dataset.key);
                });

                phan_tu_dom.addEventListener('keydown', e => {
                    e.preventDefault();
                    let key = e.key;
                    if (key === 'Escape') {
                        phan_tu_dom.blur();
                        return;
                    }
                    if (key === ' ') key = 'Space';
                    if (key.length === 1) key = key.toUpperCase();
                    if (['Control', 'Alt', 'Shift', 'Meta', 'Tab'].includes(key)) return;
                    
                    let chuoi_phim = key;
                    if (e.ctrlKey) chuoi_phim = 'Ctrl+' + chuoi_phim;
                    if (e.altKey) chuoi_phim = 'Alt+' + chuoi_phim;
                    if (e.shiftKey && chuoi_phim.length > 1 && !chuoi_phim.includes('+')) chuoi_phim = 'Shift+' + chuoi_phim;

                    phan_tu_dom.dataset.key = chuoi_phim;
                    phan_tu_dom.innerHTML = hien_thi_phim(chuoi_phim);
                    phan_tu_dom.blur();

                    this.doc_nhieu_dong_bo('phim_tat_tuy_chinh', data => {
                        const phim_tat = giai_ma_phim_tat(data.phim_tat_tuy_chinh);
                        phim_tat[ten_phim] = chuoi_phim;
                        cau_hinh.dat_nhieu_dong_bo({ phim_tat_tuy_chinh: phim_tat }, () => {
                            hien_thong_bao('Đã lưu phím tắt', 'success');
                        });
                        this.bo_dieu_phoi.dieu_khien_trinh_phat?.cap_nhat_chu_thich_phim_tat?.(phim_tat);
                    });
                });
            };

            thiet_lap_o_nhap('phat_tam_dung');
            thiet_lap_o_nhap('phat_lai');
            thiet_lap_o_nhap('truoc_chuong');
            thiet_lap_o_nhap('tiep_chuong');
            thiet_lap_o_nhap('am_luong_tang');
            thiet_lap_o_nhap('am_luong_giam');
            thiet_lap_o_nhap('toc_do_tang');
            thiet_lap_o_nhap('toc_do_giam');
            thiet_lap_o_nhap('tiep_doan');
            thiet_lap_o_nhap('truoc_doan');

            const nut_mac_dinh_phim_tat = document.getElementById('nut-mac-dinh-phim-tat');
            if (nut_mac_dinh_phim_tat) {
                this.gan_hieu_ung_xoay_mac_dinh(nut_mac_dinh_phim_tat, () => {
                    const phim_mac_dinh = { ...phim_tat_mac_dinh };
                    Object.entries(phim_mac_dinh).forEach(([ten_phim, gia_tri]) => {
                        const o_phim = cac_o_nhap[ten_phim];
                        if (o_phim) {
                            o_phim.dataset.key = gia_tri;
                            o_phim.innerHTML = hien_thi_phim(gia_tri);
                        }
                    });
                    cau_hinh.dat_nhieu_dong_bo({ phim_tat_tuy_chinh: phim_mac_dinh }, () => {
                        hien_thong_bao('Đã khôi phục phím tắt mặc định', 'success');
                    });
                    this.bo_dieu_phoi.dieu_khien_trinh_phat?.cap_nhat_chu_thich_phim_tat?.(phim_mac_dinh);
                });
            }
        }
    },

    // Dựng ô nhập điều kiện cho quy tắc tùy chỉnh
    tao_nhap_lieu_dieu_kien(ma_khung_chua, kieu) {
        const khung_chua = document.getElementById(ma_khung_chua);
        if (!khung_chua) return;
        khung_chua.innerHTML = '';
        if (kieu === 'time') khung_chua.innerHTML = `<input type="number" value="0" min="0" style="width:34px;" class="tu-dong-dung-nhap-lieu cc-gio"><span class="tu-dong-dung-don-vi">giờ</span><input type="number" value="30" min="0" max="59" style="width:34px;" class="tu-dong-dung-nhap-lieu cc-phut"><span class="tu-dong-dung-don-vi">phút</span>`;
        else if (kieu === 'realtime') khung_chua.innerHTML = `<input type="time" class="tu-dong-dung-nhap-lieu cc-thoi-gian" style="width:105px; padding: 2px 4px; border: 1px solid var(--vien); border-radius: 4px; background: var(--be-mat); color: var(--nhan-mau); outline: none; font-size: var(--co-chu-phu, 11px);">`;
        else if (kieu === 'chapters') khung_chua.innerHTML = `<input type="number" value="1" min="1" style="width:46px;" class="tu-dong-dung-nhap-lieu cc-chuong"><span class="tu-dong-dung-don-vi">chương</span>`;
    },

    // Đọc giá trị điều kiện dừng từ khung nhập
    doc_gia_tri_dieu_kien(tien_to) {
        const id_kieu = tien_to === 'left' ? 'tuy-chinh-trai-loai' : 'tuy-chinh-phai-loai';
        const id_khung = tien_to === 'left' ? 'tuy-chinh-trai-nhap-lieu' : 'tuy-chinh-phai-nhap-lieu';
        const the_kieu = document.getElementById(id_kieu);
        const kieu = the_kieu ? the_kieu.value : null;
        const khung_chua = document.getElementById(id_khung);

        if (!kieu || !khung_chua) return null;
        if (kieu === 'time') {
            const gio = parseInt(khung_chua.querySelector('.cc-gio')?.value) || 0;
            const phut = parseInt(khung_chua.querySelector('.cc-phut')?.value) || 0;
            const tong = gio * 60 + phut;
            return tong > 0 ? { type: 'time', phut: tong } : null;
        } else if (kieu === 'realtime') {
            const gia_tri_chon = khung_chua.querySelector('.cc-thoi-gian')?.value;
            if (!gia_tri_chon) return null;
            const [gio_so, muc_phan_tu] = gia_tri_chon.split(':').map(Number);
            const moc_dich = new Date();
            moc_dich.setHours(gio_so, muc_phan_tu, 0, 0);
            if (moc_dich <= new Date()) moc_dich.setDate(moc_dich.getDate() + 1);
            const tong_phut = Math.ceil((moc_dich - new Date()) / 60000);
            return { type: 'realtime', hien_thi_gio: gia_tri_chon, phut: tong_phut, moc_thoi_gian: moc_dich.getTime() };
        } else if (kieu === 'chapters') {
            const muc_ba = parseInt(khung_chua.querySelector('.cc-chuong')?.value);
            return muc_ba > 0 ? { type: 'chapters', count: muc_ba } : null;
        }
        return null;
    },

    // === Đặt nhanh và áp dụng hẹn giờ ===

    gan_su_kien_phim_nhanh() {
        document.querySelectorAll('.mau-san-thoi-gian').forEach(nut_bam => {
            nut_bam.addEventListener('click', () => {
                const luong_thoi_gian = parseInt(nut_bam.dataset.soPhut, 10) || 0;
                let gio = parseInt(document.getElementById('nhap-lieu-dung-gio').value) || 0;
                let phut = parseInt(document.getElementById('nhap-lieu-dung-phut').value) || 0;
                let tong_phut = gio * 60 + phut;

                if (this.la_dau_cong) tong_phut += luong_thoi_gian;
                else { tong_phut -= luong_thoi_gian; if (tong_phut < 0) tong_phut = 0; }

                document.getElementById('nhap-lieu-dung-gio').value = Math.floor(tong_phut / 60);
                document.getElementById('nhap-lieu-dung-phut').value = tong_phut % 60;
            });
        });
    },

    // Gắn sự kiện áp dụng cho các chế độ hẹn dừng
    gan_su_kien_cac_nut_ap_dung() {
        const nut_thoi_gian = document.getElementById('nut-ap-dung-dung-thoi-gian');
        if (nut_thoi_gian) nut_thoi_gian.addEventListener('click', () => {
            const trinh_phat = this.bo_dieu_phoi.dieu_khien_trinh_phat;
            const gio = parseInt(document.getElementById('nhap-lieu-dung-gio').value) || 0;
            const phut = parseInt(document.getElementById('nhap-lieu-dung-phut').value) || 0;
            const tong_phut = gio * 60 + phut;
            if (tong_phut <= 0) { hien_thong_bao('Vui lòng nhập thời gian lớn hơn 0', 'warning'); return; }
            cau_hinh.xoa_nhieu_dong_bo(['moc_thoi_gian_dung', 'dung_sau_so_chuong', 'cau_hinh_dung_tuy_chinh'], () => {
                chrome.storage.local.set({ moc_hen_gio_ngu: Date.now() + tong_phut * 60000 });
                trinh_phat?.gui_lenh?.('hen_gio_ngu', { phut: tong_phut });
                trinh_phat?.gui_lenh?.('dung_sau_chuong', { count: 0 });
                cau_hinh.dat_nhieu_dong_bo({ thoi_gian_dung: tong_phut });
                const mo_ta = gio > 0 ? `${gio}g${phut > 0 ? ` ${phut}p` : ''}` : `${phut} phút`;
                hien_thong_bao(`Sẽ dừng sau ${mo_ta}`, 'success');
            });
        });

        const nut_thoi_gian_thuc = document.getElementById('nut-ap-dung-dung-thoi-gian-thuc');
        if (nut_thoi_gian_thuc) nut_thoi_gian_thuc.addEventListener('click', () => {
            const trinh_phat = this.bo_dieu_phoi.dieu_khien_trinh_phat;
            let gio_hai_bon = this.gia_tri_gio_vong_tron;
            let muc_phan_tu = this.gia_tri_phut_vong_tron;
            const gio_truc = `${String(gio_hai_bon).padStart(2, '0')}:${String(muc_phan_tu).padStart(2, '0')}`;
            const bay_gio = new Date();
            const muc_tieu = new Date();
            muc_tieu.setHours(gio_hai_bon, muc_phan_tu, 0, 0);
            if (muc_tieu <= bay_gio) muc_tieu.setDate(muc_tieu.getDate() + 1);

            const tong_phut = Math.ceil((muc_tieu - bay_gio) / 60000);
            cau_hinh.xoa_nhieu_dong_bo(['thoi_gian_dung', 'dung_sau_so_chuong', 'cau_hinh_dung_tuy_chinh'], () => {
                chrome.storage.local.set({ moc_hen_gio_ngu: muc_tieu.getTime() });
                trinh_phat?.gui_lenh?.('hen_gio_ngu', { phut: tong_phut, muc_tieu_ms: muc_tieu.getTime() });
                trinh_phat?.gui_lenh?.('dung_sau_chuong', { count: 0 });
                cau_hinh.dat_nhieu_dong_bo({ moc_thoi_gian_dung: gio_truc, thoi_gian_dung: tong_phut });
                hien_thong_bao(`Sẽ dừng lúc ${gio_truc}`, 'success');
            });
        });

        const nut_chuong = document.getElementById('nut-ap-dung-dung-chuong');
        if (nut_chuong) nut_chuong.addEventListener('click', () => {
            const trinh_phat = this.bo_dieu_phoi.dieu_khien_trinh_phat;
            const so_chuong = parseInt(document.getElementById('nhap-lieu-dung-chuong').value);
            if (isNaN(so_chuong) || so_chuong <= 0) {
                hien_thong_bao('Vui lòng nhập số chương lớn hơn 0', 'warning');
                return;
            }
            cau_hinh.xoa_nhieu_dong_bo(['thoi_gian_dung', 'moc_thoi_gian_dung', 'cau_hinh_dung_tuy_chinh'], () => {
                chrome.storage.local.remove('moc_hen_gio_ngu');
                trinh_phat?.gui_lenh?.('hen_gio_ngu', { phut: 0 });
                trinh_phat?.gui_lenh?.('dung_sau_chuong', { count: so_chuong });
                cau_hinh.dat_nhieu_dong_bo({ dung_sau_so_chuong: so_chuong });
                hien_thong_bao(`Sẽ dừng sau ${so_chuong} chương nữa`, 'success');
            });
        });

        const nut_tuy_chinh = document.getElementById('nut-ap-dung-dung-tuy-chinh');
        if (nut_tuy_chinh) nut_tuy_chinh.addEventListener('click', () => {
            const trinh_phat = this.bo_dieu_phoi.dieu_khien_trinh_phat;
            const trai = this.doc_gia_tri_dieu_kien('left');
            const phai = this.doc_gia_tri_dieu_kien('right');
            const the_toan_tu = document.getElementById('tuy-chinh-toan-tu');
            const op = the_toan_tu ? the_toan_tu.value.toLowerCase() : 'or';

            if (!trai && !phai) { hien_thong_bao('Vui lòng chọn ít nhất một điều kiện hợp lệ', 'warning'); return; }
            if (trai && phai && trai.type === phai.type) { hien_thong_bao('Vui lòng chọn 2 điều kiện khác loại nhau', 'warning'); return; }

            const cau_hinh_tuy_chinh = { toan_tu: op, left: trai, right: phai };
            const cac_dieu_kien = [trai, phai].filter(Boolean);
            const dieu_khien_thoi_gian = cac_dieu_kien.find(muc_ba => muc_ba.type === 'time' || muc_ba.type === 'realtime');
            const dieu_khien_chuong = cac_dieu_kien.find(muc_ba => muc_ba.type === 'chapters');
            const khoa_can_xoa = dieu_khien_chuong
                ? ['thoi_gian_dung', 'moc_thoi_gian_dung']
                : ['thoi_gian_dung', 'moc_thoi_gian_dung', 'dung_sau_so_chuong'];
            cau_hinh.xoa_nhieu_dong_bo(khoa_can_xoa, () => {
                trinh_phat?.gui_lenh?.('dung_tuy_chinh', { cau_hinh_tuy_chinh });

                let moc_hen_gio = null;
                if (dieu_khien_thoi_gian) {
                    moc_hen_gio = dieu_khien_thoi_gian.moc_thoi_gian || (Date.now() + dieu_khien_thoi_gian.phut * 60000);
                    chrome.storage.local.set({ moc_hen_gio_ngu: moc_hen_gio });
                } else {
                    chrome.storage.local.remove('moc_hen_gio_ngu');
                }
                trinh_phat?.gui_lenh?.('hen_gio_ngu', dieu_khien_thoi_gian
                    ? { phut: dieu_khien_thoi_gian.phut, muc_tieu_ms: moc_hen_gio }
                    : { phut: 0 });
                trinh_phat?.gui_lenh?.('dung_sau_chuong', { count: dieu_khien_chuong ? dieu_khien_chuong.count : 0 });

                const mo_ta = cac_dieu_kien.map(muc_ba => {
                    if (muc_ba.type === 'time') {
                        const g = Math.floor(muc_ba.phut / 60);
                        const p = muc_ba.phut % 60;
                        return g > 0 ? `${g}g${p > 0 ? ` ${p}p` : ''}` : `${p}p`;
                    }
                    if (muc_ba.type === 'realtime') return `lúc ${muc_ba.hien_thi_gio}`;
                    if (muc_ba.type === 'chapters') return `${muc_ba.count} chương`;
                    return '';
                }).join(op === 'and' ? ' VÀ ' : ' HOẶC ');

                hien_thong_bao(`Sẽ dừng: ${mo_ta}`, 'success');
                // Lưu kèm số chương để hoạt động cả ngoài tab STV
                const du_lieu_luu_tuy_chinh = { cau_hinh_dung_tuy_chinh: cau_hinh_tuy_chinh };
                if (dieu_khien_chuong) du_lieu_luu_tuy_chinh.dung_sau_so_chuong = dieu_khien_chuong.count;
                cau_hinh.dat_nhieu_dong_bo(du_lieu_luu_tuy_chinh);
            });
        });
    }
};
