import { pesanBahasa } from "./pesan.mjs";
export const bahasa = {
  id: "Bahasa Indonesia",
  en: "English",
  ja: "日本語",
  ko: "한국어",
  "zh-Hans": "简体中文",
  ar: "العربية",
  ckb: "کوردی",
  ru: "Русский",
  fil: "Filipino",
  hi: "हिन्दी",
  es: "Español",
};
const baris = {
  id: "Beranda|Unduhan|Galeri|Alat|Riwayat|Pengaturan|Mau simpan apa?|Tempel tautan video, foto, atau musik.|Tempel tautan di sini…|Analisis|Alat cepat|Semua alat|Unduhan terbaru|Lihat semua|Semua unduhan|Koleksi saya|Alat media|Riwayat unduhan|Cari judul…|Semua|Mengunduh|Dijeda|Gagal|Selesai|Musik|Foto|Favorit|Pilih semua|Hapus pilihan|Bersihkan yang hilang|Pola nama berkas|Unduhan bersamaan|Warna aksen|Simpan pengaturan|Tentang Bento|Periksa rilis|Kunci tampilan|Navigasi kaca|Diagnostik 18 layanan|Cek pembaruan|Bahasa|Tempel|Ganti tema|Unduh|Gunakan tautan langsung ke berkas media.|Kompres video|Ekstrak audio|Konversi gambar|Gambar ke PDF|Ubah FPS|PDF ke gambar|Kompres PDF|Cari adegan anime|Profil TikTok|Periksa nama pengguna|Telusuri media|Proses|Tutup|Video",
  en: "Home|Downloads|Gallery|Tools|History|Settings|What will you save?|Paste a video, photo or music link.|Paste link here…|Analyze|Quick tools|All tools|Recent downloads|View all|All downloads|My collection|Media tools|Download history|Search titles…|All|Downloading|Paused|Failed|Done|Music|Photos|Favorites|Select all|Remove selected|Clear missing files|Filename pattern|Simultaneous downloads|Accent color|Save settings|About Bento|Releases|Screen lock|Glass navigation|Check 18 services|Check for updates|Language|Paste|Change theme|Download|Use a direct link to a media file.|Compress video|Extract audio|Convert image|Images to PDF|Change FPS|PDF to images|Compress PDF|Find anime scene|TikTok profile|Check username|Browse media|Process|Close|Video",
  ja: "ホーム|保存|ギャラリー|ツール|履歴|設定|何を保存しますか？|動画、写真、音楽のリンクを貼り付けます。|リンクを貼り付け…|解析|クイックツール|すべてのツール|最近のダウンロード|すべて表示|すべてのダウンロード|コレクション|メディアツール|ダウンロード履歴|タイトル検索…|すべて|保存中|一時停止|失敗|完了|音楽|写真|お気に入り|すべて選択|選択を削除|見つからない項目を削除|ファイル名の形式|同時ダウンロード数|アクセントカラー|設定を保存|Bentoについて|リリース|画面ロック|半透明ナビゲーション|18サービスの診断|更新を確認|言語|貼り付け|テーマ切替|ダウンロード|ファイルの直接リンクを使用してください。|動画圧縮|音声抽出|画像変換|画像をPDFに|FPS変更|PDFを画像に|PDF圧縮|アニメの場面検索|TikTokプロフィール|ユーザー名の確認|メディアを探す|実行|閉じる|動画",
  ko: "홈|다운로드|갤러리|도구|기록|설정|무엇을 저장할까요?|동영상, 사진 또는 음악 링크를 붙여 넣으세요.|링크 붙여넣기…|분석|빠른 도구|모든 도구|최근 다운로드|모두 보기|모든 다운로드|내 컬렉션|미디어 도구|다운로드 기록|제목 검색…|전체|다운로드 중|일시 중지|실패|완료|음악|사진|즐겨찾기|전체 선택|선택 삭제|없는 파일 정리|파일 이름 형식|동시 다운로드|강조 색상|설정 저장|Bento 정보|릴리스|화면 잠금|반투명 메뉴|서비스 18개 진단|업데이트 확인|언어|붙여넣기|테마 변경|다운로드|미디어 파일의 직접 링크를 사용하세요.|동영상 압축|오디오 추출|이미지 변환|이미지를 PDF로|FPS 변경|PDF를 이미지로|PDF 압축|애니 장면 검색|TikTok 프로필|사용자 이름 확인|미디어 탐색|실행|닫기|동영상",
  "zh-Hans":
    "主页|下载|图库|工具|历史|设置|想保存什么？|粘贴视频、照片或音乐链接。|在此粘贴链接…|解析|常用工具|所有工具|最近下载|查看全部|所有下载|我的收藏|媒体工具|下载历史|搜索标题…|全部|下载中|已暂停|失败|已完成|音乐|照片|收藏|全选|删除所选|清理失效项|文件名格式|同时下载数|强调色|保存设置|关于 Bento|版本发布|屏幕锁定|磨砂导航|诊断 18 项服务|检查更新|语言|粘贴|切换主题|下载|请使用媒体文件直链。|压缩视频|提取音频|转换图片|图片转 PDF|更改帧率|PDF 转图片|压缩 PDF|搜索动漫场景|TikTok 资料|检查用户名|浏览媒体|处理|关闭|视频",
  ar: "الرئيسية|التنزيلات|المعرض|الأدوات|السجل|الإعدادات|ماذا تريد أن تحفظ؟|ألصق رابط فيديو أو صورة أو موسيقى.|ألصق الرابط هنا…|تحليل|أدوات سريعة|كل الأدوات|أحدث التنزيلات|عرض الكل|كل التنزيلات|مجموعتي|أدوات الوسائط|سجل التنزيلات|بحث بالعنوان…|الكل|جار التنزيل|متوقف مؤقتًا|فشل|مكتمل|موسيقى|صور|المفضلة|تحديد الكل|حذف المحدد|إزالة السجلات المفقودة|نمط اسم الملف|التنزيلات المتزامنة|لون التمييز|حفظ الإعدادات|حول Bento|الإصدارات|قفل الشاشة|تنقل شفاف|فحص ١٨ خدمة|التحقق من التحديثات|اللغة|لصق|تغيير المظهر|تنزيل|استخدم رابطًا مباشرًا لملف الوسائط.|ضغط الفيديو|استخراج الصوت|تحويل الصور|صور إلى PDF|تغيير معدل الإطارات|PDF إلى صور|ضغط PDF|بحث عن مشهد أنمي|ملف TikTok|فحص اسم المستخدم|تصفح الوسائط|بدء|إغلاق|فيديو",
  ckb: "سەرەکی|داگرتن|پێشانگا|ئامراز|مێژوو|ڕێکخستن|چی پاشەکەوت دەکەیت؟|بەستەری ڤیدیۆ یان وێنە یان میوزیک دابنێ.|بەستەر لێرە دابنێ…|شیکردنەوە|ئامرازی خێرا|هەموو ئامرازەکان|نوێترین داگرتنەکان|هەمووی پیشان بدە|هەموو داگرتنەکان|کۆکراوەکەم|ئامرازی میدیا|مێژووی داگرتن|گەڕان بە ناونیشان…|هەموو|لە داگرتندایە|ڕاگیراو|سەرنەکەوتوو|تەواو|میوزیک|وێنە|دڵخوازەکان|هەمووی دیاری بکە|سڕینەوەی دیاریکراو|پاککردنەوەی ونبووەکان|شێوەی ناوی پەڕگە|داگرتنی هاوکات|ڕەنگی سەرەکی|پاشەکەوتکردنی ڕێکخستن|دەربارەی Bento|وەشانەکان|قفڵی شاشە|ڕێنیشاندەری شووشەیی|پشکنینی ١٨ خزمەتگوزاری|پشکنینی نوێکاری|زمان|لکاندن|گۆڕینی ڕووکار|داگرتن|بەستەری ڕاستەوخۆی پەڕگە بەکاربهێنە.|پەستاندنی ڤیدیۆ|دەرهێنانی دەنگ|گۆڕینی وێنە|وێنە بۆ PDF|گۆڕینی FPS|PDF بۆ وێنە|پەستاندنی PDF|گەڕان بۆ دیمەنی ئەنیمە|پرۆفایلی TikTok|پشکنینی ناوی بەکارهێنەر|گەڕانی میدیا|دەستپێکردن|داخستن|ڤیدیۆ",
  ru: "Главная|Загрузки|Галерея|Сервис|История|Настройки|Что сохранить?|Вставьте ссылку на видео, фото или музыку.|Вставьте ссылку…|Анализ|Быстрые действия|Все инструменты|Недавние загрузки|Все|Все загрузки|Моя коллекция|Медиаинструменты|История загрузок|Поиск по названию…|Все|Загрузка|Пауза|Ошибка|Готово|Музыка|Фото|Избранное|Выбрать все|Удалить выбранное|Убрать отсутствующие|Шаблон имени файла|Одновременные загрузки|Цвет акцента|Сохранить настройки|О Bento|Версии|Блокировка экрана|Прозрачная панель|Проверить 18 сервисов|Проверить обновления|Язык|Вставить|Сменить тему|Скачать|Используйте прямую ссылку на файл.|Сжать видео|Извлечь звук|Конвертировать фото|Фото в PDF|Изменить FPS|PDF в фото|Сжать PDF|Найти сцену аниме|Профиль TikTok|Проверить имя|Обзор медиа|Начать|Закрыть|Видео",
  fil: "Bahay|Download|Galeriya|Gamit|Tala|Mga setting|Ano ang ise-save mo?|Idikit ang link ng video, larawan o musika.|Idikit ang link…|Suriin|Mabilis na gamit|Lahat ng gamit|Mga bagong download|Tingnan lahat|Lahat ng download|Koleksiyon ko|Mga gamit sa media|Kasaysayan ng download|Hanapin ang pamagat…|Lahat|Dina-download|Nakahinto|Nabigo|Tapos|Musika|Larawan|Paborito|Piliin lahat|Alisin ang pinili|Alisin ang nawawala|Pangalan ng file|Sabay na download|Kulay|I-save ang mga setting|Tungkol sa Bento|Mga bersyon|I-lock ang screen|Malinaw na menu|Suriin ang 18 serbisyo|Tingnan ang update|Wika|Idikit|Baguhin ang tema|I-download|Gamitin ang direktang link sa file.|Paliitin ang video|Kunin ang audio|Palitan ang larawan|Larawan sa PDF|Palitan ang FPS|PDF sa larawan|Paliitin ang PDF|Hanapin ang eksena|Profile sa TikTok|Suriin ang username|Maghanap ng media|Simulan|Isara|Video",
  hi: "होम|डाउनलोड|गैलरी|टूल|इतिहास|सेटिंग|क्या सहेजना है?|वीडियो, फ़ोटो या संगीत का लिंक पेस्ट करें।|लिंक पेस्ट करें…|जाँचें|त्वरित टूल|सभी टूल|हाल के डाउनलोड|सभी देखें|सभी डाउनलोड|मेरा संग्रह|मीडिया टूल|डाउनलोड इतिहास|शीर्षक खोजें…|सभी|डाउनलोड जारी|रुका हुआ|विफल|पूरा|संगीत|फ़ोटो|पसंदीदा|सभी चुनें|चयन हटाएँ|गुम फ़ाइलें हटाएँ|फ़ाइल नाम का प्रारूप|एक साथ डाउनलोड|मुख्य रंग|सेटिंग सहेजें|Bento के बारे में|संस्करण|स्क्रीन लॉक|पारदर्शी मेन्यू|18 सेवाएँ जाँचें|अपडेट जाँचें|भाषा|पेस्ट करें|थीम बदलें|डाउनलोड|मीडिया फ़ाइल का सीधा लिंक इस्तेमाल करें।|वीडियो छोटा करें|ऑडियो निकालें|छवि बदलें|फ़ोटो से PDF|FPS बदलें|PDF से फ़ोटो|PDF छोटा करें|ऐनिमे दृश्य खोजें|TikTok प्रोफ़ाइल|नाम जाँचें|मीडिया खोजें|शुरू करें|बंद करें|वीडियो",
  es: "Inicio|Descargas|Galería|Útiles|Historial|Ajustes|¿Qué quieres guardar?|Pega un enlace de vídeo, foto o música.|Pega el enlace…|Analizar|Acciones rápidas|Ver todas|Descargas recientes|Ver todo|Todas las descargas|Mi colección|Herramientas|Historial de descargas|Buscar título…|Todo|En curso|En pausa|Error|Listo|Música|Fotos|Favoritos|Seleccionar todo|Quitar selección|Limpiar ausentes|Patrón del nombre|Descargas simultáneas|Color de acento|Guardar ajustes|Acerca de Bento|Versiones|Bloquear pantalla|Navegación de cristal|Diagnóstico de 18 servicios|Buscar actualizaciones|Idioma|Pegar|Cambiar tema|Descargar|Usa un enlace directo al archivo.|Comprimir vídeo|Extraer audio|Convertir imagen|Imágenes a PDF|Cambiar FPS|PDF a imágenes|Comprimir PDF|Buscar escena de anime|Perfil de TikTok|Verificar nombre|Explorar medios|Procesar|Cerrar|Vídeo",
};
export function kamus(kode) {
  const kunci = baris.id.split("|").concat(pesanBahasa("id"));
  const teks = (Object.prototype.hasOwnProperty.call(baris, kode) ? baris[kode] : baris.id)
    .split("|")
    .concat(pesanBahasa(kode));
  return new Map(kunci.map((k, i) => [k, teks[i]]));
}
export function arah(kode) {
  return kode === "ar" || kode === "ckb" ? "rtl" : "ltr";
}
let terjemahan = new Map();
export function artikan(kunci) {
  return terjemahan.get(kunci) ?? kunci;
}
export function pasangBahasa() {
  const nilai = localStorage.getItem("bahasa");
  const kode = Object.prototype.hasOwnProperty.call(bahasa, nilai) ? nilai : "id";
  document.documentElement.lang = kode;
  document.documentElement.dir = arah(kode);
  const kata = kamus(kode);
  terjemahan = kata;
  function terapkan() {
    const pilihan = document.querySelector("#bahasa");
    if (pilihan && !pilihan.options.length) {
      for (const [k, v] of Object.entries(bahasa))
        pilihan.add(new Option(v, k));
      pilihan.value = kode;
      pilihan.onchange = () => {
        localStorage.setItem("bahasa", pilihan.value);
        location.reload();
      };
    }
    if (kode === "id") return;
    // Batasi perubahan pada teks antarmuka. Jangan terjemahkan judul atau isi berkas.
    const unsur = document.querySelectorAll(
      "nav button,#lokasi,article h1,article p,#masuk button,#masuk textarea,main .judul h2,.judul button,.kotak,header button,#halaman>label,#halaman>button,#halaman>a,.filter button,input[type=search],#hasil button,#hasil input,#hasil select,#hasil option,.kosong h3,.kosong p,[data-aksi],#alat .utama,#tutup",
    );
    for (const el of unsur) {
      for (const anak of el.childNodes) {
        if (anak.nodeType !== 3) continue;
        const awal = anak.data.trim();
        if (kata.has(awal) && kata.get(awal) !== awal)
          anak.data = anak.data.replace(awal, kata.get(awal));
      }
      for (const nama of ["aria-label", "placeholder", "title"]) {
        const awal = el.getAttribute(nama);
        if (kata.has(awal)) el.setAttribute(nama, kata.get(awal));
      }
    }
  }
  return terapkan;
}
