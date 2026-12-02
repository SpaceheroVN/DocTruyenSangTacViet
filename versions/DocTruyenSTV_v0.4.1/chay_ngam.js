'use strict';

// Service Worker tải TTS API và di trú lưu trữ

import {
    chuyen_doi_du_lieu_khoi_chay,
    kiem_tra_url_api_hop_le,
    thuc_thi_khoa_danh_sach_doc,
    thuc_thi_khoa_dong_co,
    chuoi_kiem_tra_api,
    tinh_toc_do_phan_hoi,
    lay_nguong_thay_nhanh_ms,
    uoc_tinh_thoi_gian_tai_ms,
    cap_nhat_toc_do_tu_doan
} from './chuyen_doi.js';

// === Phục hồi tác vụ tải sao lưu nền ===

const khoa_tai_sao_luu_cho = 'stv_tai_sao_luu_cho';
const khoa_tai_sao_luu_cho_cuc_bo = 'stv_tai_sao_luu_cho_tam';
const han_tai_sao_luu_cho_ms = 60000;
const tre_tai_sao_luu_mac_dinh_ms = 300;
let chuoi_khoa_tai_sao_luu = Promise.resolve();
const tap_id_sao_luu_da_tai = new Set();
const ban_do_hen_gio_sao_luu = new Map();

// Tuần tự hóa đọc/ghi tác vụ sao lưu tránh xung đột
function thuc_thi_khoa_tai_sao_luu(tac_vu) {
    const tiep_theo = chuoi_khoa_tai_sao_luu.then(tac_vu, tac_vu);
    chuoi_khoa_tai_sao_luu = tiep_theo.catch(() => {});
    return tiep_theo;
}

// Bao bọc storage an toàn kèm kiểm tra runtime.lastError
function doc_khoa_luu_tru_an_toan(vung_luu, khoa) {
    return new Promise((resolve, reject) => {
        if (!vung_luu || typeof vung_luu.get !== 'function') {
            resolve(null);
            return;
        }
        try {
            vung_luu.get([khoa], (du_lieu) => {
                const loi = chrome.runtime?.lastError;
                if (loi) reject(new Error(loi.message || String(loi)));
                else resolve(du_lieu ? du_lieu[khoa] : null);
            });
        } catch (loi) {
            reject(loi);
        }
    });
}

function ghi_khoa_luu_tru_an_toan(vung_luu, khoa, gia_tri) {
    return new Promise((resolve, reject) => {
        if (!vung_luu || typeof vung_luu.set !== 'function') {
            reject(new Error('Vùng lưu trữ không khả dụng'));
            return;
        }
        try {
            vung_luu.set({ [khoa]: gia_tri }, () => {
                const loi = chrome.runtime?.lastError;
                if (loi) reject(new Error(loi.message || String(loi)));
                else resolve();
            });
        } catch (loi) {
            reject(loi);
        }
    });
}

function xoa_khoa_luu_tru_an_toan(vung_luu, khoa) {
    return new Promise((resolve, reject) => {
        if (!vung_luu || typeof vung_luu.remove !== 'function') {
            resolve();
            return;
        }
        try {
            vung_luu.remove([khoa], () => {
                const loi = chrome.runtime?.lastError;
                if (loi) reject(new Error(loi.message || String(loi)));
                else resolve();
            });
        } catch (loi) {
            reject(loi);
        }
    });
}

function la_tac_vu_sao_luu_hop_le(tac_vu) {
    if (!tac_vu || typeof tac_vu !== 'object') return false;
    const id = typeof tac_vu.id === 'string' ? tac_vu.id.trim() : '';
    const url_tai = typeof tac_vu.url_tai === 'string' ? tac_vu.url_tai : '';
    const ten_tep = typeof tac_vu.ten_tep === 'string' ? tac_vu.ten_tep : '';
    const tao_luc = Number(tac_vu.tao_luc);
    return Boolean(
        id &&
        url_tai.startsWith('data:application/json') &&
        ten_tep &&
        !ten_tep.includes('..') &&
        ten_tep.endsWith('.json') &&
        Number.isFinite(tao_luc) &&
        tao_luc > 0
    );
}

// Ưu tiên storage.session, dự phòng storage.local khi quá hạn mức
async function luu_tac_vu_tai_sao_luu_cho(tac_vu) {
    const vung_session = (typeof chrome !== 'undefined' && chrome.storage) ? chrome.storage.session : null;
    const vung_local = (typeof chrome !== 'undefined' && chrome.storage) ? chrome.storage.local : null;

    if (vung_session && typeof vung_session.set === 'function') {
        try {
            await ghi_khoa_luu_tru_an_toan(vung_session, khoa_tai_sao_luu_cho, tac_vu);
            if (vung_local) {
                await xoa_khoa_luu_tru_an_toan(vung_local, khoa_tai_sao_luu_cho_cuc_bo).catch(() => {});
            }
            return 'session';
        } catch (loi_session) {
            console.warn('[DocTruyenSTV] Không thể ghi storage.session cho sao lưu, thử fallback storage.local:', loi_session?.message || loi_session);
        }
    }

    if (vung_local && typeof vung_local.set === 'function') {
        await ghi_khoa_luu_tru_an_toan(vung_local, khoa_tai_sao_luu_cho_cuc_bo, tac_vu);
        return 'local';
    }

    throw new Error('Không thể lưu tác vụ chờ tải sao lưu');
}

// Thực thi đúng 1 lần tác vụ sao lưu chờ còn hạn (< 60s)
function khoi_phuc_tai_sao_luu_cho(id_muc_tieu = null) {
    return thuc_thi_khoa_tai_sao_luu(async () => {
        if (
            typeof chrome === 'undefined' ||
            !chrome.storage ||
            !chrome.downloads ||
            typeof chrome.downloads.download !== 'function'
        ) {
            return false;
        }

        const cac_nguon = [];
        if (chrome.storage.session) {
            cac_nguon.push({ vung_luu: chrome.storage.session, khoa: khoa_tai_sao_luu_cho });
        }
        if (chrome.storage.local) {
            cac_nguon.push({ vung_luu: chrome.storage.local, khoa: khoa_tai_sao_luu_cho_cuc_bo });
        }

        let da_thuc_thi = false;
        for (const { vung_luu, khoa } of cac_nguon) {
            let tac_vu = null;
            try {
                tac_vu = await doc_khoa_luu_tru_an_toan(vung_luu, khoa);
            } catch (bo_qua) {
                continue;
            }
            if (!tac_vu) continue;

            if (!la_tac_vu_sao_luu_hop_le(tac_vu)) {
                await xoa_khoa_luu_tru_an_toan(vung_luu, khoa).catch(() => {});
                continue;
            }

            const id = tac_vu.id;
            const tuoi_ms = Date.now() - Number(tac_vu.tao_luc);
            const con_han = Number.isFinite(tuoi_ms) && tuoi_ms >= -5000 && tuoi_ms < han_tai_sao_luu_cho_ms;

            if (!con_han) {
                const dong_ho_cu = ban_do_hen_gio_sao_luu.get(id);
                if (dong_ho_cu) clearTimeout(dong_ho_cu);
                ban_do_hen_gio_sao_luu.delete(id);
                await xoa_khoa_luu_tru_an_toan(vung_luu, khoa).catch(() => {});
                continue;
            }

            // Chờ bộ đếm 300ms xong để Popup đóng trước khi mở Downloads flyout
            if (id_muc_tieu !== id && ban_do_hen_gio_sao_luu.has(id)) {
                continue;
            }

            // Chặn tải trùng cùng một id
            if (tap_id_sao_luu_da_tai.has(id)) {
                const dong_ho_cu = ban_do_hen_gio_sao_luu.get(id);
                if (dong_ho_cu) clearTimeout(dong_ho_cu);
                ban_do_hen_gio_sao_luu.delete(id);
                await xoa_khoa_luu_tru_an_toan(vung_luu, khoa).catch(() => {});
                continue;
            }

            const dong_ho_cu = ban_do_hen_gio_sao_luu.get(id);
            if (dong_ho_cu) clearTimeout(dong_ho_cu);
            ban_do_hen_gio_sao_luu.delete(id);

            tap_id_sao_luu_da_tai.add(id);
            if (tap_id_sao_luu_da_tai.size > 50) {
                const phan_tu_dau = tap_id_sao_luu_da_tai.values().next().value;
                if (phan_tu_dau !== undefined) tap_id_sao_luu_da_tai.delete(phan_tu_dau);
            }

            try {
                await xoa_khoa_luu_tru_an_toan(vung_luu, khoa);
            } catch (loi_xoa) {
                console.warn('[DocTruyenSTV] Không thể xóa khóa tác vụ sao lưu chờ:', loi_xoa?.message || loi_xoa);
                continue;
            }

            try {
                chrome.downloads.download(
                    { url: tac_vu.url_tai, filename: tac_vu.ten_tep },
                    () => {
                        void (chrome.runtime && chrome.runtime.lastError);
                    }
                );
                da_thuc_thi = true;
            } catch (loi_tai) {
                console.warn('[DocTruyenSTV] Lỗi tải sao lưu nền:', loi_tai?.message || loi_tai);
            }
        }

        return da_thuc_thi;
    });
}

// Khôi phục tác vụ tải còn sót khi SW thức dậy
khoi_phuc_tai_sao_luu_cho();

// === Bộ nhớ đệm âm thanh IndexedDB trên SW ===

const ten_db_bo_dem = 'stv_tts_cache';
const ten_kho_bo_dem = 'kho_am_thanh_blob';
const gioi_han_muc_bo_dem = 500;
const gioi_han_kich_thuoc_bo_dem = 100 * 1024 * 1024;
const han_su_dung_bo_dem_ms = 12 * 60 * 60 * 1000;
const chu_ky_don_bo_dem_ms = 30 * 60 * 1000;
const nguong_ghi_don_bo_dem = 25;
const nguong_cap_nhat_truy_cap_ms = 5 * 60 * 1000;

let ket_noi_db_am_thanh = null;
let cho_mo_db_am_thanh = null;
let so_lan_ghi_bo_dem = 0;
let moc_don_cache_bo_nho = null;
let dang_don_bo_dem = false;

// Mở kết nối IndexedDB trên origin extension
function mo_db_bo_dem_am_thanh() {
    if (ket_noi_db_am_thanh) return Promise.resolve(ket_noi_db_am_thanh);
    if (cho_mo_db_am_thanh) return cho_mo_db_am_thanh;

    cho_mo_db_am_thanh = new Promise((resolve, reject) => {
        if (typeof indexedDB === 'undefined') {
            reject(new Error('Không hỗ trợ IndexedDB'));
            return;
        }
        const yeu_cau = indexedDB.open(ten_db_bo_dem, 1);
        yeu_cau.onupgradeneeded = (su_kien) => {
            const db = su_kien.target.result;
            if (!db.objectStoreNames.contains(ten_kho_bo_dem)) {
                db.createObjectStore(ten_kho_bo_dem);
            }
        };
        yeu_cau.onsuccess = (su_kien) => {
            const db = su_kien.target.result;
            db.onversionchange = () => {
                try { db.close(); } catch (bo_qua) { }
                if (ket_noi_db_am_thanh === db) ket_noi_db_am_thanh = null;
            };
            db.onclose = () => {
                if (ket_noi_db_am_thanh === db) ket_noi_db_am_thanh = null;
            };
            ket_noi_db_am_thanh = db;
            resolve(db);
        };
        yeu_cau.onerror = (su_kien) => reject(su_kien.target.error || new Error('Lỗi mở IndexedDB'));
        yeu_cau.onblocked = () => reject(new Error('IndexedDB bị chặn'));
    }).finally(() => {
        cho_mo_db_am_thanh = null;
    });

    return cho_mo_db_am_thanh;
}

// Tính danh sách khóa cần xóa theo TTL và LRU
function tinh_danh_sach_xoa_bo_dem(
    cac_ban_ghi,
    bay_gio = Date.now(),
    gioi_han_muc = gioi_han_muc_bo_dem,
    gioi_han_kich_thuoc = gioi_han_kich_thuoc_bo_dem,
    han_su_dung_ms = han_su_dung_bo_dem_ms
) {
    const cac_khoa_xoa = [];
    const con_lai = [];
    let tong_kich_thuoc = 0;

    for (const muc of cac_ban_ghi) {
        if (!muc || !muc.thoi_gian || (bay_gio - muc.thoi_gian > han_su_dung_ms)) {
            if (muc && muc.khoa !== undefined) cac_khoa_xoa.push(muc.khoa);
            continue;
        }
        const kich_thuoc = Math.max(0, Number(muc.kich_thuoc) || 0);
        con_lai.push({
            khoa: muc.khoa,
            thoi_gian: muc.thoi_gian,
            truy_cap: Number(muc.truy_cap) || muc.thoi_gian,
            kich_thuoc
        });
        tong_kich_thuoc += kich_thuoc;
    }

    if (con_lai.length > gioi_han_muc || tong_kich_thuoc > gioi_han_kich_thuoc) {
        con_lai.sort((a, muc_hai) => (a.truy_cap - muc_hai.truy_cap) || (a.thoi_gian - muc_hai.thoi_gian));
        while ((con_lai.length > gioi_han_muc || tong_kich_thuoc > gioi_han_kich_thuoc) && con_lai.length > 0) {
            const cu_nhat = con_lai.shift();
            cac_khoa_xoa.push(cu_nhat.khoa);
            tong_kich_thuoc -= cu_nhat.kich_thuoc;
        }
    }

    return {
        cac_khoa_xoa,
        tong_kich_thuoc_con_lai: Math.max(0, tong_kich_thuoc),
        so_muc_con_lai: con_lai.length
    };
}

// Cập nhật mốc truy cập bản ghi bộ đệm
function cap_nhat_moc_truy_cap_bo_dem(db, khoa, ban_ghi, bay_gio) {
    try {
        const giao_dich = db.transaction(ten_kho_bo_dem, 'readwrite');
        giao_dich.onerror = () => { };
        giao_dich.objectStore(ten_kho_bo_dem).put({
            ...ban_ghi,
            moc_truy_cap: bay_gio
        }, khoa);
    } catch (bo_qua) { }
}

