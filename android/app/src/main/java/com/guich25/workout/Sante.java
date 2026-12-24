package com.guich25.workout;

import android.content.Context;
import android.health.connect.HealthConnectException;
import android.health.connect.HealthConnectManager;
import android.health.connect.InsertRecordsResponse;
import android.health.connect.ReadRecordsRequestUsingFilters;
import android.health.connect.ReadRecordsResponse;
import android.health.connect.RecordIdFilter;
import android.health.connect.TimeInstantRangeFilter;
import android.health.connect.datatypes.DistanceRecord;
import android.health.connect.datatypes.ExerciseSessionRecord;
import android.health.connect.datatypes.ExerciseSessionType;
import android.health.connect.datatypes.HydrationRecord;
import android.health.connect.datatypes.Metadata;
import android.health.connect.datatypes.Record;
import android.health.connect.datatypes.RestingHeartRateRecord;
import android.health.connect.datatypes.SleepSessionRecord;
import android.health.connect.datatypes.WeightRecord;
import android.health.connect.datatypes.units.Length;
import android.health.connect.datatypes.units.Mass;
import android.health.connect.datatypes.units.Volume;
import android.os.OutcomeReceiver;
import androidx.annotation.RequiresApi;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.Executor;
import java.util.function.Consumer;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Lecture et écriture dans Santé Connect, intégré à Android depuis la version 14. Tout reste sur le téléphone. */
@RequiresApi(34)
final class Sante {

    /** Activités de l'application et leur équivalent dans Santé Connect. Le premier sens sert à écrire, l'autre à lire. */
    private static final Map<String, Integer> TYPES = new HashMap<>();

    static {
        TYPES.put("marche", ExerciseSessionType.EXERCISE_SESSION_TYPE_WALKING);
        TYPES.put("course", ExerciseSessionType.EXERCISE_SESSION_TYPE_RUNNING);
        TYPES.put("velo", ExerciseSessionType.EXERCISE_SESSION_TYPE_BIKING);
        TYPES.put("appart", ExerciseSessionType.EXERCISE_SESSION_TYPE_BIKING_STATIONARY);
        TYPES.put("rameur", ExerciseSessionType.EXERCISE_SESSION_TYPE_ROWING_MACHINE);
        TYPES.put("ellip", ExerciseSessionType.EXERCISE_SESSION_TYPE_ELLIPTICAL);
        TYPES.put("rando", ExerciseSessionType.EXERCISE_SESSION_TYPE_HIKING);
        TYPES.put("natation", ExerciseSessionType.EXERCISE_SESSION_TYPE_SWIMMING_POOL);
        TYPES.put("escalier", ExerciseSessionType.EXERCISE_SESSION_TYPE_STAIR_CLIMBING);
        TYPES.put("foot", ExerciseSessionType.EXERCISE_SESSION_TYPE_SOCCER);
        TYPES.put("tennis", ExerciseSessionType.EXERCISE_SESSION_TYPE_TENNIS);
        TYPES.put("badminton", ExerciseSessionType.EXERCISE_SESSION_TYPE_BADMINTON);
        TYPES.put("basket", ExerciseSessionType.EXERCISE_SESSION_TYPE_BASKETBALL);
        TYPES.put("escalade", ExerciseSessionType.EXERCISE_SESSION_TYPE_ROCK_CLIMBING);
        TYPES.put("ski", ExerciseSessionType.EXERCISE_SESSION_TYPE_SKIING);
        TYPES.put("danse", ExerciseSessionType.EXERCISE_SESSION_TYPE_DANCING);
        TYPES.put("yoga", ExerciseSessionType.EXERCISE_SESSION_TYPE_YOGA);
        TYPES.put("pilates", ExerciseSessionType.EXERCISE_SESSION_TYPE_PILATES);
        TYPES.put("force", ExerciseSessionType.EXERCISE_SESSION_TYPE_STRENGTH_TRAINING);
    }

    private final HealthConnectManager m;
    private final Executor fil;
    private final String moi;

    Sante(Context c) {
        m = c.getSystemService(HealthConnectManager.class);
        fil = c.getMainExecutor();
        moi = c.getPackageName();
    }

    boolean possible() {
        return m != null;
    }

    /** Suite d'opérations dont la première erreur arrête tout. */
    private static <T> OutcomeReceiver<T, HealthConnectException> recu(Consumer<T> ok, Consumer<Exception> non) {
        return new OutcomeReceiver<>() {
            @Override
            public void onResult(T r) {
                ok.accept(r);
            }

            @Override
            public void onError(HealthConnectException e) {
                non.accept(e);
            }
        };
    }

    private <T extends Record> void lire(Class<T> type, Instant debut, Consumer<List<T>> ok, Consumer<Exception> non) {
        ReadRecordsRequestUsingFilters<T> r = new ReadRecordsRequestUsingFilters.Builder<>(type)
            .setTimeRangeFilter(new TimeInstantRangeFilter.Builder().setStartTime(debut).setEndTime(Instant.now()).build())
            .setPageSize(5000)
            .build();
        m.readRecords(r, fil, recu((ReadRecordsResponse<T> rep) -> {
            List<T> l = new ArrayList<>();
            // Ce que l'application a écrit elle-même ne revient pas.
            for (T x : rep.getRecords()) if (!moi.equals(x.getMetadata().getDataOrigin().getPackageName())) l.add(x);
            ok.accept(l);
        }, non));
    }

    private static JSONObject objet(Record r) throws JSONException {
        return new JSONObject().put("id", r.getMetadata().getId());
    }

