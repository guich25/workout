package com.guich25.workout;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.mlkit.vision.barcode.common.Barcode;
import com.google.mlkit.vision.codescanner.GmsBarcodeScannerOptions;
import com.google.mlkit.vision.codescanner.GmsBarcodeScanning;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import org.json.JSONException;

/** Lecture d'un code-barres et recherche du produit dans Open Food Facts. Seul le code est envoyé. */
@CapacitorPlugin(name = "Produit")
public class ProduitPlugin extends Plugin {

    @PluginMethod
    public void scanner(PluginCall call) {
        GmsBarcodeScannerOptions o = new GmsBarcodeScannerOptions.Builder()
            .setBarcodeFormats(Barcode.FORMAT_EAN_13, Barcode.FORMAT_EAN_8, Barcode.FORMAT_UPC_A, Barcode.FORMAT_UPC_E)
            .enableAutoZoom()
            .build();
        GmsBarcodeScanning.getClient(getActivity(), o)
            .startScan()
            .addOnSuccessListener(b -> {
                JSObject r = new JSObject();
                r.put("code", b.getRawValue());
                call.resolve(r);
            })
            .addOnCanceledListener(() -> call.reject("Annulé", "ANNULE"))
            .addOnFailureListener(e -> call.reject("Lecteur indisponible : " + e, "ECHEC", e));
    }

    @PluginMethod
    public void lire(PluginCall call) {
        String code = call.getString("code", "");
        if (!code.matches("\\d{8,14}")) {
            call.reject("Code illisible", "CODE");
            return;
        }
        new Thread(() -> {
            HttpURLConnection h = null;
            try {
                h = (HttpURLConnection) new URL(
                    "https://world.openfoodfacts.org/api/v2/product/" + code + ".json?fields=product_name,product_name_fr,brands,nutriments,serving_quantity,quantity"
                ).openConnection();
                h.setRequestProperty("User-Agent", "WorkoutFractionne/" + BuildConfig.VERSION_NAME + " (Android)");
                h.setConnectTimeout(10000);
                h.setReadTimeout(10000);
                int n = h.getResponseCode();
                if (n == 404) {
                    call.reject("Produit inconnu", "INCONNU");
                    return;
                }
                if (n != 200) {
                    call.reject("Réponse " + n, "ECHEC");
                    return;
                }
                ByteArrayOutputStream b = new ByteArrayOutputStream();
                try (InputStream in = h.getInputStream()) {
                    byte[] t = new byte[8192];
                    for (int k; (k = in.read(t)) > 0;) b.write(t, 0, k);
                }
                call.resolve(new JSObject(new String(b.toByteArray(), StandardCharsets.UTF_8)));
            } catch (IOException | JSONException e) {
                call.reject("Pas de réponse", "RESEAU", e);
            } finally {
                if (h != null) h.disconnect();
            }
        }).start();
    }
}