// Đọc blob âm thanh từ bộ đệm SW
async function lay_am_thanh_bo_dem(khoa) {
    if (!khoa || typeof indexedDB === 'undefined') return null;
    try {
        const db = await mo_db_bo_dem_am_thanh();
        return await new Promise((resolve) => {
            const giao_dich = db.transaction(ten_kho_bo_dem, 'readonly');
            const yeu_cau = giao_dich.objectStore(ten_kho_bo_dem).get(khoa);
            yeu_cau.onsuccess = () => {
                const gia_tri = yeu_cau.result;
                if (!gia_tri) {
                    resolve(null);
                    return;
                }
                if (gia_tri instanceof Blob) {
                    resolve(gia_tri.size > 0 ? gia_tri : null);
                    return;
                }
                const bay_gio = Date.now();
                if (gia_tri.moc_thoi_gian && (bay_gio - gia_tri.moc_thoi_gian > han_su_dung_bo_dem_ms)) {
                    resolve(null);
                    return;
                }
                const blob_luu = gia_tri.blob;
                if (blob_luu && blob_luu.size > 0) {
                    const moc_cu = Number(gia_tri.moc_truy_cap || gia_tri.moc_thoi_gian) || 0;
                    if (bay_gio - moc_cu >= nguong_cap_nhat_truy_cap_ms) {
                        cap_nhat_moc_truy_cap_bo_dem(db, khoa, gia_tri, bay_gio);
                    }
                    resolve(blob_luu);
                    return;
                }
                resolve(null);
            };
            yeu_cau.onerror = () => resolve(null);
        });
    } catch (bo_qua) {
        return null;
    }
}

// Dọn cache quá 12h, giới hạn 500 mục và 100 MB
async function don_dep_bo_dem_am_thanh(ep_buoc = false) {
    if (dang_don_bo_dem || typeof indexedDB === 'undefined') return;

    const bay_gio = Date.now();
    if (!ep_buoc && so_lan_ghi_bo_dem < nguong_ghi_don_bo_dem) {
        if (moc_don_cache_bo_nho === null && chrome.storage && chrome.storage.local) {
            const du_lieu_nhan = await new Promise(ket_qua_phan_hoi => chrome.storage.local.get(['moc_don_cache_cuoi'], ket_qua_phan_hoi));
            moc_don_cache_bo_nho = Number(du_lieu_nhan && du_lieu_nhan.moc_don_cache_cuoi) || 0;
        }
        if (moc_don_cache_bo_nho && (bay_gio - moc_don_cache_bo_nho < chu_ky_don_bo_dem_ms)) {
            return;
        }
    }

    dang_don_bo_dem = true;
    so_lan_ghi_bo_dem = 0;
    try {
        const db = await mo_db_bo_dem_am_thanh();
        await new Promise((resolve) => {
            const giao_dich = db.transaction(ten_kho_bo_dem, 'readwrite');
            const kho_chua = giao_dich.objectStore(ten_kho_bo_dem);
            const yeu_cau = kho_chua.openCursor();
            const danh_sach_ban_ghi = [];

            giao_dich.oncomplete = () => resolve();
            giao_dich.onerror = () => resolve();
            giao_dich.onabort = () => resolve();

            yeu_cau.onsuccess = (su_kien) => {
                const con_tro = su_kien.target.result;
                if (con_tro) {
                    const gia_tri = con_tro.value;
                    if (gia_tri instanceof Blob || !gia_tri) {
                        con_tro.delete();
                    } else {
                        const kich_thuoc = gia_tri.kich_thuoc !== undefined
                            ? Number(gia_tri.kich_thuoc)
                            : (gia_tri.blob && gia_tri.blob.size ? gia_tri.blob.size : 0);
                        danh_sach_ban_ghi.push({
                            khoa: con_tro.key,
                            thoi_gian: Number(gia_tri.moc_thoi_gian) || 0,
                            truy_cap: Number(gia_tri.moc_truy_cap || gia_tri.moc_thoi_gian) || 0,
                            kich_thuoc
                        });
                    }
                    con_tro.continue();
                } else {
                    const ket_qua_don = tinh_danh_sach_xoa_bo_dem(danh_sach_ban_ghi, bay_gio);
                    for (const khoa_xoa of ket_qua_don.cac_khoa_xoa) {
                        kho_chua.delete(khoa_xoa);
                    }
                }
            };
            yeu_cau.onerror = () => resolve();
        });

        moc_don_cache_bo_nho = bay_gio;
        if (chrome.storage && chrome.storage.local) {
            chrome.storage.local.set({ moc_don_cache_cuoi: bay_gio });
        }
    } catch (bo_qua) {
    } finally {
        dang_don_bo_dem = false;
    }
}

// Lưu blob âm thanh kèm kích thước vào IndexedDB SW
async function luu_am_thanh_bo_dem(khoa, blob) {
    if (!khoa || !blob || !blob.size || typeof indexedDB === 'undefined') return;
    try {
        const db = await mo_db_bo_dem_am_thanh();
        const bay_gio = Date.now();
        await new Promise((resolve, reject) => {
            const giao_dich = db.transaction(ten_kho_bo_dem, 'readwrite');
            giao_dich.objectStore(ten_kho_bo_dem).put({
                blob,
                moc_thoi_gian: bay_gio,
                moc_truy_cap: bay_gio,
                kich_thuoc: blob.size || 0
            }, khoa);
            giao_dich.oncomplete = () => resolve();
            giao_dich.onerror = (su_kien) => reject(su_kien.target.error);
        });
        so_lan_ghi_bo_dem++;
        don_dep_bo_dem_am_thanh(false).catch(() => { });
    } catch (bo_qua) { }
}

// Xóa toàn bộ cache IndexedDB trên SW
async function xoa_toan_bo_bo_dem_am_thanh() {
    so_lan_ghi_bo_dem = 0;
    moc_don_cache_bo_nho = 0;
    if (chrome.storage && chrome.storage.local) {
        chrome.storage.local.remove('moc_don_cache_cuoi');
    }
    if (ket_noi_db_am_thanh) {
        try { ket_noi_db_am_thanh.close(); } catch (bo_qua) { }
        ket_noi_db_am_thanh = null;
    }
    if (typeof indexedDB === 'undefined') return true;
    return await new Promise((resolve) => {
        try {
            const yeu_cau_xoa = indexedDB.deleteDatabase(ten_db_bo_dem);
            yeu_cau_xoa.onsuccess = () => resolve(true);
            yeu_cau_xoa.onerror = () => resolve(false);
            yeu_cau_xoa.onblocked = async () => {
                try {
                    const db = await mo_db_bo_dem_am_thanh();
                    const giao_dich = db.transaction(ten_kho_bo_dem, 'readwrite');
                    giao_dich.objectStore(ten_kho_bo_dem).clear();
                    giao_dich.oncomplete = () => resolve(true);
                    giao_dich.onerror = () => resolve(false);
                } catch (bo_qua) {
                    resolve(false);
                }
            };
        } catch (bo_qua) {
            resolve(false);
        }
    });
}

// === Hàng đợi tải và kết nối nền ===

const cac_tien_trinh_dang_tai = new Map();
const moc_huy_theo_the = new Map();
const cac_phien_kiem_tra_api = new Map();

self.addEventListener('activate', () => {
    for (const [ma_yeu_cau, du_lieu] of cac_tien_trinh_dang_tai.entries()) {
        if (du_lieu.bo_dieu_khien) du_lieu.bo_dieu_khien.abort();
    }
    cac_tien_trinh_dang_tai.clear();
    moc_huy_theo_the.clear();
});

let keepalive_chu_ky = null;

// Giữ Service Worker thức khi đang tải âm thanh
function bat_dau_keepalive() {
    if (keepalive_chu_ky) return;
    keepalive_chu_ky = setInterval(() => {
        if (cac_tien_trinh_dang_tai.size === 0) {
            dung_keepalive();
        } else if (chrome.runtime && chrome.runtime.getPlatformInfo) {
            chrome.runtime.getPlatformInfo().catch(() => { });
        }
    }, 20000);
}

// Dừng chu kỳ keepalive khi hết tác vụ tải
function dung_keepalive() {
    if (keepalive_chu_ky) {
        clearInterval(keepalive_chu_ky);
        keepalive_chu_ky = null;
    }
}

// Chuyển đổi dữ liệu Blob sang chuỗi data URL
async function blob_sang_base64(blob) {
    const bo_dem_mang = await blob.arrayBuffer();
    const mang_du_lieu_nhi_phan = new Uint8Array(bo_dem_mang);
    const doan_cat = 8192;
    let nhi_phan = '';
    for (let i = 0; i < mang_du_lieu_nhi_phan.length; i += doan_cat) {
        nhi_phan += String.fromCharCode.apply(null, mang_du_lieu_nhi_phan.subarray(i, i + doan_cat));
    }
    return btoa(nhi_phan);
}

const ngu = (so_ms_cho, tin_hieu) => new Promise((dong_y, tu_choi) => {
    const khi_huy = () => {
        clearTimeout(dong_ho);
        tu_choi(new DOMException('DaHuy', 'AbortError'));
    };
    const dong_ho = setTimeout(() => {
        if (tin_hieu) tin_hieu.removeEventListener('abort', khi_huy);
        dong_y();
    }, so_ms_cho);
    if (tin_hieu) {
        if (tin_hieu.aborted) {
            clearTimeout(dong_ho);
            return tu_choi(new DOMException('DaHuy', 'AbortError'));
        }
        tin_hieu.addEventListener('abort', khi_huy);
    }
});

// === Gọi API các nhà cung cấp TTS ===

// Làm sạch khoảng trắng và ký tự ẩn của khóa API
function lam_sach_khoa_api(gia_tri) {
    return String(gia_tri || '').replace(/[\x00-\x1F\x7F\s]/g, '').slice(0, 4096);
}

// Chuẩn hóa tên vùng máy chủ Azure hợp lệ
function chuan_hoa_vung_azure(vung_tho) {
    const vung_sach = String(vung_tho || '').trim().toLowerCase().replace(/\s+/g, '');
    return /^[a-z0-9-]{2,30}$/.test(vung_sach) ? vung_sach : 'southeastasia';
}

// Làm sạch và kiểm tra chuỗi văn bản trước khi gửi TTS
function chuan_hoa_van_ban_tts(van_ban) {
    const chuoi_sach = String(van_ban || '')
        .replace(/[\u200B-\u200F\u202A-\u202E\u2060\uFEFF\uFFFD]/g, '')
        .replace(/[\x00-\x09\x0B-\x1F\x7F-\x9F]/g, '')
        .replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]|[\uD800-\uDFFF]/g, m => (m.length === 2 ? m : ''))
        .replace(/\s+/g, ' ')
        .trim();
    if (!chuoi_sach || !/[\p{L}\p{N}]/u.test(chuoi_sach)) {
        throw new Error('Đoạn văn bản không có nội dung hợp lệ để đọc');
    }
    return chuoi_sach;
}

// Đọc thông điệp lỗi ngắn gọn từ phản hồi HTTP
async function doc_thong_bao_loi_http(phan_hoi) {
    const noi_dung = (await phan_hoi.text().catch(() => '')).trim();
    if (!noi_dung) return '';
    try {
        const du_lieu = JSON.parse(noi_dung);
        const loi_long = du_lieu && du_lieu.error && typeof du_lieu.error === 'object'
            ? (du_lieu.error.message || du_lieu.error.detail || du_lieu.error.status || JSON.stringify(du_lieu.error))
            : (du_lieu ? du_lieu.error : '');
        const bo_sung = du_lieu && typeof du_lieu === 'object'
            ? (du_lieu.detail || du_lieu['error_message'] || (Array.isArray(du_lieu['errors']) && du_lieu['errors'].length > 0 ? JSON.stringify(du_lieu['errors']) : ''))
            : '';
        const thong_diep_chinh = du_lieu && (du_lieu.message && loi_long && String(loi_long) !== String(du_lieu.message)
            ? `${du_lieu.message}: ${loi_long}`
            : (du_lieu.message || loi_long || bo_sung));
        const thong_diep = thong_diep_chinh && bo_sung && !String(thong_diep_chinh).includes(String(bo_sung))
            ? `${thong_diep_chinh} (${bo_sung})`
            : thong_diep_chinh;
        return thong_diep ? ` - ${String(thong_diep).slice(0, 160)}` : '';
    } catch (e) {
        return ` - ${noi_dung.slice(0, 160)}`;
    }
}

// Tải âm thanh từ Google Cloud TTS
async function tai_tu_gcp(van_ban, cau_hinh, tin_hieu_huy) {
    const cac_giong = ['vi-VN-Neural2-A', 'vi-VN-Neural2-D', 'vi-VN-Standard-A', 'vi-VN-Standard-B', 'vi-VN-Standard-C', 'vi-VN-Standard-D', 'vi-VN-Wavenet-A', 'vi-VN-Wavenet-B', 'vi-VN-Wavenet-C', 'vi-VN-Wavenet-D'];
    const giong = cac_giong[cau_hinh.chi_so_giong] || 'vi-VN-Neural2-A';

    // Giữ tốc độ 1x ở server, chỉnh ở trình phát
    const body = {
        input: { text: van_ban },
        voice: { languageCode: 'vi-VN', name: giong },
        audioConfig: { audioEncoding: 'MP3', speakingRate: 1 }
    };

    const phan_hoi = await fetch(`https://texttospeech.googleapis.com/v1/text:synthesize`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-Goog-Api-Key': cau_hinh.khoa_gcp
        },
        body: JSON.stringify(body),
        signal: tin_hieu_huy
    });

    if (!phan_hoi.ok) {
        const chi_tiet = await doc_thong_bao_loi_http(phan_hoi);
        throw new Error(`Lỗi Google Cloud TTS: ${phan_hoi.status}${chi_tiet}`);
    }
    const ket_qua = await phan_hoi.json();
    if (!ket_qua.audioContent) throw new Error('Không nhận được audio từ Google Cloud');

    return new Blob([giai_ma_base64_nhi_phan(ket_qua.audioContent)], { type: 'audio/mp3' });
}

