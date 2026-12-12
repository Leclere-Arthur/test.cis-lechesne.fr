"use strict";
self.addEventListener('fetch',event=>{
 const u=new URL(event.request.url);
 const autreProjet=u.hostname.endsWith('.supabase.co')&&u.hostname!=='dgrslldvxkshepuxylds.supabase.co';
 const fonctionExterne=u.hostname==='dgrslldvxkshepuxylds.supabase.co'&&u.pathname.startsWith('/functions/v1/');
 if(autreProjet||fonctionExterne||['cis-lechesne.fr','admin.cis-lechesne.fr','pilotage.cis-lechesne.fr'].includes(u.hostname)){
  event.stopImmediatePropagation();event.respondWith(Promise.resolve(new Response(JSON.stringify({error:'Requête désactivée dans la version de test.'}),{status:403,headers:{'Content-Type':'application/json'}})));
 }
});
importScripts("./notifications-history.js?v=vsav-sans-stock-v1");

/* =========================================================
   INVENTAIRE CASERNE
   SERVICE WORKER
   MODE HORS CONNEXION
   ========================================================= */


/*
 * VERSION DU CACHE
 *
 * On passe à V4 pour forcer l'iPhone et l'iPad
 * à récupérer le nouvel app.js?v=retour-coffres-test-v2.
 */

const CACHE_NAME = "cis-test-20261212-v1";


/*
 * Fichiers nécessaires au fonctionnement
 * de l'application hors connexion.
 */

const FICHIERS_APPLICATION = ["./isolation-test.js?v=20261212-test","./interface-personnelle.js","./equipe-evolution.js",
 "./inventaire-technique.js", "./inventaire-technique.css",

    "./",

    "./qr-pdf-local.js?v=thermique-1015-v5",
    "./index.html",
    "./vsav-sans-stock.js?v=selection-vsav-v2",
    "./suivi-vsav.js?v=selection-vsav-v2",

    "./app.js?v=20261212-test",
    "./pharmacie-categories.js?v=correctif-spv-sync-20261105-v1",
    "./formations-commun.js",
    "./formations.js?v=retours-fiables-test-v1",
    "./formations.css",

    "./travail-equipe.js?v=retours-fiables-test-v1",
    "./fiche-garde.js?v=retours-fiables-test-v1",
    "./fiche-garde-pdf.js",
    "./fiche-garde.css",
    "./fiche-fin-garde-modele.pdf",

    "./notifications-history.js",

    "./style.css",

    "./manifest.json",

    "./supabase-config.js?v=20261212-test",

    "./icon-192.png",

    "./icon-512.png",

    "./apple-touch-icon.png",

    "./profil-logo-admin.png",

    "./profil-logo-pilotage.svg",

    "./fond-connexion.png",

    "./fond-connexion-pc.png",

    "./logo-version-pc.png",

    "./plan-caserne.png"

];


/* =========================================================
   INSTALLATION
   ========================================================= */

self.addEventListener(
    "install",
    function (event) {

        console.log(
            "Installation du Service Worker V83..."
        );


        event.waitUntil(

            caches
                .open(
                    CACHE_NAME
                )
                .then(
                    function (cache) {

                        console.log(
                            "Mise en cache de l'application..."
                        );


                        return Promise.all(
                            FICHIERS_APPLICATION.map(
                                async function (fichier) {

                                    const requete =
                                        new Request(
                                            fichier,
                                            {
                                                cache:
                                                    "reload"
                                            }
                                        );

                                    const reponse =
                                        await fetch(
                                            requete
                                        );

                                    if (
                                        !reponse ||
                                        !reponse.ok
                                    ) {
                                        throw new Error(
                                            "Impossible de mettre à jour : " +
                                            fichier
                                        );
                                    }

                                    await cache.put(
                                        fichier,
                                        reponse.clone()
                                    );

                                }
                            )
                        );

                    }
                )
        );

    }
);



/* =========================================================
   ACTIVATION MANUELLE D'UNE MISE À JOUR
   ========================================================= */

self.addEventListener(
    "message",
    function (event) {

        if (
            event.data &&
            event.data.type ===
            "SKIP_WAITING"
        ) {

            self.skipWaiting();

        }

    }
);


/* =========================================================
   ACTIVATION
   ========================================================= */

self.addEventListener(
    "activate",
    function (event) {

        console.log(
            "Activation du Service Worker V58..."
        );


        event.waitUntil(

            caches
                .keys()
                .then(
                    function (nomsCaches) {

                        return Promise.all(

                            nomsCaches
                                .filter(
                                    function (nom) {

                                        return (
                                            nom !==
                                            CACHE_NAME
                                        );

                                    }
                                )
                                .map(
                                    function (nom) {

                                        console.log(
                                            "Suppression ancien cache :",
                                            nom
                                        );


                                        return caches.delete(
                                            nom
                                        );

                                    }
                                )

                        );

                    }
                )
                .then(
                    function () {

                        /*
                         * Prend immédiatement le contrôle
                         * des pages ouvertes.
                         */

                        return self.clients.claim();

                    }
                )

        );

    }
);


/* =========================================================
   REQUETES
   ========================================================= */



/* =========================================================
   NOTIFICATIONS WEB PUSH
   Compatible Android + PWA iPhone/iPad
   ========================================================= */

self.addEventListener(
    "fetch",
    function (event) {

        /*
         * On ne traite que les requêtes GET.
         */
        if (
            event.request.method !==
            "GET"
        ) {
            return;
        }


        const url =
            new URL(
                event.request.url
            );


        /*
         * IMPORTANT :
         * on ne met JAMAIS en cache les requêtes vers
         * Supabase, le CDN JavaScript ou un autre domaine.
         *
         * Ainsi les stocks, interventions et consommations
         * sont toujours lus directement depuis Supabase.
         */
        if (
            url.origin !==
            self.location.origin
        ) {
            return;
        }


        event.respondWith(

            fetch(
                new Request(
                    event.request,
                    {
                        cache:
                            "no-store"
                    }
                )
            )
                .then(
                    async function (
                        reponseReseau
                    ) {

                        if (
                            reponseReseau &&
                            reponseReseau.status === 200 &&
                            reponseReseau.type !== "opaque"
                        ) {

                            const cache =
                                await caches.open(
                                    CACHE_NAME
                                );

                            await cache.put(
                                event.request,
                                reponseReseau.clone()
                            );

                        }

                        return reponseReseau;

                    }
                )
                .catch(
                    async function () {

                        const reponseCache =
                            await caches.match(
                                event.request,
                                {ignoreSearch:url.pathname.endsWith("/plan-caserne.png")}
                            );

                        if (
                            reponseCache
                        ) {
                            return reponseCache;
                        }

                        if (
                            event.request.mode ===
                            "navigate"
                        ) {
                            return caches.match(
                                "./index.html"
                            );
                        }

                        return new Response(
                            "",
                            {
                                status: 503,
                                statusText:
                                    "Hors connexion"
                            }
                        );

                    }
                )

        );

    }
);

























