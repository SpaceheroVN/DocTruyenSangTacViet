// Toast nổi và hộp thoại xác nhận cho popup

// === Thông báo nổi ===

// Hiện toast popup, giữ khi hover và xem tooltip
export function hien_thong_bao(tin_nhan, loai_thong_bao = 'info') {
    let the_thong_bao = document.getElementById('stv-toast-duy-nhat');
    if (!the_thong_bao) {
        the_thong_bao = document.createElement('div');
        the_thong_bao.id = 'stv-toast-duy-nhat';
        the_thong_bao.className = 'toast';
        document.body.appendChild(the_thong_bao);
    }

    if (!the_thong_bao.da_gan_su_kien_chuot) {
        the_thong_bao.da_gan_su_kien_chuot = true;
        the_thong_bao.dang_re_chuot = false;
        the_thong_bao.addEventListener('mouseenter', () => {
            the_thong_bao.dang_re_chuot = true;
            clearTimeout(the_thong_bao.id_hen_gio);
        });
        the_thong_bao.addEventListener('mouseleave', () => {
            the_thong_bao.dang_re_chuot = false;
            if (!the_thong_bao.classList.contains('hien')) return;
            clearTimeout(the_thong_bao.id_hen_gio);
            the_thong_bao.id_hen_gio = setTimeout(() => {
                if (!the_thong_bao.dang_re_chuot) {
                    the_thong_bao.classList.remove('hien');
                }
            }, 1500);
        });
    }
    
    // Chọn biểu tượng theo ngữ cảnh thông báo
    let loai = loai_thong_bao;
    const noi_dung_day_du = String(tin_nhan || '').trim();
    const chu_thuong = noi_dung_day_du.toLowerCase();
    if (chu_thuong.includes('bỏ lưu') || chu_thuong.includes('xóa khỏi thư viện')) {
        loai = 'unsave';
    } else if (chu_thuong.includes('đã lưu') && loai === 'success') {
        loai = 'save-success';
    }

    const lop_loai = (loai === 'save-success' || loai === 'success' || loai === 'thanh-cong')
        ? 'toast-thanh-cong'
        : (loai === 'unsave' ? 'toast-bo-luu' : (loai === 'warning' ? 'toast-canh-bao' : (loai === 'error' ? 'toast-loi' : 'toast-thong-tin')));
    the_thong_bao.className = `toast hien ${lop_loai}`;
    the_thong_bao.setAttribute('title', noi_dung_day_du);
    
    let bieu_tuong = '';
    if (loai === 'save-success') {
        // Biểu tượng đã lưu
        bieu_tuong = `<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
            <path d="m9 10 2 2 4-4"></path>
        </svg>`;
    } else if (loai === 'unsave') {
        // Biểu tượng bỏ lưu
        bieu_tuong = `<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
            <line x1="9.5" y1="8.5" x2="14.5" y2="13.5"></line>
            <line x1="14.5" y1="8.5" x2="9.5" y2="13.5"></line>
        </svg>`;
    } else if (loai === 'success') {
        // Biểu tượng thành công
        bieu_tuong = `<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <path d="m9 12 2 2 4-4"></path>
        </svg>`;
    } else if (loai === 'error') {
        bieu_tuong = `<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="15" y1="9" x2="9" y2="15"></line>
            <line x1="9" y1="9" x2="15" y2="15"></line>
        </svg>`;
    } else if (loai === 'warning') {
        bieu_tuong = `<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
            <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path>
            <line x1="12" y1="9" x2="12" y2="13"></line>
            <line x1="12" y1="17" x2="12.01" y2="17"></line>
        </svg>`;
    } else {
        // Biểu tượng thông tin chung
        bieu_tuong = `<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="16" x2="12" y2="12"></line>
            <line x1="12" y1="8" x2="12.01" y2="8"></line>
        </svg>`;
    }

    const khung_icon = document.createElement('div');
    khung_icon.className = 'toast-icon';
    khung_icon.innerHTML = bieu_tuong;
    const khung_chu = document.createElement('div');
    khung_chu.className = 'toast-tin-nhan';
    khung_chu.textContent = tin_nhan || '';
    khung_chu.setAttribute('title', noi_dung_day_du);
    the_thong_bao.replaceChildren(khung_icon, khung_chu);
    
    clearTimeout(the_thong_bao.id_hen_gio);
    if (!the_thong_bao.dang_re_chuot) {
        the_thong_bao.id_hen_gio = setTimeout(() => {
            if (!the_thong_bao.dang_re_chuot) {
                the_thong_bao.classList.remove('hien');
            }
        }, 3000);
    }
}

