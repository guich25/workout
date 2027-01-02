package com.guich25.workout;

import android.app.Application;
import android.content.Context;
import android.os.Build;
import java.io.File;
import java.io.PrintWriter;

/** Garde la panne qui ferme l'application, écran éteint compris. La page la reprend à l'ouverture suivante (www/journal.js). */
public class Journal extends Application {

    private static final int MAX = 10;

    static File dossier(Context c) {
        return new File(c.getFilesDir(), "pannes");
    }

    @Override
    public void onCreate() {
        super.onCreate();
        Thread.UncaughtExceptionHandler android = Thread.getDefaultUncaughtExceptionHandler();
        String version = "Workout " + BuildConfig.VERSION_NAME + ", Android " + Build.VERSION.RELEASE + ", " + Build.MANUFACTURER + " " + Build.MODEL;
        Thread.setDefaultUncaughtExceptionHandler((fil, e) -> {
            noter(dossier(this), version, System.currentTimeMillis(), e);
            if (android != null) android.uncaughtException(fil, e);
        });
    }

    static void noter(File dossier, String entete, long quand, Throwable e) {
        try {
            dossier.mkdirs();
            String[] deja = dossier.list();
            if (deja == null || deja.length >= MAX) return;
            try (PrintWriter o = new PrintWriter(new File(dossier, String.valueOf(quand)), "UTF-8")) {
                o.println(entete);
                e.printStackTrace(o);
            }
        } catch (Throwable autre) {
            // L'application se ferme déjà : Android doit recevoir la première erreur, pas celle-ci.
        }
    }
}
