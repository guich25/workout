package com.guich25.workout;

import static org.junit.Assert.assertArrayEquals;
import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertThrows;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import org.junit.Rule;
import org.junit.Test;
import org.junit.rules.TemporaryFolder;

public class MajTest {

    @Rule
    public final TemporaryFolder racine = new TemporaryFolder();

    @Test
    public void leFichierEstCopieEtSonEmpreinteCalculee() throws Exception {
        File f = racine.newFile();
        byte[] t = "abc".getBytes();
        long[] vu = { 0 };
        String e = MajPlugin.copier(new ByteArrayInputStream(t), f, () -> false, n -> vu[0] = n);
        assertEquals("sha256:ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad", e);
        assertArrayEquals(t, Files.readAllBytes(f.toPath()));
        assertEquals(3, vu[0]);
    }

    @Test
    public void unTelechargementAnnuleSArrete() throws Exception {
        File f = racine.newFile();
        assertThrows(IOException.class, () -> MajPlugin.copier(new ByteArrayInputStream(new byte[9]), f, () -> true, n -> {}));
    }
}
