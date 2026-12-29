package com.lumenfall.app;

import android.webkit.WebView;
import androidx.activity.OnBackPressedCallback;
import androidx.activity.OnBackPressedDispatcher;
import com.getcapacitor.BridgeActivity;

final class GameBackNavigation extends OnBackPressedCallback {
    private final BridgeActivity activity;
    private final OnBackPressedDispatcher dispatcher;
    private int presses;

    static void install(BridgeActivity activity) {
        if (activity.getBridge() == null) return;
        GameBackNavigation callback = new GameBackNavigation(activity);
        callback.dispatcher.addCallback(activity, callback);
    }

    private GameBackNavigation(BridgeActivity activity) {
        super(true);
        this.activity = activity;
        dispatcher = activity.getOnBackPressedDispatcher();
    }

    @Override public void handleOnBackPressed() {
        // Wait for each UI change before asking about the next press.
        if (++presses == 1) dispatchNext();
    }

    private void dispatchNext() {
        WebView page = activity.getBridge().getWebView();
        if (page == null) {
            presses = 0;
            return;
        }
        page.evaluateJavascript("typeof window.lumenfallHandleBack === 'function' ? window.lumenfallHandleBack() : null", result -> {
            if (activity.isFinishing() || activity.isDestroyed() || !activity.hasWindowFocus()) {
                presses = 0;
                return;
            }
            // Only an explicit false from a ready main menu permits leaving.
            if (!"false".equals(result)) {
                if ("true".equals(result) && --presses > 0) dispatchNext();
                else presses = 0;
                return;
            }
            presses = 0;
            // Let the original Android task behavior handle Back at the game root.
            setEnabled(false);
            try {
                dispatcher.onBackPressed();
            } finally {
                setEnabled(true);
            }
        });
    }
}