    void lirePoids(Instant debut, Consumer<JSONArray> ok, Consumer<Exception> non) {
        lire(WeightRecord.class, debut, l -> tenter(() -> {
            JSONArray a = new JSONArray();
            for (WeightRecord w : l) a.put(objet(w).put("t", w.getTime().toEpochMilli()).put("kg", w.getWeight().getInGrams() / 1000));
            ok.accept(a);
        }, non), non);
    }

    void lireSommeil(Instant debut, Consumer<JSONArray> ok, Consumer<Exception> non) {
        lire(SleepSessionRecord.class, debut, l -> tenter(() -> {
            JSONArray a = new JSONArray();
            for (SleepSessionRecord s : l) a.put(objet(s).put("a", s.getStartTime().toEpochMilli()).put("b", s.getEndTime().toEpochMilli()));
            ok.accept(a);
        }, non), non);
    }

    void lireCoeur(Instant debut, Consumer<JSONArray> ok, Consumer<Exception> non) {
        lire(RestingHeartRateRecord.class, debut, l -> tenter(() -> {
            JSONArray a = new JSONArray();
            for (RestingHeartRateRecord c : l) a.put(objet(c).put("t", c.getTime().toEpochMilli()).put("n", c.getBeatsPerMinute()));
            ok.accept(a);
        }, non), non);
    }

    /** Séances des autres applications. La distance est la somme des mesures de la même application pendant la séance. */
    void lireSeances(Instant debut, boolean distance, Consumer<JSONArray> ok, Consumer<Exception> non) {
        lire(ExerciseSessionRecord.class, debut, l -> {
            if (distance && !l.isEmpty()) lire(DistanceRecord.class, debut, d -> tenter(() -> ok.accept(seances(l, d)), non), non);
            else tenter(() -> ok.accept(seances(l, List.of())), non);
        }, non);
    }

    private static JSONArray seances(List<ExerciseSessionRecord> l, List<DistanceRecord> d) throws JSONException {
        JSONArray a = new JSONArray();
        for (ExerciseSessionRecord s : l) {
            String k = null;
            for (Map.Entry<String, Integer> e : TYPES.entrySet()) if (e.getValue() == s.getExerciseType()) k = e.getKey();
            if (k == null || k.equals("force")) continue;
            double metres = 0;
            String origine = s.getMetadata().getDataOrigin().getPackageName();
            for (DistanceRecord x : d) {
                boolean dedans = !x.getStartTime().isBefore(s.getStartTime()) && !x.getEndTime().isAfter(s.getEndTime());
                if (dedans && origine.equals(x.getMetadata().getDataOrigin().getPackageName())) metres += x.getDistance().getInMeters();
            }
            a.put(objet(s).put("k", k).put("a", s.getStartTime().toEpochMilli()).put("b", s.getEndTime().toEpochMilli()).put("m", metres));
        }
        return a;
    }

    /** Une même clé remplace l'enregistrement précédent : rien n'est écrit deux fois. */
    void ecrire(JSONArray l, Runnable ok, Consumer<Exception> non) {
        tenter(() -> {
            List<Record> r = new ArrayList<>();
            for (int i = 0; i < l.length(); i++) {
                JSONObject o = l.getJSONObject(i);
                Metadata meta = new Metadata.Builder().setClientRecordId(o.getString("id")).setClientRecordVersion(o.getLong("v")).build();
                Instant a = Instant.ofEpochMilli(o.getLong("a"));
                Instant b = Instant.ofEpochMilli(o.getLong("b"));
                switch (o.getString("type")) {
                    case "poids" -> r.add(new WeightRecord.Builder(meta, b, Mass.fromGrams(o.getDouble("n") * 1000)).build());
                    case "eau" -> r.add(new HydrationRecord.Builder(meta, a, b, Volume.fromLiters(o.getDouble("n") / 1000)).build());
                    case "distance" -> r.add(new DistanceRecord.Builder(meta, a, b, Length.fromMeters(o.getDouble("n"))).build());
                    default -> {
                        Integer t = TYPES.get(o.getString("k"));
                        int type = t == null ? ExerciseSessionType.EXERCISE_SESSION_TYPE_OTHER_WORKOUT : t;
                        r.add(new ExerciseSessionRecord.Builder(meta, a, b, type).setTitle(o.optString("titre")).build());
                    }
                }
            }
            if (r.isEmpty()) ok.run();
            else m.insertRecords(r, fil, recu((InsertRecordsResponse rep) -> ok.run(), non));
        }, non);
    }

    void effacer(JSONArray l, Runnable ok, Consumer<Exception> non) {
        tenter(() -> {
            List<RecordIdFilter> f = new ArrayList<>();
            for (int i = 0; i < l.length(); i++) {
                JSONObject o = l.getJSONObject(i);
                Class<? extends Record> c = switch (o.getString("type")) {
                    case "poids" -> WeightRecord.class;
                    case "eau" -> HydrationRecord.class;
                    case "distance" -> DistanceRecord.class;
                    default -> ExerciseSessionRecord.class;
                };
                f.add(RecordIdFilter.fromClientRecordId(c, o.getString("id")));
            }
            if (f.isEmpty()) ok.run();
            else m.deleteRecords(f, fil, recu((Void v) -> ok.run(), non));
        }, non);
    }

    private interface Action {
        void faire() throws JSONException;
    }

    private static void tenter(Action a, Consumer<Exception> non) {
        try {
            a.faire();
        } catch (JSONException | RuntimeException e) {
            non.accept(e);
        }
    }
}
