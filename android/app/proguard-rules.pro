# R8 ne garde plus le constructeur d'une classe dont la règle ne le cite pas, et celle de Google l'oublie : sans lui, le lecteur de codes-barres ferme l'application.
-keep class * implements com.google.firebase.components.ComponentRegistrar { <init>(); }
