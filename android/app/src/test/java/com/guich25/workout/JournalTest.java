package com.guich25.workout;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertTrue;

import java.io.File;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import org.junit.Rule;
import org.junit.Test;
import org.junit.rules.TemporaryFolder;

public class JournalTest {

    @Rule
    public final TemporaryFolder racine = new TemporaryFolder();

    @Test
    public void laPanneEstGardeeEntiereAvecSaCause() throws Exception {
        File dossier = new File(racine.getRoot(), "pannes");
        Journal.noter(dossier, "Workout 1.2.3", 1000, new RuntimeException("dehors", new NullPointerException("dedans")));
        String texte = new String(Files.readAllBytes(new File(dossier, "1000").toPath()), StandardCharsets.UTF_8);
        assertTrue(texte, texte.startsWith("Workout 1.2.3\n"));
        assertTrue(texte, texte.contains("dehors") && texte.contains("Caused by: java.lang.NullPointerException: dedans"));
    }

    /** L'application se ferme en boucle : les premières pannes suffisent, le stockage ne se remplit pas. */
    @Test
    public void dixPannesAuPlus() {
        File dossier = racine.getRoot();
        for (int i = 0; i < 15; i++) Journal.noter(dossier, "", i, new Exception());
        assertEquals(10, dossier.list().length);
    }

    @Test
    public void unDossierInaccessibleNeLeveRien() throws Exception {
        Journal.noter(racine.newFile("fichier"), "", 1, new Exception());
    }
}
