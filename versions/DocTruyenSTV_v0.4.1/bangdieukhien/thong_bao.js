// Thông báo GitHub, mở Lightbox hoặc modal popup
import { cau_hinh } from './quan_ly_cau_hinh.js';
import { giai_ma_co_hieu } from '../chuyen_doi.js';

// === Hằng số thông báo ===
const duong_dan_thong_bao_moi = 'https://raw.githubusercontent.com/SpaceheroVN/DocTruyenSangTacViet/main/THONG_BAO.md';
const duong_dan_trang_thong_bao = 'https://github.com/SpaceheroVN/DocTruyenSangTacViet/blob/main/THONG_BAO.md';

const khoa_hien_chuong = 'hien_chuong_thong_bao';
const khoa_moc_da_doc = 'moc_thong_bao_da_doc';
const khoa_co_tin_moi_cache = 'co_tin_moi_thong_bao';
const khoa_noi_dung_cache = 'noi_dung_thong_bao_cache';
const khoa_moc_cache = 'moc_thong_bao_cache';
const khoa_moc_kiem_tra_cuoi = 'moc_kiem_tra_thong_bao_cuoi';
const thoi_han_thong_bao_ms = 6 * 60 * 60 * 1000;
const so_ngay_hien_cham_do = 7;
const thoi_gian_cho_tai_ms = 6000;

// Tiện ích giao diện từ hop_thoai_thong_bao.js
function lay_tien_ich_giao_dien() {
    return globalThis.doc_truyen_stv_thong_bao_ui || {};
}

// Trích xuất mốc thời gian ở đầu file
function trich_moc_cap_nhat(noi_dung) {
    const ui = lay_tien_ich_giao_dien();
    if (typeof ui.trich_moc_cap_nhat === 'function') {
        return ui.trich_moc_cap_nhat(noi_dung);
    }
    return '';
}

// Kiểm tra mốc thông báo còn trong hạn 7 ngày
function con_trong_han_cham_do(moc_thoi_gian, bay_gio = Date.now()) {
    const ui = lay_tien_ich_giao_dien();
    if (typeof ui.con_trong_han_thong_bao === 'function') {
        return ui.con_trong_han_thong_bao(moc_thoi_gian, bay_gio, so_ngay_hien_cham_do);
    }
    return false;
}

// Tạo mã nhận diện theo mốc hoặc nội dung
function lay_dau_nhan_dien(noi_dung, moc_thoi_gian) {
    const ui = lay_tien_ich_giao_dien();
    if (typeof ui.lay_dau_nhan_dien === 'function') {
        return ui.lay_dau_nhan_dien(noi_dung, moc_thoi_gian);
    }
    return moc_thoi_gian || String(noi_dung || '').trim().slice(0, 80);
}

// Tải văn bản qua HTTP GET không cache
async function tai_van_ban_url(duong_dan) {
    const bo_huy = new AbortController();
    const dong_ho_het_gio = setTimeout(() => bo_huy.abort(), thoi_gian_cho_tai_ms);
    try {
        const phan_hoi = await fetch(duong_dan, {
            cache: 'no-store',
            signal: bo_huy.signal
        });
        if (!phan_hoi.ok) {
            return { ok: false, status: phan_hoi.status, text: '' };
        }
        const van_ban = await phan_hoi.text();
        return { ok: true, status: phan_hoi.status, text: van_ban };
    } catch (bo_qua) {
        return { ok: false, status: 0, text: '' };
    } finally {
        clearTimeout(dong_ho_het_gio);
    }
}

// Kiểm tra trang web có thể mở modal phủ ngoài trang
function co_the_mo_ngoai_trang(url) {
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
}

