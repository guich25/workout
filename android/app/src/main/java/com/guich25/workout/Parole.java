package com.guich25.workout;

import android.content.Context;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import java.util.Locale;

/** Voix de synthèse installée sur le téléphone, qui baisse la musique le temps de parler. */
final class Parole {

    private static final AudioAttributes USAGE = new AudioAttributes.Builder()
        .setUsage(AudioAttributes.USAGE_ASSISTANCE_NAVIGATION_GUIDANCE)
        .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
        .build();
    private final AudioFocusRequest focus = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK).setAudioAttributes(USAGE).build();
    private final AudioManager son;
    private final TextToSpeech voix;
    private boolean prete;
    private int numero;

    Parole(Context c, Runnable fini) {
        son = c.getSystemService(AudioManager.class);
        voix = new TextToSpeech(c, etat -> {
            demarrer(etat);
            fini.run();
        });
    }

    private void demarrer(int etat) {
        prete = etat == TextToSpeech.SUCCESS && voix.setLanguage(Locale.FRANCE) >= TextToSpeech.LANG_AVAILABLE;
        if (!prete) return;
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
