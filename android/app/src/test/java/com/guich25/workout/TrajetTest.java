package com.guich25.workout;

import static org.junit.Assert.assertEquals;

import org.junit.Test;

/** Parcours simulé : 3 m/s en ligne droite, une position par seconde, précise à 5 m. Un kilomètre dure donc 333,3 s. */
public class TrajetTest {

    private static final long DEBUT = 1_000_000;
    private static final double VITESSE = 3, KM = 1000 / VITESSE;
    /**
     * La distance est toujours un peu en retard sur le parcours : 3,7 m de lissage (gain du filtre stabilisé à 0,45),
     * plus moins de 9 m pas encore comptés, car un point n'est gardé que tous les 8 m, soit une position sur trois.
     */
    private static final double RETARD = 13;
    /** Le lissage retarde le passage du kilomètre de 3,7 m, soit 1,2 s. */
    private static final double RETARD_KM = 2;

    private final Trajet trajet = new Trajet(DEBUT, 12, new int[0]);

    /**
     * Position à tant de mètres du départ. Le cap suit un triangle 3-4-5 : 0,6 vers le nord, 0,8 vers l'est.
     * Un degré de latitude fait 111 195 m ; à 60° nord, un degré de longitude en fait la moitié (cos 60° = 0,5).
     */
    private void position(double seconde, double metres) {
        trajet.ajouter(instant(seconde), 60 + metres * .6 / 111_195, 5 + metres * .8 / 55_597.5, 5, (float) VITESSE);
    }

    /** Positions de chaque seconde, bornes comprises ; decalage : avance sur le parcours, en mètres. */
    private void courir(int de, int a, double decalage) {
        for (int s = de; s <= a; s++) position(s, s * VITESSE + decalage);
    }

    private static long instant(double seconde) {
        return DEBUT + Math.round(seconde * 1000);
    }

    private double passage(int kilometre) {
        return trajet.km.get(kilometre - 1) / 1000.0;
    }

    @Test
    public void sortieReguliere() {
        courir(0, 1000, 0);
        assertEquals(3000, trajet.distance, RETARD);
        assertEquals(1000, trajet.actif(instant(1000)) / 1000.0, 0);

        // Quelques mètres de plus, pour que le retard du calcul n'empêche pas de passer le troisième kilomètre.
        courir(1001, 1010, 0);
        assertEquals(3, trajet.km.size());
        for (int k = 1; k <= 3; k++) assertEquals("kilomètre " + k, k * KM, passage(k), RETARD_KM);
    }

    @Test
    public void pause() {
        // 1 500 m, cinq minutes de pause avec 200 m de marche, puis encore 1 500 m.
        courir(0, 500, 0);
        trajet.pause(instant(500));
        for (int s = 501; s < 800; s++) position(s, 1500 + (s - 500) * 200 / 300.0);
        assertEquals(500, trajet.actif(instant(700)) / 1000.0, 0);
        trajet.reprendre(instant(800));
        courir(800, 1300, 200 - 300 * VITESSE);

        assertEquals(1000, trajet.actif(instant(1300)) / 1000.0, 0);
        // Le retard se paie deux fois : à la pause et à la fin.
        assertEquals(3000, trajet.distance, 2 * RETARD);
        assertEquals(KM, passage(1), RETARD_KM);
        assertEquals(2 * KM, passage(2), RETARD_KM + RETARD / VITESSE);
    }

    @Test
    public void sautGps() {
        courir(0, 499, 0);
        double avant = trajet.distance;
        position(500, 2500);
        assertEquals(avant, trajet.distance, 0);
        courir(501, 1000, 0);

        assertEquals(3000, trajet.distance, RETARD);
        assertEquals(2 * KM, passage(2), RETARD_KM);
    }
}
