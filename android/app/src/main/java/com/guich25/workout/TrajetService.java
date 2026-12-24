package com.guich25.workout;

import android.annotation.SuppressLint;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.graphics.Color;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.Locale;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Sortie en cours, écran éteint compris. Chaque événement est écrit dans un fichier privé : si Android arrête l'application,
 * la sortie se reprend là où elle en était. Le fichier est effacé une fois la sortie enregistrée ou abandonnée.
 */
public class TrajetService extends Service implements LocationListener {

    private static final String CANAL = "sortie";
    private static final int ID = 99999910;
    private static TrajetService actif;
    private static Trajet trajet;
    private static JSONObject reglages;
    private static long signal, fin, dernierEvenement;
    private static float precision = -1;

    private final Handler horloge = new Handler(Looper.getMainLooper());
    private Parole parole;
    private PowerManager.WakeLock eveil;
    private int etape = -1, kmDits;
    private boolean butDit;

    /* ---------- Commandes venues de la page ---------- */

    static File fichier(Context c) {
        return new File(c.getFilesDir(), "sortie.csv");
    }

    /** Nouvelle sortie. reglages : nom, vmax, voix, etapes [{s, dit}], but {m} ou {s}. */
    static void nouvelle(Context c, JSONObject r) throws JSONException {
        long t = System.currentTimeMillis();
        fichier(c).delete();
        creer(t, r);
        ecrire(c, "D," + t + "," + r);
    }

    static boolean encours() {
        return trajet != null && fin == 0;
    }

    static boolean vivante() {
        return actif != null;
    }

    static void pause(Context c) {
        if (!encours() || trajet.pause()) return;
        long t = System.currentTimeMillis();
        trajet.pause(t);
        ecrire(c, "P," + t);
        if (actif != null) actif.afficher();
    }

    static void reprendre(Context c) {
        if (!encours() || !trajet.pause()) return;
        long t = System.currentTimeMillis();
        trajet.reprendre(t);
        ecrire(c, "R," + t);
        if (actif != null) actif.afficher();
    }

    static void terminer(Context c) {
        if (trajet != null && fin == 0) {
            fin = System.currentTimeMillis();
            trajet.etape(fin);
            ecrire(c, "F," + fin);
        }
        c.stopService(new Intent(c, TrajetService.class));
    }

    static void oublier(Context c) {
        c.stopService(new Intent(c, TrajetService.class));
        trajet = null;
        reglages = null;
        fichier(c).delete();
    }

    /** État complet, avec les points à partir du rang demandé. */
    static JSONObject etat(Context c, int depuis) throws JSONException {
        if (trajet == null) relire(c);
        JSONObject o = new JSONObject();
        if (trajet == null) return o.put("en", "rien");
        long t = fin > 0 ? fin : System.currentTimeMillis();
        JSONArray p = new JSONArray(), k = new JSONArray(), b = new JSONArray();
        for (int i = Math.max(0, depuis); i < trajet.points.size(); i++) {
            JSONArray q = new JSONArray();
            for (double v : trajet.points.get(i)) q.put(v);
            p.put(q);
        }
        for (long v : trajet.km) k.put(v / 1000.0);
        int e = trajet.etape(t);
        for (double v : trajet.bornes) b.put(v);
        return o.put("en", fin > 0 ? "fini" : trajet.pause() ? "pause" : "cours")
            .put("vivante", actif != null).put("reglages", reglages).put("distance", trajet.distance).put("actif", trajet.actif(t) / 1000.0)
            .put("km", k).put("points", p).put("total", trajet.points.size()).put("etape", e).put("reste", trajet.reste(t)).put("bornes", b)
            .put("precision", precision).put("signal", signal == 0 ? -1 : (System.currentTimeMillis() - signal) / 1000.0);
    }

    private static void creer(long t, JSONObject r) throws JSONException {
        JSONArray e = r.optJSONArray("etapes");
        int[] s = new int[e == null ? 0 : e.length()];
        for (int i = 0; i < s.length; i++) s[i] = e.getJSONObject(i).getInt("s");
        reglages = r;
        trajet = new Trajet(t, r.optDouble("vmax", 12), s);
        fin = signal = 0;
        precision = -1;
        dernierEvenement = t;
    }

    /** L'application a été arrêtée pendant une sortie : on la rejoue, et le temps d'absence devient une pause. */
    private static void relire(Context c) {
        File f = fichier(c);
        if (!f.exists()) return;
        try {
            for (String l : Files.readAllLines(f.toPath(), StandardCharsets.UTF_8)) {
                String[] q = l.split(",", l.startsWith("D") ? 3 : 6);
                if (q.length < 2) continue;
                long t = Long.parseLong(q[1]);
                switch (q[0]) {
                    case "D" -> creer(t, new JSONObject(q[2]));
                    case "L" -> trajet.ajouter(t, Double.parseDouble(q[2]), Double.parseDouble(q[3]), Float.parseFloat(q[4]), Float.parseFloat(q[5]));
                    case "P" -> trajet.pause(t);
                    case "R" -> trajet.reprendre(t);
                    case "F" -> fin = t;
                    default -> { }
                }
                dernierEvenement = t;
            }
        } catch (IOException | JSONException | RuntimeException e) {
            // Dernière ligne coupée par l'arrêt : ce qui précède reste valable.
        }
        if (trajet != null && fin == 0 && !trajet.pause()) {
            trajet.pause(dernierEvenement);
            ecrire(c, "P," + dernierEvenement);
        }
    }

