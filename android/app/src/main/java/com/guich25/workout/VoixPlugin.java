package com.guich25.workout;

import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.Locale;

/** Coach vocal : la voix de synthèse installée sur le téléphone, qui baisse la musique le temps de parler. */
@CapacitorPlugin(name = "Voix")
public class VoixPlugin extends Plugin {

    private static final AudioAttributes USAGE = new AudioAttributes.Builder()
        .setUsage(AudioAttributes.USAGE_ASSISTANCE_NAVIGATION_GUIDANCE)
        .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
        .build();
    private TextToSpeech voix;
    private boolean prete;
    private int numero;
    private AudioFocusRequest focus;

    @PluginMethod
    public void preparer(PluginCall call) {
        if (voix != null) {
            repondre(call);
            return;
        }
        voix = new TextToSpeech(getContext(), etat -> {
            int l = etat == TextToSpeech.SUCCESS ? voix.setLanguage(Locale.FRANCE) : TextToSpeech.LANG_NOT_SUPPORTED;
            prete = l >= TextToSpeech.LANG_AVAILABLE;
            if (prete) {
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
            repondre(call);
        });
    }

    private void repondre(PluginCall call) {
        JSObject o = new JSObject();
        o.put("prete", prete);
        call.resolve(o);
    }

    @PluginMethod
    public void parler(PluginCall call) {
        if (prete) {
            if (focus == null) focus = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK).setAudioAttributes(USAGE).build();
            son().requestAudioFocus(focus);
            float v = call.getFloat("vitesse", 1.05f);
            voix.setSpeechRate(v);
            voix.speak(call.getString("texte", ""), Boolean.TRUE.equals(call.getBoolean("suite", false)) ? TextToSpeech.QUEUE_ADD : TextToSpeech.QUEUE_FLUSH, null, String.valueOf(++numero));
        }
        call.resolve();
    }

    @PluginMethod
    public void taire(PluginCall call) {
        if (voix != null) voix.stop();
        rendre(String.valueOf(numero));
        call.resolve();
    }

    /** La musique remonte quand la dernière phrase est finie. */
    private void rendre(String id) {
        if (focus != null && id.equals(String.valueOf(numero))) son().abandonAudioFocusRequest(focus);
    }

    private AudioManager son() {
        return getContext().getSystemService(AudioManager.class);
    }

    @Override
    protected void handleOnDestroy() {
        if (voix != null) voix.shutdown();
        voix = null;
        prete = false;
    }
}
