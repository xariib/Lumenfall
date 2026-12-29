package com.lumenfall.app;

import java.util.function.Consumer;

abstract class OnBackPressedCallback {
    boolean enabled;
    OnBackPressedCallback(boolean value) { enabled = value; }
    void setEnabled(boolean value) { enabled = value; }
    abstract void handleOnBackPressed();
}

class OnBackPressedDispatcher {
    OnBackPressedCallback handler;
    int exits;
    void addCallback(BridgeActivity owner, OnBackPressedCallback callback) { handler = callback; }
    void onBackPressed() {
        if (handler.enabled) handler.handleOnBackPressed();
        else exits++;
    }
}

class WebView {
    Consumer<String> callback;
    void evaluateJavascript(String expression, Consumer<String> done) {
        assert callback == null : "Back must wait for the previous press";
        assert expression.contains("window.lumenfallHandleBack() : null");
        callback = done;
    }
    void reply(String value) {
        Consumer<String> done = callback;
        callback = null;
        done.accept(value);
    }
}

class BridgeActivity {
    final WebView page = new WebView();
    final OnBackPressedDispatcher dispatcher = new OnBackPressedDispatcher();
    boolean active = true;
    BridgeActivity getBridge() { return this; }
    WebView getWebView() { return page; }
    OnBackPressedDispatcher getOnBackPressedDispatcher() { return dispatcher; }
    boolean isFinishing() { return false; }
    boolean isDestroyed() { return false; }
    boolean hasWindowFocus() { return active; }
}

public class GameBackNavigationTest {
    public static void main(String[] args) {
        BridgeActivity game = new BridgeActivity();
        GameBackNavigation.install(game);
        OnBackPressedDispatcher back = game.dispatcher;
        for (String missing : new String[]{null, "null", "undefined", "\"false\""}) {
            back.onBackPressed();
            game.page.reply(missing);
            assert back.exits == 0;
        }
        back.onBackPressed();
        back.onBackPressed();
        back.onBackPressed();
        game.page.reply("true");
        game.page.reply("true");
        assert back.exits == 0;
        game.page.reply("false");
        assert back.exits == 1 && back.handler.enabled && game.page.callback == null;
        back.onBackPressed();
        back.onBackPressed();
        game.active = false;
        game.page.reply("false");
        assert back.exits == 1 && game.page.callback == null;
        game.active = true;
        back.onBackPressed();
        game.page.reply("true");
        assert back.exits == 1 && game.page.callback == null;
        System.out.println("PASS serialized Android Back and explicit main menu exit");
    }
}