// === Điều khiển thông báo popup ===
export const quan_ly_thong_bao = {
    luon_hien_chuong: true,
    co_tin_moi: false,
    noi_dung_hien_tai: '',
    moc_hien_tai: '',
    chu_ky_da_ve: '',
    dang_tai: false,
    da_gan_su_kien: false,
    tien_trinh_tai: null,

    // Tính chấm đỏ theo hạn 7 ngày và dấu đã đọc
    tinh_trang_thai_tin_moi(noi_dung, moc_thoi_gian, bay_gio = Date.now()) {
        if (!noi_dung || !String(noi_dung).trim() || !moc_thoi_gian) return false;
        if (!con_trong_han_cham_do(moc_thoi_gian, bay_gio)) return false;
        const dau_nhan_dien = lay_dau_nhan_dien(noi_dung, moc_thoi_gian);
        const dau_da_doc = cau_hinh.lay(khoa_moc_da_doc, false) || '';
        return Boolean(dau_nhan_dien && dau_da_doc !== dau_nhan_dien);
    },

    // Nạp trạng thái cache, gắn UI và kiểm tra ngầm
    khoi_tao() {
        const gia_tri_hien_chuong = cau_hinh.lay(khoa_hien_chuong, true);
        // Mặc định bật nút chuông
        this.luon_hien_chuong = giai_ma_co_hieu(gia_tri_hien_chuong, true);
        this.noi_dung_hien_tai = cau_hinh.lay(khoa_noi_dung_cache, false) || '';
        this.moc_hien_tai = cau_hinh.lay(khoa_moc_cache, false) || '';
        this.co_tin_moi = this.tinh_trang_thai_tin_moi(this.noi_dung_hien_tai, this.moc_hien_tai);
        cau_hinh.dat(khoa_co_tin_moi_cache, this.co_tin_moi, false, true);

        this.gan_su_kien();
        this.cap_nhat_giao_dien_chuong();
        this.kiem_tra_thong_bao_tu_may_chu();
    },

    // Đặt lại mặc định khi xóa toàn bộ dữ liệu
    dat_lai_sau_khi_xoa() {
        this.luon_hien_chuong = true;
        this.co_tin_moi = false;
        this.noi_dung_hien_tai = '';
        this.moc_hien_tai = '';
        this.chu_ky_da_ve = '';
        cau_hinh.dat(khoa_moc_kiem_tra_cuoi, undefined, false, true);
        this.dong_hop_thoai();

        const cong_tac = document.getElementById('cong-tac-hien-chuong');
        if (cong_tac) cong_tac.checked = true;

        this.cap_nhat_giao_dien_chuong();
        return this.kiem_tra_thong_bao_tu_may_chu(true);
    },

    // Tải THONG_BAO.md gốc trên GitHub kèm TTL 6 giờ
    async kiem_tra_thong_bao_tu_may_chu(ep_tai_lai = false) {
        if (this.tien_trinh_tai && !ep_tai_lai) return this.tien_trinh_tai;

        if (!ep_tai_lai && this.noi_dung_hien_tai) {
            const moc_kiem_tra = Number(cau_hinh.lay(khoa_moc_kiem_tra_cuoi, false));
            if (Number.isFinite(moc_kiem_tra) && (Date.now() - moc_kiem_tra) < thoi_han_thong_bao_ms) {
                const tin_moi_moi = this.tinh_trang_thai_tin_moi(this.noi_dung_hien_tai, this.moc_hien_tai);
                if (tin_moi_moi !== this.co_tin_moi) {
                    this.co_tin_moi = tin_moi_moi;
                    cau_hinh.dat(khoa_co_tin_moi_cache, this.co_tin_moi, false, true);
                    this.cap_nhat_giao_dien_chuong();
                }
                return;
            }
        }

        const tac_vu = (async () => {
            this.dang_tai = true;
            try {
                const ket_qua_ngoai = await tai_van_ban_url(duong_dan_thong_bao_moi);

                const dang_mo_hop_thoai = document.getElementById('hop-thoai-thong-bao')?.classList.contains('hien');
                if (!ket_qua_ngoai.ok || !ket_qua_ngoai.text.trim()) {
                    const tin_moi_cache = this.tinh_trang_thai_tin_moi(this.noi_dung_hien_tai, this.moc_hien_tai);
                    if (tin_moi_cache !== this.co_tin_moi) {
                        this.co_tin_moi = tin_moi_cache;
                        cau_hinh.dat(khoa_co_tin_moi_cache, this.co_tin_moi, false, true);
                        this.cap_nhat_giao_dien_chuong();
                    }
                    if (dang_mo_hop_thoai) {
                        this.hien_thi_noi_dung_trong_modal();
                        this.danh_dau_da_doc();
                    }
                    return;
                }

                const noi_dung_ngoai = ket_qua_ngoai.text;
                const moc_ngoai = trich_moc_cap_nhat(noi_dung_ngoai);

                this.noi_dung_hien_tai = noi_dung_ngoai;
                this.moc_hien_tai = moc_ngoai;
                cau_hinh.dat(khoa_noi_dung_cache, noi_dung_ngoai, false, true);
                cau_hinh.dat(khoa_moc_cache, moc_ngoai, false, true);
                cau_hinh.dat(khoa_moc_kiem_tra_cuoi, Date.now(), false, true);

                if (dang_mo_hop_thoai) {
                    this.hien_thi_noi_dung_trong_modal();
                    this.danh_dau_da_doc();
                } else {
                    this.co_tin_moi = this.tinh_trang_thai_tin_moi(noi_dung_ngoai, moc_ngoai);
                    cau_hinh.dat(khoa_co_tin_moi_cache, this.co_tin_moi, false, true);
                    this.cap_nhat_giao_dien_chuong();
                }
            } finally {
                this.dang_tai = false;
                this.tien_trinh_tai = null;
                if (!this.noi_dung_hien_tai && document.getElementById('hop-thoai-thong-bao')?.classList.contains('hien')) {
                    this.hien_thi_noi_dung_trong_modal();
                }
            }
        })();

        this.tien_trinh_tai = tac_vu;
        return tac_vu;
    },

    // Cập nhật nút chuông và chấm đỏ chân trang
    cap_nhat_giao_dien_chuong() {
        const nut_chuong = document.getElementById('nut-thong-bao');
        if (!nut_chuong) return;

        // Hiện nếu có tin mới hoặc đang bật chuông
        const can_hien = this.co_tin_moi || this.luon_hien_chuong;
        nut_chuong.style.display = can_hien ? 'flex' : 'none';
        nut_chuong.classList.toggle('co-tin-moi', Boolean(this.co_tin_moi));
        nut_chuong.title = this.co_tin_moi ? 'Có thông báo mới chưa đọc' : 'Xem thông báo';
    },

    // Đánh dấu đã đọc để tắt chấm đỏ
    danh_dau_da_doc() {
        if (this.noi_dung_hien_tai && this.noi_dung_hien_tai.trim()) {
            const dau_hien_tai = lay_dau_nhan_dien(this.noi_dung_hien_tai, this.moc_hien_tai);
            if (dau_hien_tai) {
                cau_hinh.dat(khoa_moc_da_doc, dau_hien_tai, false, true);
            }
        }
        this.co_tin_moi = false;
        cau_hinh.dat(khoa_co_tin_moi_cache, false, false, true);
        this.cap_nhat_giao_dien_chuong();
    },

    // === Nội dung và hộp thoại thông báo ===

    // Đổ Markdown hoặc trạng thái vào modal popup
    hien_thi_noi_dung_trong_modal() {
        const khung_noi_dung = document.getElementById('noi-dung-thong-bao');
        const nhan_cap_nhat = document.getElementById('nhan-cap-nhat-thong-bao');
        if (!khung_noi_dung) return;

        const chu_ky_moi = `${this.moc_hien_tai || ''}|${this.dang_tai ? '1' : '0'}|${this.noi_dung_hien_tai || ''}`;
        if (this.chu_ky_da_ve === chu_ky_moi && khung_noi_dung.querySelector('div')) {
            khung_noi_dung.scrollTop = 0;
            return;
        }
        this.chu_ky_da_ve = chu_ky_moi;

        if (nhan_cap_nhat) {
            if (this.moc_hien_tai) {
                nhan_cap_nhat.textContent = `Cập nhật: ${this.moc_hien_tai}`;
                nhan_cap_nhat.style.display = 'inline-flex';
            } else {
                nhan_cap_nhat.textContent = '';
                nhan_cap_nhat.style.display = 'none';
            }
        }

        khung_noi_dung.textContent = '';
        if (this.noi_dung_hien_tai && this.noi_dung_hien_tai.trim()) {
            const hop_noi_dung_thong_bao = document.createElement('div');
            hop_noi_dung_thong_bao.className = 'noi-dung-dinh-dang-van-ban';
            const ui = lay_tien_ich_giao_dien();
            if (typeof ui.tao_noi_dung_van_ban_dom === 'function') {
                hop_noi_dung_thong_bao.appendChild(ui.tao_noi_dung_van_ban_dom(this.noi_dung_hien_tai));
            } else {
                hop_noi_dung_thong_bao.textContent = this.noi_dung_hien_tai;
            }
            khung_noi_dung.appendChild(hop_noi_dung_thong_bao);
        } else {
            const hop_trang_thai = document.createElement('div');
            hop_trang_thai.className = 'trang-thai-tai-thong-bao';
            if (this.dang_tai) {
                hop_trang_thai.textContent = 'Đang tải thông báo từ GitHub...';
            } else {
                const phan_mot = document.createElement('p');
                phan_mot.textContent = 'Hiện chưa thể tải thông báo từ GitHub.';
                const phan_hai = document.createElement('p');
                phan_hai.appendChild(document.createTextNode('Vui lòng kiểm tra kết nối mạng hoặc xem trực tiếp tại '));
                const a = document.createElement('a');
                a.href = duong_dan_trang_thong_bao;
                a.target = '_blank';
                a.rel = 'noopener noreferrer';
                a.textContent = 'THONG_BAO.md trên GitHub';
                phan_hai.appendChild(a);
                phan_hai.appendChild(document.createTextNode('.'));
                hop_trang_thai.appendChild(phan_mot);
                hop_trang_thai.appendChild(phan_hai);
            }
            khung_noi_dung.appendChild(hop_trang_thai);
        }
        khung_noi_dung.scrollTop = 0;
    },

    // Thử mở Lightbox giữa màn hình trên tab web
    async mo_hop_anh_tren_tab_hien_tai(du_lieu_hien_thi) {
        try {
            if (typeof chrome === 'undefined' || !chrome.tabs || !chrome.scripting || !chrome.tabs.query) {
                return false;
            }
            const [tab_hien_tai] = await chrome.tabs.query({ active: true, currentWindow: true });
            if (!tab_hien_tai || !tab_hien_tai.id || !co_the_mo_ngoai_trang(tab_hien_tai.url)) {
                return false;
            }

            const thu_mo_truc_tiep = async () => {
                const ket_qua = await chrome.scripting.executeScript({
                    target: { tabId: tab_hien_tai.id },
                    func: (du_lieu) => {
                        const ui = globalThis.doc_truyen_stv_thong_bao_ui;
                        if (ui && ui.phien_ban_giao_dien === 3 && typeof ui.mo_hop_anh_thong_bao === 'function') {
                            ui.mo_hop_anh_thong_bao(du_lieu);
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

    // Mở modal dự phòng khi tab không cho tiêm script
    mo_hop_thoai_du_phong() {
        const hop_thoai = document.getElementById('hop-thoai-thong-bao');
        if (!hop_thoai) return;

        const cong_tac = document.getElementById('cong-tac-hien-chuong');
        if (cong_tac) cong_tac.checked = this.luon_hien_chuong;

        document.documentElement.classList.add('dang-mo-thong-bao');
        document.body.classList.add('dang-mo-thong-bao');

        if (!this.noi_dung_hien_tai && !this.dang_tai) {
            this.kiem_tra_thong_bao_tu_may_chu(true).then(() => {
                if (hop_thoai.classList.contains('hien')) {
                    this.hien_thi_noi_dung_trong_modal();
                    if (this.noi_dung_hien_tai) this.danh_dau_da_doc();
                }
            });
        }
        this.hien_thi_noi_dung_trong_modal();
        hop_thoai.classList.add('hien');
    },

    // Ưu tiên Lightbox ngoài trang, dự phòng modal popup
    async mo_hop_thoai() {
        // Tắt chấm đỏ ngay khi bấm xem
        if (this.co_tin_moi || this.noi_dung_hien_tai) {
            this.danh_dau_da_doc();
        }

        const du_lieu_hien_thi = {
            noi_dung_tho: this.noi_dung_hien_tai || '',
            moc_cap_nhat: this.moc_hien_tai || '',
            luon_hien_chuong: this.luon_hien_chuong,
            chu_de: document.documentElement.getAttribute('data-chu-de') || 'dark'
        };

        if (await this.mo_hop_anh_tren_tab_hien_tai(du_lieu_hien_thi)) {
            setTimeout(() => window.close(), 80);
            return;
        }

        this.mo_hop_thoai_du_phong();
    },

    // Đóng modal popup và thu gọn khung
    dong_hop_thoai() {
        const hop_thoai = document.getElementById('hop-thoai-thong-bao');
        if (hop_thoai) hop_thoai.classList.remove('hien');
        document.documentElement.classList.remove('dang-mo-thong-bao');
        document.body.classList.remove('dang-mo-thong-bao');
        this.cap_nhat_giao_dien_chuong();
    },

    // Gắn sự kiện nút chuông, đóng modal và công tắc
    gan_su_kien() {
        if (this.da_gan_su_kien) return;
        this.da_gan_su_kien = true;

        const nut_chuong = document.getElementById('nut-thong-bao');
        const hop_thoai = document.getElementById('hop-thoai-thong-bao');
        const nut_dong_hop = document.getElementById('nut-dong-thong-bao-hop');
        const cong_tac = document.getElementById('cong-tac-hien-chuong');

        if (nut_chuong) {
            nut_chuong.addEventListener('click', () => this.mo_hop_thoai());
        }
        if (nut_dong_hop) {
            nut_dong_hop.addEventListener('click', () => this.dong_hop_thoai());
        }
        if (hop_thoai) {
            hop_thoai.addEventListener('click', (su_kien) => {
                if (su_kien.target === hop_thoai) this.dong_hop_thoai();
            });
        }
        if (cong_tac) {
            cong_tac.addEventListener('change', (su_kien) => {
                this.luon_hien_chuong = Boolean(su_kien.target.checked);
                cau_hinh.dat(khoa_hien_chuong, this.luon_hien_chuong, true, true);
                this.cap_nhat_giao_dien_chuong();
            });
        }
        document.addEventListener('keydown', (su_kien) => {
            if (su_kien.key === 'Escape' && hop_thoai && hop_thoai.classList.contains('hien')) {
                su_kien.preventDefault();
                this.dong_hop_thoai();
            }
        });
    }
};