// Tải âm thanh SSML từ Azure Speech TTS
async function tai_tu_azure(van_ban, cau_hinh, tin_hieu_huy) {
    const cac_giong = ['vi-VN-HoaiMyNeural', 'vi-VN-NamMinhNeural'];
    const giong = cac_giong[cau_hinh.chi_so_giong] || 'vi-VN-HoaiMyNeural';
    const van_ban_an_toan = String(van_ban).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    // Giữ rate='1' ở SSML, chỉnh tốc độ ở trình phát
    const ssml = `<speak version='1.0' xml:lang='vi-VN'><voice name='${giong}'><prosody rate='1'>${van_ban_an_toan}</prosody></voice></speak>`;
    const vung_an_toan = chuan_hoa_vung_azure(cau_hinh.vung_azure);

    const phan_hoi = await fetch(`https://${vung_an_toan}.tts.speech.microsoft.com/cognitiveservices/v1`, {
        method: 'POST',
        headers: {
            'Ocp-Apim-Subscription-Key': cau_hinh.khoa_azure,
            'Content-Type': 'application/ssml+xml',
            'X-Microsoft-OutputFormat': 'audio-16khz-128kbitrate-mono-mp3'
        },
        body: ssml,
        signal: tin_hieu_huy
    });

    if (!phan_hoi.ok) {
        const chi_tiet = await doc_thong_bao_loi_http(phan_hoi);
        throw new Error(`Lỗi Azure TTS: ${phan_hoi.status}${chi_tiet}`);
    }
    return await phan_hoi.blob();
}

// Thay tham số mẫu vào URL phương thức GET
function thay_tham_so_url_tai(url_goc, bo_gia_tri) {
    let ket_qua = String(url_goc || '');
    for (const [ten, gia_tri] of Object.entries(bo_gia_tri)) {
        const ma_hoa = encodeURIComponent(String(gia_tri ?? ''));
        const bieu_thuc = new RegExp(`(?:\\{\\{|%7B%7B)${ten}(?:\\}\\}|%7D%7D)`, 'gi');
        ket_qua = ket_qua.replace(bieu_thuc, ma_hoa);
    }
    return ket_qua;
}

