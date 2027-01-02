package com.guich25.workout;

import static org.junit.Assert.assertEquals;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;
import org.junit.Test;

/** « Dans 30 min » : la page applique la même règle aux gestes notés sans heure, voir geste() dans www/app.js. */
public class AlarmesTest {

    private static final ZoneId ZONE = ZoneId.of("Europe/Paris");
    private static final LocalDateTime JOUR = LocalDateTime.of(2027, 1, 4, 0, 0);

    private static long a(int jour, int heure, int minute) {
        return JOUR.plusDays(jour).withHour(heure).withMinute(minute).atZone(ZONE).toInstant().toEpochMilli();
    }

    @Test
    public void partDeLHeurePrevueSiElleEstAVenir() {
        assertEquals(a(1, 9, 30), Alarmes.report(a(0, 21, 0), a(1, 9, 0), ZONE));
        assertEquals(a(0, 10, 45), Alarmes.report(a(0, 7, 0), a(0, 10, 15), ZONE));
    }

    @Test
    public void partDuGesteSiLActionEstEnCoursOuEnRetard() {
        assertEquals(a(0, 10, 50), Alarmes.report(a(0, 10, 20), a(0, 10, 15), ZONE));
        assertEquals(a(1, 0, 40), Alarmes.report(a(1, 0, 10), a(0, 23, 30), ZONE));
    }

    @Test
    public void resteDansLaJourneeCommeDansLaPage() {
        assertEquals(a(0, 23, 55), Alarmes.report(a(0, 21, 0), a(0, 23, 40), ZONE));
        assertEquals(a(0, 23, 55), Alarmes.report(a(0, 23, 30), a(0, 23, 55), ZONE));
        assertEquals(a(0, 23, 55), Alarmes.report(a(0, 23, 40), a(0, 23, 15), ZONE));
        // 23 h 55 déjà passé : le rappel sonne quand même, après minuit.
        assertEquals(a(1, 0, 27), Alarmes.report(a(0, 23, 57), a(0, 23, 40), ZONE));
    }

    /** Le widget montre une action, un rappel en regroupe plusieurs sous le numéro de la principale (ici 7). */
    @Test
    public void unGesteDuWidgetLaisseLesAutresActionsDuRappel() {
        assertEquals(List.of("w0"), Alarmes.restants(7, List.of("crea", "w0"), 7, List.of("crea")));
        assertEquals(List.of("crea", "f1"), Alarmes.restants(7, List.of("crea", "w0", "f1"), 8, List.of("w0")));
    }

    @Test
    public void unBoutonDeLaNotificationVautPourToutLeRappel() {
        assertEquals(List.of(), Alarmes.restants(7, List.of("crea", "w0"), 7, List.of("crea", "w0")));
    }

    /** Toutes les pauses d'une journée portent le même nom : seul le numéro les distingue. */
    @Test
    public void unePauseNEffacePasLesSuivantes() {
        assertEquals(List.of("pause"), Alarmes.restants(22, List.of("pause"), 21, List.of("pause")));
        assertEquals(List.of(), Alarmes.restants(21, List.of("pause"), 21, List.of("pause")));
    }
}
