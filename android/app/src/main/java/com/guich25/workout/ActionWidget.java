package com.guich25.workout;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.net.Uri;
import android.util.Log;
import android.view.View;
import android.widget.RemoteViews;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.TextStyle;
import java.util.Locale;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Prochaine action sur l'écran d'accueil. Lit la liste préparée par la page web, sans ouvrir l'application. */
public class ActionWidget extends AppWidgetProvider {

    /** Une action reste « maintenant » pendant 90 minutes, comme sur l'écran du jour. */
    private static final long RETARD = 90 * 60 * 1000L;

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        dessiner(c);
    }

    static void dessiner(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        if (m == null) return;
        int[] ids = m.getAppWidgetIds(new ComponentName(c, ActionWidget.class));
        if (ids.length == 0) return;
        try {
            m.updateAppWidget(ids, vue(c));
        } catch (JSONException e) {
            Log.e("Workout", "Widget", e);
        }
    }

    private static RemoteViews vue(Context c) throws JSONException {
        long now = System.currentTimeMillis();
        JSONArray l = Alarmes.lire(c, "jour");
        JSONObject passe = null, futur = null;
        for (int i = 0; i < l.length(); i++) {
            JSONObject o = l.getJSONObject(i);
            long at = o.getLong("at");
            if (at <= now && at > now - RETARD && (passe == null || at >= passe.getLong("at"))) passe = o;
            if (at > now && (futur == null || at < futur.getLong("at"))) futur = o;
        }
        JSONObject r = passe != null ? passe : futur;
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_action);
        if (r == null) {
            v.setTextViewText(R.id.w_quand, c.getString(R.string.widget));
            v.setTextViewText(R.id.w_titre, c.getString(R.string.app_name));
            v.setTextViewText(R.id.w_corps, c.getString(R.string.widget_vide));
            v.setViewVisibility(R.id.w_boutons, View.GONE);
            v.setOnClickPendingIntent(R.id.w_fond, Alarmes.ouvrir(c, new JSONObject().put("id", 0), "tap"));
            return v;
        }
        v.setTextViewText(R.id.w_quand, quand(r.getLong("at"), now));
        v.setTextViewText(R.id.w_titre, r.getString("titre"));
        v.setTextViewText(R.id.w_corps, r.getString("corps"));
        v.setOnClickPendingIntent(R.id.w_fond, Alarmes.ouvrir(c, r, "tap"));
        String actes = r.optJSONArray("actes") + "";
        Uri u = Uri.parse("workout://widget");
        boolean go = actes.contains("\"go\""), fait = go || actes.contains("\"done\"");
        PendingIntent p = go ? Alarmes.ouvrir(c, r, "go") : Alarmes.diffuser(c, r, Alarmes.FAIT, u);
        v.setViewVisibility(R.id.w_boutons, View.VISIBLE);
        v.setViewVisibility(R.id.w_fait, fait ? View.VISIBLE : View.GONE);
        v.setTextViewText(R.id.w_fait, c.getString(go ? R.string.widget_go : R.string.widget_fait));
        v.setOnClickPendingIntent(R.id.w_fait, p);
        v.setOnClickPendingIntent(R.id.w_plus, Alarmes.diffuser(c, r, Alarmes.PLUS_TARD, u));
        return v;
    }

    private static String quand(long at, long now) {
        ZonedDateTime t = Instant.ofEpochMilli(at).atZone(ZoneId.systemDefault());
        String h = t.format(DateTimeFormatter.ofPattern("HH:mm"));
        if (at <= now) return "Maintenant, prévu à " + h;
        LocalDate j = LocalDate.now();
        if (t.toLocalDate().equals(j)) return "À " + h;
        if (t.toLocalDate().equals(j.plusDays(1))) return "Demain à " + h;
        String n = t.getDayOfWeek().getDisplayName(TextStyle.FULL, Locale.FRENCH);
        return n.substring(0, 1).toUpperCase(Locale.FRENCH) + n.substring(1) + " à " + h;
    }
}