// Gọi nguồn TTS tùy chỉnh và trích âm thanh
async function tai_tu_khac(van_ban, cau_hinh, tin_hieu_huy, id_cong_cu, dong_co_truc_tiep = null) {
    const dong_co = dong_co_truc_tiep || cau_hinh.cong_cu_tuy_chinh.find(e => String(e.id) === String(id_cong_cu));
    if (!dong_co) throw new Error('Không tìm thấy cấu hình engine custom');

    const url_dich = kiem_tra_url_api_hop_le(dong_co.url);
    if (!url_dich) throw new Error('URL endpoint không hợp lệ (chỉ hỗ trợ HTTPS hoặc HTTP loopback)');

    const van_ban_an_toan = String(van_ban ?? '')
        .replace(/\\/g, '\\\\')
        .replace(/"/g, '\\"')
        .replace(/\n/g, '\\n')
        .replace(/\r/g, '\\r')
        .replace(/\t/g, '\\t');
    const chuoi_than_mau = dong_co.mau_noi_dung || '';
    let chuoi_than = chuoi_than_mau;
    chuoi_than = chuoi_than.replace(/\{\{van_ban\}\}/g, () => van_ban_an_toan);
    chuoi_than = chuoi_than.replace(/\{\{toc_do\}\}/g, () => '1');
    chuoi_than = chuoi_than.replace(/\{\{chi_so_giong\}\}/g, () => String(cau_hinh.chi_so_giong));
    chuoi_than = chuoi_than.replace(/\{\{giong\}\}/g, () => String(cau_hinh.chi_so_giong));

    let doi_tuong_tieu_de_http = {};
    if (typeof dong_co.headers === 'string' && dong_co.headers.trim()) {
        try {
            const du_lieu_json = JSON.parse(dong_co.headers);
            if (!du_lieu_json || typeof du_lieu_json !== 'object' || Array.isArray(du_lieu_json)) {
                throw new Error('Phải là đối tượng JSON');
            }
            doi_tuong_tieu_de_http = du_lieu_json;
        } catch (e) {
            throw new Error(`Header JSON của động cơ tùy chỉnh không hợp lệ: ${e.message}`);
        }
    } else if (dong_co.headers && typeof dong_co.headers === 'object' && !Array.isArray(dong_co.headers)) {
        doi_tuong_tieu_de_http = { ...dong_co.headers };
    }

    const phuong_thuc = (dong_co.method || 'POST').trim().toUpperCase();
    if (phuong_thuc !== 'GET' && phuong_thuc !== 'POST') {
        throw new Error('Phương thức HTTP không hợp lệ (chỉ hỗ trợ GET hoặc POST)');
    }
    const cac_tuy_chon = {
        method: phuong_thuc,
        headers: doi_tuong_tieu_de_http,
        signal: tin_hieu_huy
    };
    let url_thuc_thi = url_dich;
    if (phuong_thuc === 'GET') {
        const url_sau_thay = thay_tham_so_url_tai(url_dich, {
            van_ban,
            toc_do: '1',
            chi_so_giong: cau_hinh.chi_so_giong,
            giong: cau_hinh.chi_so_giong
        });
        url_thuc_thi = kiem_tra_url_api_hop_le(url_sau_thay);
        if (!url_thuc_thi) {
            throw new Error('URL GET sau thay tham số không hợp lệ');
        }
    } else if (chuoi_than) {
        cac_tuy_chon.body = chuoi_than;
    }

    const phan_hoi_phan_hoi = await fetch(url_thuc_thi, cac_tuy_chon);
    if (!phan_hoi_phan_hoi.ok) {
        const chi_tiet = await doc_thong_bao_loi_http(phan_hoi_phan_hoi);
        throw new Error(`Lỗi Custom TTS: ${phan_hoi_phan_hoi.status}${chi_tiet}`);
    }

    const duong_dan_phan_hoi = dong_co.duong_dan_am_thanh || '';
    if (duong_dan_phan_hoi) {
        const du_lieu_phan_hoi = await phan_hoi_phan_hoi.json();
        const cac_phan = duong_dan_phan_hoi.split('.');
        let gia_tri_tim = du_lieu_phan_hoi;
        for (const phan_tu of cac_phan) {
            gia_tri_tim = gia_tri_tim ? gia_tri_tim[phan_tu] : undefined;
        }
        const chuoi_ket_qua = typeof gia_tri_tim === 'string' ? gia_tri_tim.trim() : '';
        if (!chuoi_ket_qua) throw new Error(`Không tìm thấy dữ liệu theo duong_dan_am_thanh: ${duong_dan_phan_hoi}`);

        if (/^https?:\/\//i.test(chuoi_ket_qua)) {
            const url_am_thanh = kiem_tra_url_api_hop_le(chuoi_ket_qua);
            if (!url_am_thanh) {
                throw new Error('URL âm thanh bước 2 phải dùng HTTPS hoặc HTTP loopback');
            }
            const phan_hoi_am_thanh = await fetch(url_am_thanh, { signal: tin_hieu_huy });
            if (!phan_hoi_am_thanh.ok) {
                throw new Error(`Lỗi tải âm thanh bước 2: HTTP ${phan_hoi_am_thanh.status}`);
            }
            return await phan_hoi_am_thanh.blob();
        } else if (/^data:audio\//i.test(chuoi_ket_qua)) {
            const phan_hoi_tai = await fetch(chuoi_ket_qua, { signal: tin_hieu_huy });
            return await phan_hoi_tai.blob();
        } else if (!/^data:/i.test(chuoi_ket_qua) && chuoi_ket_qua.length > 500) {
            const url_du_lieu = `data:audio/mp3;base64,${chuoi_ket_qua}`;
            const phan_hoi_tai = await fetch(url_du_lieu, { signal: tin_hieu_huy });
            return await phan_hoi_tai.blob();
        }
        throw new Error('Dữ liệu trả về không phải URL hoặc Base64 audio hợp lệ');
    } else {
        return await phan_hoi_phan_hoi.blob();
    }
}

// === Xử lý thông điệp và cấu hình API ===

// Kiểm tra HTTP và ném lỗi chi tiết
async function kiem_tra_phan_hoi_http(phan_hoi, nhan_nguon) {
    if (phan_hoi.ok) return;
    const chi_tiet = await doc_thong_bao_loi_http(phan_hoi);
    throw new Error(`Lỗi ${nhan_nguon} (HTTP ${phan_hoi.status})${chi_tiet}`);
}

// Giải mã chuỗi Base64 thành mảng byte nhị phân
function giai_ma_base64_nhi_phan(chuoi_base64) {
    const chuoi_nhi_phan = atob(chuoi_base64);
    const mang_nhi_phan = new Uint8Array(chuoi_nhi_phan.length);
    for (let i = 0; i < chuoi_nhi_phan.length; i++) {
        mang_nhi_phan[i] = chuoi_nhi_phan.charCodeAt(i);
    }
    return mang_nhi_phan;
}

// Mã hóa chuỗi UTF-8 an toàn cho URL
function ma_hoa_url_utf8(chuoi) {
    const mang_nhi_phan = new TextEncoder().encode(String(chuoi || ''));
    const ky_tu_hex = '0123456789ABCDEF';
    let ket_qua = '';
    for (const muc_hai of mang_nhi_phan) {
        const la_an_toan = (muc_hai >= 65 && muc_hai <= 90) || (muc_hai >= 97 && muc_hai <= 122)
            || (muc_hai >= 48 && muc_hai <= 57) || muc_hai === 45 || muc_hai === 95 || muc_hai === 46 || muc_hai === 126;
        if (la_an_toan) ket_qua += String.fromCharCode(muc_hai);
        else ket_qua += '%' + ky_tu_hex[muc_hai >> 4] + ky_tu_hex[muc_hai & 15];
    }
    return ket_qua;
}

// Đóng gói dữ liệu PCM thô thành WAV RIFF (căn chẵn blockAlign và chunk RIFF)
function dong_goi_pcm_thanh_wav(du_lieu_pcm, tan_so_mau = 24000, so_kenh = 1, bit_moi_mau = 16) {
    const mang_pcm = du_lieu_pcm instanceof Uint8Array ? du_lieu_pcm : new Uint8Array(du_lieu_pcm || 0);
    const block_align = Math.max(1, so_kenh * (bit_moi_mau / 8));
    let do_dai_du_lieu = mang_pcm.length;
    if (do_dai_du_lieu % block_align !== 0) {
        do_dai_du_lieu += block_align - (do_dai_du_lieu % block_align);
    }
    if (do_dai_du_lieu % 2 !== 0) {
        do_dai_du_lieu += 1;
    }
    const du_lieu_da_dem = do_dai_du_lieu === mang_pcm.length
        ? mang_pcm
        : (() => {
            const mang_dem = new Uint8Array(do_dai_du_lieu);
            mang_dem.set(mang_pcm, 0);
            return mang_dem;
        })();

    const ket_qua = new Uint8Array(44 + do_dai_du_lieu);
    const ghi_chuoi = (vi_tri, chuoi) => {
        for (let i = 0; i < chuoi.length; i++) ket_qua[vi_tri + i] = chuoi.charCodeAt(i);
    };
    const ghi_u32 = (vi_tri, gia_tri) => {
        ket_qua[vi_tri] = gia_tri & 255;
        ket_qua[vi_tri + 1] = (gia_tri >>> 8) & 255;
        ket_qua[vi_tri + 2] = (gia_tri >>> 16) & 255;
        ket_qua[vi_tri + 3] = (gia_tri >>> 24) & 255;
    };
    const ghi_u16 = (vi_tri, gia_tri) => {
        ket_qua[vi_tri] = gia_tri & 255;
        ket_qua[vi_tri + 1] = (gia_tri >>> 8) & 255;
    };
    ghi_chuoi(0, 'RIFF');
    ghi_u32(4, 36 + do_dai_du_lieu);
    ghi_chuoi(8, 'WAVE');
    ghi_chuoi(12, 'fmt ');
    ghi_u32(16, 16);
    ghi_u16(20, 1);
    ghi_u16(22, so_kenh);
    ghi_u32(24, tan_so_mau);
    ghi_u32(28, tan_so_mau * block_align);
    ghi_u16(32, block_align);
    ghi_u16(34, bit_moi_mau);
    ghi_chuoi(36, 'data');
    ghi_u32(40, do_dai_du_lieu);
    ket_qua.set(du_lieu_da_dem, 44);
    return ket_qua;
}

// Chọn mã giọng theo cấu hình và chỉ số
function chon_giong_cho_dong_co(dong_co, cau_hinh, danh_sach_mac_dinh) {
    if (dong_co && Array.isArray(dong_co.voices) && dong_co.voices.length > 0) {
        const muc = dong_co.voices[cau_hinh.chi_so_giong] || dong_co.voices[0];
        if (muc && muc.id) return String(muc.id).trim();
    }
    const ma_rieng = dong_co && dong_co.ma_giong ? String(dong_co.ma_giong).trim() : '';
    const danh_sach = ma_rieng
        ? [ma_rieng, ...(danh_sach_mac_dinh || []).filter((muc_phan_tu) => muc_phan_tu !== ma_rieng)]
        : [...(danh_sach_mac_dinh || [])];
    return danh_sach[cau_hinh.chi_so_giong] || danh_sach[0] || '';
}

// Tải âm thanh từ URL CDN kèm thử lại ngắn
async function tai_tu_lien_ket_am_thanh(url_am_thanh, tin_hieu_huy, nhan_nguon) {
    const do_tre_ms = [350, 500, 700, 900, 1100, 1300];
    for (let lan = 0; lan <= do_tre_ms.length; lan++) {
        const phan_hoi = await fetch(url_am_thanh, { signal: tin_hieu_huy });
        if (phan_hoi.ok) {
            const kieu_noi_dung = (phan_hoi.headers.get('content-type') || '').toLowerCase();
            if (!kieu_noi_dung.includes('application/json') && !kieu_noi_dung.includes('text/html')) {
                return await phan_hoi.blob();
            }
        } else if (phan_hoi.status === 401 || phan_hoi.status === 403) {
            throw new Error(`Không có quyền truy cập âm thanh ${nhan_nguon} (HTTP ${phan_hoi.status})`);
        }
        if (lan < do_tre_ms.length) await ngu(do_tre_ms[lan], tin_hieu_huy);
    }
    throw new Error(`Không tải được tệp âm thanh từ ${nhan_nguon}`);
}

// Tải âm thanh Gemini TTS và đổi PCM sang WAV
async function tai_tu_gemini(van_ban, cau_hinh, tin_hieu_huy, dong_co) {
    const khoa = lam_sach_khoa_api(dong_co?.khoa_api || dong_co?.api_khoa || dong_co?.key);
    if (!khoa) throw new Error('Thiếu API Key Google Gemini');
    const ma_mo_hinh_tho = String(dong_co?.ma_mo_hinh || 'gemini-3.8-flash-lite-tts').trim();
    const ma_mo_hinh = /^[a-zA-Z0-9._-]{3,80}$/.test(ma_mo_hinh_tho) ? ma_mo_hinh_tho : 'gemini-3.8-flash-lite-tts';
    const giong = chon_giong_cho_dong_co(dong_co, cau_hinh, [
        'Aoede', 'Charon', 'Fenrir', 'Kore', 'Leda', 'Orus', 'Puck', 'Zephyr'
    ]);

    const phan_hoi = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${ma_mo_hinh}:generateContent`,
        {
            method: 'POST',
            headers: {
                'x-goog-api-key': khoa,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                'contents': [{ 'parts': [{ 'text': van_ban }] }],
                'generationConfig': {
                    'responseModalities': ['AUDIO'],
                    'speechConfig': {
                        'voiceConfig': {
                            'prebuiltVoiceConfig': { 'voiceName': giong }
                        }
                    }
                }
            }),
            signal: tin_hieu_huy
        }
    );
    await kiem_tra_phan_hoi_http(phan_hoi, 'Gemini TTS');
    const du_lieu = await phan_hoi.json();
    const cac_phan = du_lieu?.['candidates']?.[0]?.['content']?.['parts'] || [];
    const phan_am_thanh = cac_phan.find((p) => (p['inlineData'] || p['inline_data'])?.['data']);
    const du_lieu_noi = phan_am_thanh && (phan_am_thanh['inlineData'] || phan_am_thanh['inline_data']);
    if (!du_lieu_noi || !du_lieu_noi['data']) {
        throw new Error('Gemini TTS không trả về dữ liệu âm thanh');
    }

    const mang_nhi_phan = giai_ma_base64_nhi_phan(du_lieu_noi['data']);
    const mime_tho = String(du_lieu_noi['mimeType'] || du_lieu_noi['mime_type'] || 'audio/L16;codec=pcm;rate=24000');
    const mime_thuong = mime_tho.toLowerCase();
    if (mime_thuong.includes('wav') || mime_thuong.includes('mpeg') || mime_thuong.includes('mp3') || mime_thuong.includes('ogg')) {
        const mime_sach = mime_tho.split(';')[0].trim() || 'audio/wav';
        return new Blob([mang_nhi_phan], { type: mime_sach });
    }
    const khop_ti_le = mime_tho.match(/rate=(\d+)/i);
    const tan_so = khop_ti_le ? parseInt(khop_ti_le[1], 10) : 24000;
    const du_lieu_wav = dong_goi_pcm_thanh_wav(mang_nhi_phan, tan_so, 1, 16);
    return new Blob([du_lieu_wav], { type: 'audio/wav' });
}

// Kiểm tra có nguồn VNPT nào đã lưu hay chưa
async function co_nguon_vnpt_da_luu() {
    if (typeof chrome === 'undefined' || !chrome.storage || !chrome.storage.local) return false;
    try {
        const du_lieu = await chrome.storage.local.get(['cong_cu_tuy_chinh']);
        const danh_sach = Array.isArray(du_lieu?.cong_cu_tuy_chinh) ? du_lieu.cong_cu_tuy_chinh : [];
        return danh_sach.some((muc) => muc && (muc.type === 'vnpt' || muc.loai === 'vnpt' || String(muc.id || '').startsWith('vnpt_')));
    } catch (bo_qua) {
        return false;
    }
}

// Bật quy tắc DNR 9001 khi có nguồn VNPT
async function bao_dam_quy_tac_vnpt(bat_buoc_bat = false) {
    if (typeof chrome === 'undefined' || !chrome.declarativeNetRequest || typeof chrome.declarativeNetRequest.updateDynamicRules !== 'function') {
        return;
    }
    try {
        const can_bat = bat_buoc_bat || await co_nguon_vnpt_da_luu();
        if (!can_bat) {
            await chrome.declarativeNetRequest.updateDynamicRules({ removeRuleIds: [9001] });
            return;
        }
        await chrome.declarativeNetRequest.updateDynamicRules({
            removeRuleIds: [9001],
            addRules: [{
                id: 9001,
                priority: 1,
                action: {
                    type: 'modifyHeaders',
                    requestHeaders: [
                        { header: 'origin', operation: 'remove' }
                    ]
                },
                condition: {
                    urlFilter: '||api.idg.vnpt.vn/',
                    resourceTypes: ['xmlhttprequest', 'other']
                }
            }]
        });
    } catch (loi) {
        console.warn('[DocTruyenSTV] Lỗi cập nhật quy tắc VNPT:', loi?.message || loi);
    }
}

// Tải âm thanh từ Zalo AI TTS
async function tai_tu_zalo(van_ban, cau_hinh, tin_hieu_huy, dong_co) {
    const khoa = lam_sach_khoa_api(dong_co?.khoa_api || dong_co?.api_khoa || dong_co?.key);
    if (!khoa) throw new Error('Thiếu API Key Zalo AI');
    const ma_giong = chon_giong_cho_dong_co(dong_co, cau_hinh, ['4', '2', '5', '3', '1', '6']);
    const noi_dung_bieu_mau = `input=${ma_hoa_url_utf8(van_ban)}&speaker_id=${ma_hoa_url_utf8(ma_giong || '4')}&speed=1.0&encode_type=1`;
    const phan_hoi = await fetch('https://api.zalo.ai/v1/tts/synthesize', {
        method: 'POST',
        headers: {
            'apikey': khoa,
            'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: noi_dung_bieu_mau,
        signal: tin_hieu_huy
    });
    await kiem_tra_phan_hoi_http(phan_hoi, 'Zalo AI');
    const du_lieu = await phan_hoi.json();
    if (du_lieu.error_code !== 0 || !du_lieu.data?.url) {
        throw new Error(`Lỗi Zalo AI (${du_lieu.error_code ?? 'ERR'}): ${du_lieu.error_message || 'Không tạo được audio'}`);
    }
    return await tai_tu_lien_ket_am_thanh(du_lieu.data.url, tin_hieu_huy, 'Zalo AI');
}

// Tải âm thanh VNPT SmartVoice qua gRPC/Standard
async function tai_tu_vnpt(van_ban, cau_hinh, tin_hieu_huy, dong_co) {
    const truy_cap_the_xac_thuc_tho = lam_sach_khoa_api(dong_co?.khoa_api || dong_co?.api_khoa || dong_co?.key);
    const truy_cap_the_xac_thuc = truy_cap_the_xac_thuc_tho.replace(/^bearer\s*/i, '').trim();
    const ma_the_xac_thuc = lam_sach_khoa_api(dong_co?.ma_the_xac_thuc);
    const khoa_the_xac_thuc = lam_sach_khoa_api(dong_co?.khoa_the_xac_thuc);
    if (!truy_cap_the_xac_thuc || !ma_the_xac_thuc || !khoa_the_xac_thuc) {
        throw new Error('Thiếu Access Token, Token-id hoặc Token-key VNPT SmartVoice');
    }
    await bao_dam_quy_tac_vnpt(true);
    const vung_giong = chon_giong_cho_dong_co(dong_co, cau_hinh, [
        'male_north', 'female_north', 'male_south', 'female_south', 'female_central'
    ]);
    const tieu_de = {
        'Authorization': `Bearer ${truy_cap_the_xac_thuc}`,
        'Token-id': ma_the_xac_thuc,
        'Token-key': khoa_the_xac_thuc,
        'Content-Type': 'application/json'
    };
    const danh_sach_goi = [
        {
            url: 'https://api.idg.vnpt.vn/tts-service/v2/grpc',
            than: { text: van_ban, region: vung_giong, audio_format: 'mp3', speed: 1 }
        },
        {
            url: 'https://api.idg.vnpt.vn/tts-service/v1/standard',
            than: { text: van_ban, region: vung_giong, speed: 1, text_split: false, model: 'news' }
        }
    ];
    let du_lieu = null;
    for (let i = 0; i < danh_sach_goi.length; i++) {
        const phan_hoi = await fetch(danh_sach_goi[i].url, {
            method: 'POST',
            headers: tieu_de,
            body: JSON.stringify(danh_sach_goi[i].than),
            signal: tin_hieu_huy
        });
        if (phan_hoi.ok) {
            du_lieu = await phan_hoi.json();
            break;
        }
        const chi_tiet = await doc_thong_bao_loi_http(phan_hoi);
        const co_du_phong = i < danh_sach_goi.length - 1;
        if (co_du_phong && (phan_hoi.status === 401 || phan_hoi.status === 403 || phan_hoi.status === 404)) {
            if (!chi_tiet || /no permission|not found/i.test(chi_tiet)) continue;
        }
        if (phan_hoi.status === 401 && /rate\s*limit|quota|limit/i.test(chi_tiet)) {
            throw new Error('VNPT chạm giới hạn lượt gọi trong ngày dù còn ký tự tháng (HTTP 401)');
        }
        throw new Error(`Lỗi VNPT SmartVoice (HTTP ${phan_hoi.status})${chi_tiet}`);
    }
    const lay_url_vnpt = (doi_tuong) => doi_tuong?.['file_url'] || doi_tuong?.['r_audio_full'] || doi_tuong?.['playlist']?.[0]?.['audio_link'] || '';
    let url_am_thanh = lay_url_vnpt(du_lieu?.['object']);

    if (!url_am_thanh && du_lieu?.['object']?.['text_id']) {
        const text_id = du_lieu['object']['text_id'];
        for (let lan = 0; lan < 15; lan++) {
            await ngu(350, tin_hieu_huy);
            const phan_hoi_kiem_tra = await fetch('https://api.idg.vnpt.vn/tts-service/v1/check-status', {
                method: 'POST',
                headers: tieu_de,
                body: JSON.stringify({ 'text_id': text_id }),
                signal: tin_hieu_huy
            });
            await kiem_tra_phan_hoi_http(phan_hoi_kiem_tra, 'VNPT SmartVoice');
            const du_lieu_kiem_tra = await phan_hoi_kiem_tra.json();
            url_am_thanh = lay_url_vnpt(du_lieu_kiem_tra?.['object']);
            if (url_am_thanh) break;
        }
    }
    if (!url_am_thanh) {
        throw new Error(du_lieu?.message || 'VNPT SmartVoice không trả về liên kết âm thanh');
    }
    return await tai_tu_lien_ket_am_thanh(url_am_thanh, tin_hieu_huy, 'VNPT SmartVoice');
}

// Tải âm thanh Cartesia AI và tự nạp giọng
async function tai_tu_cartesia(van_ban, cau_hinh, tin_hieu_huy, dong_co) {
    const khoa = lam_sach_khoa_api(dong_co?.khoa_api || dong_co?.api_khoa || dong_co?.key);
    if (!khoa) throw new Error('Thiếu API Key Cartesia AI');
    const tieu_de = {
        'Authorization': `Bearer ${khoa}`,
        'Cartesia-Version': '2026-08-14',
        'Content-Type': 'application/json'
    };
    const ma_giong_mac_dinh = [
        '4aed132b-81d7-4afb-b0a5-487ca91a37a4',
        '311de63c-7fb4-4a21-b920-a006550b3c98',
        'b1ef4710-125e-4304-923e-ec243fbe0f9c',
        '097283b8-f785-42e2-bbf0-83738e0be65a',
        '882d4b0b-d812-4252-8cd4-fbe25cb09f61'
    ];
    const ma_giong = chon_giong_cho_dong_co(dong_co, cau_hinh, ma_giong_mac_dinh);

    const ma_mo_hinh = String(dong_co?.ma_mo_hinh || 'sonic-3.6').trim() || 'sonic-3.6';
    const than_yeu_cau = JSON.stringify({
        'model_id': ma_mo_hinh,
        'transcript': van_ban,
        'voice': { 'mode': 'id', 'id': ma_giong },
        'language': 'vi',
        'output_format': { 'container': 'mp3', 'sample_rate': 44100, 'bit_rate': 128000 }
    });
    let phan_hoi = await fetch('https://api.cartesia.ai/tts/bytes', {
        method: 'POST',
        headers: tieu_de,
        body: than_yeu_cau,
        signal: tin_hieu_huy
    });
    if (phan_hoi.status === 429) {
        const noi_dung_429 = await phan_hoi.clone().text().catch(() => '');
        if (/concurrency_limited/i.test(noi_dung_429)) {
            await ngu(600, tin_hieu_huy);
            phan_hoi = await fetch('https://api.cartesia.ai/tts/bytes', {
                method: 'POST',
                headers: tieu_de,
                body: than_yeu_cau,
                signal: tin_hieu_huy
            });
        }
    }
    await kiem_tra_phan_hoi_http(phan_hoi, 'Cartesia AI');
    return await phan_hoi.blob();
}

// Tải âm thanh từ Viettel AI TTS
async function tai_tu_viettel(van_ban, cau_hinh, tin_hieu_huy, dong_co) {
    const khoa = lam_sach_khoa_api(dong_co?.khoa_api || dong_co?.api_khoa || dong_co?.key);
    if (!khoa) throw new Error('Thiếu Token Viettel AI');
    const giong = chon_giong_cho_dong_co(dong_co, cau_hinh, [
        'hcm-diemmy', 'hue-maingoc', 'hcm-phuongly', 'hn-phuongtrang',
        'hn-quynhanh', 'hn-thanhha', 'hn-thanhtung', 'hn-thaochi', 'hcm-thuydung'
    ]);
    const phan_hoi = await fetch('https://viettelai.vn/tts/speech_synthesis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            token: khoa,
            text: van_ban,
            voice: giong,
            speed: 1.0,
            tts_return_option: 3,
            without_filter: false
        }),
        signal: tin_hieu_huy
    });
    await kiem_tra_phan_hoi_http(phan_hoi, 'Viettel AI');
    const kieu_noi_dung = (phan_hoi.headers.get('content-type') || '').toLowerCase();
    if (kieu_noi_dung.includes('application/json')) {
        const du_lieu_loi = await phan_hoi.json().catch(() => ({}));
        throw new Error(`Lỗi Viettel AI: ${du_lieu_loi.message || du_lieu_loi.status || 'Token không hợp lệ'}`);
    }
    return await phan_hoi.blob();
}

// Tải âm thanh VieNeu-TTS cục bộ chuẩn OpenAI
async function tai_tu_vieneu(van_ban, cau_hinh, tin_hieu_huy, dong_co) {
    const url_tho = String(dong_co?.url || 'http://127.0.0.1:8000').trim();
    const url_goc = url_tho.replace(/\/v1\/audio\/speech\/?$/i, '').replace(/\/+$/, '');
    const url_hop_le = kiem_tra_url_api_hop_le(url_goc);
    if (!url_hop_le) {
        throw new Error('Địa chỉ máy chủ VieNeu-TTS không hợp lệ (chỉ hỗ trợ HTTPS hoặc HTTP loopback)');
    }

    const tieu_de = { 'Content-Type': 'application/json' };
    const khoa = lam_sach_khoa_api(dong_co?.khoa_api || dong_co?.api_khoa || dong_co?.key);
    if (khoa) tieu_de['Authorization'] = `Bearer ${khoa}`;
    const giong = chon_giong_cho_dong_co(dong_co, cau_hinh, ['Mai Anh']);
    const ma_mo_hinh = String(dong_co?.ma_mo_hinh || 'vieneu-v3-turbo').trim() || 'vieneu-v3-turbo';

    const phan_hoi = await fetch(`${url_hop_le}/v1/audio/speech`, {
        method: 'POST',
        headers: tieu_de,
        body: JSON.stringify({
            model: ma_mo_hinh,
            voice: giong,
            input: van_ban,
            response_format: 'wav'
        }),
        signal: tin_hieu_huy
    });
    await kiem_tra_phan_hoi_http(phan_hoi, 'VieNeu-TTS');
    return await phan_hoi.blob();
}

// Đọc khóa và danh sách nguồn tùy chỉnh đã lưu
async function lay_cau_hinh_api() {
    const du_lieu = await chrome.storage.local.get(['azure_khoa', 'azure_vung', 'gcp_khoa', 'cong_cu_tuy_chinh']);
    return {
        khoa_azure: lam_sach_khoa_api(du_lieu.azure_khoa),
        vung_azure: chuan_hoa_vung_azure(du_lieu.azure_vung),
        khoa_gcp: lam_sach_khoa_api(du_lieu.gcp_khoa),
        cong_cu_tuy_chinh: du_lieu.cong_cu_tuy_chinh || []
    };
}

// Điều phối tải âm thanh từ nguồn đọc tương ứng
async function tai_am_thanh(van_ban, cong_cu, chi_so_giong, toc_do, tin_hieu_huy) {
    const van_ban_sach = chuan_hoa_van_ban_tts(van_ban);
    const cau_hinh = await lay_cau_hinh_api();
    cau_hinh.chi_so_giong = parseInt(chi_so_giong, 10) || 0;
    cau_hinh.toc_do = toc_do;

    const ma_cong_cu = typeof cong_cu === 'string' ? cong_cu : '';
    let loai_dong_co = ma_cong_cu;
    const dong_co_chi_dinh = cau_hinh.cong_cu_tuy_chinh.find(e => String(e.id) === ma_cong_cu);

    if (dong_co_chi_dinh) {
        loai_dong_co = (dong_co_chi_dinh.type || ma_cong_cu.split('_')[0] || '').toLowerCase();
        const khoa_api = lam_sach_khoa_api(dong_co_chi_dinh.khoa_api || dong_co_chi_dinh.api_khoa || dong_co_chi_dinh.key);
        if (loai_dong_co === 'azure') {
            if (khoa_api) cau_hinh.khoa_azure = khoa_api;
            if (dong_co_chi_dinh.region) cau_hinh.vung_azure = chuan_hoa_vung_azure(dong_co_chi_dinh.region);
        }
        if (loai_dong_co === 'gcp' && khoa_api) cau_hinh.khoa_gcp = khoa_api;
    }

    const bang_xu_ly_tts = {
        azure: () => tai_tu_azure(van_ban_sach, cau_hinh, tin_hieu_huy),
        gcp: () => tai_tu_gcp(van_ban_sach, cau_hinh, tin_hieu_huy),
        gemini: () => tai_tu_gemini(van_ban_sach, cau_hinh, tin_hieu_huy, dong_co_chi_dinh),
        zalo: () => tai_tu_zalo(van_ban_sach, cau_hinh, tin_hieu_huy, dong_co_chi_dinh),
        vnpt: () => tai_tu_vnpt(van_ban_sach, cau_hinh, tin_hieu_huy, dong_co_chi_dinh),
        cartesia: () => tai_tu_cartesia(van_ban_sach, cau_hinh, tin_hieu_huy, dong_co_chi_dinh),
        viettel: () => tai_tu_viettel(van_ban_sach, cau_hinh, tin_hieu_huy, dong_co_chi_dinh),
        vieneu: () => tai_tu_vieneu(van_ban_sach, cau_hinh, tin_hieu_huy, dong_co_chi_dinh)
    };

    let blob_ket_qua = null;
    if (bang_xu_ly_tts[loai_dong_co]) {
        blob_ket_qua = await bang_xu_ly_tts[loai_dong_co]();
    } else if (loai_dong_co === 'custom' || ma_cong_cu.startsWith('khac_')) {
        blob_ket_qua = await tai_tu_khac(van_ban_sach, cau_hinh, tin_hieu_huy, ma_cong_cu);
    } else {
        throw new Error('Công cụ không hợp lệ');
    }

    await kiem_tra_blob_am_thanh_hop_le(blob_ket_qua);

    // Gỡ tạm giới hạn khi nguồn trả về âm thanh hợp lệ
    if (dong_co_chi_dinh && (dong_co_chi_dinh.da_vuot_han_muc ?? dong_co_chi_dinh['isQuotaExceeded'])) {
        await go_trang_thai_tam_gioi_han(ma_cong_cu);
    }
    return blob_ket_qua;
}

// Nạp danh sách giọng mẫu khi kiểm tra API
async function nap_danh_sach_giong_khi_kiem_tra(loai, khoa_sach, url_tho, tin_hieu_huy) {
    if (loai === 'cartesia') {
        if (khoa_sach.startsWith('sk_car_admin_')) {
            return { loi_som: 'Bạn đang dán Cartesia Admin Key - hãy đổi sang Standard API Key (sk_car_...)' };
        }
        const tieu_de_gio = { 'Authorization': `Bearer ${khoa_sach}`, 'Cartesia-Version': '2026-08-14' };
        let danh_sach_tho = [];
        for (const url_giong of [
            'https://api.cartesia.ai/voices?language=vi&limit=50',
            'https://api.cartesia.ai/voices?limit=50'
        ]) {
            const phan_hoi = await fetch(url_giong, { headers: tieu_de_gio, signal: tin_hieu_huy });
            if (!phan_hoi.ok) {
                const chi_tiet = await doc_thong_bao_loi_http(phan_hoi);
                return { loi_som: `Cartesia API Key không hợp lệ (HTTP ${phan_hoi.status})${chi_tiet}` };
            }
            const du_lieu = await phan_hoi.json().catch(() => ({}));
            const mang_giong = Array.isArray(du_lieu?.data) ? du_lieu.data : [];
            if (mang_giong.length > 0) {
                danh_sach_tho = mang_giong;
                break;
            }
        }
        const voices = [
            ...danh_sach_tho.filter((muc) => muc.language === 'vi'),
            ...danh_sach_tho.filter((muc) => muc.language !== 'vi')
        ].slice(0, 25).map((muc) => {
            const ten_goc = String(muc.name || muc.id).trim();
            const gioi_tinh = muc.gender === 'masculine' ? ' (Nam)' : (muc.gender === 'feminine' ? ' (Nữ)' : '');
            const co_san = /\((Nam|Nữ)\)$/i.test(ten_goc);
            return { id: String(muc.id), ten: co_san ? ten_goc : `${ten_goc}${gioi_tinh}` };
        }).sort((a, muc_hai) => a.ten.localeCompare(muc_hai.ten, 'vi', { sensitivity: 'base', numeric: true }));
        return { voices };
    }

    if (loai === 'vieneu') {
        const url_goc_tho = String(url_tho || 'http://127.0.0.1:8000').trim().replace(/\/v1\/audio\/speech\/?$/i, '').replace(/\/+$/, '');
        const url_goc = kiem_tra_url_api_hop_le(url_goc_tho);
        if (!url_goc) {
            return { loi_som: 'Địa chỉ máy chủ VieNeu-TTS không hợp lệ (chỉ hỗ trợ HTTPS hoặc HTTP loopback)' };
        }
        const tieu_de = {};
        if (khoa_sach) tieu_de['Authorization'] = `Bearer ${khoa_sach}`;
        const phan_hoi = await fetch(`${url_goc}/v1/voices`, { headers: tieu_de, signal: tin_hieu_huy });
        if (phan_hoi.ok) {
            const du_lieu = await phan_hoi.json().catch(() => ({}));
            const mang = Array.isArray(du_lieu?.voices) ? du_lieu.voices : (Array.isArray(du_lieu?.data) ? du_lieu.data : []);
            const voices = mang.slice(0, 30).map((g) => {
                if (typeof g === 'string') return { id: g, ten: g };
                return { id: String(g.id || g.voice_id || g.name), ten: String(g.name || g.ten || g.id) };
            }).filter((g) => g.id)
                .sort((a, muc_hai) => a.ten.localeCompare(muc_hai.ten, 'vi', { sensitivity: 'base', numeric: true }));
            return { voices };
        }
        if (phan_hoi.status !== 404 && phan_hoi.status !== 405) {
            return { loi_som: `Không truy cập được máy chủ VieNeu-TTS (HTTP ${phan_hoi.status})` };
        }
    }
    return { voices: null };
}

// Kiểm tra kết nối API trực tiếp qua Service Worker
async function kiem_tra_ket_noi_dong_co_nen(yeu_cau, tin_hieu_huy) {
    const loai = String(yeu_cau?.loai || '').trim().toLowerCase();
    const khoa_sach = lam_sach_khoa_api(yeu_cau?.khoa);
    const vung_sach = chuan_hoa_vung_azure(yeu_cau?.vung);
    const tuy_chon = (yeu_cau?.tuy_chon && typeof yeu_cau.tuy_chon === 'object') ? yeu_cau.tuy_chon : {};
    const van_ban = chuan_hoa_van_ban_tts(chuoi_kiem_tra_api);

    let voices = null;
    try {
        const ket_qua_giong = await nap_danh_sach_giong_khi_kiem_tra(loai, khoa_sach, tuy_chon.url, tin_hieu_huy);
        if (ket_qua_giong.loi_som) {
            return { hop_le: false, thong_bao: ket_qua_giong.loi_som };
        }
        voices = ket_qua_giong.voices || null;

        const ma_giong_thu = String(tuy_chon.ma_giong || (voices && voices[0]?.id) || '').trim();
        const dong_co_thu = {
            id: `${loai}_kiem_tra`,
            type: loai,
            api_khoa: khoa_sach,
            region: loai === 'azure' ? vung_sach : '',
            ma_the_xac_thuc: lam_sach_khoa_api(tuy_chon.ma_the_xac_thuc),
            khoa_the_xac_thuc: lam_sach_khoa_api(tuy_chon.khoa_the_xac_thuc),
            ma_mo_hinh: String(tuy_chon.ma_mo_hinh || '').trim(),
            ma_giong: ma_giong_thu,
            url: String(tuy_chon.url || '').trim(),
            method: String(tuy_chon.method || 'POST').trim().toUpperCase(),
            headers: tuy_chon.headers,
            mau_noi_dung: tuy_chon.mau_noi_dung,
            duong_dan_am_thanh: tuy_chon.duong_dan_am_thanh
        };
        const cau_hinh_thu = {
            khoa_azure: khoa_sach,
            vung_azure: vung_sach,
            khoa_gcp: khoa_sach,
            chi_so_giong: 0,
            toc_do: 1,
            cong_cu_tuy_chinh: []
        };
        const bang_xu_ly_thu = {
            azure: () => tai_tu_azure(van_ban, cau_hinh_thu, tin_hieu_huy),
            gcp: () => tai_tu_gcp(van_ban, cau_hinh_thu, tin_hieu_huy),
            gemini: () => tai_tu_gemini(van_ban, cau_hinh_thu, tin_hieu_huy, dong_co_thu),
            zalo: () => tai_tu_zalo(van_ban, cau_hinh_thu, tin_hieu_huy, dong_co_thu),
            vnpt: () => tai_tu_vnpt(van_ban, cau_hinh_thu, tin_hieu_huy, dong_co_thu),
            cartesia: () => tai_tu_cartesia(van_ban, cau_hinh_thu, tin_hieu_huy, dong_co_thu),
            viettel: () => tai_tu_viettel(van_ban, cau_hinh_thu, tin_hieu_huy, dong_co_thu),
            vieneu: () => tai_tu_vieneu(van_ban, cau_hinh_thu, tin_hieu_huy, dong_co_thu),
            custom: () => tai_tu_khac(van_ban, cau_hinh_thu, tin_hieu_huy, dong_co_thu.id, dong_co_thu)
        };
        if (!bang_xu_ly_thu[loai]) {
            return { hop_le: false, thong_bao: 'Loại nguồn đọc không được hỗ trợ' };
        }

        const moc_bat_dau = Date.now();
        const am_thanh_blob = await bang_xu_ly_thu[loai]();
        await kiem_tra_blob_am_thanh_hop_le(am_thanh_blob);
        const thoi_gian_ms = Math.max(1, Date.now() - moc_bat_dau);
        const chi_so_toc_do = tinh_toc_do_phan_hoi([thoi_gian_ms], van_ban.length);

        const ket_qua = { hop_le: true };
        if (voices) ket_qua.voices = voices;
        if (chi_so_toc_do) Object.assign(ket_qua, chi_so_toc_do);
        return ket_qua;
    } catch (loi) {
        if (loi && loi.name === 'AbortError') {
            return { hop_le: false, bi_huy: true, thong_bao: 'Hết thời gian kiểm tra API' };
        }
        const thong_diep = String(loi?.message || 'Lỗi kiểm tra API');
        if (loai === 'gemini' && /\(HTTP 429\)/i.test(thong_diep) && !/api[_ ]?key[_ ]?invalid|key not valid/i.test(thong_diep)) {
            return { hop_le: true, canh_bao: 'Đã lưu khóa Gemini (đang chạm giới hạn RPM/RPD, đợi rồi phát lại).' };
        }
        if (loai === 'vnpt' && /VNPT chạm giới hạn lượt gọi trong ngày/i.test(thong_diep)) {
            return { hop_le: true, canh_bao: 'Đã lưu khóa VNPT (cổng IDG đang giới hạn lượt gọi/ngày dù còn ký tự tháng).' };
        }
        if (loai === 'cartesia' && /\(HTTP 429\)/i.test(thong_diep)) {
            const ket_qua_429 = { hop_le: true, canh_bao: 'Cartesia đang chạm giới hạn đồng thời hoặc quota (HTTP 429).' };
            if (voices) ket_qua_429.voices = voices;
            return ket_qua_429;
        }
        if (loai === 'vieneu' && /failed to fetch/i.test(thong_diep)) {
            return { hop_le: false, thong_bao: 'Không kết nối được tới máy chủ VieNeu-TTS cục bộ. Hãy kiểm tra lại server đang chạy.' };
        }
        return { hop_le: false, thong_bao: thong_diep };
    } finally {
        if (loai === 'vnpt') {
            await bao_dam_quy_tac_vnpt(false);
        }
    }
}

// Kiểm tra chữ ký nhị phân (magic bytes) của dữ liệu âm thanh
function la_chu_ky_am_thanh_hop_le(bytes) {
    if (!bytes || bytes.length < 2) return false;
    const b0 = bytes[0];
    const b1 = bytes[1];
    const b2 = bytes.length > 2 ? bytes[2] : 0;
    const b3 = bytes.length > 3 ? bytes[3] : 0;

    // MP3 ID3v2 ("ID3")
    if (bytes.length >= 3 && b0 === 0x49 && b1 === 0x44 && b2 === 0x33) {
        return true;
    }

    // MPEG Audio frame sync (MP3 / MP2 / MP1) hoặc AAC ADTS
    if (b0 === 0xFF && (b1 & 0xE0) === 0xE0 && b1 !== 0xFF) {
        const phien_ban = (b1 >> 3) & 0x03;
        const lop = (b1 >> 1) & 0x03;
        if (phien_ban !== 0x01 && lop !== 0x00) {
            if (bytes.length < 3 || ((b2 & 0xF0) !== 0xF0 && (b2 & 0x0C) !== 0x0C)) {
                return true;
            }
        }
        // AAC ADTS: 12-bit sync 0xFFF và layer bits === 00
        if ((b1 & 0xF6) === 0xF0) {
            return true;
        }
    }

    // WAV: "RIFF" .... "WAVE"
    if (
        bytes.length >= 12 &&
        b0 === 0x52 && b1 === 0x49 && b2 === 0x46 && b3 === 0x46 &&
        bytes[8] === 0x57 && bytes[9] === 0x41 && bytes[10] === 0x56 && bytes[11] === 0x45
    ) {
        return true;
    }

    // OGG: "OggS"
    if (bytes.length >= 4 && b0 === 0x4F && b1 === 0x67 && b2 === 0x67 && b3 === 0x53) {
        return true;
    }

    // FLAC: "fLaC"
    if (bytes.length >= 4 && b0 === 0x66 && b1 === 0x4C && b2 === 0x61 && b3 === 0x43) {
        return true;
    }

    // MP4 / M4A: "ftyp" tại offset 4
    if (
        bytes.length >= 8 &&
        bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70
    ) {
        return true;
    }

    // WebM / Matroska EBML: 1A 45 DF A3
    if (bytes.length >= 4 && b0 === 0x1A && b1 === 0x45 && b2 === 0xDF && b3 === 0xA3) {
        return true;
    }

    return false;
}

// Xác nhận dữ liệu âm thanh hợp lệ trước khi phát hoặc lưu bộ đệm
async function kiem_tra_blob_am_thanh_hop_le(am_thanh_blob) {
    if (!am_thanh_blob || !am_thanh_blob.size) {
        throw new Error('Âm thanh trả về rỗng (0 byte)');
    }
    const kieu_blob = String(am_thanh_blob.type || '').toLowerCase();
    if (kieu_blob.startsWith('text/') || kieu_blob.includes('json') || kieu_blob.includes('xml') || kieu_blob.includes('html')) {
        let doan_loi = '';
        try {
            doan_loi = (await am_thanh_blob.text()).trim().slice(0, 140);
        } catch (e) { }
        throw new Error(`Phản hồi không phải âm thanh (${kieu_blob})${doan_loi ? ': ' + doan_loi : ''}`);
    }
    const bo_dem_dau = await am_thanh_blob.slice(0, 16).arrayBuffer();
    const mang_byte = new Uint8Array(bo_dem_dau);
    if (!la_chu_ky_am_thanh_hop_le(mang_byte)) {
        throw new Error(`Dữ liệu âm thanh không hợp lệ hoặc bị hỏng (${kieu_blob || 'unknown'})`);
    }
    return am_thanh_blob;
}

// Cập nhật tốc độ phản hồi thực tế của nguồn API
async function cap_nhat_toc_do_dong_co(id_dong_co, thoi_gian_tai_ms, so_ky_tu) {
    if (!id_dong_co || id_dong_co === 'web' || thoi_gian_tai_ms <= 0 || so_ky_tu <= 0) return;
    try {
        await thuc_thi_khoa_dong_co(async () => {
            const du_lieu_nhan = await new Promise((ket_qua_phan_hoi) => chrome.storage.local.get(['cong_cu_tuy_chinh'], ket_qua_phan_hoi));
            const mang_danh_sach = Array.isArray(du_lieu_nhan?.cong_cu_tuy_chinh) ? du_lieu_nhan.cong_cu_tuy_chinh : [];
            let da_sua = false;
            const mang_danh_sach_moi = mang_danh_sach.map((muc) => {
                if (String(muc.id) !== String(id_dong_co)) return muc;
                const toc_do_moi = cap_nhat_toc_do_tu_doan(muc, thoi_gian_tai_ms, so_ky_tu);
                if (!toc_do_moi) return muc;
                da_sua = true;
                return { ...muc, ...toc_do_moi };
            });
            if (da_sua) {
                await new Promise((ket_qua_phan_hoi) => chrome.storage.local.set({ cong_cu_tuy_chinh: mang_danh_sach_moi }, ket_qua_phan_hoi));
            }
        });
    } catch (bo_qua) {}
}

// Xóa cờ vượt hạn mức trên nguồn đọc gọi thành công
async function go_trang_thai_tam_gioi_han(cong_cu) {
    if (!cong_cu || cong_cu === 'web') return false;
    return thuc_thi_khoa_dong_co(async () => {
        const du_lieu_nhan = await new Promise((ket_qua_phan_hoi) => chrome.storage.local.get(['cong_cu_tuy_chinh'], ket_qua_phan_hoi));
        const mang_danh_sach = Array.isArray(du_lieu_nhan?.cong_cu_tuy_chinh) ? du_lieu_nhan.cong_cu_tuy_chinh : [];
        let da_sua = false;
        const mang_danh_sach_moi = mang_danh_sach.map((e) => {
            if (String(e.id) === String(cong_cu) && (e.da_vuot_han_muc || e['isQuotaExceeded'])) {
                da_sua = true;
                const ban_sao = { ...e, da_vuot_han_muc: false };
                delete ban_sao['isQuotaExceeded'];
                return ban_sao;
            }
            return e;
        });
        if (da_sua) {
            await new Promise((ket_qua_phan_hoi) => chrome.storage.local.set({ cong_cu_tuy_chinh: mang_danh_sach_moi }, ket_qua_phan_hoi));
        }
        return da_sua;
    });
}

// Gửi phản hồi Chrome message, bỏ qua lỗi đóng cổng
function gui_phan_hoi_an_toan(ham_gui, du_lieu) {
    try {
        ham_gui(du_lieu);
    } catch (e) { }
}

// Gắn nhận diện model, giọng và URL vào khóa bộ đệm
function tao_khoa_bo_dem_dong_co(khoa_goc, danh_sach_dong_co, id_cong_cu) {
    if (!Array.isArray(danh_sach_dong_co) || !id_cong_cu || id_cong_cu === 'web') return khoa_goc;
    const dong_co = danh_sach_dong_co.find(muc => muc && String(muc.id) === String(id_cong_cu));
    if (!dong_co) return khoa_goc;
    const chuoi_dac_trung = [
        dong_co['ma_mo_hinh'] || '',
        dong_co['ma_giong'] || '',
        dong_co['url'] || '',
        dong_co['method'] || '',
        dong_co['mau_noi_dung'] || '',
        dong_co['duong_dan_am_thanh'] || ''
    ].join('|');
    if (chuoi_dac_trung === '|||||') return khoa_goc;
    let ma_bam = 5381;
    for (let i = 0; i < chuoi_dac_trung.length; i++) {
        ma_bam = (((ma_bam << 5) + ma_bam) ^ chuoi_dac_trung.charCodeAt(i)) >>> 0;
    }
    return `${khoa_goc}_${ma_bam.toString(36)}`;
}

// Hủy tiến trình tải theo tab hoặc tất cả
function huy_tien_trinh_the(id_the_muc_tieu, moc_luot_toi_da = null, ma_phien_trang = null) {
    const co_moc_luot = moc_luot_toi_da !== null && moc_luot_toi_da !== undefined && moc_luot_toi_da !== '' && Number.isFinite(Number(moc_luot_toi_da));
    const moc_luot_so = co_moc_luot ? Number(moc_luot_toi_da) : null;
    if (id_the_muc_tieu && id_the_muc_tieu !== 'system') {
        if (co_moc_luot && ma_phien_trang) {
            const moc_cu = moc_huy_theo_the.get(id_the_muc_tieu);
            if (!moc_cu || moc_cu.ma_phien_trang !== ma_phien_trang || moc_luot_so > moc_cu.id_luot_toi_da) {
                moc_huy_theo_the.set(id_the_muc_tieu, {
                    ma_phien_trang: String(ma_phien_trang),
                    id_luot_toi_da: moc_luot_so
                });
            }
        } else if (!co_moc_luot) {
            moc_huy_theo_the.delete(id_the_muc_tieu);
        }
    } else if (!id_the_muc_tieu || id_the_muc_tieu === 'system') {
        moc_huy_theo_the.clear();
    }

    for (const [khoa, trang_thai] of cac_tien_trinh_dang_tai.entries()) {
        const khop_the = !id_the_muc_tieu || trang_thai.id_the === id_the_muc_tieu || id_the_muc_tieu === 'system';
        if (!khop_the) continue;
        if (co_moc_luot) {
            if (ma_phien_trang && trang_thai.ma_phien_trang && trang_thai.ma_phien_trang !== ma_phien_trang) continue;
            if (Number.isFinite(trang_thai.id_luot) && trang_thai.id_luot > moc_luot_so) continue;
        }
        try { trang_thai.bo_dieu_khien.abort(); } catch (loi) { }
        cac_tien_trinh_dang_tai.delete(khoa);
    }
    if (cac_tien_trinh_dang_tai.size === 0) dung_keepalive();
}

chrome.runtime.onMessage.addListener((tin_nhan, nguoi_gui, gui_phan_hoi) => {
    if (!tin_nhan || typeof tin_nhan !== 'object' || !nguoi_gui) return false;
    const url_noi_bo_goc = (typeof chrome !== 'undefined' && chrome.runtime && typeof chrome.runtime.getURL === 'function')
        ? chrome.runtime.getURL('')
        : '';
    const la_trang_noi_bo = Boolean(
        nguoi_gui.id === chrome.runtime.id &&
        (!nguoi_gui.tab || (url_noi_bo_goc && String(nguoi_gui.tab.url || nguoi_gui.url || '').startsWith(url_noi_bo_goc)))
    );
    if (nguoi_gui.tab && !la_trang_noi_bo) {
        try {
            const hostname = new URL(nguoi_gui.tab.url || nguoi_gui.url || '').hostname;
            if (hostname !== 'sangtacviet.com' && !hostname.endsWith('.sangtacviet.com')) return false;
        } catch (e) { return false; }
    } else if (!la_trang_noi_bo) {
        return false;
    }

    if (tin_nhan.hanh_dong !== 'xuat_du_lieu_sao_luu') {
        khoi_phuc_tai_sao_luu_cho();
    }

    if (tin_nhan.hanh_dong === 'tai_am_thanh') {
        const van_ban = tin_nhan.van_ban;
        const cong_cu = tin_nhan.cong_cu;
        const chi_so_giong = tin_nhan.chi_so_giong;
        const toc_do = tin_nhan.toc_do;
        const ma_yeu_cau = tin_nhan.ma_yeu_cau;
        const khoa_cache = tin_nhan.khoa_cache;
        const thay_nhanh_web = tin_nhan.thay_nhanh_web;
        const id_luot = (tin_nhan.id_luot !== null && tin_nhan.id_luot !== undefined && tin_nhan.id_luot !== '' && Number.isFinite(Number(tin_nhan.id_luot)))
            ? Number(tin_nhan.id_luot)
            : null;
        const ma_phien_trang = tin_nhan.ma_phien_trang ? String(tin_nhan.ma_phien_trang) : null;

        if (typeof van_ban !== 'string' || van_ban.length > 5000) {
            gui_phan_hoi_an_toan(gui_phan_hoi, { error: 'Đoạn văn quá dài', ma_yeu_cau });
            return true;
        }

        const id_the = nguoi_gui.tab?.id || nguoi_gui.id || 'system';
        const moc_huy = moc_huy_theo_the.get(id_the);
        if (moc_huy && ma_phien_trang && moc_huy.ma_phien_trang === ma_phien_trang && id_luot !== null && id_luot <= moc_huy.id_luot_toi_da) {
            gui_phan_hoi_an_toan(gui_phan_hoi, { error: 'DaHuy', bi_huy: true, ma_yeu_cau });
            return true;
        }

        const bo_dieu_khien = new AbortController();
        const ma_dinh_danh = id_the + '_' + (ma_yeu_cau || Date.now());
        cac_tien_trinh_dang_tai.set(ma_dinh_danh, { bo_dieu_khien, id_the, ma_yeu_cau, id_luot, ma_phien_trang });

        bat_dau_keepalive();

        (async () => {
            let dong_ho_het_gio = null;
            let da_het_gio = false;
            let thong_diep_het_gio = '';
            try {
                if (!khoa_cache) {
                    gui_phan_hoi_an_toan(gui_phan_hoi, { error: 'Thiếu khóa cache', ma_yeu_cau });
                    return;
                }

                await cho_di_tru_xong();

                const du_lieu_dong_co = await new Promise(ket_qua_phan_hoi => chrome.storage.local.get(['cong_cu_tuy_chinh'], ket_qua_phan_hoi));
                const khoa_bo_dem_thuc = tao_khoa_bo_dem_dong_co(khoa_cache, du_lieu_dong_co?.cong_cu_tuy_chinh, cong_cu);

                // Đọc cache trước khi ước tính hay gọi API
                const blob_tu_cache = await lay_am_thanh_bo_dem(khoa_bo_dem_thuc);
                if (blob_tu_cache) {
                    const am_thanh_base64 = await blob_sang_base64(blob_tu_cache);
                    gui_phan_hoi_an_toan(gui_phan_hoi, {
                        thanh_cong: true,
                        ma_yeu_cau,
                        am_thanh_base64: am_thanh_base64,
                        am_thanh_loai: blob_tu_cache.type || 'audio/mpeg'
                    });
                    return;
                }

                const danh_sach_dong_co = Array.isArray(du_lieu_dong_co?.cong_cu_tuy_chinh) ? du_lieu_dong_co.cong_cu_tuy_chinh : [];
                const dong_co_hien_tai = danh_sach_dong_co.find(muc_phan_tu => muc_phan_tu && String(muc_phan_tu.id) === String(cong_cu));
                const nguong_ms = lay_nguong_thay_nhanh_ms(thay_nhanh_web);
                if (nguong_ms > 0 && dong_co_hien_tai) {
                    const uoc_tinh_ms = uoc_tinh_thoi_gian_tai_ms(dong_co_hien_tai, van_ban.length);
                    if (uoc_tinh_ms > nguong_ms) {
                        gui_phan_hoi_an_toan(gui_phan_hoi, {
                            vuot_nguong_uoc_tinh: true,
                            uoc_tinh_ms,
                            nguong_giay: nguong_ms / 1000,
                            ma_yeu_cau
                        });
                        return;
                    }
                }

                const moc_bat_dau = Date.now();
                const tien_trinh_cho = new Promise((dong_y, tu_choi) => {
                    const thoi_gian_cho_toi_da = nguong_ms > 0
                        ? nguong_ms
                        : Math.max(18000, van_ban.length * 70);

                    dong_ho_het_gio = setTimeout(() => {
                        da_het_gio = true;
                        thong_diep_het_gio = nguong_ms > 0 ? `Hết thời gian API (${nguong_ms / 1000}s)` : 'Hết thời gian API';
                        tu_choi(new Error(thong_diep_het_gio));
                        bo_dieu_khien.abort();
                    }, thoi_gian_cho_toi_da);

                    tai_am_thanh(van_ban, cong_cu, chi_so_giong, toc_do, bo_dieu_khien.signal)
                        .then(dong_y)
                        .catch(tu_choi);
                });

                const am_thanh_blob = await tien_trinh_cho;

                if (bo_dieu_khien.signal.aborted && am_thanh_blob === undefined) throw new DOMException('DaHuy', 'AbortError');
                await kiem_tra_blob_am_thanh_hop_le(am_thanh_blob);

                const thoi_gian_tai_ms = Math.max(1, Date.now() - moc_bat_dau);
                cap_nhat_toc_do_dong_co(cong_cu, thoi_gian_tai_ms, van_ban.length);
                luu_am_thanh_bo_dem(khoa_bo_dem_thuc, am_thanh_blob).catch(() => { });

                const am_thanh_base64 = await blob_sang_base64(am_thanh_blob);
                gui_phan_hoi_an_toan(gui_phan_hoi, {
                    thanh_cong: true,
                    ma_yeu_cau,
                    am_thanh_base64: am_thanh_base64,
                    am_thanh_loai: am_thanh_blob.type || 'audio/mpeg'
                });
            } catch (muc_loai) {
                gui_phan_hoi_an_toan(gui_phan_hoi, {
                    error: da_het_gio ? (thong_diep_het_gio || 'Hết thời gian API') : muc_loai.message,
                    bi_huy: !da_het_gio && muc_loai.name === 'AbortError',
                    ma_yeu_cau
                });
            } finally {
                if (dong_ho_het_gio) clearTimeout(dong_ho_het_gio);
                cac_tien_trinh_dang_tai.delete(ma_dinh_danh);
                if (cac_tien_trinh_dang_tai.size === 0) dung_keepalive();
            }
        })();

        return true;
    } else if (tin_nhan.hanh_dong === 'kiem_tra_ket_noi_dong_co') {
        if (!la_trang_noi_bo) {
            gui_phan_hoi_an_toan(gui_phan_hoi, { hop_le: false, thong_bao: 'Từ chối từ tab web' });
            return false;
        }
        const ma_yeu_cau = String(tin_nhan.ma_yeu_cau || `kt_${Date.now()}`);
        const bo_dieu_khien = new AbortController();
        cac_phien_kiem_tra_api.set(ma_yeu_cau, bo_dieu_khien);
        const dong_ho = setTimeout(() => bo_dieu_khien.abort(), 20000);
        (async () => {
            try {
                await cho_di_tru_xong();
                const ket_qua = await kiem_tra_ket_noi_dong_co_nen(tin_nhan, bo_dieu_khien.signal);
                gui_phan_hoi_an_toan(gui_phan_hoi, ket_qua);
            } catch (loi) {
                gui_phan_hoi_an_toan(gui_phan_hoi, { hop_le: false, thong_bao: loi?.message || 'Lỗi kiểm tra API' });
            } finally {
                clearTimeout(dong_ho);
                cac_phien_kiem_tra_api.delete(ma_yeu_cau);
            }
        })();
        return true;
    } else if (tin_nhan.hanh_dong === 'huy_kiem_tra_ket_noi_dong_co') {
        if (!la_trang_noi_bo) return false;
        const ma_yeu_cau = String(tin_nhan.ma_yeu_cau || '');
        const bo_dieu_khien = cac_phien_kiem_tra_api.get(ma_yeu_cau);
        if (bo_dieu_khien) {
            try { bo_dieu_khien.abort(); } catch (bo_qua) {}
            cac_phien_kiem_tra_api.delete(ma_yeu_cau);
        }
        return false;
    } else if (tin_nhan.hanh_dong === 'kiem_tra_han_muc_cong_cu') {
        const cong_cu = tin_nhan.cong_cu;
        const chi_so_giong = tin_nhan.chi_so_giong !== undefined ? tin_nhan.chi_so_giong : 0;
        if (!cong_cu || cong_cu === 'web') {
            gui_phan_hoi_an_toan(gui_phan_hoi, { hop_le: true });
            return true;
        }
        const bo_dieu_khien = new AbortController();
        const dong_ho = setTimeout(() => bo_dieu_khien.abort(), 18000);
        (async () => {
            try {
                await cho_di_tru_xong();
                await tai_am_thanh(chuoi_kiem_tra_api, cong_cu, chi_so_giong, 1.0, bo_dieu_khien.signal);
                gui_phan_hoi_an_toan(gui_phan_hoi, { hop_le: true, cong_cu });
            } catch (loi) {
                const thong_diep = (loi && loi.name === 'AbortError') ? 'Hết thời gian kiểm tra API' : (loi?.message || 'Lỗi kiểm tra API');
                gui_phan_hoi_an_toan(gui_phan_hoi, { hop_le: false, error: thong_diep, cong_cu });
            } finally {
                clearTimeout(dong_ho);
            }
        })();
        return true;
    } else if (tin_nhan.hanh_dong === 'lay_tab_id_hien_tai') {
        const id_the = nguoi_gui.tab ? nguoi_gui.tab.id : null;
        gui_phan_hoi({ tabId: id_the, id_the });
        if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
            chrome.storage.local.get(['stv_tab_dang_phat'], (du_lieu) => {
                if (chrome.runtime?.lastError || !du_lieu?.stv_tab_dang_phat) return;
                const id_giu = du_lieu.stv_tab_dang_phat.tabId || du_lieu.stv_tab_dang_phat.id_the || null;
                if (!id_giu || id_giu === id_the) return;
                kiem_tra_tab_con_song_stv(id_giu).then((con_song) => {
                    if (!con_song) {
                        chrome.storage.local.get(['stv_tab_dang_phat'], (kiem_tra_lai) => {
                            if (chrome.runtime?.lastError || !kiem_tra_lai?.stv_tab_dang_phat) return;
                            const id_hien_tai = kiem_tra_lai.stv_tab_dang_phat.tabId || kiem_tra_lai.stv_tab_dang_phat.id_the || null;
                            if (id_hien_tai === id_giu) {
                                chrome.storage.local.remove('stv_tab_dang_phat');
                            }
                        });
                    }
                });
            });
        }
        return false;
    } else if (tin_nhan.hanh_dong === 'chiem_quyen_phat_tab') {
        const id_the_moi = nguoi_gui.tab ? nguoi_gui.tab.id : (tin_nhan.tabId || tin_nhan.id_the || null);
        if (!id_the_moi) {
            gui_phan_hoi_an_toan(gui_phan_hoi, { thanh_cong: false });
            return false;
        }
        const the_he_truoc = the_he_tab_phat.get(id_the_moi) || 0;
        (async () => {
            try {
                const du_lieu = await new Promise(ket_qua_phan_hoi => chrome.storage.local.get(['stv_tab_dang_phat'], ket_qua_phan_hoi));
                const phien_cu = du_lieu ? du_lieu.stv_tab_dang_phat : null;
                const id_the_cu = phien_cu
                    ? (phien_cu.tabId || phien_cu.id_the || null)
                    : (tin_nhan.id_tab_cu || null);
                const du_lieu_tab = (tin_nhan.du_lieu_tab && typeof tin_nhan.du_lieu_tab === 'object')
                    ? tin_nhan.du_lieu_tab
                    : {};
                const phien_moi = {
                    ...du_lieu_tab,
                    tabId: id_the_moi,
                    id_the: id_the_moi,
                    la_dang_phat: true,
                    dang_phat: true,
                    la_tam_dung: false,
                    dang_tam_dung: false,
                    cap_nhat_luc: Date.now()
                };
                if (
                    tap_tab_da_dong.has(id_the_moi) ||
                    (the_he_tab_phat.get(id_the_moi) || 0) !== the_he_truoc ||
                    !(await kiem_tra_tab_con_song_stv(id_the_moi))
                ) {
                    gui_phan_hoi_an_toan(gui_phan_hoi, { thanh_cong: false });
                    return;
                }
                await new Promise(ket_qua_phan_hoi => chrome.storage.local.set({ stv_tab_dang_phat: phien_moi }, ket_qua_phan_hoi));
                if (tap_tab_da_dong.has(id_the_moi) || (the_he_tab_phat.get(id_the_moi) || 0) !== the_he_truoc) {
                    don_phien_tab_neu_trung(id_the_moi);
                    gui_phan_hoi_an_toan(gui_phan_hoi, { thanh_cong: false });
                    return;
                }
                if (id_the_cu && id_the_cu !== id_the_moi) {
                    huy_tien_trinh_the(id_the_cu);
                    if (typeof chrome !== 'undefined' && chrome.tabs && typeof chrome.tabs.sendMessage === 'function') {
                        try {
                            chrome.tabs.sendMessage(id_the_cu, { hanh_dong: 'dung_phat_nhuong_tab' }, () => {
                                void chrome.runtime?.lastError;
                            });
                        } catch (bo_qua) {}
                    }
                }
                gui_phan_hoi_an_toan(gui_phan_hoi, { thanh_cong: true, tabId: id_the_moi, id_tab_cu: id_the_cu });
            } catch (bo_qua) {
                gui_phan_hoi_an_toan(gui_phan_hoi, { thanh_cong: false });
            }
        })();
        return true;
    } else if (tin_nhan.hanh_dong === 'huy_tat_ca') {
        const id_the = tin_nhan.id_the || tin_nhan.tabId || nguoi_gui.tab?.id || nguoi_gui.id || 'system';
        const moc_luot_toi_da = (tin_nhan.id_luot_toi_da !== null && tin_nhan.id_luot_toi_da !== undefined && tin_nhan.id_luot_toi_da !== '' && Number.isFinite(Number(tin_nhan.id_luot_toi_da)))
            ? Number(tin_nhan.id_luot_toi_da)
            : null;
        const ma_phien_trang = tin_nhan.ma_phien_trang ? String(tin_nhan.ma_phien_trang) : null;
        huy_tien_trinh_the(id_the, moc_luot_toi_da, ma_phien_trang);
    } else if (tin_nhan.hanh_dong === 'xoa_cache_am_thanh') {
        if (!la_trang_noi_bo) {
            gui_phan_hoi_an_toan(gui_phan_hoi, { thanh_cong: false, error: 'Từ chối từ tab web' });
            return false;
        }
        xoa_toan_bo_bo_dem_am_thanh()
            .then(ok => gui_phan_hoi_an_toan(gui_phan_hoi, { thanh_cong: Boolean(ok) }))
            .catch(() => gui_phan_hoi_an_toan(gui_phan_hoi, { thanh_cong: false }));
        return true;
    } else if (tin_nhan.hanh_dong === 'dam_bao_chuyen_doi_du_lieu') {
        cho_di_tru_xong(true)
            .then((ket_qua) => gui_phan_hoi_an_toan(gui_phan_hoi, { ok: !ket_qua?.loi }))
            .catch(() => gui_phan_hoi_an_toan(gui_phan_hoi, { ok: false }));
        return true;
    } else if (tin_nhan.hanh_dong === 'cap_nhat_tien_do_danh_sach') {
        // Cập nhật tiến độ danh sách đọc dưới khóa chung
        const ten_truyen = typeof tin_nhan.ten_truyen === 'string' ? tin_nhan.ten_truyen.trim() : '';
        if (!ten_truyen) {
            gui_phan_hoi_an_toan(gui_phan_hoi, { thanh_cong: false });
            return false;
        }
        (async () => {
            try {
                await cho_di_tru_xong();
                await thuc_thi_khoa_danh_sach_doc(async () => {
                    const du_lieu = await new Promise(ket_qua_phan_hoi => chrome.storage.local.get('danh_sach_doc', ket_qua_phan_hoi));
                    const danh_sach = (du_lieu && Array.isArray(du_lieu.danh_sach_doc)) ? [...du_lieu.danh_sach_doc] : [];
                    const vi_tri = danh_sach.findIndex(i => (i.title || '').trim().toLowerCase() === ten_truyen.toLowerCase());
                    if (vi_tri === -1) return;

                    let can_cap_nhat = false;
                    const muc = { ...danh_sach[vi_tri] };
                    const duong_dan = typeof tin_nhan.duong_dan_trang === 'string' ? tin_nhan.duong_dan_trang : '';
                    const ten_chuong = typeof tin_nhan.ten_chuong === 'string' ? tin_nhan.ten_chuong : '';
                    let la_duong_dan_ngan = false;
                    if (duong_dan) {
                        try {
                            la_duong_dan_ngan = new URL(duong_dan).pathname.split('/').filter(Boolean).length <= 4;
                        } catch (bo_qua) {
                            la_duong_dan_ngan = duong_dan.split('?')[0].split('#')[0].split('/').filter(Boolean).length <= 4;
                        }
                    }
                    const la_trang_chu = !ten_chuong || la_duong_dan_ngan;
                    if (!la_trang_chu) {
                        if (duong_dan && muc.url !== duong_dan) { muc.url = duong_dan; can_cap_nhat = true; }
                        if (ten_chuong && muc.chuong !== ten_chuong) { muc.chuong = ten_chuong; can_cap_nhat = true; }
                    }
                    const chi_so_doan = tin_nhan.chi_so_doan !== undefined && tin_nhan.chi_so_doan !== null ? tin_nhan.chi_so_doan : null;
                    if (chi_so_doan !== null && muc.doan_chi_so !== chi_so_doan) {
                        muc.doan_chi_so = chi_so_doan;
                        can_cap_nhat = true;
                    }
                    if (can_cap_nhat) {
                        muc.moc_thoi_gian = Date.now();
                        danh_sach[vi_tri] = muc;
                        await new Promise(ket_qua_phan_hoi => chrome.storage.local.set({ danh_sach_doc: danh_sach }, ket_qua_phan_hoi));
                    }
                });
                gui_phan_hoi_an_toan(gui_phan_hoi, { thanh_cong: true });
            } catch (bo_qua) {
                gui_phan_hoi_an_toan(gui_phan_hoi, { thanh_cong: false });
            }
        })();
        return true;
    } else if (tin_nhan.hanh_dong === 'danh_dau_han_muc_dong_co') {
        // Đánh dấu hạn mức nguồn đọc dưới khóa chung
        const id_dong_co = typeof tin_nhan.id_dong_co === 'string' ? tin_nhan.id_dong_co.trim() : '';
        if (!id_dong_co || id_dong_co === 'web') {
            gui_phan_hoi_an_toan(gui_phan_hoi, { thanh_cong: false });
            return false;
        }
        const trang_thai_han_muc = tin_nhan.trang_thai_han_muc !== undefined ? Boolean(tin_nhan.trang_thai_han_muc) : true;
        (async () => {
            try {
                await cho_di_tru_xong();
                await thuc_thi_khoa_dong_co(async () => {
                    const du_lieu = await new Promise(ket_qua_phan_hoi => chrome.storage.local.get('cong_cu_tuy_chinh', ket_qua_phan_hoi));
                    const danh_sach = Array.isArray(du_lieu?.cong_cu_tuy_chinh) ? du_lieu.cong_cu_tuy_chinh : [];
                    let da_sua = false;
                    const danh_sach_moi = danh_sach.map(muc => {
                        const dang_han_muc = Boolean(muc.da_vuot_han_muc ?? muc['isQuotaExceeded']);
                        if (String(muc.id) === id_dong_co && (dang_han_muc !== trang_thai_han_muc || 'isQuotaExceeded' in muc)) {
                            da_sua = true;
                            const ban_sao = { ...muc, da_vuot_han_muc: trang_thai_han_muc };
                            delete ban_sao['isQuotaExceeded'];
                            return ban_sao;
                        }
                        return muc;
                    });
                    if (da_sua) {
                        await new Promise(ket_qua_phan_hoi => chrome.storage.local.set({ cong_cu_tuy_chinh: danh_sach_moi }, ket_qua_phan_hoi));
                    }
                });
                gui_phan_hoi_an_toan(gui_phan_hoi, { thanh_cong: true });
            } catch (bo_qua) {
                gui_phan_hoi_an_toan(gui_phan_hoi, { thanh_cong: false });
            }
        })();
        return true;
    } else if (tin_nhan.hanh_dong === 'xuat_du_lieu_sao_luu') {
        // Trả kết quả trước để Popup đóng rồi tải sau 300ms tránh kẹt Downloads flyout
        if (!la_trang_noi_bo) {
            gui_phan_hoi_an_toan(gui_phan_hoi, { ok: false, error: 'Từ chối từ tab web' });
            return false;
        }
        const url_tai = typeof tin_nhan.url === 'string' ? tin_nhan.url : '';
        const ten_tep_tho = typeof tin_nhan.ten_tep === 'string' ? tin_nhan.ten_tep : '';
        const ten_tep = ten_tep_tho.replace(/[^A-Za-z0-9_.-]/g, '_');
        if (
            !url_tai.startsWith('data:application/json') ||
            !ten_tep ||
            ten_tep.includes('..') ||
            !ten_tep.endsWith('.json') ||
            typeof chrome === 'undefined' ||
            !chrome.downloads ||
            typeof chrome.downloads.download !== 'function'
        ) {
            gui_phan_hoi_an_toan(gui_phan_hoi, { ok: false, error: 'Không thể tải sao lưu nền' });
            return false;
        }
        const cho_so = Number(tin_nhan.cho_ms);
        const cho_ms = Number.isFinite(cho_so)
            ? Math.min(1000, Math.max(tre_tai_sao_luu_mac_dinh_ms, cho_so))
            : tre_tai_sao_luu_mac_dinh_ms;
        const id = `sao_luu_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
        ban_do_hen_gio_sao_luu.set(id, null);

        thuc_thi_khoa_tai_sao_luu(async () => {
            await luu_tac_vu_tai_sao_luu_cho({
                id,
                url_tai,
                ten_tep,
                tao_luc: Date.now()
            });
            for (const [id_cu, dong_ho_cu] of ban_do_hen_gio_sao_luu.entries()) {
                if (id_cu !== id) {
                    if (dong_ho_cu) clearTimeout(dong_ho_cu);
                    ban_do_hen_gio_sao_luu.delete(id_cu);
                }
            }
            const dong_ho = setTimeout(() => {
                ban_do_hen_gio_sao_luu.delete(id);
                khoi_phuc_tai_sao_luu_cho(id);
            }, cho_ms);
            ban_do_hen_gio_sao_luu.set(id, dong_ho);
            gui_phan_hoi_an_toan(gui_phan_hoi, { ok: true, id });
        }).catch((loi) => {
            const dong_ho_hien_tai = ban_do_hen_gio_sao_luu.get(id);
            if (dong_ho_hien_tai) clearTimeout(dong_ho_hien_tai);
            ban_do_hen_gio_sao_luu.delete(id);
            gui_phan_hoi_an_toan(gui_phan_hoi, {
                ok: false,
                error: loi?.message || 'Không thể lưu tác vụ tải sao lưu nền'
            });
        });
        return true;
    }
});

