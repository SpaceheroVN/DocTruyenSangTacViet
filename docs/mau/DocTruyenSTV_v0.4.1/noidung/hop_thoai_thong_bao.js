'use strict';
// Lightbox thông báo dùng chung trang web và popup

(function () {
    const duong_dan_thong_bao_moi = 'https://raw.githubusercontent.com/SpaceheroVN/DocTruyenSangTacViet/main/THONG_BAO.md';
    const duong_dan_trang_thong_bao = 'https://github.com/SpaceheroVN/DocTruyenSangTacViet/blob/main/THONG_BAO.md';

    const khoa_hien_chuong = 'hien_chuong_thong_bao';
    const khoa_moc_da_doc = 'moc_thong_bao_da_doc';
    const khoa_co_tin_moi_cache = 'co_tin_moi_thong_bao';
    const khoa_noi_dung_cache = 'noi_dung_thong_bao_cache';
    const khoa_moc_cache = 'moc_thong_bao_cache';
    const khoa_moc_kiem_tra_cuoi = 'moc_kiem_tra_thong_bao_cuoi';
    const id_hop_thoai = 'stv-thong-bao-lightbox';
    const id_hop_thoai_luu_tru = 'stv-hop-thoai-luu-tru';

    let noi_dung_cache = '';
    let khung_noi_dung_cache = null;
    let khung_bong_dang_mo = null;
    let ham_huy_dang_mo = null;

    // === Mốc thời gian và dựng DOM Markdown ===

    // Đệm 2 chữ số cho thời gian
    function dem_hai_chu_so(gia_tri) {
        return String(gia_tri).padStart(2, '0');
    }

    // Trích mốc thời gian ở đầu THONG_BAO.md
    function trich_moc_cap_nhat(noi_dung) {
        if (!noi_dung || typeof noi_dung !== 'string') return '';
        const cac_dong_dau = noi_dung
            .replace(/^\uFEFF/, '')
            .split(/\r?\n/)
            .map(dong => dong.trim())
            .filter(Boolean)
            .slice(0, 6);

        for (const dong of cac_dong_dau) {
            let khop = dong.match(/(\d{1,2}):(\d{2})\s+(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
            if (khop) {
                return `${dem_hai_chu_so(khop[1])}:${dem_hai_chu_so(khop[2])} ${dem_hai_chu_so(khop[3])}/${dem_hai_chu_so(khop[4])}/${khop[5]}`;
            }
            khop = dong.match(/(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})\s+(\d{1,2}):(\d{2})/);
            if (khop) {
                return `${dem_hai_chu_so(khop[4])}:${dem_hai_chu_so(khop[5])} ${dem_hai_chu_so(khop[1])}/${dem_hai_chu_so(khop[2])}/${khop[3]}`;
            }
            khop = dong.match(/(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})\s+(\d{1,2}):(\d{2})/);
            if (khop) {
                return `${dem_hai_chu_so(khop[4])}:${dem_hai_chu_so(khop[5])} ${dem_hai_chu_so(khop[3])}/${dem_hai_chu_so(khop[2])}/${khop[1]}`;
            }
            khop = dong.match(/(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
            if (khop) {
                return `${dem_hai_chu_so(khop[1])}/${dem_hai_chu_so(khop[2])}/${khop[3]}`;
            }
            khop = dong.match(/(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})/);
            if (khop) {
                return `${dem_hai_chu_so(khop[3])}/${dem_hai_chu_so(khop[2])}/${khop[1]}`;
            }
        }
        return '';
    }

    // Chuyển mốc cập nhật sang mili-giây hợp lệ
    function phan_tich_thoi_diem_moc(moc_thoi_gian) {
        if (!moc_thoi_gian || typeof moc_thoi_gian !== 'string') return null;
        const chuoi = moc_thoi_gian.trim();
        let khop = chuoi.match(/^(\d{2}):(\d{2})\s+(\d{2})\/(\d{2})\/(\d{4})$/);
        let gio = 0, phut = 0, ngay = 0, thang = 0, nam = 0;
        if (khop) {
            gio = Number(khop[1]);
            phut = Number(khop[2]);
            ngay = Number(khop[3]);
            thang = Number(khop[4]);
            nam = Number(khop[5]);
        } else {
            khop = chuoi.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
            if (!khop) return null;
            ngay = Number(khop[1]);
            thang = Number(khop[2]);
            nam = Number(khop[3]);
        }
        if (gio < 0 || gio > 23 || phut < 0 || phut > 59 || thang < 1 || thang > 12 || ngay < 1) {
            return null;
        }
        const so_ngay_thang_hai = (nam % 4 === 0 && (nam % 100 !== 0 || nam % 400 === 0)) ? 29 : 28;
        const ngay_toi_da = [31, so_ngay_thang_hai, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][thang - 1];
        if (ngay > ngay_toi_da) {
            return null;
        }
        return new Date(nam, thang - 1, ngay, gio, phut, 0, 0).getTime();
    }

    // Kiểm tra thông báo còn trong hạn số ngày hay không
    function con_trong_han_thong_bao(moc_thoi_gian, bay_gio = Date.now(), so_ngay = 7) {
        const moc_ms = phan_tich_thoi_diem_moc(moc_thoi_gian);
        if (moc_ms === null) return false;
        const hieu_ms = bay_gio - moc_ms;
        return hieu_ms <= so_ngay * 24 * 60 * 60 * 1000 && hieu_ms >= -24 * 60 * 60 * 1000;
    }

    // Tạo mã nhận diện theo mốc hoặc băm nội dung
    function lay_dau_nhan_dien(noi_dung, moc_thoi_gian) {
        if (moc_thoi_gian) return moc_thoi_gian;
        const sach = String(noi_dung || '').trim();
        if (!sach) return '';
        let ma_bam = 2166136261;
        for (let i = 0; i < sach.length; i++) {
            ma_bam ^= sach.charCodeAt(i);
            ma_bam = Math.imul(ma_bam, 16777619);
        }
        return `bam:${(ma_bam >>> 0).toString(16)}`;
    }

    // Bỏ dòng "Cập nhật: ..." thừa ở đầu bài
    function tach_phan_than_thong_bao(noi_dung) {
        const cac_dong = String(noi_dung || '').replace(/^\uFEFF/, '').split(/\r?\n/);
        let vi_tri_bat_dau = 0;
        while (vi_tri_bat_dau < cac_dong.length && !cac_dong[vi_tri_bat_dau].trim()) {
            vi_tri_bat_dau++;
        }
        if (vi_tri_bat_dau < cac_dong.length) {
            const dong_dau = cac_dong[vi_tri_bat_dau].trim();
            if (/^(?:>\s*)?(?:\*\*)?cập\s*nhật(?:\*\*)?\s*:/i.test(dong_dau) && trich_moc_cap_nhat(dong_dau)) {
                vi_tri_bat_dau++;
                while (vi_tri_bat_dau < cac_dong.length && !cac_dong[vi_tri_bat_dau].trim()) {
                    vi_tri_bat_dau++;
                }
            }
        }
        return cac_dong.slice(vi_tri_bat_dau).join('\n');
    }

    // Chèn inline Markdown an toàn bằng DOM API
    function chen_van_ban_noi_dong_dom(the_cha, van_ban) {
        const mau_noi_tuyen = /(`[^`]+`)|(\[([^\]]+)\]\((https?:\/\/[^\s)]+)\))|(\*\*([^*]+)\*\*)|(\*([^*\n]+)\*)/g;
        let vi_tri_cuoi = 0;
        let khop;

        while ((khop = mau_noi_tuyen.exec(van_ban)) !== null) {
            if (khop['index'] > vi_tri_cuoi) {
                the_cha.appendChild(document.createTextNode(van_ban.slice(vi_tri_cuoi, khop['index'])));
            }
            if (khop[1]) {
                const the_ma = document.createElement('code');
                the_ma.textContent = khop[1].slice(1, -1);
                the_cha.appendChild(the_ma);
            } else if (khop[2]) {
                const the_a = document.createElement('a');
                the_a.href = khop[4];
                the_a.target = '_blank';
                the_a.rel = 'noopener noreferrer';
                chen_van_ban_noi_dong_dom(the_a, khop[3]);
                the_cha.appendChild(the_a);
            } else if (khop[5]) {
                const the_dam = document.createElement('strong');
                the_dam.textContent = khop[6];
                the_cha.appendChild(the_dam);
            } else if (khop[7]) {
                const the_nghieng = document.createElement('em');
                the_nghieng.textContent = khop[8];
                the_cha.appendChild(the_nghieng);
            }
            vi_tri_cuoi = mau_noi_tuyen.lastIndex;
        }

        if (vi_tri_cuoi < van_ban.length) {
            the_cha.appendChild(document.createTextNode(van_ban.slice(vi_tri_cuoi)));
        }
    }

    // Chuyển Markdown sang DocumentFragment an toàn
    function tao_noi_dung_van_ban_dom(noi_dung_tho) {
        const manh_dom = document.createDocumentFragment();
        const than_bai = tach_phan_than_thong_bao(noi_dung_tho);
        if (!than_bai.trim()) {
            const p = document.createElement('p');
            p.className = 'stv-tb-empty';
            p.textContent = 'Hiện chưa có nội dung thông báo nào.';
            manh_dom.appendChild(p);
            return manh_dom;
        }

        const cac_dong = than_bai.split(/\r?\n/);
        let danh_sach_hien_tai = null;
        let loai_danh_sach = '';
        let bo_dem_doan = [];

        const xa_doan_van = () => {
            if (bo_dem_doan.length > 0) {
                const p = document.createElement('p');
                bo_dem_doan.forEach((dong_doan, chi_so) => {
                    if (chi_so > 0) p.appendChild(document.createElement('br'));
                    chen_van_ban_noi_dong_dom(p, dong_doan);
                });
                manh_dom.appendChild(p);
                bo_dem_doan = [];
            }
        };

        const dong_danh_sach = () => {
            if (danh_sach_hien_tai) {
                manh_dom.appendChild(danh_sach_hien_tai);
                danh_sach_hien_tai = null;
                loai_danh_sach = '';
            }
        };

        for (const dong_goc of cac_dong) {
            const dong = dong_goc.trim();
            if (!dong) {
                xa_doan_van();
                dong_danh_sach();
                continue;
            }

            if (/^(-{3,}|\*{3,})$/.test(dong)) {
                xa_doan_van();
                dong_danh_sach();
                manh_dom.appendChild(document.createElement('hr'));
                continue;
            }

            const khop_tieu_de = dong.match(/^(#{1,3})\s+(.+)$/);
            if (khop_tieu_de) {
                xa_doan_van();
                dong_danh_sach();
                const cap = khop_tieu_de[1].length;
                const ten_the = cap === 1 ? 'h3' : (cap === 2 ? 'h4' : 'h5');
                const the_tieu_de = document.createElement(ten_the);
                chen_van_ban_noi_dong_dom(the_tieu_de, khop_tieu_de[2]);
                manh_dom.appendChild(the_tieu_de);
                continue;
            }

            const khop_trich_dan = dong.match(/^>\s*(.+)$/);
            if (khop_trich_dan) {
                xa_doan_van();
                dong_danh_sach();
                const the_trich_dan = document.createElement('blockquote');
                chen_van_ban_noi_dong_dom(the_trich_dan, khop_trich_dan[1]);
                manh_dom.appendChild(the_trich_dan);
                continue;
            }

            const khop_danh_sach_cham = dong.match(/^[-*]\s+(.+)$/);
            if (khop_danh_sach_cham) {
                xa_doan_van();
                if (loai_danh_sach !== 'ul') {
                    dong_danh_sach();
                    danh_sach_hien_tai = document.createElement('ul');
                    loai_danh_sach = 'ul';
                }
                const li = document.createElement('li');
                chen_van_ban_noi_dong_dom(li, khop_danh_sach_cham[1]);
                danh_sach_hien_tai.appendChild(li);
                continue;
            }

            const khop_danh_sach_so = dong.match(/^\d+\.\s+(.+)$/);
            if (khop_danh_sach_so) {
                xa_doan_van();
                if (loai_danh_sach !== 'ol') {
                    dong_danh_sach();
                    danh_sach_hien_tai = document.createElement('ol');
                    loai_danh_sach = 'ol';
                }
                const li = document.createElement('li');
                chen_van_ban_noi_dong_dom(li, khop_danh_sach_so[1]);
                danh_sach_hien_tai.appendChild(li);
                continue;
            }

            dong_danh_sach();
            bo_dem_doan.push(dong);
        }

        xa_doan_van();
        dong_danh_sach();
        return manh_dom;
    }

    // === CSS và Lightbox thông báo ===

    // Lấy bộ biến màu chủ đề kèm dự phòng mặc định
    function lay_bo_mau_chu_de(che_do) {
        const bo_quan_ly = globalThis.doc_truyen_stv_chu_de;
        if (bo_quan_ly && typeof bo_quan_ly.lay_bo_mau === 'function') {
            return bo_quan_ly.lay_bo_mau(che_do).bien;
        }
        if (che_do === 'light' || che_do === 'sang') {
            return {
                '--nen': '#eef2f8', '--be-mat': '#ffffff', '--be-mat-phu': '#e5ebf5',
                '--vien': 'rgba(30, 58, 138, 0.12)', '--van-ban': '#172033',
                '--van-ban-da-tat-tieng': '#4f5d75', '--van-ban-phu': '#64748b',
                '--mau-nhan-chinh': '#2451b8', '--mau-nhan-chu': '#1e40af',
                '--mau-nhan-vien': 'rgba(36, 81, 184, 0.30)',
                '--mau-nhan-nen-nhe': 'rgba(36, 81, 184, 0.10)',
                '--mau-nhan-bong': 'rgba(30, 58, 138, 0.18)'
            };
        }
        return {
            '--nen': '#1c1c1e', '--be-mat': '#25262a', '--be-mat-phu': '#2f3136',
            '--vien': 'rgba(255, 255, 255, 0.09)', '--van-ban': '#e8eaed',
            '--van-ban-da-tat-tieng': '#9499a6', '--van-ban-phu': '#a3a8b3',
            '--mau-nhan-chinh': '#3b82f6', '--mau-nhan-chu': '#6ea8fe',
            '--mau-nhan-vien': 'rgba(96, 165, 250, 0.35)',
            '--mau-nhan-nen-nhe': 'rgba(59, 130, 246, 0.14)',
            '--mau-nhan-bong': 'rgba(59, 130, 246, 0.22)'
        };
    }

    // Dựng chuỗi biến CSS theo chế độ sáng tối
    function tao_khai_bao_bien_chu_de(che_do) {
        const bo_mau = lay_bo_mau_chu_de(che_do);
        return Object.entries(bo_mau)
            .map(([ten_bien, gia_tri]) => `${ten_bien}: ${gia_tri};`)
            .join(' ');
    }

    // Tạo khung Shadow DOM đóng chứa CSS và modal
    function tao_khung_bong_modal(chu_de_hien_tai, noi_dung_css) {
        const khung_bong = document.createElement('div');
        // Đánh dấu khung hộp thoại đang mở
        khung_bong.setAttribute('data-stv-hop-thoai', '1');
        khung_bong.setAttribute('data-chu-de', chu_de_hien_tai);
        khung_bong.style.cssText = 'all: initial; position: fixed; inset: 0; z-index: 2147483647; display: block;';
        const goc_bong = khung_bong.attachShadow({ mode: 'closed' });
        const the_phong_cach = document.createElement('style');
        the_phong_cach.textContent = noi_dung_css;
        goc_bong.appendChild(the_phong_cach);
        return { khung_bong, goc_bong };
    }

    // Tạo CSS vỏ hộp thoại dùng chung hai modal
    function tao_css_vo_hop_thoai(cau_hinh) {
        const id_khung = cau_hinh.id_man_chan;
        const tien_to = cau_hinh.tien_to;
        const bo_chon_bo_sung = cau_hinh.bo_chon_focus_bo_sung
            ? `,\n            #${id_khung} ${cau_hinh.bo_chon_focus_bo_sung}`
            : '';
        return `
            :host {
                all: initial;
                display: block;
                position: fixed;
                inset: 0;
                z-index: 2147483647;
                --co-chu-tieu-de: 15px;
                --co-chu-co-ban: 13px;
                --co-chu-phu: 11px;
                ${tao_khai_bao_bien_chu_de('dark')}
            }
            :host([data-chu-de="light"]) {
                ${tao_khai_bao_bien_chu_de('light')}
            }
            #${id_khung} {
                --co-chu-tieu-de: 15px;
                --co-chu-co-ban: 13px;
                --co-chu-phu: 11px;
                ${tao_khai_bao_bien_chu_de('dark')}
                position: fixed; inset: 0; z-index: 2147483647;
                display: flex; align-items: center; justify-content: center;
                padding: 24px; box-sizing: border-box;
                overscroll-behavior: contain;
                opacity: 0; transition: opacity 0.14s ease;
                font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
                background: rgba(10, 12, 18, 0.72);
                text-align: left;
                line-height: 1.45;
            }
            #${id_khung}[data-chu-de="light"] {
                ${tao_khai_bao_bien_chu_de('light')}
                background: rgba(15, 23, 42, 0.54);
            }
            #${id_khung} * {
                box-sizing: border-box;
            }
            #${id_khung} .${tien_to}-hop-thoai {
                width: min(${cau_hinh.chieu_rong_px}px, 92vw); max-height: 88vh;
                display: flex; flex-direction: column; overflow: hidden;
                border-radius: 16px;
                contain: layout style paint;
                transform: scale(0.97);
                transition: transform 0.14s ease-out;
                background: var(--nen);
                color: var(--van-ban);
                border: 1.5px solid var(--mau-nhan-vien);
                box-shadow: 0 12px 32px rgba(0, 0, 0, 0.45);
            }
            #${id_khung}[data-chu-de="light"] .${tien_to}-hop-thoai {
                background: var(--be-mat);
                color: var(--van-ban);
                border: 1px solid var(--vien);
                box-shadow: 0 12px 28px rgba(15, 23, 42, 0.2);
            }
            #${id_khung} .${tien_to}-dau-trang {
                padding: 14px 20px;
                display: flex; align-items: center; justify-content: space-between;
                gap: 16px; flex-shrink: 0;
                border-bottom: 1px solid var(--vien);
                background: var(--be-mat);
            }
            #${id_khung}[data-chu-de="light"] .${tien_to}-dau-trang {
                border-bottom: 1px solid var(--vien);
                background: var(--be-mat);
            }
            #${id_khung} .${tien_to}-tieu-de-boc {
                display: flex; align-items: center; gap: 10px; min-width: 0;
            }
            #${id_khung} .${tien_to}-tieu-de-boc svg {
                flex-shrink: 0; stroke: var(--mau-nhan-chu);
            }
            #${id_khung}[data-chu-de="light"] .${tien_to}-tieu-de-boc svg {
                stroke: var(--mau-nhan-chinh);
            }
            #${id_khung} .${tien_to}-tieu-de-cot {
                display: flex; flex-direction: column; gap: 2px; min-width: 0;
            }
            #${id_khung} .${tien_to}-tieu-de {
                font-size: var(--co-chu-tieu-de); font-weight: 700; line-height: 1.25;
                color: var(--van-ban); margin: 0;
            }
            #${id_khung}[data-chu-de="light"] .${tien_to}-tieu-de {
                color: var(--van-ban);
            }
            #${id_khung} .${tien_to}-hop-thoai:focus:not(:focus-visible),
            #${id_khung} button:focus:not(:focus-visible),
            #${id_khung} a:focus:not(:focus-visible),
            #${id_khung} input:focus:not(:focus-visible),
            #${id_khung} select:focus:not(:focus-visible),
            #${id_khung} textarea:focus:not(:focus-visible),
            #${id_khung} [role="button"]:focus:not(:focus-visible),
            #${id_khung} [tabindex]:focus:not(:focus-visible),
            #${id_khung} .${tien_to}-dong:focus:not(:focus-visible)${bo_chon_bo_sung} {
                outline: none !important;
                box-shadow: none !important;
            }
            #${id_khung} .${tien_to}-dong {
                width: 32px; height: 32px; min-width: 0; min-height: 0;
                border-radius: 8px; cursor: pointer;
                display: inline-flex; align-items: center; justify-content: center;
                padding: 0; margin: 0; line-height: 0; font-size: 0; box-sizing: border-box;
                appearance: none; -webkit-appearance: none; overflow: visible;
                box-shadow: none;
                background: transparent;
                border: none;
                color: var(--van-ban-phu);
                transition: background-color 0.15s ease, color 0.15s ease, transform 0.15s ease;
                flex-shrink: 0;
            }
            #${id_khung} .${tien_to}-dong svg {
                width: 16px; height: 16px; min-width: 0; min-height: 0;
                margin: 0; padding: 0; display: block; flex-shrink: 0;
                pointer-events: none; overflow: visible;
            }
            #${id_khung} .${tien_to}-dong .${tien_to}-dong-hop {
                transform-origin: 12px 12px;
                transform-box: view-box;
                transition: transform 0.35s cubic-bezier(0.25, 1, 0.5, 1);
                will-change: transform;
            }
            #${id_khung}[data-chu-de="light"] .${tien_to}-dong {
                background: transparent;
                border: none;
                color: var(--van-ban-da-tat-tieng);
            }
            #${id_khung} .${tien_to}-dong:hover,
            #${id_khung} .${tien_to}-dong:focus-visible,
            #${id_khung}[data-chu-de="light"] .${tien_to}-dong:hover,
            #${id_khung}[data-chu-de="light"] .${tien_to}-dong:focus-visible {
                background: rgba(239, 68, 68, 0.16) !important;
                color: #ef4444 !important;
            }
            #${id_khung} .${tien_to}-dong:focus-visible {
                outline: none !important;
                box-shadow: 0 0 0 2px var(--mau-nhan-vien) !important;
            }
            #${id_khung}[data-chu-de="light"] .${tien_to}-dong:focus-visible {
                outline: none !important;
                box-shadow: 0 0 0 2px var(--mau-nhan-vien) !important;
            }
            #${id_khung} .${tien_to}-dong:hover .${tien_to}-dong-hop,
            #${id_khung} .${tien_to}-dong:focus-visible .${tien_to}-dong-hop {
                transform: rotate(90deg);
            }
            #${id_khung} .${tien_to}-dong:active {
                transform: scale(0.94);
            }
            #${id_khung} .${tien_to}-than {
                padding: ${cau_hinh.dem_than};
                overflow-y: auto; overscroll-behavior: contain;
                contain: content;
                flex: 1; min-height: 180px;
                ${cau_hinh.than_bo_sung}
                background: ${cau_hinh.nen_than_dark};
            }
            #${id_khung}[data-chu-de="light"] .${tien_to}-than {
                background: var(--nen);
                ${cau_hinh.than_light_bo_sung}
            }
            #${id_khung} .${tien_to}-than::-webkit-scrollbar {
                width: 7px;
            }
            #${id_khung} .${tien_to}-than::-webkit-scrollbar-track {
                background: transparent;
            }
            #${id_khung} .${tien_to}-than::-webkit-scrollbar-thumb {
                background: rgba(160, 156, 176, 0.35);
                border-radius: 99px;
            }
            #${id_khung} .${tien_to}-than::-webkit-scrollbar-thumb:hover {
                background: var(--mau-nhan-chinh);
            }
        `;
    }

    // Tạo CSS cho hộp thoại thông báo
    function tao_css_hop_anh() {
        const noi_dung_css = `
            ${tao_css_vo_hop_thoai({
                id_man_chan: id_hop_thoai,
                tien_to: 'stv-thong-bao',
                chieu_rong_px: 620,
                bo_chon_focus_bo_sung: '',
                dem_than: '20px 24px',
                than_bo_sung: '',
                nen_than_dark: 'rgba(0, 0, 0, 0.22)',
                than_light_bo_sung: 'padding: 16px;',
            })}
            #${id_hop_thoai} .stv-thong-bao-da-cap-nhat {
                font-size: var(--co-chu-phu); color: var(--van-ban-phu); line-height: 1.2;
            }
            #${id_hop_thoai}[data-chu-de="light"] .stv-thong-bao-da-cap-nhat {
                color: var(--van-ban-da-tat-tieng);
            }
            #${id_hop_thoai}[data-chu-de="light"] .stv-thong-bao-than .stv-thong-bao-noi-dung,
            #${id_hop_thoai}[data-chu-de="light"] .stv-thong-bao-than .stv-thong-bao-trang-thai {
                background: var(--be-mat);
                border: 1px solid var(--vien);
                border-radius: 10px;
                padding: 16px 18px;
                color: var(--van-ban);
            }

            #${id_hop_thoai} .stv-thong-bao-noi-dung {
                font-size: var(--co-chu-co-ban); line-height: 1.65; color: var(--van-ban);
                word-break: break-word;
            }
            #${id_hop_thoai}[data-chu-de="light"] .stv-thong-bao-noi-dung {
                color: var(--van-ban);
            }
            #${id_hop_thoai} .stv-thong-bao-noi-dung h3 {
                font-size: var(--co-chu-tieu-de); font-weight: 700; color: var(--mau-nhan-chu);
                margin: 0 0 12px; padding: 0; line-height: 1.35;
            }
            #${id_hop_thoai}[data-chu-de="light"] .stv-thong-bao-noi-dung h3 {
                color: var(--mau-nhan-chu);
            }
            #${id_hop_thoai} .stv-thong-bao-noi-dung h4 {
                font-size: var(--co-chu-co-ban); font-weight: 700; color: var(--van-ban);
                margin: 16px 0 8px; padding: 0; line-height: 1.35;
            }
            #${id_hop_thoai}[data-chu-de="light"] .stv-thong-bao-noi-dung h4 {
                color: var(--van-ban);
            }
            #${id_hop_thoai} .stv-thong-bao-noi-dung h5 {
                font-size: var(--co-chu-co-ban); font-weight: 600;
                margin: 12px 0 6px; padding: 0; line-height: 1.35;
            }
            #${id_hop_thoai} .stv-thong-bao-noi-dung p {
                margin: 0 0 10px; padding: 0; color: inherit;
            }
            #${id_hop_thoai} .stv-thong-bao-noi-dung p:last-child,
            #${id_hop_thoai} .stv-thong-bao-noi-dung ul:last-child,
            #${id_hop_thoai} .stv-thong-bao-noi-dung ol:last-child {
                margin-bottom: 0;
            }
            /* === Danh sách, trích dẫn và liên kết === */
            #${id_hop_thoai} .stv-thong-bao-noi-dung ul,
            #${id_hop_thoai} .stv-thong-bao-noi-dung ol {
                margin: 0 0 10px; padding-left: 22px;
            }
            #${id_hop_thoai} .stv-thong-bao-noi-dung ul {
                list-style: disc;
            }
            #${id_hop_thoai} .stv-thong-bao-noi-dung ol {
                list-style: decimal;
            }
            #${id_hop_thoai} .stv-thong-bao-noi-dung li {
                margin-bottom: 5px;
            }
            #${id_hop_thoai} .stv-thong-bao-noi-dung blockquote {
                margin: 12px 0; padding: 8px 14px;
                border-left: 3px solid var(--mau-nhan-chinh);
                background: var(--mau-nhan-nen-nhe);
                border-radius: 0 8px 8px 0;
                color: var(--van-ban-phu); font-size: var(--co-chu-phu);
            }
            #${id_hop_thoai}[data-chu-de="light"] .stv-thong-bao-noi-dung blockquote {
                border-left-color: var(--mau-nhan-chinh);
                background: var(--be-mat-phu);
                color: var(--van-ban-da-tat-tieng);
            }
            #${id_hop_thoai} .stv-thong-bao-noi-dung hr {
                border: none; border-top: 1px dashed var(--vien);
                margin: 14px 0;
            }
            #${id_hop_thoai}[data-chu-de="light"] .stv-thong-bao-noi-dung hr {
                border-top-color: var(--vien);
            }
            #${id_hop_thoai} .stv-thong-bao-noi-dung code {
                font-family: Consolas, Monaco, monospace; font-size: var(--co-chu-phu);
                padding: 1px 6px; border-radius: 5px;
                background: rgba(255, 255, 255, 0.08);
                border: 1px solid var(--vien);
                color: var(--mau-nhan-chu);
            }
            #${id_hop_thoai}[data-chu-de="light"] .stv-thong-bao-noi-dung code {
                background: var(--be-mat-phu);
                border-color: var(--vien);
                color: var(--mau-nhan-chu);
            }
            #${id_hop_thoai} .stv-thong-bao-noi-dung a,
            #${id_hop_thoai} .stv-thong-bao-trang-thai a {
                color: var(--mau-nhan-chu); text-decoration: underline; text-underline-offset: 2px;
            }
            #${id_hop_thoai}[data-chu-de="light"] .stv-thong-bao-noi-dung a,
            #${id_hop_thoai}[data-chu-de="light"] .stv-thong-bao-trang-thai a {
                color: var(--mau-nhan-chu);
            }
            #${id_hop_thoai} .stv-thong-bao-trang-thai {
                font-size: var(--co-chu-co-ban); line-height: 1.6; color: var(--van-ban-phu);
                text-align: center; padding: 26px 12px;
            }
            #${id_hop_thoai}[data-chu-de="light"] .stv-thong-bao-trang-thai {
                color: var(--van-ban-da-tat-tieng);
            }
            #${id_hop_thoai} .stv-thong-bao-trang-thai p {
                margin: 0 0 8px;
            }

            #${id_hop_thoai} .stv-thong-bao-chan-trang {
                padding: 14px 20px; flex-shrink: 0;
                display: flex; align-items: center; justify-content: space-between;
                gap: 14px;
                border-top: 1px solid var(--vien);
                background: var(--be-mat);
            }
            #${id_hop_thoai}[data-chu-de="light"] .stv-thong-bao-chan-trang {
                border-top: 1px solid var(--vien);
                background: var(--be-mat);
            }

            #${id_hop_thoai} .stv-thong-bao-cong-tac-boc {
                display: inline-flex; align-items: center; gap: 9px;
                font-size: var(--co-chu-co-ban); font-weight: 500; color: var(--van-ban-phu);
                cursor: pointer; user-select: none; margin: 0;
            }
            #${id_hop_thoai}[data-chu-de="light"] .stv-thong-bao-cong-tac-boc {
                color: var(--van-ban-da-tat-tieng);
            }
            #${id_hop_thoai} .stv-thong-bao-chuyen {
                position: relative; display: inline-block;
                width: 32px; height: 18px; flex-shrink: 0;
            }
            #${id_hop_thoai} .stv-thong-bao-chuyen input {
                opacity: 0; width: 0; height: 0; position: absolute; pointer-events: none; margin: 0;
            }
            #${id_hop_thoai} .stv-thong-bao-thanh-truot {
                position: absolute; inset: 0; border-radius: 99px;
                background: var(--be-mat-phu); border: 1px solid var(--vien);
                transition: background-color 0.16s ease, border-color 0.16s ease;
            }
            #${id_hop_thoai} .stv-thong-bao-thanh-truot::before {
                content: ''; position: absolute; width: 12px; height: 12px;
                left: 2px; top: 2px; border-radius: 50%; background: var(--van-ban-phu);
                transition: transform 0.16s ease, background-color 0.16s ease;
            }
            #${id_hop_thoai} .stv-thong-bao-chuyen input:focus-visible + .stv-thong-bao-thanh-truot {
                outline: none;
                box-shadow: 0 0 0 2px var(--be-mat), 0 0 0 4px var(--mau-nhan-chinh);
            }
            #${id_hop_thoai} .stv-thong-bao-chuyen input:checked + .stv-thong-bao-thanh-truot {
                background: var(--mau-nhan-chinh);
                border-color: var(--mau-nhan-chinh);
            }
            #${id_hop_thoai} .stv-thong-bao-chuyen input:checked + .stv-thong-bao-thanh-truot::before {
                transform: translateX(14px); background: #ffffff;
            }
            #${id_hop_thoai}[data-chu-de="light"] .stv-thong-bao-thanh-truot {
                background: #e2e8f0; border-color: #94a3b8;
            }
            #${id_hop_thoai}[data-chu-de="light"] .stv-thong-bao-thanh-truot::before {
                background: #475569;
            }
            #${id_hop_thoai}[data-chu-de="light"] .stv-thong-bao-chuyen input:checked + .stv-thong-bao-thanh-truot {
                background: var(--mau-nhan-chinh); border-color: var(--mau-nhan-chinh);
            }
            #${id_hop_thoai}[data-chu-de="light"] .stv-thong-bao-chuyen input:checked + .stv-thong-bao-thanh-truot::before {
                background: #ffffff;
            }
        `;
        return noi_dung_css;
    }

    // Dựng thân Lightbox cho nội dung, tải và lỗi
    function do_noi_dung_hop_anh(khung_than, nhan_cap_nhat, noi_dung_tho, moc_cap_nhat, dang_tai) {
        const chu_ky_moi = `${moc_cap_nhat || ''}|${dang_tai ? '1' : '0'}|${noi_dung_tho || ''}`;
        if (khung_than.dataset.chu_ky === chu_ky_moi) return;
        khung_than.dataset.chu_ky = chu_ky_moi;

        if (nhan_cap_nhat) {
            if (moc_cap_nhat) {
                nhan_cap_nhat.textContent = `Cập nhật: ${moc_cap_nhat}`;
                nhan_cap_nhat.style.display = 'block';
            } else {
                nhan_cap_nhat.textContent = '';
                nhan_cap_nhat.style.display = 'none';
            }
        }

        khung_than.textContent = '';
        if (noi_dung_tho && noi_dung_tho.trim()) {
            let hop_noi_dung_thong_bao;
            if (noi_dung_tho === noi_dung_cache && khung_noi_dung_cache) {
                hop_noi_dung_thong_bao = khung_noi_dung_cache.cloneNode(true);
            } else {
                hop_noi_dung_thong_bao = document.createElement('div');
                hop_noi_dung_thong_bao.className = 'stv-thong-bao-noi-dung';
                hop_noi_dung_thong_bao.appendChild(tao_noi_dung_van_ban_dom(noi_dung_tho));
                noi_dung_cache = noi_dung_tho;
                khung_noi_dung_cache = hop_noi_dung_thong_bao.cloneNode(true);
            }
            khung_than.appendChild(hop_noi_dung_thong_bao);
        } else {
            const khung_trang_thai = document.createElement('div');
            khung_trang_thai.className = 'stv-thong-bao-trang-thai';
            if (dang_tai) {
                const p = document.createElement('p');
                p.textContent = 'Đang tải thông báo từ GitHub...';
                khung_trang_thai.appendChild(p);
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
                khung_trang_thai.appendChild(phan_mot);
                khung_trang_thai.appendChild(phan_hai);
            }
            khung_than.appendChild(khung_trang_thai);
        }
        khung_than.scrollTop = 0;
    }

    // Dọn các modal STV đang mở trước khi dựng modal mới
    function dong_hop_thoai_hien_tai() {
        if (typeof ham_huy_dang_mo === 'function') {
            ham_huy_dang_mo();
            ham_huy_dang_mo = null;
        }
        if (khung_bong_dang_mo) {
            khung_bong_dang_mo.remove();
            khung_bong_dang_mo = null;
        }
        for (const ma_cu of [id_hop_thoai, id_hop_thoai_luu_tru, 'stv-thong-bao-lightbox-style', 'stv-phong-cach-luu-tru']) {
            const cu = document.getElementById(ma_cu);
            if (cu) {
                if (typeof cu.stv_huy_bo === 'function') cu.stv_huy_bo();
                cu.remove();
            }
        }
    }

    // Tạo CSS cho hộp thoại chi tiết lưu trữ
    function tao_css_luu_tru() {
        const noi_dung_css = `
            ${tao_css_vo_hop_thoai({
                id_man_chan: id_hop_thoai_luu_tru,
                tien_to: 'stv-luu-tru',
                chieu_rong_px: 680,
                bo_chon_focus_bo_sung: '.stv-nut-xo-truyen:focus:not(:focus-visible)',
                dem_than: '16px 20px',
                than_bo_sung: 'display: flex; flex-direction: column; gap: 12px;',
                nen_than_dark: 'rgba(0, 0, 0, 0.22)',
                than_light_bo_sung: '',
            })}
            #${id_hop_thoai_luu_tru} .stv-luu-tru-tom-tat {
                font-size: var(--co-chu-phu); color: var(--van-ban-phu); line-height: 1.25;
            }
            #${id_hop_thoai_luu_tru}[data-chu-de="light"] .stv-luu-tru-tom-tat {
                color: var(--van-ban-da-tat-tieng);
            }
            #${id_hop_thoai_luu_tru} .stv-luu-tru-mo-dau {
                font-size: var(--co-chu-phu); color: var(--van-ban-phu); line-height: 1.4;
            }
            #${id_hop_thoai_luu_tru}[data-chu-de="light"] .stv-luu-tru-mo-dau {
                color: var(--van-ban-da-tat-tieng);
            }
            #${id_hop_thoai_luu_tru} .stv-luu-tru-nhom {
                display: flex; flex-direction: column; gap: 8px;
                padding: 12px 14px; border-radius: 12px;
                background: var(--be-mat);
                border: 1px solid var(--vien);
            }
            #${id_hop_thoai_luu_tru}[data-chu-de="light"] .stv-luu-tru-nhom {
                background: var(--be-mat);
                border-color: var(--vien);
            }
            #${id_hop_thoai_luu_tru} .stv-luu-tru-nhom-dau {
                display: flex; align-items: flex-start; justify-content: space-between;
                gap: 12px; padding-bottom: 8px;
                border-bottom: 1px dashed rgba(148, 163, 184, 0.22);
            }
            #${id_hop_thoai_luu_tru} .stv-luu-tru-nhom-thong-tin {
                display: flex; flex-direction: column; gap: 2px; min-width: 0; flex: 1;
            }
            #${id_hop_thoai_luu_tru} .stv-luu-tru-nhom-ten {
                font-size: var(--co-chu-co-ban); font-weight: 700; color: var(--van-ban); line-height: 1.3;
            }
            #${id_hop_thoai_luu_tru}[data-chu-de="light"] .stv-luu-tru-nhom-ten {
                color: var(--van-ban);
            }
            #${id_hop_thoai_luu_tru} .stv-luu-tru-nhom-mo-ta {
                font-size: var(--co-chu-phu); color: var(--van-ban-phu); line-height: 1.35; overflow-wrap: anywhere;
            }
            #${id_hop_thoai_luu_tru}[data-chu-de="light"] .stv-luu-tru-nhom-mo-ta {
                color: var(--van-ban-da-tat-tieng);
            }
            #${id_hop_thoai_luu_tru} .stv-luu-tru-nhom-kich-thuoc {
                font-size: var(--co-chu-phu); font-weight: 700; color: var(--mau-nhan-chu);
                white-space: nowrap; font-variant-numeric: tabular-nums; flex-shrink: 0;
            }
            #${id_hop_thoai_luu_tru}[data-chu-de="light"] .stv-luu-tru-nhom-kich-thuoc {
                color: var(--mau-nhan-chu);
            }
            #${id_hop_thoai_luu_tru} .stv-luu-tru-cac-khoa {
                display: flex; flex-direction: column; gap: 6px;
            }
            #${id_hop_thoai_luu_tru} .stv-luu-tru-muc {
                display: flex; flex-direction: column; gap: 3px;
                padding: 8px 10px; border-radius: 8px;
                background: var(--be-mat-phu);
                border: 1px solid var(--vien);
            }
            #${id_hop_thoai_luu_tru}[data-chu-de="light"] .stv-luu-tru-muc {
                background: var(--be-mat-phu);
                border-color: var(--vien);
            }
            #${id_hop_thoai_luu_tru} .stv-luu-tru-muc-tren {
                display: flex; align-items: baseline; justify-content: space-between; gap: 10px;
            }
            #${id_hop_thoai_luu_tru} .stv-luu-tru-muc-ten {
                font-size: var(--co-chu-co-ban); font-weight: 600; color: var(--van-ban); min-width: 0;
            }
            #${id_hop_thoai_luu_tru}[data-chu-de="light"] .stv-luu-tru-muc-ten {
                color: var(--van-ban);
            }
            #${id_hop_thoai_luu_tru} .stv-luu-tru-muc-kich-thuoc {
                font-size: var(--co-chu-phu); font-weight: 600; color: var(--mau-nhan-chu);
                white-space: nowrap; font-variant-numeric: tabular-nums; flex-shrink: 0;
            }
            #${id_hop_thoai_luu_tru}[data-chu-de="light"] .stv-luu-tru-muc-kich-thuoc {
                color: var(--mau-nhan-chu);
            }
            #${id_hop_thoai_luu_tru} .stv-luu-tru-muc-kich-thuoc.stv-dung-luong-mac-dinh {
                color: var(--van-ban-da-tat-tieng); font-weight: 500;
            }
            #${id_hop_thoai_luu_tru}[data-chu-de="light"] .stv-luu-tru-muc-kich-thuoc.stv-dung-luong-mac-dinh {
                color: var(--van-ban-phu);
            }
            #${id_hop_thoai_luu_tru} .stv-luu-tru-muc-gia-tri {
                font-size: var(--co-chu-phu); color: var(--van-ban-phu); line-height: 1.4; overflow-wrap: anywhere;
            }
            #${id_hop_thoai_luu_tru}[data-chu-de="light"] .stv-luu-tru-muc-gia-tri {
                color: var(--van-ban-da-tat-tieng);
            }
            #${id_hop_thoai_luu_tru} .stv-muc-xo-truyen {
                padding: 0; overflow: hidden;
            }
            #${id_hop_thoai_luu_tru} .stv-nut-xo-truyen {
                width: 100%; padding: 9px 11px; margin: 0;
                border: none; outline: none; box-shadow: none;
                border-radius: 8px;
                appearance: none; -webkit-appearance: none;
                background: transparent; color: inherit; font: inherit;
                text-align: left; cursor: pointer;
                display: flex; flex-direction: column; gap: 3px;
                transition: background-color 0.15s ease;
            }
            #${id_hop_thoai_luu_tru} .stv-muc-xo-truyen.dang-mo .stv-nut-xo-truyen {
                border-radius: 8px 8px 0 0;
            }
            #${id_hop_thoai_luu_tru} .stv-nut-xo-truyen:hover {
                background: rgba(255, 255, 255, 0.05);
            }
            #${id_hop_thoai_luu_tru} .stv-nut-xo-truyen:focus:not(:focus-visible),
            #${id_hop_thoai_luu_tru} .stv-nut-xo-truyen:active {
                border: none !important; outline: none !important; box-shadow: none !important;
            }
            #${id_hop_thoai_luu_tru} .stv-nut-xo-truyen:focus-visible {
                background: var(--mau-nhan-nen-nhe);
                outline: 2px solid var(--mau-nhan-chinh) !important;
                outline-offset: -2px;
                box-shadow: inset 0 0 0 2px var(--mau-nhan-vien) !important;
            }
            #${id_hop_thoai_luu_tru}[data-chu-de="light"] .stv-nut-xo-truyen:hover {
                background: rgba(15, 23, 42, 0.04);
            }
            #${id_hop_thoai_luu_tru} .stv-tieu-de-xo-truyen {
                display: inline-flex; align-items: center; gap: 7px; min-width: 0; flex: 1;
            }
            #${id_hop_thoai_luu_tru} .stv-mui-ten-xo-truyen {
                flex-shrink: 0; color: var(--van-ban-da-tat-tieng);
                transition: transform 0.18s ease, color 0.18s ease;
            }
            #${id_hop_thoai_luu_tru} .stv-muc-xo-truyen.dang-mo .stv-mui-ten-xo-truyen {
                transform: rotate(90deg); color: var(--mau-nhan-chu);
            }
            #${id_hop_thoai_luu_tru}[data-chu-de="light"] .stv-muc-xo-truyen.dang-mo .stv-mui-ten-xo-truyen {
                color: var(--mau-nhan-chu);
            }
            #${id_hop_thoai_luu_tru} .stv-khung-chi-tiet-truyen {
                padding: 8px 12px 10px 26px;
                border-top: 1px dashed rgba(148, 163, 184, 0.22);
                display: flex; flex-direction: column; gap: 5px;
                background: rgba(0, 0, 0, 0.18);
            }
            #${id_hop_thoai_luu_tru}[data-chu-de="light"] .stv-khung-chi-tiet-truyen {
                background: rgba(15, 23, 42, 0.03);
                border-top-color: var(--vien);
            }
            #${id_hop_thoai_luu_tru} .stv-khung-chi-tiet-truyen[hidden] {
                display: none;
            }
            #${id_hop_thoai_luu_tru} .stv-dong-chi-tiet-truyen {
                font-size: var(--co-chu-phu); line-height: 1.45; color: var(--van-ban-phu); overflow-wrap: anywhere;
            }
            #${id_hop_thoai_luu_tru}[data-chu-de="light"] .stv-dong-chi-tiet-truyen {
                color: var(--van-ban-da-tat-tieng);
            }
            #${id_hop_thoai_luu_tru} .stv-nhan-chi-tiet-truyen {
                font-weight: 600; color: var(--van-ban); margin-right: 5px;
            }
            #${id_hop_thoai_luu_tru}[data-chu-de="light"] .stv-nhan-chi-tiet-truyen {
                color: var(--van-ban);
            }
            #${id_hop_thoai_luu_tru} .stv-luu-tru-rong {
                font-size: var(--co-chu-phu); color: var(--van-ban-da-tat-tieng); font-style: italic; line-height: 1.35;
            }
        `;
        return noi_dung_css;
    }

    // Mở hộp thoại chi tiết lưu trữ phủ giữa màn hình web
    function mo_hop_thoai_luu_tru(tuy_chon) {
        const du_lieu = tuy_chon || {};
        dong_hop_thoai_hien_tai();

        const chu_de_hien_tai = du_lieu.chu_de === 'light' ? 'light' : 'dark';
        const { khung_bong, goc_bong } = tao_khung_bong_modal(chu_de_hien_tai, tao_css_luu_tru());
        const lop_phu = document.createElement('div');
        lop_phu.id = id_hop_thoai_luu_tru;
        lop_phu.setAttribute('data-chu-de', chu_de_hien_tai);
        lop_phu.setAttribute('role', 'dialog');
        lop_phu.setAttribute('aria-modal', 'true');

        const hop_thoai = document.createElement('div');
        hop_thoai.className = 'stv-luu-tru-hop-thoai';
        hop_thoai.tabIndex = -1;

        const phan_dau = document.createElement('div');
        phan_dau.className = 'stv-luu-tru-dau-trang';

        const khung_tieu_de = document.createElement('div');
        khung_tieu_de.className = 'stv-luu-tru-tieu-de-boc';
        khung_tieu_de.innerHTML = du_lieu.loai === 'dong_bo'
            ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></svg>'
            : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="8" x="2" y="14" rx="2"/><path d="M6 18h.01"/><path d="M10 18h.01"/></svg>';

        const cot_tieu_de = document.createElement('div');
        cot_tieu_de.className = 'stv-luu-tru-tieu-de-cot';
        const tieu_de = document.createElement('div');
        tieu_de.className = 'stv-luu-tru-tieu-de';
        tieu_de.textContent = du_lieu.tieu_de || 'Chi tiết lưu trữ';
        const tom_tat = document.createElement('div');
        tom_tat.className = 'stv-luu-tru-tom-tat';
        tom_tat.textContent = du_lieu.tom_tat || '';
        cot_tieu_de.appendChild(tieu_de);
        cot_tieu_de.appendChild(tom_tat);
        khung_tieu_de.appendChild(cot_tieu_de);
        phan_dau.appendChild(khung_tieu_de);

        const nut_dong_hop = document.createElement('button');
        nut_dong_hop.type = 'button';
        nut_dong_hop.className = 'stv-luu-tru-dong';
        nut_dong_hop.title = 'Đóng (ESC)';
        nut_dong_hop.setAttribute('aria-label', 'Đóng chi tiết lưu trữ');
        nut_dong_hop.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g class="stv-luu-tru-dong-hop"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></g></svg>';
        phan_dau.appendChild(nut_dong_hop);
        hop_thoai.appendChild(phan_dau);

        const phan_than = document.createElement('div');
        phan_than.className = 'stv-luu-tru-than';

        if (du_lieu.mo_ta_chung) {
            const mo_ta_dau = document.createElement('div');
            mo_ta_dau.className = 'stv-luu-tru-mo-dau';
            mo_ta_dau.textContent = du_lieu.mo_ta_chung;
            phan_than.appendChild(mo_ta_dau);
        }

        const cac_nhom = Array.isArray(du_lieu.cac_nhom) ? du_lieu.cac_nhom : [];
        if (cac_nhom.length === 0) {
            const trong = document.createElement('div');
            trong.className = 'stv-luu-tru-rong';
            trong.textContent = 'Chưa có khóa nào được lưu (đang dùng giá trị mặc định).';
            phan_than.appendChild(trong);
        } else {
            for (const nhom of cac_nhom) {
                const the_nhom = document.createElement('div');
                the_nhom.className = 'stv-luu-tru-nhom';

                const dau_nhom = document.createElement('div');
                dau_nhom.className = 'stv-luu-tru-nhom-dau';

                const thong_tin_nhom = document.createElement('div');
                thong_tin_nhom.className = 'stv-luu-tru-nhom-thong-tin';

                const ten_nhom = document.createElement('div');
                ten_nhom.className = 'stv-luu-tru-nhom-ten';
                ten_nhom.textContent = nhom.ten || '';
                thong_tin_nhom.appendChild(ten_nhom);

                if (nhom.mo_ta && !nhom.an_mo_ta_hop) {
                    const mo_ta_nhom = document.createElement('div');
                    mo_ta_nhom.className = 'stv-luu-tru-nhom-mo-ta';
                    mo_ta_nhom.textContent = nhom.mo_ta;
                    thong_tin_nhom.appendChild(mo_ta_nhom);
                }

                const dung_luong_nhom = document.createElement('div');
                dung_luong_nhom.className = 'stv-luu-tru-nhom-kich-thuoc';
                dung_luong_nhom.textContent = nhom.dung_luong_chu || '0 B';

                dau_nhom.appendChild(thong_tin_nhom);
                dau_nhom.appendChild(dung_luong_nhom);
                the_nhom.appendChild(dau_nhom);

                const cac_muc = Array.isArray(nhom.cac_muc) ? nhom.cac_muc : [];
                if (cac_muc.length === 0) {
                    const ghi_chu = document.createElement('div');
                    ghi_chu.className = 'stv-luu-tru-rong';
                    ghi_chu.textContent = 'Mặc định · 0 B';
                    the_nhom.appendChild(ghi_chu);
                } else {
                    const danh_sach_khoa = document.createElement('div');
                    danh_sach_khoa.className = 'stv-luu-tru-cac-khoa';
                    for (const muc of cac_muc) {
                        const the_muc = document.createElement('div');
                        the_muc.className = 'stv-luu-tru-muc';

                        if (muc.kieu === 'truyen_xo' && Array.isArray(muc.chi_tiet)) {
                            the_muc.classList.add('stv-muc-xo-truyen');

                            const nut_xo = document.createElement('button');
                            nut_xo.type = 'button';
                            nut_xo.className = 'stv-nut-xo-truyen';
                            nut_xo.setAttribute('aria-expanded', 'false');

                            const dong_tren = document.createElement('div');
                            dong_tren.className = 'stv-luu-tru-muc-tren';

                            const khung_ten = document.createElement('div');
                            khung_ten.className = 'stv-tieu-de-xo-truyen';
                            khung_ten.innerHTML = '<svg class="stv-mui-ten-xo-truyen" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>';

                            const ten_muc = document.createElement('span');
                            ten_muc.className = 'stv-luu-tru-muc-ten';
                            ten_muc.textContent = muc.ten || '';
                            khung_ten.appendChild(ten_muc);

                            const kich_thuoc = document.createElement('span');
                            kich_thuoc.className = 'stv-luu-tru-muc-kich-thuoc';
                            kich_thuoc.textContent = muc.dung_luong_chu || '0 B';

                            dong_tren.appendChild(khung_ten);
                            dong_tren.appendChild(kich_thuoc);
                            nut_xo.appendChild(dong_tren);

                            if (muc.tom_tat) {
                                const gia_tri = document.createElement('div');
                                gia_tri.className = 'stv-luu-tru-muc-gia-tri';
                                gia_tri.textContent = muc.tom_tat;
                                nut_xo.appendChild(gia_tri);
                            }

                            const khung_chi_tiet = document.createElement('div');
                            khung_chi_tiet.className = 'stv-khung-chi-tiet-truyen';
                            khung_chi_tiet.hidden = true;

                            for (const dong_chi_tiet of muc.chi_tiet) {
                                const dong = document.createElement('div');
                                dong.className = 'stv-dong-chi-tiet-truyen';
                                const nhan = document.createElement('span');
                                nhan.className = 'stv-nhan-chi-tiet-truyen';
                                nhan.textContent = `${dong_chi_tiet.nhan}:`;
                                dong.appendChild(nhan);
                                dong.appendChild(document.createTextNode(String(dong_chi_tiet.gia_tri || '')));
                                khung_chi_tiet.appendChild(dong);
                            }

                            nut_xo.addEventListener('click', () => {
                                const mo_ra = khung_chi_tiet.hidden;
                                khung_chi_tiet.hidden = !mo_ra;
                                the_muc.classList.toggle('dang-mo', mo_ra);
                                nut_xo.setAttribute('aria-expanded', mo_ra ? 'true' : 'false');
                            });

                            the_muc.appendChild(nut_xo);
                            the_muc.appendChild(khung_chi_tiet);
                            danh_sach_khoa.appendChild(the_muc);
                            continue;
                        }

                        const dong_tren = document.createElement('div');
                        dong_tren.className = 'stv-luu-tru-muc-tren';
                        const ten_muc = document.createElement('span');
                        ten_muc.className = 'stv-luu-tru-muc-ten';
                        ten_muc.textContent = muc.ten || '';
                        const kich_thuoc = document.createElement('span');
                        kich_thuoc.className = 'stv-luu-tru-muc-kich-thuoc';
                        if (muc.mac_dinh) kich_thuoc.classList.add('stv-dung-luong-mac-dinh');
                        kich_thuoc.textContent = muc.dung_luong_chu || '0 B';
                        dong_tren.appendChild(ten_muc);
                        dong_tren.appendChild(kich_thuoc);
                        the_muc.appendChild(dong_tren);

                        if (muc.tom_tat) {
                            const gia_tri = document.createElement('div');
                            gia_tri.className = 'stv-luu-tru-muc-gia-tri';
                            gia_tri.textContent = muc.tom_tat;
                            the_muc.appendChild(gia_tri);
                        }

                        danh_sach_khoa.appendChild(the_muc);
                    }
                    the_nhom.appendChild(danh_sach_khoa);
                }

                phan_than.appendChild(the_nhom);
            }
        }
        hop_thoai.appendChild(phan_than);

        lop_phu.appendChild(hop_thoai);
        goc_bong.appendChild(lop_phu);
        const noi_gan = document.body || document.documentElement;
        if (noi_gan) noi_gan.appendChild(khung_bong);

        const lang_nghe_chu_de = (thay_doi, vung_chon) => {
            if (vung_chon === (chrome.storage?.sync ? 'sync' : 'local') && thay_doi.giao_dien_chu_de) {
                const gia_tri_muc = thay_doi.giao_dien_chu_de.newValue;
                const chu_de_moi = (gia_tri_muc === 'light' || gia_tri_muc === 'sang' || gia_tri_muc === 1 || gia_tri_muc === '1')
                    ? 'light'
                    : ((gia_tri_muc === 'dark' || gia_tri_muc === 'toi' || gia_tri_muc === 0 || gia_tri_muc === '0')
                        ? 'dark'
                        : (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'));
                khung_bong.setAttribute('data-chu-de', chu_de_moi);
                lop_phu.setAttribute('data-chu-de', chu_de_moi);
            }
        };
        try {
            if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.onChanged) {
                chrome.storage.onChanged.addListener(lang_nghe_chu_de);
            }
        } catch (bo_qua) {}

        let da_dong = false;
        let dong_ho_xoa = null;
        let khung_hinh_mo = null;
        const huy_lang_nghe = () => {
            if (khung_hinh_mo) {
                cancelAnimationFrame(khung_hinh_mo);
                khung_hinh_mo = null;
            }
            if (dong_ho_xoa) {
                clearTimeout(dong_ho_xoa);
                dong_ho_xoa = null;
            }
            document.removeEventListener('keydown', xu_ly_phim);
            try {
                if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.onChanged) {
                    chrome.storage.onChanged.removeListener(lang_nghe_chu_de);
                }
            } catch (bo_qua) {}
        };
        khung_bong_dang_mo = khung_bong;
        ham_huy_dang_mo = huy_lang_nghe;

        const dong_hop_thoai = () => {
            if (da_dong) return;
            da_dong = true;
            khung_bong.removeAttribute('data-stv-hop-thoai');
            lop_phu.style.opacity = '0';
            hop_thoai.style.transform = 'scale(0.97)';
            huy_lang_nghe();
            dong_ho_xoa = setTimeout(() => {
                if (khung_bong_dang_mo === khung_bong) {
                    khung_bong_dang_mo = null;
                    ham_huy_dang_mo = null;
                }
                khung_bong.remove();
            }, 150);
        };

        const xu_ly_phim = (su_kien) => {
            if (su_kien.key === 'Escape') {
                su_kien.preventDefault();
                dong_hop_thoai();
            }
        };
        document.addEventListener('keydown', xu_ly_phim);
        lop_phu.addEventListener('click', (su_kien) => {
            if (su_kien.target === lop_phu) dong_hop_thoai();
        });
        nut_dong_hop.addEventListener('click', dong_hop_thoai);

        khung_hinh_mo = requestAnimationFrame(() => {
            khung_hinh_mo = null;
            lop_phu.style.opacity = '1';
            hop_thoai.style.transform = 'scale(1)';
            hop_thoai.focus({ preventScroll: true });
        });
    }

    // Mở Lightbox xem thông báo giữa màn hình
    function mo_hop_anh_thong_bao(tuy_chon) {
        const du_lieu = tuy_chon || {};
        dong_hop_thoai_hien_tai();

        const chu_de_hien_tai = du_lieu.chu_de === 'light' ? 'light' : 'dark';
        const { khung_bong, goc_bong } = tao_khung_bong_modal(chu_de_hien_tai, tao_css_hop_anh());
        const man_chan_nen = document.createElement('div');
        man_chan_nen.id = id_hop_thoai;
        man_chan_nen.setAttribute('data-chu-de', chu_de_hien_tai);
        man_chan_nen.setAttribute('role', 'dialog');
        man_chan_nen.setAttribute('aria-modal', 'true');

        const khung_hop_thoai = document.createElement('div');
        khung_hop_thoai.className = 'stv-thong-bao-hop-thoai';
        khung_hop_thoai.tabIndex = -1;

        // Phần đầu gồm chuông, tiêu đề, mốc và nút đóng
        const header = document.createElement('div');
        header.className = 'stv-thong-bao-dau-trang';

        const khung_tieu_de = document.createElement('div');
        khung_tieu_de.className = 'stv-thong-bao-tieu-de-boc';
        khung_tieu_de.innerHTML = `
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M10.268 21a2 2 0 0 0 3.464 0"/>
                <path d="M22 8c0-2.3-.8-4.3-2-6"/>
                <path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/>
                <path d="M4 2C2.8 3.7 2 5.7 2 8"/>
            </svg>
        `;

        const cot_tieu_de = document.createElement('div');
        cot_tieu_de.className = 'stv-thong-bao-tieu-de-cot';
        const tieu_de = document.createElement('div');
        tieu_de.className = 'stv-thong-bao-tieu-de';
        tieu_de.textContent = 'Thông báo';
        const nhan_cap_nhat = document.createElement('div');
        nhan_cap_nhat.className = 'stv-thong-bao-da-cap-nhat';
        cot_tieu_de.appendChild(tieu_de);
        cot_tieu_de.appendChild(nhan_cap_nhat);
        khung_tieu_de.appendChild(cot_tieu_de);
        header.appendChild(khung_tieu_de);

        const nut_dong_hop = document.createElement('button');
        nut_dong_hop.type = 'button';
        nut_dong_hop.className = 'stv-thong-bao-dong';
        nut_dong_hop.title = 'Đóng (ESC)';
        nut_dong_hop.setAttribute('aria-label', 'Đóng thông báo');
        nut_dong_hop.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><g class="stv-thong-bao-dong-hop"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></g></svg>';
        header.appendChild(nut_dong_hop);
        khung_hop_thoai.appendChild(header);

        // Thân cuộn chứa nội dung thông báo
        const body = document.createElement('div');
        body.className = 'stv-thong-bao-than';
        const noi_dung_ban_dau = du_lieu.noi_dung_tho || '';
        const moc_ban_dau = du_lieu.moc_cap_nhat || trich_moc_cap_nhat(noi_dung_ban_dau);
        do_noi_dung_hop_anh(body, nhan_cap_nhat, noi_dung_ban_dau, moc_ban_dau, !noi_dung_ban_dau);
        khung_hop_thoai.appendChild(body);

        // Chân hộp thoại gồm công tắc luôn hiện chuông
        const chan_trang = document.createElement('div');
        chan_trang.className = 'stv-thong-bao-chan-trang';

        const nhan_gat = document.createElement('label');
        nhan_gat.className = 'stv-thong-bao-cong-tac-boc';
        nhan_gat.title = 'Bật để luôn hiển thị nút chuông ở chân trang ngay cả khi không có thông báo mới';

        const bo_gat = document.createElement('span');
        bo_gat.className = 'stv-thong-bao-chuyen';
        const o_kiem = document.createElement('input');
        o_kiem.type = 'checkbox';
        o_kiem.checked = du_lieu.luon_hien_chuong !== false;
        const thanh_truot = document.createElement('span');
        thanh_truot.className = 'stv-thong-bao-thanh-truot';
        bo_gat.appendChild(o_kiem);
        bo_gat.appendChild(thanh_truot);

        const chu_gat = document.createElement('span');
        chu_gat.textContent = 'Luôn hiện chuông';
        nhan_gat.appendChild(bo_gat);
        nhan_gat.appendChild(chu_gat);
        chan_trang.appendChild(nhan_gat);

        khung_hop_thoai.appendChild(chan_trang);
        man_chan_nen.appendChild(khung_hop_thoai);
        goc_bong.appendChild(man_chan_nen);
        const noi_gan = document.body || document.documentElement;
        if (noi_gan) noi_gan.appendChild(khung_bong);

        // Chỉ lưu công tắc vào sync, xóa khóa khi mặc định
        o_kiem.addEventListener('change', () => {
            try {
                const gia_tri = Boolean(o_kiem.checked);
                if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.sync) {
                    if (gia_tri) chrome.storage.sync.remove(khoa_hien_chuong);
                    else chrome.storage.sync.set({ [khoa_hien_chuong]: 0 });
                } else if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
                    if (gia_tri) chrome.storage.local.remove(khoa_hien_chuong);
                    else chrome.storage.local.set({ [khoa_hien_chuong]: 0 });
                }
            } catch (bo_qua) {}
        });

        // Đồng bộ đổi chủ đề sáng tối khi đang mở
        const lang_nghe_chu_de = (thay_doi, vung_chon) => {
            if (vung_chon === (chrome.storage?.sync ? 'sync' : 'local') && thay_doi.giao_dien_chu_de) {
                const gia_tri_muc = thay_doi.giao_dien_chu_de.newValue;
                const chu_de_moi = (gia_tri_muc === 'light' || gia_tri_muc === 'sang' || gia_tri_muc === 1 || gia_tri_muc === '1')
                    ? 'light'
                    : ((gia_tri_muc === 'dark' || gia_tri_muc === 'toi' || gia_tri_muc === 0 || gia_tri_muc === '0')
                        ? 'dark'
                        : (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'));
                khung_bong.setAttribute('data-chu-de', chu_de_moi);
                man_chan_nen.setAttribute('data-chu-de', chu_de_moi);
            }
        };
        try {
            if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.onChanged) {
                chrome.storage.onChanged.addListener(lang_nghe_chu_de);
            }
        } catch (bo_qua) {}

        let da_dong = false;
        let bo_huy_tai = null;
        let hen_gio_tai = null;
        let dong_ho_xoa = null;
        let khung_hinh_mo = null;
        const huy_lang_nghe = () => {
            if (khung_hinh_mo) {
                cancelAnimationFrame(khung_hinh_mo);
                khung_hinh_mo = null;
            }
            if (hen_gio_tai) {
                clearTimeout(hen_gio_tai);
                hen_gio_tai = null;
            }
            if (dong_ho_xoa) {
                clearTimeout(dong_ho_xoa);
                dong_ho_xoa = null;
            }
            if (bo_huy_tai) {
                bo_huy_tai.abort();
                bo_huy_tai = null;
            }
            document.removeEventListener('keydown', xu_ly_phim);
            try {
                if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.onChanged) {
                    chrome.storage.onChanged.removeListener(lang_nghe_chu_de);
                }
            } catch (bo_qua) {}
        };
        khung_bong_dang_mo = khung_bong;
        ham_huy_dang_mo = huy_lang_nghe;

        const dong_hop_thoai = () => {
            if (da_dong) return;
            da_dong = true;
            khung_bong.removeAttribute('data-stv-hop-thoai');
            man_chan_nen.style.opacity = '0';
            khung_hop_thoai.style.transform = 'scale(0.97)';
            huy_lang_nghe();
            dong_ho_xoa = setTimeout(() => {
                if (khung_bong_dang_mo === khung_bong) {
                    khung_bong_dang_mo = null;
                    ham_huy_dang_mo = null;
                }
                khung_bong.remove();
            }, 150);
        };

        const xu_ly_phim = (su_kien) => {
            if (su_kien.key === 'Escape') {
                su_kien.preventDefault();
                dong_hop_thoai();
            }
        };
        document.addEventListener('keydown', xu_ly_phim);
        man_chan_nen.addEventListener('click', (su_kien) => {
            if (su_kien.target === man_chan_nen) dong_hop_thoai();
        });
        nut_dong_hop.addEventListener('click', dong_hop_thoai);

        khung_hinh_mo = requestAnimationFrame(() => {
            khung_hinh_mo = null;
            man_chan_nen.style.opacity = '1';
            khung_hop_thoai.style.transform = 'scale(1)';
            khung_hop_thoai.focus({ preventScroll: true });
        });

        // Tự tải từ GitHub nếu mở trước khi popup nạp xong
        if (!noi_dung_ban_dau.trim()) {
            bo_huy_tai = new AbortController();
            hen_gio_tai = setTimeout(() => bo_huy_tai?.abort(), 6000);
            fetch(duong_dan_thong_bao_moi, { cache: 'no-store', signal: bo_huy_tai.signal })
                .then(ket_qua_phan_hoi => (ket_qua_phan_hoi.ok ? ket_qua_phan_hoi.text() : ''))
                .then(van_ban => {
                    if (da_dong || !khung_bong.isConnected) return;
                    const moc_moi = trich_moc_cap_nhat(van_ban);
                    do_noi_dung_hop_anh(body, nhan_cap_nhat, van_ban, moc_moi, false);
                    if (van_ban && van_ban.trim()) {
                        const dau_doc = lay_dau_nhan_dien(van_ban, moc_moi);
                        try {
                            if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
                                const du_lieu_cache = {
                                    [khoa_noi_dung_cache]: van_ban,
                                    [khoa_moc_da_doc]: dau_doc,
                                    [khoa_moc_kiem_tra_cuoi]: Date.now()
                                };
                                if (moc_moi) du_lieu_cache[khoa_moc_cache] = moc_moi;
                                chrome.storage.local.set(du_lieu_cache);
                                const khoa_xoa = [khoa_co_tin_moi_cache];
                                if (!moc_moi) khoa_xoa.push(khoa_moc_cache);
                                chrome.storage.local.remove(khoa_xoa);
                            }
                        } catch (bo_qua) {}
                    }
                })
                .catch(() => {
                    if (!da_dong && khung_bong.isConnected) {
                        do_noi_dung_hop_anh(body, nhan_cap_nhat, '', '', false);
                    }
                })
                .finally(() => {
                    if (hen_gio_tai) {
                        clearTimeout(hen_gio_tai);
                        hen_gio_tai = null;
                    }
                    bo_huy_tai = null;
                });
        }
    }

    globalThis.doc_truyen_stv_thong_bao_ui = {
        phien_ban_giao_dien: 3,
        trich_moc_cap_nhat,
        phan_tich_thoi_diem_moc,
        con_trong_han_thong_bao,
        lay_dau_nhan_dien,
        tao_noi_dung_van_ban_dom,
        mo_hop_anh_thong_bao,
        mo_hop_thoai_luu_tru
    };
})();
