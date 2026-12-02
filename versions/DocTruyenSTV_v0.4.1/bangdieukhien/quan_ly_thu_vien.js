// Danh sách truyện đọc, dung lượng và sao lưu
import { cau_hinh } from './quan_ly_cau_hinh.js';
import { quan_ly_thong_bao } from './thong_bao.js';
import { hien_thong_bao, hien_xac_nhan, tao_nhom_marquee_dong_bo } from './tien_ich.js';
import {
    chuyen_doi_du_lieu_nhap,
    kiem_tra_phien_ban_nhap,
    chuan_hoa_muc_truyen,
    chuan_hoa_danh_sach_truyen,
    ghi_de_du_lieu_nhap,
    giai_ma_co_hieu,
    giai_ma_chu_de,
    giai_ma_che_do_nho_trinh_phat,
    cac_khoa_dong_bo_chuan,
    thuc_thi_khoa_danh_sach_doc,
    tao_goi_du_lieu_xuat,
    tao_duong_dan_du_lieu_json,
    tai_xuong_json
} from '../chuyen_doi.js';

// Cuộn chữ Ping-Pong đồng bộ khi hover
class nhom_marquee_dong_bo {
    // Khởi tạo hiệu ứng cuộn chữ cho một thẻ truyện
    constructor(the_muc) {
        const khung_tieu_de = the_muc.querySelector('.marquee-duong-dan[data-loai="title"]');
        const chu_tieu_de = the_muc.querySelector('.marquee-van-ban.list-name');
        const khung_chuong = the_muc.querySelector('.marquee-duong-dan[data-loai="chap"]');
        const chu_chuong = the_muc.querySelector('.marquee-van-ban.list-chap');
        this.bo_chay_chu = tao_nhom_marquee_dong_bo(the_muc, [
            { khung: khung_tieu_de, chu: chu_tieu_de },
            { khung: khung_chuong, chu: chu_chuong }
        ]);
    }

    get dang_hover_nhom() {
        return this.bo_chay_chu.dang_hover();
    }

    // Tính toán kích thước tràn chữ để cuộn
    tinh_toan() {
        return this.bo_chay_chu.tinh_toan();
    }

    // Bắt đầu chạy hiệu ứng cuộn chữ
    bat_dau() {
        this.bo_chay_chu.bat_dau();
    }

    // Dừng hiệu ứng cuộn chữ của thẻ truyện
    dung(muot_ma = true) {
        this.bo_chay_chu.dung(muot_ma);
    }

    // Giải phóng bộ quan sát và bộ đếm cuộn chữ
    huy() {
        this.bo_chay_chu.huy();
    }
}

