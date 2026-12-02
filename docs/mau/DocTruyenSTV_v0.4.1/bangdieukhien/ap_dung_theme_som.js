// Áp dụng sớm chủ đề tránh chớp nền trắng
(() => {
    try {
        const chu_de_luu = localStorage.getItem('stv_chu_de_cache');
        const chu_de = (chu_de_luu === 'light' || chu_de_luu === 'dark')
            ? chu_de_luu
            : (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
        const bo_quan_ly = globalThis.doc_truyen_stv_chu_de;
        if (bo_quan_ly && typeof bo_quan_ly.ap_dung_chu_de_len_goc === 'function') {
            bo_quan_ly.ap_dung_chu_de_len_goc(document.documentElement, chu_de);
        } else {
            document.documentElement.setAttribute('data-chu-de', chu_de);
            document.documentElement.style.backgroundColor = chu_de === 'light' ? '#eef2f8' : '#1c1c1e';
        }
    } catch (bo_qua) {
        // Bỏ qua nếu không truy cập được bộ nhớ cục bộ
    }
})();
