#!/usr/bin/env bash
# Publication d'une version, lancée par .github/workflows/android.yml.
#   publier.sh verifier   dit si la version de build.gradle est à publier
#   publier.sh <apk>      signe l'APK, contrôle son certificat et crée la release
set -euo pipefail
# Version 0.16.0 installée à la main avant la première release, signée avec la clé créée le 1er janvier 2027 : toute version publiée doit la remplacer.
DERNIERE=v0.16.0 CODE_DERNIERE=18
CERTIFICAT=9fa351bbe731662600617dd361cd908e5335db6b525854ed23017d5b1d26431b

erreur() { echo "::error::$1"; exit 1; }
code_de() { sed -nE 's/^ *versionCode ([0-9]+) *$/\1/p'; }
gradle=android/app/build.gradle
nom=$(sed -nE 's/^ *versionName "([0-9]+\.[0-9]+\.[0-9]+)" *$/\1/p' "$gradle")
code=$(code_de < "$gradle")
[[ $nom && $code ]] || erreur "versionCode ou versionName illisible dans $gradle (attendu : 1 et \"1.2.3\")."
tag=v$nom

# Une version publiée ne l'est jamais deux fois.
publiees=$(gh release list --exclude-drafts --limit 1000 --json tagName,isLatest --jq '.[] | "\(.tagName) \(.isLatest)"')
if [[ $tag == "$DERNIERE" ]] || grep -qF "$tag " <<< "$publiees"; then
  echo "La version $nom est déjà publiée : rien à faire."
  [[ $1 != verifier ]] || echo "publier=false" >> "$GITHUB_OUTPUT"
  exit 0
fi
orphelin=$(gh api "repos/$GH_REPO/git/matching-refs/tags/$tag" --jq ".[] | select(.ref == \"refs/tags/$tag\").ref")
[[ -z $orphelin ]] || erreur "Le tag $tag existe sans release : supprime-le ou change de version."

avant=$(sed -nE 's/^(v[0-9]+\.[0-9]+\.[0-9]+) true$/\1/p' <<< "$publiees")
if [[ $avant ]]; then
  DERNIERE=$avant
  CODE_DERNIERE=$(gh api -H 'Accept: application/vnd.github.raw' "repos/$GH_REPO/contents/$gradle?ref=$avant" | code_de)
  [[ $CODE_DERNIERE ]] || erreur "versionCode de $avant illisible."
elif [[ $publiees ]]; then
  erreur "La dernière release publiée n'a pas un numéro de version lisible."
fi
((code > CODE_DERNIERE)) || erreur "versionCode ($code) doit dépasser celui de $DERNIERE ($CODE_DERNIERE), sinon Android refuse la mise à jour."
printf '%s\n' "$DERNIERE" "$tag" | sort -VC || erreur "La version $nom est plus ancienne que $DERNIERE."
if [[ $1 == verifier ]]; then
  echo "La version $nom ($code) est à publier."
  echo "publier=true" >> "$GITHUB_OUTPUT"
  exit 0
fi

if [[ -z $SIGNATURE_CLE$SIGNATURE_MOT_DE_PASSE ]]; then
  echo "::warning::Version $nom non publiée : les secrets de signature ne sont pas enregistrés. Voir « Publier une version » dans le README."
  exit 0
fi
[[ $SIGNATURE_CLE && $SIGNATURE_MOT_DE_PASSE ]] || erreur "Il manque SIGNATURE_CLE ou SIGNATURE_MOT_DE_PASSE."
outils=$(find "$ANDROID_HOME/build-tools" -mindepth 1 -maxdepth 1 | grep -E '/[0-9.]+$' | sort -V | tail -1)
umask 077
travail=$(mktemp -d)
trap 'rm -rf "$travail"' EXIT
base64 -d <<< "$SIGNATURE_CLE" > "$travail/cle" || erreur "SIGNATURE_CLE n'est pas en base64."
options=(--ks "$travail/cle" --ks-pass env:SIGNATURE_MOT_DE_PASSE)
[[ -z ${SIGNATURE_ALIAS:-} ]] || options+=(--ks-key-alias "$SIGNATURE_ALIAS")
[[ -z ${SIGNATURE_MOT_DE_PASSE_CLE:-} ]] || options+=(--key-pass env:SIGNATURE_MOT_DE_PASSE_CLE)
apk=$travail/workout.apk   # nom fixe : le README et l'application téléchargent ce fichier
"$outils/zipalign" -c -P 16 4 "$1" || erreur "APK mal aligné."
"$outils/apksigner" sign "${options[@]}" --out "$apk" "$1" < /dev/null || erreur "La signature a échoué."

certificats=$("$outils/apksigner" verify --print-certs "$apk" | sed -nE 's/^.*certificate SHA-256 digest: ([0-9a-f]+)$/\1/p' | sort -u)
[[ $certificats == "$CERTIFICAT" ]] || erreur "Ce n'est pas la clé de la version installée : la mise à jour serait refusée et rien n'est publié."
contenu=$("$outils/aapt2" dump badging "$apk")
[[ $contenu == "package: name='com.guich25.workout' versionCode='$code' versionName='$nom' "* ]] || erreur "L'APK ne correspond pas à la version $nom ($code)."
[[ $contenu != *application-debuggable* ]] || erreur "L'APK est une version de débogage."

# Cartes terminées citées (« Closes #N », « Refs #N ») par les commits depuis la version précédente. Tout échec sort en erreur, sans rien afficher.
nouveautes() {
  local lu depuis numeros cartes titres liste=
  lu=$(timeout 60 gh api --paginate "repos/$GH_REPO/compare/$DERNIERE...$GITHUB_SHA?per_page=100" --jq '.base_commit.commit.committer.date, .commits[].commit.message') || return
  depuis=${lu%%$'\n'*}
  numeros=$(grep -oiE '\b(closes|refs) #[0-9]+' <<< "$lu" | grep -oE '[0-9]+' | sort -un | paste -sd,) || return 0
  # Le titre reste un texte simple : mise en forme neutralisée, et personne n'est notifié par une mention.
  cartes=$(timeout 60 gh api --paginate "repos/$GH_REPO/issues?state=closed&since=$depuis&per_page=100" --jq '.[]
    | select((.number | IN('"$numeros"')) and .pull_request == null and .state_reason == "completed" and .closed_at >= "'"$depuis"'")
    | (if any(.labels[]; .name == "bug") then "Corrections" else "Nouveautés" end) + "- "
      + (.title | gsub("\\s+"; " ") | gsub("(?<c>[\\\\`*_~<>&|\\[\\]])"; "\\\(.c)") | gsub("@"; "@\u200b")) + " (#\(.number))"') || return
  for titres in Nouveautés Corrections; do
    lu=$(sed -n "s/^$titres- /- /p" <<< "$cartes")
    [[ -z $lu ]] || liste+="## $titres"$'\n\n'"$lu"$'\n\n'
  done
  ((${#liste} < 50000)) || return   # GitHub refuse un texte trop long
  printf '%s.' "$liste"   # le point garde les lignes vides de la fin
}
notes=$(nouveautes) || { echo "::warning::Notes de version indisponibles : texte habituel."; notes=; }
gh release create "$tag" "$apk" --target "$GITHUB_SHA" --latest --title "Workout $nom" --notes "${notes%.}À installer par-dessus la version précédente : tes données sont conservées."