// === Hộp thoại xác nhận ===

// Mở hộp thoại xác nhận hành động
export function hien_xac_nhan(tieu_de, noi_dung, hanh_dong_xac_nhan, tuy_chon = null) {
    const khung_hop_thoai = document.getElementById('xac-nhan-modal');
    const the_tieu_de = document.getElementById('modal-tieu-de');
    const the_noi_dung = document.getElementById('modal-than');
    const nut_xac_nhan = document.getElementById('modal-xac-nhan');
    const nut_huy_bo = document.getElementById('modal-huy');
    const khung_tich = document.getElementById('modal-o-tich-hang');
    const o_tich = document.getElementById('modal-o-tich');
    const nhan_tich = document.getElementById('modal-o-tich-van-ban');
    const ghi_chu_chan = document.getElementById('modal-chan-trang-ghi-chu');
    
    if (!khung_hop_thoai || !the_tieu_de || !the_noi_dung || !nut_xac_nhan || !nut_huy_bo) {
        if (confirm(`${tieu_de}\n${noi_dung}`)) {
            if (typeof hanh_dong_xac_nhan === 'function') {
                hanh_dong_xac_nhan({ da_tich: tuy_chon?.o_tich_da_chon !== false });
            }
        }
        return;
    }

    the_tieu_de.textContent = tieu_de;
    the_noi_dung.style.whiteSpace = 'pre-line';
    the_noi_dung.textContent = noi_dung;

    if (khung_tich && o_tich && nhan_tich) {
        if (tuy_chon && tuy_chon.o_tich_nhan) {
            o_tich.checked = tuy_chon.o_tich_da_chon !== false;
            nhan_tich.textContent = tuy_chon.o_tich_nhan;
            khung_tich.style.display = 'flex';
            khung_hop_thoai.classList.add('co-o-tich');
        } else {
            o_tich.checked = false;
            khung_tich.style.display = 'none';
            khung_hop_thoai.classList.remove('co-o-tich');
        }
    }

    if (ghi_chu_chan) {
        if (tuy_chon && tuy_chon.chan_trang_canh_bao) {
            ghi_chu_chan.textContent = tuy_chon.chan_trang_canh_bao;
            ghi_chu_chan.style.display = 'inline-block';
        } else {
            ghi_chu_chan.textContent = '';
            ghi_chu_chan.style.display = 'none';
        }
    }

    const bo_huy = new AbortController();
    const tin_hieu = bo_huy.signal;
    
    const dong_hop_thoai = () => {
        khung_hop_thoai.classList.remove('hien', 'co-o-tich');
        if (khung_tich) khung_tich.style.display = 'none';
        if (ghi_chu_chan) ghi_chu_chan.style.display = 'none';
        bo_huy.abort();
    };
    
    nut_xac_nhan.addEventListener('click', () => {
        const ket_qua = { da_tich: o_tich ? Boolean(o_tich.checked) : false };
        dong_hop_thoai();
        if (typeof hanh_dong_xac_nhan === 'function') hanh_dong_xac_nhan(ket_qua);
    }, { signal: tin_hieu, once: true });

    nut_huy_bo.addEventListener('click', dong_hop_thoai, { signal: tin_hieu, once: true });
    
    khung_hop_thoai.addEventListener('click', (su_kien) => {
        if (su_kien.target === khung_hop_thoai) dong_hop_thoai();
    }, { signal: tin_hieu });

    document.addEventListener('keydown', (su_kien) => {
        if (su_kien.key === 'Escape') dong_hop_thoai();
    }, { signal: tin_hieu });

    khung_hop_thoai.classList.add('hien');
}

// === Chạy chữ Marquee đồng bộ khi hover ===

