package com.lumenfall.app;

import android.Manifest;
import android.app.AlarmManager;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import java.util.Calendar;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

// Only the next event per category is scheduled, with fixed local text.
@CapacitorPlugin(name = "JourneyReminders", permissions = {
    @Permission(alias = "notify", strings = { Manifest.permission.POST_NOTIFICATIONS })
})
public class JourneyReminders extends Plugin {
    private static final String CHANNEL = "journey";
    private static final String[] KEYS = {"trip", "lab", "boss", "scout", "moon"};
    private static final String[] TEXT = {
        "An expedition has returned. Collect its reward in Adventures.",
        "Check the progress of your Lab research.",
        "A new Daily Boss is waiting in Adventures.",
        "Your scout is waiting in My journey. There is no deadline.",
        "Moon crossing is open for 48 hours. Win a regular Adventure battle to earn a seasonal keepsake."
    };

    private static SharedPreferences prefs(Context context) {
        return context.getSharedPreferences("journey-reminders", Context.MODE_PRIVATE);
    }

    private static boolean allowed(Context c) {
        if (!NotificationManagerCompat.from(c).areNotificationsEnabled()) return false;
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel channel = c.getSystemService(NotificationManager.class).getNotificationChannel(CHANNEL);
            if (channel != null && channel.getImportance() == NotificationManager.IMPORTANCE_NONE) return false;
        }
        return true;
    }

    private void report(PluginCall call, boolean denied) {
        JSObject out = new JSObject();
        boolean any = false;
        for (String key : KEYS) {
            boolean on = prefs(getContext()).getBoolean(key, false);
            any |= on;
            out.put(key, on);
        }
        out.put("blocked", denied || (any && !allowed(getContext())));
        call.resolve(out);
    }

    @PluginMethod
    public void choose(PluginCall call) {
        if (!java.util.Arrays.asList(KEYS).contains(call.getString("key"))) {
            call.reject("Unknown reminder");
            return;
        }
        if (Boolean.TRUE.equals(call.getBoolean("enabled")) && Build.VERSION.SDK_INT >= 33 &&
                getPermissionState("notify") != PermissionState.GRANTED) {
            requestPermissionForAlias("notify", call, "permissionResult");
            return;
        }
        permissionResult(call);
    }

    @PermissionCallback
    private void permissionResult(PluginCall call) {
        boolean enable = Boolean.TRUE.equals(call.getBoolean("enabled"));
        boolean denied = enable && !allowed(getContext());
        prefs(getContext()).edit().putBoolean(call.getString("key"), enable && !denied).apply();
        cancelAll();
        report(call, denied);
    }

    private static PendingIntent alarm(Context c, int i, long at) {
        Intent intent = new Intent(c, Receiver.class).putExtra("index", i).putExtra("at", at);
        return PendingIntent.getBroadcast(c, 2520 + i, intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private void cancelAll() {
        Context c = getContext();
        AlarmManager alarms = (AlarmManager)c.getSystemService(Context.ALARM_SERVICE);
        for (int i = 0; i < KEYS.length; i++) {
            prefs(c).edit().remove("at-" + KEYS[i]).apply();
            alarms.cancel(alarm(c, i, 0));
            NotificationManagerCompat.from(c).cancel(2520 + i);
        }
    }

    @PluginMethod
    public void resume(PluginCall call) {
        cancelAll();
        report(call, false);
    }

    // Recheck local time on delivery as Android can defer an inexact alarm.
    static long afterQuiet(long at, int start, int end) {
        if (start < 0 || end < 0 || start > 23 || end > 23 || start == end) return at;
        Calendar c = Calendar.getInstance();
        c.setTimeInMillis(at);
        int hour = c.get(Calendar.HOUR_OF_DAY);
        boolean quiet = start < end ? hour >= start && hour < end : hour >= start || hour < end;
        if (!quiet) return at;
        if (hour >= end) c.add(Calendar.DATE, 1);
        c.set(Calendar.HOUR_OF_DAY, end);
        c.set(Calendar.MINUTE, 0);
        c.set(Calendar.SECOND, 0);
        c.set(Calendar.MILLISECOND, 0);
        return c.getTimeInMillis();
    }

    private static void enqueue(Context c, int i, long at) {
        AlarmManager alarms = (AlarmManager)c.getSystemService(Context.ALARM_SERVICE);
        prefs(c).edit().putLong("at-" + KEYS[i], at).apply();
        if (Build.VERSION.SDK_INT >= 23)
            alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, alarm(c, i, at));
        else alarms.set(AlarmManager.RTC_WAKEUP, at, alarm(c, i, at));
    }

    @PluginMethod
    public void schedule(PluginCall call) {
        Context c = getContext();
        cancelAll();
        if (allowed(c)) {
            if (Build.VERSION.SDK_INT >= 26) {
                c.getSystemService(NotificationManager.class).createNotificationChannel(
                    new NotificationChannel(CHANNEL, "Adventure and Lab reminders", NotificationManager.IMPORTANCE_DEFAULT));
            }
            int start = call.getInt("quietStart", -1);
            int end = call.getInt("quietEnd", -1);
            prefs(c).edit().putInt("quietStart", start).putInt("quietEnd", end).apply();
            long now = System.currentTimeMillis();
            for (int i = 0; i < KEYS.length; i++) {
                String key = KEYS[i];
                Long at = call.getLong(key);
                if (!prefs(c).getBoolean(key, false) || at == null || at <= now) continue;
                enqueue(c, i, afterQuiet(at, start, end));
            }
        }
        call.resolve();
    }

    public static class Receiver extends BroadcastReceiver {
        @Override public void onReceive(Context c, Intent intent) {
            int i = intent.getIntExtra("index", -1);
            long at = intent.getLongExtra("at", 0);
            if (i < 0 || i >= KEYS.length || at <= 0 || System.currentTimeMillis() < at) return;
            SharedPreferences p = prefs(c);
            if (!p.getBoolean(KEYS[i], false) || p.getLong("at-" + KEYS[i], 0) != at || !allowed(c)) return;
            long now = System.currentTimeMillis();
            long permitted = afterQuiet(now, p.getInt("quietStart", -1), p.getInt("quietEnd", -1));
            if (permitted > now) {
                enqueue(c, i, permitted);
                return;
            }
            p.edit().remove("at-" + KEYS[i]).apply();
            Intent open = new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
            PendingIntent tap = PendingIntent.getActivity(c, 2520 + i, open,
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            try {
                NotificationManagerCompat.from(c).notify(2520 + i, new NotificationCompat.Builder(c, CHANNEL)
                    .setSmallIcon(R.drawable.ic_journey).setContentTitle("Lumenfall")
                    .setContentText(TEXT[i]).setStyle(new NotificationCompat.BigTextStyle().bigText(TEXT[i]))
                    .setContentIntent(tap).setAutoCancel(true).build());
            } catch (SecurityException revoked) {
                // Permission was revoked between the permission check and delivery.
            }
        }
    }
}