const the_he_tab_phat = new Map();
const tap_tab_da_dong = new Set();

// Kiểm tra tab còn tồn tại và đang ở sangtacviet.com
async function kiem_tra_tab_con_song_stv(id_the) {
    if (typeof chrome === 'undefined' || !chrome.tabs || typeof chrome.tabs.get !== 'function') {
        return true;
    }
    return await new Promise((resolve) => {
        try {
            chrome.tabs.get(id_the, (tab) => {
                const loi = chrome.runtime?.lastError;
                resolve(Boolean(!loi && tab && tab.url && tab.url.includes('sangtacviet.com')));
            });
        } catch (bo_qua) {
            resolve(false);
        }
    });
}

// Ghi nhận thay đổi/đóng tab để chặn ghi đè khóa zombie
function danh_dau_tab_thay_doi(id_the, la_dong = false) {
    the_he_tab_phat.set(id_the, (the_he_tab_phat.get(id_the) || 0) + 1);
    if (la_dong) {
        tap_tab_da_dong.add(id_the);
        setTimeout(() => tap_tab_da_dong.delete(id_the), 10000);
    }
    don_phien_tab_neu_trung(id_the);
}

// Hủy phiên và dọn trạng thái tab đang phát
function don_phien_tab_neu_trung(id_the) {
    huy_tien_trinh_the(id_the);
    chrome.storage.local.get(['stv_tab_dang_phat'], du_lieu => {
        if (chrome.runtime?.lastError || !du_lieu?.stv_tab_dang_phat) return;
        if (du_lieu.stv_tab_dang_phat.tabId === id_the || du_lieu.stv_tab_dang_phat.id_the === id_the) {
            chrome.storage.local.remove('stv_tab_dang_phat');
        }
    });
}

