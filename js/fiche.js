// ══════════════════════════════════════════════════════════════
// FICHE D'UN PLAT : quand on touche une carte du menu, une page s'ouvre
// avec la grande photo, l'histoire du plat (js/histoires.js),
// sa composition et le bouton pour l'ajouter au panier.
// Le bouton « + » des cartes ajoute toujours directement, comme avant.
// Le style est dans flottant.css (partie « FICHE D'UN PLAT »).
// ══════════════════════════════════════════════════════════════
(function() {
    const fiche = document.createElement('div');
    fiche.className = 'fiche';
    fiche.hidden = true;
    fiche.setAttribute('role', 'dialog');
    fiche.setAttribute('aria-modal', 'true');
    fiche.setAttribute('aria-labelledby', 'ficheNom');
    document.body.appendChild(fiche);

    let idOuvert = null;
    const RETOUR = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>';
    const FLECHE = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';

    function nomRubrique(cat) {
        const r = RUBRIQUES.find(function(x) { return x.id === cat; });
        return r ? r.titre : 'Menu';
    }

    // Plat à variantes : la liste des choix, chacun avec son prix et ses boutons − / +
    function htmlVariantes(plat) {
        const total = quantiteDe(plat);
        return '<div class="fiche-variantes" id="ficheVariantes"><h3>Choisis ' + (plat.cat === 'alcool' || plat.cat === 'boissons' ? 'ta boisson' : 'ta variante') + '</h3>' +
            plat.variantes.map(function(v) {
                const q = panier[v.id] || 0;
                return '<div class="variante' + (q ? ' choisie' : '') + '" data-photo="' + (v.photo || '') + '">' +
                    (v.photo ? '<img class="variante-img" src="' + v.photo + '" alt="" loading="lazy">' : '') +
                    '<div class="variante-info"><b>' + v.nomCourt + '</b>' + (v.desc ? '<small>' + v.desc + '</small>' : '') + '</div>' +
                    '<span class="variante-prix">' + formatPrix(prixFinal(v)) + '</span>' +
                    '<div class="variante-qte">' +
                        (q ? '<button type="button" data-fiche="moins" data-var="' + v.id + '" aria-label="Retirer un ' + v.nom + '">−</button><span>' + q + '</span>' : '') +
                        '<button type="button" data-fiche="plus" data-var="' + v.id + '" aria-label="Ajouter un ' + v.nom + '">+</button>' +
                    '</div></div>';
            }).join('') + '</div>' +
            (total ? '<a href="#/panier" class="btn-ghost fiche-voir">Voir mon panier (' + total + ')</a>' : '');
    }

    function htmlBouton(plat) {
        // Plat pas encore lancé : un cadenas et le compte à rebours, pas de bouton
        if (estVerrouille(plat)) {
            const l = lancementDe(plat);
            return '<div class="fiche-verrou"><span>🔒</span><div><b>' + l.emoji + ' ' + l.titre + '</b>' +
                '<small>Débloqué le ' + dateLisible(plat) + ' · dans ' + tempsAvantLancement(plat) + '</small>' +
                (plat.variantes ? '<small>Au choix : ' + plat.variantes.map(function(v) { return v.nomCourt; }).join(', ') + '</small>' : '') +
                '</div></div>';
        }
        if (plat.variantes) return htmlVariantes(plat);
        const qte = panier[plat.id] || 0;
        if (!qte) {
            return '<button type="button" class="btn-primary fiche-ajouter" data-fiche="plus">Ajouter au panier · ' + formatPrix(prixFinal(plat)) + '</button>';
        }
        return '<div class="fiche-qte">' +
            '<button type="button" data-fiche="moins" aria-label="Retirer">−</button>' +
            '<span><b>' + qte + '</b> ajouté' + (qte > 1 ? 's' : '') + '</span>' +
            '<button type="button" data-fiche="plus" aria-label="Ajouter">+</button>' +
            '</div>' +
            '<a href="#/panier" class="btn-ghost fiche-voir">Voir le panier</a>';
    }

    // Favori + J'aime (js/avis.js) : le total montre combien de clients aiment ce plat
    function htmlAvis(plat) {
        if (typeof AVIS === 'undefined') return '';
        const fav = AVIS.estFavori(plat.id), aime = AVIS.aime(plat.id), n = AVIS.nbAime(plat.id);
        return '<button type="button" class="fiche-avis' + (aime ? ' actif' : '') + '" data-fiche="aime" aria-pressed="' + aime + '">' +
                ICONE_POUCE + '<span>' + (aime ? 'Tu aimes' : 'J’aime') + '</span>' +
                '<small>' + (n ? AVIS.format(n) + ' client' + (n > 1 ? 's aiment' : ' aime') : 'Sois le premier à aimer') + '</small></button>' +
            '<button type="button" class="fiche-avis fav' + (fav ? ' actif' : '') + '" data-fiche="favori" aria-pressed="' + fav + '">' +
                ICONE_COEUR + '<span>' + (fav ? 'Dans tes favoris' : 'Favori') + '</span></button>';
    }

    function dessiner(plat) {
        const h = (typeof HISTOIRES !== 'undefined' && HISTOIRES[plat.id]) || null;
        let prix = '<span class="fiche-prix">' + (plat.variantes ? 'Dès ' : '') + formatPrix(prixMini(plat)) + '</span>';
        if (plat.promo) prix += ' <s>' + formatPrix(plat.prix) + '</s>';

        fiche.classList.toggle('bloquee', estVerrouille(plat));   // photo floue en noir et blanc : le plat reste un mystère (flottant.css)
        fiche.innerHTML =
            '<div class="fiche-boite">' +
                '<nav class="fiche-fil" aria-label="Fil d’Ariane">' +
                    '<button type="button" class="fiche-retour" data-fiche="fermer" aria-label="Retour au menu">' + RETOUR + '</button>' +
                    '<button type="button" class="fiche-lien" data-fiche="menu">Menu</button>' + FLECHE +
                    '<button type="button" class="fiche-lien" data-fiche="rubrique" data-rubrique="' + plat.cat + '">' + nomRubrique(plat.cat) + '</button>' + FLECHE +
                    '<b>' + plat.nom + '</b>' +
                '</nav>' +
                '<div class="fiche-corps">' +
                    // « photo » (si le plat en a une) : une vraie photo dans la fiche ; sinon le sticker du menu
                    (plat.photo
                        ? '<div class="fiche-photo vraie"><img src="' + plat.photo + '" alt="' + plat.nom + '"></div>'
                        : '<div class="fiche-photo">' + htmlImage(plat) + '</div>') +
                    '<div class="fiche-texte">' +
                        '<div class="fiche-badges">' +
                            (plat.badge ? '<span class="plat-badge">' + plat.badge + '</span>' : '') +
                            (plat.promo ? '<span class="plat-badge promo">-' + plat.promo + ' %</span>' : '') +
                        '</div>' +
                        '<h2 id="ficheNom">' + plat.nom + '</h2>' +
                        '<p class="fiche-accroche">' + (h ? h.accroche : (plat.desc || '')) + '</p>' +
                        (h ? '<p class="fiche-histoire">' + h.histoire + '</p>' : '') +
                        '<p class="fiche-prix-ligne">' + prix + (plat.kermones ? ' · <span class="plat-kermones">+' + plat.kermones + ' Kermones</span>' : '') + '</p>' +
                        '<div class="fiche-avis-ligne">' + htmlAvis(plat) + '</div>' +
                        '<div class="fiche-actions">' + htmlBouton(plat) + '</div>' +
                    '</div>' +
                '</div>' +
                (h && h.compo && h.compo.length ?
                    '<section class="fiche-compo"><h3>La composition</h3><ul>' +
                    h.compo.map(function(c) { return '<li>' + c + '</li>'; }).join('') + '</ul></section>' : '') +
                (plat.cat === 'alcool' ? '<p class="menu-note">Réservé aux plus de 18 ans. L’abus d’alcool est dangereux pour la santé.</p>' : '') +
            '</div>';
    }

    window.ouvrirFiche = function(id, versChoix) {
        const plat = trouverPlat(id);
        if (!plat || !plat.nom) return;
        idOuvert = id;
        dessiner(plat);
        fiche.hidden = false;
        fiche.scrollTop = 0;
        document.body.classList.add('fiche-ouverte');
        // Le bouton « retour » du téléphone ferme la fiche au lieu de quitter le menu
        history.pushState({ fiche: id }, '', location.href);
        const retour = fiche.querySelector('.fiche-retour');
        if (retour) retour.focus({ preventScroll: true });
        // Touché depuis le « + » : on descend directement aux choix
        const choix = versChoix && document.getElementById('ficheVariantes');
        if (choix) setTimeout(function() { choix.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 120);
    };

    function fermer(depuisRetour) {
        if (fiche.hidden) return;
        fiche.hidden = true;
        idOuvert = null;
        document.body.classList.remove('fiche-ouverte');
        if (!depuisRetour && history.state && history.state.fiche) history.back();
    }

    fiche.addEventListener('click', function(e) {
        const b = e.target.closest('[data-fiche]');
        if (e.target === fiche) return fermer();
        // Toucher une variante (ou l'ajouter) : sa photo prend la place de la grande photo
        const ligne = e.target.closest('.variante');
        const grande = fiche.querySelector('.fiche-photo.vraie img');
        if (ligne && grande && ligne.dataset.photo && grande.getAttribute('src') !== ligne.dataset.photo) {
            grande.src = ligne.dataset.photo;
            grande.animate([{ opacity: 0.3, transform: 'scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 280, easing: 'ease-out' });
        }
        if (!b) {
            if (e.target.closest('.fiche-voir')) fermer(true);   // le lien change déjà l'écran
            return;
        }
        const action = b.dataset.fiche;
        if (action === 'fermer') return fermer();
        // « Menu » : retour en haut du menu ; « Plats », « Boissons »… : retour à cette rubrique
        if (action === 'menu' || action === 'rubrique') {
            const cible = action === 'menu' ? document.getElementById('ecran-menu') : document.getElementById('rub-' + b.dataset.rubrique);
            function descendre() { setTimeout(function() { if (cible) cible.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60); }
            // Fermer la fiche fait un « retour » dans l'historique, qui remet l'ancienne position :
            // on attend qu'il soit fini avant de descendre à la rubrique
            if (history.state && history.state.fiche) window.addEventListener('popstate', descendre, { once: true });
            else descendre();
            fermer();
            return;
        }
        if (action === 'aime') return AVIS.basculerAime(idOuvert);
        if (action === 'favori') return AVIS.basculerFavori(idOuvert);
        const cible = b.dataset.var || idOuvert;   // une variante, ou le plat lui-même
        if (action === 'plus') { changerQuantite(cible, +1); if (navigator.vibrate) navigator.vibrate(12); }
        if (action === 'moins') changerQuantite(cible, -1);
    });

    // Le panier change (ici ou ailleurs) : on met à jour le bouton de la fiche
    document.addEventListener('panier:maj', function() {
        if (!idOuvert) return;
        const zone = fiche.querySelector('.fiche-actions');
        if (zone) zone.innerHTML = htmlBouton(trouverPlat(idOuvert));
    });
    document.addEventListener('avis:maj', function(e) {
        if (!idOuvert || (e.detail && e.detail !== idOuvert)) return;
        const zone = fiche.querySelector('.fiche-avis-ligne');
        if (zone) zone.innerHTML = htmlAvis(trouverPlat(idOuvert));
    });
    window.addEventListener('popstate', function() { fermer(true); });
    window.addEventListener('hashchange', function() { fermer(true); });
    document.addEventListener('keydown', function(e) { if (e.key === 'Escape') fermer(); });
})();
