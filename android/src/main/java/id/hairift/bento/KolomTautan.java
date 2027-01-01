package id.hairift.bento;

import android.app.Activity;
import android.graphics.Color;
import android.text.*;
import android.view.*;
import android.view.inputmethod.*;
import android.webkit.WebView;
import android.widget.*;
import org.json.JSONObject;

// Android 16 dapat menunggu Chromium saat sentuhan pertama membuka keyboard.
// Biarkan EditText menangani sentuhan, seleksi dan komposisi huruf di area URL.
final class KolomTautan extends EditText {
    private final WebView tujuan;
    private boolean sinkron;
    private int latar;
    private final Runnable kirim = () -> kirimTeks();

    KolomTautan(Activity halaman, WebView web) {
        super(halaman);
        tujuan = web;
        setVisibility(GONE);
        setAlpha(0);
        setImportantForAutofill(IMPORTANT_FOR_AUTOFILL_NO_EXCLUDE_DESCENDANTS);
        setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_URI |
            InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS | InputType.TYPE_TEXT_FLAG_MULTI_LINE);
        setMaxLines(4);
        setGravity(Gravity.CENTER_VERTICAL | Gravity.START);
        setPadding(0,0,0,0);
        setIncludeFontPadding(false);
        setContentDescription("Tautan media");
        setBackgroundColor(Color.TRANSPARENT);
        setOnFocusChangeListener((v, fokus) -> {
            setBackgroundColor(fokus ? latar : Color.TRANSPARENT);
            setAlpha(fokus ? 1 : 0);
            if (!fokus) {
                removeCallbacks(kirim);
                kirimTeks();
                getContext().getSystemService(InputMethodManager.class)
                    .hideSoftInputFromWindow(getWindowToken(), 0);
            }
        });
        addTextChangedListener(new TextWatcher() {
            public void beforeTextChanged(CharSequence s,int a,int b,int c) {}
            public void onTextChanged(CharSequence s,int a,int b,int c) {}
            public void afterTextChanged(Editable s) {
                if (sinkron) return;
                removeCallbacks(kirim);
                post(kirim);
            }
        });
    }

    // Saat sistem sibuk, Android dapat mengulang tombol virtual sebelum key-up tiba.
    // Dua ketukan terpisah selalu dimulai dengan repeatCount nol.
    @Override public boolean onKeyDown(int kode, KeyEvent aksi) {
        if (aksi.getDeviceId() == KeyCharacterMap.VIRTUAL_KEYBOARD &&
            aksi.getRepeatCount() > 0 && aksi.isPrintingKey()) return true;
        return super.onKeyDown(kode, aksi);
    }

    private void kirimTeks() {
        if (tujuan.isAttachedToWindow())
            tujuan.evaluateJavascript("window.isiDariAndroid?.("+JSONObject.quote(getText().toString())+")",null);
    }

    void isi(String teks) {
        if (teks.contentEquals(getText())) return;
        sinkron = true;
        setText(teks);
        setSelection(length());
        sinkron = false;
    }

    void letak(int x, int y, int lebar, int tinggi, int huruf, boolean malam, String petunjuk) {
        if (lebar<=0 || tinggi<=0 || y<0 || y+tinggi>tujuan.getHeight()) {
            if (hasFocus()) clearFocus();
            setVisibility(GONE);
            return;
        }
        FrameLayout.LayoutParams posisi = new FrameLayout.LayoutParams(lebar, tinggi, Gravity.TOP|Gravity.LEFT);
        posisi.leftMargin=x;
        posisi.topMargin=y;
        setLayoutParams(posisi);
        latar=malam ? 0xff282520 : Color.WHITE;
        if(hasFocus())setBackgroundColor(latar);
        setTextColor(malam ? Color.WHITE : 0xff282520);
        setHintTextColor(malam ? 0xffccc6bb : 0xff716c65);
        setHint(petunjuk);
        setTextSize(android.util.TypedValue.COMPLEX_UNIT_PX,huruf);
        setVisibility(VISIBLE);
    }
}
