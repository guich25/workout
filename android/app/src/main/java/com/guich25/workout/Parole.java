package com.guich25.workout;

import android.content.Context;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;

/** Voix de synthèse installée sur le téléphone, choisie dans le profil, qui baisse la musique le temps de parler. */
final class Parole {

    private static final AudioAttributes USAGE = new AudioAttributes.Builder()
        .setUsage(AudioAttributes.USAGE_ASSISTANCE_NAVIGATION_GUIDANCE)
        .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
        .build();
    private final AudioFocusRequest focus = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK).setAudioAttributes(USAGE).build();
    private final AudioManager son;
    private final TextToSpeech voix;
    private final Context contexte;
    private final List<Voice> voixFrancaises = new ArrayList<>();
    private boolean prete;
    private int numero;

    Parole(Context c, Runnable fini) {
        contexte = c;
        son = c.getSystemService(AudioManager.class);
        voix = new TextToSpeech(c, etat -> {
            demarrer(etat);
            fini.run();
        }, "com.google.android.tts"); // absent, Android prend le moteur par défaut
    }

    private void demarrer(int etat) {
        prete = etat == TextToSpeech.SUCCESS && voix.setLanguage(Locale.FRANCE) >= TextToSpeech.LANG_AVAILABLE;
        if (!prete) return;
        lister();
        appliquer();
        voix.setAudioAttributes(USAGE);
        voix.setOnUtteranceProgressListener(new UtteranceProgressListener() {
            @Override
            public void onStart(String id) {}

            @Override
            public void onDone(String id) {
                rendre(id);
            }

            @Override
            public void onError(String id) {
                rendre(id);
            }
        });
    }

    /** Voix françaises utilisables sans réseau, la meilleure qualité d'abord. */
    private void lister() {
        try {
            for (Voice v : voix.getVoices()) {
                // « -language » double la voix par défaut du moteur
                if (!"fr".equals(v.getLocale().getLanguage()) || v.isNetworkConnectionRequired() || v.getName().endsWith("-language")) continue;
                if (v.getFeatures() == null || !v.getFeatures().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED)) voixFrancaises.add(v);
            }
        } catch (RuntimeException e) {
            // certains moteurs échouent ici : la voix par défaut reste en place
        }
        voixFrancaises.sort(Comparator.comparing((Voice v) -> !"FR".equals(v.getLocale().getCountry())).thenComparing(v -> -v.getQuality()).thenComparing(Voice::getName));
    }

    private void appliquer() {
        String choix = choix();
        for (Voice v : voixFrancaises) if (v.getName().equals(choix)) voix.setVoice(v);
    }

    List<Voice> voix() {
        return voixFrancaises;
    }

    /** Voix choisie si elle est encore installée, sinon la première. */
    String choix() {
        String nom = contexte.getSharedPreferences("voix", Context.MODE_PRIVATE).getString("nom", "");
        for (Voice v : voixFrancaises) if (v.getName().equals(nom)) return nom;
        return voixFrancaises.isEmpty() ? "" : voixFrancaises.get(0).getName();
    }

    void choisir(String nom) {
        contexte.getSharedPreferences("voix", Context.MODE_PRIVATE).edit().putString("nom", nom).apply();
        appliquer();
    }

    boolean prete() {
        return prete;
    }

    void dire(String texte, boolean suite, float vitesse) {
        if (!prete) return;
        son.requestAudioFocus(focus);
        voix.setSpeechRate(vitesse);
        voix.speak(texte, suite ? TextToSpeech.QUEUE_ADD : TextToSpeech.QUEUE_FLUSH, null, String.valueOf(++numero));
    }

    void taire() {
        voix.stop();
        rendre(String.valueOf(numero));
    }

    void fermer() {
        voix.shutdown();
        prete = false;
        son.abandonAudioFocusRequest(focus);
    }

    /** La musique remonte quand la dernière phrase est finie. */
    private void rendre(String id) {
        if (id.equals(String.valueOf(numero))) son.abandonAudioFocusRequest(focus);
    }
}