// Tạo bộ điều khiển chạy chữ ping-pong theo cặp
export function tao_nhom_marquee_dong_bo(the_muc, danh_sach_cap, tuy_chon = {}) {
    const lop_chay_chu = tuy_chon.lop_chay_chu || '';
    const cap_nhat_tieu_de = Boolean(tuy_chon.cap_nhat_tieu_de);
    const toc_do_ky_tu_ms = tuy_chon.toc_do_ky_tu_ms || 150;
    const thoi_gian_cho_ms = tuy_chon.thoi_gian_cho_ms || 1500;

    const cac_kenh = Array.isArray(danh_sach_cap)
        ? danh_sach_cap.map(muc => ({
            khung: muc.khung || null,
            chu: muc.chu || null,
            tieu_de_goc: muc.tieu_de_goc || '',
            do_tran: 0,
            thoi_luong: 0
        }))
        : [];

    let da_huy = false;
    let dang_chay = false;
    let dang_hover_chuot = false;
    let id_hen_gio = null;
    let giai_quyet_cho = null;
    let danh_sach_huy_cuon = [];
    let id_dat_lai = null;

    const cho_nhip = (ms) => new Promise(resolve => {
        giai_quyet_cho = resolve;
        id_hen_gio = setTimeout(() => {
            id_hen_gio = null;
            giai_quyet_cho = null;
            resolve();
        }, ms);
    });

    const cuon_kenh = (kenh, vi_tri_ngang, thoi_luong) => new Promise(resolve => {
        if (da_huy || !dang_chay || !dang_hover_chuot) return resolve();
        if (thoi_luong > 0 && kenh.khung && kenh.chu) {
            if (lop_chay_chu) kenh.khung.classList.add(lop_chay_chu);
            kenh.khung.classList.add('dang-cuon');
            kenh.khung.classList.remove('la-at-ket-thuc');
            void kenh.chu.getBoundingClientRect();
            kenh.chu.style.setProperty('transition', `transform ${thoi_luong}ms linear`);
            kenh.chu.style.setProperty('transform', `translateX(${vi_tri_ngang}px)`);

            let da_xong = false;
            const ket_thuc = () => {
                if (da_xong) return;
                da_xong = true;
                kenh.chu.removeEventListener('transitionend', ket_thuc);
                if (vi_tri_ngang < 0) {
                    kenh.khung.classList.remove('dang-cuon');
                    kenh.khung.classList.add('la-at-ket-thuc');
                } else {
                    kenh.khung.classList.remove('dang-cuon', 'la-at-ket-thuc');
                }
                resolve();
            };

            kenh.chu.addEventListener('transitionend', ket_thuc, { once: true });
            const id_bo_dem = setTimeout(ket_thuc, thoi_luong + 50);

            // Ngắt sớm và dọn listener khi rời chuột
            danh_sach_huy_cuon.push(() => {
                if (!da_xong) {
                    da_xong = true;
                    clearTimeout(id_bo_dem);
                    kenh.chu.removeEventListener('transitionend', ket_thuc);
                    resolve();
                }
            });
        } else {
            if (kenh.chu) {
                kenh.chu.style.setProperty('transition', 'none');
                kenh.chu.style.setProperty('transform', `translateX(${vi_tri_ngang}px)`);
            }
            if (kenh.khung) kenh.khung.classList.remove('dang-cuon', 'la-at-ket-thuc');
            resolve();
        }
    });

    const tinh_toan = () => {
        let co_tran_chung = false;
        for (const kenh of cac_kenh) {
            if (!kenh.khung || !kenh.chu) continue;
            const rong_khung = kenh.khung.clientWidth;
            const rong_chu = kenh.chu.scrollWidth;
            if (rong_khung <= 0) return false;

            const do_tran = Math.max(0, rong_chu - rong_khung);
            if (do_tran > 2) {
                kenh.do_tran = do_tran;
                const so_ky_tu = Math.max(1, (kenh.chu.textContent || '').trim().length);
                const buoc_ky_tu = rong_chu / so_ky_tu;
                const so_ky_tu_tran = Math.max(1, Math.round(do_tran / buoc_ky_tu));
                kenh.thoi_luong = Math.round(so_ky_tu_tran * toc_do_ky_tu_ms);
                kenh.khung.classList.add('co-tran');
                if (cap_nhat_tieu_de && kenh.tieu_de_goc) {
                    kenh.khung.setAttribute('title', kenh.tieu_de_goc);
                }
                co_tran_chung = true;
            } else {
                kenh.do_tran = 0;
                kenh.thoi_luong = 0;
                kenh.khung.classList.remove('co-tran', 'dang-cuon', 'la-at-ket-thuc');
                if (lop_chay_chu) kenh.khung.classList.remove(lop_chay_chu);
                kenh.chu.style.removeProperty('transform');
                kenh.chu.style.removeProperty('transition');
                if (cap_nhat_tieu_de) kenh.khung.removeAttribute('title');
            }
        }
        return co_tran_chung;
    };

    const chay_chu_trinh = async () => {
        while (dang_chay && dang_hover_chuot && !da_huy) {
            await cho_nhip(thoi_gian_cho_ms);
            if (!dang_chay || !dang_hover_chuot || da_huy) break;

            const cac_kenh_cuon = cac_kenh.filter(kenh => kenh.do_tran > 0);
            if (cac_kenh_cuon.length === 0) break;

            await Promise.all(cac_kenh_cuon.map(kenh => cuon_kenh(kenh, -kenh.do_tran, kenh.thoi_luong)));
            if (!dang_chay || !dang_hover_chuot || da_huy) break;

            await cho_nhip(thoi_gian_cho_ms);
            if (!dang_chay || !dang_hover_chuot || da_huy) break;

            await Promise.all(cac_kenh_cuon.map(kenh => cuon_kenh(kenh, 0, kenh.thoi_luong)));
            if (!dang_chay || !dang_hover_chuot || da_huy) break;
        }
    };

    const bat_dau = () => {
        if (da_huy || !dang_hover_chuot || dang_chay) return;
        if (!tinh_toan()) return;
        dang_chay = true;
        chay_chu_trinh();
    };

    const dung = (muot_ma = true) => {
        dang_chay = false;

        if (id_hen_gio) {
            clearTimeout(id_hen_gio);
            id_hen_gio = null;
        }
        if (giai_quyet_cho) {
            const giai_quyet = giai_quyet_cho;
            giai_quyet_cho = null;
            giai_quyet();
        }
        if (danh_sach_huy_cuon.length > 0) {
            const danh_sach_tam = [...danh_sach_huy_cuon];
            danh_sach_huy_cuon = [];
            danh_sach_tam.forEach(ham_huy => ham_huy());
        }
        if (id_dat_lai) {
            clearTimeout(id_dat_lai);
            id_dat_lai = null;
        }

        if (muot_ma) {
            for (const kenh of cac_kenh) {
                if (kenh.chu) {
                    kenh.chu.style.setProperty('transition', 'transform 0.25s ease-out');
                    kenh.chu.style.setProperty('transform', 'translateX(0px)');
                }
                if (kenh.khung) kenh.khung.classList.remove('dang-cuon', 'la-at-ket-thuc');
            }
            id_dat_lai = setTimeout(() => {
                if (!dang_hover_chuot) {
                    for (const kenh of cac_kenh) {
                        if (kenh.chu) {
                            kenh.chu.style.removeProperty('transition');
                            kenh.chu.style.removeProperty('transform');
                        }
                        if (kenh.khung && lop_chay_chu) kenh.khung.classList.remove(lop_chay_chu);
                    }
                }
            }, 260);
        } else {
            for (const kenh of cac_kenh) {
                if (kenh.chu) {
                    kenh.chu.style.setProperty('transition', 'none');
                    kenh.chu.style.setProperty('transform', 'translateX(0px)');
                }
                if (kenh.khung) {
                    kenh.khung.classList.remove('dang-cuon', 'la-at-ket-thuc');
                    if (lop_chay_chu) kenh.khung.classList.remove(lop_chay_chu);
                }
            }
        }
    };

    const khi_hover_vao = () => {
        if (da_huy) return;
        dang_hover_chuot = true;
        bat_dau();
    };

    const khi_roi_khoi = () => {
        if (da_huy) return;
        dang_hover_chuot = false;
        dung(true);
    };

    if (the_muc) {
        the_muc.addEventListener('mouseenter', khi_hover_vao);
        the_muc.addEventListener('mouseleave', khi_roi_khoi);
    }

    const huy = () => {
        da_huy = true;
        dang_hover_chuot = false;
        if (the_muc) {
            the_muc.removeEventListener('mouseenter', khi_hover_vao);
            the_muc.removeEventListener('mouseleave', khi_roi_khoi);
        }
        dung(false);
    };

    return {
        tinh_toan,
        bat_dau,
        dung,
        huy,
        dang_hover: () => dang_hover_chuot
    };
}
