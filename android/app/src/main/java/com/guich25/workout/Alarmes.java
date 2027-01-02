package com.guich25.workout;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.service.notification.StatusBarNotification;
import java.time.Instant;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Rappels gardés hors de la page web : une action cochée depuis une notification est mise en file sans ouvrir l'application,
 * qui la reprend à sa prochaine ouverture.
 */
final class Alarmes {

    static final String AFFICHER = "com.guich25.workout.AFFICHER", FAIT = "com.guich25.workout.FAIT", PLUS_TARD = "com.guich25.workout.PLUS_TARD";
    static final String CANAL = "planning", EXTRA = "rappel", ACTE = "acte";
    static final long DEMI_HEURE = 30 * 60 * 1000L;

    private Alarmes() {}

    static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("rappels", Context.MODE_PRIVATE);
    }

    static JSONArray lire(Context c, String cle) {
        try {
            return new JSONArray(prefs(c).getString(cle, "[]"));
        } catch (JSONException e) {
            return new JSONArray();
        }
    }

    /** Remplace toutes les alarmes par cette liste. */
    static synchronized void remplacer(Context c, JSONArray liste) throws JSONException {
        JSONArray avant = lire(c, "liste");
        for (int i = 0; i < avant.length(); i++) manager(c).cancel(intention(c, avant.getJSONObject(i)));
        prefs(c).edit().putString("liste", liste.toString()).commit();
        poser(c);
    }

    /** Programme ce qui est encore à venir : utilisé aussi après un redémarrage ou une mise à jour. */
    static synchronized void poser(Context c) throws JSONException {
        JSONArray l = lire(c, "liste");
        long now = System.currentTimeMillis();
        for (int i = 0; i < l.length(); i++) if (l.getJSONObject(i).getLong("at") > now) poser(c, l.getJSONObject(i));
    }

    private static void poser(Context c, JSONObject r) throws JSONException {
        AlarmManager m = manager(c);
        // Sans l'autorisation d'heure exacte, Android choisit un moment proche.
        if (Build.VERSION.SDK_INT < 31 || m.canScheduleExactAlarms()) m.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, r.getLong("at"), intention(c, r));
        else m.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, r.getLong("at"), intention(c, r));
    }

    static void afficher(Context c, JSONObject r) throws JSONException {
        int id = r.getInt("id");
        Notification.Builder b = new Notification.Builder(c, CANAL)
            .setSmallIcon(R.drawable.ic_stat_workout)
            .setColor(Color.parseColor("#D5380F"))
            .setContentTitle(r.getString("titre"))
            .setContentText(r.getString("corps"))
            .setStyle(new Notification.BigTextStyle().bigText(r.getString("corps")))
            .setCategory(Notification.CATEGORY_REMINDER)
            .setAutoCancel(true)
            .setContentIntent(ouvrir(c, r, "tap"));
        JSONArray a = r.optJSONArray("actes");
        for (int i = 0; a != null && i < a.length(); i++) {
            switch (a.getString(i)) {
                case "go" -> b.addAction(bouton("Commencer", ouvrir(c, r, "go")));
                case "done" -> b.addAction(bouton("C’est fait", diffuser(c, r, FAIT)));
                case "later" -> b.addAction(bouton("Dans 30 min", diffuser(c, r, PLUS_TARD)));
                default -> { }
            }
        }
        c.getSystemService(NotificationManager.class).notify(id, b.build());
    }

    /** Actions des prochains jours, montrées par le widget. */
    static synchronized void jour(Context c, JSONArray l) {
        prefs(c).edit().putString("jour", l.toString()).commit();
    }

    /**
     * Heure d'une action reportée : 30 minutes après l'heure prévue si elle est à venir, sinon après le geste.
     * Elle reste dans sa journée, à 23 h 55 au plus tard, sauf si cette heure est déjà passée.
     */
    static long report(long now, long at, ZoneId zone) {
        long base = Math.max(now, at), plus = base + DEMI_HEURE;
        long fin = Instant.ofEpochMilli(base).atZone(zone).with(LocalTime.of(23, 55)).toInstant().toEpochMilli();
        return fin > now ? Math.min(plus, fin) : plus;
    }

    /**
     * Actions qu'un rappel doit encore annoncer après un geste. Un rappel en regroupe plusieurs, le widget n'en montre qu'une.
     * Un rappel d'une seule action se reconnaît à son numéro : les pauses d'une journée ont toutes le même nom.
     */
    static List<String> restants(int id, List<String> ids, int geste, List<String> traites) {
        if (id != geste && ids.size() == 1) return ids;
        List<String> n = new ArrayList<>(ids);
        n.removeAll(traites);
        return n;
    }

    /** Actions d'un rappel, ou liste vide s'il n'en porte pas (récap, glucides). */
    private static List<String> ids(JSONObject r) {
        JSONObject x = r.optJSONObject("extra");
        JSONArray a = x == null ? null : x.optJSONArray("ids");
        List<String> n = new ArrayList<>();
        for (int i = 0; a != null && i < a.length(); i++) n.add(a.optString(i));
        return n;
    }

    private static String date(JSONObject r) {
        JSONObject x = r.optJSONObject("extra");
        return x == null ? "" : x.optString("d");
    }

    /** Le même rappel sans les actions déjà traitées, avec les textes et le numéro de celles qui restent : voir build() dans www/native.js. */
    static JSONObject reduire(JSONObject r, List<String> reste, JSONArray jour) throws JSONException {
        List<JSONObject> l = new ArrayList<>();
        for (int i = 0; i < jour.length(); i++) {
            JSONObject o = jour.getJSONObject(i);
            if (!date(o).equals(date(r)) || !reste.contains(o.getJSONObject("extra").optString("id"))) continue;
            if (o.getInt("id") == r.getInt("id")) l.add(0, o);   // l'action principale reste devant
            else l.add(o);
        }
        if (l.isEmpty()) return r;
        JSONObject tete = l.get(0);
        List<String> aussi = new ArrayList<>();
        for (JSONObject o : l.subList(1, l.size())) aussi.add(o.getString("titre").toLowerCase(Locale.FRENCH));
        JSONArray actes = new JSONArray();
        if ((tete.optJSONArray("actes") + "").contains("\"go\"")) actes.put("go");
        if (!reste.equals(List.of("kg"))) actes.put("done");   // un poids se saisit, il ne se coche pas
        return new JSONObject(tete.toString())
            .put("corps", tete.getString("corps") + (aussi.isEmpty() ? "" : ". Et aussi : " + String.join(", ", aussi)))
            .put("actes", actes.put("later"))
            .put("extra", new JSONObject(tete.getJSONObject("extra").toString()).put("ids", new JSONArray(reste)))
            .put("at", r.getLong("at"));
    }

    /** Met l'action en file pour la page web et range la notification. */
    static synchronized void noter(Context c, JSONObject r, String acte) throws JSONException {
        long now = System.currentTimeMillis(), at = report(now, r.optLong("at"), ZoneId.systemDefault());
        int id = r.getInt("id");
        JSONArray file = lire(c, "file");
        JSONObject geste = new JSONObject().put("acte", acte).put("quand", now).put("extra", r.optJSONObject("extra"));
        if (acte.equals("later")) geste.put("at", at);
        file.put(geste);
        JSONArray l = lire(c, "liste"), n = new JSONArray();
        List<Integer> affiches = new ArrayList<>();
        for (StatusBarNotification s : c.getSystemService(NotificationManager.class).getActiveNotifications()) affiches.add(s.getId());
        retirer(c, r);
        for (int i = 0; i < l.length(); i++) {
            JSONObject e = l.getJSONObject(i);
            List<String> avant = ids(e), reste = date(e).equals(date(r)) ? restants(e.getInt("id"), avant, id, ids(r)) : avant;
            if (e.getInt("id") != id && reste.size() == avant.size()) {
                n.put(e);
                continue;
            }
            retirer(c, e);
            if (reste.isEmpty()) continue;
            JSONObject reduit = reduire(e, reste, lire(c, "jour"));
            n.put(reduit);
            if (e.getLong("at") > now) poser(c, reduit);
            else if (affiches.contains(e.getInt("id"))) afficher(c, reduit);
        }
        if (acte.equals("later")) {
            JSONObject plus = new JSONObject(r.toString()).put("at", at);
            n.put(plus);
            poser(c, plus);
        }
        prefs(c).edit().putString("file", file.toString()).putString("liste", n.toString()).putString("jour", suite(c, r, acte, at).toString()).commit();
    }

    /** Annule l'alarme d'un rappel et range sa notification. */
    private static void retirer(Context c, JSONObject r) throws JSONException {
        manager(c).cancel(intention(c, r));
        c.getSystemService(NotificationManager.class).cancel(r.getInt("id"));
    }

    /** Liste du widget après une action : faite, elle disparaît ; reportée, elle revient à l'heure du report. */
    private static JSONArray suite(Context c, JSONObject r, String acte, long at) throws JSONException {
        JSONArray l = lire(c, "jour"), n = new JSONArray();
        JSONObject e = r.optJSONObject("extra");
        String ids = e == null ? "" : e.optJSONArray("ids") + "", d = e == null ? "" : e.optString("d");
        for (int i = 0; i < l.length(); i++) {
            JSONObject o = l.getJSONObject(i), x = o.getJSONObject("extra");
            if (!x.optString("d").equals(d) || !ids.contains("\"" + x.optString("id") + "\"")) n.put(o);
            else if (acte.equals("later")) n.put(o.put("at", at));
        }
        return n;
    }

    static synchronized JSONArray vider(Context c) {
        JSONArray f = lire(c, "file");
        prefs(c).edit().remove("file").commit();
        return f;
    }

    private static Notification.Action bouton(String t, PendingIntent p) {
        return new Notification.Action.Builder(null, t, p).build();
    }

    private static Uri uri(JSONObject r) throws JSONException {
        return Uri.parse("workout://rappel/" + r.getInt("id"));
    }

    private static PendingIntent diffuser(Context c, JSONObject r, String action) throws JSONException {
        return diffuser(c, r, action, uri(r));
    }

    /** Le widget a sa propre adresse : il ne remplace pas les boutons d'une notification du même numéro. */
    static PendingIntent diffuser(Context c, JSONObject r, String action, Uri u) throws JSONException {
        Intent i = new Intent(c, RappelReceiver.class).setAction(action).setData(u).putExtra(EXTRA, r.toString());
        return PendingIntent.getBroadcast(c, 0, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static PendingIntent intention(Context c, JSONObject r) throws JSONException {
        return diffuser(c, r, AFFICHER);
    }

    static PendingIntent ouvrir(Context c, JSONObject r, String acte) throws JSONException {
        Intent i = new Intent(c, MainActivity.class)
            .setAction("com.guich25.workout.OUVRIR." + acte)
            .setData(uri(r))
            .setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP)
            .putExtra(EXTRA, r.toString())
            .putExtra(ACTE, acte);
        return PendingIntent.getActivity(c, 0, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static AlarmManager manager(Context c) {
        return c.getSystemService(AlarmManager.class);
    }
}
