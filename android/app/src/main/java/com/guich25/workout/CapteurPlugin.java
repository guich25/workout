package com.guich25.workout;

import android.content.Context;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Capteur de proximité, pour compter les pompes avec le téléphone posé sous la poitrine. */
@CapacitorPlugin(name = "Capteur")
public class CapteurPlugin extends Plugin implements SensorEventListener {

    private SensorManager manager() {
        return (SensorManager) getContext().getSystemService(Context.SENSOR_SERVICE);
    }

    @PluginMethod
    public void proximite(PluginCall call) {
        Sensor s = manager().getDefaultSensor(Sensor.TYPE_PROXIMITY);
        manager().unregisterListener(this);
        if (s != null && call.getBoolean("actif", false)) manager().registerListener(this, s, SensorManager.SENSOR_DELAY_GAME);
        JSObject o = new JSObject();
        o.put("disponible", s != null);
        call.resolve(o);
    }

    @Override
    public void onSensorChanged(SensorEvent e) {
        JSObject o = new JSObject();
        o.put("pres", e.values[0] < Math.min(e.sensor.getMaximumRange(), 5f));
        notifyListeners("proximite", o);
    }

    @Override
    public void onAccuracyChanged(Sensor s, int a) {}

    @Override
    protected void handleOnDestroy() {
        manager().unregisterListener(this);
    }
}
