package com.guich25.workout;

import java.util.ArrayList;
import java.util.List;

/**
 * Calcul d'une sortie à partir des positions du téléphone : distance, temps actif, temps au kilomètre et étapes.
 * Rejouer les mêmes événements donne le même résultat, ce qui permet de reprendre une sortie interrompue.
 */
final class Trajet {

    /** Au-delà, la position est trop imprécise pour compter. */
    static final float PRECISION = 30;
    /** Distance minimale entre deux points, en mètres, et vitesse sous laquelle on est à l'arrêt, en mètres par seconde. */
    private static final double PAS = 8, ARRET = .4, ALLURE = 3;
    private static final int REJETS = 5;

    /** Un point par position gardée : temps actif en secondes, latitude, longitude, distance en mètres. */
    final List<double[]> points = new ArrayList<>();
    /** Temps actif, en millisecondes, au passage de chaque kilomètre. */
    final List<Long> km = new ArrayList<>();
    double distance;
    private final double vmax;
    private final long debut;
    private final int[] etapes;
    /** Distance parcourue à la fin de chaque étape terminée. */
    final List<Double> bornes = new ArrayList<>();
    private long pauses, enPause = -1, dernier, vu;
    private double lat, lon, flat, flon, variance;
    private boolean ancre;
    private int rejets;

    /** vmax en mètres par seconde ; etapes : durées en secondes, vide pour une sortie libre. */
    Trajet(long debut, double vmax, int[] etapes) {
        this.debut = debut;
        this.vmax = vmax;
        this.etapes = etapes;
    }

    boolean pause() {
        return enPause >= 0;
    }

    void pause(long t) {
        if (enPause < 0) enPause = t;
    }

    /** Le chemin fait pendant la pause ne compte pas : la position suivante sert de nouveau départ. */
    void reprendre(long t) {
        if (enPause < 0) return;
        pauses += Math.max(0, t - enPause);
        enPause = -1;
        ancre = false;
    }

    long actif(long t) {
        return Math.max(0, (enPause >= 0 ? enPause : t) - debut - pauses);
    }

    /** Étape en cours, ou nombre d'étapes quand tout est fini. */
    int etape(long t) {
        long s = actif(t) / 1000;
        int i = 0;
        while (i < etapes.length && s >= etapes[i]) s -= etapes[i++];
        while (bornes.size() < i) bornes.add(distance);
        return i;
    }

    /** Secondes restantes dans l'étape en cours. */
    long reste(long t) {
        long s = actif(t) / 1000;
        for (int e : etapes) {
            if (s < e) return e - s;
            s -= e;
        }
        return 0;
    }

    /** vitesse : celle que donne le GPS, ou un nombre négatif s'il n'en donne pas. Renvoie vrai si la distance avance. */
    boolean ajouter(long t, double la, double lo, float precision, float vitesse) {
        if (enPause >= 0 || precision > PRECISION) return false;
        etape(t);
        double r = Math.max(3, precision);
        if (!ancre) return ancrer(t, la, lo, r);
        double s = Math.max(.001, (t - vu) / 1000.0);
        if ((metres(flat, flon, la, lo) - r) / s > vmax) {
            // Un saut isolé est une erreur ; plusieurs de suite veulent dire que l'ancienne position était fausse.
            if (++rejets >= REJETS) ancrer(t, la, lo, r);
            return false;
        }
        // Filtre de Kalman : plus la position est imprécise, moins elle déplace l'estimation.
        rejets = 0;
        vu = t;
        variance += s * ALLURE * ALLURE;
        double k = variance / (variance + r * r);
        flat += k * (la - flat);
        flon += k * (lo - flon);
        variance *= 1 - k;
        // À l'arrêt, la position flotte de quelques mètres.
        double d = metres(lat, lon, flat, flon);
        if (d < PAS || vitesse >= 0 && vitesse < ARRET) return false;
        long a = actif(dernier), b = actif(t);
        double avant = distance;
        distance += d;
        while (distance >= (km.size() + 1) * 1000.0) km.add(a + Math.round((b - a) * ((km.size() + 1) * 1000.0 - avant) / d));
        poser(t);
        return true;
    }

    private boolean ancrer(long t, double la, double lo, double r) {
        ancre = true;
        rejets = 0;
        vu = t;
        flat = la;
        flon = lo;
        variance = r * r;
        poser(t);
        return false;
    }

    private void poser(long t) {
        dernier = t;
        lat = flat;
        lon = flon;
        points.add(new double[] { actif(t) / 1000.0, lat, lon, distance });
    }

    static double metres(double a, double b, double c, double d) {
        double p = Math.toRadians(c - a), q = Math.toRadians(d - b);
        double h = Math.pow(Math.sin(p / 2), 2) + Math.cos(Math.toRadians(a)) * Math.cos(Math.toRadians(c)) * Math.pow(Math.sin(q / 2), 2);
        return 2 * 6371008.8 * Math.asin(Math.min(1, Math.sqrt(h)));
    }
}
