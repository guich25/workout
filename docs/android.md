# Android

`android/` est un projet Capacitor. La page est la même que dans le navigateur ; `www/native.js` et les modules Java ajoutent ce que seul le téléphone permet. Tout appel doit rester sans effet quand `Native.on` est faux.

## Compiler pour Android

Il faut Node 24, Java 21 et le SDK Android.

```sh
npm ci
npm run sync
cd android && ./gradlew assembleDebug
```

Attention : une compilation locale embarque ton `www/profil.js` s'il existe. À chaque push, GitHub Actions compile l'application sans profil et l'essaie sur un émulateur (`scripts/smoke.mjs`).

L'APK `release` sort non signé. Pour qu'une mise à jour s'installe sans perdre les données, elle doit être signée avec la même clé que la précédente. La clé ne va pas dans le dépôt.

**En pratique, c'est GitHub qui compile.** Le poste n'a pas toujours Java 21, et `java -version` le dit. Pousser du code sur une branche lance la même compilation et les mêmes essais que `main`, sans rien publier.

## Modules

| Fichier | Rôle |
|---|---|
| `MainActivity` | Déclare les modules. En ajouter un : l'enregistrer ici, puis avec `reg('…')` dans `Native.init` |
| `RappelsPlugin`, `Alarmes`, `RappelReceiver` | Rappels, leurs boutons et leur reprise après un redémarrage |
| `ActionWidget` | Widget de l'écran d'accueil |
| `FichierPlugin`, `Copie` | Sauvegarde dans un fichier, et sa copie interne |
| `VoixPlugin`, `Parole` | Coach vocal |
| `TrajetPlugin`, `TrajetService`, `Trajet` | Sorties par GPS |
| `SantePlugin`, `Sante`, `ConfidentialiteActivity` | Santé Connect |
| `Journal`, `JournalPlugin` | Garde la panne qui ferme l'application, dans `files/pannes/`, et la remet à la page à l'ouverture suivante |
| `PasPlugin`, `AgendaPlugin`, `ProduitPlugin`, `CapteurPlugin`, `ScreenPlugin` | Pas, agenda, code-barres, proximité, écran allumé |

Les autorisations sont dans `AndroidManifest.xml`. `allowBackup` y est à `false` : Android ne copie pas ces données de santé dans le compte Google.

## Rappels

`Alarmes.java` garde la liste des rappels et les réveils. « C'est fait » et « Dans 30 min » sont notés sans ouvrir l'application, dans une file que la page relit à son ouverture. Les réveils sont remis en place après un redémarrage du téléphone ou une mise à jour. Une notification peut regrouper plusieurs actions et ses boutons valent pour toutes ; le widget n'en montre qu'une, et le rappel des autres reste à son heure.

Ils sont programmés 7 jours à l'avance et renouvelés à chaque ouverture ou modification. Un geste fait depuis une notification passe par `App.geste`, comme dans la page.

## Voix

La voix est celle du téléphone. Sans voix française installée, l'application garde les bips.

## Fonctions propres au téléphone

- **Widget** (`ActionWidget.java`) : il lit la liste préparée par la page et se redessine à chaque action, à chaque rappel et toutes les 30 minutes.
- **Agenda** (`AgendaPlugin.java`) : seules les heures des rendez-vous occupés sont lues. Elles restent dans un cache local, hors sauvegarde, récap et synchronisation. L'heure d'origine de l'action est conservée dans `prevu`.
- **Code-barres** (`ProduitPlugin.java`) : lecteur des services Google Play, puis recherche dans [Open Food Facts](https://world.openfoodfacts.org) (licence ODbL). Seul le numéro est envoyé. Une valeur absente de la base reste vide.
- **Mises à jour** (`Native.maj`) : dans Réglages, un bouton compare la version installée à la dernière release GitHub, sans compte, et montre ses notes. Avant de télécharger, la sauvegarde automatique est réécrite ; sans sauvegarde à jour, l'application propose d'en enregistrer une. `MajPlugin.java` télécharge ensuite le fichier, compare son empreinte SHA-256 à celle que donne GitHub, puis ouvre l'installation d'Android, qui demande toujours confirmation. Fermer la fenêtre arrête tout ; en cas d'échec, le navigateur reste proposé. Rien n'est demandé tant qu'on ne touche pas le bouton.
- **Capteurs** (`CapteurPlugin.java`, `CAPTE`) : comptage expérimental. Les seuils sont des choix, réglés sur des signaux simulés et jamais sur un vrai téléphone. Le compte est proposé, il ne remplace pas celui de la séance.

## Sorties et pas

`TrajetService.java` suit une sortie écran éteint et écrit chaque position dans un fichier privé, effacé à la fin. Si Android arrête l'application, la sortie se rejoue à la réouverture. `Trajet.java` calcule la distance avec un filtre de Kalman. Seul le dessin du trajet est gardé, en mètres autour du départ.

Les pas viennent de la [Recording API](https://developer.android.com/health-and-fitness/recording-api) des services Google Play, sans compte. Le système garde dix jours.

## Santé Connect

À partir d'Android 14, `Sante.java` lit le poids, le sommeil, la fréquence cardiaque au repos et les activités des autres applications, et écrit les pesées, l'eau, les séances et les sorties. L'échange est désactivé par défaut et reste sur le téléphone. `ConfidentialiteActivity.java` est la page qu'Android ouvre depuis la demande d'accès.

## Versions

- `android/build.gradle` et `android/app/build.gradle` contiennent les versions que Dependabot suit. Celles de `android/variables.gradle` servent aux modules Capacitor et se mettent à jour avec eux.
- L'application accepte Android 8 et plus (`minSdkVersion` 26).
- R8 compresse l'application et retire ce qu'il croit inutile. Une classe créée par son nom, souvent dans une bibliothèque, doit garder son constructeur : ajouter la règle dans `android/app/proguard-rules.pro`. Les noms et les lignes d'origine sont gardés, pour que le journal des erreurs se lise.
