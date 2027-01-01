package com.guich25.workout;

import static org.junit.Assert.assertArrayEquals;
import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNull;
import static org.junit.Assert.assertThrows;

import java.io.File;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import org.junit.Before;
import org.junit.Rule;
import org.junit.Test;
import org.junit.rules.TemporaryFolder;

public class CopieTest {

    @Rule
    public final TemporaryFolder dossier = new TemporaryFolder();

    private File fichier, brouillon;
    private Copie copie;

    @Before
    public void preparer() {
        fichier = new File(dossier.getRoot(), "sauvegarde.json");
        brouillon = new File(dossier.getRoot(), "sauvegarde.json.tmp");
        copie = new Copie(fichier);
    }

    private static byte[] octets(String texte) {
        return texte.getBytes(StandardCharsets.UTF_8);
    }

    @Test
    public void sansCopieRienALire() throws IOException {
        assertNull(copie.lire());
    }

    @Test
    public void laDerniereCopieRemplaceLaPrecedente() throws IOException {
        copie.garder(octets("une première copie, plus longue"));
        copie.garder(octets("été"));
        assertArrayEquals(octets("été"), copie.lire());
        assertEquals(1, dossier.getRoot().list().length);
    }

    /** Arrêt pendant l'écriture : il ne reste qu'un brouillon incomplet à côté. */
    @Test
    public void unBrouillonInterrompuNeToucheNiLaCopieNiLaSuivante() throws IOException {
        copie.garder(octets("complète"));
        Files.write(brouillon.toPath(), octets("{\"state\":{\"po"));
        assertArrayEquals(octets("complète"), new Copie(fichier).lire());
        copie.garder(octets("suivante"));
        assertArrayEquals(octets("suivante"), copie.lire());
    }

    @Test
    public void uneEcritureImpossibleLaisseLaCopiePrecedente() throws IOException {
        copie.garder(octets("complète"));
        assertEquals(true, brouillon.mkdir());
        assertThrows(IOException.class, () -> copie.garder(octets("suivante")));
        assertArrayEquals(octets("complète"), copie.lire());
    }

    @Test
    public void effacerNeLaisseRien() throws IOException {
        copie.garder(octets("complète"));
        Files.write(brouillon.toPath(), octets("reste"));
        copie.effacer();
        assertNull(copie.lire());
        assertEquals(0, dossier.getRoot().list().length);
    }
}
