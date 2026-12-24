package com.guich25.workout;

import android.app.Activity;
import android.os.Bundle;
import android.widget.ScrollView;
import android.widget.TextView;

/** Ce que l'application fait des données de Santé Connect. Android exige cette page pour afficher la demande d'accès. */
public class ConfidentialiteActivity extends Activity {

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        setTitle(R.string.sante_titre);
        int m = Math.round(24 * getResources().getDisplayMetrics().density);
        TextView t = new TextView(this);
        t.setText(R.string.sante_texte);
        t.setTextSize(16);
        t.setLineSpacing(0, 1.3f);
        t.setPadding(m, m, m, m);
        ScrollView s = new ScrollView(this);
        s.setFitsSystemWindows(true);
        s.addView(t);
        setContentView(s);
    }
}