export const quan_ly_thu_vien = {
    danh_sach_doc: [],
    che_do_sap_xep: 'recent',
    danh_sach_marquee: [],
    da_gan_quan_sat_bang: false,
    che_do_nhap_du_lieu: 'toan_bo',
    da_hien_thi_danh_sach: false,
    can_ve_lai_danh_sach: true,
    bo_dieu_phoi: {
        dieu_khien_trinh_phat: null,
        giao_dien_cai_dat: null,
        khoi_tao_chu_de: null
    },

    // Gắn mô-đun điều phối tránh vòng lặp import
    gan_bo_dieu_phoi(dieu_phoi = {}) {
        Object.assign(this.bo_dieu_phoi, dieu_phoi);
    },

    // Kiểm tra tab danh sách truyện có đang hiển thị
    la_tab_thu_vien_dang_mo() {
        const khung = document.getElementById('bang-dang-doc-danh-sach');
        return Boolean(khung && khung.classList.contains('hoat-dong'));
    },

    // Lọc URL chỉ chấp nhận giao thức HTTP và HTTPS
    url_an_toan(url) {
        if (!url || typeof url !== 'string') return '';
        try {
            const du_lieu_phan_tich = new URL(url.trim());
            if (du_lieu_phan_tich.protocol === 'http:' || du_lieu_phan_tich.protocol === 'https:') return du_lieu_phan_tich.href;
            return '';
        } catch (e) { return ''; }
    },

    // Khởi tạo danh sách thư viện và bộ đếm dung lượng
    async khoi_tao() {
        this.gan_quan_sat_bang();
        this.tai_danh_sach_doc(true);
        this.gan_su_kien_thu_vien();
        this.cap_nhat_dung_luong();
    },

    // Theo dõi bật tắt tab thư viện để cuộn chữ
    gan_quan_sat_bang() {
        if (this.da_gan_quan_sat_bang) return;
        this.da_gan_quan_sat_bang = true;

        const bang = document.getElementById('bang-dang-doc-danh-sach');
        if (!bang) return;

        if (window.ResizeObserver) {
            const bo_quan_sat = new ResizeObserver((entries) => {
                for (const muc_nhap of entries) {
                    if (muc_nhap.contentRect.width > 50) {
                        this.kich_hoat_marquee();
                    } else {
                        this.tam_dung_marquee();
                    }
                }
            });
            bo_quan_sat.observe(bang);
        }
    },

    // Hủy toàn bộ hiệu ứng cuộn chữ trong thư viện
    huy_toan_bo_marquee() {
        if (this.danh_sach_marquee && this.danh_sach_marquee.length > 0) {
            this.danh_sach_marquee.forEach(muc_phan_tu => muc_phan_tu.huy());
            this.danh_sach_marquee = [];
        }
    },

    // Tính toán lại hiệu ứng cuộn chữ sau khi mở tab
    kich_hoat_marquee() {
        if (this.danh_sach_marquee && this.danh_sach_marquee.length > 0) {
            requestAnimationFrame(() => {
                this.danh_sach_marquee.forEach(muc_phan_tu => {
                    muc_phan_tu.tinh_toan();
                    if (muc_phan_tu.dang_hover_nhom) muc_phan_tu.bat_dau();
                });
            });
        }
    },

    // Tạm dừng toàn bộ hiệu ứng cuộn chữ đang chạy
    tam_dung_marquee() {
        if (this.danh_sach_marquee && this.danh_sach_marquee.length > 0) {
            this.danh_sach_marquee.forEach(muc_phan_tu => muc_phan_tu.dung(false));
        }
    },

    // Trích số chương từ tên chương để sắp xếp
    lay_so_chuong(ten_chuong) {
        const chuoi = String(ten_chuong || '');
        const khop_chuong = chuoi.match(/(?:ch[uư][oơ]ng|ch\.?)\s*(\d+)/i);
        if (khop_chuong) return parseInt(khop_chuong[1], 10) || 0;
        const khop_so = chuoi.match(/(\d+)/);
        return khop_so ? (parseInt(khop_so[1], 10) || 0) : 0;
    },

    // Sắp xếp và nạp danh sách truyện từ local
    sap_xep_danh_sach(danh_sach) {
        const mang = [...danh_sach];
        if (this.che_do_sap_xep === 'az') mang.sort((a, muc_hai) => (a.title || '').localeCompare(muc_hai.title || '', 'vi'));
        else if (this.che_do_sap_xep === 'chapters') {
            mang.sort((a, muc_hai) => (this.lay_so_chuong(muc_hai.chuong) - this.lay_so_chuong(a.chuong))
                || ((muc_hai.doan_tong || 0) - (a.doan_tong || 0))
                || ((muc_hai.moc_thoi_gian || 0) - (a.moc_thoi_gian || 0)));
        }
        else mang.sort((a, muc_hai) => (muc_hai.moc_thoi_gian || 0) - (a.moc_thoi_gian || 0));
        return mang;
    },

    // Chỉ dựng DOM danh sách đọc khi tab thư viện mở
    hien_thi_danh_sach_khi_mo_tab() {
        if (!this.can_ve_lai_danh_sach && this.da_hien_thi_danh_sach) return;
        this.hien_thi_danh_sach(this.sap_xep_danh_sach(this.danh_sach_doc));
    },

    // Nạp dữ liệu thư viện và cập nhật số lượng truyện
    tai_danh_sach_doc(tri_hoan_dung = false) {
        const ap_dung = (danh_sach) => {
            this.danh_sach_doc = danh_sach;
            const so_luong = document.getElementById('thong-tin-so-luong');
            if (so_luong) so_luong.textContent = `${this.danh_sach_doc.length} truyện`;
            if (tri_hoan_dung && !this.la_tab_thu_vien_dang_mo()) {
                this.can_ve_lai_danh_sach = true;
                return;
            }
            this.hien_thi_danh_sach(this.sap_xep_danh_sach(this.danh_sach_doc));
        };
        if (tri_hoan_dung && cau_hinh && Array.isArray(cau_hinh.du_lieu_cuc_bo?.danh_sach_doc)) {
            ap_dung(cau_hinh.du_lieu_cuc_bo.danh_sach_doc);
            return;
        }
        chrome.storage.local.get('danh_sach_doc', d => {
            ap_dung(d.danh_sach_doc || []);
        });
    },

    // Lọc các thẻ truyện theo từ khóa tìm kiếm
    ap_dung_bo_loc_tim_kiem() {
        const vung_danh_sach = document.getElementById('danh-sach-khung-chua');
        const o_tim = document.getElementById('danh-sach-tim-kiem');
        if (!vung_danh_sach || !o_tim) return;
        const tu_khoa = o_tim.value.trim().toLowerCase();
        const cac_muc = vung_danh_sach.querySelectorAll('.danh-sach-muc');
        const thong_bao_rong = document.getElementById('thong-bao-khong-thay-truyen');

        if (!tu_khoa) {
            cac_muc.forEach(muc => {
                muc.style.display = '';
                muc.classList.remove('an-boi-tim-kiem');
            });
            if (thong_bao_rong) thong_bao_rong.style.display = 'none';
            this.kich_hoat_marquee();
            return;
        }

        let so_khop = 0;
        cac_muc.forEach(muc => {
            const ten = (muc.querySelector('.list-name')?.textContent || '').toLowerCase();
            const chuong = (muc.querySelector('.list-chap')?.textContent || '').toLowerCase();
            const khop = ten.includes(tu_khoa) || chuong.includes(tu_khoa);
            muc.style.display = '';
            muc.classList.toggle('an-boi-tim-kiem', !khop);
            if (khop) so_khop++;
        });
        if (thong_bao_rong) {
            thong_bao_rong.style.display = (cac_muc.length > 0 && so_khop === 0) ? 'block' : 'none';
        }
        this.kich_hoat_marquee();
    },

    // Hiển thị danh sách truyện đã lưu lên giao diện
    hien_thi_danh_sach(danh_sach) {
        this.huy_toan_bo_marquee();

        const vung_danh_sach = document.getElementById('danh-sach-khung-chua');
        if (!vung_danh_sach) return;
        this.da_hien_thi_danh_sach = true;
        this.can_ve_lai_danh_sach = false;
        if (!danh_sach.length) {
            vung_danh_sach.innerHTML = '<div class="danh-sach-rong">Chưa có truyện nào được lưu.</div>';
            return;
        }

        const anh_khuyet = 'icons/icon128.png';
        const manh_dom = document.createDocumentFragment();

        danh_sach.forEach((muc_phan_tu, chi_so) => {
            let mau_ngay = 'var(--van-ban-da-tat-tieng)';
            let van_ban_ngay = muc_phan_tu.ngay_luu || '';
            if (muc_phan_tu.moc_thoi_gian) {
                const so_ngay = (Date.now() - muc_phan_tu.moc_thoi_gian) / (1000 * 60 * 60 * 24);
                if (so_ngay > 60) mau_ngay = '#888888';
                else if (so_ngay > 30) mau_ngay = 'var(--nguy-hiem)';
                else if (so_ngay > 15) mau_ngay = 'var(--canh-bao)';
                if (!van_ban_ngay) van_ban_ngay = new Date(muc_phan_tu.moc_thoi_gian).toLocaleDateString('vi-VN');
            }
            if (!van_ban_ngay) van_ban_ngay = new Date().toLocaleDateString('vi-VN');

            const anh_an_toan = this.url_an_toan(muc_phan_tu.duong_dan_anh) || anh_khuyet;

            const the_muc = document.createElement('div');
            the_muc.className = 'danh-sach-muc';
            the_muc.dataset.url = muc_phan_tu.url || '';
            the_muc.id = `danh-sach-muc-${chi_so}`;
            the_muc.title = 'Nhấn để mở truyện';

            const cot_anh = document.createElement('div');
            cot_anh.className = 'danh-sach-cot-anh-nho';
            const img = document.createElement('img');
            img.className = 'danh-sach-anh-nho';
            img.setAttribute('loading', 'lazy');
            img.src = anh_an_toan;
            img.alt = '';
            img.referrerPolicy = 'no-referrer';
            img.onerror = () => { img.src = anh_khuyet; };
            cot_anh.appendChild(img);
            the_muc.appendChild(cot_anh);

            const cot_thong_tin = document.createElement('div');
            cot_thong_tin.className = 'danh-sach-cot-thong-tin';

            const hang_tieu_de = document.createElement('div');
            hang_tieu_de.className = 'list-row danh-sach-hang-tieu-de';
            const khung_tieu_de = document.createElement('div');
            khung_tieu_de.className = 'marquee-duong-dan';
            khung_tieu_de.setAttribute('data-loai', 'title');
            const van_ban_tieu_de = document.createElement('span');
            van_ban_tieu_de.className = 'marquee-van-ban list-name list-name-text';
            const tieu_de_day_du = (muc_phan_tu.title || '').trim();
            van_ban_tieu_de.textContent = tieu_de_day_du || 'Không có tên';
            van_ban_tieu_de.title = tieu_de_day_du || 'Chưa rõ';
            khung_tieu_de.appendChild(van_ban_tieu_de);
            hang_tieu_de.appendChild(khung_tieu_de);
            cot_thong_tin.appendChild(hang_tieu_de);

            const hang_chuong = document.createElement('div');
            hang_chuong.className = 'list-row danh-sach-hang-chuong';
            const khung_chuong = document.createElement('div');
            khung_chuong.className = 'marquee-duong-dan';
            khung_chuong.setAttribute('data-loai', 'chap');
            const van_ban_chuong = document.createElement('span');
            van_ban_chuong.className = 'marquee-van-ban list-chap list-chap-text';
            const chuong_chuan = (muc_phan_tu.chuong && muc_phan_tu.chuong !== '...' && muc_phan_tu.chuong !== 'Chưa đọc chương nào') ? muc_phan_tu.chuong : 'Chưa đọc';
            van_ban_chuong.textContent = chuong_chuan;
            van_ban_chuong.title = (chuong_chuan && chuong_chuan !== 'Chưa đọc') ? chuong_chuan : 'Chưa rõ';
            khung_chuong.appendChild(van_ban_chuong);
            hang_chuong.appendChild(khung_chuong);
            cot_thong_tin.appendChild(hang_chuong);

            const hang_doan = document.createElement('div');
            hang_doan.className = 'list-row danh-sach-hang-doan';
            const huy_hieu_doan = document.createElement('span');
            huy_hieu_doan.className = 'danh-sach-doan-huy-hieu';
            const co_doan = (muc_phan_tu.doan_chi_so && Number(muc_phan_tu.doan_chi_so) > 0 && chuong_chuan !== 'Chưa đọc');
            const nhan_doan = co_doan ? `Đoạn ${muc_phan_tu.doan_chi_so}` : 'Chưa xác định';
            huy_hieu_doan.innerHTML = `<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="vertical-align: -1px; margin-right: 3px;"><polygon points="6 3 20 12 6 21 6 3" fill="currentColor"/></svg>${nhan_doan}`;
            hang_doan.appendChild(huy_hieu_doan);
            cot_thong_tin.appendChild(hang_doan);

            the_muc.appendChild(cot_thong_tin);

            const cot_ngay = document.createElement('div');
            cot_ngay.className = 'danh-sach-cot-ngay';
            const doan_ngay = document.createElement('span');
            doan_ngay.className = 'danh-sach-ngay-van-ban';
            doan_ngay.style.color = mau_ngay;
            doan_ngay.textContent = van_ban_ngay;
            cot_ngay.appendChild(doan_ngay);
            the_muc.appendChild(cot_ngay);

            const cot_hanh_dong = document.createElement('div');
            cot_hanh_dong.className = 'danh-sach-cot-hanh-dong';
            const nut_xoa = document.createElement('button');
            nut_xoa.className = 'nut-xoa';
            nut_xoa.dataset.title = muc_phan_tu.title || '';
            nut_xoa.title = 'Xóa khỏi danh sách';
            nut_xoa.setAttribute('aria-label', 'Xóa khỏi danh sách');
            nut_xoa.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
            cot_hanh_dong.appendChild(nut_xoa);
            the_muc.appendChild(cot_hanh_dong);

            manh_dom.appendChild(the_muc);

            const nhom_marquee = new nhom_marquee_dong_bo(the_muc);
            this.danh_sach_marquee.push(nhom_marquee);
        });

        const thong_bao_rong = document.createElement('div');
        thong_bao_rong.id = 'thong-bao-khong-thay-truyen';
        thong_bao_rong.className = 'danh-sach-rong';
        thong_bao_rong.style.display = 'none';
        thong_bao_rong.textContent = 'Không tìm thấy truyện phù hợp.';
        manh_dom.appendChild(thong_bao_rong);

        vung_danh_sach.replaceChildren(manh_dom);
        this.ap_dung_bo_loc_tim_kiem();

        if (!this.da_gan_su_kien_danh_sach) {
            this.da_gan_su_kien_danh_sach = true;
            vung_danh_sach.addEventListener('click', (e) => {
                const nut_xoa = e.target.closest('.nut-xoa');
                if (nut_xoa) {
                    e.stopPropagation();
                    this.xoa_khoi_danh_sach(nut_xoa.dataset.title);
                    return;
                }
                const the_muc = e.target.closest('.danh-sach-muc');
                if (the_muc) {
                    const url = the_muc.dataset.url;
                    if (url && /^https?:\/\//.test(url)) window.open(url, '_blank');
                }
            });
        }
    },

    // Xóa truyện và đồng bộ nút Lưu
    xoa_khoi_danh_sach(tieu_de) {
        thuc_thi_khoa_danh_sach_doc(() => new Promise(hoan_tat => {
            chrome.storage.local.get('danh_sach_doc', d => {
                const mang = (d && Array.isArray(d.danh_sach_doc)) ? [...d.danh_sach_doc] : [];
                const vi_tri = mang.findIndex(muc_phan_tu => muc_phan_tu.title === tieu_de);
                if (vi_tri !== -1) mang.splice(vi_tri, 1);
                chrome.storage.local.set({ danh_sach_doc: mang }, () => {
                    this.danh_sach_doc = mang;
                    const so_luong = document.getElementById('thong-tin-so-luong');
                    if (so_luong) so_luong.textContent = `${mang.length} truyện`;
                    if (this.la_tab_thu_vien_dang_mo()) {
                        this.hien_thi_danh_sach(this.sap_xep_danh_sach(mang));
                    } else {
                        this.can_ve_lai_danh_sach = true;
                    }
                    const trinh_phat = this.bo_dieu_phoi.dieu_khien_trinh_phat;
                    if (trinh_phat && trinh_phat.thong_tin_truyen_hien_tai &&
                        (trinh_phat.thong_tin_truyen_hien_tai.truyen_tieu_de || '').trim().toLowerCase() === (tieu_de || '').trim().toLowerCase()) {
                        trinh_phat.dat_trang_thai_luu(false);
                    }
                    this.cap_nhat_dung_luong();
                    hien_thong_bao('Đã xóa khỏi thư viện', 'success');
                    hoan_tat();
                });
            });
        }));
    },

    // Định dạng chuỗi dung lượng đã dùng và hạn mức
    dinh_dang_dung_luong(so_dung_luong, han_muc_dung_luong, luon_dung_kb = false) {
        const da_dung_kb = so_dung_luong / 1024;
        const han_muc_kb = han_muc_dung_luong / 1024;
        if (luon_dung_kb) {
            const van_ban_da_dung = so_dung_luong === 0
                ? '0'
                : (da_dung_kb < 10 ? da_dung_kb.toFixed(2) : da_dung_kb.toFixed(1));
            const van_ban_han_muc = han_muc_kb >= 1024
                ? Math.round(han_muc_kb).toLocaleString('en-US')
                : han_muc_kb.toFixed(0);
            return `${van_ban_da_dung} / ${van_ban_han_muc} KB`;
        }
        const tong_mb = (han_muc_dung_luong / (1024 * 1024)).toFixed(2);
        if (so_dung_luong < 1024 * 1024) {
            const van_ban_kb = so_dung_luong === 0
                ? '0'
                : (da_dung_kb < 10 ? da_dung_kb.toFixed(2) : (da_dung_kb < 100 ? da_dung_kb.toFixed(1) : Math.round(da_dung_kb).toString()));
            return `${van_ban_kb} KB / ${tong_mb} MB`;
        }
        const da_dung_mb = (so_dung_luong / (1024 * 1024)).toFixed(2);
        return `${da_dung_mb} / ${tong_mb} MB`;
    },

    // Cập nhật số liệu và thanh phần trăm bộ nhớ
    cap_nhat_mot_thanh_dung_luong({ vung_luu, han_muc_mac_dinh, id_chu, id_thanh, id_canh_bao, luon_dung_kb = false }) {
        if (!vung_luu || !vung_luu.getBytesInUse) return;
        vung_luu.getBytesInUse(null, so_dung_luong => {
            if (chrome.runtime && chrome.runtime.lastError) {
                console.warn('[DocTruyenSTV] Lỗi getBytesInUse:', chrome.runtime.lastError.message);
                return;
            }
            const so_dung_luong_muc = typeof so_dung_luong === 'number' ? so_dung_luong : 0;
            const han_muc_dung_luong = vung_luu.QUOTA_BYTES || han_muc_mac_dinh;
            const ty_le_that = han_muc_dung_luong > 0 ? (so_dung_luong_muc / han_muc_dung_luong) * 100 : 0;
            const do_rong_thanh = so_dung_luong_muc > 0 ? Math.min(100, Math.max(1.5, ty_le_that)) : 0;

            const van_ban_phan_tu = document.getElementById(id_chu);
            if (van_ban_phan_tu) {
                van_ban_phan_tu.textContent = this.dinh_dang_dung_luong(so_dung_luong_muc, han_muc_dung_luong, luon_dung_kb);
                const kb_hien_tai = (so_dung_luong_muc / 1024).toFixed(2);
                const kb_han_muc = Math.round(han_muc_dung_luong / 1024).toLocaleString('vi-VN');
                van_ban_phan_tu.title = `${so_dung_luong_muc.toLocaleString('vi-VN')} bytes (${kb_hien_tai} / ${kb_han_muc} KB · ${ty_le_that.toFixed(2)}%)`;
            }

            const thanh_phan_tu = document.getElementById(id_thanh);
            if (thanh_phan_tu) {
                thanh_phan_tu.style.width = `${do_rong_thanh}%`;
                if (ty_le_that >= 90) thanh_phan_tu.style.background = 'var(--nguy-hiem)';
                else if (ty_le_that >= 70) thanh_phan_tu.style.background = 'var(--canh-bao)';
                else thanh_phan_tu.style.background = 'var(--thanh-cong)';
            }

            const canh_bao_phan_tu = document.getElementById(id_canh_bao);
            if (canh_bao_phan_tu) {
                canh_bao_phan_tu.style.display = ty_le_that >= 90 ? 'block' : 'none';
            }
        });
    },

    // Tính tổng dung lượng byte của một nhóm khóa
    tinh_dung_luong_nhom(du_lieu, danh_sach_khoa) {
        if (!du_lieu || !danh_sach_khoa) return 0;
        if (!this.bo_ma_utf8) this.bo_ma_utf8 = new TextEncoder();
        let tong = 0;
        for (const khoa of danh_sach_khoa) {
            if (du_lieu[khoa] !== undefined) {
                try {
                    tong += this.bo_ma_utf8.encode(khoa + JSON.stringify(du_lieu[khoa])).length;
                } catch (bo_qua) { }
            }
        }
        return tong;
    },

    // Định dạng dung lượng ngắn gọn theo B, KB, MB
    dinh_dang_dung_luong_ngan(so_dung_luong) {
        if (!so_dung_luong || so_dung_luong <= 0) return '0 B';
        if (so_dung_luong < 1024) return `${so_dung_luong} B`;
        const kb = so_dung_luong / 1024;
        if (kb < 1024) {
            return `${kb < 10 ? kb.toFixed(2) : (kb < 100 ? kb.toFixed(1) : Math.round(kb))} KB`;
        }
        return `${(kb / 1024).toFixed(2)} MB`;
    },

    // Hiển thị chi tiết từng mục lưu trữ trong khung
    hien_thi_chi_tiet_luu_tru(khung, mo_ta_chung, cac_muc) {
        if (!khung) return;
        khung.replaceChildren();

        const tieu_de = document.createElement('div');
        tieu_de.className = 'luu-tru-chi-tiet-tom-tat';
        tieu_de.textContent = mo_ta_chung;
        khung.appendChild(tieu_de);

        const danh_sach = document.createElement('div');
        danh_sach.className = 'luu-tru-chi-tiet-danh-sach';

        for (const muc of cac_muc) {
            const dong = document.createElement('div');
            dong.className = 'luu-tru-chi-tiet-muc';

            const chinh = document.createElement('div');
            chinh.className = 'luu-tru-chi-tiet-chinh';

            const ten = document.createElement('span');
            ten.className = 'luu-tru-chi-tiet-ten';
            ten.textContent = muc.ten;
            chinh.appendChild(ten);

            if (muc.mo_ta) {
                const phu = document.createElement('span');
                phu.className = 'luu-tru-chi-tiet-mo-ta';
                phu.textContent = `· ${muc.mo_ta}`;
                chinh.appendChild(phu);
            }

            const kich_thuoc = document.createElement('span');
            kich_thuoc.className = 'luu-tru-chi-tiet-kich-thuoc';
            kich_thuoc.textContent = this.dinh_dang_dung_luong_ngan(muc.so_dung_luong_muc);

            dong.appendChild(chinh);
            dong.appendChild(kich_thuoc);
            danh_sach.appendChild(dong);
        }

        khung.appendChild(danh_sach);
    },

    // Tạo chuỗi mô tả ngắn về cấu hình hẹn dừng
    mo_ta_hen_dung(d) {
        if (d.cau_hinh_dung_tuy_chinh) return 'tùy chỉnh';
        if (d.moc_thoi_gian_dung) return `lúc ${d.moc_thoi_gian_dung}`;
        if (d.dung_sau_so_chuong) return `sau ${d.dung_sau_so_chuong} chương`;
        if (d.thoi_gian_dung) return `sau ${d.thoi_gian_dung} phút`;
        return 'chưa đặt';
    },

    // Tạo chuỗi mô tả tên nguồn đọc và giọng
    mo_ta_may_doc_giong(d) {
        const ten_may_doc = (!d.may_doc || d.may_doc === 'web')
            ? 'Web Speech'
            : (d.may_doc === 'auto' ? 'Tự động' : d.may_doc);
        return d.ten_giong ? `${ten_may_doc}, ${d.ten_giong}` : ten_may_doc;
    },

    // Giải mã nhanh mức thay thế bằng chữ hiển thị
    lay_nhan_thay_nhanh(gia_tri) {
        if (gia_tri === 2 || gia_tri === '2' || gia_tri === 'extreme' || gia_tri === 'cuc_do') return '1s';
        if (gia_tri === 1 || gia_tri === '1' || gia_tri === true || gia_tri === 'true' || gia_tri === 'on' || gia_tri === 'bat') return '8s';
        return 'Tắt';
    },

    // Trích mã truyện từ đường dẫn Sáng Tác Việt
    trich_ma_truyen_tu_url(url_tho) {
        if (!url_tho || typeof url_tho !== 'string') return '';
        const chuoi = url_tho.trim();
        if (!chuoi) return '';
        try {
            const cac_phan = new URL(chuoi, 'https://sangtacviet.com').pathname.split('/').filter(Boolean);
            if (cac_phan[0] === 'truyen' && cac_phan[3]) return String(cac_phan[3]).trim();
        } catch (bo_qua) { }
        const khop = chuoi.match(/\/truyen\/[^/?#]+\/\d+\/([^/?#]+)/i);
        return khop && khop[1] ? String(khop[1]).trim() : '';
    },

    // Giải mã thông tin phụ của truyện thành tiếng Việt
    phan_tich_thong_tin_truyen(gia_tri_tho) {
        let ban_ghi = gia_tri_tho;
        if (typeof ban_ghi === 'string' && ban_ghi.trim().startsWith('{')) {
            try { ban_ghi = JSON.parse(ban_ghi); } catch (bo_qua) { ban_ghi = null; }
        }
        if (!ban_ghi || typeof ban_ghi !== 'object') {
            return { tac_gia: '', thong_ke_chu: '' };
        }
        const tac_gia = String(ban_ghi.tac_gia || ban_ghi['author'] || '').trim();
        let thong_ke = ban_ghi.thong_ke || ban_ghi['stats'];
        if (typeof thong_ke === 'string' && thong_ke.trim().startsWith('{')) {
            try { thong_ke = JSON.parse(thong_ke); } catch (bo_qua) { thong_ke = null; }
        }
        const cac_phan = [];
        if (thong_ke && typeof thong_ke === 'object') {
            const trang_thai = String(thong_ke.status || '').trim();
            const luot_xem = String(thong_ke.luot_xem || thong_ke['view'] || '').trim();
            const luot_thich = String(thong_ke.thich || thong_ke.luot_thich || thong_ke['like'] || '').trim();
            if (trang_thai) cac_phan.push(trang_thai);
            if (luot_xem) {
                const xem_dep = /^\d+$/.test(luot_xem) ? Number(luot_xem).toLocaleString('vi-VN') : luot_xem;
                cac_phan.push(`${xem_dep} lượt xem`);
            }
            if (luot_thich) {
                const thich_dep = /^\d+$/.test(luot_thich) ? Number(luot_thich).toLocaleString('vi-VN') : luot_thich;
                cac_phan.push(`${thich_dep} lượt thích`);
            }
        }
        return { tac_gia, thong_ke_chu: cac_phan.join(' · ') };
    },

    // Gom tiến độ, thông tin và ảnh bìa từng truyện
    xay_dung_danh_sach_truyen_luu_tru(d) {
        if (!this.bo_ma_utf8) this.bo_ma_utf8 = new TextEncoder();
        const tat_ca_khoa = Object.keys(d);
        const danh_sach_truyen = Array.isArray(d.danh_sach_doc) ? d.danh_sach_doc : [];
        const khoa_thong_tin = tat_ca_khoa.filter(khoa_muc => khoa_muc.startsWith('meta_')).sort((a, muc_hai) => a.localeCompare(muc_hai));
        const khoa_anh = tat_ca_khoa.filter(khoa_muc => khoa_muc.startsWith('bia_') || khoa_muc.startsWith('cover_')).sort((a, muc_hai) => a.localeCompare(muc_hai));
        const khoa_kem = [...khoa_thong_tin, ...khoa_anh];
        const tap_ma_kem = new Set();
        for (const khoa_muc of khoa_kem) {
            const vi_tri_gach = khoa_muc.indexOf('_');
            if (vi_tri_gach !== -1) tap_ma_kem.add(khoa_muc.slice(vi_tri_gach + 1));
        }
        const mang_ma_kem = [...tap_ma_kem];

        const tong_dung_luong_danh_sach = d.danh_sach_doc !== undefined ? this.tinh_dung_luong_nhom(d, ['danh_sach_doc']) : 0;
        const kich_thuoc_tung_muc = danh_sach_truyen.map((muc) => {
            try { return this.bo_ma_utf8.encode(JSON.stringify(muc)).length; } catch (bo_qua) { return 0; }
        });
        const tong_kich_thuoc_phan_tu = kich_thuoc_tung_muc.reduce((a, muc_hai) => a + muc_hai, 0);
        const phan_khung_danh_sach = Math.max(0, tong_dung_luong_danh_sach - tong_kich_thuoc_phan_tu);

        const tap_ma_da_gom = new Set();
        const danh_sach_muc_truyen = [];

        danh_sach_truyen.forEach((muc, chi_so) => {
            let ma_truyen = this.trich_ma_truyen_tu_url(muc?.url);
            if (!ma_truyen && muc?.duong_dan_anh) {
                const anh_muc = String(muc.duong_dan_anh).trim();
                const ma_khop_anh = mang_ma_kem.find(ma => !tap_ma_da_gom.has(ma) && (d[`bia_${ma}`] === anh_muc || d[`cover_${ma}`] === anh_muc));
                if (ma_khop_anh) ma_truyen = ma_khop_anh;
            }
            if (!ma_truyen && danh_sach_truyen.length === 1 && mang_ma_kem.length === 1) {
                ma_truyen = mang_ma_kem[0];
            }

            const khoa_kem_truyen = [];
            if (ma_truyen && !tap_ma_da_gom.has(ma_truyen)) {
                tap_ma_da_gom.add(ma_truyen);
                for (const tien_to of ['meta_', 'bia_', 'cover_']) {
                    const ten_khoa = `${tien_to}${ma_truyen}`;
                    if (d[ten_khoa] !== undefined) khoa_kem_truyen.push(ten_khoa);
                }
            }

            const phan_bu_khung = danh_sach_truyen.length > 0
                ? (chi_so === 0
                    ? phan_khung_danh_sach - Math.floor(phan_khung_danh_sach / danh_sach_truyen.length) * (danh_sach_truyen.length - 1)
                    : Math.floor(phan_khung_danh_sach / danh_sach_truyen.length))
                : 0;
            const dung_luong_truyen = (kich_thuoc_tung_muc[chi_so] || 0) + phan_bu_khung + this.tinh_dung_luong_nhom(d, khoa_kem_truyen);

            const ten_truyen = (muc?.title && String(muc.title).trim()) || (ma_truyen ? `Truyện #${ma_truyen}` : `Truyện #${chi_so + 1}`);
            const chuong_chuan = (muc?.chuong && muc.chuong !== '...' && muc.chuong !== 'Chưa đọc chương nào')
                ? String(muc.chuong).trim()
                : 'Chưa đọc chương nào';
            const so_doan = Number(muc?.doan_chi_so) || 0;
            const tong_doan = Number(muc?.doan_tong) || 0;
            const doan_chu = (so_doan > 0 && chuong_chuan !== 'Chưa đọc chương nào')
                ? (tong_doan > 0 ? `Đoạn ${so_doan}/${tong_doan}` : `Đoạn ${so_doan}`)
                : '';
            const tom_tat_tien_do = doan_chu ? `${chuong_chuan} · ${doan_chu}` : chuong_chuan;
            const ngay_luu = muc?.ngay_luu || (muc?.moc_thoi_gian ? new Date(muc.moc_thoi_gian).toLocaleDateString('vi-VN') : '');
            const tien_do_day_du = ngay_luu ? `${tom_tat_tien_do} (Lưu: ${ngay_luu})` : tom_tat_tien_do;

            const { tac_gia, thong_ke_chu } = this.phan_tich_thong_tin_truyen(ma_truyen ? d[`meta_${ma_truyen}`] : null);
            const duong_dan_truyen = (muc?.url && String(muc.url).trim()) || 'Chưa cập nhật';
            const bia_tho = (ma_truyen && (d[`bia_${ma_truyen}`] || d[`cover_${ma_truyen}`])) || muc?.duong_dan_anh || '';
            const duong_dan_bia = String(bia_tho).startsWith('data:')
                ? 'Ảnh bìa nhúng Base64'
                : (String(bia_tho).trim() || 'Mặc định (chưa lưu bìa riêng)');

            danh_sach_muc_truyen.push({
                kieu: 'truyen_xo',
                ten: ten_truyen,
                tom_tat: tom_tat_tien_do,
                dung_luong: dung_luong_truyen,
                dung_luong_chu: this.dinh_dang_dung_luong_ngan(dung_luong_truyen),
                chi_tiet: [
                    { nhan: 'Tác giả', gia_tri: tac_gia || 'Chưa cập nhật' },
                    { nhan: 'Trạng thái / thống kê', gia_tri: thong_ke_chu || 'Chưa cập nhật' },
                    { nhan: 'Tiến độ đọc', gia_tri: tien_do_day_du },
                    { nhan: 'Đường dẫn truyện', gia_tri: duong_dan_truyen },
                    { nhan: 'Đường dẫn ảnh bìa', gia_tri: duong_dan_bia }
                ]
            });
        });

        for (const ma_le of mang_ma_kem) {
            if (tap_ma_da_gom.has(ma_le)) continue;
            tap_ma_da_gom.add(ma_le);
            const khoa_cua_ma = ['meta_', 'bia_', 'cover_']
                .map(muc_truyen_tam => `${muc_truyen_tam}${ma_le}`)
                .filter(khoa_muc => d[khoa_muc] !== undefined);
            const dung_luong_le = this.tinh_dung_luong_nhom(d, khoa_cua_ma);
            const { tac_gia, thong_ke_chu } = this.phan_tich_thong_tin_truyen(d[`meta_${ma_le}`]);
            const trang_thai_cuoi = (d['trang_thai_hoat_dong_cuoi'] && typeof d['trang_thai_hoat_dong_cuoi'] === 'object') ? d['trang_thai_hoat_dong_cuoi'] : null;
            const url_trang_cuoi = trang_thai_cuoi ? (trang_thai_cuoi.trang_url || trang_thai_cuoi.duong_dan_trang || trang_thai_cuoi['pageUrl'] || '') : '';
            const khop_trang_cuoi = Boolean(trang_thai_cuoi && this.trich_ma_truyen_tu_url(url_trang_cuoi) === ma_le);
            const ten_truyen_cuoi = trang_thai_cuoi ? (trang_thai_cuoi.truyen_tieu_de || trang_thai_cuoi['bookTitle'] || '') : '';
            const ten_truyen_le = (khop_trang_cuoi && ten_truyen_cuoi)
                ? String(ten_truyen_cuoi).trim()
                : `Truyện đã xem (#${ma_le})`;
            const ten_chuong_cuoi = trang_thai_cuoi ? (trang_thai_cuoi.chuong_tieu_de || trang_thai_cuoi['chapTitle'] || '') : '';
            const tien_do_le = (khop_trang_cuoi && ten_chuong_cuoi)
                ? `${ten_chuong_cuoi} (chưa lưu thư viện)`
                : 'Bộ đệm thông tin truyện (chưa lưu thư viện)';
            const duong_dan_le = (khop_trang_cuoi && url_trang_cuoi) ? String(url_trang_cuoi) : 'Chưa lưu vào thư viện';
            const bia_tho = d[`bia_${ma_le}`] || d[`cover_${ma_le}`] || '';
            const duong_dan_bia = String(bia_tho).startsWith('data:')
                ? 'Ảnh bìa nhúng Base64'
                : (String(bia_tho).trim() || 'Chưa lưu ảnh bìa');

            danh_sach_muc_truyen.push({
                kieu: 'truyen_xo',
                ten: ten_truyen_le,
                tom_tat: tien_do_le,
                dung_luong: dung_luong_le,
                dung_luong_chu: this.dinh_dang_dung_luong_ngan(dung_luong_le),
                chi_tiet: [
                    { nhan: 'Tác giả', gia_tri: tac_gia || 'Chưa cập nhật' },
                    { nhan: 'Trạng thái / thống kê', gia_tri: thong_ke_chu || 'Chưa cập nhật' },
                    { nhan: 'Tiến độ đọc', gia_tri: tien_do_le },
                    { nhan: 'Đường dẫn truyện', gia_tri: duong_dan_le },
                    { nhan: 'Đường dẫn ảnh bìa', gia_tri: duong_dan_bia }
                ]
            });
        }

        const tong_dung_luong_truyen = this.tinh_dung_luong_nhom(d, ['danh_sach_doc', ...khoa_kem]);
        const so_truyen_hien = danh_sach_muc_truyen.length;
        const mo_ta_truyen = so_truyen_hien > 0
            ? `${so_truyen_hien} truyện`
            : 'Chưa có truyện nào được lưu';

        return {
            khoa_truyen: ['danh_sach_doc', ...khoa_kem],
            danh_sach_muc_truyen,
            tong_dung_luong_truyen,
            mo_ta_truyen
        };
    },

    // Gom nguồn TTS và che toàn bộ khóa bí mật
    xay_dung_danh_sach_nguon_tts_luu_tru(d) {
        if (!this.bo_ma_utf8) this.bo_ma_utf8 = new TextEncoder();
        const cac_khoa_bi_mat = [
            'key', 'api_key', 'apiKey', 'api_khoa', 'khoa_api',
            'ma_the_xac_thuc', 'khoa_the_xac_thuc', 'token_id', 'token_key',
            'ma_token', 'khoa_token', 'secret', 'token', 'password'
        ];
        const nhan_loai_mac_dinh = {
            cartesia: 'Cartesia AI',
            vnpt: 'VNPT SmartVoice',
            gemini: 'Google Gemini TTS',
            zalo: 'Zalo AI TTS',
            viettel: 'Viettel AI TTS',
            azure: 'Microsoft Azure TTS',
            gcp: 'Google Cloud TTS',
            vieneu: 'VieNeu-TTS',
            custom: 'API tùy chỉnh'
        };

        const an_url_nhay_cam = (url_tho) => {
            const chuoi = String(url_tho || '').trim();
            if (!chuoi) return '';
            try {
                const phan_tich = new URL(chuoi);
                const xac_thuc = (phan_tich.username || phan_tich.password) ? '***@' : '';
                const truy_van = phan_tich.search ? '?***' : '';
                return `${phan_tich.protocol}//${xac_thuc}${phan_tich.host}${phan_tich.pathname}${truy_van}`;
            } catch (bo_qua) {
                return 'URL đã cấu hình';
            }
        };

        const lay_ten_header_an_toan = (headers_tho) => {
            if (!headers_tho) return '';
            if (typeof headers_tho === 'object' && !Array.isArray(headers_tho)) {
                return Object.keys(headers_tho).join(', ');
            }
            if (typeof headers_tho === 'string' && headers_tho.trim()) {
                try {
                    const doi_tuong = JSON.parse(headers_tho);
                    if (doi_tuong && typeof doi_tuong === 'object' && !Array.isArray(doi_tuong)) {
                        return Object.keys(doi_tuong).join(', ');
                    }
                } catch (bo_qua) { }
                return 'Đã cấu hình (ẩn chi tiết)';
            }
            return '';
        };

        const co_bi_mat = (dong_co) => cac_khoa_bi_mat.some((khoa_bi_mat) => Boolean(dong_co && dong_co[khoa_bi_mat]));

        const danh_sach_nguon = Array.isArray(d.cong_cu_tuy_chinh) ? d.cong_cu_tuy_chinh : [];
        const danh_sach_muc_api = [];

        danh_sach_nguon.forEach((dong_co) => {
            if (!dong_co || typeof dong_co !== 'object') return;
            const loai = String(dong_co.type || dong_co.loai || '').trim().toLowerCase();
            const nhan_loai = nhan_loai_mac_dinh[loai] || (loai || 'Nguồn TTS');
            const ten_nguon = String(dong_co.name || dong_co.ten || dong_co.id || nhan_loai).trim();
            let kt_muc = 0;
            try { kt_muc = this.bo_ma_utf8.encode(JSON.stringify(dong_co)).length; } catch (bo_qua) { }

            const so_giong = Array.isArray(dong_co.voices) ? dong_co.voices.length : 0;
            const phan_tom_tat = [nhan_loai];
            if (so_giong > 0) phan_tom_tat.push(`${so_giong} giọng`);
            if (dong_co.da_vuot_han_muc) phan_tom_tat.push('Tạm giới hạn');

            const chi_tiet = [
                { nhan: 'Loại nguồn', gia_tri: nhan_loai },
                { nhan: 'Khóa xác thực', gia_tri: co_bi_mat(dong_co) ? 'Đã lưu (ẩn khóa bí mật)' : 'Chưa thiết lập' }
            ];
            const khu_vuc = String(dong_co.region || dong_co.vung || '').trim();
            if (khu_vuc) chi_tiet.push({ nhan: 'Khu vực', gia_tri: khu_vuc });

            const url_nguon = dong_co.url || dong_co.duong_dan || dong_co.endpoint;
            if (url_nguon) chi_tiet.push({ nhan: 'Địa chỉ máy chủ / URL', gia_tri: an_url_nhay_cam(url_nguon) });

            if (dong_co.method || dong_co.phuong_thuc) {
                chi_tiet.push({ nhan: 'Phương thức HTTP', gia_tri: String(dong_co.method || dong_co.phuong_thuc).trim().toUpperCase() });
            }
            if (dong_co.headers !== undefined && dong_co.headers !== '') {
                const ten_header = lay_ten_header_an_toan(dong_co.headers);
                chi_tiet.push({ nhan: 'Header HTTP', gia_tri: ten_header || 'Đã cấu hình (ẩn chi tiết)' });
            }
            if (dong_co.mau_noi_dung || dong_co.than_mau) {
                chi_tiet.push({ nhan: 'Khuôn mẫu nội dung', gia_tri: 'Đã cấu hình (ẩn chi tiết)' });
            }
            if (dong_co.duong_dan_am_thanh) {
                chi_tiet.push({ nhan: 'Đường dẫn âm thanh', gia_tri: String(dong_co.duong_dan_am_thanh).trim() });
            }
            if (dong_co.ma_mo_hinh) {
                chi_tiet.push({ nhan: 'Model', gia_tri: String(dong_co.ma_mo_hinh).trim() });
            }
            if (dong_co.ma_giong) {
                chi_tiet.push({ nhan: 'Giọng mặc định', gia_tri: String(dong_co.ma_giong).trim() });
            }
            if (so_giong > 0) {
                chi_tiet.push({ nhan: 'Số giọng đã nạp', gia_tri: `${so_giong} giọng` });
            }
            if (dong_co.da_vuot_han_muc) {
                chi_tiet.push({ nhan: 'Trạng thái', gia_tri: 'Tạm giới hạn' });
            }

            danh_sach_muc_api.push({
                kieu: 'truyen_xo',
                ten: ten_nguon,
                tom_tat: phan_tom_tat.join(' · '),
                dung_luong: kt_muc,
                dung_luong_chu: this.dinh_dang_dung_luong_ngan(kt_muc),
                chi_tiet
            });
        });

        if (d.azure_khoa !== undefined || d.azure_vung !== undefined) {
            const kt_azure = this.tinh_dung_luong_nhom(d, ['azure_khoa', 'azure_vung']);
            const vung_azure = String(d.azure_vung || '').trim();
            danh_sach_muc_api.push({
                kieu: 'truyen_xo',
                ten: 'Microsoft Azure (khóa lưu riêng)',
                tom_tat: vung_azure ? `Vùng ${vung_azure}` : 'Khóa Azure độc lập',
                dung_luong: kt_azure,
                dung_luong_chu: this.dinh_dang_dung_luong_ngan(kt_azure),
                chi_tiet: [
                    { nhan: 'Khóa API', gia_tri: d.azure_khoa ? 'Đã lưu (ẩn khóa bí mật)' : 'Chưa lưu' },
                    { nhan: 'Khu vực', gia_tri: vung_azure || 'Mặc định' }
                ]
            });
        }

        if (d.gcp_khoa !== undefined) {
            const kt_gcp = this.tinh_dung_luong_nhom(d, ['gcp_khoa']);
            danh_sach_muc_api.push({
                kieu: 'truyen_xo',
                ten: 'Google Cloud TTS (khóa lưu riêng)',
                tom_tat: 'Khóa GCP độc lập',
                dung_luong: kt_gcp,
                dung_luong_chu: this.dinh_dang_dung_luong_ngan(kt_gcp),
                chi_tiet: [
                    { nhan: 'Khóa API', gia_tri: d.gcp_khoa ? 'Đã lưu (ẩn khóa bí mật)' : 'Chưa lưu' }
                ]
            });
        }

        const khoa_api = ['cong_cu_tuy_chinh', 'azure_khoa', 'azure_vung', 'gcp_khoa'];
        const tong_dung_luong_api = this.tinh_dung_luong_nhom(d, khoa_api);
        const so_khoa_rieng = ['azure_khoa', 'gcp_khoa'].filter((k) => Boolean(d[k])).length;
        const phan_mo_ta_api = [];
        if (so_khoa_rieng > 0) phan_mo_ta_api.push(`${so_khoa_rieng} API key`);
        if (danh_sach_nguon.length > 0) phan_mo_ta_api.push(`${danh_sach_nguon.length} nguồn`);

        return {
            khoa_api,
            danh_sach_muc_api,
            tong_dung_luong_api,
            mo_ta_api: phan_mo_ta_api.length > 0 ? phan_mo_ta_api.join(', ') : 'Chưa lưu'
        };
    },

    // Dựng nhóm dùng chung dạng thu gọn và modal
    xay_dung_nhom_luu_tru(la_dong_bo, du_lieu) {
        const d = du_lieu || {};
        const tao_muc_khoa = (khoa) => {
            const kich_thuoc = this.tinh_dung_luong_nhom(d, [khoa]);
            return {
                ten: this.lay_nhan_khoa_luu_tru(khoa),
                tom_tat: this.tom_tat_gia_tri_luu_tru(khoa, d[khoa]),
                dung_luong: kich_thuoc,
                dung_luong_chu: this.dinh_dang_dung_luong_ngan(kich_thuoc)
            };
        };
        const tao_muc_cai_dat = (ten, tom_tat, cac_khoa) => {
            const khoa_co_san = cac_khoa.filter(khoa_muc => d[khoa_muc] !== undefined);
            const kich_thuoc = this.tinh_dung_luong_nhom(d, khoa_co_san);
            const la_mac_dinh = kich_thuoc === 0;
            return {
                ten,
                tom_tat,
                mac_dinh: la_mac_dinh,
                dung_luong: kich_thuoc,
                dung_luong_chu: la_mac_dinh ? 'Mặc định · 0 B' : this.dinh_dang_dung_luong_ngan(kich_thuoc)
            };
        };
        const tao_nhom = (ten, mo_ta, cac_khoa) => {
            const khoa_co_san = cac_khoa.filter(khoa_muc => d[khoa_muc] !== undefined);
            const kich_thuoc = this.tinh_dung_luong_nhom(d, khoa_co_san);
            return {
                ten,
                mo_ta,
                so_dung_luong_muc: kich_thuoc,
                dung_luong: kich_thuoc,
                dung_luong_chu: this.dinh_dang_dung_luong_ngan(kich_thuoc),
                cac_muc: khoa_co_san.map(tao_muc_khoa)
            };
        };
        const tao_nhom_dong_bo = (ten, mo_ta, cac_muc) => {
            const kich_thuoc = cac_muc.reduce((tong, muc_phan_tu) => tong + (muc_phan_tu.dung_luong || 0), 0);
            return {
                ten,
                mo_ta,
                an_mo_ta_hop: true,
                so_dung_luong_muc: kich_thuoc,
                dung_luong: kich_thuoc,
                dung_luong_chu: this.dinh_dang_dung_luong_ngan(kich_thuoc),
                cac_muc
            };
        };

        if (la_dong_bo) {
            const toc_do = d.toc_do !== undefined ? d.toc_do : 1;
            const am_luong = Math.round((d.am_luong !== undefined ? d.am_luong : 1) * 100);
            const tu_qua_chuong = giai_ma_co_hieu(d.tu_dong_chuyen_chuong, true) ? 'Bật' : 'Tắt';
            const chu_de_ma = giai_ma_chu_de(d.giao_dien_chu_de);
            const chu_de = chu_de_ma === 'light' ? 'Sáng' : (chu_de_ma === 'dark' ? 'Tối' : 'Theo hệ thống');
            const nhan_thay_nhanh = this.lay_nhan_thay_nhanh(d['thay_nhanh_web']);
            const doc_ten_truyen = giai_ma_co_hieu(d.doc_ten_truyen, true) ? 'Bật' : 'Tắt';
            const doc_ten_chuong = giai_ma_co_hieu(d.doc_ten_chuong, true) ? 'Bật' : 'Tắt';
            const bat_nap = giai_ma_co_hieu(d.bat_nap_truoc, true) ? 'Bật' : 'Tắt';
            const so_doan_nap = d.so_doan_nap_truoc !== undefined ? d.so_doan_nap_truoc : 3;
            const chia_nho = giai_ma_co_hieu(d.chia_doan_lon, true) ? 'chia câu' : 'nguyên đoạn';
            const mo_ta_nap = bat_nap === 'Bật' ? `${so_doan_nap} đoạn (${chia_nho})` : `Tắt (${chia_nho})`;
            const nghi_phay = d.nghi_dau_phay !== undefined ? d.nghi_dau_phay : 300;
            const nghi_cham = d.nghi_dau_cham !== undefined ? d.nghi_dau_cham : 800;
            const nghi_doan = d.nghi_xuong_dong !== undefined ? d.nghi_xuong_dong : (d.smartPauses !== undefined ? d.smartPauses : 1200);
            const phim_tat = giai_ma_co_hieu(d.bat_phim_tat, true) ? 'Bật' : 'Tắt';
            const mo_ta_cong_cu = `Dừng: ${this.mo_ta_hen_dung(d)} · Phím tắt ${phim_tat}${d.phim_tat_tuy_chinh ? ' (đã sửa)' : ''}`;
            const che_do_nho_ma = giai_ma_che_do_nho_trinh_phat(d.che_do_trinh_phat_nho);
            const che_do_nho = che_do_nho_ma === 'chunk' ? 'Đoạn (chunk)' : 'Mặc định';
            const da_thu_nho_nho = giai_ma_co_hieu(d.dang_thu_gon_trinh_phat_nho, false);
            const hien_chuong = giai_ma_co_hieu(d.hien_chuong_thong_bao, true) ? 'bật' : 'tắt';
            const mo_ta_nho = `${che_do_nho}${da_thu_nho_nho ? ', thu nhỏ' : ''}, chuông ${hien_chuong}`;
            const mo_ta_giong = this.mo_ta_may_doc_giong(d);

            const cac_nhom = [
                tao_nhom_dong_bo(
                    'Chức năng chung',
                    `Tốc độ ${toc_do}× · Âm lượng ${am_luong}% · Tự chuyển: ${tu_qua_chuong}`,
                    [
                        tao_muc_cai_dat('Tốc độ phát', `${toc_do}×`, ['toc_do']),
                        tao_muc_cai_dat('Âm lượng', `${am_luong}%`, ['am_luong']),
                        tao_muc_cai_dat('Tự chuyển chương', tu_qua_chuong, ['tu_dong_chuyen_chuong'])
                    ]
                ),
                tao_nhom_dong_bo(
                    'Giọng đọc & nạp trước',
                    `${mo_ta_giong} · Nạp trước: ${mo_ta_nap} · Thay nhanh: ${nhan_thay_nhanh}`,
                    [
                        tao_muc_cai_dat('Nguồn & giọng đọc', mo_ta_giong, ['may_doc', 'chi_so_giong', 'ten_giong']),
                        tao_muc_cai_dat('Đọc tên truyện / chương', `${doc_ten_truyen} / ${doc_ten_chuong}`, ['doc_ten_truyen', 'doc_ten_chuong']),
                        tao_muc_cai_dat('Nạp trước', mo_ta_nap, ['bat_nap_truoc', 'so_doan_nap_truoc', 'chia_doan_lon']),
                        tao_muc_cai_dat('Thay nhanh bằng Web Speech', nhan_thay_nhanh, ['thay_nhanh_web']),
                        tao_muc_cai_dat('Khoảng nghỉ', `${nghi_phay} / ${nghi_cham} / ${nghi_doan} ms`, ['nghi_dau_phay', 'nghi_dau_cham', 'nghi_xuong_dong'])
                    ]
                ),
                tao_nhom_dong_bo(
                    'Giao diện & tiện ích',
                    `Chủ đề ${chu_de} · ${mo_ta_cong_cu} · Mini player: ${mo_ta_nho}`,
                    [
                        tao_muc_cai_dat('Chủ đề giao diện', chu_de, ['giao_dien_chu_de']),
                        tao_muc_cai_dat('Công cụ nhanh (phím tắt / hẹn giờ)', mo_ta_cong_cu, ['thoi_gian_dung', 'moc_thoi_gian_dung', 'dung_sau_so_chuong', 'cau_hinh_dung_tuy_chinh', 'bat_phim_tat', 'phim_tat_tuy_chinh']),
                        tao_muc_cai_dat('Mini player & thông báo', mo_ta_nho, ['che_do_trinh_phat_nho', 'dang_thu_gon_trinh_phat_nho', 'trinh_phat_nho_trai', 'trinh_phat_nho_duoi', 'hien_chuong_thong_bao'])
                    ]
                )
            ];

            const tap_khoa_chuan = new Set(cac_khoa_dong_bo_chuan);
            const khoa_khac = Object.keys(d).filter(khoa_muc => !tap_khoa_chuan.has(khoa_muc)).sort((a, muc_hai) => a.localeCompare(muc_hai));
            if (khoa_khac.length > 0) {
                cac_nhom.push(tao_nhom('Dữ liệu khác', `${khoa_khac.length} mục`, khoa_khac));
            }
            return cac_nhom;
        }

        const tat_ca_khoa = Object.keys(d);
        const {
            khoa_truyen,
            danh_sach_muc_truyen,
            tong_dung_luong_truyen,
            mo_ta_truyen
        } = this.xay_dung_danh_sach_truyen_luu_tru(d);

        const khoa_tu_dien = ['tu_dien_tuy_chinh'];
        const so_tu = Array.isArray(d.tu_dien_tuy_chinh) ? d.tu_dien_tuy_chinh.length : 0;

        const {
            khoa_api,
            danh_sach_muc_api,
            tong_dung_luong_api,
            mo_ta_api
        } = this.xay_dung_danh_sach_nguon_tts_luu_tru(d);

        const khoa_xem_truoc = ['xem_truoc_v042'];
        const xem_truoc = (d.xem_truoc_v042 && typeof d.xem_truoc_v042 === 'object') ? d.xem_truoc_v042 : null;
        const mo_ta_xem_truoc = xem_truoc
            ? `${xem_truoc.cai_dat_ten_mien || 'sangtacviet.com'}, tách khỏi sync`
            : 'Chưa thiết lập';

        const khoa_he_thong_co_dinh = [
            'trang_thai_hoat_dong_cuoi',
            'stv_tab_dang_phat',
            'moc_hen_gio_ngu',
            'moc_thong_bao_da_doc',
            'co_tin_moi_thong_bao',
            'noi_dung_thong_bao_cache',
            'moc_thong_bao_cache',
            'moc_kiem_tra_thong_bao_cuoi',
            'moc_don_cache_cuoi',
            'phien_ban_du_lieu',
            'phien_ban_phan_bo_luu_tru'
        ];
        const tap_da_xep = new Set([...khoa_truyen, ...khoa_tu_dien, ...khoa_api, ...khoa_xem_truoc, ...khoa_he_thong_co_dinh]);
        const khoa_bo_sung = tat_ca_khoa.filter(khoa_muc => !tap_da_xep.has(khoa_muc)).sort((a, muc_hai) => a.localeCompare(muc_hai));
        const khoa_he_thong = [...khoa_he_thong_co_dinh, ...khoa_bo_sung];
        const so_muc_he_thong = khoa_he_thong.filter(khoa_muc => d[khoa_muc] !== undefined).length;

        const cac_nhom = [
            {
                ten: 'Truyện & tiến độ đọc',
                mo_ta: mo_ta_truyen,
                so_dung_luong_muc: tong_dung_luong_truyen,
                dung_luong: tong_dung_luong_truyen,
                dung_luong_chu: this.dinh_dang_dung_luong_ngan(tong_dung_luong_truyen),
                cac_muc: danh_sach_muc_truyen
            },
            tao_nhom('Quy tắc phát âm', `${so_tu} mục (chỉ lưu cục bộ)`, khoa_tu_dien),
            {
                ten: 'API Key & nguồn TTS',
                mo_ta: mo_ta_api,
                so_dung_luong_muc: tong_dung_luong_api,
                dung_luong: tong_dung_luong_api,
                dung_luong_chu: this.dinh_dang_dung_luong_ngan(tong_dung_luong_api),
                cac_muc: danh_sach_muc_api
            }
        ];

        if (d.xem_truoc_v042 !== undefined) {
            cac_nhom.push(tao_nhom('Xem trước v0.4.2 (chỉ cục bộ)', mo_ta_xem_truoc, khoa_xem_truoc));
        }

        cac_nhom.push(tao_nhom(
            'Bộ nhớ đệm & hệ thống',
            `${so_muc_he_thong} mục (hẹn giờ, cache thông báo, phiên bản)`,
            khoa_he_thong
        ));

        return cac_nhom;
    },

    // Hiện chi tiết dữ liệu trong sync
    cap_nhat_chi_tiet_dong_bo() {
        const khung = document.getElementById('sync-luu-tru-chi-tiet');
        if (!khung || !chrome.storage || !chrome.storage.sync) return;

        const hien_thi_chi_tiet = (du_lieu) => {
            const cac_muc = this.xay_dung_nhom_luu_tru(true, du_lieu);
            this.hien_thi_chi_tiet_luu_tru(khung, 'Đồng bộ các cài đặt sau:', cac_muc);
        };

        chrome.storage.sync.get(null, du_lieu => {
            if (chrome.runtime && chrome.runtime.lastError) {
                hien_thi_chi_tiet(cau_hinh ? cau_hinh.du_lieu_dong_bo : {});
                return;
            }
            hien_thi_chi_tiet(du_lieu);
        });
    },

    // Nạp và hiển thị chi tiết lưu trữ cục bộ
    cap_nhat_chi_tiet_cuc_bo() {
        const khung = document.getElementById('local-luu-tru-chi-tiet');
        if (!khung || !chrome.storage || !chrome.storage.local) return;

        const hien_thi_cuc_bo = (du_lieu) => {
            const cac_muc = this.xay_dung_nhom_luu_tru(false, du_lieu);
            this.hien_thi_chi_tiet_luu_tru(khung, 'Lưu trữ toàn bộ dữ liệu trên thiết bị này:', cac_muc);
        };

        chrome.storage.local.get(null, du_lieu => {
            if (chrome.runtime && chrome.runtime.lastError) {
                hien_thi_cuc_bo(cau_hinh ? cau_hinh.du_lieu_cuc_bo : {});
                return;
            }
            hien_thi_cuc_bo(du_lieu);
        });
    },

    // Ánh xạ tên khóa kỹ thuật sang nhãn tiếng Việt
    lay_nhan_khoa_luu_tru(khoa) {
        const bang_nhan = {
            toc_do: 'Tốc độ phát',
            am_luong: 'Âm lượng',
            tu_dong_chuyen_chuong: 'Tự chuyển chương',
            giao_dien_chu_de: 'Chủ đề giao diện',
            doc_ten_truyen: 'Đọc tên truyện',
            doc_ten_chuong: 'Đọc tên chương',
            nghi_dau_phay: 'Nghỉ dấu phẩy (ms)',
            nghi_dau_cham: 'Nghỉ dấu chấm (ms)',
            nghi_xuong_dong: 'Nghỉ xuống dòng (ms)',
            bat_phim_tat: 'Bật phím tắt',
            'phim_tat_tuy_chinh': 'Phím tắt tùy chỉnh',
            'cau_hinh_dung_tuy_chinh': 'Hẹn giờ dừng tùy chỉnh',
            'dung_sau_so_chuong': 'Dừng sau số chương',
            'thoi_gian_dung': 'Hẹn giờ tắt (phút)',
            'moc_thoi_gian_dung': 'Mốc giờ tắt',
            'may_doc': 'Nguồn giọng đọc',
            'chi_so_giong': 'Chỉ số giọng',
            'ten_giong': 'Tên giọng đang dùng',
            'thay_nhanh_web': 'Thay nhanh Web Speech',
            'bat_nap_truoc': 'Bật nạp trước',
            'so_doan_nap_truoc': 'Số đoạn nạp trước',
            'chia_doan_lon': 'Chia đoạn lớn thành câu',
            'hien_chuong_thong_bao': 'Chuông thông báo',
            'che_do_trinh_phat_nho': 'Chế độ Mini Player',
            'dang_thu_gon_trinh_phat_nho': 'Thu nhỏ Mini Player',
            'trinh_phat_nho_trai': 'Vị trí trái Mini Player',
            'trinh_phat_nho_duoi': 'Vị trí dưới Mini Player',
            'danh_sach_doc': 'Danh sách truyện đang đọc',
            'tu_dien_tuy_chinh': 'Từ điển phát âm',
            'cong_cu_tuy_chinh': 'Danh sách nguồn TTS',
            'azure_khoa': 'Khóa Azure TTS',
            'azure_vung': 'Vùng Azure TTS',
            'gcp_khoa': 'Khóa Google Cloud TTS',
            'moc_hen_gio_ngu': 'Mốc dừng hẹn giờ',
            'trang_thai_hoat_dong_cuoi': 'Trạng thái trang gần nhất',
            'stv_tab_dang_phat': 'Phiên tab đang phát',
            moc_thong_bao_da_doc: 'Mốc thông báo đã đọc',
            co_tin_moi_thong_bao: 'Cờ tin thông báo mới',
            noi_dung_thong_bao_cache: 'Nội dung thông báo cache',
            moc_thong_bao_cache: 'Mốc thông báo cache',
            moc_kiem_tra_thong_bao_cuoi: 'Lần kiểm tra thông báo cuối',
            phien_ban_du_lieu: 'Phiên bản dữ liệu',
            phien_ban_phan_bo_luu_tru: 'Phiên bản phân bổ lưu trữ',
            xem_truoc_v042: 'Tùy chọn xem trước v0.4.2',
            moc_don_cache_cuoi: 'Mốc dọn cache âm thanh'
        };
        if (bang_nhan[khoa]) return bang_nhan[khoa];
        if (khoa.startsWith('meta_')) return `Thông tin truyện (${khoa.slice(5)})`;
        if (khoa.startsWith('bia_') || khoa.startsWith('cover_')) return `Ảnh bìa truyện (${khoa.slice(khoa.indexOf('_') + 1)})`;
        return khoa;
    },

    // Tóm tắt an toàn giá trị lưu trữ, ẩn bí mật
    tom_tat_gia_tri_luu_tru(khoa, gia_tri) {
        if (khoa === 'azure_khoa' || khoa === 'gcp_khoa') {
            return gia_tri ? 'Đã lưu (ẩn khóa bí mật)' : '(rỗng)';
        }
        if (khoa === 'cong_cu_tuy_chinh' && Array.isArray(gia_tri)) {
            const mo_ta = gia_tri.slice(0, 4).map((muc) => {
                const ten = muc?.name || muc?.id || 'Nguồn';
                const ms = muc?.thoi_gian_phan_hoi_ms ? ` · ${muc.thoi_gian_phan_hoi_ms}ms` : '';
                return `${ten}${ms}`;
            }).join(', ');
            return `${gia_tri.length} nguồn${mo_ta ? ': ' + mo_ta : ''}${gia_tri.length > 4 ? '...' : ''}`;
        }
        if (khoa === 'danh_sach_doc' && Array.isArray(gia_tri)) {
            const ten_truyen_nhanh = gia_tri.slice(0, 3).map(muc_phan_tu => muc_phan_tu?.title).filter(Boolean).join(', ');
            return `${gia_tri.length} truyện${ten_truyen_nhanh ? ': ' + ten_truyen_nhanh : ''}${gia_tri.length > 3 ? '...' : ''}`;
        }
        if (khoa === 'tu_dien_tuy_chinh' && Array.isArray(gia_tri)) {
            return `${gia_tri.length} quy tắc phát âm`;
        }
        if (khoa === 'toc_do') return `${gia_tri}×`;
        if (khoa === 'am_luong') return `${Math.round(Number(gia_tri) * 100)}%`;
        if (khoa === 'nghi_dau_phay' || khoa === 'nghi_dau_cham' || khoa === 'nghi_xuong_dong') return `${gia_tri} ms`;
        if (khoa === 'so_doan_nap_truoc') return `${gia_tri} đoạn`;
        if (khoa === 'thoi_gian_dung') return `${gia_tri} phút`;
        if (khoa === 'dung_sau_so_chuong') return `${gia_tri} chương`;
        if (khoa === 'giao_dien_chu_de') {
            const ma_chu_de = giai_ma_chu_de(gia_tri);
            return ma_chu_de === 'light' ? 'Sáng' : (ma_chu_de === 'dark' ? 'Tối' : 'Theo hệ thống');
        }
        if (khoa === 'thay_nhanh_web') {
            return this.lay_nhan_thay_nhanh(gia_tri);
        }
        if (khoa === 'che_do_trinh_phat_nho') {
            return giai_ma_che_do_nho_trinh_phat(gia_tri) === 'chunk' ? 'Đoạn (chunk)' : 'Chương (mặc định)';
        }
        if ([
            'tu_dong_chuyen_chuong', 'doc_ten_truyen', 'doc_ten_chuong',
            'bat_phim_tat', 'bat_nap_truoc', 'chia_doan_lon', 'hien_chuong_thong_bao'
        ].includes(khoa)) {
            return giai_ma_co_hieu(gia_tri, true) ? 'Bật' : 'Tắt';
        }
        if (khoa === 'dang_thu_gon_trinh_phat_nho') {
            return giai_ma_co_hieu(gia_tri, false) ? 'Đang thu nhỏ' : 'Mở rộng';
        }
        if (khoa === 'co_tin_moi_thong_bao') {
            return giai_ma_co_hieu(gia_tri, false) ? 'Có tin mới' : 'Không';
        }
        if (['moc_hen_gio_ngu', 'moc_kiem_tra_thong_bao_cuoi', 'moc_don_cache_cuoi'].includes(khoa)) {
            const so = Number(gia_tri);
            if (Number.isFinite(so) && so > 1e12) return new Date(so).toLocaleString('vi-VN');
        }
        if (khoa.startsWith('meta_')) {
            const { tac_gia, thong_ke_chu } = this.phan_tich_thong_tin_truyen(gia_tri);
            return [tac_gia ? `Tác giả: ${tac_gia}` : '', thong_ke_chu].filter(Boolean).join(' · ') || 'Đã lưu thông tin truyện';
        }
        if (khoa.startsWith('bia_') || khoa.startsWith('cover_')) {
            const chuoi = String(gia_tri || '');
            return chuoi.startsWith('data:') ? 'Ảnh bìa nhúng Base64' : (chuoi.slice(0, 90) || '(trống)');
        }
        if (khoa === 'noi_dung_thong_bao_cache') {
            const do_dai = String(gia_tri || '').trim().length;
            return do_dai > 0 ? `Bản đệm thông báo (${do_dai.toLocaleString('vi-VN')} ký tự)` : 'Trống';
        }
        if (khoa === 'moc_thong_bao_da_doc' || khoa === 'moc_thong_bao_cache') {
            const chuoi = String(gia_tri || '').trim();
            if (!chuoi) return 'Chưa có';
            return chuoi.startsWith('bam:') ? `Mã bản tin #${chuoi.slice(4)}` : chuoi;
        }
        if (khoa === 'trang_thai_hoat_dong_cuoi' && gia_tri && typeof gia_tri === 'object') {
            const ten_sach = String(gia_tri.truyen_tieu_de || gia_tri['bookTitle'] || 'Truyện đang mở').trim();
            const ten_chuong = String(gia_tri.chuong_tieu_de || gia_tri['chapTitle'] || '').trim();
            return ten_chuong ? `${ten_sach} · ${ten_chuong}` : ten_sach;
        }
        if (khoa === 'stv_tab_dang_phat') {
            if (gia_tri && typeof gia_tri === 'object') {
                const ma_the = gia_tri.tabId || gia_tri.id_the || '';
                return ma_the ? `Tab #${ma_the}` : 'Đang hoạt động';
            }
            return gia_tri ? `Tab #${gia_tri}` : 'Không có';
        }
        if (khoa === 'xem_truoc_v042' && gia_tri && typeof gia_tri === 'object') {
            return `Tên miền: ${gia_tri.cai_dat_ten_mien || 'sangtacviet.com'}`;
        }
        if (khoa === 'phim_tat_tuy_chinh' && gia_tri && typeof gia_tri === 'object') {
            const so_phim = Object.keys(gia_tri).length;
            return so_phim > 0 ? `Đã tùy chỉnh ${so_phim} phím tắt` : 'Mặc định';
        }
        if (khoa === 'cau_hinh_dung_tuy_chinh' && gia_tri && typeof gia_tri === 'object') {
            return 'Cấu hình tự động dừng kết hợp';
        }
        if (typeof gia_tri === 'boolean' || typeof gia_tri === 'number') {
            return String(gia_tri);
        }
        if (typeof gia_tri === 'string') {
            return gia_tri.length > 110 ? `${gia_tri.slice(0, 110)}...` : gia_tri;
        }
        if (Array.isArray(gia_tri)) {
            return `${gia_tri.length} mục`;
        }
        if (gia_tri && typeof gia_tri === 'object') {
            return `${Object.keys(gia_tri).length} thuộc tính thiết lập`;
        }
        return String(gia_tri ?? '');
    },

    // Kiểm tra tab có thể mở modal ngoài trang
    co_the_mo_ngoai_trang(url) {
        if (!url || !/^https?:\/\//i.test(url)) return false;
        try {
            const u = new URL(url);
            const ten_mien = u.hostname.toLowerCase();
            if (ten_mien === 'chromewebstore.google.com') return false;
            if (ten_mien === 'chrome.google.com' && u.pathname.startsWith('/webstore')) return false;
            if (ten_mien === 'microsoftedge.microsoft.com' && u.pathname.startsWith('/addons')) return false;
            return true;
        } catch (bo_qua) {
            return false;
        }
    },

    // Dựng gói dữ liệu đầy đủ cho modal chi tiết lưu trữ
    async xay_dung_du_lieu_luu_tru(la_dong_bo) {
        const vung_luu = chrome.storage && (la_dong_bo ? chrome.storage.sync : chrome.storage.local);
        if (!vung_luu) return null;
        const ban_ghi = await new Promise(ket_qua_phan_hoi => {
            vung_luu.get(null, du_lieu => {
                if (chrome.runtime && chrome.runtime.lastError) ket_qua_phan_hoi({});
                else ket_qua_phan_hoi(du_lieu || {});
            });
        });
        const cac_khoa = Object.keys(ban_ghi);
        const han_muc = vung_luu.QUOTA_BYTES || (la_dong_bo ? 102400 : 10485760);
        const cac_nhom = this.xay_dung_nhom_luu_tru(la_dong_bo, ban_ghi);
        const tong_tinh = cac_nhom.reduce((tong, nhom) => tong + nhom.dung_luong, 0);
        const tong_thuc = await new Promise(ket_qua_phan_hoi => {
            if (typeof vung_luu.getBytesInUse !== 'function') {
                ket_qua_phan_hoi(tong_tinh);
                return;
            }
            vung_luu.getBytesInUse(null, so_luong => {
                if (!chrome.runtime?.lastError && typeof so_luong === 'number') ket_qua_phan_hoi(so_luong);
                else ket_qua_phan_hoi(tong_tinh);
            });
        });
        const phan_tram = han_muc > 0 ? ((tong_thuc / han_muc) * 100).toFixed(2) : '0.00';
        return {
            loai: la_dong_bo ? 'dong_bo' : 'cuc_bo',
            tieu_de: la_dong_bo ? 'Chi tiết lưu trữ Đồng bộ' : 'Chi tiết lưu trữ Nội bộ',
            mo_ta_chung: la_dong_bo ? 'Đồng bộ các cài đặt sau:' : 'Lưu trữ toàn bộ dữ liệu trên thiết bị này:',
            tom_tat: `${cac_khoa.length} khóa · ${this.dinh_dang_dung_luong(tong_thuc, han_muc, la_dong_bo)} (${phan_tram}%)`,
            chu_de: document.documentElement.getAttribute('data-chu-de') || 'dark',
            cac_nhom
        };
    },

    // Dựng nhóm vào modal dự phòng trong popup
    ve_noi_dung_hop_luu_tru_tu_goi(la_dong_bo, goi_du_lieu) {
        const khung = document.getElementById(la_dong_bo ? 'danh-sach-luu-tru-dong-bo' : 'danh-sach-luu-tru-cuc-bo');
        const tom_tat = document.getElementById(la_dong_bo ? 'tom-tat-luu-tru-dong-bo' : 'tom-tat-luu-tru-cuc-bo');
        if (!khung || !tom_tat || !goi_du_lieu) return;

        tom_tat.textContent = goi_du_lieu.tom_tat || '';
        khung.replaceChildren();

        const cac_nhom = Array.isArray(goi_du_lieu.cac_nhom) ? goi_du_lieu.cac_nhom : [];
        if (cac_nhom.length === 0) {
            const trong = document.createElement('div');
            trong.className = 'trang-thai-trong-luu-tru';
            trong.textContent = 'Chưa có khóa nào được lưu (đang dùng giá trị mặc định).';
            khung.appendChild(trong);
            return;
        }

        for (const nhom of cac_nhom) {
            const the_nhom = document.createElement('div');
            the_nhom.classList.add('nhom-luu-tru-chi-tiet');

            const dau_nhom = document.createElement('div');
            dau_nhom.classList.add('dau-nhom-luu-tru');

            const thong_tin_nhom = document.createElement('div');
            thong_tin_nhom.classList.add('thong-tin-nhom-luu-tru');

            const ten_nhom = document.createElement('div');
            ten_nhom.classList.add('ten-nhom-luu-tru');
            ten_nhom.textContent = nhom.ten || '';
            thong_tin_nhom.appendChild(ten_nhom);

            if (nhom.mo_ta && !nhom.an_mo_ta_hop) {
                const mo_ta_nhom = document.createElement('div');
                mo_ta_nhom.classList.add('mo-ta-nhom-luu-tru');
                mo_ta_nhom.textContent = nhom.mo_ta;
                thong_tin_nhom.appendChild(mo_ta_nhom);
            }

            const dung_luong_nhom = document.createElement('span');
            dung_luong_nhom.classList.add('dung-luong-nhom-luu-tru');
            dung_luong_nhom.textContent = nhom.dung_luong_chu || '0 B';

            dau_nhom.appendChild(thong_tin_nhom);
            dau_nhom.appendChild(dung_luong_nhom);
            the_nhom.appendChild(dau_nhom);

            const cac_muc = Array.isArray(nhom.cac_muc) ? nhom.cac_muc : [];
            if (cac_muc.length === 0) {
                const ghi_chu = document.createElement('div');
                ghi_chu.classList.add('ghi-chu-mac-dinh-nhom');
                ghi_chu.textContent = 'Mặc định · 0 B';
                the_nhom.appendChild(ghi_chu);
            } else {
                const danh_sach_khoa = document.createElement('div');
                danh_sach_khoa.classList.add('danh-sach-khoa-trong-nhom');
                for (const muc of cac_muc) {
                    const hang = document.createElement('div');
                    hang.classList.add('hang-khoa-luu-tru');

                    if (muc.kieu === 'truyen_xo' && Array.isArray(muc.chi_tiet)) {
                        hang.classList.add('muc-xo-truyen');

                        const nut_xo = document.createElement('button');
                        nut_xo.type = 'button';
                        nut_xo.classList.add('nut-xo-truyen-luu-tru');
                        nut_xo.setAttribute('aria-expanded', 'false');

                        const cot_tren = document.createElement('div');
                        cot_tren.classList.add('cot-khoa-luu-tru');

                        const nhom_trai = document.createElement('div');
                        nhom_trai.classList.add('nhom-tieu-de-xo-truyen');
                        nhom_trai.innerHTML = '<svg class="mui-ten-xo-truyen" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>';

                        const ten = document.createElement('span');
                        ten.classList.add('ten-khoa-luu-tru');
                        ten.textContent = muc.ten;
                        nhom_trai.appendChild(ten);

                        const dung_luong = document.createElement('span');
                        dung_luong.classList.add('dung-luong-khoa-luu-tru');
                        dung_luong.textContent = muc.dung_luong_chu || '0 B';

                        cot_tren.appendChild(nhom_trai);
                        cot_tren.appendChild(dung_luong);
                        nut_xo.appendChild(cot_tren);

                        if (muc.tom_tat) {
                            const gia_tri = document.createElement('div');
                            gia_tri.classList.add('gia-tri-khoa-luu-tru');
                            gia_tri.textContent = muc.tom_tat;
                            nut_xo.appendChild(gia_tri);
                        }

                        const khung_chi_tiet = document.createElement('div');
                        khung_chi_tiet.classList.add('khung-chi-tiet-truyen');
                        khung_chi_tiet.hidden = true;

                        for (const dong_chi_tiet of muc.chi_tiet) {
                            const dong = document.createElement('div');
                            dong.classList.add('dong-chi-tiet-truyen');
                            const nhan = document.createElement('span');
                            nhan.classList.add('nhan-chi-tiet-truyen');
                            nhan.textContent = `${dong_chi_tiet.nhan}:`;
                            dong.appendChild(nhan);
                            dong.appendChild(document.createTextNode(String(dong_chi_tiet.gia_tri || '')));
                            khung_chi_tiet.appendChild(dong);
                        }

                        nut_xo.addEventListener('click', () => {
                            const mo_ra = khung_chi_tiet.hidden;
                            khung_chi_tiet.hidden = !mo_ra;
                            hang.classList.toggle('dang-mo', mo_ra);
                            nut_xo.setAttribute('aria-expanded', mo_ra ? 'true' : 'false');
                        });

                        hang.appendChild(nut_xo);
                        hang.appendChild(khung_chi_tiet);
                        danh_sach_khoa.appendChild(hang);
                        continue;
                    }

                    const cot_tren = document.createElement('div');
                    cot_tren.classList.add('cot-khoa-luu-tru');

                    const ten = document.createElement('span');
                    ten.classList.add('ten-khoa-luu-tru');
                    ten.textContent = muc.ten;

                    const dung_luong = document.createElement('span');
                    dung_luong.classList.add('dung-luong-khoa-luu-tru');
                    if (muc.mac_dinh) dung_luong.classList.add('dung-luong-mac-dinh');
                    dung_luong.textContent = muc.dung_luong_chu || '0 B';

                    cot_tren.appendChild(ten);
                    cot_tren.appendChild(dung_luong);
                    hang.appendChild(cot_tren);

                    if (muc.tom_tat) {
                        const gia_tri = document.createElement('div');
                        gia_tri.classList.add('gia-tri-khoa-luu-tru');
                        gia_tri.textContent = muc.tom_tat;
                        hang.appendChild(gia_tri);
                    }

                    danh_sach_khoa.appendChild(hang);
                }
                the_nhom.appendChild(danh_sach_khoa);
            }
            khung.appendChild(the_nhom);
        }
    },

    // Tải và vẽ nội dung modal lưu trữ dự phòng
    async ve_noi_dung_hop_luu_tru(la_dong_bo) {
        const goi_du_lieu = await this.xay_dung_du_lieu_luu_tru(la_dong_bo);
        if (goi_du_lieu) this.ve_noi_dung_hop_luu_tru_tu_goi(la_dong_bo, goi_du_lieu);
    },

    // Thử mở modal chi tiết lưu trữ phủ ngoài trang web
    async mo_hop_luu_tru_ngoai_trang(du_lieu_hien_thi) {
        try {
            if (typeof chrome === 'undefined' || !chrome.tabs || !chrome.scripting || !chrome.tabs.query) {
                return false;
            }
            const [tab_hien_tai] = await chrome.tabs.query({ active: true, currentWindow: true });
            if (!tab_hien_tai || !tab_hien_tai.id || !this.co_the_mo_ngoai_trang(tab_hien_tai.url)) {
                return false;
            }
            const thu_mo_truc_tiep = async () => {
                const ket_qua = await chrome.scripting.executeScript({
                    target: { tabId: tab_hien_tai.id },
                    func: (du_lieu) => {
                        const giao_dien = globalThis['doc_truyen_stv_thong_bao_ui'];
                        if (giao_dien && giao_dien.phien_ban_giao_dien === 3 && typeof giao_dien.mo_hop_thoai_luu_tru === 'function') {
                            giao_dien.mo_hop_thoai_luu_tru(du_lieu);
                            return true;
                        }
                        return false;
                    },
                    args: [du_lieu_hien_thi]
                });
                return Boolean(ket_qua && ket_qua[0] && ket_qua[0].result === true);
            };
            if (await thu_mo_truc_tiep()) return true;
            await chrome.scripting.executeScript({
                target: { tabId: tab_hien_tai.id },
                files: ['caidat/chu_de_giao_dien.js', 'noidung/hop_thoai_thong_bao.js']
            });
            return await thu_mo_truc_tiep();
        } catch (bo_qua) {
            return false;
        }
    },

    // Mở hộp thoại chi tiết lưu trữ ngoài hoặc popup
    async mo_hop_thoai_chi_tiet_luu_tru(la_dong_bo) {
        const goi_du_lieu = await this.xay_dung_du_lieu_luu_tru(la_dong_bo);
        if (goi_du_lieu && await this.mo_hop_luu_tru_ngoai_trang(goi_du_lieu)) {
            setTimeout(() => window.close(), 50);
            return;
        }
        const hop_thoai = document.getElementById(la_dong_bo ? 'hop-thoai-luu-tru-dong-bo' : 'hop-thoai-luu-tru-cuc-bo');
        if (!hop_thoai) return;
        if (goi_du_lieu) this.ve_noi_dung_hop_luu_tru_tu_goi(la_dong_bo, goi_du_lieu);
        hop_thoai.classList.add('hien');
    },

    // Đóng hộp thoại chi tiết lưu trữ trong popup
    dong_hop_thoai_chi_tiet_luu_tru(la_dong_bo) {
        const hop_thoai = document.getElementById(la_dong_bo ? 'hop-thoai-luu-tru-dong-bo' : 'hop-thoai-luu-tru-cuc-bo');
        if (hop_thoai) hop_thoai.classList.remove('hien');
    },

    // Gắn sự kiện mở đóng khung chi tiết lưu trữ
    gan_su_kien_chi_tiet_luu_tru() {
        const cac_nhom = [
            { id_nut: 'nut-cong-tac-sync-chi-tiet', id_khung: 'sync-luu-tru-chi-tiet', tai: () => this.cap_nhat_chi_tiet_dong_bo() },
            { id_nut: 'nut-cong-tac-local-chi-tiet', id_khung: 'local-luu-tru-chi-tiet', tai: () => this.cap_nhat_chi_tiet_cuc_bo() }
        ];
        for (const nhom of cac_nhom) {
            const nut = document.getElementById(nhom.id_nut);
            const khung = document.getElementById(nhom.id_khung);
            if (!nut || !khung) continue;
            nut.addEventListener('click', () => {
                const se_mo = khung.hidden;
                khung.hidden = !se_mo;
                nut.setAttribute('aria-expanded', se_mo ? 'true' : 'false');
                if (se_mo) {
                    nhom.tai();
                    requestAnimationFrame(() => {
                        khung.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
                    });
                }
            });
        }

        const cau_hinh_modal = [
            { la_dong_bo: true, nut_mo: 'nut-mo-rong-dong-bo', hop_thoai: 'hop-thoai-luu-tru-dong-bo', nut_dong_hop: 'nut-dong-luu-tru-dong-bo' },
            { la_dong_bo: false, nut_mo: 'nut-mo-rong-cuc-bo', hop_thoai: 'hop-thoai-luu-tru-cuc-bo', nut_dong_hop: 'nut-dong-luu-tru-cuc-bo' }
        ];
        for (const muc of cau_hinh_modal) {
            const nut_mo = document.getElementById(muc.nut_mo);
            const hop_thoai = document.getElementById(muc.hop_thoai);
            const nut_dong_hop = document.getElementById(muc.nut_dong_hop);
            if (nut_mo) nut_mo.addEventListener('click', () => this.mo_hop_thoai_chi_tiet_luu_tru(muc.la_dong_bo));
            if (nut_dong_hop) nut_dong_hop.addEventListener('click', () => this.dong_hop_thoai_chi_tiet_luu_tru(muc.la_dong_bo));
            if (hop_thoai) {
                hop_thoai.addEventListener('click', (su_kien) => {
                    if (su_kien.target === hop_thoai) this.dong_hop_thoai_chi_tiet_luu_tru(muc.la_dong_bo);
                });
            }
        }
        if (!this.da_gan_phim_dong_luu_tru) {
            this.da_gan_phim_dong_luu_tru = true;
            document.addEventListener('keydown', (su_kien) => {
                if (su_kien.key !== 'Escape') return;
                this.dong_hop_thoai_chi_tiet_luu_tru(true);
                this.dong_hop_thoai_chi_tiet_luu_tru(false);
            });
        }
    },

    // Cập nhật thanh dung lượng local/sync
    cap_nhat_dung_luong() {
        this.cap_nhat_mot_thanh_dung_luong({
            vung_luu: chrome.storage && chrome.storage.sync,
            han_muc_mac_dinh: 102400,
            id_chu: 'sync-luu-tru-muc-su-dung-van-ban',
            id_thanh: 'sync-luu-tru-muc-su-dung-thanh',
            id_canh_bao: 'sync-luu-tru-canh-bao',
            luon_dung_kb: true
        });
        this.cap_nhat_mot_thanh_dung_luong({
            vung_luu: chrome.storage && chrome.storage.local,
            han_muc_mac_dinh: 10485760,
            id_chu: 'luu-tru-muc-su-dung-van-ban',
            id_thanh: 'luu-tru-muc-su-dung-thanh',
            id_canh_bao: 'luu-tru-canh-bao',
            luon_dung_kb: false
        });

        const khung_sync = document.getElementById('sync-luu-tru-chi-tiet');
        if (khung_sync && !khung_sync.hidden) this.cap_nhat_chi_tiet_dong_bo();
        const khung_local = document.getElementById('local-luu-tru-chi-tiet');
        if (khung_local && !khung_local.hidden) this.cap_nhat_chi_tiet_cuc_bo();
        if (document.getElementById('hop-thoai-luu-tru-dong-bo')?.classList.contains('hien')) {
            this.ve_noi_dung_hop_luu_tru(true);
        }
        if (document.getElementById('hop-thoai-luu-tru-cuc-bo')?.classList.contains('hien')) {
            this.ve_noi_dung_hop_luu_tru(false);
        }
    },

    // Cập nhật tiêu đề nút nhập toàn bộ theo tùy chọn
    cap_nhat_nhan_nhap_toan_bo() {
        const o_tich = document.getElementById('o-tich-thay-the-dong-bo');
        const tieu_de = document.getElementById('tieu-de-nhap-toan-bo');
        if (!tieu_de) return;
        const thay_the = o_tich ? Boolean(o_tich.checked) : true;
        tieu_de.textContent = thay_the ? 'Nhập toàn bộ' : 'Nhập toàn bộ dữ liệu nội bộ';
    },

    // Mở hộp thoại chọn chế độ nhập dữ liệu sao lưu
    mo_hop_thoai_nhap_du_lieu() {
        const hop_thoai = document.getElementById('nhap-tuy-chon-modal');
        if (!hop_thoai) {
            const tep_nhap_lieu = document.getElementById('nhap-tep-nhap-lieu');
            if (tep_nhap_lieu) tep_nhap_lieu.click();
            return;
        }
        const o_tich = document.getElementById('o-tich-thay-the-dong-bo');
        if (o_tich) o_tich.checked = true;
        this.cap_nhat_nhan_nhap_toan_bo();
        hop_thoai.classList.add('hien');
    },

    // Đóng hộp thoại tùy chọn nhập dữ liệu
    dong_hop_thoai_nhap_du_lieu() {
        const hop_thoai = document.getElementById('nhap-tuy-chon-modal');
        if (hop_thoai) hop_thoai.classList.remove('hien');
    },

    // Làm mới dữ liệu và giao diện sau khi nhập tệp
    async lam_moi_sau_nhap({ cap_nhat_truyen = false, cap_nhat_cai_dat = false, cap_nhat_api = false } = {}) {
        if (typeof cau_hinh !== 'undefined' && cau_hinh.khoi_tao) {
            await cau_hinh.khoi_tao();
        }
        const giao_dien_cai_dat = this.bo_dieu_phoi.giao_dien_cai_dat;
        const trinh_phat = this.bo_dieu_phoi.dieu_khien_trinh_phat;
        if (cap_nhat_cai_dat) {
            if (this.bo_dieu_phoi.khoi_tao_chu_de) {
                this.bo_dieu_phoi.khoi_tao_chu_de(false);
            }
            const chu_de_moi = cau_hinh ? giai_ma_chu_de(cau_hinh.lay('giao_dien_chu_de', true)) : null;
            const chu_de_hieu_luc = chu_de_moi || (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
            if (typeof chrome !== 'undefined' && chrome.tabs && chrome.tabs.query) {
                chrome.tabs.query({ active: true, currentWindow: true }, (cac_tab) => {
                    if (cac_tab && cac_tab[0] && cac_tab[0].id) {
                        chrome.tabs.sendMessage(cac_tab[0].id, {
                            hanh_dong: 'doi_chu_de',
                            chu_de: chu_de_hieu_luc
                        }).catch(() => { });
                    }
                });
            }
            if (giao_dien_cai_dat) {
                if (typeof giao_dien_cai_dat.lam_moi_giao_dien_cai_dat === 'function') {
                    giao_dien_cai_dat.lam_moi_giao_dien_cai_dat();
                } else if (typeof giao_dien_cai_dat.hien_thi_danh_sach_dong_co === 'function') {
                    giao_dien_cai_dat.hien_thi_danh_sach_dong_co();
                }
            }
            if (quan_ly_thong_bao && typeof quan_ly_thong_bao.khoi_tao === 'function') {
                quan_ly_thong_bao.khoi_tao();
            }
        } else if (cap_nhat_api) {
            if (giao_dien_cai_dat && typeof giao_dien_cai_dat.hien_thi_danh_sach_dong_co === 'function') {
                giao_dien_cai_dat.hien_thi_danh_sach_dong_co();
            }
        }
        if (cap_nhat_truyen) {
            await new Promise(ket_qua_phan_hoi => {
                chrome.storage.local.get('danh_sach_doc', d => {
                    this.danh_sach_doc = d.danh_sach_doc || [];
                    const so_luong = document.getElementById('thong-tin-so-luong');
                    if (so_luong) so_luong.textContent = `${this.danh_sach_doc.length} truyện`;
                    if (this.la_tab_thu_vien_dang_mo()) {
                        this.hien_thi_danh_sach(this.sap_xep_danh_sach(this.danh_sach_doc));
                    } else {
                        this.can_ve_lai_danh_sach = true;
                    }
                    if (trinh_phat && trinh_phat.thong_tin_truyen_hien_tai) {
                        const ten_hien_tai = (trinh_phat.thong_tin_truyen_hien_tai.truyen_tieu_de || '').trim().toLowerCase();
                        if (ten_hien_tai) {
                            const da_luu = this.danh_sach_doc.some(i => (i.title || '').trim().toLowerCase() === ten_hien_tai);
                            trinh_phat.dat_trang_thai_luu(da_luu);
                        }
                    }
                    ket_qua_phan_hoi();
                });
            });
        }
        this.cap_nhat_dung_luong();
    },

    // Tạo khóa định danh truyện chuẩn hóa để gộp trùng
    khoa_nhan_dien_truyen(truyen) {
        const ten = (truyen && truyen.title ? String(truyen.title) : '').trim().toLowerCase().replace(/\s+/g, ' ');
        const url = (truyen && truyen.url ? String(truyen.url) : '').trim();
        let ma_sach = '';
        let duong_dan_chuong = '';
        if (url) {
            const khop = url.match(/\/truyen\/([^/?#]+\/\d+\/\d+)(?:\/([^/?#]+))?/i);
            if (khop) {
                ma_sach = khop[1].toLowerCase();
                duong_dan_chuong = (khop[2] || '').trim().toLowerCase();
            }
        }
        return { ten, ma_sach, duong_dan_chuong, url };
    },

    // Chuẩn hóa tên chương về chữ thường để đối chiếu
    chuan_hoa_ten_chuong_so_sanh(chuong) {
        const chuoi_van_ban = (chuong || '').trim().toLowerCase().replace(/\s+/g, ' ');
        if (!chuoi_van_ban || chuoi_van_ban === '...' || chuoi_van_ban === 'chưa đọc chương nào' || chuoi_van_ban === 'chưa đọc') return '';
        return chuoi_van_ban;
    },

    // Kiểm tra tiến độ đọc hai bản ghi có khác nhau
    la_tien_do_truyen_khac(cu, moi) {
        const doan_cu = parseInt(cu && cu.doan_chi_so, 10) || 0;
        const doan_moi = parseInt(moi && moi.doan_chi_so, 10) || 0;
        if (doan_cu !== doan_moi) return true;

        if (this.chuan_hoa_ten_chuong_so_sanh(cu && cu.chuong) !== this.chuan_hoa_ten_chuong_so_sanh(moi && moi.chuong)) {
            return true;
        }

        const khoa_cu = this.khoa_nhan_dien_truyen(cu);
        const khoa_moi = this.khoa_nhan_dien_truyen(moi);
        if (khoa_cu.ma_sach || khoa_moi.ma_sach) {
            return khoa_cu.duong_dan_chuong !== khoa_moi.duong_dan_chuong;
        }
        return Boolean((khoa_cu.url || khoa_moi.url) && khoa_cu.url !== khoa_moi.url);
    },

    // Nhập mới hoặc cập nhật tiến độ truyện
    async nhap_truyen_moi(du_lieu_tho) {
        kiem_tra_phien_ban_nhap(du_lieu_tho);
        // Hỗ trợ khóa readingList từ bản sao lưu 0.4.0
        const gia_tri_danh_sach_tho = [
            du_lieu_tho.local?.danh_sach_doc,
            du_lieu_tho.cuc_bo?.danh_sach_doc,
            du_lieu_tho.danh_sach_truyen,
            du_lieu_tho.danh_sach_doc,
            du_lieu_tho.local?.readingList,
            du_lieu_tho.cuc_bo?.readingList,
            du_lieu_tho.readingList
        ].find((gia_tri) => gia_tri !== undefined);

        if (gia_tri_danh_sach_tho !== undefined && !Array.isArray(gia_tri_danh_sach_tho)) {
            this.dong_hop_thoai_nhap_du_lieu();
            hien_thong_bao('Từ chối nhập: danh sách truyện sai định dạng (cần dạng mảng)', 'error');
            return;
        }
        const mang_tho = Array.isArray(gia_tri_danh_sach_tho) ? gia_tri_danh_sach_tho : [];

        const cac_muc_loi = [];
        mang_tho.forEach((muc, chi_so) => {
            if (!chuan_hoa_muc_truyen(muc)) cac_muc_loi.push(`danh_sach_doc[${chi_so}]`);
        });
        if (cac_muc_loi.length > 0) {
            this.dong_hop_thoai_nhap_du_lieu();
            hien_thong_bao(`Từ chối nhập vì sai kiểu dữ liệu ở: ${cac_muc_loi.join(', ')}`, 'error');
            return;
        }

        const danh_sach_nhap = chuan_hoa_danh_sach_truyen(mang_tho);
        if (danh_sach_nhap.length === 0) {
            this.dong_hop_thoai_nhap_du_lieu();
            hien_thong_bao('Tệp không chứa truyện nào để nhập', 'warning');
            return;
        }

        const { so_them_moi, so_cap_nhat } = await thuc_thi_khoa_danh_sach_doc(async () => {
            const danh_sach_hien_tai = await new Promise(ket_qua_phan_hoi => {
                chrome.storage.local.get('danh_sach_doc', d => ket_qua_phan_hoi(Array.isArray(d.danh_sach_doc) ? d.danh_sach_doc : []));
            });
            const danh_sach_ket_qua = [...danh_sach_hien_tai];
            let dem_them = 0;
            let dem_cap_nhat = 0;

            for (const truyen_moi of danh_sach_nhap) {
                const khoang_cach_moi = this.khoa_nhan_dien_truyen(truyen_moi);
                const vi_tri = danh_sach_ket_qua.findIndex(phan_tu_muc => {
                    const khoang_cach_cu = this.khoa_nhan_dien_truyen(phan_tu_muc);
                    return (khoang_cach_cu.ten && khoang_cach_cu.ten === khoang_cach_moi.ten)
                        || (khoang_cach_cu.ma_sach && khoang_cach_moi.ma_sach && khoang_cach_cu.ma_sach === khoang_cach_moi.ma_sach);
                });

                if (vi_tri === -1) {
                    danh_sach_ket_qua.push(truyen_moi);
                    dem_them++;
                } else if (this.la_tien_do_truyen_khac(danh_sach_ket_qua[vi_tri], truyen_moi)) {
                    danh_sach_ket_qua[vi_tri] = {
                        ...truyen_moi,
                        duong_dan_anh: truyen_moi.duong_dan_anh || danh_sach_ket_qua[vi_tri].duong_dan_anh || ''
                    };
                    dem_cap_nhat++;
                }
            }

            if (dem_them > 0 || dem_cap_nhat > 0) {
                await new Promise(ket_qua_phan_hoi => chrome.storage.local.set({ danh_sach_doc: danh_sach_ket_qua }, ket_qua_phan_hoi));
            }
            return { so_them_moi: dem_them, so_cap_nhat: dem_cap_nhat };
        });

        await this.lam_moi_sau_nhap({ cap_nhat_truyen: true });
        this.dong_hop_thoai_nhap_du_lieu();

        if (so_them_moi > 0 && so_cap_nhat > 0) {
            hien_thong_bao(`Đã nhập ${so_them_moi} truyện mới, cập nhật ${so_cap_nhat} truyện`, 'success');
        } else if (so_them_moi > 0) {
            hien_thong_bao(`Đã nhập ${so_them_moi} truyện mới thành công!`, 'success');
        } else if (so_cap_nhat > 0) {
            hien_thong_bao(`Đã ghi đè tiến độ mới cho ${so_cap_nhat} truyện`, 'success');
        } else {
            hien_thong_bao('Không có truyện hoặc tiến độ đọc mới nào để cập nhật', 'info');
        }
    },

    // Nhập và áp dụng phần cài đặt từ tệp sao lưu
    async nhap_cai_dat(du_lieu_tho, ket_qua_chuyen_doi) {
        const nguon_cuc_bo_tho = (du_lieu_tho.local || du_lieu_tho.cuc_bo || du_lieu_tho) || {};
        const nguon_dong_bo_tho = (du_lieu_tho.sync || du_lieu_tho.dong_bo || du_lieu_tho) || {};
        const cuc_bo_sach = ket_qua_chuyen_doi.local || {};
        const dong_bo_sach = ket_qua_chuyen_doi.sync || {};
        const la_goi_chuan = Boolean(
            du_lieu_tho.dinh_dang_sao_luu === 'DocTruyenSTV_v2'
            || du_lieu_tho.dinh_dang_sao_luu === 'chuyen_doi_v0.4.1'
            || (!du_lieu_tho.local && !du_lieu_tho.cuc_bo && !du_lieu_tho.sync && !du_lieu_tho.dong_bo
                && (du_lieu_tho.cai_dat_chung !== undefined || du_lieu_tho.hen_gio_dung !== undefined
                    || du_lieu_tho.tu_dien_phat_am !== undefined || du_lieu_tho.xem_truoc_v042 !== undefined))
        );

        const cuc_bo_cai_dat = {};
        if (cuc_bo_sach.tu_dien_tuy_chinh !== undefined) {
            cuc_bo_cai_dat.tu_dien_tuy_chinh = cuc_bo_sach.tu_dien_tuy_chinh;
        }
        if (cuc_bo_sach.xem_truoc_v042 !== undefined) {
            cuc_bo_cai_dat.xem_truoc_v042 = cuc_bo_sach.xem_truoc_v042;
        }

        const dong_bo_cai_dat = {};
        for (const khoa of cac_khoa_dong_bo_chuan) {
            if (dong_bo_sach[khoa] !== undefined) {
                dong_bo_cai_dat[khoa] = dong_bo_sach[khoa];
            }
        }

        const co_ban_sao_cai_dat = Boolean(
            du_lieu_tho && typeof du_lieu_tho === 'object'
            && (du_lieu_tho.sync !== undefined || du_lieu_tho.dong_bo !== undefined || du_lieu_tho.phien_ban || du_lieu_tho['phienBan'] || la_goi_chuan)
        );
        if (!co_ban_sao_cai_dat && Object.keys(cuc_bo_cai_dat).length === 0 && Object.keys(dong_bo_cai_dat).length === 0) {
            this.dong_hop_thoai_nhap_du_lieu();
            hien_thong_bao('Không tìm thấy dữ liệu cài đặt nào trong tệp', 'warning');
            return;
        }

        const o_tich_dong_bo = document.getElementById('o-tich-thay-the-dong-bo');
        const thay_the_dong_bo = o_tich_dong_bo ? Boolean(o_tich_dong_bo.checked) : true;

        await ghi_de_du_lieu_nhap(cuc_bo_cai_dat, dong_bo_cai_dat, {
            bo_qua_dong_bo: !thay_the_dong_bo,
            xoa_khoa_dong_bo_thieu: thay_the_dong_bo,
            xoa_tu_dien_neu_thieu: true
        });

        await this.lam_moi_sau_nhap({ cap_nhat_cai_dat: true });
        this.dong_hop_thoai_nhap_du_lieu();
        hien_thong_bao(
            thay_the_dong_bo ? 'Đã nhập cài đặt thành công!' : 'Đã nhập cài đặt nội bộ (giữ nguyên dữ liệu đồng bộ)',
            'success'
        );
    },

    // === Nhập và xuất tệp sao lưu ===

    async nhap_toan_bo(ket_qua_chuyen_doi) {
        const cuc_bo_sach = ket_qua_chuyen_doi.local || {};
        const dong_bo_sach = ket_qua_chuyen_doi.sync || {};

        if (Object.keys(cuc_bo_sach).length === 0 && Object.keys(dong_bo_sach).length === 0) {
            this.dong_hop_thoai_nhap_du_lieu();
            hien_thong_bao('File không chứa dữ liệu hợp lệ', 'warning');
            return;
        }

        const o_tich_dong_bo = document.getElementById('o-tich-thay-the-dong-bo');
        const thay_the_dong_bo = o_tich_dong_bo ? Boolean(o_tich_dong_bo.checked) : true;

        await ghi_de_du_lieu_nhap(cuc_bo_sach, dong_bo_sach, {
            bo_qua_dong_bo: !thay_the_dong_bo,
            xoa_khoa_dong_bo_thieu: thay_the_dong_bo,
            xoa_tu_dien_neu_thieu: true,
            xoa_danh_sach_rong_neu_thieu: true
        });
        await this.lam_moi_sau_nhap({ cap_nhat_truyen: true, cap_nhat_cai_dat: true, cap_nhat_api: true });
        this.dong_hop_thoai_nhap_du_lieu();

        const thong_diep = !thay_the_dong_bo
            ? 'Đã nhập toàn bộ dữ liệu nội bộ (giữ nguyên dữ liệu đồng bộ)'
            : (ket_qua_chuyen_doi.da_chuyen_doi
                ? 'Đã chuyển đổi và phục hồi dữ liệu từ bản cũ thành công!'
                : 'Đã phục hồi toàn bộ dữ liệu thành công!');
        hien_thong_bao(thong_diep, 'success');
    },

    // Xuất sao lưu nền rồi đóng cửa sổ nổi
    xuat_du_lieu() {
        if (this.dang_xuat_du_lieu) return;
        if (typeof chrome === 'undefined' || !chrome.storage) {
            hien_thong_bao('Không thể truy cập bộ nhớ tiện ích', 'error');
            return;
        }
        this.dang_xuat_du_lieu = true;
        chrome.storage.local.get(null, ban_cuc_bo => {
            if (chrome.runtime?.lastError) {
                this.dang_xuat_du_lieu = false;
                hien_thong_bao('Không thể đọc dữ liệu cục bộ để xuất sao lưu', 'error');
                return;
            }
            chrome.storage.sync.get(null, async ban_dong_bo => {
                try {
                    const phien_ban = (chrome.runtime && typeof chrome.runtime.getManifest === 'function')
                        ? chrome.runtime.getManifest().version
                        : '0.4.1';
                    const du_lieu_xuat = tao_goi_du_lieu_xuat(
                        ban_cuc_bo,
                        ban_dong_bo,
                        phien_ban
                    );
                    const ten_tep = `DocTruyenSTV_Backup_${new Date().toISOString().slice(0, 10)}.json`;
                    const { url_tai } = tao_duong_dan_du_lieu_json(du_lieu_xuat);
                    if (url_tai && chrome.runtime && typeof chrome.runtime.sendMessage === 'function') {
                        const da_gui_nen = await new Promise(resolve => {
                            let da_xong = false;
                            const chot = ket_qua_tam => {
                                if (da_xong) return;
                                da_xong = true;
                                clearTimeout(hen_gio_gui);
                                resolve(ket_qua_tam);
                            };
                            const hen_gio_gui = setTimeout(() => chot(false), 3000);
                            try {
                                chrome.runtime.sendMessage(
                                    {
                                        hanh_dong: 'xuat_du_lieu_sao_luu',
                                        url: url_tai,
                                        ten_tep,
                                        cho_ms: 300
                                    },
                                    phan_hoi => {
                                        const loi = chrome.runtime.lastError;
                                        chot(Boolean(!loi && phan_hoi && phan_hoi.ok));
                                    }
                                );
                            } catch (loi) {
                                chot(false);
                            }
                        });
                        if (da_gui_nen) {
                            if (typeof window !== 'undefined' && typeof window.close === 'function') {
                                window.close();
                            }
                            return;
                        }
                    }
                    await tai_xuong_json(du_lieu_xuat, ten_tep);
                    hien_thong_bao('Đã xuất dữ liệu sao lưu', 'success');
                } finally {
                    this.dang_xuat_du_lieu = false;
                }
            });
        });
    },

    // Đọc tệp JSON sao lưu và thực hiện khôi phục
    nhap_du_lieu(e) {
        const tep = e.target.files[0];
        if (!tep) return;
        const che_do = this.che_do_nhap_du_lieu || 'toan_bo';

        tep.text().then(async text => {
            try {
                const du_lieu = JSON.parse(text);
                if (typeof du_lieu !== 'object' || du_lieu === null || Array.isArray(du_lieu)) {
                    throw new Error('File không hợp lệ');
                }

                if (che_do === 'truyen') {
                    await this.nhap_truyen_moi(du_lieu);
                } else {
                    const ket_qua_chuyen_doi = chuyen_doi_du_lieu_nhap(du_lieu);
                    if (Array.isArray(ket_qua_chuyen_doi.cac_muc_loi) && ket_qua_chuyen_doi.cac_muc_loi.length > 0) {
                        this.dong_hop_thoai_nhap_du_lieu();
                        hien_thong_bao(`Từ chối nhập vì sai kiểu dữ liệu ở: ${ket_qua_chuyen_doi.cac_muc_loi.join(', ')}`, 'error');
                        return;
                    }
                    if (che_do === 'cai_dat') {
                        await this.nhap_cai_dat(du_lieu, ket_qua_chuyen_doi);
                    } else {
                        await this.nhap_toan_bo(ket_qua_chuyen_doi);
                    }
                }
            } catch (loi_bat_duoc) {
                this.dong_hop_thoai_nhap_du_lieu();
                const thong_diep = (loi_bat_duoc instanceof SyntaxError)
                    ? 'Tệp JSON bị lỗi cú pháp'
                    : (loi_bat_duoc?.message || 'File không hợp lệ');
                hien_thong_bao(thong_diep, 'error');
            }
            e.target.value = '';
        }).catch(() => {
            hien_thong_bao('Lỗi đọc file', 'error');
            e.target.value = '';
        });
    },

    // Gắn các sự kiện tìm kiếm, nhập xuất trong thư viện
    gan_su_kien_thu_vien() {
        const danh_sach_tim_kiem = document.getElementById('danh-sach-tim-kiem');
        if (danh_sach_tim_kiem) {
            let tim_kiem_het_gio = null;
            danh_sach_tim_kiem.addEventListener('input', () => {
                if (tim_kiem_het_gio) clearTimeout(tim_kiem_het_gio);
                tim_kiem_het_gio = setTimeout(() => {
                    this.ap_dung_bo_loc_tim_kiem();
                }, 200);
            });
        }

        document.querySelectorAll('.sap-xep-nut').forEach(nut_bam => {
            nut_bam.addEventListener('click', () => {
                document.querySelectorAll('.sap-xep-nut').forEach(muc_hai => muc_hai.classList.remove('hoat-dong'));
                nut_bam.classList.add('hoat-dong');
                this.che_do_sap_xep = nut_bam.getAttribute('data-sap-xep');
                this.hien_thi_danh_sach(this.sap_xep_danh_sach(this.danh_sach_doc));
            });
        });

        const nut_xuat = document.getElementById('nut-xuat-du-lieu');
        if (nut_xuat) nut_xuat.addEventListener('click', () => this.xuat_du_lieu());

        const tep_nhap_lieu = document.getElementById('nhap-tep-nhap-lieu');
        if (tep_nhap_lieu) tep_nhap_lieu.addEventListener('change', (e) => this.nhap_du_lieu(e));

        const nut_nhap = document.getElementById('nut-nhap-du-lieu');
        if (nut_nhap) nut_nhap.addEventListener('click', () => this.mo_hop_thoai_nhap_du_lieu());

        if (!this.da_lang_nghe_dung_luong && chrome.storage && chrome.storage.onChanged) {
            this.da_lang_nghe_dung_luong = true;
            let hen_gio_cap_nhat_dung_luong = null;
            chrome.storage.onChanged.addListener((bo_qua, vung_luu) => {
                if (vung_luu !== 'local' && vung_luu !== 'sync') return;
                clearTimeout(hen_gio_cap_nhat_dung_luong);
                hen_gio_cap_nhat_dung_luong = setTimeout(() => this.cap_nhat_dung_luong(), 120);
            });
        }

        this.gan_su_kien_chi_tiet_luu_tru();

        const hop_thoai_nhap = document.getElementById('nhap-tuy-chon-modal');
        if (hop_thoai_nhap) {
            const nut_dong_hop = document.getElementById('nhap-modal-dong');
            if (nut_dong_hop) nut_dong_hop.addEventListener('click', () => this.dong_hop_thoai_nhap_du_lieu());

            hop_thoai_nhap.addEventListener('click', (e) => {
                if (e.target === hop_thoai_nhap) this.dong_hop_thoai_nhap_du_lieu();
            });

            hop_thoai_nhap.querySelectorAll('.nhap-tuy-chon-nut').forEach(nut_bam => {
                nut_bam.addEventListener('click', () => {
                    this.che_do_nhap_du_lieu = nut_bam.getAttribute('data-nhap-che-do') || 'toan_bo';
                    if (tep_nhap_lieu) {
                        tep_nhap_lieu.value = '';
                        tep_nhap_lieu.click();
                    }
                });
            });

            const o_tich_dong_bo = document.getElementById('o-tich-thay-the-dong-bo');
            if (o_tich_dong_bo) {
                o_tich_dong_bo.addEventListener('change', () => this.cap_nhat_nhan_nhap_toan_bo());
            }

            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && hop_thoai_nhap.classList.contains('hien')) {
                    this.dong_hop_thoai_nhap_du_lieu();
                }
            });
        }

        const nut_xoa_tim_kiem = document.getElementById('nut-xoa-tat-ca');
        if (nut_xoa_tim_kiem) nut_xoa_tim_kiem.addEventListener('click', () => {
            hien_xac_nhan(
                'Xác nhận xóa toàn bộ dữ liệu',
                'Hành động này sẽ xóa vĩnh viễn:\n• Danh sách truyện đã lưu\n• Từ điển tùy chỉnh\n• Toàn bộ cài đặt trên máy (cài đặt đồng bộ vẫn được giữ nếu không tích chọn bên dưới)\n\n(API Key của bạn vẫn sẽ được giữ lại!)',
                async (trang_thai) => {
                    const xoa_dong_bo = trang_thai ? Boolean(trang_thai.da_tich) : true;
                    const khoa_giu_lai = new Set(['cong_cu_tuy_chinh', 'azure_khoa', 'azure_vung', 'gcp_khoa', 'phien_ban_du_lieu', 'phien_ban_phan_bo_luu_tru']);
                    await thuc_thi_khoa_danh_sach_doc(async () => {
                        const du_lieu_hien_tai = await new Promise(ket_qua_phan_hoi => chrome.storage.local.get(null, du_lieu_nhan => ket_qua_phan_hoi(du_lieu_nhan || {})));
                        const cac_khoa_sang_xoa = Object.keys(du_lieu_hien_tai).filter(khoa_muc => !khoa_giu_lai.has(khoa_muc));
                        if (cac_khoa_sang_xoa.length > 0) {
                            await new Promise(ket_qua_phan_hoi => chrome.storage.local.remove(cac_khoa_sang_xoa, ket_qua_phan_hoi));
                        }
                    });
                    if (xoa_dong_bo && chrome.storage && chrome.storage.sync) {
                        await new Promise(ket_qua_phan_hoi => chrome.storage.sync.clear(ket_qua_phan_hoi));
                    }

                    // Xóa trực tiếp bộ đệm âm thanh trên Service Worker
                    try {
                        await chrome.runtime.sendMessage({ hanh_dong: 'xoa_cache_am_thanh' });
                    } catch (bo_qua) { }
                    await new Promise(ket_qua_phan_hoi => chrome.storage.local.remove('can_xoa_cache_tts', ket_qua_phan_hoi));

                    if (typeof cau_hinh !== 'undefined' && cau_hinh.khoi_tao) {
                        await cau_hinh.khoi_tao();
                    }
                    if (this.bo_dieu_phoi.khoi_tao_chu_de) {
                        this.bo_dieu_phoi.khoi_tao_chu_de(xoa_dong_bo);
                    }
                    const giao_dien_cai_dat = this.bo_dieu_phoi.giao_dien_cai_dat;
                    if (giao_dien_cai_dat) {
                        if (typeof giao_dien_cai_dat.lam_moi_giao_dien_cai_dat === 'function') {
                            giao_dien_cai_dat.lam_moi_giao_dien_cai_dat();
                        }
                        if (typeof giao_dien_cai_dat.hien_thi_danh_sach_dong_co === 'function') {
                            giao_dien_cai_dat.hien_thi_danh_sach_dong_co();
                        }
                    }
                    if (quan_ly_thong_bao && typeof quan_ly_thong_bao.dat_lai_sau_khi_xoa === 'function') {
                        quan_ly_thong_bao.dat_lai_sau_khi_xoa();
                    }
                    this.danh_sach_doc = [];
                    this.can_ve_lai_danh_sach = true;
                    if (this.la_tab_thu_vien_dang_mo()) {
                        this.hien_thi_danh_sach([]);
                    }
                    this.cap_nhat_dung_luong();

                    // Làm mới tab Trình phát ở Trang chủ
                    const trinh_phat = this.bo_dieu_phoi.dieu_khien_trinh_phat;
                    if (trinh_phat) {
                        trinh_phat.dat_trang_thai_luu(false);
                        if (typeof trinh_phat.yeu_cau_trang_thai_ban_dau === 'function') {
                            trinh_phat.yeu_cau_trang_thai_ban_dau();
                        }
                    }
                    const the_dem_thong_tin = document.getElementById('thong-tin-so-luong');
                    if (the_dem_thong_tin) the_dem_thong_tin.textContent = '0 truyện';

                    hien_thong_bao(
                        xoa_dong_bo ? 'Đã xóa trắng dữ liệu' : 'Đã xóa dữ liệu cục bộ (giữ nguyên cài đặt đồng bộ)',
                        'success'
                    );
                },
                {
                    o_tich_nhan: 'Xóa dữ liệu đồng bộ',
                    o_tich_da_chon: false,
                    chan_trang_canh_bao: 'Không thể hoàn tác!'
                }
            );
        });
    }
};
