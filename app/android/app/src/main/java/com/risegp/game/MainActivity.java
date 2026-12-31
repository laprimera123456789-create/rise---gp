package com.risegp.game;

import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.view.WindowManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.WebViewListener;

public class MainActivity extends BridgeActivity {

    // Cuándo se cerró el motor gráfico por última vez (sobrevive a recrear la pantalla).
    private static long ultimaCaida = 0;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(RisePlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        // La pantalla no se apaga sola mientras el juego está adelante.
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        // Dibuja también al costado del notch; el juego ya deja el margen con env(safe-area-inset-*).
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            WindowManager.LayoutParams lp = getWindow().getAttributes();
            lp.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(lp);
        }
        ocultarBarras();
        if (getBridge() != null) getBridge().addWebViewListener(new WebViewListener() {
            // Con poca memoria, Android puede cerrar el proceso que dibuja el juego. Sin esto se cierra la app entera;
            // así el juego se vuelve a cargar solo, con el progreso guardado. Si pasa dos veces seguidas, se sale sin insistir.
            @Override
            public boolean onRenderProcessGone(WebView webView, RenderProcessGoneDetail detail) {
                long ahora = SystemClock.elapsedRealtime();
                boolean seguida = ultimaCaida > 0 && ahora - ultimaCaida < 30000;
                ultimaCaida = ahora;
                if (isFinishing() || isDestroyed()) return true;
                if (seguida) finish(); else recreate();
                return true;
            }
        });
    }

    // Al volver de otra app, de una notificación o del teclado, Android vuelve a mostrar las barras: se esconden de nuevo.
    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) ocultarBarras();
    }

    private void ocultarBarras() {
        WindowInsetsControllerCompat c = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        c.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        c.hide(WindowInsetsCompat.Type.systemBars());
    }
}
