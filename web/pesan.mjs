const teks = {
  id: "Belum ada unduhan|Belum ada media|Unduhan dari Beranda akan muncul di sini.|Tidak ada yang cocok|Coba ubah filter atau kata kunci.|Menunggu|Dibatalkan|Buka|Batalkan|Jeda|Lanjutkan|Hapus riwayat|Pengaturan tersimpan|Simpan salinan|Judul|Kualitas|Terbaik|Cari foto",
  en: "No downloads yet|No media yet|Downloads from Home will appear here.|No matches|Try another filter or search term.|Waiting|Cancelled|Open|Cancel|Pause|Resume|Remove from history|Settings saved|Save a copy|Title|Quality|Best|Find photos",
  ja: "ダウンロードはありません|メディアはありません|ホームで保存したファイルがここに表示されます。|該当なし|別の条件で検索してください。|待機中|キャンセル済み|開く|キャンセル|一時停止|再開|履歴から削除|設定を保存しました|コピーを保存|タイトル|画質|最高|写真を探す",
  ko: "다운로드 없음|미디어 없음|홈에서 다운로드한 파일이 여기에 표시됩니다.|검색 결과 없음|필터나 검색어를 변경하세요.|대기 중|취소됨|열기|취소|일시 중지|계속|기록 삭제|설정 저장됨|사본 저장|제목|화질|최고|사진 찾기",
  "zh-Hans":
    "暂无下载|暂无媒体|主页的下载将在此显示。|没有匹配项|请更换筛选条件或关键词。|等待中|已取消|打开|取消|暂停|继续|删除记录|设置已保存|保存副本|标题|质量|最佳|查找照片",
  ar: "لا توجد تنزيلات بعد|لا توجد وسائط بعد|ستظهر التنزيلات من الرئيسية هنا.|لا توجد نتائج|جرّب تغيير عامل التصفية أو كلمة البحث.|انتظار|ملغى|فتح|إلغاء|إيقاف مؤقت|استئناف|إزالة من السجل|تم حفظ الإعدادات|حفظ نسخة|العنوان|الجودة|الأفضل|البحث عن صور",
  ckb: "هێشتا داگرتن نییە|هێشتا میدیا نییە|داگرتنەکانی سەرەکی لێرە دەردەکەون.|ئەنجام نییە|پاڵێوەر یان وشەی گەڕان بگۆڕە.|چاوەڕوان|هەڵوەشێنراوە|کردنەوە|هەڵوەشاندنەوە|ڕاگرتن|بەردەوامبوون|سڕینەوە لە مێژوو|ڕێکخستن پاشەکەوت کرا|پاشەکەوتکردنی کۆپی|ناونیشان|کوالێتی|باشترین|گەڕان بۆ وێنە",
  ru: "Загрузок пока нет|Файлов пока нет|Здесь появятся загрузки с главной страницы.|Ничего не найдено|Измените фильтр или запрос.|Ожидание|Отменено|Открыть|Отменить|Пауза|Продолжить|Удалить из истории|Настройки сохранены|Сохранить копию|Название|Качество|Лучшее|Найти фото",
  fil: "Wala pang download|Wala pang media|Dito makikita ang mga download mula sa Bahay.|Walang tugma|Baguhin ang filter o salita.|Naghihintay|Kinansela|Buksan|Kanselahin|Ihinto|Ituloy|Alisin sa tala|Nai-save ang mga setting|Mag-save ng kopya|Pamagat|Kalidad|Pinakamahusay|Maghanap ng larawan",
  hi: "अभी कोई डाउनलोड नहीं|अभी कोई मीडिया नहीं|होम से किए गए डाउनलोड यहाँ दिखेंगे।|कोई मिलान नहीं|फ़िल्टर या खोज शब्द बदलें।|प्रतीक्षा में|रद्द|खोलें|रद्द करें|रोकें|जारी रखें|इतिहास से हटाएँ|सेटिंग सहेजी गई|कॉपी सहेजें|शीर्षक|गुणवत्ता|सर्वश्रेष्ठ|फ़ोटो खोजें",
  es: "Aún no hay descargas|Aún no hay archivos|Aquí aparecerán las descargas de Inicio.|Sin coincidencias|Cambia el filtro o las palabras de búsqueda.|En espera|Cancelado|Abrir|Cancelar|Pausar|Reanudar|Quitar del historial|Ajustes guardados|Guardar copia|Título|Calidad|Mejor|Buscar fotos",
};
export function pesanBahasa(kode) {
  return teks[Object.prototype.hasOwnProperty.call(teks, kode) ? kode : "id"].split("|");
}
