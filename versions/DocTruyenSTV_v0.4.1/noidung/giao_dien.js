'use strict';

// Mini Player, Lightbox ảnh bìa và phím tắt trang

var doc_truyen_stv_tien_ich = window.doc_truyen_stv_tien_ich || {};

// === Mini Player và xem ảnh bìa ===

doc_truyen_stv_tien_ich.giao_dien_stv = {
    dang_thu_nho_trinh_phat: false,
    che_do_nho_trinh_phat: 'chapter',
    the_boi_den_truoc: null,
    danh_sach_dong_co_cache: null,
    dang_nap_cache_dong_co: false,
    trang_thai_bieu_tuong_nut: '',
    chu_de_hien_tai: '',

    // Nạp cache danh sách nguồn đọc một lần
    nap_danh_sach_dong_co_cache() {
        if (this.dang_nap_cache_dong_co || !doc_truyen_stv_tien_ich.la_ngu_canh_hop_le()) return;
        this.dang_nap_cache_dong_co = true;
        try {
            chrome.storage.local.get('cong_cu_tuy_chinh', (du_lieu) => {
                this.dang_nap_cache_dong_co = false;
                this.danh_sach_dong_co_cache = (du_lieu && Array.isArray(du_lieu.cong_cu_tuy_chinh)) ? du_lieu.cong_cu_tuy_chinh : [];
                const the_cong_cu = document.getElementById('stv-trinh-phat-nho-cong-cu-huy-hieu');
                const trinh_phat = doc_truyen_stv_tien_ich.trinh_phat_am_thanh;
                if (the_cong_cu && trinh_phat) {
                    this.cap_nhat_huy_hieu_cong_cu(the_cong_cu, trinh_phat);
                }
            });
        } catch (bo_qua) {
            this.dang_nap_cache_dong_co = false;
            this.danh_sach_dong_co_cache = [];
        }
    },

    // Tra tên hiển thị đầy đủ của nguồn đọc
    lay_ten_hien_thi_cong_cu(ma_cong_cu) {
        const ma = String(ma_cong_cu || '').trim();
        if (!ma || ma === 'web') return 'Web Speech';
        if (Array.isArray(this.danh_sach_dong_co_cache)) {
            const dong_co = this.danh_sach_dong_co_cache.find(e => String(e.id) === ma);
            if (dong_co && dong_co.name && String(dong_co.name).trim()) {
                return String(dong_co.name).trim();
            }
        }
        const ma_thuong = ma.toLowerCase();
        const bang_ten_co_ban = [
            ['cartesia', 'Cartesia AI'],
            ['vnpt', 'VNPT SmartVoice'],
            ['gemini', 'Google Gemini TTS'],
            ['zalo', 'Zalo AI TTS'],
            ['viettel', 'Viettel AI TTS'],
            ['azure', 'Microsoft Azure TTS'],
            ['gcp', 'Google Cloud TTS'],
            ['vieneu', 'VieNeu-TTS']
        ];
        for (const [tien_to, ten_chuan] of bang_ten_co_ban) {
            if (ma_thuong === tien_to || ma_thuong.startsWith(tien_to + '_')) {
                return ten_chuan;
            }
        }
        return ma;
    },

    // Cập nhật nhãn và tooltip nguồn đọc Mini Player
    cap_nhat_huy_hieu_cong_cu(the_cong_cu, trinh_phat) {
        if (!the_cong_cu || !trinh_phat) return;
        const chuoi_cong_cu = trinh_phat.lay_cong_cu_thuc_te();
        const dang_du_phong = Boolean(trinh_phat.tam_du_phong_web || trinh_phat.dang_phat_tam_web);
        the_cong_cu.classList.toggle('stv-trinh-phat-nho-cong-cu-fallback', dang_du_phong);
        if (chuoi_cong_cu === 'web') {
            if (dang_du_phong) {
                the_cong_cu.textContent = 'Web tạm';
                if (trinh_phat.cong_cu && trinh_phat.cong_cu !== 'web') {
                    const ten_goc = this.lay_ten_hien_thi_cong_cu(trinh_phat.cong_cu);
                    the_cong_cu.title = `Nguồn đọc: Web tạm (tự chuyển từ ${ten_goc})`;
                } else {
                    the_cong_cu.title = 'Nguồn đọc: Web tạm (Web Speech dự phòng)';
                }
            } else {
                the_cong_cu.textContent = 'Web Speech';
                the_cong_cu.title = 'Nguồn đọc: Web Speech';
            }
            return;
        }
        const ten_day_du = this.lay_ten_hien_thi_cong_cu(chuoi_cong_cu);
        the_cong_cu.textContent = ten_day_du.toUpperCase();
        the_cong_cu.title = `Nguồn đọc: ${ten_day_du}`;
        if (!Array.isArray(this.danh_sach_dong_co_cache)) {
            this.nap_danh_sach_dong_co_cache();
        }
    },

    // Lấy bảng màu chủ đề theo chế độ sáng tối
    lay_bo_mau_chu_de(che_do) {
        const bo_quan_ly = globalThis.doc_truyen_stv_chu_de;
        if (bo_quan_ly && typeof bo_quan_ly.lay_bo_mau === 'function') {
            return bo_quan_ly.lay_bo_mau(che_do).bien;
        }
        if (che_do === 'light' || che_do === 'sang') {
            return {
                '--nen': '#eef2f8', '--be-mat': '#ffffff', '--be-mat-phu': '#e5ebf5',
                '--vien': 'rgba(30, 58, 138, 0.12)', '--van-ban': '#172033',
                '--van-ban-da-tat-tieng': '#4f5d75', '--van-ban-phu': '#64748b',
                '--mau-nhan-chinh': '#2451b8',
                '--mau-nhan-gradient': 'linear-gradient(135deg, #3366cc 0%, #1e3a8a 100%)',
                '--mau-nhan-gradient-hover': 'linear-gradient(135deg, #3b72de 0%, #2447a3 100%)',
                '--mau-nhan-chu': '#1e40af',
                '--mau-nhan-vien': 'rgba(36, 81, 184, 0.30)',
                '--mau-nhan-nen-nhe': 'rgba(36, 81, 184, 0.10)',
                '--mau-nhan-bong': 'rgba(30, 58, 138, 0.18)',
                '--tiep-tuc-nen': 'linear-gradient(135deg, #d49b0d 0%, #a16f05 100%)',
                '--tiep-tuc-nen-hover': 'linear-gradient(135deg, #e0a816 0%, #b37c08 100%)',
                '--tiep-tuc-chu': '#ffffff',
                '--tiep-tuc-bong': 'rgba(161, 111, 5, 0.30)',
                '--tiep-tuc-bong-hover': 'rgba(179, 124, 8, 0.42)',
                '--nen-to-sang-doc': 'rgba(36, 81, 184, 0.18)',
                '--vien-to-sang-doc': 'rgba(36, 81, 184, 0.26)',
                '--canh-bao': '#a16207',
                '--canh-bao-cham': '#d97706',
                '--canh-bao-bong': 'rgba(217, 119, 6, 0.52)'
            };
        }
        return {
            '--nen': '#1c1c1e', '--be-mat': '#25262a', '--be-mat-phu': '#2f3136',
            '--vien': 'rgba(255, 255, 255, 0.09)', '--van-ban': '#e8eaed',
            '--van-ban-da-tat-tieng': '#9499a6', '--van-ban-phu': '#a3a8b3',
            '--mau-nhan-chinh': '#3b82f6',
            '--mau-nhan-gradient': 'linear-gradient(135deg, #4b8df8 0%, #2563eb 100%)',
            '--mau-nhan-gradient-hover': 'linear-gradient(135deg, #60a5fa 0%, #3b82f6 100%)',
            '--mau-nhan-chu': '#6ea8fe',
            '--mau-nhan-vien': 'rgba(96, 165, 250, 0.35)',
            '--mau-nhan-nen-nhe': 'rgba(59, 130, 246, 0.14)',
            '--mau-nhan-bong': 'rgba(59, 130, 246, 0.22)',
            '--tiep-tuc-nen': 'linear-gradient(135deg, #d49b0d 0%, #a16f05 100%)',
            '--tiep-tuc-nen-hover': 'linear-gradient(135deg, #e0a816 0%, #b37c08 100%)',
            '--tiep-tuc-chu': '#ffffff',
            '--tiep-tuc-bong': 'rgba(161, 111, 5, 0.30)',
            '--tiep-tuc-bong-hover': 'rgba(179, 124, 8, 0.42)',
            '--nen-to-sang-doc': 'rgba(59, 130, 246, 0.24)',
            '--vien-to-sang-doc': 'rgba(96, 165, 250, 0.32)',
            '--canh-bao': '#f0c040',
            '--canh-bao-cham': '#f0c040',
            '--canh-bao-bong': 'rgba(240, 192, 64, 0.58)'
        };
    },

    // Chèn CSS đánh dấu đoạn đang đọc vào trang
    them_phong_cach(chu_de) {
        const chu_de_chuan = (chu_de === 'light' || chu_de === 'sang')
            ? 'light'
            : ((chu_de === 'dark' || chu_de === 'toi') ? 'dark' : null);
        if (chu_de_chuan) {
            this.chu_de_hien_tai = chu_de_chuan;
        }
        const chu_de_ap_dung = chu_de_chuan
            || this.chu_de_hien_tai
            || document.getElementById('stv-nho-trinh-phat')?.getAttribute('data-chu-de')
            || 'dark';
        const bo_mau = this.lay_bo_mau_chu_de(chu_de_ap_dung);
        let the_phong_cach = document.getElementById('tts-phong-cach');
        if (!the_phong_cach) {
            the_phong_cach = document.createElement('style');
            the_phong_cach.id = 'tts-phong-cach';
            document.head.appendChild(the_phong_cach);
        }
        the_phong_cach.textContent = `.tts-dang-doc { background-color: ${bo_mau['--nen-to-sang-doc']} !important; border-radius: 4px; box-shadow: 0 0 0 2px ${bo_mau['--vien-to-sang-doc']} !important; transition: background-color 0.2s, box-shadow 0.2s; color: inherit !important; }`;
    },

    // Tô sáng và cuộn tới đoạn văn bản đang đọc
    boi_den_doan(chi_so, danh_sach_doan, dang_phat, dang_tam_dung) {
        if (this.bo_quan_sat_doan) {
            this.bo_quan_sat_doan.disconnect();
            this.bo_quan_sat_doan = null;
        }
        if (this.the_boi_den_truoc) {
            this.the_boi_den_truoc.classList.remove('tts-dang-doc');
            this.the_boi_den_truoc = null;
        }
        if (chi_so >= 0 && chi_so < danh_sach_doan.length && danh_sach_doan[chi_so].phan_tu_dom) {
            const phan_tu_dom = danh_sach_doan[chi_so].phan_tu_dom;
            phan_tu_dom.classList.add('tts-dang-doc');
            this.the_boi_den_truoc = phan_tu_dom;
            if (dang_phat && !dang_tam_dung && typeof IntersectionObserver === 'function') {
                const bo_quan_sat = new IntersectionObserver(entries => {
                    if (entries[0] && !entries[0].isIntersecting) {
                        phan_tu_dom.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }
                    bo_quan_sat.disconnect();
                    if (this.bo_quan_sat_doan === bo_quan_sat) {
                        this.bo_quan_sat_doan = null;
                    }
                }, { rootMargin: '-80px 0px -80px 0px' });
                this.bo_quan_sat_doan = bo_quan_sat;
                bo_quan_sat.observe(phan_tu_dom);
            }
        }

        doc_truyen_stv_tien_ich.trinh_phat_am_thanh.luu_trang_thai_chong_doi();
        doc_truyen_stv_tien_ich.trinh_phat_am_thanh.phat_tin_nhan_trang_thai();
    },

    // Gỡ bỏ tô sáng đoạn và dừng theo dõi DOM
    xoa_boi_den() {
        if (this.bo_quan_sat_doan) {
            this.bo_quan_sat_doan.disconnect();
            this.bo_quan_sat_doan = null;
        }
        if (this.the_boi_den_truoc) {
            this.the_boi_den_truoc.classList.remove('tts-dang-doc');
            this.the_boi_den_truoc = null;
        }
    },

    // Đảm bảo style Mini Player và spinner luôn tồn tại
    dam_bao_phong_cach_trinh_phat() {
        if (document.getElementById('stv-nho-trinh-phat-phong-cach')) return;

        const mau_toi = this.lay_bo_mau_chu_de('dark');
        const mau_sang = this.lay_bo_mau_chu_de('light');
        const the_phong_cach = document.createElement('style');
        the_phong_cach.id = 'stv-nho-trinh-phat-phong-cach';
        the_phong_cach.textContent = `
            #stv-nho-trinh-phat * { box-sizing: border-box; outline: none; }
            #stv-nho-trinh-phat button:focus:not(:focus-visible),
            #stv-nho-trinh-phat a:focus:not(:focus-visible),
            #stv-nho-trinh-phat input:focus:not(:focus-visible),
            #stv-nho-trinh-phat select:focus:not(:focus-visible),
            #stv-nho-trinh-phat textarea:focus:not(:focus-visible),
            #stv-nho-trinh-phat [role="button"]:focus:not(:focus-visible),
            #stv-nho-trinh-phat [tabindex]:focus:not(:focus-visible),
            #stv-nho-bong-bong:focus:not(:focus-visible) { outline: none !important; }
            @keyframes stv-spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
            }
            @keyframes stv-dot-pulse-canh-bao {
                0%, 100% { opacity: 1; transform: scale(1); }
                50% { opacity: 0.42; transform: scale(0.92); }
            }
            #stv-nho-trinh-phat #stv-trinh-phat-nho-phat-tam-dung #stv-trinh-phat-nho-icon-dang-nap.stv-trinh-phat-nho-vong-xoay,
            #stv-nho-trinh-phat .stv-trinh-phat-nho-vong-xoay {
                display: inline-block;
                transform-origin: center center !important;
                transform-box: border-box !important;
                animation: stv-spin 0.8s linear infinite !important;
                animation-name: stv-spin !important;
                animation-duration: 0.8s !important;
                animation-timing-function: linear !important;
                animation-iteration-count: infinite !important;
                animation-play-state: running !important;
                will-change: transform !important;
            }
            @media (prefers-reduced-motion: reduce) {
                #stv-nho-trinh-phat #stv-trinh-phat-nho-phat-tam-dung #stv-trinh-phat-nho-icon-dang-nap.stv-trinh-phat-nho-vong-xoay,
                #stv-nho-trinh-phat .stv-trinh-phat-nho-vong-xoay {
                    animation: stv-spin 0.8s linear infinite !important;
                    animation-name: stv-spin !important;
                    animation-duration: 0.8s !important;
                    animation-iteration-count: infinite !important;
                    animation-play-state: running !important;
                }
            }
            #stv-nho-trinh-phat {
                --co-chu-tieu-de: 15px;
                --co-chu-co-ban: 13px;
                --co-chu-phu: 11px;
                position: fixed; bottom: 20px; left: 14px; width: 282px; max-width: calc(100vw - 24px);
                border-radius: 14px;
                z-index: 2147483646; font-family: 'Be Vietnam Pro', system-ui, -apple-system, sans-serif;
                font-size: var(--co-chu-co-ban); user-select: none;
                backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
                transition: opacity 0.25s ease, transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1), background 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;
                overflow: hidden;
            }
            #stv-nho-trinh-phat.stv-trinh-phat-nho-an { opacity: 0; transform: translateY(16px) scale(0.96); pointer-events: none; }
            #stv-nho-trinh-phat .stv-trinh-phat-nho-keo { padding: 9px 12px 3px 12px; cursor: grab; display: flex; align-items: center; gap: 7px; }
            #stv-nho-trinh-phat .stv-trinh-phat-nho-keo:active { cursor: grabbing; }
            #stv-nho-trinh-phat .stv-trinh-phat-nho-nhan { flex: 1; font-size: var(--co-chu-phu); line-height: 1.45; padding-top: 1px; padding-bottom: 1px; font-weight: 700; letter-spacing: 0.45px; text-transform: uppercase; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
            #stv-nho-trinh-phat .stv-trinh-phat-nho-trang-thai-dau-cham { width: 7px; height: 7px; border-radius: 50%; background: #10b981; flex-shrink: 0; box-shadow: 0 0 6px rgba(16, 185, 129, 0.5); transition: background 0.3s, box-shadow 0.3s; }
            #stv-nho-trinh-phat .stv-trinh-phat-nho-trang-thai-dau-cham.dang-tai { background: ${mau_toi['--canh-bao-cham'] || mau_toi['--canh-bao']}; box-shadow: 0 0 7px ${mau_toi['--canh-bao-bong'] || 'rgba(240, 192, 64, 0.58)'}; animation: stv-dot-pulse-canh-bao 1.2s ease-in-out infinite !important; }
            #stv-nho-trinh-phat .stv-trinh-phat-nho-trang-thai-dau-cham.tam-dung { background: ${mau_toi['--canh-bao-cham'] || mau_toi['--canh-bao']}; box-shadow: 0 0 6px ${mau_toi['--canh-bao-bong'] || 'rgba(240, 192, 64, 0.45)'}; animation: none; }
            #stv-nho-trinh-phat .stv-trinh-phat-nho-trang-thai-dau-cham.da-dung { background: #8f95a3; box-shadow: none; }
            #stv-nho-trinh-phat .stv-trinh-phat-nho-toi-thieu-nut { background: none; border: none; cursor: pointer; padding: 3px; display: flex; align-items: center; justify-content: center; border-radius: 5px; transition: all 0.2s ease; flex-shrink: 0; }
            #stv-nho-trinh-phat .stv-trinh-phat-nho-chap { padding: 2px 12px 7px; font-size: var(--co-chu-phu); line-height: 1.6; min-height: 27px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
            #stv-nho-trinh-phat .stv-trinh-phat-nho-thanh-boc { padding: 0 12px; margin-bottom: 9px; }
            #stv-nho-trinh-phat .stv-trinh-phat-nho-thanh-nen { height: 3.5px; border-radius: 99px; overflow: hidden; }
            #stv-nho-trinh-phat .stv-trinh-phat-nho-thanh-lap-day { height: 100%; border-radius: 99px; width: 0%; transition: width 0.35s ease; }
            #stv-nho-trinh-phat .stv-trinh-phat-nho-dieu-khien { display: flex; align-items: center; padding: 2px 10px 10px; gap: 5px; }
            #stv-nho-trinh-phat .stv-trinh-phat-nho-nut { position: relative; cursor: pointer; display: flex; align-items: center; justify-content: center; margin: 0; padding: 0; appearance: none; -webkit-appearance: none; flex-shrink: 0; transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease, box-shadow 0.2s ease, filter 0.2s ease; }
            #stv-nho-trinh-phat .stv-trinh-phat-nho-nut:hover::after,
            #stv-nho-bong-bong:hover::after { content: ''; position: absolute; left: -2px; right: -2px; top: calc(100% - 2px); height: 6px; }
            #stv-nho-trinh-phat .stv-trinh-phat-nho-nut svg { pointer-events: none; margin: 0; padding: 0; flex-shrink: 0; vertical-align: middle; }
            #stv-nho-trinh-phat .stv-trinh-phat-nho-nut:active { transform: translate3d(0, 0, 0) scale(0.93) !important; }
            #stv-nho-trinh-phat .stv-trinh-phat-nho-nut-nho,
            #stv-nho-trinh-phat .stv-trinh-phat-nho-nut-phat { font-size: 0; line-height: 0; transform: translate3d(0, 0, 0) scale(1); will-change: transform; }
            #stv-nho-trinh-phat .stv-trinh-phat-nho-nut-nho { width: 29px; height: 29px; border-radius: 8px; }
            #stv-nho-trinh-phat .stv-trinh-phat-nho-nut-phat { width: 38px; height: 38px; border-radius: 50%; border: none !important; cursor: pointer; }
            #stv-nho-trinh-phat .stv-trinh-phat-nho-nut-phat svg { width: 16px; height: 16px; min-width: 16px; min-height: 16px; }
            #stv-nho-trinh-phat .stv-trinh-phat-nho-phai { flex: 1; display: flex; align-items: center; justify-content: flex-end; gap: 5px; overflow: hidden; }
            #stv-nho-trinh-phat .stv-trinh-phat-nho-tien-do-van-ban { font-size: var(--co-chu-phu); font-variant-numeric: tabular-nums; white-space: nowrap; flex-shrink: 0; font-weight: 600; }
            #stv-nho-trinh-phat .stv-trinh-phat-nho-cong-cu-huy-hieu { max-width: 78px; overflow: hidden; text-overflow: ellipsis; font-size: var(--co-chu-phu); line-height: 1.35; font-weight: 700; border-radius: 5px; padding: 2px 5px; letter-spacing: 0.3px; white-space: nowrap; flex-shrink: 1; text-transform: uppercase; pointer-events: auto; cursor: default; }

            /* Theme Tối */
            #stv-nho-trinh-phat,
            #stv-nho-trinh-phat[data-chu-de="dark"] {
                background: rgba(37, 38, 42, 0.95) !important;
                border: 1.5px solid ${mau_toi['--mau-nhan-vien']} !important;
                box-shadow: 0 12px 32px rgba(0, 0, 0, 0.55), 0 0 14px ${mau_toi['--mau-nhan-bong']} !important;
                color: ${mau_toi['--van-ban']} !important;
            }
            #stv-nho-trinh-phat .stv-trinh-phat-nho-nhan, #stv-nho-trinh-phat[data-chu-de="dark"] .stv-trinh-phat-nho-nhan { color: ${mau_toi['--van-ban-phu']} !important; }
            #stv-nho-trinh-phat .stv-trinh-phat-nho-toi-thieu-nut, #stv-nho-trinh-phat[data-chu-de="dark"] .stv-trinh-phat-nho-toi-thieu-nut { color: ${mau_toi['--van-ban-phu']} !important; }
            #stv-nho-trinh-phat .stv-trinh-phat-nho-toi-thieu-nut:hover, #stv-nho-trinh-phat[data-chu-de="dark"] .stv-trinh-phat-nho-toi-thieu-nut:hover { color: ${mau_toi['--mau-nhan-chu']} !important; background: ${mau_toi['--mau-nhan-nen-nhe']} !important; transform: scale(1.12); }
            #stv-nho-trinh-phat .stv-trinh-phat-nho-chap, #stv-nho-trinh-phat[data-chu-de="dark"] .stv-trinh-phat-nho-chap { color: ${mau_toi['--van-ban']} !important; }
            #stv-nho-trinh-phat .stv-trinh-phat-nho-thanh-nen, #stv-nho-trinh-phat[data-chu-de="dark"] .stv-trinh-phat-nho-thanh-nen { background: rgba(255, 255, 255, 0.08) !important; }
            #stv-nho-trinh-phat .stv-trinh-phat-nho-thanh-lap-day, #stv-nho-trinh-phat[data-chu-de="dark"] .stv-trinh-phat-nho-thanh-lap-day { background: ${mau_toi['--mau-nhan-gradient']} !important; box-shadow: 0 0 8px ${mau_toi['--mau-nhan-bong']}; }

            #stv-nho-trinh-phat #stv-trinh-phat-nho-che-do {
                height: 29px !important; padding: 0 7px !important; font-size: var(--co-chu-phu) !important; font-weight: 700 !important;
                border-radius: 7px !important;
            }
            #stv-nho-trinh-phat #stv-trinh-phat-nho-che-do,
            #stv-nho-trinh-phat[data-chu-de="dark"] #stv-trinh-phat-nho-che-do,
            #stv-nho-trinh-phat #stv-trinh-phat-nho-che-do.stv-trinh-phat-nho-che-do-chuong,
            #stv-nho-trinh-phat[data-chu-de="dark"] #stv-trinh-phat-nho-che-do.stv-trinh-phat-nho-che-do-chuong {
                background: rgba(21, 128, 61, 0.52) !important;
                border: 1px solid rgba(34, 197, 94, 0.5) !important; color: #bbf7d0 !important;
            }
            #stv-nho-trinh-phat #stv-trinh-phat-nho-che-do:hover,
            #stv-nho-trinh-phat[data-chu-de="dark"] #stv-trinh-phat-nho-che-do:hover,
            #stv-nho-trinh-phat #stv-trinh-phat-nho-che-do.stv-trinh-phat-nho-che-do-chuong:hover,
            #stv-nho-trinh-phat[data-chu-de="dark"] #stv-trinh-phat-nho-che-do.stv-trinh-phat-nho-che-do-chuong:hover {
                background: rgba(21, 128, 61, 0.72) !important;
                border-color: #22c55e !important; color: #ecfdf5 !important;
                transform: translateY(-1px) !important; box-shadow: 0 3px 10px rgba(21, 128, 61, 0.32) !important;
            }
            #stv-nho-trinh-phat #stv-trinh-phat-nho-che-do.stv-trinh-phat-nho-che-do-doan,
            #stv-nho-trinh-phat[data-chu-de="dark"] #stv-trinh-phat-nho-che-do.stv-trinh-phat-nho-che-do-doan {
                background: ${mau_toi['--mau-nhan-nen-nhe']} !important;
                border: 1px solid ${mau_toi['--mau-nhan-vien']} !important; color: ${mau_toi['--mau-nhan-chu']} !important;
            }
            #stv-nho-trinh-phat #stv-trinh-phat-nho-che-do.stv-trinh-phat-nho-che-do-doan:hover,
            #stv-nho-trinh-phat[data-chu-de="dark"] #stv-trinh-phat-nho-che-do.stv-trinh-phat-nho-che-do-doan:hover {
                background: ${mau_toi['--mau-nhan-nen-nhe']} !important;
                border-color: ${mau_toi['--mau-nhan-chinh']} !important; color: ${mau_toi['--van-ban']} !important;
                transform: translateY(-1px) !important; box-shadow: 0 3px 10px ${mau_toi['--mau-nhan-bong']} !important;
            }

            #stv-nho-trinh-phat .stv-trinh-phat-nho-nut-nho, #stv-nho-trinh-phat[data-chu-de="dark"] .stv-trinh-phat-nho-nut-nho {
                background: rgba(255, 255, 255, 0.06) !important; border: 1px solid ${mau_toi['--vien']} !important; color: ${mau_toi['--van-ban']} !important;
            }
            #stv-nho-trinh-phat .stv-trinh-phat-nho-nut-nho:hover, #stv-nho-trinh-phat[data-chu-de="dark"] .stv-trinh-phat-nho-nut-nho:hover {
                background: ${mau_toi['--mau-nhan-nen-nhe']} !important; border-color: ${mau_toi['--mau-nhan-chinh']} !important; color: ${mau_toi['--mau-nhan-chu']} !important;
                transform: translateY(-1.5px) scale(1.08) !important; box-shadow: 0 4px 12px ${mau_toi['--mau-nhan-bong']} !important;
            }

            #stv-nho-trinh-phat .stv-trinh-phat-nho-nut-phat,
            #stv-nho-trinh-phat[data-chu-de="dark"] .stv-trinh-phat-nho-nut-phat,
            #stv-nho-trinh-phat .stv-trinh-phat-nho-nut-phat.stv-trinh-phat-nho-trang-thai-phat,
            #stv-nho-trinh-phat[data-chu-de="dark"] .stv-trinh-phat-nho-nut-phat.stv-trinh-phat-nho-trang-thai-phat {
                background: #15803d !important;
                color: #ffffff !important; box-shadow: 0 2px 10px rgba(21, 128, 61, 0.3) !important;
            }
            #stv-nho-trinh-phat .stv-trinh-phat-nho-nut-phat:hover,
            #stv-nho-trinh-phat[data-chu-de="dark"] .stv-trinh-phat-nho-nut-phat:hover,
            #stv-nho-trinh-phat .stv-trinh-phat-nho-nut-phat.stv-trinh-phat-nho-trang-thai-phat:hover,
            #stv-nho-trinh-phat[data-chu-de="dark"] .stv-trinh-phat-nho-nut-phat.stv-trinh-phat-nho-trang-thai-phat:hover {
                background: #15803d !important;
                color: #ffffff !important;
                transform: translate3d(0, -1px, 0) scale(1.06) !important;
                box-shadow: 0 4px 14px rgba(21, 128, 61, 0.42) !important;
                filter: brightness(1.08);
            }
            #stv-nho-trinh-phat .stv-trinh-phat-nho-nut-phat.stv-trinh-phat-nho-trang-thai-tiep-tuc,
            #stv-nho-trinh-phat[data-chu-de="dark"] .stv-trinh-phat-nho-nut-phat.stv-trinh-phat-nho-trang-thai-tiep-tuc {
                background: ${mau_toi['--tiep-tuc-nen']} !important;
                background-origin: border-box !important; background-clip: border-box !important;
                border-color: transparent !important;
                color: ${mau_toi['--tiep-tuc-chu']} !important; box-shadow: 0 2px 10px ${mau_toi['--tiep-tuc-bong']} !important;
            }
            #stv-nho-trinh-phat .stv-trinh-phat-nho-nut-phat.stv-trinh-phat-nho-trang-thai-tiep-tuc:hover,
            #stv-nho-trinh-phat[data-chu-de="dark"] .stv-trinh-phat-nho-nut-phat.stv-trinh-phat-nho-trang-thai-tiep-tuc:hover {
                background: ${mau_toi['--tiep-tuc-nen-hover']} !important;
                background-origin: border-box !important; background-clip: border-box !important;
                border-color: transparent !important;
                color: ${mau_toi['--tiep-tuc-chu']} !important;
                transform: translate3d(0, -1px, 0) scale(1.06) !important;
                box-shadow: 0 4px 14px ${mau_toi['--tiep-tuc-bong-hover']} !important;
            }
            #stv-nho-trinh-phat .stv-trinh-phat-nho-nut-phat.stv-trinh-phat-nho-trang-thai-tam-dung,
            #stv-nho-trinh-phat[data-chu-de="dark"] .stv-trinh-phat-nho-nut-phat.stv-trinh-phat-nho-trang-thai-tam-dung {
                background: #e11d48 !important;
                color: #ffffff !important; box-shadow: 0 2px 10px rgba(225, 29, 72, 0.3) !important;
            }
            #stv-nho-trinh-phat .stv-trinh-phat-nho-nut-phat.stv-trinh-phat-nho-trang-thai-tam-dung:hover,
            #stv-nho-trinh-phat[data-chu-de="dark"] .stv-trinh-phat-nho-nut-phat.stv-trinh-phat-nho-trang-thai-tam-dung:hover {
                background: #e11d48 !important;
                color: #ffffff !important;
                transform: translate3d(0, -1px, 0) scale(1.06) !important;
                box-shadow: 0 4px 14px rgba(225, 29, 72, 0.44) !important;
                filter: brightness(1.08);
            }

            #stv-nho-trinh-phat .stv-trinh-phat-nho-tien-do-van-ban, #stv-nho-trinh-phat[data-chu-de="dark"] .stv-trinh-phat-nho-tien-do-van-ban { color: ${mau_toi['--van-ban-phu']} !important; }
            #stv-nho-trinh-phat .stv-trinh-phat-nho-cong-cu-huy-hieu, #stv-nho-trinh-phat[data-chu-de="dark"] .stv-trinh-phat-nho-cong-cu-huy-hieu {
                background: ${mau_toi['--mau-nhan-nen-nhe']} !important; border: 1px solid ${mau_toi['--mau-nhan-vien']} !important; color: ${mau_toi['--mau-nhan-chu']} !important;
            }
            #stv-nho-trinh-phat .stv-trinh-phat-nho-cong-cu-huy-hieu.stv-trinh-phat-nho-cong-cu-fallback,
            #stv-nho-trinh-phat[data-chu-de="dark"] .stv-trinh-phat-nho-cong-cu-huy-hieu.stv-trinh-phat-nho-cong-cu-fallback {
                background: rgba(239, 68, 68, 0.16) !important; border: 1px dashed rgba(248, 113, 113, 0.65) !important; color: #fca5a5 !important;
            }

            /* Theme Sáng (Sáng sạch, thêm đổ bóng tách nền) */
            #stv-nho-trinh-phat[data-chu-de="light"] {
                background: rgba(255, 255, 255, 0.97) !important;
                border: 1.5px solid ${mau_sang['--mau-nhan-vien']} !important;
                box-shadow: 0 14px 36px rgba(15, 23, 42, 0.18), 0 4px 14px rgba(15, 23, 42, 0.10), 0 0 14px ${mau_sang['--mau-nhan-bong']} !important;
                color: ${mau_sang['--van-ban']} !important;
            }
            #stv-nho-trinh-phat[data-chu-de="light"] .stv-trinh-phat-nho-nhan { color: ${mau_sang['--van-ban-da-tat-tieng']} !important; }
            #stv-nho-trinh-phat[data-chu-de="light"] .stv-trinh-phat-nho-trang-thai-dau-cham.dang-tai { background: ${mau_sang['--canh-bao-cham'] || '#d97706'} !important; box-shadow: 0 0 7px ${mau_sang['--canh-bao-bong'] || 'rgba(217, 119, 6, 0.52)'} !important; animation: stv-dot-pulse-canh-bao 1.2s ease-in-out infinite !important; }
            #stv-nho-trinh-phat[data-chu-de="light"] .stv-trinh-phat-nho-trang-thai-dau-cham.tam-dung { background: ${mau_sang['--canh-bao-cham'] || '#d97706'} !important; box-shadow: 0 0 6px ${mau_sang['--canh-bao-bong'] || 'rgba(217, 119, 6, 0.45)'} !important; }
            #stv-nho-trinh-phat[data-chu-de="light"] .stv-trinh-phat-nho-toi-thieu-nut { color: ${mau_sang['--van-ban-da-tat-tieng']} !important; }
            #stv-nho-trinh-phat[data-chu-de="light"] .stv-trinh-phat-nho-toi-thieu-nut:hover { color: ${mau_sang['--mau-nhan-chinh']} !important; background: ${mau_sang['--mau-nhan-nen-nhe']} !important; transform: scale(1.12); }
            #stv-nho-trinh-phat[data-chu-de="light"] .stv-trinh-phat-nho-chap { color: ${mau_sang['--van-ban']} !important; }
            #stv-nho-trinh-phat[data-chu-de="light"] .stv-trinh-phat-nho-thanh-nen { background: ${mau_sang['--be-mat-phu']} !important; }
            #stv-nho-trinh-phat[data-chu-de="light"] .stv-trinh-phat-nho-thanh-lap-day { background: ${mau_sang['--mau-nhan-gradient']} !important; box-shadow: 0 0 6px ${mau_sang['--mau-nhan-bong']}; }

            #stv-nho-trinh-phat[data-chu-de="light"] #stv-trinh-phat-nho-che-do,
            #stv-nho-trinh-phat[data-chu-de="light"] #stv-trinh-phat-nho-che-do.stv-trinh-phat-nho-che-do-chuong {
                background: rgba(21, 128, 61, 0.14) !important;
                border: 1px solid rgba(21, 128, 61, 0.48) !important; color: #15803d !important;
                box-shadow: 0 2px 6px rgba(21, 128, 61, 0.14) !important;
            }
            #stv-nho-trinh-phat[data-chu-de="light"] #stv-trinh-phat-nho-che-do:hover,
            #stv-nho-trinh-phat[data-chu-de="light"] #stv-trinh-phat-nho-che-do.stv-trinh-phat-nho-che-do-chuong:hover {
                background: rgba(21, 128, 61, 0.24) !important;
                border-color: #15803d !important; color: #14532d !important;
                transform: translateY(-1px) !important; box-shadow: 0 4px 12px rgba(21, 128, 61, 0.24) !important;
            }
            #stv-nho-trinh-phat[data-chu-de="light"] #stv-trinh-phat-nho-che-do.stv-trinh-phat-nho-che-do-doan {
                background: ${mau_sang['--mau-nhan-nen-nhe']} !important;
                border: 1px solid ${mau_sang['--mau-nhan-vien']} !important; color: ${mau_sang['--mau-nhan-chu']} !important;
                box-shadow: 0 2px 6px ${mau_sang['--mau-nhan-bong']} !important;
            }
            #stv-nho-trinh-phat[data-chu-de="light"] #stv-trinh-phat-nho-che-do.stv-trinh-phat-nho-che-do-doan:hover {
                background: ${mau_sang['--mau-nhan-nen-nhe']} !important;
                border-color: ${mau_sang['--mau-nhan-chinh']} !important; color: ${mau_sang['--mau-nhan-chu']} !important;
                transform: translateY(-1px) !important; box-shadow: 0 4px 12px ${mau_sang['--mau-nhan-bong']} !important;
            }

            #stv-nho-trinh-phat[data-chu-de="light"] .stv-trinh-phat-nho-nut-nho {
                background: ${mau_sang['--be-mat']} !important; border: 1px solid ${mau_sang['--vien']} !important; color: ${mau_sang['--van-ban']} !important;
                box-shadow: 0 2px 6px rgba(15, 23, 42, 0.10) !important;
            }
            #stv-nho-trinh-phat[data-chu-de="light"] .stv-trinh-phat-nho-nut-nho:hover {
                background: ${mau_sang['--mau-nhan-nen-nhe']} !important; border-color: ${mau_sang['--mau-nhan-chinh']} !important; color: ${mau_sang['--mau-nhan-chinh']} !important;
                transform: translateY(-1.5px) scale(1.08) !important; box-shadow: 0 4px 12px ${mau_sang['--mau-nhan-bong']} !important;
            }

            #stv-nho-trinh-phat[data-chu-de="light"] .stv-trinh-phat-nho-nut-phat,
            #stv-nho-trinh-phat[data-chu-de="light"] .stv-trinh-phat-nho-nut-phat.stv-trinh-phat-nho-trang-thai-phat {
                background: #15803d !important;
                color: #ffffff !important; box-shadow: 0 3px 12px rgba(21, 128, 61, 0.34) !important;
            }
            #stv-nho-trinh-phat[data-chu-de="light"] .stv-trinh-phat-nho-nut-phat:hover,
            #stv-nho-trinh-phat[data-chu-de="light"] .stv-trinh-phat-nho-nut-phat.stv-trinh-phat-nho-trang-thai-phat:hover {
                background: #15803d !important;
                color: #ffffff !important;
                transform: translate3d(0, -1px, 0) scale(1.06) !important;
                box-shadow: 0 5px 16px rgba(21, 128, 61, 0.42) !important;
                filter: brightness(1.06);
            }
            #stv-nho-trinh-phat[data-chu-de="light"] .stv-trinh-phat-nho-nut-phat.stv-trinh-phat-nho-trang-thai-tiep-tuc {
                background: ${mau_sang['--tiep-tuc-nen']} !important;
                background-origin: border-box !important; background-clip: border-box !important;
                border-color: transparent !important;
                color: ${mau_sang['--tiep-tuc-chu']} !important; box-shadow: 0 3px 12px ${mau_sang['--tiep-tuc-bong']} !important;
            }
            #stv-nho-trinh-phat[data-chu-de="light"] .stv-trinh-phat-nho-nut-phat.stv-trinh-phat-nho-trang-thai-tiep-tuc:hover {
                background: ${mau_sang['--tiep-tuc-nen-hover']} !important;
                background-origin: border-box !important; background-clip: border-box !important;
                border-color: transparent !important;
                color: ${mau_sang['--tiep-tuc-chu']} !important;
                transform: translate3d(0, -1px, 0) scale(1.06) !important;
                box-shadow: 0 5px 16px ${mau_sang['--tiep-tuc-bong-hover']} !important;
            }
            #stv-nho-trinh-phat[data-chu-de="light"] .stv-trinh-phat-nho-nut-phat.stv-trinh-phat-nho-trang-thai-tam-dung {
                background: #e11d48 !important;
                color: #ffffff !important; box-shadow: 0 3px 12px rgba(225, 29, 72, 0.34) !important;
            }
            #stv-nho-trinh-phat[data-chu-de="light"] .stv-trinh-phat-nho-nut-phat.stv-trinh-phat-nho-trang-thai-tam-dung:hover {
                background: #e11d48 !important;
                color: #ffffff !important;
                transform: translate3d(0, -1px, 0) scale(1.06) !important;
                box-shadow: 0 5px 16px rgba(225, 29, 72, 0.42) !important;
                filter: brightness(1.06);
            }

            #stv-nho-trinh-phat .stv-trinh-phat-nho-nut-phat.stv-trinh-phat-nho-da-khoa,
            #stv-nho-trinh-phat[data-chu-de="dark"] .stv-trinh-phat-nho-nut-phat.stv-trinh-phat-nho-da-khoa,
            #stv-nho-trinh-phat[data-chu-de="light"] .stv-trinh-phat-nho-nut-phat.stv-trinh-phat-nho-da-khoa {
                opacity: 0.5 !important;
                filter: grayscale(0.7) !important;
                cursor: not-allowed !important;
                box-shadow: none !important;
                transform: translate3d(0, 0, 0) scale(1) !important;
            }
            #stv-nho-trinh-phat .stv-trinh-phat-nho-nut-phat.stv-trinh-phat-nho-da-khoa:hover,
            #stv-nho-trinh-phat[data-chu-de="dark"] .stv-trinh-phat-nho-nut-phat.stv-trinh-phat-nho-da-khoa:hover,
            #stv-nho-trinh-phat[data-chu-de="light"] .stv-trinh-phat-nho-nut-phat.stv-trinh-phat-nho-da-khoa:hover {
                transform: translate3d(0, 0, 0) scale(1) !important;
                box-shadow: none !important;
                filter: grayscale(0.7) !important;
            }

            #stv-nho-trinh-phat[data-chu-de="light"] .stv-trinh-phat-nho-tien-do-van-ban { color: ${mau_sang['--van-ban-da-tat-tieng']} !important; font-weight: 700 !important; }
            #stv-nho-trinh-phat[data-chu-de="light"] .stv-trinh-phat-nho-cong-cu-huy-hieu {
                background: ${mau_sang['--mau-nhan-nen-nhe']} !important; border: 1px solid ${mau_sang['--mau-nhan-vien']} !important; color: ${mau_sang['--mau-nhan-chu']} !important;
                box-shadow: 0 1px 4px ${mau_sang['--mau-nhan-bong']} !important;
            }
            #stv-nho-trinh-phat[data-chu-de="light"] .stv-trinh-phat-nho-cong-cu-huy-hieu.stv-trinh-phat-nho-cong-cu-fallback {
                background: #fef2f2 !important; border: 1px dashed rgba(220, 38, 38, 0.55) !important; color: #b91c1c !important;
            }

            /* Bong bóng thu nhỏ */
            #stv-nho-bong-bong {
                position: fixed; bottom: 20px; left: 14px; width: 46px; height: 46px;
                background: ${mau_toi['--mau-nhan-gradient']};
                background-origin: border-box; background-clip: border-box; color: #ffffff;
                border-radius: 50%; box-shadow: 0 6px 20px ${mau_toi['--mau-nhan-bong']};
                z-index: 2147483646; cursor: pointer; display: flex; align-items: center; justify-content: center;
                transition: opacity 0.25s, transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.25s;
                border: 2px solid transparent;
            }
            #stv-nho-bong-bong.stv-trinh-phat-nho-an { opacity: 0; transform: scale(0.7); pointer-events: none; }
            #stv-nho-bong-bong:hover { background: ${mau_toi['--mau-nhan-gradient-hover']}; background-origin: border-box; background-clip: border-box; border-color: transparent; transform: scale(1.12) translateY(-2px); box-shadow: 0 8px 26px ${mau_toi['--mau-nhan-bong']}; }
            #stv-nho-bong-bong:active { transform: scale(0.95); }
            #stv-nho-bong-bong[data-chu-de="light"] {
                background: ${mau_sang['--mau-nhan-gradient']} !important;
                background-origin: border-box !important; background-clip: border-box !important;
                border-color: transparent !important;
                box-shadow: 0 8px 24px rgba(15, 23, 42, 0.22), 0 4px 14px ${mau_sang['--mau-nhan-bong']} !important;
            }
            #stv-nho-bong-bong[data-chu-de="light"]:hover {
                background: ${mau_sang['--mau-nhan-gradient-hover']} !important;
                background-origin: border-box !important; background-clip: border-box !important;
                border-color: transparent !important;
                box-shadow: 0 10px 28px rgba(15, 23, 42, 0.26), 0 6px 20px ${mau_sang['--mau-nhan-bong']} !important;
            }
            #stv-nho-trinh-phat .stv-trinh-phat-nho-nut.stv-trinh-phat-nho-nut:focus-visible,
            #stv-nho-trinh-phat .stv-trinh-phat-nho-toi-thieu-nut.stv-trinh-phat-nho-toi-thieu-nut:focus-visible,
            #stv-nho-trinh-phat[data-chu-de="dark"] .stv-trinh-phat-nho-nut.stv-trinh-phat-nho-nut:focus-visible,
            #stv-nho-trinh-phat[data-chu-de="dark"] .stv-trinh-phat-nho-toi-thieu-nut.stv-trinh-phat-nho-toi-thieu-nut:focus-visible,
            #stv-nho-trinh-phat #stv-trinh-phat-nho-che-do[id]:focus-visible,
            #stv-nho-trinh-phat[data-chu-de="dark"] #stv-trinh-phat-nho-che-do[id]:focus-visible {
                outline: none !important;
                box-shadow: 0 0 0 2px ${mau_toi['--mau-nhan-vien']} !important;
            }
            #stv-nho-trinh-phat[data-chu-de="light"] .stv-trinh-phat-nho-nut.stv-trinh-phat-nho-nut:focus-visible,
            #stv-nho-trinh-phat[data-chu-de="light"] .stv-trinh-phat-nho-toi-thieu-nut.stv-trinh-phat-nho-toi-thieu-nut:focus-visible,
            #stv-nho-trinh-phat[data-chu-de="light"] #stv-trinh-phat-nho-che-do[id]:focus-visible {
                outline: none !important;
                box-shadow: 0 0 0 2px ${mau_sang['--mau-nhan-vien']} !important;
            }
            #stv-nho-bong-bong:focus-visible,
            #stv-nho-bong-bong[data-chu-de="dark"]:focus-visible {
                outline: 2px solid #ffffff !important;
                outline-offset: 2px !important;
                box-shadow: 0 0 0 2px #ffffff, 0 0 0 4px ${mau_toi['--mau-nhan-chinh']} !important;
            }
            #stv-nho-bong-bong[data-chu-de="light"]:focus-visible {
                outline: 2px solid #ffffff !important;
                outline-offset: 2px !important;
                box-shadow: 0 0 0 2px #ffffff, 0 0 0 4px ${mau_sang['--mau-nhan-chinh']} !important;
            }

            /* Cửa sổ xem ảnh bìa Lightbox */
            #stv-anh-hop-anh {
                --co-chu-tieu-de: 15px;
                --co-chu-co-ban: 13px;
                --co-chu-phu: 11px;
                position: fixed; inset: 0; z-index: 2147483647;
                display: flex; align-items: center; justify-content: center;
                padding: 24px; box-sizing: border-box;
                opacity: 0; transition: opacity 0.16s ease;
                font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
                background: rgba(0, 0, 0, 0.76);
            }
            #stv-anh-hop-anh * {
                box-sizing: border-box;
            }
            #stv-anh-hop-anh[data-chu-de="light"] {
                background: rgba(15, 23, 42, 0.54);
            }

            #stv-anh-hop-anh .stv-xem-anh-hop-thoai {
                max-width: 92vw; max-height: 92vh;
                display: flex; flex-direction: column; overflow: hidden;
                border-radius: 16px;
                contain: layout style paint;
                transform: scale(0.96);
                transition: transform 0.16s ease-out;
                background: ${mau_toi['--nen']};
                color: ${mau_toi['--van-ban']};
                border: 1.5px solid ${mau_toi['--mau-nhan-vien']};
                box-shadow: 0 24px 64px rgba(0, 0, 0, 0.78), 0 0 0 1px ${mau_toi['--mau-nhan-nen-nhe']}, 0 0 26px ${mau_toi['--mau-nhan-bong']};
            }
            #stv-anh-hop-anh[data-chu-de="light"] .stv-xem-anh-hop-thoai {
                background: ${mau_sang['--be-mat']};
                color: ${mau_sang['--van-ban']};
                border: 1.5px solid ${mau_sang['--mau-nhan-vien']};
                box-shadow: 0 24px 64px rgba(15, 23, 42, 0.24), 0 0 0 1px ${mau_sang['--mau-nhan-nen-nhe']}, 0 0 22px ${mau_sang['--mau-nhan-bong']};
            }

            #stv-anh-hop-anh .stv-xem-anh-dau-trang {
                padding: 13px 20px;
                display: flex; align-items: center; justify-content: space-between;
                gap: 16px;
                border-bottom: 1px solid ${mau_toi['--vien']};
                background: ${mau_toi['--be-mat']};
                transition: background 0.25s ease, border-color 0.25s ease;
            }
            #stv-anh-hop-anh[data-chu-de="light"] .stv-xem-anh-dau-trang {
                border-bottom: 1px solid ${mau_sang['--vien']};
                background: ${mau_sang['--be-mat']};
            }

            #stv-anh-hop-anh .stv-xem-anh-tieu-de {
                font-size: var(--co-chu-tieu-de); font-weight: 700;
                white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
                display: flex; align-items: center; gap: 8px;
                color: ${mau_toi['--van-ban']};
                transition: color 0.25s ease;
            }
            #stv-anh-hop-anh[data-chu-de="light"] .stv-xem-anh-tieu-de {
                color: ${mau_sang['--van-ban']};
            }
            #stv-anh-hop-anh .stv-xem-anh-tieu-de svg {
                flex-shrink: 0;
                stroke: ${mau_toi['--mau-nhan-chu']};
                transition: stroke 0.25s ease;
            }
            #stv-anh-hop-anh[data-chu-de="light"] .stv-xem-anh-tieu-de svg {
                stroke: ${mau_sang['--mau-nhan-chinh']};
            }

            #stv-anh-hop-anh .stv-xem-anh-hop-thoai:focus:not(:focus-visible),
            #stv-anh-hop-anh button:focus:not(:focus-visible),
            #stv-anh-hop-anh a:focus:not(:focus-visible),
            #stv-anh-hop-anh input:focus:not(:focus-visible),
            #stv-anh-hop-anh select:focus:not(:focus-visible),
            #stv-anh-hop-anh textarea:focus:not(:focus-visible),
            #stv-anh-hop-anh [role="button"]:focus:not(:focus-visible),
            #stv-anh-hop-anh [tabindex]:focus:not(:focus-visible),
            #stv-anh-hop-anh .stv-xem-anh-dong:focus:not(:focus-visible),
            #stv-anh-hop-anh .stv-xem-anh-nut-tab:focus:not(:focus-visible),
            #stv-anh-hop-anh .stv-xem-anh-nut-tai:focus:not(:focus-visible) {
                outline: none !important;
            }
            #stv-anh-hop-anh .stv-xem-anh-dong {
                width: 32px; height: 32px; min-width: 0; min-height: 0;
                border-radius: 8px; cursor: pointer;
                display: inline-flex; align-items: center; justify-content: center;
                padding: 0; margin: 0; line-height: 0; font-size: 0; box-sizing: border-box;
                appearance: none; -webkit-appearance: none; overflow: visible;
                background: transparent;
                border: none;
                color: ${mau_toi['--van-ban-phu']};
                transition: background-color 0.16s ease, color 0.16s ease, transform 0.15s ease;
                flex-shrink: 0;
            }
            #stv-anh-hop-anh .stv-xem-anh-dong svg {
                width: 16px; height: 16px; min-width: 0; min-height: 0;
                margin: 0; padding: 0; display: block; flex-shrink: 0;
                pointer-events: none; overflow: visible;
            }
            #stv-anh-hop-anh .stv-xem-anh-dong .stv-xem-anh-dong-hop {
                transform-origin: 12px 12px;
                transform-box: view-box;
                transition: transform 0.35s cubic-bezier(0.25, 1, 0.5, 1);
                will-change: transform;
            }
            #stv-anh-hop-anh[data-chu-de="light"] .stv-xem-anh-dong {
                background: transparent;
                border: none;
                color: ${mau_sang['--van-ban-da-tat-tieng']};
            }
            #stv-anh-hop-anh .stv-xem-anh-dong:hover,
            #stv-anh-hop-anh .stv-xem-anh-dong:focus-visible,
            #stv-anh-hop-anh[data-chu-de="light"] .stv-xem-anh-dong:hover,
            #stv-anh-hop-anh[data-chu-de="light"] .stv-xem-anh-dong:focus-visible {
                background: rgba(239, 68, 68, 0.16) !important;
                color: #ef4444 !important;
            }
            #stv-anh-hop-anh .stv-xem-anh-dong:focus-visible {
                outline: none !important;
                box-shadow: 0 0 0 2px ${mau_toi['--mau-nhan-vien']} !important;
            }
            #stv-anh-hop-anh[data-chu-de="light"] .stv-xem-anh-dong:focus-visible {
                outline: none !important;
                box-shadow: 0 0 0 2px ${mau_sang['--mau-nhan-vien']} !important;
            }
            #stv-anh-hop-anh .stv-xem-anh-dong:hover .stv-xem-anh-dong-hop,
            #stv-anh-hop-anh .stv-xem-anh-dong:focus-visible .stv-xem-anh-dong-hop {
                transform: rotate(90deg);
            }
            #stv-anh-hop-anh .stv-xem-anh-dong:active {
                transform: scale(0.94);
            }

            #stv-anh-hop-anh .stv-xem-anh-than {
                padding: 20px;
                display: flex; align-items: center; justify-content: center;
                overflow: auto; flex: 1; min-height: 200px;
                background: rgba(0, 0, 0, 0.36);
                transition: background 0.25s ease;
            }
            #stv-anh-hop-anh[data-chu-de="light"] .stv-xem-anh-than {
                background: ${mau_sang['--be-mat-phu']};
            }

            #stv-anh-hop-anh .stv-xem-anh-hinh {
                max-height: calc(85vh - 140px);
                max-width: 100%; object-fit: contain; display: block;
                opacity: 0;
                border-radius: 10px;
                box-shadow: 0 10px 38px rgba(0, 0, 0, 0.65);
                border: 1px solid ${mau_toi['--vien']};
                transition: opacity 0.18s ease;
            }
            #stv-anh-hop-anh .stv-xem-anh-hinh.da-tai {
                opacity: 1;
            }
            #stv-anh-hop-anh[data-chu-de="light"] .stv-xem-anh-hinh {
                box-shadow: 0 10px 32px rgba(15, 23, 42, 0.18);
                border: 1px solid ${mau_sang['--vien']};
            }

            /* === Chân hộp thoại xem ảnh và nút tải === */
            #stv-anh-hop-anh .stv-xem-anh-chan-trang {
                padding: 14px 20px;
                display: flex; align-items: center; justify-content: flex-end;
                gap: 12px;
                border-top: 1px solid ${mau_toi['--vien']};
                background: ${mau_toi['--be-mat']};
                transition: background 0.25s ease, border-color 0.25s ease;
            }
            #stv-anh-hop-anh[data-chu-de="light"] .stv-xem-anh-chan-trang {
                border-top: 1px solid ${mau_sang['--vien']};
                background: ${mau_sang['--be-mat']};
            }

            #stv-anh-hop-anh .stv-xem-anh-nut-tab {
                position: relative;
                display: inline-flex; align-items: center; gap: 7px;
                padding: 9px 16px; border-radius: 9px;
                font-size: var(--co-chu-co-ban); font-weight: 600; text-decoration: none;
                cursor: pointer;
                background: rgba(255, 255, 255, 0.06);
                color: ${mau_toi['--van-ban']};
                border: 1.5px solid ${mau_toi['--vien']};
                transition: transform 0.16s ease, background-color 0.16s ease, border-color 0.16s ease, color 0.16s ease;
            }
            #stv-anh-hop-anh .stv-xem-anh-nut-tab:hover,
            #stv-anh-hop-anh .stv-xem-anh-nut-tab:focus-visible {
                background: ${mau_toi['--mau-nhan-nen-nhe']};
                border-color: ${mau_toi['--mau-nhan-chinh']};
                color: ${mau_toi['--van-ban']};
                transform: translateY(-1px);
                box-shadow: 0 4px 12px ${mau_toi['--mau-nhan-bong']};
            }
            #stv-anh-hop-anh .stv-xem-anh-nut-tab:focus-visible {
                outline: none !important;
                box-shadow: 0 4px 12px ${mau_toi['--mau-nhan-bong']}, 0 0 0 2px ${mau_toi['--mau-nhan-vien']};
            }
            #stv-anh-hop-anh[data-chu-de="light"] .stv-xem-anh-nut-tab:focus-visible {
                outline: none !important;
                box-shadow: 0 4px 12px ${mau_sang['--mau-nhan-bong']}, 0 0 0 2px ${mau_sang['--mau-nhan-vien']};
            }
            #stv-anh-hop-anh[data-chu-de="light"] .stv-xem-anh-nut-tab {
                background: ${mau_sang['--be-mat']};
                color: ${mau_sang['--van-ban']};
                border: 1.5px solid ${mau_sang['--vien']};
                box-shadow: 0 2px 6px rgba(15, 23, 42, 0.08);
            }
            #stv-anh-hop-anh[data-chu-de="light"] .stv-xem-anh-nut-tab:hover,
            #stv-anh-hop-anh[data-chu-de="light"] .stv-xem-anh-nut-tab:focus-visible {
                background: ${mau_sang['--mau-nhan-nen-nhe']};
                border-color: ${mau_sang['--mau-nhan-chinh']};
                color: ${mau_sang['--mau-nhan-chu']};
                transform: translateY(-1px);
                box-shadow: 0 4px 12px ${mau_sang['--mau-nhan-bong']};
            }
            #stv-anh-hop-anh .stv-xem-anh-nut-tab:active {
                transform: translateY(1px) scale(0.97) !important;
            }

            #stv-anh-hop-anh .stv-xem-anh-nut-tai {
                position: relative;
                display: inline-flex; align-items: center; gap: 8px;
                padding: 9px 20px; border-radius: 9px;
                color: #ffffff; font-size: var(--co-chu-co-ban); font-weight: 700;
                border: none; border-color: transparent; cursor: pointer;
                background: ${mau_toi['--mau-nhan-gradient']};
                background-origin: border-box; background-clip: border-box;
                box-shadow: 0 4px 14px ${mau_toi['--mau-nhan-bong']};
                transition: transform 0.16s ease, filter 0.16s ease;
            }
            #stv-anh-hop-anh .stv-xem-anh-nut-tai:hover,
            #stv-anh-hop-anh .stv-xem-anh-nut-tai:focus-visible {
                background: ${mau_toi['--mau-nhan-gradient-hover']};
                background-origin: border-box; background-clip: border-box;
                border-color: transparent;
                transform: translateY(-2px) scale(1.02);
                box-shadow: 0 6px 20px ${mau_toi['--mau-nhan-bong']};
            }
            #stv-anh-hop-anh .stv-xem-anh-nut-tai:focus-visible {
                outline: none !important;
                box-shadow: 0 6px 20px ${mau_toi['--mau-nhan-bong']}, 0 0 0 2px ${mau_toi['--mau-nhan-vien']};
            }
            #stv-anh-hop-anh[data-chu-de="light"] .stv-xem-anh-nut-tai:focus-visible {
                outline: none !important;
                box-shadow: 0 6px 20px ${mau_sang['--mau-nhan-bong']}, 0 0 0 2px ${mau_sang['--mau-nhan-vien']};
            }
            #stv-anh-hop-anh[data-chu-de="light"] .stv-xem-anh-nut-tai {
                background: ${mau_sang['--mau-nhan-gradient']};
                background-origin: border-box; background-clip: border-box;
                border-color: transparent;
                box-shadow: 0 4px 14px ${mau_sang['--mau-nhan-bong']};
            }
            #stv-anh-hop-anh[data-chu-de="light"] .stv-xem-anh-nut-tai:hover,
            #stv-anh-hop-anh[data-chu-de="light"] .stv-xem-anh-nut-tai:focus-visible {
                background: ${mau_sang['--mau-nhan-gradient-hover']};
                background-origin: border-box; background-clip: border-box;
                border-color: transparent;
                transform: translateY(-2px) scale(1.02);
                box-shadow: 0 6px 20px ${mau_sang['--mau-nhan-bong']};
            }
            #stv-anh-hop-anh .stv-xem-anh-nut-tai:active {
                transform: translateY(1px) scale(0.97) !important;
            }
            #stv-anh-hop-anh .stv-xem-anh-nut-tab:hover::after,
            #stv-anh-hop-anh .stv-xem-anh-nut-tai:hover::after {
                content: '';
                position: absolute;
                left: -2px;
                right: -2px;
                top: calc(100% - 3px);
                height: 8px;
            }
        `;
        (document.head || document.documentElement).appendChild(the_phong_cach);
    },

    // Tạo giao diện Mini Player và bong bóng thu gọn
    tao_bang_dieu_khien() {
        if (document.getElementById('stv-nho-trinh-phat')) return;
        this.dam_bao_phong_cach_trinh_phat();

        const trinh_phat = document.createElement('div');
        trinh_phat.id = 'stv-nho-trinh-phat';
        trinh_phat.classList.add('stv-trinh-phat-nho-an');
        trinh_phat.innerHTML = `
            <div class="stv-trinh-phat-nho-keo" id="stv-trinh-phat-nho-keo-xu-ly">
                <span class="stv-trinh-phat-nho-trang-thai-dau-cham" id="stv-trinh-phat-nho-dot"></span>
                <span class="stv-trinh-phat-nho-nhan">Đọc Truyện Cho Sáng Tác Việt</span>
                <button class="stv-trinh-phat-nho-toi-thieu-nut" id="stv-trinh-phat-nho-thu-gon" title="Thu nhỏ">
                    <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 15l-6-6-6 6"/></svg>
                </button>
            </div>
            <div class="stv-trinh-phat-nho-chap" id="stv-trinh-phat-nho-chap">Đang tải...</div>
            <div class="stv-trinh-phat-nho-thanh-boc">
                <div class="stv-trinh-phat-nho-thanh-nen"><div class="stv-trinh-phat-nho-thanh-lap-day" id="stv-trinh-phat-nho-thanh-lap-day"></div></div>
            </div>
            <div class="stv-trinh-phat-nho-dieu-khien">
                <button class="stv-trinh-phat-nho-nut stv-trinh-phat-nho-che-do-chuong" id="stv-trinh-phat-nho-che-do" title="Đổi chức năng tới/lùi (chương hoặc đoạn)" style="height: 28px; padding: 0 7px; font-weight: 700; min-width: 58px;">CHƯƠNG</button>
                <button class="stv-trinh-phat-nho-nut stv-trinh-phat-nho-nut-nho" id="stv-trinh-phat-nho-truoc" title="Lùi lại">
                    <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="19 20 9 12 19 4 19 20"/><line x1="5" y1="19" x2="5" y2="5"/></svg>
                </button>
                <button class="stv-trinh-phat-nho-nut stv-trinh-phat-nho-nut-phat stv-trinh-phat-nho-trang-thai-phat" id="stv-trinh-phat-nho-phat-tam-dung" title="Nghe">
                    <svg id="stv-trinh-phat-nho-icon-phat" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="currentColor" style="display:none"><polygon points="4 2 14 8 4 14"/></svg>
                    <svg id="stv-trinh-phat-nho-icon-tam-dung" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="currentColor" style="display:none"><rect x="4" y="2" width="3" height="12" rx="0.6"/><rect x="9" y="2" width="3" height="12" rx="0.6"/></svg>
                    <svg id="stv-trinh-phat-nho-icon-dang-nap" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="stv-trinh-phat-nho-vong-xoay" style="display:none"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
                </button>
                <button class="stv-trinh-phat-nho-nut stv-trinh-phat-nho-nut-nho" id="stv-trinh-phat-nho-tiep" title="Tiếp theo">
                    <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19"/></svg>
                </button>
                <div class="stv-trinh-phat-nho-phai">
                    <span class="stv-trinh-phat-nho-tien-do-van-ban" id="stv-trinh-phat-nho-tien-do-van-ban">-</span>
                    <span class="stv-trinh-phat-nho-cong-cu-huy-hieu" id="stv-trinh-phat-nho-cong-cu-huy-hieu" title="Nguồn đọc: Web Speech">WEB</span>
                </div>
            </div>
        `;
        document.body.appendChild(trinh_phat);

        const bong_bong = document.createElement('div');
        bong_bong.id = 'stv-nho-bong-bong';
        bong_bong.setAttribute('tabindex', '0');
        bong_bong.setAttribute('role', 'button');
        bong_bong.setAttribute('aria-label', 'Mở rộng bảng điều khiển đọc truyện');
        bong_bong.title = 'Mở rộng trình phát';
        bong_bong.classList.add('stv-trinh-phat-nho-an');
        bong_bong.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>';
        document.body.appendChild(bong_bong);

        doc_truyen_stv_tien_ich.doc_cai_dat_hop_nhat(
            ['trinh_phat_nho_trai', 'trinh_phat_nho_duoi', 'giao_dien_chu_de', 'che_do_trinh_phat_nho', 'dang_thu_gon_trinh_phat_nho'],
            du_lieu => {
                if (!du_lieu) return;
                const lam_tron_px = (gia_tri) => {
                    const so = parseFloat(gia_tri);
                    return Number.isFinite(so) ? `${Math.round(so)}px` : gia_tri;
                };
                if (du_lieu.trinh_phat_nho_trai !== undefined) {
                    const trai_chuan = lam_tron_px(du_lieu.trinh_phat_nho_trai);
                    trinh_phat.style.left = trai_chuan;
                    bong_bong.style.left = trai_chuan;
                    trinh_phat.style.right = 'auto';
                    bong_bong.style.right = 'auto';
                }
                if (du_lieu.trinh_phat_nho_duoi !== undefined) {
                    const duoi_chuan = lam_tron_px(du_lieu.trinh_phat_nho_duoi);
                    trinh_phat.style.bottom = duoi_chuan;
                    bong_bong.style.bottom = duoi_chuan;
                }
                const chu_de = doc_truyen_stv_tien_ich.giai_ma_chu_de(du_lieu.giao_dien_chu_de)
                    || (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
                trinh_phat.setAttribute('data-chu-de', chu_de);
                bong_bong.setAttribute('data-chu-de', chu_de);
                this.them_phong_cach(chu_de);

                this.che_do_nho_trinh_phat = doc_truyen_stv_tien_ich.giai_ma_che_do_nho_trinh_phat(du_lieu.che_do_trinh_phat_nho);
                this.dang_thu_nho_trinh_phat = doc_truyen_stv_tien_ich.giai_ma_co_hieu(du_lieu.dang_thu_gon_trinh_phat_nho, false);

                const nut_che_do = document.getElementById('stv-trinh-phat-nho-che-do');
                if (nut_che_do) {
                    const la_che_do_chuong = this.che_do_nho_trinh_phat === 'chapter';
                    nut_che_do.textContent = la_che_do_chuong ? 'CHƯƠNG' : 'ĐOẠN';
                    nut_che_do.classList.toggle('stv-trinh-phat-nho-che-do-chuong', la_che_do_chuong);
                    nut_che_do.classList.toggle('stv-trinh-phat-nho-che-do-doan', !la_che_do_chuong);
                }

                const doi_tuong_trinh_phat = doc_truyen_stv_tien_ich.trinh_phat_am_thanh;
                if (doi_tuong_trinh_phat) {
                    this.cap_nhat_bang_dieu_khien(doi_tuong_trinh_phat.chi_so_hien_tai, doi_tuong_trinh_phat.cac_doan.length, doi_tuong_trinh_phat.dang_phat, doi_tuong_trinh_phat.dang_tam_dung, doi_tuong_trinh_phat.dang_tai);
                }
            }
        );

        this.gan_su_kien();
        this.nap_danh_sach_dong_co_cache();
        if (doc_truyen_stv_tien_ich.trinh_phat_am_thanh) {
            this.cap_nhat_khoa_tab_khac(doc_truyen_stv_tien_ich.trinh_phat_am_thanh.thong_tin_tab_khac_dang_phat);
        }
    },

    // === Sự kiện thanh điều khiển nổi ===

    gan_su_kien() {
        document.getElementById('stv-trinh-phat-nho-phat-tam-dung').addEventListener('click', e => {
            e.stopPropagation();
            if (doc_truyen_stv_tien_ich.trinh_phat_am_thanh && doc_truyen_stv_tien_ich.trinh_phat_am_thanh.thong_tin_tab_khac_dang_phat) {
                this.hien_thong_bao_toast(this.tao_thong_bao_khoa_tab(doc_truyen_stv_tien_ich.trinh_phat_am_thanh.thong_tin_tab_khac_dang_phat));
                return;
            }
            doc_truyen_stv_tien_ich.trinh_phat_am_thanh.dao_trang_thai_phat();
        });

        document.getElementById('stv-trinh-phat-nho-che-do').addEventListener('click', e => {
            e.stopPropagation();
            this.che_do_nho_trinh_phat = this.che_do_nho_trinh_phat === 'chapter' ? 'chunk' : 'chapter';
            doc_truyen_stv_tien_ich.ghi_cai_dat_kep({ che_do_trinh_phat_nho: this.che_do_nho_trinh_phat });
            this.cap_nhat_bang_dieu_khien(doc_truyen_stv_tien_ich.trinh_phat_am_thanh.lay_chi_so_hien_tai(), doc_truyen_stv_tien_ich.trinh_phat_am_thanh.lay_tong_so_doan(), doc_truyen_stv_tien_ich.trinh_phat_am_thanh.dang_phat, doc_truyen_stv_tien_ich.trinh_phat_am_thanh.dang_tam_dung, doc_truyen_stv_tien_ich.trinh_phat_am_thanh.dang_tai);
        });

        document.getElementById('stv-trinh-phat-nho-truoc').addEventListener('click', e => {
            e.stopPropagation();
            if (this.che_do_nho_trinh_phat === 'chapter') doc_truyen_stv_tien_ich.trinh_phat_am_thanh.phat_chuong_truoc();
            else doc_truyen_stv_tien_ich.trinh_phat_am_thanh.nhay_doan('truoc');
        });

        document.getElementById('stv-trinh-phat-nho-tiep').addEventListener('click', e => {
            e.stopPropagation();
            if (this.che_do_nho_trinh_phat === 'chapter') doc_truyen_stv_tien_ich.trinh_phat_am_thanh.phat_chuong_tiep_theo();
            else doc_truyen_stv_tien_ich.trinh_phat_am_thanh.nhay_doan('tiep');
        });

        document.getElementById('stv-trinh-phat-nho-thu-gon').addEventListener('click', e => {
            e.stopPropagation();
            this.dang_thu_nho_trinh_phat = true;
            doc_truyen_stv_tien_ich.ghi_cai_dat_kep({ dang_thu_gon_trinh_phat_nho: true });
            this.cap_nhat_bang_dieu_khien(doc_truyen_stv_tien_ich.trinh_phat_am_thanh.lay_chi_so_hien_tai(), doc_truyen_stv_tien_ich.trinh_phat_am_thanh.lay_tong_so_doan(), doc_truyen_stv_tien_ich.trinh_phat_am_thanh.dang_phat, doc_truyen_stv_tien_ich.trinh_phat_am_thanh.dang_tam_dung, doc_truyen_stv_tien_ich.trinh_phat_am_thanh.dang_tai);
        });

        const bong_bong_nut = document.getElementById('stv-nho-bong-bong');
        const mo_rong_tu_bong_bong = () => {
            this.dang_thu_nho_trinh_phat = false;
            doc_truyen_stv_tien_ich.ghi_cai_dat_kep({ dang_thu_gon_trinh_phat_nho: false });
            this.cap_nhat_bang_dieu_khien(doc_truyen_stv_tien_ich.trinh_phat_am_thanh.lay_chi_so_hien_tai(), doc_truyen_stv_tien_ich.trinh_phat_am_thanh.lay_tong_so_doan(), doc_truyen_stv_tien_ich.trinh_phat_am_thanh.dang_phat, doc_truyen_stv_tien_ich.trinh_phat_am_thanh.dang_tam_dung, doc_truyen_stv_tien_ich.trinh_phat_am_thanh.dang_tai);
        };
        bong_bong_nut.addEventListener('click', mo_rong_tu_bong_bong);
        bong_bong_nut.addEventListener('keydown', e => {
            if (e.key === 'Enter' || e.key === ' ' || e.code === 'Space') {
                e.preventDefault();
                e.stopPropagation();
                mo_rong_tu_bong_bong();
            }
        });

        let dang_keo = false, toa_do_ngang_dau, toa_do_y_dau, vi_tri_trai_dau, vi_tri_duoi_dau;
        const tay_cam = document.getElementById('stv-trinh-phat-nho-keo-xu-ly');
        const bang_dieu_khien = document.getElementById('stv-nho-trinh-phat');
        const bong_bong = document.getElementById('stv-nho-bong-bong');

        const bat_dau_keo = (e) => {
            dang_keo = true;
            const cx = e.touches ? e.touches[0].clientX : e.clientX;
            const cy = e.touches ? e.touches[0].clientY : e.clientY;
            const r = bang_dieu_khien.getBoundingClientRect();
            toa_do_ngang_dau = cx; toa_do_y_dau = cy;
            vi_tri_trai_dau = Math.round(r.left);
            vi_tri_duoi_dau = Math.round(window.innerHeight - r.bottom);
            e.preventDefault();
        };

        const khi_keo = (e) => {
            if (!dang_keo) return;
            const cx = e.touches ? e.touches[0].clientX : e.clientX;
            const cy = e.touches ? e.touches[0].clientY : e.clientY;
            const vi_tri_trai_moi = Math.round(Math.max(0, Math.min(window.innerWidth - bang_dieu_khien.offsetWidth, vi_tri_trai_dau + (cx - toa_do_ngang_dau))));
            const vi_tri_duoi_moi = Math.round(Math.max(0, Math.min(window.innerHeight - bang_dieu_khien.offsetHeight, vi_tri_duoi_dau - (cy - toa_do_y_dau))));
            bang_dieu_khien.style.left = vi_tri_trai_moi + 'px';
            bang_dieu_khien.style.bottom = vi_tri_duoi_moi + 'px';
            bang_dieu_khien.style.right = 'auto';
            bong_bong.style.left = vi_tri_trai_moi + 'px';
            bong_bong.style.bottom = vi_tri_duoi_moi + 'px';
            bong_bong.style.right = 'auto';
        };

        const ket_thuc_keo = () => {
            if (dang_keo) {
                dang_keo = false;
                doc_truyen_stv_tien_ich.ghi_cai_dat_kep({
                    trinh_phat_nho_trai: bang_dieu_khien.style.left,
                    trinh_phat_nho_duoi: bang_dieu_khien.style.bottom
                });
            }
        };

        tay_cam.addEventListener('mousedown', bat_dau_keo);
        tay_cam.addEventListener('touchstart', bat_dau_keo, { passive: false });
        document.addEventListener('mousemove', khi_keo);
        document.addEventListener('touchmove', khi_keo, { passive: false });
        document.addEventListener('mouseup', ket_thuc_keo);
        document.addEventListener('touchend', ket_thuc_keo);
    },

// === Giao diện và khóa đồng bộ đa tab ===

    // Chỉ đổi SVG nút chính khi trạng thái biểu tượng đổi
    cap_nhat_bieu_tuong_nut_phat(trang_thai_bieu_tuong) {
        const bieu_tuong_phat = document.getElementById('stv-trinh-phat-nho-icon-phat');
        const bieu_tuong_tam_dung = document.getElementById('stv-trinh-phat-nho-icon-tam-dung');
        const bieu_tuong_dang_tai = document.getElementById('stv-trinh-phat-nho-icon-dang-nap');
        if (!bieu_tuong_phat || !bieu_tuong_tam_dung || !bieu_tuong_dang_tai) return;

        if (this.trang_thai_bieu_tuong_nut === trang_thai_bieu_tuong
            && (trang_thai_bieu_tuong !== 'dang_tai' || bieu_tuong_dang_tai.style.display !== 'none')) {
            return;
        }
        this.trang_thai_bieu_tuong_nut = trang_thai_bieu_tuong;

        if (trang_thai_bieu_tuong === 'dang_tai') {
            bieu_tuong_dang_tai.style.setProperty('display', 'inline-block', 'important');
            bieu_tuong_dang_tai.style.setProperty('animation', 'stv-spin 0.8s linear infinite', 'important');
            bieu_tuong_dang_tai.style.setProperty('animation-play-state', 'running', 'important');
            bieu_tuong_phat.style.setProperty('display', 'none', 'important');
            bieu_tuong_tam_dung.style.setProperty('display', 'none', 'important');
        } else if (trang_thai_bieu_tuong === 'tam_dung') {
            bieu_tuong_dang_tai.style.setProperty('display', 'none', 'important');
            bieu_tuong_phat.style.setProperty('display', 'none', 'important');
            bieu_tuong_tam_dung.style.setProperty('display', 'block', 'important');
        } else {
            bieu_tuong_dang_tai.style.setProperty('display', 'none', 'important');
            bieu_tuong_tam_dung.style.setProperty('display', 'none', 'important');
            bieu_tuong_phat.style.setProperty('display', 'block', 'important');
        }
    },

    // Cập nhật trạng thái, tiến độ trên Mini Player
    cap_nhat_bang_dieu_khien(chi_so_hien_tai, tong_so_doan, dang_phat, dang_tam_dung, dang_tai = false) {
        if (!document.getElementById('stv-nho-trinh-phat-phong-cach')) this.dam_bao_phong_cach_trinh_phat();
        const bang_dieu_khien = document.getElementById('stv-nho-trinh-phat');
        const bong_bong = document.getElementById('stv-nho-bong-bong');
        if (!bang_dieu_khien || !bong_bong) return;

        const la_gioi_thieu = doc_truyen_stv_tien_ich.phan_tich_stv.la_trang_gioi_thieu_stv();
        const the_chua = !la_gioi_thieu && (doc_truyen_stv_tien_ich.phan_tich_stv.tim_khung_noi_dung_hien_tai() || document.querySelector('.contentbox'));
        const co_canh_bao = document.getElementById('stv-canh-bao-ma-hoa');

        if (!the_chua && !co_canh_bao) {
            bang_dieu_khien.classList.add('stv-trinh-phat-nho-an');
            bong_bong.classList.add('stv-trinh-phat-nho-an');
            return;
        }

        const dang_phat_thuc_su = dang_phat && !dang_tam_dung;
        const dang_hoat_dong = dang_phat || dang_tam_dung;

        const nguon_chuong = document.getElementById('bookchapnameholder');
        const the_chuong = document.getElementById('stv-trinh-phat-nho-chap');
        if (the_chuong) {
            let noi_dung_hien_thi = '';
            if (doc_truyen_stv_tien_ich.trinh_phat_am_thanh.cac_doan && doc_truyen_stv_tien_ich.trinh_phat_am_thanh.cac_doan[chi_so_hien_tai]) {
                noi_dung_hien_thi = doc_truyen_stv_tien_ich.trinh_phat_am_thanh.cac_doan[chi_so_hien_tai].text;
            }
            if (!noi_dung_hien_thi || noi_dung_hien_thi.length < 5) {
                noi_dung_hien_thi = (nguon_chuong ? nguon_chuong.innerText.trim() : '');
            }
            if (noi_dung_hien_thi === '-' || !noi_dung_hien_thi) noi_dung_hien_thi = 'Đang tải nội dung...';

            noi_dung_hien_thi = noi_dung_hien_thi.replace(/Sáng Tác Việt Chấm Cơm/gi, 'sangtacviet.com');

            the_chuong.textContent = noi_dung_hien_thi;
        }

        const thanh_day = document.getElementById('stv-trinh-phat-nho-thanh-lap-day');
        const the_tien_do = document.getElementById('stv-trinh-phat-nho-tien-do-van-ban');
        if (thanh_day) thanh_day.style.width = tong_so_doan > 0 ? Math.round(((chi_so_hien_tai + 1) / tong_so_doan) * 100) + '%' : '0%';
        if (the_tien_do) the_tien_do.textContent = tong_so_doan > 0 ? `${chi_so_hien_tai + 1}/${tong_so_doan}` : '-';

        const tab_khac = doc_truyen_stv_tien_ich.trinh_phat_am_thanh ? doc_truyen_stv_tien_ich.trinh_phat_am_thanh.thong_tin_tab_khac_dang_phat : null;
        const trang_thai_bieu_tuong = tab_khac
            ? 'khoa'
            : (dang_tai ? 'dang_tai' : (dang_phat_thuc_su ? 'tam_dung' : 'phat'));
        this.cap_nhat_bieu_tuong_nut_phat(trang_thai_bieu_tuong);

        const nut_che_do = document.getElementById('stv-trinh-phat-nho-che-do');
        if (nut_che_do) {
            const la_che_do_chuong = this.che_do_nho_trinh_phat === 'chapter';
            nut_che_do.textContent = la_che_do_chuong ? 'CHƯƠNG' : 'ĐOẠN';
            nut_che_do.classList.toggle('stv-trinh-phat-nho-che-do-chuong', la_che_do_chuong);
            nut_che_do.classList.toggle('stv-trinh-phat-nho-che-do-doan', !la_che_do_chuong);
            nut_che_do.style.color = '';
            nut_che_do.style.borderColor = '';
            nut_che_do.style.background = '';
        }

        const the_cong_cu = document.getElementById('stv-trinh-phat-nho-cong-cu-huy-hieu');
        if (the_cong_cu && doc_truyen_stv_tien_ich.trinh_phat_am_thanh) {
            this.cap_nhat_huy_hieu_cong_cu(the_cong_cu, doc_truyen_stv_tien_ich.trinh_phat_am_thanh);
        }

        if (this.dang_thu_nho_trinh_phat) {
            bang_dieu_khien.classList.add('stv-trinh-phat-nho-an');
            bong_bong.classList.remove('stv-trinh-phat-nho-an');
            if (dang_phat_thuc_su) bong_bong.classList.add('stv-dang-phat');
            else bong_bong.classList.remove('stv-dang-phat');
        } else {
            bang_dieu_khien.classList.remove('stv-trinh-phat-nho-an');
            bong_bong.classList.add('stv-trinh-phat-nho-an');
            const cham_trang_thai = document.getElementById('stv-trinh-phat-nho-dot');
            if (cham_trang_thai) {
                if (tab_khac) cham_trang_thai.className = 'stv-trinh-phat-nho-trang-thai-dau-cham da-dung';
                else if (dang_tai) cham_trang_thai.className = 'stv-trinh-phat-nho-trang-thai-dau-cham dang-tai';
                else if (dang_phat_thuc_su) cham_trang_thai.className = 'stv-trinh-phat-nho-trang-thai-dau-cham';
                else if (dang_hoat_dong) cham_trang_thai.className = 'stv-trinh-phat-nho-trang-thai-dau-cham tam-dung';
                else cham_trang_thai.className = 'stv-trinh-phat-nho-trang-thai-dau-cham da-dung';
            }
        }

        const nut_phat = document.getElementById('stv-trinh-phat-nho-phat-tam-dung');
        if (nut_phat) {
            let lop_muc_tieu = 'stv-trinh-phat-nho-trang-thai-phat';
            let nhan_nut_phat = 'Nghe';
            if (!tab_khac) {
                if (dang_tai || dang_phat_thuc_su) {
                    lop_muc_tieu = 'stv-trinh-phat-nho-trang-thai-tam-dung';
                    nhan_nut_phat = 'Tạm dừng';
                } else if ((dang_phat && dang_tam_dung) || (!dang_phat && chi_so_hien_tai > 0)) {
                    lop_muc_tieu = 'stv-trinh-phat-nho-trang-thai-tiep-tuc';
                    nhan_nut_phat = 'Tiếp tục';
                }
            } else {
                nhan_nut_phat = this.tao_chuoi_chu_thich_khoa_tab(tab_khac);
            }
            if (!nut_phat.classList.contains(lop_muc_tieu)) {
                nut_phat.classList.remove('stv-trinh-phat-nho-trang-thai-phat', 'stv-trinh-phat-nho-trang-thai-tam-dung', 'stv-trinh-phat-nho-trang-thai-tiep-tuc');
                nut_phat.classList.add(lop_muc_tieu);
            }
            const da_khoa = nut_phat.classList.contains('stv-trinh-phat-nho-da-khoa');
            if (Boolean(tab_khac) !== da_khoa) {
                nut_phat.classList.toggle('stv-trinh-phat-nho-da-khoa', Boolean(tab_khac));
            }
            if (nut_phat.title !== nhan_nut_phat) {
                nut_phat.title = nhan_nut_phat;
            }
        }
    },

    // Tạo nội dung toast khi tab khác đang phát
    tao_thong_bao_khoa_tab(tab_dang_phat) {
        const dong_mot = 'Đang có trang truyện khác đang phát!';
        if (!tab_dang_phat || !tab_dang_phat.ten_truyen) return dong_mot;
        const dong_hai = tab_dang_phat.ten_chuong
            ? `${tab_dang_phat.ten_truyen}: ${tab_dang_phat.ten_chuong} đang phát...`
            : `${tab_dang_phat.ten_truyen} đang phát...`;
        return `${dong_mot}\n${dong_hai}`;
    },

    // Tạo chuỗi tooltip khi nút phát bị khóa tab
    tao_chuoi_chu_thich_khoa_tab(tab_dang_phat) {
        if (!tab_dang_phat || !tab_dang_phat.ten_truyen) return 'Đang có truyện khác đang phát...';
        return tab_dang_phat.ten_chuong
            ? `${tab_dang_phat.ten_truyen}: ${tab_dang_phat.ten_chuong} đang phát...`
            : `${tab_dang_phat.ten_truyen} đang phát...`;
    },

    // Cập nhật trạng thái khóa phát trên Mini Player
    cap_nhat_khoa_tab_khac(tab_dang_phat) {
        const nut_phat = document.getElementById('stv-trinh-phat-nho-phat-tam-dung');
        if (!nut_phat) return;
        if (tab_dang_phat) {
            if (!nut_phat.classList.contains('stv-trinh-phat-nho-trang-thai-phat')) {
                nut_phat.classList.remove('stv-trinh-phat-nho-trang-thai-tam-dung', 'stv-trinh-phat-nho-trang-thai-tiep-tuc');
                nut_phat.classList.add('stv-trinh-phat-nho-trang-thai-phat');
            }
            if (!nut_phat.classList.contains('stv-trinh-phat-nho-da-khoa')) {
                nut_phat.classList.add('stv-trinh-phat-nho-da-khoa');
            }
            const nhan_khoa = this.tao_chuoi_chu_thich_khoa_tab(tab_dang_phat);
            if (nut_phat.title !== nhan_khoa) nut_phat.title = nhan_khoa;
            const cham_trang_thai = document.getElementById('stv-trinh-phat-nho-dot');
            if (cham_trang_thai) cham_trang_thai.className = 'stv-trinh-phat-nho-trang-thai-dau-cham da-dung';
            this.cap_nhat_bieu_tuong_nut_phat('khoa');
        } else {
            nut_phat.classList.remove('stv-trinh-phat-nho-da-khoa');
            const trinh_phat = doc_truyen_stv_tien_ich.trinh_phat_am_thanh;
            if (trinh_phat && typeof this.cap_nhat_bang_dieu_khien === 'function') {
                this.cap_nhat_bang_dieu_khien(
                    trinh_phat.chi_so_hien_tai,
                    trinh_phat.cac_doan.length,
                    trinh_phat.dang_phat,
                    trinh_phat.dang_tam_dung,
                    trinh_phat.dang_tai
                );
                return;
            }
            if (nut_phat.classList.contains('stv-trinh-phat-nho-trang-thai-tam-dung')) nut_phat.title = 'Tạm dừng';
            else if (nut_phat.classList.contains('stv-trinh-phat-nho-trang-thai-tiep-tuc')) nut_phat.title = 'Tiếp tục';
            else nut_phat.title = 'Nghe';
        }
    },

    // Chuyển tiếp hiển thị thông báo toast ra trang
    hien_thong_bao_toast(tin_nhan, thoi_gian_ms = 2500) {
        if (doc_truyen_stv_tien_ich.chinh_stv && typeof doc_truyen_stv_tien_ich.chinh_stv.hien_thong_bao_toast === 'function') {
            doc_truyen_stv_tien_ich.chinh_stv.hien_thong_bao_toast(tin_nhan, thoi_gian_ms);
        }
    }
};

// === Bộ điều khiển và sự kiện phím ===

doc_truyen_stv_tien_ich.chinh_stv = {
    bat_phim_tat: true,

    thoi_diem_dung_ngu: null,

    id_dong_ho_ngu: null,

    dung_sau_chuong: 0,

    cau_hinh_dung_tuy_chon: null,

    da_het_gio_ngu_phien: false,

    dong_ho_luu_dong_bo: null,
    du_lieu_cho_dong_bo: {},

    // Gom chậm thao tác ghi cấu hình đồng bộ 800ms
    luu_dong_bo_hoan(khoa, gia_tri) {
        this.du_lieu_cho_dong_bo[khoa] = gia_tri;
        if (this.dong_ho_luu_dong_bo) clearTimeout(this.dong_ho_luu_dong_bo);
        this.dong_ho_luu_dong_bo = setTimeout(() => {
            this.xa_dong_bo_hoan();
        }, 350);
    },

    // Xả ngay bộ đệm lưu cài đặt khi đóng trang
    xa_dong_bo_hoan() {
        if (this.dong_ho_luu_dong_bo) {
            clearTimeout(this.dong_ho_luu_dong_bo);
            this.dong_ho_luu_dong_bo = null;
        }
        const du_lieu_luu = { ...this.du_lieu_cho_dong_bo };
        this.du_lieu_cho_dong_bo = {};
        if (Object.keys(du_lieu_luu).length > 0 && doc_truyen_stv_tien_ich.ghi_cai_dat_kep) {
            doc_truyen_stv_tien_ich.ghi_cai_dat_kep(du_lieu_luu);
        }
    },

    // Cập nhật thuộc tính chủ đề trên UI nổi
    cap_nhat_chu_de(chu_de_moi) {
        const trinh_phat_nho = document.getElementById('stv-nho-trinh-phat');
        const mb = document.getElementById('stv-nho-bong-bong');
        const hop_xem_anh = document.getElementById('stv-anh-hop-anh');
        if (trinh_phat_nho) trinh_phat_nho.setAttribute('data-chu-de', chu_de_moi);
        if (mb) mb.setAttribute('data-chu-de', chu_de_moi);
        if (hop_xem_anh) hop_xem_anh.setAttribute('data-chu-de', chu_de_moi);
        doc_truyen_stv_tien_ich.giao_dien_stv.them_phong_cach(chu_de_moi);
    },

// === Khởi tạo và điều khiển trình phát ===

    // Chuyển tiếp cập nhật bảng điều khiển nổi
    cap_nhat_bang_dieu_khien(chi_so_hien_tai, tong_so_doan, dang_phat, dang_tam_dung, dang_tai = false) {
        if (doc_truyen_stv_tien_ich.giao_dien_stv && typeof doc_truyen_stv_tien_ich.giao_dien_stv.cap_nhat_bang_dieu_khien === 'function') {
            doc_truyen_stv_tien_ich.giao_dien_stv.cap_nhat_bang_dieu_khien(chi_so_hien_tai, tong_so_doan, dang_phat, dang_tam_dung, dang_tai);
        }
    },

    da_san_sang: false,
    chu_ky_chuong_da_xu_ly: '',

    phim_tat_tuy_chinh: {
        phat_tam_dung: 'K', phat_lai: 'R', truoc_chuong: 'ArrowLeft', tiep_chuong: 'ArrowRight',
        am_luong_tang: 'ArrowUp', am_luong_giam: 'ArrowDown', toc_do_tang: ']', toc_do_giam: '[', tiep_doan: '.', truoc_doan: ','
    },

    // Khởi tạo hệ thống đọc, lưu trữ và giao diện nổi
    async khoi_tao() {
        if (!doc_truyen_stv_tien_ich.la_ngu_canh_hop_le()) return;
        try {
            await doc_truyen_stv_tien_ich.luu_tru_stv.khoi_tao();
            doc_truyen_stv_tien_ich.trinh_phat_am_thanh.khoi_tao();
            doc_truyen_stv_tien_ich.giao_dien_stv.tao_bang_dieu_khien();

            doc_truyen_stv_tien_ich.doc_cai_dat_hop_nhat(['phim_tat_tuy_chinh', 'cau_hinh_dung_tuy_chinh', 'dung_sau_so_chuong', 'bat_phim_tat'], du_lieu => {
                if (!du_lieu) return;
                this.phim_tat_tuy_chinh = doc_truyen_stv_tien_ich.giai_ma_phim_tat(du_lieu.phim_tat_tuy_chinh);
                if (du_lieu.cau_hinh_dung_tuy_chinh) this.cau_hinh_dung_tuy_chon = du_lieu.cau_hinh_dung_tuy_chinh;
                if (du_lieu.dung_sau_so_chuong !== undefined) this.dung_sau_chuong = du_lieu.dung_sau_so_chuong;
                this.bat_phim_tat = doc_truyen_stv_tien_ich.giai_ma_co_hieu(du_lieu.bat_phim_tat, true);
                document.addEventListener('keydown', su_kien => this.xu_ly_phim_tat(su_kien), true);
            });
        } catch (bo_qua) { }

        window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', e => {
            doc_truyen_stv_tien_ich.doc_cai_dat_hop_nhat(['giao_dien_chu_de'], du_lieu => {
                if (du_lieu && !doc_truyen_stv_tien_ich.giai_ma_chu_de(du_lieu.giao_dien_chu_de)) {
                    this.cap_nhat_chu_de(e.matches ? 'light' : 'dark');
                }
            });
        });

        if (doc_truyen_stv_tien_ich.la_ngu_canh_hop_le()) {
            chrome.storage.onChanged.addListener((thay_doi, vung_chon) => {
                const vung_nguon_sync = chrome.storage?.sync ? 'sync' : 'local';
                if (vung_chon === vung_nguon_sync) {
                    if (thay_doi.bat_phim_tat) {
                        this.bat_phim_tat = doc_truyen_stv_tien_ich.giai_ma_co_hieu(thay_doi.bat_phim_tat.newValue, true);
                    }
                    if (thay_doi.giao_dien_chu_de) {
                        const da_chinh = doc_truyen_stv_tien_ich.giai_ma_chu_de(thay_doi.giao_dien_chu_de.newValue);
                        const chu_de_moi = da_chinh || (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
                        this.cap_nhat_chu_de(chu_de_moi);
                    }
                    if (thay_doi.cau_hinh_dung_tuy_chinh) this.cau_hinh_dung_tuy_chon = thay_doi.cau_hinh_dung_tuy_chinh.newValue;
                    if (thay_doi.phim_tat_tuy_chinh) {
                        this.phim_tat_tuy_chinh = doc_truyen_stv_tien_ich.giai_ma_phim_tat(thay_doi.phim_tat_tuy_chinh.newValue);
                    }
                    if (thay_doi.dung_sau_so_chuong) this.dung_sau_chuong = thay_doi.dung_sau_so_chuong.newValue || 0;
                }
                if (vung_chon === 'local') {
                    if (thay_doi.tu_dien_tuy_chinh) {
                        doc_truyen_stv_tien_ich.luu_tru_stv.cap_nhat_tu_dien(thay_doi.tu_dien_tuy_chinh.newValue || []);
                        doc_truyen_stv_tien_ich.trinh_phat_am_thanh.cap_nhat_tu_dien_dong();
                    }
                    if (thay_doi.cong_cu_tuy_chinh && doc_truyen_stv_tien_ich.giao_dien_stv) {
                        doc_truyen_stv_tien_ich.giao_dien_stv.danh_sach_dong_co_cache = thay_doi.cong_cu_tuy_chinh.newValue || [];
                        const trinh_phat = doc_truyen_stv_tien_ich.trinh_phat_am_thanh;
                        if (trinh_phat) {
                            doc_truyen_stv_tien_ich.giao_dien_stv.cap_nhat_bang_dieu_khien(trinh_phat.chi_so_hien_tai, trinh_phat.cac_doan.length, trinh_phat.dang_phat, trinh_phat.dang_tam_dung, trinh_phat.dang_tai);
                        }
                    }
                    if (thay_doi.moc_hen_gio_ngu) {
                        if (this.id_dong_ho_ngu) {
                            clearTimeout(this.id_dong_ho_ngu);
                            this.id_dong_ho_ngu = null;
                        }
                        const moc_moi = thay_doi.moc_hen_gio_ngu.newValue;
                        if (typeof moc_moi === 'number' && moc_moi > 0) {
                            const con_lai = moc_moi - Date.now();
                            if (con_lai > 0) {
                                this.da_het_gio_ngu_phien = false;
                                this.thoi_diem_dung_ngu = moc_moi;
                                this.id_dong_ho_ngu = setTimeout(() => this.xu_ly_khi_het_gio_ngu(), con_lai);
                            } else {
                                this.xu_ly_khi_het_gio_ngu();
                            }
                        } else {
                            this.thoi_diem_dung_ngu = null;
                        }
                    }
                }
            });

            chrome.runtime.onMessage.addListener((tin_nhan, nguoi_gui, gui_phan_hoi) => {
                this.xu_ly_tin_nhan(tin_nhan, gui_phan_hoi);
                return true;
            });
        }

        window.addEventListener('pagehide', () => {
            try {
                this.xa_dong_bo_hoan();
                if (!doc_truyen_stv_tien_ich.la_ngu_canh_hop_le()) return;
                if (doc_truyen_stv_tien_ich.luu_tru_stv && doc_truyen_stv_tien_ich.luu_tru_stv.ghi_luu_danh_sach_ngay) {
                    doc_truyen_stv_tien_ich.luu_tru_stv.ghi_luu_danh_sach_ngay();
                }
                const trinh_phat = doc_truyen_stv_tien_ich.trinh_phat_am_thanh;
                if (trinh_phat && (trinh_phat.dang_phat || trinh_phat.dang_tam_dung)) {
                    trinh_phat.dung_phat(trinh_phat.thong_tin_tab_khac_dang_phat ? { nhuong_tab_khac: true } : null);
                }
                if (doc_truyen_stv_tien_ich.la_ngu_canh_hop_le()) {
                    chrome.runtime.sendMessage({ hanh_dong: 'huy_tat_ca' });
                    chrome.storage.local.remove('trang_thai_hoat_dong_cuoi');
                }
            } catch (e) {
            }
        });

        this.kiem_tra_tu_dong_phat();
        this.thiet_lap_quan_sat_noi_dung();
        this.da_san_sang = true;
    },

    // Theo dõi DOM khi STV tải chương AJAX
    thiet_lap_quan_sat_noi_dung() {
        const muc_tieu = document.getElementById('inner') || document.getElementById('content-container') || document.body;
        if (!muc_tieu) return;
        const bo_chon_tien_ich = '#stv-nut-thu-lai-web, #stv-canh-bao-ma-hoa, #stv-nho-trinh-phat, #stv-nho-bong-bong, #stv-phim-tat-toast, #stv-anh-hop-anh, #stv-thong-bao-lightbox, #stv-hop-thoai-luu-tru, [data-stv-hop-thoai]';
        const la_the_cua_tien_ich = (the) => {
            if (!the || typeof the.closest !== 'function') return false;
            const the_gan = the.closest(`${bo_chon_tien_ich}, .tts-doan`);
            return Boolean(the_gan && the_gan.matches && the_gan.matches(bo_chon_tien_ich));
        };

        let dong_ho_hoan = null;
        const bo_quan_sat = new MutationObserver((danh_sach_bien_doi) => {
            const phan_tich = doc_truyen_stv_tien_ich.phan_tich_stv;
            if (phan_tich && phan_tich.dang_boc_dom) return;
            const co_thay_doi_noi_dung = Array.isArray(danh_sach_bien_doi)
                ? danh_sach_bien_doi.some(bien_doi => bien_doi && !la_the_cua_tien_ich(bien_doi.target))
                : true;
            if (!co_thay_doi_noi_dung) return;

            if (dong_ho_hoan) clearTimeout(dong_ho_hoan);
            dong_ho_hoan = setTimeout(() => {
                const trinh_phat_noi_bo = doc_truyen_stv_tien_ich.trinh_phat_am_thanh;
                const phan_tich_hien_tai = doc_truyen_stv_tien_ich.phan_tich_stv;
                if (!trinh_phat_noi_bo || !phan_tich_hien_tai) return;

                const the_luu_cu = trinh_phat_noi_bo.cac_the_da_luu;
                const so_doan_cu = the_luu_cu
                    ? the_luu_cu.filter(muc_truyen_tam => !muc_truyen_tam.la_ten_truyen && !muc_truyen_tam.la_ten_chuong).length
                    : 0;
                const khung_cu = trinh_phat_noi_bo.khung_noi_dung_da_phan_tich;
                const dang_doc_on_dinh = Boolean(
                    (trinh_phat_noi_bo.dang_phat || trinh_phat_noi_bo.dang_tam_dung) &&
                    so_doan_cu > 1 &&
                    khung_cu &&
                    khung_cu.isConnected &&
                    !phan_tich_hien_tai.co_noi_dung_chua_boc(khung_cu)
                );
                if (!dang_doc_on_dinh) phan_tich_hien_tai.xoa_cache_khung_noi_dung();

                const khung_hop_le = phan_tich_hien_tai.tim_khung_noi_dung_hien_tai();
                if (khung_hop_le) {
                    if (trinh_phat_noi_bo.dong_bo_doan_neu_thay_doi()) {
                        phan_tich_hien_tai.kiem_tra_ma_hoa();
                        if (sessionStorage.getItem('tu_dong_doc_khi_tai_trang') === 'true' && !this.da_het_gio_ngu_phien && !trinh_phat_noi_bo.dang_phat && !trinh_phat_noi_bo.dang_tam_dung) {
                            sessionStorage.removeItem('tu_dong_doc_khi_tai_trang');
                            this.xu_ly_tu_dong_sau_nap_chuong();
                        } else {
                            trinh_phat_noi_bo.phat_tin_nhan_trang_thai();
                        }
                    }
                } else if (trinh_phat_noi_bo.cac_doan && trinh_phat_noi_bo.cac_doan.length > 0 && !trinh_phat_noi_bo.dang_phat && !trinh_phat_noi_bo.dang_tam_dung) {
                    trinh_phat_noi_bo.dat_lai_bo_dem_doan();
                    trinh_phat_noi_bo.phat_tin_nhan_trang_thai();
                }
            }, 250);
        });
        bo_quan_sat.observe(muc_tieu, { childList: true, subtree: true });
    },

    // Xử lý dừng phát khi hết giờ hẹn
    xu_ly_khi_het_gio_ngu() {
        this.thoi_diem_dung_ngu = null;
        this.id_dong_ho_ngu = null;
        if (doc_truyen_stv_tien_ich.la_ngu_canh_hop_le()) {
            try { chrome.storage.local.remove('moc_hen_gio_ngu'); } catch (bo_qua) { }
        }
        if (this.cau_hinh_dung_tuy_chon && this.cau_hinh_dung_tuy_chon.toan_tu === 'and') {
            const dieu_khien_chuong = [this.cau_hinh_dung_tuy_chon.left, this.cau_hinh_dung_tuy_chon.right].find(muc_ba => muc_ba && muc_ba.type === 'chapters');
            if (dieu_khien_chuong && this.dung_sau_chuong > 0) return;
        }
        this.da_het_gio_ngu_phien = true;
        try { sessionStorage.removeItem('tu_dong_doc_khi_tai_trang'); } catch (bo_qua) { }
        this.dung_sau_chuong = 0;
        this.cau_hinh_dung_tuy_chon = null;
        doc_truyen_stv_tien_ich.trinh_phat_am_thanh.dung_phat();
        doc_truyen_stv_tien_ich.xoa_cai_dat_kep(['cau_hinh_dung_tuy_chinh', 'thoi_gian_dung', 'moc_thoi_gian_dung', 'dung_sau_so_chuong']);
    },

    // === Xử lý thông điệp từ popup và nền ===

    xu_ly_tin_nhan(tin_nhan, gui_phan_hoi) {
        if (tin_nhan.hanh_dong === 'dao_trang_thai_phat') {
            doc_truyen_stv_tien_ich.trinh_phat_am_thanh.dao_trang_thai_phat();
            gui_phan_hoi({ thanh_cong: true });
        } else if (tin_nhan.hanh_dong === 'dung_phat' || tin_nhan.hanh_dong === 'dung_phat_nhuong_tab') {
            const nhuong_tab_khac = tin_nhan.hanh_dong === 'dung_phat_nhuong_tab' || Boolean(tin_nhan.nhuong_tab_khac);
            doc_truyen_stv_tien_ich.trinh_phat_am_thanh.dung_phat(nhuong_tab_khac ? { nhuong_tab_khac: true } : null);
            gui_phan_hoi({ thanh_cong: true });
        } else if (tin_nhan.hanh_dong === 'chuong_tiep') {
            const thong_bao = doc_truyen_stv_tien_ich.trinh_phat_am_thanh.phat_chuong_tiep_theo(false);
            gui_phan_hoi({ thanh_cong: true, thong_bao: thong_bao });
        } else if (tin_nhan.hanh_dong === 'chuong_truoc') {
            const thong_bao = doc_truyen_stv_tien_ich.trinh_phat_am_thanh.phat_chuong_truoc();
            gui_phan_hoi({ thanh_cong: true, thong_bao: thong_bao });
        } else if (tin_nhan.hanh_dong === 'phat_lai') {
            const trinh_phat = doc_truyen_stv_tien_ich.trinh_phat_am_thanh;
            if (trinh_phat.thong_tin_tab_khac_dang_phat) {
                trinh_phat.bat_dau_phat(0);
            } else {
                trinh_phat.dung_phat({ giu_khoa_tab: true });
                trinh_phat.bat_dau_phat(0);
            }
            gui_phan_hoi({ thanh_cong: true });
        } else if (tin_nhan.hanh_dong === 'cap_nhat_cai_dat') {
            const trinh_phat = doc_truyen_stv_tien_ich.trinh_phat_am_thanh;
            if (tin_nhan.toc_do !== undefined) {
                const gia_tri_toc_do = parseFloat(tin_nhan.toc_do);
                if (!isNaN(gia_tri_toc_do)) {
                    trinh_phat.toc_do = gia_tri_toc_do;
                    if (trinh_phat.doi_tuong_am_thanh) {
                        trinh_phat.doi_tuong_am_thanh.playbackRate = gia_tri_toc_do;
                    }
                }
            }
            if (tin_nhan.am_luong !== undefined) {
                const gia_tri_am_luong = parseFloat(tin_nhan.am_luong);
                if (!isNaN(gia_tri_am_luong)) {
                    trinh_phat.am_luong = gia_tri_am_luong;
                    trinh_phat.ap_dung_am_luong_hien_tai();
                }
            }
            if (tin_nhan.nghi_dau_phay !== undefined) {
                trinh_phat.thoi_gian_nghi_phay = tin_nhan.nghi_dau_phay;
            }
            if (tin_nhan.nghi_dau_cham !== undefined) {
                trinh_phat.thoi_gian_nghi_cham = tin_nhan.nghi_dau_cham;
            }
            if (tin_nhan.nghi_xuong_dong !== undefined) {
                trinh_phat.thoi_gian_nghi_xuong_dong = tin_nhan.nghi_xuong_dong;
                trinh_phat.thoi_gian_nghi = tin_nhan.nghi_xuong_dong;
            }
            if (tin_nhan.bat_nap_truoc !== undefined) {
                trinh_phat.bat_nap_truoc = doc_truyen_stv_tien_ich.giai_ma_co_hieu(tin_nhan.bat_nap_truoc, true);
                if (!trinh_phat.bat_nap_truoc) {
                    trinh_phat.hang_doi_tai_truoc = [];
                }
            }
            if (tin_nhan.so_doan_nap_truoc !== undefined) {
                const so_nap = parseInt(tin_nhan.so_doan_nap_truoc, 10);
                trinh_phat.so_doan_nap_truoc = Number.isFinite(so_nap) ? Math.max(1, Math.min(12, so_nap)) : 3;
            }
            if (tin_nhan.chia_doan_lon !== undefined) {
                trinh_phat.chia_doan_lon = doc_truyen_stv_tien_ich.giai_ma_co_hieu(tin_nhan.chia_doan_lon, true);
            }
            if (tin_nhan.may_doc !== undefined) {
                const tuy_chon_giong = (tin_nhan.chi_so_giong !== undefined || tin_nhan.ten_giong !== undefined)
                    ? { chi_so_giong: tin_nhan.chi_so_giong, ten_giong: tin_nhan.ten_giong }
                    : null;
                trinh_phat.cap_nhat_cong_cu_doc(tin_nhan.may_doc, true, tuy_chon_giong);
            } else if (tin_nhan.chi_so_giong !== undefined) {
                trinh_phat.cap_nhat_chi_so_giong(tin_nhan.chi_so_giong, tin_nhan.ten_giong);
            }
            gui_phan_hoi({ thanh_cong: true });
        } else if (tin_nhan.hanh_dong === 'doi_giong_doc') {
            if (tin_nhan.chi_so_giong !== undefined) {
                doc_truyen_stv_tien_ich.trinh_phat_am_thanh.cap_nhat_chi_so_giong(tin_nhan.chi_so_giong, tin_nhan.ten_giong);
            }
            gui_phan_hoi({ thanh_cong: true });
        } else if (tin_nhan.hanh_dong === 'hen_gio_ngu') {
            if (this.id_dong_ho_ngu) {
                clearTimeout(this.id_dong_ho_ngu);
                this.id_dong_ho_ngu = null;
            }
            const co_muc_tieu_ms = Number.isFinite(tin_nhan.muc_tieu_ms) && tin_nhan.muc_tieu_ms > Date.now();
            if (co_muc_tieu_ms || tin_nhan.phut > 0) {
                this.da_het_gio_ngu_phien = false;
                this.thoi_diem_dung_ngu = co_muc_tieu_ms
                    ? tin_nhan.muc_tieu_ms
                    : (Date.now() + tin_nhan.phut * 60000);
                if (doc_truyen_stv_tien_ich.la_ngu_canh_hop_le()) {
                    try { chrome.storage.local.set({ moc_hen_gio_ngu: this.thoi_diem_dung_ngu }); } catch (bo_qua) { }
                }
                this.id_dong_ho_ngu = setTimeout(() => {
                    this.xu_ly_khi_het_gio_ngu();
                }, Math.max(0, this.thoi_diem_dung_ngu - Date.now()));
            } else {
                this.thoi_diem_dung_ngu = null;
                if (doc_truyen_stv_tien_ich.la_ngu_canh_hop_le()) {
                    try { chrome.storage.local.remove('moc_hen_gio_ngu'); } catch (bo_qua) { }
                }
            }
            gui_phan_hoi({ thanh_cong: true });
        } else if (tin_nhan.hanh_dong === 'dung_sau_chuong') {
            this.dung_sau_chuong = tin_nhan.count || 0;
            if (this.dung_sau_chuong > 0) doc_truyen_stv_tien_ich.ghi_cai_dat_kep({ dung_sau_so_chuong: this.dung_sau_chuong });
            else doc_truyen_stv_tien_ich.xoa_cai_dat_kep('dung_sau_so_chuong');
            gui_phan_hoi({ thanh_cong: true });
        } else if (tin_nhan.hanh_dong === 'dung_tuy_chinh') {
            this.cau_hinh_dung_tuy_chon = tin_nhan.cau_hinh_tuy_chinh || null;
            if (this.cau_hinh_dung_tuy_chon) doc_truyen_stv_tien_ich.ghi_cai_dat_kep({ cau_hinh_dung_tuy_chinh: this.cau_hinh_dung_tuy_chon });
            else doc_truyen_stv_tien_ich.xoa_cai_dat_kep('cau_hinh_dung_tuy_chinh');
            gui_phan_hoi({ thanh_cong: true });
        } else if (tin_nhan.hanh_dong === 'lay_thong_tin') {
            const ten_truyen = document.getElementById('booknameholder')?.innerText.trim() || document.querySelector('h1')?.innerText.trim() || '';
            const ten_chuong_tho = document.getElementById('bookchapnameholder')?.innerText.trim() || '';
            const ten_chuong = (ten_chuong_tho && ten_chuong_tho !== '_') ? ten_chuong_tho : '';
            const p = window.location.pathname.split('/').filter(Boolean);
            const duong_dan_truyen = p.length >= 4 ? `${window.location.origin}/${p[0]}/${p[1]}/${p[2]}/${p[3]}/` : window.location.href;
            const thong_tin_lien_ket = doc_truyen_stv_tien_ich.luu_tru_stv.lay_lien_ket_va_id_truyen();
            const id_truyen = thong_tin_lien_ket ? thong_tin_lien_ket.id_truyen : '';

            const thong_tin_dom = doc_truyen_stv_tien_ich.phan_tich_stv.trich_xuat_thong_tin_phu_tu_dom(document);
            const bo_nho_thong_tin = id_truyen ? doc_truyen_stv_tien_ich.luu_tru_stv.cache_thong_tin[id_truyen] : null;
            const ten_tac_gia = thong_tin_dom.tac_gia || (bo_nho_thong_tin && bo_nho_thong_tin.tac_gia) || '';
            const thong_ke = thong_tin_dom.thong_ke || (bo_nho_thong_tin && bo_nho_thong_tin.thong_ke) || null;
            if (id_truyen && (thong_tin_dom.tac_gia || thong_tin_dom.thong_ke)) {
                doc_truyen_stv_tien_ich.luu_tru_stv.luu_cache_thong_tin_truyen(id_truyen, {
                    tac_gia: ten_tac_gia,
                    thong_ke: thong_ke
                });
            }

            const trinh_phat_noi_bo = doc_truyen_stv_tien_ich.trinh_phat_am_thanh;
            const phan_tich = doc_truyen_stv_tien_ich.phan_tich_stv;
            if (!trinh_phat_noi_bo.dang_phat && !trinh_phat_noi_bo.dang_tam_dung) {
                phan_tich?.xoa_cache_khung_noi_dung?.();
            }
            // Tìm khung chương có chữ, bỏ khung tải
            const khung_hop_le = phan_tich.tim_khung_noi_dung_hien_tai();
            const co_noi_dung_that = Boolean(khung_hop_le);
            if ((!co_noi_dung_that || phan_tich.la_trang_gioi_thieu_stv()) && !trinh_phat_noi_bo.dang_phat && !trinh_phat_noi_bo.dang_tam_dung) {
                if (!ten_chuong || !trinh_phat_noi_bo.khung_noi_dung_da_phan_tich || !trinh_phat_noi_bo.khung_noi_dung_da_phan_tich.isConnected) {
                    trinh_phat_noi_bo.dat_lai_bo_dem_doan();
                }
            }

            if (co_noi_dung_that && trinh_phat_noi_bo.dong_bo_doan_neu_thay_doi({ cho_phep_xoa_cache: true })) {
                doc_truyen_stv_tien_ich.giao_dien_stv?.cap_nhat_bang_dieu_khien?.(
                    trinh_phat_noi_bo.chi_so_hien_tai, trinh_phat_noi_bo.cac_doan.length, trinh_phat_noi_bo.dang_phat, trinh_phat_noi_bo.dang_tam_dung, trinh_phat_noi_bo.dang_tai
                );
            }
            const the_luu_moi = trinh_phat_noi_bo.cac_the_da_luu;

            const co_the_doc_thong_tin = phan_tich.la_trang_gioi_thieu_stv();
            const anh_bia_dom = phan_tich.trich_xuat_anh_bia_tu_dom(document, { cho_phep_thong_tin: co_the_doc_thong_tin });
            const cache_bia = id_truyen ? (doc_truyen_stv_tien_ich.luu_tru_stv.bo_nho_bia && doc_truyen_stv_tien_ich.luu_tru_stv.bo_nho_bia[id_truyen]) : '';
            const anh_bia_san = anh_bia_dom || cache_bia || '';
            if (anh_bia_san && id_truyen && doc_truyen_stv_tien_ich.luu_tru_stv.bo_nho_bia) {
                doc_truyen_stv_tien_ich.luu_tru_stv.bo_nho_bia[id_truyen] = anh_bia_san;
            }

            const can_tai_bo_sung = Boolean(id_truyen && (!ten_tac_gia || !thong_ke || !thong_ke.status || Boolean(ten_chuong)));

            const co_doan = Boolean(trinh_phat_noi_bo.cac_doan && trinh_phat_noi_bo.cac_doan.length > 0);
            const co_the_luu = Array.isArray(the_luu_moi) && the_luu_moi.length > 0;
            const chi_so_tuyet_doi_hien_tai = co_doan
                ? ((co_the_luu ? trinh_phat_noi_bo.lay_chi_so_toan_cuc() : trinh_phat_noi_bo.chi_so_hien_tai) + 1)
                : null;

            gui_phan_hoi({
                ma_truyen: id_truyen,
                truyen_tieu_de: ten_truyen, ten_truyen: ten_truyen, tac_gia: ten_tac_gia, chuong_tieu_de: ten_chuong, ten_chuong: ten_chuong, thong_ke: thong_ke, duong_dan_anh: anh_bia_san, duong_dan_truyen: duong_dan_truyen, trang_url: window.location.href,
                dang_tai_bo_sung: can_tai_bo_sung,
                la_dang_phat: trinh_phat_noi_bo.dang_phat,
                dang_phat: trinh_phat_noi_bo.dang_phat,
                la_tam_dung: trinh_phat_noi_bo.dang_tam_dung,
                dang_tam_dung: trinh_phat_noi_bo.dang_tam_dung,
                dang_nap_dem: trinh_phat_noi_bo.dang_tai,
                dang_tai: trinh_phat_noi_bo.dang_tai,
                tts_cong_cu: trinh_phat_noi_bo.cong_cu,
                cong_cu: trinh_phat_noi_bo.cong_cu,
                tam_du_phong_web: Boolean(trinh_phat_noi_bo.tam_du_phong_web || trinh_phat_noi_bo.dang_phat_tam_web),
                toc_do: trinh_phat_noi_bo.da_nap_cau_hinh_giong ? trinh_phat_noi_bo.toc_do : undefined,
                am_luong: trinh_phat_noi_bo.da_nap_cau_hinh_giong ? trinh_phat_noi_bo.am_luong : undefined,
                thoi_gian_da_qua: trinh_phat_noi_bo.giay_da_troi || 0,
                thoi_gian_troi_qua: trinh_phat_noi_bo.giay_da_troi || 0,
                co_doc_do: trinh_phat_noi_bo.chi_so_hien_tai > 0,
                tien_do: co_doan ? { hien_tai: trinh_phat_noi_bo.chi_so_hien_tai + 1, tong: trinh_phat_noi_bo.cac_doan.length } : null,
                tien_trinh: co_doan ? { hien_tai: trinh_phat_noi_bo.chi_so_hien_tai + 1, tong_so: trinh_phat_noi_bo.cac_doan.length } : null,
                tuyet_doi_tien_do: chi_so_tuyet_doi_hien_tai !== null ? { hien_tai: chi_so_tuyet_doi_hien_tai } : null,
                tien_trinh_tuyet_doi: chi_so_tuyet_doi_hien_tai !== null ? { hien_tai: chi_so_tuyet_doi_hien_tai } : null
            });

            doc_truyen_stv_tien_ich.luu_tru_stv.lay_anh_bia().then(duong_dan_anh => {
                if (duong_dan_anh && duong_dan_anh !== anh_bia_san && doc_truyen_stv_tien_ich.la_ngu_canh_hop_le()) {
                    try {
                        chrome.runtime.sendMessage({
                            hanh_dong: 'cap_nhat_anh_bia',
                            ma_truyen: id_truyen,
                            duong_dan_anh: duong_dan_anh
                        }, () => {
                            if (chrome.runtime?.lastError) { }
                        });
                    } catch (bo_qua) { }
                }
            }).catch(() => { });

            if (can_tai_bo_sung) {
                const gui_tin_bo_sung = (tac_gia_gui, thong_ke_gui, anh_moi, ma_sach) => {
                    if (!doc_truyen_stv_tien_ich.la_ngu_canh_hop_le()) return;
                    if (anh_moi && anh_moi !== anh_bia_san) {
                        try {
                            chrome.runtime.sendMessage({
                                hanh_dong: 'cap_nhat_anh_bia',
                                ma_truyen: ma_sach,
                                duong_dan_anh: anh_moi
                            }, () => { void chrome.runtime?.lastError; });
                        } catch (bo_qua) { }
                    }
                    try {
                        chrome.runtime.sendMessage({
                            hanh_dong: 'cap_nhat_thong_tin_truyen_bo_sung',
                            ma_truyen: ma_sach,
                            tac_gia: tac_gia_gui,
                            thong_ke: thong_ke_gui,
                            da_tai_xong: true
                        }, () => {
                            if (chrome.runtime?.lastError) { }
                        });
                    } catch (bo_qua) { }
                };

                doc_truyen_stv_tien_ich.luu_tru_stv.lay_thong_tin_truyen_bo_sung().then(bo_sung => {
                    const tac_gia_gui = (bo_sung && bo_sung.tac_gia) || ten_tac_gia || '';
                    const thong_ke_gui = (bo_sung && bo_sung.thong_ke) || thong_ke || null;
                    const anh_moi = (bo_sung && bo_sung.duong_dan_anh) || '';
                    gui_tin_bo_sung(tac_gia_gui, thong_ke_gui, anh_moi, (bo_sung && bo_sung.ma_truyen) || id_truyen);
                }).catch(() => {
                    gui_tin_bo_sung(ten_tac_gia || '', thong_ke || null, '', id_truyen);
                });
            }
        } else if (tin_nhan.hanh_dong === 'tai_thong_tin_bo_sung') {
            const thong_tin_lien_ket = doc_truyen_stv_tien_ich.luu_tru_stv.lay_lien_ket_va_id_truyen();
            const id_truyen = thong_tin_lien_ket ? thong_tin_lien_ket.id_truyen : '';
            doc_truyen_stv_tien_ich.luu_tru_stv.lay_thong_tin_truyen_bo_sung().then(bo_sung => {
                const anh_bo_sung = (bo_sung && bo_sung.duong_dan_anh) || '';
                gui_phan_hoi({
                    ma_truyen: (bo_sung && bo_sung.ma_truyen) || id_truyen,
                    tac_gia: (bo_sung && bo_sung.tac_gia) || '',
                    thong_ke: (bo_sung && bo_sung.thong_ke) || null,
                    duong_dan_anh: anh_bo_sung,
                    da_tai_xong: true
                });
            }).catch(() => {
                gui_phan_hoi({
                    ma_truyen: id_truyen,
                    tac_gia: '',
                    thong_ke: null,
                    da_tai_xong: true
                });
            });
        } else if (tin_nhan.hanh_dong === 'lay_trang_thai') {
            const trinh_phat_noi_bo = doc_truyen_stv_tien_ich.trinh_phat_am_thanh;
            if (trinh_phat_noi_bo.dong_bo_doan_neu_thay_doi({ cho_phep_xoa_cache: true })) {
                doc_truyen_stv_tien_ich.giao_dien_stv?.cap_nhat_bang_dieu_khien?.(
                    trinh_phat_noi_bo.chi_so_hien_tai, trinh_phat_noi_bo.cac_doan.length, trinh_phat_noi_bo.dang_phat, trinh_phat_noi_bo.dang_tam_dung, trinh_phat_noi_bo.dang_tai
                );
            }
            const thong_tin_nhanh = typeof trinh_phat_noi_bo.lay_thong_tin_chuong_nhanh === 'function'
                ? trinh_phat_noi_bo.lay_thong_tin_chuong_nhanh()
                : { ten_truyen: '', ten_chuong: '', duong_dan_trang: window.location.href };
            gui_phan_hoi({
                la_dang_phat: trinh_phat_noi_bo.dang_phat,
                dang_phat: trinh_phat_noi_bo.dang_phat,
                la_tam_dung: trinh_phat_noi_bo.dang_tam_dung,
                dang_tam_dung: trinh_phat_noi_bo.dang_tam_dung,
                dang_nap_dem: trinh_phat_noi_bo.dang_tai,
                dang_tai: trinh_phat_noi_bo.dang_tai,
                tts_cong_cu: trinh_phat_noi_bo.cong_cu,
                cong_cu: trinh_phat_noi_bo.cong_cu,
                tam_du_phong_web: Boolean(trinh_phat_noi_bo.tam_du_phong_web || trinh_phat_noi_bo.dang_phat_tam_web),
                toc_do: trinh_phat_noi_bo.da_nap_cau_hinh_giong ? trinh_phat_noi_bo.toc_do : undefined,
                am_luong: trinh_phat_noi_bo.da_nap_cau_hinh_giong ? trinh_phat_noi_bo.am_luong : undefined,
                truyen_tieu_de: thong_tin_nhanh.ten_truyen,
                ten_truyen: thong_tin_nhanh.ten_truyen,
                chuong_tieu_de: thong_tin_nhanh.ten_chuong,
                ten_chuong: thong_tin_nhanh.ten_chuong,
                trang_url: thong_tin_nhanh.duong_dan_trang,
                duong_dan_trang: thong_tin_nhanh.duong_dan_trang,
                thoi_gian_da_qua: trinh_phat_noi_bo.giay_da_troi || 0,
                thoi_gian_troi_qua: trinh_phat_noi_bo.giay_da_troi || 0,
                co_doc_do: trinh_phat_noi_bo.chi_so_hien_tai > 0,
                tien_do: trinh_phat_noi_bo.cac_doan.length > 0 ? { hien_tai: trinh_phat_noi_bo.chi_so_hien_tai + 1, tong: trinh_phat_noi_bo.cac_doan.length } : null,
                tien_trinh: trinh_phat_noi_bo.cac_doan.length > 0 ? { hien_tai: trinh_phat_noi_bo.chi_so_hien_tai + 1, tong_so: trinh_phat_noi_bo.cac_doan.length } : null
            });
        } else if (tin_nhan.hanh_dong === 'lay_giong_doc') {
            let cac_giong = window.speechSynthesis.getVoices();
            const la_giong_online = gia_tri_muc => gia_tri_muc.lang && gia_tri_muc.lang.startsWith('vi') && (gia_tri_muc.name.includes('Online') || gia_tri_muc.name.includes('Natural'));
            if (cac_giong.length === 0 || !cac_giong.some(la_giong_online)) {
                let da_tra_loi = false;
                let bo_dem = null;
                const tra_giong = () => {
                    if (da_tra_loi) return;
                    da_tra_loi = true;
                    window.speechSynthesis.removeEventListener('voiceschanged', khi_doi_giong);
                    this.phan_hoi_giong(window.speechSynthesis.getVoices(), gui_phan_hoi);
                };
                const khi_doi_giong = () => {
                    if (window.speechSynthesis.getVoices().some(la_giong_online)) {
                        if (bo_dem) clearTimeout(bo_dem);
                        tra_giong();
                    }
                };
                window.speechSynthesis.addEventListener('voiceschanged', khi_doi_giong);
                bo_dem = setTimeout(tra_giong, 600);
                return true;
            } else {
                this.phan_hoi_giong(cac_giong, gui_phan_hoi);
            }
        } else if (tin_nhan.hanh_dong === 'doan_tiep') {
            doc_truyen_stv_tien_ich.trinh_phat_am_thanh.nhay_doan('tiep');
            gui_phan_hoi({ thanh_cong: true });
        } else if (tin_nhan.hanh_dong === 'doan_truoc') {
            doc_truyen_stv_tien_ich.trinh_phat_am_thanh.nhay_doan('truoc');
            gui_phan_hoi({ thanh_cong: true });
        } else if (tin_nhan.hanh_dong === 'nhay_den_doan') {
            const chi_so = Number(tin_nhan.chi_so);
            if (!isNaN(chi_so) && chi_so >= 0 && chi_so < doc_truyen_stv_tien_ich.trinh_phat_am_thanh.cac_doan.length) {
                doc_truyen_stv_tien_ich.trinh_phat_am_thanh.bat_dau_phat(chi_so);
            }
            gui_phan_hoi({ thanh_cong: true });
        } else if (tin_nhan.hanh_dong === 'mo_modal_xem_anh') {
            try {
                this.hien_thi_modal_xem_anh(tin_nhan.duong_dan_anh, tin_nhan.ten_truyen, tin_nhan.chu_de);
                gui_phan_hoi({ thanh_cong: true });
            } catch (loi) {
                gui_phan_hoi({ thanh_cong: false, loi: loi?.message || '' });
            }
        } else if (tin_nhan.hanh_dong === 'doi_chu_de') {
            const chu_de_moi = tin_nhan.chu_de || 'dark';
            this.cap_nhat_chu_de(chu_de_moi);
            gui_phan_hoi({ thanh_cong: true });
        }
    },

    // Mở Lightbox xem ảnh bìa giữa trang web
    hien_thi_modal_xem_anh(duong_dan_anh, ten_truyen, chu_de) {
        if (!duong_dan_anh || duong_dan_anh.includes('icon128.png')) return;
        doc_truyen_stv_tien_ich.giao_dien_stv.dam_bao_phong_cach_trinh_phat();

        let url_anh_an_toan = '';
        try {
            const url_phan_tich = new URL(duong_dan_anh, window.location.origin);
            if (url_phan_tich.protocol !== 'https:' && url_phan_tich.protocol !== 'http:') return;
            url_anh_an_toan = url_phan_tich.href;
        } catch (bo_qua) {
            return;
        }

        let cu = document.getElementById('stv-anh-hop-anh');
        if (cu) cu.remove();

        const trinh_phat_nho = document.getElementById('stv-nho-trinh-phat');
        const chu_de_hien_tai = chu_de || (trinh_phat_nho ? trinh_phat_nho.getAttribute('data-chu-de') : null) || (document.documentElement.getAttribute('data-chu-de') === 'light' || window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');

        const man_chan_nen = document.createElement('div');
        man_chan_nen.id = 'stv-anh-hop-anh';
        man_chan_nen.setAttribute('data-stv-hop-thoai', '1');
        man_chan_nen.setAttribute('data-chu-de', chu_de_hien_tai);

        const khung_hop_thoai = document.createElement('div');
        khung_hop_thoai.className = 'stv-xem-anh-hop-thoai';

        const tieu_de_an_toan = (ten_truyen || 'Ảnh bìa truyện').trim();

        const header = document.createElement('div');
        header.className = 'stv-xem-anh-dau-trang';

        const the_tieu_de = document.createElement('div');
        the_tieu_de.className = 'stv-xem-anh-tieu-de';
        the_tieu_de.innerHTML = `
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
                <rect width="18" height="18" x="3" y="3" rx="2" ry="2"/>
                <circle cx="9" cy="9" r="2"/>
                <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>
            </svg>
        `;
        const the_chu_tieu_de = document.createElement('span');
        the_chu_tieu_de.style.overflow = 'hidden';
        the_chu_tieu_de.style.textOverflow = 'ellipsis';
        the_chu_tieu_de.textContent = tieu_de_an_toan;
        the_tieu_de.appendChild(the_chu_tieu_de);
        header.appendChild(the_tieu_de);

        const nut_dong = document.createElement('button');
        nut_dong.type = 'button';
        nut_dong.className = 'stv-xem-anh-dong';
        nut_dong.title = 'Đóng (ESC)';
        nut_dong.setAttribute('aria-label', 'Đóng ảnh bìa');
        nut_dong.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><g class="stv-xem-anh-dong-hop"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></g></svg>';
        header.appendChild(nut_dong);
        khung_hop_thoai.appendChild(header);

        const body = document.createElement('div');
        body.className = 'stv-xem-anh-than';

        const img = document.createElement('img');
        img.className = 'stv-xem-anh-hinh';
        const danh_dau_da_tai = () => img.classList.add('da-tai');
        img.addEventListener('load', danh_dau_da_tai, { once: true });
        img.addEventListener('error', danh_dau_da_tai, { once: true });
        img.alt = tieu_de_an_toan;
        img.referrerPolicy = 'no-referrer';
        img.src = url_anh_an_toan;
        if (img.complete) danh_dau_da_tai();
        body.appendChild(img);
        khung_hop_thoai.appendChild(body);

        const chan_trang = document.createElement('div');
        chan_trang.className = 'stv-xem-anh-chan-trang';

        const nut_mo_tab = document.createElement('a');
        nut_mo_tab.className = 'stv-xem-anh-nut-tab';
        nut_mo_tab.href = url_anh_an_toan;
        nut_mo_tab.target = '_blank';
        nut_mo_tab.rel = 'noopener noreferrer';
        nut_mo_tab.innerHTML = `
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
                <polyline points="15 3 21 3 21 9"/>
                <line x1="10" y1="14" x2="21" y2="3"/>
            </svg>
            Mở tab mới
        `;
        chan_trang.appendChild(nut_mo_tab);

        const nut_tai_ve = document.createElement('button');
        nut_tai_ve.className = 'stv-xem-anh-nut-tai';
        nut_tai_ve.innerHTML = `
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                <polyline points="7 10 12 15 17 10"/>
                <line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
            Tải ảnh về
        `;

        nut_tai_ve.addEventListener('click', async (e) => {
            e.stopPropagation();
            const bieu_tuong_goc = nut_tai_ve.innerHTML;
            nut_tai_ve.innerHTML = `
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="animation: stv-spin 1s linear infinite;">
                    <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
                </svg>
                Đang tải...
            `;
            try {
                const ket_qua_phan_hoi = await fetch(url_anh_an_toan);
                const blob = await ket_qua_phan_hoi.blob();
                const blob_url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = blob_url;
                const ten_tep = tieu_de_an_toan.replace(/[\\/:*?"<>|]/g, '_').slice(0, 60) + '.jpg';
                a.download = ten_tep;
                document.body.appendChild(a);
                a.click();
                a.remove();
                setTimeout(() => URL.revokeObjectURL(blob_url), 15000);

                nut_tai_ve.innerHTML = `
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#52c41a" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="20 6 9 17 4 12"/>
                    </svg>
                    Đã lưu ảnh!
                `;
                setTimeout(() => { nut_tai_ve.innerHTML = bieu_tuong_goc; }, 2000);
            } catch (loi_bat_duoc) {
                // Dự phòng tải trực tiếp nếu bị chặn CORS
                const a = document.createElement('a');
                a.href = url_anh_an_toan;
                const ten_tep = tieu_de_an_toan.replace(/[\\/:*?"<>|]/g, '_').slice(0, 60) + '.jpg';
                a.download = ten_tep;
                a.target = '_blank';
                document.body.appendChild(a);
                a.click();
                a.remove();
                nut_tai_ve.innerHTML = bieu_tuong_goc;
            }
        });

        chan_trang.appendChild(nut_tai_ve);
        khung_hop_thoai.appendChild(chan_trang);
        man_chan_nen.appendChild(khung_hop_thoai);
        document.body.appendChild(man_chan_nen);

        khung_hop_thoai.tabIndex = -1;
        requestAnimationFrame(() => {
            man_chan_nen.style.opacity = '1';
            khung_hop_thoai.style.transform = 'scale(1)';
            khung_hop_thoai.focus({ preventScroll: true });
        });

        const dong_hop_thoai = () => {
            man_chan_nen.removeAttribute('data-stv-hop-thoai');
            man_chan_nen.style.opacity = '0';
            khung_hop_thoai.style.transform = 'scale(0.96)';
            setTimeout(() => {
                man_chan_nen.remove();
                document.removeEventListener('keydown', xu_ly_phim);
            }, 170);
        };

        const xu_ly_phim = (e) => {
            if (e.key === 'Escape') {
                e.preventDefault();
                dong_hop_thoai();
            }
        };
        document.addEventListener('keydown', xu_ly_phim);

        man_chan_nen.addEventListener('click', (e) => {
            if (e.target === man_chan_nen) dong_hop_thoai();
        });
        nut_dong.addEventListener('click', dong_hop_thoai);
    },

    // Trả danh sách giọng Web Speech về popup
    phan_hoi_giong(cac_giong, gui_phan_hoi) {
        let mang = cac_giong.map((gia_tri_muc, i) => ({ name: gia_tri_muc.name, lang: gia_tri_muc.lang || 'unknown', chi_so: i }));
        const mang_vi = mang.filter(gia_tri_muc => gia_tri_muc.lang.startsWith('vi'));
        if (mang_vi.length > 0) {
            const trinh_phat = doc_truyen_stv_tien_ich.trinh_phat_am_thanh;
            const ten_dang_chon = trinh_phat?.ten_giong_doc || '';
            const chi_so_dang_chon = trinh_phat?.chi_so_giong;
            const muc_dang_chon = (ten_dang_chon
                ? mang.find(g => g.name === ten_dang_chon || g.name.toLowerCase() === ten_dang_chon.toLowerCase())
                : null)
                || (Number.isInteger(chi_so_dang_chon) ? mang.find(g => g.chi_so === chi_so_dang_chon) : null);
            if (muc_dang_chon && !mang_vi.some(g => g.chi_so === muc_dang_chon.chi_so)) {
                mang_vi.push(muc_dang_chon);
            }
            mang = mang_vi;
        }

        const lay_uu_tien = (g) => {
            const ten = String(g.name || '');
            if (/ho[àa]i\s*my/i.test(ten)) return 0;
            if (/nam\s*minh/i.test(ten)) return 1;
            if (/(?:^|\b)(?:microsoft\s*)?an\b.*viet|mstts_v110_vivn_an|^microsoft\s+an(?:\s|$|-)/i.test(ten)) return 2;
            if (ten.includes('Online') || ten.includes('Natural')) return 3;
            if (g.lang.startsWith('vi')) return 4;
            return 5;
        };

        mang.sort((a, muc_hai) => {
            const khac_biet = lay_uu_tien(a) - lay_uu_tien(muc_hai);
            return khac_biet !== 0 ? khac_biet : a.name.localeCompare(muc_hai.name);
        });
        gui_phan_hoi({ voices: mang, co_tieng_viet: mang.some(gia_tri_muc => gia_tri_muc.lang.startsWith('vi')) });
    },

    // Hiển thị thông báo toast ngắn ở góc dưới trang
    hien_thong_bao_toast(tin_nhan, thoi_gian_ms = 2500) {
        const thoi_luong = typeof thoi_gian_ms === 'number' && thoi_gian_ms > 0 ? thoi_gian_ms : 2500;
        let toast = document.getElementById('stv-phim-tat-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'stv-phim-tat-toast';
            toast.style.cssText = 'position: fixed; bottom: 80px; left: 50%; transform: translateX(-50%); background: rgba(0,0,0,0.88); color: white; padding: 12px 24px; border-radius: 9px; font-size: 13px; z-index: 2147483647; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; pointer-events: none; transition: opacity 0.3s ease; box-shadow: 0 4px 16px rgba(0,0,0,0.35); font-weight: 500; text-align: center; white-space: pre-wrap; line-height: 1.5; width: max-content; max-width: min(90vw, 440px);';
            document.body.appendChild(toast);
        }
        toast.textContent = tin_nhan;
        toast.style.opacity = '1';
        if (this.dong_ho_thong_bao) clearTimeout(this.dong_ho_thong_bao);
        this.dong_ho_thong_bao = setTimeout(() => {
            if (toast) toast.style.opacity = '0';
        }, thoi_luong);
    },

    // Xử lý sự kiện nhấn phím tắt điều khiển phát
    xu_ly_phim_tat(su_kien) {
        if (!this.bat_phim_tat) return;
        if (document.querySelector('[data-stv-hop-thoai="1"]')) return;
        if (['INPUT', 'TEXTAREA', 'SELECT'].includes(su_kien.target.tagName) || su_kien.target.isContentEditable || su_kien.isComposing) return;
        if (su_kien.target.closest && su_kien.target.closest('#stv-nho-trinh-phat, #stv-nho-bong-bong')) return;

        let key = su_kien.key;
        if (key === ' ') key = 'Space';
        if (key.length === 1) key = key.toUpperCase();

        let chuoi_phim = key;
        if (su_kien.ctrlKey) chuoi_phim = 'Ctrl+' + chuoi_phim;
        if (su_kien.altKey) chuoi_phim = 'Alt+' + chuoi_phim;
        if (su_kien.shiftKey && chuoi_phim.length > 1 && !chuoi_phim.includes('+')) chuoi_phim = 'Shift+' + chuoi_phim;

        if (chuoi_phim === 'Escape') {
            // Giữ phát nếu đang mở hộp thoại
            const co_hop_thoai_mo = Boolean(document.querySelector('[data-stv-hop-thoai="1"]'));
            if (co_hop_thoai_mo) return;
            su_kien.preventDefault();
            doc_truyen_stv_tien_ich.trinh_phat_am_thanh.dung_phat();
            return;
        }

        if (chuoi_phim === 'Space' || chuoi_phim === this.phim_tat_tuy_chinh.phat_tam_dung) {
            su_kien.preventDefault();
            if (doc_truyen_stv_tien_ich.trinh_phat_am_thanh && doc_truyen_stv_tien_ich.trinh_phat_am_thanh.thong_tin_tab_khac_dang_phat) {
                const thong_bao = doc_truyen_stv_tien_ich.giao_dien_stv && typeof doc_truyen_stv_tien_ich.giao_dien_stv.tao_thong_bao_khoa_tab === 'function'
                    ? doc_truyen_stv_tien_ich.giao_dien_stv.tao_thong_bao_khoa_tab(doc_truyen_stv_tien_ich.trinh_phat_am_thanh.thong_tin_tab_khac_dang_phat)
                    : 'Đang có trang truyện khác đang phát!';
                this.hien_thong_bao_toast(thong_bao);
                return;
            }
            doc_truyen_stv_tien_ich.trinh_phat_am_thanh.dao_trang_thai_phat();
        } else if (chuoi_phim === this.phim_tat_tuy_chinh.truoc_chuong) {
            su_kien.preventDefault();
            su_kien.stopImmediatePropagation();
            doc_truyen_stv_tien_ich.trinh_phat_am_thanh.phat_chuong_truoc();
        } else if (chuoi_phim === this.phim_tat_tuy_chinh.tiep_chuong) {
            su_kien.preventDefault();
            su_kien.stopImmediatePropagation();
            doc_truyen_stv_tien_ich.trinh_phat_am_thanh.phat_chuong_tiep_theo(false);
        } else if (chuoi_phim === this.phim_tat_tuy_chinh.toc_do_giam) {
            su_kien.preventDefault();
            const doi_tuong_trinh_phat = doc_truyen_stv_tien_ich.trinh_phat_am_thanh;
            let chuoi_tam = Math.round(((doi_tuong_trinh_phat && doi_tuong_trinh_phat.toc_do !== undefined ? doi_tuong_trinh_phat.toc_do : 1) - 0.1) * 10) / 10;
            if (chuoi_tam < 0.5) chuoi_tam = 0.5;
            if (doi_tuong_trinh_phat) {
                doi_tuong_trinh_phat.toc_do = chuoi_tam;
                if (doi_tuong_trinh_phat.doi_tuong_am_thanh) doi_tuong_trinh_phat.doi_tuong_am_thanh.playbackRate = chuoi_tam;
            }
            this.luu_dong_bo_hoan('toc_do', chuoi_tam);
            this.hien_thong_bao_toast(`Tốc độ: ${chuoi_tam}×`);
        } else if (chuoi_phim === this.phim_tat_tuy_chinh.toc_do_tang) {
            su_kien.preventDefault();
            const doi_tuong_trinh_phat = doc_truyen_stv_tien_ich.trinh_phat_am_thanh;
            let chuoi_tam = Math.round(((doi_tuong_trinh_phat && doi_tuong_trinh_phat.toc_do !== undefined ? doi_tuong_trinh_phat.toc_do : 1) + 0.1) * 10) / 10;
            if (chuoi_tam > 3.0) chuoi_tam = 3.0;
            if (doi_tuong_trinh_phat) {
                doi_tuong_trinh_phat.toc_do = chuoi_tam;
                if (doi_tuong_trinh_phat.doi_tuong_am_thanh) doi_tuong_trinh_phat.doi_tuong_am_thanh.playbackRate = chuoi_tam;
            }
            this.luu_dong_bo_hoan('toc_do', chuoi_tam);
            this.hien_thong_bao_toast(`Tốc độ: ${chuoi_tam}×`);
        } else if (chuoi_phim === this.phim_tat_tuy_chinh.phat_lai) {
            su_kien.preventDefault();
            const trinh_phat = doc_truyen_stv_tien_ich.trinh_phat_am_thanh;
            if (trinh_phat.thong_tin_tab_khac_dang_phat) {
                trinh_phat.bat_dau_phat(0);
            } else {
                trinh_phat.dung_phat({ giu_khoa_tab: true });
                trinh_phat.bat_dau_phat(0);
            }
        } else if (chuoi_phim === this.phim_tat_tuy_chinh.am_luong_tang) {
            su_kien.preventDefault();
            const doi_tuong_trinh_phat = doc_truyen_stv_tien_ich.trinh_phat_am_thanh;
            let gia_tri_muc = Math.round(((doi_tuong_trinh_phat && doi_tuong_trinh_phat.am_luong !== undefined ? doi_tuong_trinh_phat.am_luong : 1) + 0.1) * 10) / 10;
            let muc_ba = doi_tuong_trinh_phat ? doi_tuong_trinh_phat.lay_cong_cu_thuc_te() : 'web';
            const am_luong_toi_da = (muc_ba === 'web' || muc_ba === 'auto') ? 1.0 : 2.0;
            if (gia_tri_muc > am_luong_toi_da) gia_tri_muc = am_luong_toi_da;
            if (doi_tuong_trinh_phat) {
                doi_tuong_trinh_phat.am_luong = gia_tri_muc;
                doi_tuong_trinh_phat.ap_dung_am_luong_hien_tai();
            }
            this.luu_dong_bo_hoan('am_luong', gia_tri_muc);
            this.hien_thong_bao_toast(`Âm lượng: ${Math.round(gia_tri_muc * 100)}%`);
        } else if (chuoi_phim === this.phim_tat_tuy_chinh.am_luong_giam) {
            su_kien.preventDefault();
            const doi_tuong_trinh_phat = doc_truyen_stv_tien_ich.trinh_phat_am_thanh;
            let gia_tri_muc = Math.round(((doi_tuong_trinh_phat && doi_tuong_trinh_phat.am_luong !== undefined ? doi_tuong_trinh_phat.am_luong : 1) - 0.1) * 10) / 10;
            if (gia_tri_muc < 0) gia_tri_muc = 0;
            if (doi_tuong_trinh_phat) {
                doi_tuong_trinh_phat.am_luong = gia_tri_muc;
                doi_tuong_trinh_phat.ap_dung_am_luong_hien_tai();
            }
            this.luu_dong_bo_hoan('am_luong', gia_tri_muc);
            this.hien_thong_bao_toast(`Âm lượng: ${Math.round(gia_tri_muc * 100)}%`);
        } else if (chuoi_phim === this.phim_tat_tuy_chinh.tiep_doan) {
            su_kien.preventDefault();
            doc_truyen_stv_tien_ich.trinh_phat_am_thanh.nhay_doan('tiep');
            const doi_tuong_trinh_phat = doc_truyen_stv_tien_ich.trinh_phat_am_thanh;
            if (doi_tuong_trinh_phat.cac_doan && doi_tuong_trinh_phat.cac_doan.length > 0) {
                this.hien_thong_bao_toast(`Đã chuyển đến đoạn ${Math.min(doi_tuong_trinh_phat.chi_so_hien_tai + 1, doi_tuong_trinh_phat.cac_doan.length)} / ${doi_tuong_trinh_phat.cac_doan.length}`);
            }
        } else if (chuoi_phim === this.phim_tat_tuy_chinh.truoc_doan) {
            su_kien.preventDefault();
            doc_truyen_stv_tien_ich.trinh_phat_am_thanh.nhay_doan('truoc');
            const doi_tuong_trinh_phat = doc_truyen_stv_tien_ich.trinh_phat_am_thanh;
            if (doi_tuong_trinh_phat.cac_doan && doi_tuong_trinh_phat.cac_doan.length > 0) {
                this.hien_thong_bao_toast(`Đã chuyển đến đoạn ${Math.max(doi_tuong_trinh_phat.chi_so_hien_tai + 1, 1)} / ${doi_tuong_trinh_phat.cac_doan.length}`);
            }
        }
    },

    // Xử lý tự phát và đếm ngược khi chuyển chương
    xu_ly_tu_dong_sau_nap_chuong(du_lieu_hen_gio = null) {
        doc_truyen_stv_tien_ich.trinh_phat_am_thanh.chuan_bi_cac_doan();
        doc_truyen_stv_tien_ich.phan_tich_stv.kiem_tra_ma_hoa();
        if (this.da_het_gio_ngu_phien) return;

        const ten_chuong_hien_tai = document.getElementById('bookchapnameholder')?.innerText.trim() || '';
        const doan_dau = (doc_truyen_stv_tien_ich.trinh_phat_am_thanh?.cac_doan?.[0]?.text || '').slice(0, 60);
        const chu_ky_chuong = `${window.location.pathname}|${ten_chuong_hien_tai}|${doan_dau}`;
        if (this.chu_ky_chuong_da_xu_ly && this.chu_ky_chuong_da_xu_ly === chu_ky_chuong) return;
        this.chu_ky_chuong_da_xu_ly = chu_ky_chuong;

        const moc_ngu = du_lieu_hen_gio && du_lieu_hen_gio.moc_hen_gio_ngu
            ? du_lieu_hen_gio.moc_hen_gio_ngu
            : this.thoi_diem_dung_ngu;

        // Hủy hẹn giờ ngủ khi dừng theo chương
        const dung_va_don_hen_gio = () => {
            if (this.id_dong_ho_ngu) {
                clearTimeout(this.id_dong_ho_ngu);
                this.id_dong_ho_ngu = null;
            }
            this.da_het_gio_ngu_phien = true;
            this.thoi_diem_dung_ngu = null;
            this.cau_hinh_dung_tuy_chon = null;
            try { sessionStorage.removeItem('tu_dong_doc_khi_tai_trang'); } catch (bo_qua) { }
            if (doc_truyen_stv_tien_ich.la_ngu_canh_hop_le()) {
                try { chrome.storage.local.remove('moc_hen_gio_ngu'); } catch (bo_qua) { }
            }
            doc_truyen_stv_tien_ich.trinh_phat_am_thanh.dung_phat();
            doc_truyen_stv_tien_ich.xoa_cai_dat_kep(['cau_hinh_dung_tuy_chinh', 'thoi_gian_dung', 'moc_thoi_gian_dung', 'dung_sau_so_chuong']);
        };

        if (this.dung_sau_chuong > 0) {
            this.dung_sau_chuong--;
            if (this.dung_sau_chuong === 0) {
                if (this.cau_hinh_dung_tuy_chon && this.cau_hinh_dung_tuy_chon.toan_tu === 'and') {
                    const dieu_khien_thoi_gian = [this.cau_hinh_dung_tuy_chon.left, this.cau_hinh_dung_tuy_chon.right].find(muc_ba => muc_ba && (muc_ba.type === 'time' || muc_ba.type === 'realtime'));
                    if (dieu_khien_thoi_gian && moc_ngu && Date.now() < moc_ngu) {
                        doc_truyen_stv_tien_ich.ghi_cai_dat_kep({ dung_sau_so_chuong: this.dung_sau_chuong });
                    } else {
                        dung_va_don_hen_gio();
                        return;
                    }
                } else {
                    dung_va_don_hen_gio();
                    return;
                }
            } else {
                doc_truyen_stv_tien_ich.ghi_cai_dat_kep({ dung_sau_so_chuong: this.dung_sau_chuong });
            }
        }

        let tu_vi_tri = 0;
        if (doc_truyen_stv_tien_ich.la_ngu_canh_hop_le()) {
            try {
                chrome.storage.local.get('danh_sach_doc', danh_sach_du_lieu => {
                    const danh_sach = (danh_sach_du_lieu && danh_sach_du_lieu.danh_sach_doc) || [];
                    const tieu_de = document.getElementById('booknameholder')?.innerText.trim();
                    const muc_truyen = danh_sach.find(i => (i.title || '').trim().toLowerCase() === (tieu_de || '').trim().toLowerCase());
                    const url_khop = muc_truyen && muc_truyen.url && (
                        muc_truyen.url === window.location.href ||
                        new URL(muc_truyen.url).pathname === window.location.pathname
                    );
                    if (url_khop && muc_truyen.doan_chi_so > 1) {
                        tu_vi_tri = doc_truyen_stv_tien_ich.trinh_phat_am_thanh.tinh_chi_so_thuc(muc_truyen.doan_chi_so - 1);
                    }
                    doc_truyen_stv_tien_ich.trinh_phat_am_thanh.bat_dau_phat(tu_vi_tri);
                });
            } catch (bo_qua) {
                doc_truyen_stv_tien_ich.trinh_phat_am_thanh.bat_dau_phat(0);
            }
        } else {
            doc_truyen_stv_tien_ich.trinh_phat_am_thanh.bat_dau_phat(0);
        }
    },

    // Kiểm tra hẹn dừng và cấu hình tự phát chương mới
    kiem_tra_tu_dong_phat() {
        if (!doc_truyen_stv_tien_ich.la_ngu_canh_hop_le()) return;
        doc_truyen_stv_tien_ich.doc_cai_dat_hop_nhat(['moc_hen_gio_ngu', 'cau_hinh_dung_tuy_chinh', 'dung_sau_so_chuong'], du_lieu => {
            if (!doc_truyen_stv_tien_ich.la_ngu_canh_hop_le() || !du_lieu) return;
            if (du_lieu.cau_hinh_dung_tuy_chinh) this.cau_hinh_dung_tuy_chon = du_lieu.cau_hinh_dung_tuy_chinh;
            if (du_lieu.dung_sau_so_chuong !== undefined) this.dung_sau_chuong = du_lieu.dung_sau_so_chuong;
            this.thoi_diem_dung_ngu = (typeof du_lieu.moc_hen_gio_ngu === 'number' && du_lieu.moc_hen_gio_ngu > 0)
                ? du_lieu.moc_hen_gio_ngu
                : null;

            if (this.id_dong_ho_ngu) {
                clearTimeout(this.id_dong_ho_ngu);
                this.id_dong_ho_ngu = null;
            }
            if (du_lieu.moc_hen_gio_ngu) {
                const con_lai = du_lieu.moc_hen_gio_ngu - Date.now();
                if (con_lai > 0) {
                    this.da_het_gio_ngu_phien = false;
                    this.id_dong_ho_ngu = setTimeout(() => this.xu_ly_khi_het_gio_ngu(), con_lai);
                } else {
                    this.xu_ly_khi_het_gio_ngu();
                }
            }

            const cho_noi_dung = (ham_goi_lai) => {
                let da_goi = false;
                const kiem_tra = () => {
                    return Boolean(doc_truyen_stv_tien_ich.phan_tich_stv.tim_khung_noi_dung_hien_tai());
                };

                const thu_goi = () => {
                    if (!da_goi && kiem_tra()) {
                        da_goi = true;
                        if (id_dong_ho) clearInterval(id_dong_ho);
                        ham_goi_lai();
                    }
                };

                // Kích hoạt ngay nếu khung nội dung đã sẵn sàng
                if (kiem_tra()) {
                    da_goi = true;
                    ham_goi_lai();
                    return;
                }

                const id_dong_ho = setInterval(() => {
                    if (!da_goi) thu_goi();
                    else clearInterval(id_dong_ho);
                }, 200);

                setTimeout(() => {
                    if (!da_goi) {
                        da_goi = true;
                        clearInterval(id_dong_ho);
                        if (kiem_tra()) ham_goi_lai();
                    }
                }, 8000);
            };

            const chuan_bi_khong_phat = () => {
                doc_truyen_stv_tien_ich.trinh_phat_am_thanh.chuan_bi_cac_doan(true);
                doc_truyen_stv_tien_ich.phan_tich_stv.kiem_tra_ma_hoa();

                if (doc_truyen_stv_tien_ich.la_ngu_canh_hop_le()) {
                    try {
                        chrome.storage.local.get('danh_sach_doc', danh_sach_du_lieu => {
                            const danh_sach = (danh_sach_du_lieu && danh_sach_du_lieu.danh_sach_doc) || [];
                            const tieu_de = document.getElementById('booknameholder')?.innerText.trim();
                            const muc_truyen = danh_sach.find(i => (i.title || '').trim().toLowerCase() === (tieu_de || '').trim().toLowerCase());
                            const url_khop = muc_truyen && muc_truyen.url && (
                                muc_truyen.url === window.location.href ||
                                new URL(muc_truyen.url).pathname === window.location.pathname
                            );
                            let vi_tri_khoi_phuc = 0;
                            if (url_khop && muc_truyen.doan_chi_so > 1) {
                                vi_tri_khoi_phuc = doc_truyen_stv_tien_ich.trinh_phat_am_thanh.tinh_chi_so_thuc(muc_truyen.doan_chi_so - 1);
                            }
                            doc_truyen_stv_tien_ich.trinh_phat_am_thanh.chi_so_hien_tai = vi_tri_khoi_phuc;
                            doc_truyen_stv_tien_ich.trinh_phat_am_thanh.phat_tin_nhan_trang_thai();
                            if (vi_tri_khoi_phuc > 0) {
                                doc_truyen_stv_tien_ich.giao_dien_stv.boi_den_doan(vi_tri_khoi_phuc, doc_truyen_stv_tien_ich.trinh_phat_am_thanh.cac_doan, false, false);
                            }
                        });
                    } catch (bo_qua) {
                        doc_truyen_stv_tien_ich.trinh_phat_am_thanh.phat_tin_nhan_trang_thai();
                    }
                } else {
                    doc_truyen_stv_tien_ich.trinh_phat_am_thanh.phat_tin_nhan_trang_thai();
                }
            };

            const co_tu_dong_doc = sessionStorage.getItem('tu_dong_doc_khi_tai_trang') === 'true' && !this.da_het_gio_ngu_phien;
            sessionStorage.removeItem('tu_dong_doc_khi_tai_trang');
            if (co_tu_dong_doc) {
                cho_noi_dung(() => {
                    if (this.da_het_gio_ngu_phien) {
                        chuan_bi_khong_phat();
                        return;
                    }
                    this.xu_ly_tu_dong_sau_nap_chuong(du_lieu);
                });
            } else {
                cho_noi_dung(chuan_bi_khong_phat);
            }
        });
    }
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => doc_truyen_stv_tien_ich.chinh_stv.khoi_tao());
} else {
    doc_truyen_stv_tien_ich.chinh_stv.khoi_tao();
}

