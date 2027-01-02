# R8 ne garde plus le constructeur d'une classe dont la règle ne le cite pas, et celle de Google l'oublie : sans lui, le lecteur de codes-barres ferme l'application.
-keep class * implements com.google.firebase.components.ComponentRegistrar { <init>(); }

# Noms et lignes d'origine : une erreur copiée depuis le journal se lit telle quelle. Le code est public, il n'y a rien à cacher.
# L'optimisation renumérote les lignes et remplace le nom des fichiers : R8 retire seulement le code inutile.
-dontobfuscate
-dontoptimize
-keepattributes SourceFile,LineNumberTable
