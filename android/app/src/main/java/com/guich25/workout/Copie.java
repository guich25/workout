package com.guich25.workout;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.StandardCopyOption;

/** Dernière sauvegarde, gardée dans l'application. Toujours complète : elle est remplacée d'un seul coup, une fois la suivante entière sur le disque. */
final class Copie {

    private final File fichier, brouillon;

    Copie(File fichier) {
        this.fichier = fichier;
        brouillon = new File(fichier.getPath() + ".tmp");
    }

    void garder(byte[] texte) throws IOException {
        try (FileOutputStream o = new FileOutputStream(brouillon)) {
            o.write(texte);
            o.getFD().sync();
        }
        Files.move(brouillon.toPath(), fichier.toPath(), StandardCopyOption.ATOMIC_MOVE, StandardCopyOption.REPLACE_EXISTING);
    }

    /** null : aucune copie. */
    byte[] lire() throws IOException {
        return fichier.exists() ? Files.readAllBytes(fichier.toPath()) : null;
    }

    long quand() {
        return fichier.lastModified();
    }

    void effacer() {
        brouillon.delete();
        fichier.delete();
    }
}