    private static void ecrire(Context c, String l) {
        try (FileOutputStream o = new FileOutputStream(fichier(c), true)) {
            o.write((l + "\n").getBytes(StandardCharsets.UTF_8));
        } catch (IOException e) {
            // Sans place libre, la sortie continue en mémoire.
        }
    }

    /* ---------- Service ---------- */

    @Override
    public int onStartCommand(Intent i, int drapeaux, int id) {
        if (!encours()) {
            stopSelf();
            return START_NOT_STICKY;
        }
        actif = this;
        NotificationChannel canal = new NotificationChannel(CANAL, "Sortie en cours", NotificationManager.IMPORTANCE_LOW);
        canal.setDescription("Distance et temps pendant une course ou une marche");
        getSystemService(NotificationManager.class).createNotificationChannel(canal);
        try {
            if (Build.VERSION.SDK_INT >= 29) startForeground(ID, notification(), ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION);
            else startForeground(ID, notification());
            ecouter();
        } catch (RuntimeException e) {
            // Autorisation retirée entre-temps : la sortie passe en pause et la page le voit.
            pause(this);
            stopSelf();
            return START_NOT_STICKY;
        }
        if (eveil == null) {
            eveil = getSystemService(PowerManager.class).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "workout:sortie");
            eveil.acquire(6 * 60 * 60 * 1000L);
        }
        if (parole == null && reglages.optBoolean("voix", true)) parole = new Parole(this, () -> { });
        kmDits = trajet.km.size();
        horloge.removeCallbacksAndMessages(null);
        horloge.post(this::battre);
        return START_NOT_STICKY;
    }

    @SuppressLint("MissingPermission")
    private void ecouter() {
        LocationManager m = getSystemService(LocationManager.class);
        m.removeUpdates(this);
        m.requestLocationUpdates(LocationManager.GPS_PROVIDER, 1000, 0, this, Looper.getMainLooper());
    }

    @Override
    public void onLocationChanged(Location l) {
        if (!encours()) return;
        long t = System.currentTimeMillis();
        precision = l.hasAccuracy() ? l.getAccuracy() : 0;
        signal = t;
        if (trajet.pause()) return;
        float v = l.hasSpeed() ? l.getSpeed() : -1;
        trajet.ajouter(t, l.getLatitude(), l.getLongitude(), precision, v);
        ecrire(this, String.format(Locale.ROOT, "L,%d,%.7f,%.7f,%.1f,%.2f", t, l.getLatitude(), l.getLongitude(), precision, v));
    }

    @Override
    public void onProviderDisabled(String p) {
        precision = -1;
    }

    @Override
    public void onProviderEnabled(String p) {}

    @Override
    @SuppressWarnings("deprecation")
    public void onStatusChanged(String p, int s, Bundle b) {}

    /** Une fois par seconde : étapes, kilomètres, objectif, notification. */
    private void battre() {
        if (!encours()) return;
        long t = System.currentTimeMillis();
        if (!trajet.pause()) {
            int e = trajet.etape(t);
            JSONArray l = reglages.optJSONArray("etapes");
            if (l != null && l.length() > 0 && e != etape) {
                etape = e;
                dire(e < l.length() ? l.optJSONObject(e).optString("dit") : "C’est terminé. Marche deux minutes pour récupérer.");
            }
            if (trajet.km.size() > kmDits) {
                kmDits = trajet.km.size();
                long a = trajet.km.get(kmDits - 1) - (kmDits > 1 ? trajet.km.get(kmDits - 2) : 0);
                if (l == null || l.length() == 0) dire("Kilomètre " + kmDits + ". " + duree(a / 1000) + ".");
            }
            JSONObject but = reglages.optJSONObject("but");
            if (but != null && !butDit && (but.has("m") ? trajet.distance >= but.optDouble("m") : trajet.actif(t) >= but.optLong("s") * 1000)) {
                butDit = true;
                dire("Objectif atteint.");
            }
        }
        if (t / 1000 % 5 == 0) afficher();
        horloge.postDelayed(this::battre, 1000);
    }

    private void dire(String s) {
        if (parole != null) parole.dire(s, true, 1.05f);
    }

    private static String duree(long s) {
        long m = s / 60;
        s %= 60;
        return (m > 0 ? m + (m > 1 ? " minutes " : " minute ") : "") + (s > 0 ? s + (s > 1 ? " secondes" : " seconde") : "");
    }

    private void afficher() {
        getSystemService(NotificationManager.class).notify(ID, notification());
    }

    private Notification notification() {
        long s = trajet.actif(System.currentTimeMillis()) / 1000;
        Intent i = new Intent(this, MainActivity.class).setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        String temps = String.format(Locale.FRANCE, s >= 3600 ? "%d:%02d:%02d" : "%2$d:%3$02d", s / 3600, s / 60 % 60, s % 60);
        return new Notification.Builder(this, CANAL)
            .setSmallIcon(R.drawable.ic_stat_workout)
            .setColor(Color.parseColor("#2A3BFF"))
            .setContentTitle(reglages.optString("nom", "Sortie") + (trajet.pause() ? ", en pause" : ""))
            .setContentText(String.format(Locale.FRANCE, "%.2f km, %s", trajet.distance / 1000, temps))
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .setCategory(Notification.CATEGORY_WORKOUT)
            .setContentIntent(PendingIntent.getActivity(this, 1, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE))
            .build();
    }

    @Override
    public void onDestroy() {
        horloge.removeCallbacksAndMessages(null);
        getSystemService(LocationManager.class).removeUpdates(this);
        if (parole != null) parole.fermer();
        if (eveil != null && eveil.isHeld()) eveil.release();
        actif = null;
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent i) {
        return null;
    }
}
