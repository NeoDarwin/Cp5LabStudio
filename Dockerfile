# Image officielle python, tirée par défaut du miroir public de Google (même contenu que Docker Hub, sans limite
# d’authentification). Si ce miroir est injoignable : docker build --build-arg BASE=python:3.13-slim ...
ARG BASE=mirror.gcr.io/library/python:3.13-slim
FROM ${BASE} AS commun
ARG VERSION=dev
LABEL org.opencontainers.image.title="CP5LabStudio" \
      org.opencontainers.image.description="Laboratoire de révision de physique BTS CIEL et espace E4, serveurs en lecture seule" \
      org.opencontainers.image.version="${VERSION}" \
      org.opencontainers.image.source="https://github.com/NeoDarwin/Cp5LabStudio"
WORKDIR /app
ENV CP5_BIND=0.0.0.0 CP5_PORT=8080 PYTHONUTF8=1
COPY VERSION server.py ./
COPY Web/ ./Web/
# Espace E4 (service e4 du compose, port 8087) : même image, autre point d'entrée ; les PDF officiels restent hors image
# (volume cp5-ressources monté en lecture seule sur /data).
COPY e4/ ./e4/
COPY outils/e4_stats.py ./outils/
COPY resources/metadata/annales.json resources/metadata/questions.json resources/metadata/reponses-corrigees.json ./resources/metadata/
COPY resources/referentiel/ ./resources/referentiel/
COPY resources/exercices/modeles.json ./resources/exercices/
ENV E4_BIND=0.0.0.0 E4_PORT=8080 E4_DATA=/data
# Passerelle de l'assistant (service llm du profil Compose « local ») et banc d'essai des modèles ; aucun modèle dans l'image
COPY llm/ ./llm/
COPY outils/e4_banc_llm.py ./outils/
ENV LLM_BIND=0.0.0.0 LLM_PORT=8080
# Compteurs agrégés de l'IA en ligne (volume llm-compteurs) : dossier créé ici pour que le volume hérite du propriétaire
RUN mkdir -p /compteurs && chown 10001:10001 /compteurs
USER 10001:10001
EXPOSE 8080
HEALTHCHECK --interval=30s --start-period=5s --timeout=4s CMD ["python3","-BS","-c","import http.client as h;c=h.HTTPConnection('127.0.0.1',8080,timeout=2);c.request('GET','/health');assert c.getresponse().status==200"]
ENTRYPOINT ["python3","-BS","/app/server.py"]

# Variante « plateforme E4 » (tag X.Y-e4) : même contenu, démarre directement l'espace E4 (laboratoire compris sous /labo/).
#   docker run -d --name e4 -p 127.0.0.1:8087:8080 neodarwin/cp5labstudio:X.Y-e4
FROM commun AS e4
ENTRYPOINT ["python3","-BS","/app/e4/serveur.py"]

# Image par défaut (dernière étape) : le laboratoire seul, inchangé (tag X.Y).
FROM commun AS labo
