// Cầu nối tương thích giao diện v0.4.1 với hệ thống giả lập mau.js
(() => {
  'use strict';

  const lay_chuong_2 = () => {
    try {
      return window.parent && (window.parent.demoCurrentChapter === 2 || window.parent.chuong_hien_tai_mau === 2);
    } catch (_) {
      return false;
    }
  };

  // Đồng bộ cache chủ đề trước khi ap_dung_theme_som.js chạy
  try {
    let chu_de_cha = '';
    try {
      if (window.parent && window.parent !== window && window.parent.__chu_de_hien_tai) {
        chu_de_cha = window.parent.__chu_de_hien_tai;
      }
    } catch (_) {}
    const chu_de_luu = chu_de_cha || localStorage.getItem('stv_theme_cache');
    if (chu_de_luu === 'light' || chu_de_luu === 'dark') {
      localStorage.setItem('stv_chu_de_cache', chu_de_luu);
    }
  } catch (_) {}

  if (typeof window.chrome === 'undefined' || !window.chrome.__isEdgeMock) return;

  const bang_hanh_dong_cu = {
    lay_thong_tin: 'layThongTin',
    lay_trang_thai: 'layTrangThai',
    lay_giong_doc: 'layGiongDoc',
    dao_trang_thai_phat: 'daoTrangThaiPhat',
    dung_phat: 'dungPhat',
    chuong_tiep: 'chuongTiep',
    chuong_truoc: 'chuongTruoc',
    phat_lai: 'phatLai',
    doan_tiep: 'doanTiep',
    doan_truoc: 'doanTruoc',
    nhay_den_doan: 'nhayDenDoan',
    doi_giong_doc: 'doiGiongDoc',
    cap_nhat_cai_dat: 'capNhatCaiDat',
    doi_chu_de: 'doiChuDe',
    mo_modal_xem_anh: 'moModalXemAnh'
  };

  function chuan_hoa_cong_cu(ma) {
    if (!ma || ma === 'fpt') return 'web';
    return ma;
  }

  function chuyen_trang_thai_sang_moi(tt) {
    if (!tt || typeof tt !== 'object') return tt;
    const cong_cu = chuan_hoa_cong_cu(tt.ttsEngine || tt.engine);
    const tien_do_nguon = tt.progress || tt.tien_do;
    const tien_do = tien_do_nguon
      ? {
          hien_tai: tien_do_nguon.current !== undefined ? tien_do_nguon.current : (tien_do_nguon.hien_tai || 1),
          tong: tien_do_nguon.total !== undefined ? tien_do_nguon.total : (tien_do_nguon.tong || 1)
        }
      : undefined;

    return {
      ...tt,
      dang_phat: Boolean(tt.isPlaying),
      la_dang_phat: Boolean(tt.isPlaying),
      dang_tam_dung: Boolean(tt.isPaused),
      la_tam_dung: Boolean(tt.isPaused),
      dang_dem: Boolean(tt.isBuffering),
      dang_nap_dem: Boolean(tt.isBuffering),
      thoi_gian_troi_qua: tt.elapsed || 0,
      thoi_gian_da_qua: tt.elapsed || 0,
      tien_do,
      cong_cu,
      tts_cong_cu: cong_cu,
      co_doc_do: Boolean(tt.coDocDo)
    };
  }

  function chuyen_thong_tin_sang_moi(info) {
    if (!info || typeof info !== 'object') return info;
    const trang_thai_moi = chuyen_trang_thai_sang_moi(info);
    return {
      ...info,
      ...trang_thai_moi,
      truyen_tieu_de: info.bookTitle || info.truyen_tieu_de || '',
      ten_truyen: info.bookTitle || info.ten_truyen || '',
      chuong_tieu_de: info.chapTitle || info.chuong_tieu_de || '',
      ten_chuong: info.chapTitle || info.ten_chuong || '',
      duong_dan_anh: info.imgUrl || info.duong_dan_anh || '',
      trang_url: info.pageUrl || info.trang_url || '',
      duong_dan_trang: info.pageUrl || info.duong_dan_trang || '',
      tac_gia: info.tac_gia || '',
      ma_truyen: '7578918840482942014',
      thong_ke: info.stats
        ? {
            luot_xem: info.stats.view || info.stats.read || '',
            thich: info.stats.like || '',
            status: info.stats.status || ''
          }
        : null
    };
  }

  function chuan_hoa_tin_nhan_gui_tab(tin_nhan) {
    if (!tin_nhan || typeof tin_nhan !== 'object') return tin_nhan;
    const hanh_dong = tin_nhan.hanh_dong || tin_nhan.hanhDong || tin_nhan.action || '';
    const hanh_dong_cu = bang_hanh_dong_cu[hanh_dong] || hanh_dong;
    const goi_gui = { ...tin_nhan, hanhDong: hanh_dong_cu };

    if (hanh_dong === 'doi_chu_de') {
      goi_gui.chuDe = tin_nhan.chu_de || tin_nhan.chuDe || 'dark';
    } else if (hanh_dong === 'mo_modal_xem_anh') {
      goi_gui.duongDanAnh = tin_nhan.duong_dan_anh || tin_nhan.duongDanAnh || '';
      goi_gui.tenTruyen = tin_nhan.ten_truyen || tin_nhan.tenTruyen || '';
      goi_gui.chuDe = tin_nhan.chu_de || tin_nhan.chuDe || 'dark';
    } else if (hanh_dong === 'cap_nhat_cai_dat') {
      const may_moi = tin_nhan.may_doc || tin_nhan.maydoc;
      if (may_moi) {
        goi_gui.caiDat = { ...(tin_nhan.caiDat || {}), maydoc: may_moi };
      }
    }
    return goi_gui;
  }

  function chuan_hoa_phan_hoi_tab(hanh_dong, phan_hoi) {
    if (hanh_dong === 'lay_thong_tin') return chuyen_thong_tin_sang_moi(phan_hoi);
    if (hanh_dong === 'lay_trang_thai') return chuyen_trang_thai_sang_moi(phan_hoi);
    if (hanh_dong === 'lay_giong_doc') {
      return {
        voices: [
          { name: 'Microsoft HoaiMy Online (Natural) - Vietnamese (Vietnam)', lang: 'vi-VN', chi_so: 0 },
          { name: 'Microsoft NamMinh Online (Natural) - Vietnamese (Vietnam)', lang: 'vi-VN', chi_so: 1 },
          { name: 'Microsoft An - Vietnamese (Vietnam)', lang: 'vi-VN', chi_so: 2 },
          { name: 'Google Tiếng Việt', lang: 'vi-VN', chi_so: 3 }
        ]
      };
    }
    if (hanh_dong === 'mo_modal_xem_anh') return { thanh_cong: true, ...(phan_hoi || {}) };
    return phan_hoi;
  }

  // Bọc chrome.tabs.sendMessage
  const gui_tin_tab_goc = window.chrome.tabs.sendMessage.bind(window.chrome.tabs);
  window.chrome.tabs.sendMessage = (id_tab, tin_nhan, ham_goi) => {
    const hanh_dong = tin_nhan && (tin_nhan.hanh_dong || tin_nhan.hanhDong || tin_nhan.action || '');
    if (hanh_dong === 'tai_thong_tin_bo_sung') {
      const ket_qua = {
        ma_truyen: '7578918840482942014',
        thong_ke: { luot_xem: '32.5k', thich: '1.2k', status: 'Còn tiếp' },
        da_tai_xong: true
      };
      if (typeof ham_goi === 'function') {
        setTimeout(() => ham_goi(ket_qua), 10);
        return true;
      }
      return Promise.resolve(ket_qua);
    }

    const goi_gui = chuan_hoa_tin_nhan_gui_tab(tin_nhan);
    if (typeof ham_goi === 'function') {
      return gui_tin_tab_goc(id_tab, goi_gui, (phan_hoi) => {
        ham_goi(chuan_hoa_phan_hoi_tab(hanh_dong, phan_hoi));
      });
    }
    return Promise.resolve(gui_tin_tab_goc(id_tab, goi_gui)).then((phan_hoi) => chuan_hoa_phan_hoi_tab(hanh_dong, phan_hoi));
  };

  // Bọc chrome.runtime.sendMessage cho các lệnh nền của giao diện v0.4.1
  const gui_tin_runtime_goc = window.chrome.runtime.sendMessage.bind(window.chrome.runtime);
  window.chrome.runtime.sendMessage = (tin_nhan, ham_goi) => {
    const hanh_dong = tin_nhan && (tin_nhan.hanh_dong || tin_nhan.hanhDong || tin_nhan.action || '');
    const phan_hoi_gia = (() => {
      if (hanh_dong === 'kiem_tra_ket_noi_dong_co') {
        return { hop_le: false, thong_bao: 'Chế độ xem trước không gọi API bên ngoài.' };
      }
      if (hanh_dong === 'huy_kiem_tra_ket_noi_dong_co') {
        return { huy: true };
      }
      if (hanh_dong === 'kiem_tra_han_muc_cong_cu') {
        return { hop_le: false, thong_bao: 'Chế độ xem trước không kiểm tra hạn mức API.' };
      }
      if (hanh_dong === 'xuat_du_lieu_sao_luu') {
        return { thanh_cong: false };
      }
      if (hanh_dong === 'xoa_cache_am_thanh') {
        return { thanh_cong: true };
      }
      return null;
    })();

    if (phan_hoi_gia) {
      if (typeof ham_goi === 'function') {
        setTimeout(() => ham_goi(phan_hoi_gia), 10);
        return true;
      }
      return Promise.resolve(phan_hoi_gia);
    }

    const goi_gui = chuan_hoa_tin_nhan_gui_tab(tin_nhan);
    if (typeof ham_goi === 'function') {
      return gui_tin_runtime_goc(goi_gui, (phan_hoi) => {
        ham_goi(chuan_hoa_phan_hoi_tab(hanh_dong, phan_hoi));
      });
    }
    return Promise.resolve(gui_tin_runtime_goc(goi_gui)).then((phan_hoi) => chuan_hoa_phan_hoi_tab(hanh_dong, phan_hoi));
  };

  // Bọc chrome.runtime.onMessage để chuyển sự kiện trạng thái sang snake_case và gắn tab.id = 1
  const anh_xa_lang_nghe = new WeakMap();
  const them_lang_nghe_goc = window.chrome.runtime.onMessage.addListener.bind(window.chrome.runtime.onMessage);
  const go_lang_nghe_goc = window.chrome.runtime.onMessage.removeListener.bind(window.chrome.runtime.onMessage);

  window.chrome.runtime.onMessage.addListener = (ham_xu_ly) => {
    if (typeof ham_xu_ly !== 'function') return;
    if (anh_xa_lang_nghe.has(ham_xu_ly)) return;
    const ham_boc = (tin_nhan, nguoi_gui, gui_phan_hoi) => {
      const nguoi_gui_chuan = (nguoi_gui && nguoi_gui.tab && nguoi_gui.tab.id !== undefined)
        ? nguoi_gui
        : { ...(nguoi_gui || {}), tab: { id: 1 } };
      if (tin_nhan && tin_nhan.hanhDong === 'thayDoiTrangThai' && tin_nhan.trangThai) {
        return ham_xu_ly({
          ...tin_nhan,
          hanh_dong: 'thay_doi_trang_thai',
          trang_thai: chuyen_trang_thai_sang_moi(tin_nhan.trangThai)
        }, nguoi_gui_chuan, gui_phan_hoi);
      }
      return ham_xu_ly(tin_nhan, nguoi_gui_chuan, gui_phan_hoi);
    };
    anh_xa_lang_nghe.set(ham_xu_ly, ham_boc);
    them_lang_nghe_goc(ham_boc);
  };

  window.chrome.runtime.onMessage.removeListener = (ham_xu_ly) => {
    const ham_boc = anh_xa_lang_nghe.get(ham_xu_ly);
    if (ham_boc) {
      anh_xa_lang_nghe.delete(ham_xu_ly);
      go_lang_nghe_goc(ham_boc);
    } else {
      go_lang_nghe_goc(ham_xu_ly);
    }
  };

  // Đồng bộ danh_sach_doc theo chương mẫu 1 / 2 khi đọc storage.local
  const doc_cuc_bo_goc = window.chrome.storage.local.get.bind(window.chrome.storage.local);
  window.chrome.storage.local.get = (khoa, ham_goi) => {
    const cap_nhat_danh_sach_mau = (ket_qua) => {
      if (ket_qua && Array.isArray(ket_qua.danh_sach_doc) && ket_qua.danh_sach_doc[0]) {
        const muc_dau = ket_qua.danh_sach_doc[0];
        if (typeof muc_dau.title === 'string' && muc_dau.title.startsWith('Bắt đầu vô hạn phân thân')) {
          const la_c2 = lay_chuong_2();
          muc_dau.chuong = la_c2 ? 'Thứ 2 chương Áo lót đại quân...' : 'Thứ 1 chương Khắc kim cải mệnh...';
          muc_dau.url = la_c2
            ? 'https://sangtacviet.com/truyen/fanqie/1/7578918840482942014/7578919302108037694/'
            : 'https://sangtacviet.com/truyen/fanqie/1/7578918840482942014/7578918873747964478/';
        }
      }
      return ket_qua;
    };
    if (typeof ham_goi === 'function') {
      return doc_cuc_bo_goc(khoa, (ket_qua) => ham_goi(cap_nhat_danh_sach_mau(ket_qua)));
    }
    return doc_cuc_bo_goc(khoa).then(cap_nhat_danh_sach_mau);
  };

  // Đồng bộ sự kiện đổi chủ đề khi giao_dien_chu_de lưu dạng nén 0/1
  const boc_ghi_luu_tru = (vung) => {
    if (!vung || typeof vung.set !== 'function') return;
    const ghi_goc = vung.set.bind(vung);
    vung.set = (du_lieu, ham_goi) => {
      if (du_lieu && Object.prototype.hasOwnProperty.call(du_lieu, 'giao_dien_chu_de')) {
        const gt = du_lieu.giao_dien_chu_de;
        const chu_de = (gt === 1 || gt === '1' || gt === 'light' || gt === 'sang') ? 'light' : 'dark';
        try {
          localStorage.setItem('stv_chu_de_cache', chu_de);
          localStorage.setItem('stv_theme_cache', chu_de);
          if (window.parent && window.parent !== window) {
            window.parent.__chu_de_hien_tai = chu_de;
            window.parent.postMessage({ type: 'STV_THEME_CHANGE', theme: chu_de }, '*');
          }
        } catch (_) {}
      }
      return ghi_goc(du_lieu, ham_goi);
    };
  };
  boc_ghi_luu_tru(window.chrome.storage.local);
  boc_ghi_luu_tru(window.chrome.storage.sync);

  // Đồng bộ engine mặc định trên trình phát nhỏ mẫu từ fpt sang web
  try {
    gui_tin_tab_goc(1, { hanhDong: 'capNhatCaiDat', caiDat: { maydoc: 'web' } }, () => {});
  } catch (_) {}
})();