chrome.tabs.onRemoved.addListener((id_the) => {
    danh_dau_tab_thay_doi(id_the, true);
});

chrome.tabs.onUpdated.addListener((id_the, thong_tin) => {
    if (thong_tin.status === 'loading' || thong_tin.url) {
        danh_dau_tab_thay_doi(id_the, false);
    }
});

// === Nâng cấp và đồng bộ lưu trữ ===

let cho_di_tru = null;
let da_di_tru_xong = false;
let da_don_idb_v040 = false;

// Xóa DB bộ nhớ đệm cũ v0.4.0 nếu còn
function don_idb_cu_v040() {
    if (da_don_idb_v040) return;
    da_don_idb_v040 = true;
    try {
        if (typeof indexedDB !== 'undefined' && typeof indexedDB.deleteDatabase === 'function') {
            indexedDB.deleteDatabase('STV_TTS_Cache');
        }
    } catch (bo_qua) {}
}

// Chờ di trú hoàn tất và ghi nhận lỗi
function cho_di_tru_xong(bat_buoc = false) {
    don_idb_cu_v040();
    if (bat_buoc) da_di_tru_xong = false;
    if (da_di_tru_xong && !cho_di_tru) return Promise.resolve({ da_chuyen_doi: false });
    if (!cho_di_tru) {
        cho_di_tru = chuyen_doi_du_lieu_khoi_chay()
            .then(ket_qua => {
                if (ket_qua && ket_qua.loi) console.warn('[DocTruyenSTV] Lỗi di trú:', ket_qua.loi);
                else da_di_tru_xong = true;
                return ket_qua;
            })
            .catch(loi => {
                console.warn('[DocTruyenSTV] Lỗi di trú:', loi);
                return { da_chuyen_doi: false, loi };
            })
            .finally(() => {
                cho_di_tru = null;
            });
    }
    return cho_di_tru;
}

// Đồng bộ DNR 9001 khi nguồn đọc thay đổi
chrome.storage.onChanged.addListener((thay_doi, vung_chon) => {
    if (vung_chon === 'local' && thay_doi && Object.prototype.hasOwnProperty.call(thay_doi, 'cong_cu_tuy_chinh')) {
        bao_dam_quy_tac_vnpt(false);
    }
});

// Di trú dữ liệu và nạp quy tắc mạng khi khởi động
chrome.runtime.onInstalled.addListener(() => {
    cho_di_tru_xong(true).then(() => bao_dam_quy_tac_vnpt(false));
});

chrome.runtime.onStartup.addListener(() => {
    khoi_phuc_tai_sao_luu_cho();
    cho_di_tru_xong(true).then(() => bao_dam_quy_tac_vnpt(false));
});

cho_di_tru_xong().then(() => bao_dam_quy_tac_vnpt(false));