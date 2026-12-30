// Écouteur mis à jour pour piloter l'intégralité de la palette (P, T, Z, 0, 9)
const boutonsOutils = document.querySelectorAll('.tool-btn');

function gererLogiquePalette(btn, e) {

	// SÉCURITÉ : Si c'est le bouton couleur, on stoppe la logique d'outil de tracé
	if (btn.id === 'indicateur-couleur-tactique' || btn.id === 'btn-start-playlist') return;
	
	
	// NOUVEAU : Si c'est le bouton annuler ou effacer, on ne change pas l'outil actif de la palette
	if (btn.id === 'btn-undo-lines' || btn.id === 'btn-clear-lines') return;
	
	if (e.cancelable) e.preventDefault();

	const toolSelected = btn.getAttribute('data-tool');

	const cyclerOption = (valeurActuelle, tableauOptions) => {
		const indexActuel = tableauOptions.indexOf(valeurActuelle);
		const indexSuivant = (indexActuel + 1) % tableauOptions.length;
		return tableauOptions[indexSuivant];
	};

	// --- CE BLOC S'EXÉCUTE UNIQUEMENT À PARTIR DU DEUXIÈME CLIC CONSÉCUTIF ---
	if (window.outilTraceActif === toolSelected) {
		if (toolSelected === 'pointContact') {
			window.pourcentageContactCourant -= 10;
			if (window.pourcentageContactCourant < 0) {
				window.coteContactCourant = window.coteContactCourant * -1;
				window.pourcentageContactCourant = 100;
			}
		} else if (toolSelected === 'cible') {
			window.quadrantCibleCourant = cyclerOption(window.quadrantCibleCourant, [0, 1, 2, 3]);
		} else if (toolSelected === 'carre') {
			window.tailleCarreCourante = cyclerOption(window.tailleCarreCourante, [95, 135, 180]);
				} else if (toolSelected === 'effetBlanche') {
			window.niveauForceCourant = cyclerOption(
				window.niveauForceCourant,
				[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20]
			);


			if (window.niveauForceCourant === 0) {
				const btnSelect = document.querySelector('.tool-btn[data-tool="select"]');
				if (btnSelect) {
					window.outilTraceActif = "select";
					boutonsOutils.forEach(b => b.classList.remove('active'));
					btnSelect.classList.add('active');
					const canvas = document.getElementById('drawing-canvas');
					if (canvas) canvas.style.pointerEvents = 'none';
				}
				rafraichirTexteBoutonsPalette();
				if (typeof window.redessinerToutesLesLignes === "function") window.redessinerToutesLesLignes();
				return;
			}
		} else if (toolSelected === 'repereX') {
			// ÉTAPE 1 : Si on est à 4 branches, on passe à 6 branches
			if (!window.repereXEstUnCercle && window.nombreBranchesRepereX === 4 && window.repereXTexte === null) {
				window.nombreBranchesRepereX = 6;
			}
			// ÉTAPE 2 : Si on est à 6 branches, on bascule sur le Cercle
			else if (!window.repereXEstUnCercle && window.nombreBranchesRepereX === 6 && window.repereXTexte === null) {
				window.repereXEstUnCercle = true;
			}
			// ÉTAPE 3 : Si on est sur le Cercle, on commence le cycle des lettres avec "A"
			else if (window.repereXEstUnCercle && window.repereXTexte === null) {
				window.repereXEstUnCercle = false;
				window.repereXTexte = cycleCaracteres[0];
			}
			// ÉTAPE 4 : Si on a du texte, on avance dans le tableau ou on réinitialise à 4 branches
			else if (window.repereXTexte !== null) {
				const indexActuel = cycleCaracteres.indexOf(window.repereXTexte);
				if (indexActuel >= 0 && indexActuel < cycleCaracteres.length - 1) {
					window.repereXTexte = cycleCaracteres[indexActuel + 1];
				} else {
					// Retour au point de départ parfait (Étoile à 4 branches)
					window.repereXTexte = null;
					window.nombreBranchesRepereX = 4;
					window.repereXEstUnCercle = false;
				}
			}
		}
		rafraichirTexteBoutonsPalette();
		if (typeof window.redessinerToutesLesLignes === "function") window.redessinerToutesLesLignes();
		return;

	}

		// --- TOUT PREMIER CLIC : INITIALISATION DE L'OUTIL ---
	// Sauvegarde l'outil comme précédent s'il ne s'agit pas de l'outil de sélection par défaut
	if (window.outilTraceActif !== "select") {
		window.dernierOutilValide = window.outilTraceActif;
	}

	boutonsOutils.forEach(b => b.classList.remove('active'));
	btn.classList.add('active');
	window.outilTraceActif = toolSelected;


	// Application stricte des configurations de base sans rotation
	if (toolSelected === 'pointContact') {
		window.pourcentageContactCourant = 100;
		window.coteContactCourant = 1;
	}
	if (toolSelected === 'repereX') {
		window.nombreBranchesRepereX = 4;
		window.repereXEstUnCercle = false;
		window.repereXTexte = null;
	}
	if (toolSelected === 'effetBlanche') {
		window.niveauForceCourant = 10;
	}

        // --- TOUT PREMIER CLIC : INITIALISATION DE L'OUTIL ---
	// ... (vos lignes existantes pointContact, repereX, effetBlanche) ...

	if (toolSelected === 'zoneTactique') {
        // Permet d'indiquer à l'utilisateur l'état global actuel (ex: édition active)
 	   const elZone = btn.querySelector('[data-i18n="zoneTactique"]') || btn;
	elZone.textContent = window.TRAD_OUTILS.zoneActive;
		
	}


		const canvas = document.getElementById('drawing-canvas');
	if (canvas) {
		// CORRECTION : L'outil paintPocket a besoin de laisser passer le clic à travers le canvas ou d'activer le pointeur
		if (window.outilTraceActif !== "select") {
			canvas.style.pointerEvents = 'auto';
		} else {
			canvas.style.pointerEvents = 'none';
		}
	}


	rafraichirTexteBoutonsPalette();
	if (typeof window.redessinerToutesLesLignes === "function") window.redessinerToutesLesLignes();
}

// Trouvez ce bloc à la fin de la configuration de votre palette (Source 2)
// et remplacez-le par cette version sécurisée :

boutonsOutils.forEach(btn => {
	// ÉCHAPPE COMPLÈTEMENT LE BOUTON COULEUR POUR ÉVITER LES CONFLITS IOS
	if (btn.id === 'indicateur-couleur-tactique' || btn.id === 'btn-start-playlist') return;

	// Pour l'iPad / iPhone
	btn.addEventListener('touchstart', (e) => {
		gererLogiquePalette(btn, e);
	}, {
		passive: false
	});

	// Pour l'ordinateur de bureau (PC/Mac)
	btn.addEventListener('click', (e) => {
		if (e.pointerType === 'touch' || (e.clientX === 0 && e.clientY === 0)) return;
		gererLogiquePalette(btn, e);
	});
});


// Échantillonne une courbe de Bézier quadratique en segments pour une détection précise
function echantillonnerCourbeQuadratique(p1, cp, p2, steps = 16) {
	if (!cp) return [p1, p2];
	const pts = [];
	for (let i = 0; i <= steps; i++) {
		const t = i / steps;
		const invT = 1 - t;
		pts.push({
			x: invT * invT * p1.x + 2 * invT * t * cp.x + t * t * p2.x,
			y: invT * invT * p1.y + 2 * invT * t * cp.y + t * t * p2.y
		});
	}
	return pts;
}





// Fonction utilitaire pour convertir le format rgb(r, g, b) du DOM en hexadécimal #ffffff requis par l'input color
function rgb2hex(rgb) {
	if (!rgb) return null;
	const match = rgb.match(/^rgb\((\d+),\s*(\d+),\s*(\d+)\)$/);
	if (!match) return null;
	return "#" + match.slice(1).map(x => parseInt(x).toString(16).padStart(2, '0')).join('');
}

// [MODIFICATION] Remplacer le début de la fonction rafraichirTexteBoutonsPalette() par ceci :

function rafraichirTexteBoutonsPalette() {
	const T = window.TRAD_OUTILS;
	if (!T) return;

	// Fonction utilitaire pour cibler l'élément possédant le data-i18n correspondant
	const setI18n = (key, texte) => {
		const el = document.querySelector(`[data-i18n="${key}"]`);
		if (el && texte) el.textContent = texte;
	};

	// --- 1. RÉCUPÉRATION DYNAMIQUE DE LA COULEUR ---
	const colorSelect = document.getElementById('marker-color');

	// Si une bille est sélectionnée, on convertit son style de couleur RGB en HEX pour mettre à jour la valeur de l'input
	if (colorSelect && window.billeSelectionneeCourante) {
		const rgbCouleur = window.billeSelectionneeCourante.style.backgroundColor;
		const hexCouleur = rgb2hex(rgbCouleur);
		if (hexCouleur) {
			colorSelect.value = hexCouleur;
		}
	}

	if (window.outilTraceActif !== 'paintPocket') {
		setI18n('paintPocket', T.paintPocket);
	}

	let couleurSelectionnee = colorSelect ? colorSelect.value : '#ffffff';

	if (window.billeSelectionneeCourante) {
		couleurSelectionnee = window.billeSelectionneeCourante.style.backgroundColor;
	}

	// --- 2. MISE À JOUR DU NOUVEAU BOUTON INDICATEUR UNIQUE ---
	const boutonCouleur = document.getElementById('indicateur-couleur-tactique');
	if (boutonCouleur) {
		const previewBox = boutonCouleur.querySelector('.color-preview-box');
		if (previewBox) {
			previewBox.style.transition = "background-color 0.35s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.35s ease";
			previewBox.style.backgroundColor = couleurSelectionnee;
			previewBox.style.boxShadow = `0 0 6px ${couleurSelectionnee}`;
		}
	}

	// --- 3. LOGIQUE DES AUTRES BOUTONS DE LA PALETTE (VIA DATA-I18N) ---
	if (window.repereXTexte) {
		setI18n('repereX', T.repereXTxt.replace('{t}', window.repereXTexte));
	} else if (window.repereXEstUnCercle) {
		setI18n('repereX', T.repereXCercle);
	} else {
		setI18n('repereX', T.repereXBr.replace('{n}', window.nombreBranchesRepereX));
	}

	const labelQuadrant = T.quadrants[window.quadrantCibleCourant] || T.quadrants[0];
	setI18n('cible', T.cibleQuad.replace('{q}', labelQuadrant));

	const labelTaille = T.tailles[window.tailleCarreCourante] || T.tailles[95];
	setI18n('carre', T.carreTaille.replace('{s}', labelTaille));

	if (window.pourcentageContactCourant === 100) {
		setI18n('pointContact', T.contactPlein);
	} else {
		const coteStr = window.coteContactCourant === 1 ? T.coteG : T.coteD;
		setI18n('pointContact', T.contactPct
			.replace('{p}', window.pourcentageContactCourant)
			.replace('{c}', coteStr)
		);
	}

		if (window.niveauForceCourant === 0) {
		setI18n('effetBlanche', T.effetAucun);
	} else {
		const pourcentageForce = window.niveauForceCourant * 5;
		setI18n('effetBlanche', T.effetPct.replace('{p}', pourcentageForce));
	}


	if (window.outilTraceActif !== 'zoneTactique') {
		setI18n('zoneTactique', T.zoneTactique);
	}
}



// Fonction universelle pour cycler dans un tableau d'options
function cyclerOption(valeurActuelle, tableauOptions) {
	const indexActuel = tableauOptions.indexOf(valeurActuelle);
	// Trouve l'index suivant, s'il dépasse la taille du tableau, il revient à 0
	const indexSuivant = (indexActuel + 1) % tableauOptions.length;
	return tableauOptions[indexSuivant];
}

// Extraction universelle des coordonnées qu'il s'agisse d'un clic (PC) ou d'un Touch (iPad)
function obtenirCoordonneesEvenement(e, tableElement) {
	const rect = tableElement.getBoundingClientRect();
	let clientX, clientY;

	if (e.touches && e.touches.length > 0) {
		clientX = e.touches[0].clientX;
		clientY = e.touches[0].clientY;
	} else {
		clientX = e.clientX;
		clientY = e.clientY;
	}

	return {
		x: Math.round(clientX - rect.left),
		y: Math.round(clientY - rect.top)
	};
}

document.addEventListener("DOMContentLoaded", () => {
	const canvas = document.getElementById('drawing-canvas');
	if (!canvas) return;
	const ctx = canvas.getContext('2d');
	const table = document.getElementById('pool-table');

	const colorSelect = document.getElementById('marker-color');
	const clearBtn = document.getElementById('btn-clear-lines');
	const undoBtn = document.getElementById('btn-undo-lines');
	const dashedCheck = document.getElementById('chk-dashed-lines');
	const toggleDrawingsCheck = document.getElementById('chk-toggle-drawings');

	let isDrawing = false;

	let isDraggingForme = false;
	let dragOffsetFormeX = 0;
	let dragOffsetFormeY = 0;
	window.formeTactiqueSelectionnee = null;



	let currentLine = null;
	let startPoint = null;
	let isCtrlPressed = false;
	let isShiftPressed = false;

	if (typeof chkMagnetism !== "undefined" && chkMagnetism) {
		chkMagnetism.addEventListener('change', () => {
			if (typeof rafraichirListeLateraleBilles === "function") {
				rafraichirListeLateraleBilles();
			}
		});
	}

	// === ADAPTATION APERÇU FANTÔME ===
	let outilActif = null;
	let mouseX = 0;
	let mouseY = 0;
	let animationFrameId = null;

	table.addEventListener('mousemove', (e) => {
		const rect = table.getBoundingClientRect();
		mouseX = Math.round(e.clientX - rect.left);
		mouseY = Math.round(e.clientY - rect.top);

		// Modifié pour réagir si la palette OU le clavier est utilisé
		const aUnOutilActif = outilActif || ['cible', 'carre', 'effetBlanche', 'repereX', 'pointContact', 'ghostBall', 'postit'].includes(window.outilTraceActif);
		if (!aUnOutilActif) return;
		if (animationFrameId) return;

		animationFrameId = requestAnimationFrame(() => {
			window.redessinerToutesLesLignes();
			animationFrameId = null;
		});
	});

function pivoterGhostSelectionne(deltaDegres, reinitialiserPlein = false) {
	const formeGhost = window.formeTactiqueSelectionnee;
	if (!formeGhost || !formeGhost.estGhostBall || !formeGhost.points || !formeGhost.points.length) return;

	// --- CAS 1 BANDE : Déplace le point de visée bleu sur la bande ---
	if (formeGhost.modeBandeAvant && formeGhost.pointRebond) {
		const minX = 31, maxX = 761, minY = 30, maxY = 370;
		const rb = formeGhost.pointRebond;

		if (reinitialiserPlein && formeGhost.cibleCentre && formeGhost.blancheCentre) {
			if (Math.abs(rb.y - minY) < 2 || Math.abs(rb.y - maxY) < 2) {
				const bandeY = (Math.abs(rb.y - minY) < 2) ? minY : maxY;
				const mirrorY = 2 * bandeY - formeGhost.cibleCentre.y;
				const t = (bandeY - formeGhost.blancheCentre.y) / ((mirrorY - formeGhost.blancheCentre.y) || 1);
				rb.x = Math.max(minX, Math.min(maxX, formeGhost.blancheCentre.x + t * (formeGhost.cibleCentre.x - formeGhost.blancheCentre.x)));
			} else {
				const bandeX = (Math.abs(rb.x - minX) < 2) ? minX : maxX;
				const mirrorX = 2 * bandeX - formeGhost.cibleCentre.x;
				const t = (bandeX - formeGhost.blancheCentre.x) / ((mirrorX - formeGhost.blancheCentre.x) || 1);
				rb.y = Math.max(minY, Math.min(maxY, formeGhost.blancheCentre.y + t * (formeGhost.cibleCentre.y - formeGhost.blancheCentre.y)));
			}
		} else {
			const pasPx = deltaDegres * 4;
			if (Math.abs(rb.y - minY) < 2 || Math.abs(rb.y - maxY) < 2) {
				rb.x = Math.max(minX, Math.min(maxX, rb.x + pasPx));
			} else {
				rb.y = Math.max(minY, Math.min(maxY, rb.y + pasPx));
			}
		}

		// CORRECTION ICI : ajout de [0] sur formeGhost.points[0]
		const resBande = dessinerBilleFantome(formeGhost.points[0].x, formeGhost.points[0].y, formeGhost.couleur, formeGhost);
		formeGhost.points = [{ x: resBande.x, y: resBande.y }];
		formeGhost.cibleCentre = resBande.cibleCentre;
		formeGhost.couleurCible = resBande.couleurCible;
		formeGhost.expireBadgeLe = Date.now() + 2500;

		if (resBande.pctImpact !== null) {
			const panneauImpact = window.dessinsSauvegardes.find(
				d => d.estPointContact && d.lieAGhostId === formeGhost.ghostId
			);
			if (panneauImpact) {
				panneauImpact.pourcentage = resBande.pctImpact;
				panneauImpact.cote = resBande.coteImpact;
			}
		}
		window.redessinerToutesLesLignes();
		return;
	}

	// --- CAS DIRECT : Rotation classique autour de la bille cible ---
	if (!formeGhost.cibleCentre) return;
	let angleCible;

	if (reinitialiserPlein) {
		let blanchePos = formeGhost.blancheCentre;
		if (Array.isArray(activeBalls)) {
			const cueBall = activeBalls.find(b => b.getAttribute('data-id') === '0');
			if (cueBall && cueBall.style.display !== 'none') {
				blanchePos = {
					x: (parseFloat(cueBall.style.left) || 0) + 12,
					y: (parseFloat(cueBall.style.top) || 0) + 12
				};
			}
		}
		if (!blanchePos) return;
		angleCible = Math.atan2(blanchePos.y - formeGhost.cibleCentre.y, blanchePos.x - formeGhost.cibleCentre.x);
		formeGhost.blancheCentre = blanchePos;
	} else {
		// CORRECTION ICI : ajout de [0] sur formeGhost.points[0]
		const ptActuel = formeGhost.points[0];
		angleCible = Math.atan2(ptActuel.y - formeGhost.cibleCentre.y, ptActuel.x - formeGhost.cibleCentre.x);
		angleCible -= (deltaDegres * Math.PI) / 180;
	}

	const resultatGhost = dessinerBilleFantome(0, 0, formeGhost.couleur, formeGhost, angleCible);
	formeGhost.points = [{ x: resultatGhost.x, y: resultatGhost.y }];
	formeGhost.expireBadgeLe = Date.now() + 2500;

	if (resultatGhost.pctImpact !== null) {
		const panneauImpact = window.dessinsSauvegardes.find(
			d => d.estPointContact && d.lieAGhostId === formeGhost.ghostId
		);
		if (panneauImpact) {
			panneauImpact.pourcentage = resultatGhost.pctImpact;
			panneauImpact.cote = resultatGhost.coteImpact;
		}
	}
	window.redessinerToutesLesLignes();
}

window.animationGhostEnCours = false;
window.vitesseAnimationGhost = 1; // 1 = Normal, 0.5 = Ralenti, 0.25 = Super ralenti
window.maintenirPositionFinaleGhost = false;
window.etatInitialBillesAvantAnim = null;

window.replacerBillesApresAnimation = function() {
	if (!window.etatInitialBillesAvantAnim) return;

	window.etatInitialBillesAvantAnim.forEach(({ el, etatInit }) => {
	el.classList.remove('pocketing');
	el.style.transform = '';
	el.style.boxShadow = '';
	el.style.zIndex = '10';
	el.style.removeProperty('--drop-duration');
	

	el.style.removeProperty('--num-x');
	el.style.removeProperty('--num-y');
	el.style.removeProperty('--num-rot');
	el.style.removeProperty('--num-scale');
	el.style.removeProperty('--num-opacity');
	el.style.removeProperty('--stripe-dir');
	el.style.removeProperty('--stripe-shift');
	for (let d = 1; d <= 6; d++) {
		el.style.removeProperty(`--dot${d}-x`);
		el.style.removeProperty(`--dot${d}-y`);
		el.style.removeProperty(`--dot${d}-scale`);
		el.style.removeProperty(`--dot${d}-opacity`);
	}
	delete el.dataset.rollPrevX;
	delete el.dataset.rollPrevY;
	delete el.dataset.nx;
	delete el.dataset.ny;
	delete el.dataset.nz;
	delete el.dataset.sx;
	delete el.dataset.sy;
	delete el.dataset.sz;
	delete el.dataset.stripePhase;
	el.style.left = etatInit.left;
	el.style.top = etatInit.top;
	el.style.display = etatInit.display;
});


	window.etatInitialBillesAvantAnim = null;
	if (typeof rafraichirListeLateraleBilles === "function") rafraichirListeLateraleBilles();
	if (typeof window.redessinerToutesLesLignes === "function") window.redessinerToutesLesLignes();
};


function lancerAnimationGhost() {
	window._promesseFinAnimGhost = null;

	if (window.etatInitialBillesAvantAnim) {
		window.replacerBillesApresAnimation();
	}
	const forme = window.formeTactiqueSelectionnee;
	if (!forme || !forme.estGhostBall || window.animationGhostEnCours) return;

	const cueBall = Array.isArray(activeBalls) ? activeBalls.find(b => b.getAttribute('data-id') === '0') : null;
	if (!cueBall || cueBall.style.display === 'none') return;

	forme.blancheCentre = {
		x: (parseFloat(cueBall.style.left) || 0) + 12,
		y: (parseFloat(cueBall.style.top) || 0) + 12
	};

	window.animationGhostEnCours = true;
	dessinerBilleFantome(forme.points[0].x, forme.points[0].y, forme.couleur, forme);
	const animData = forme._animData;
	window.redessinerToutesLesLignes(); // <-- Efface immédiatement les lignes du Ghost

	if (!animData || !animData.cheminBlanche || animData.cheminBlanche.length < 2) {
		window.animationGhostEnCours = false;
		window.redessinerToutesLesLignes();
		return;
	}

	let resoudreFinAnim = null;
	window._promesseFinAnimGhost = new Promise(resolve => { resoudreFinAnim = resolve; });




	const posInitBlanche = {
		left: cueBall.style.left,
		top: cueBall.style.top,
		display: cueBall.style.display || 'flex'
	};
	forme.expireBadgeLe = 0;

		const COEFF_RESTITUTION_BANDE = 0.85;
	const force = Math.max(1, (animData.force || 10) / 2);
	const v0Blanche = 260 + (Math.pow(force, 1.35) * 110);

	const aUnImpact = animData.indexImpactBlanche > 0;
	const stopShotAuChoc = aUnImpact && (animData.cheminBlanche.length - 1 === animData.indexImpactBlanche);

	// Calcul du facteur physique de conservation de vitesse sur la tangente :
	// - Coupe très fine (ex: 5%)  -> facteur ~ 0.99 (conserve presque toute sa vitesse)
	// - Demi-bille (50%)          -> facteur ~ 0.86
	// - Coupe épaisse (ex: 85%)   -> facteur ~ 0.52 (ralentit nettement)
	// - Pleine bille (100%)       -> facteur minimal (0.15 pour un coulé/rétro doux)
	const ratioImpact = (animData.pctImpact !== null && animData.pctImpact !== undefined)
		? Math.max(0, Math.min(1, animData.pctImpact / 100))
		: 0.5;
	const facteurVitessePostImpact = aUnImpact
		? Math.max(0.15, Math.sqrt(Math.max(0, 1 - Math.pow(ratioImpact, 2))))
		: 1.0;

		const construireChronologieSegments = (pts, indicesRebonds, vInit, sArreteALaFin = true, indexChoc = -1, coeffPostChoc = 1.0) => {
		const setRebonds = new Set(indicesRebonds || []);
		const timeline = [];
		let tempsCumuleSec = 0;

		const distances = [];
		let distTotaleParcours = 0;
		for (let i = 0; i < pts.length - 1; i++) {
			const d = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
			distances.push(d);
			distTotaleParcours += d;
		}
		if (distTotaleParcours <= 0.1) return { timeline: [], dureeTotaleMs: 0 };

		// Exposant < 0.5 (0.35) pour adoucir la perte de vitesse sur le tapis
		const EXPOSANT_FREINAGE = 0.35;

		let distParcourue = 0;
		let coeffBandeCumule = 1.0;
		let vitessePrecedente = vInit;

		for (let i = 0; i < pts.length - 1; i++) {
			const dist = distances[i];
			if (dist <= 0.1) continue;

			if (i > 0 && setRebonds.has(i)) {
				coeffBandeCumule *= COEFF_RESTITUTION_BANDE;
			}

			const coeffImpactActif = (indexChoc > 0 && i >= indexChoc) ? coeffPostChoc : 1.0;

			const ratioDebut = distParcourue / distTotaleParcours;
			const ratioFin = Math.min(1, (distParcourue + dist) / distTotaleParcours);
			const estDernierSegment = (i === pts.length - 2 || ratioFin >= 0.999);

			const vTheoDebut = vInit * coeffBandeCumule * coeffImpactActif * Math.pow(Math.max(0.01, 1 - ratioDebut), EXPOSANT_FREINAGE);
			const v0 = Math.min(vitessePrecedente, Math.max(12, vTheoDebut));

			let vFin;
			if (estDernierSegment) {
				vFin = sArreteALaFin ? 0 : Math.min(v0, vInit * coeffBandeCumule * coeffImpactActif * 0.72);
			} else {
				const vTheoFin = vInit * coeffBandeCumule * coeffImpactActif * Math.pow(Math.max(0.01, 1 - ratioFin), EXPOSANT_FREINAGE);
				vFin = Math.min(v0, Math.max(12, vTheoFin));
			}

			// Pondération légèrement plus douce sur l'arrêt final pour éviter le coup de frein brutal
			const vMoyenne = estDernierSegment && sArreteALaFin
				? Math.max(12, v0 * 0.42)
				: Math.max(12, (v0 + vFin) / 2);

			const dureeSegSec = Math.min(5.5, dist / vMoyenne);

			timeline.push({
				origIndex: i,
				p1: pts[i],
				p2: pts[i + 1],
				dist,
				tDebutMs: tempsCumuleSec * 1000,
				tFinMs: (tempsCumuleSec + dureeSegSec) * 1000,
				v0,
				vFin
			});

			vitessePrecedente = vFin;
			tempsCumuleSec += dureeSegSec;
			distParcourue += dist;
		}

		return { timeline, dureeTotaleMs: tempsCumuleSec * 1000 };
	};


	const chronoBlanche = construireChronologieSegments(
		animData.cheminBlanche,
		animData.rebondsBlanche,
		v0Blanche,
		!stopShotAuChoc,
		animData.indexImpactBlanche,
		facteurVitessePostImpact
	);



	let tempsImpactMs = chronoBlanche.dureeTotaleMs;
	let vBlancheAuChoc = v0Blanche * 0.95;
	const idxSegChoc = animData.indexImpactBlanche - 1;

		if (idxSegChoc >= 0 && idxSegChoc < chronoBlanche.timeline.length) {
		const segChoc = chronoBlanche.timeline[idxSegChoc];
		tempsImpactMs = segChoc.tFinMs;
		vBlancheAuChoc = segChoc.vFin;
	}


	const animsCascade = [];
	const sauvegardesBilles = new Map();

	const trajectoiresTriees = [...(animData.trajectoiresCascade || [])].sort(
		(a, b) => (a.profondeur || 0) - (b.profondeur || 0)
	);

	trajectoiresTriees.forEach(traj => {
		const billeEl = Array.isArray(activeBalls)
			? activeBalls.find(b => b.getAttribute('data-id') === String(traj.ballId))
			: null;

		if (!billeEl || billeEl.style.display === 'none' || traj.points.length < 2) return;

		if (!sauvegardesBilles.has(billeEl)) {
			sauvegardesBilles.set(billeEl, {
				left: billeEl.style.left,
				top: billeEl.style.top,
				display: billeEl.style.display || 'flex'
			});
		}

				let distTotaleBille = 0;
		for (let i = 0; i < traj.points.length - 1; i++) {
			distTotaleBille += Math.hypot(traj.points[i + 1].x - traj.points[i].x, traj.points[i + 1].y - traj.points[i].y);
		}

		const vImpactInitiale = vBlancheAuChoc * Math.max(0.12, ratioImpact * 0.95);
		const vPhysiqueSelonDistance = Math.min(v0Blanche * 0.95, 25 + Math.sqrt(distTotaleBille) * 22);
		let tDepartMs = tempsImpactMs;
		let vDepartBille = (traj.profondeur === 0)
			? (traj.empochee ? vImpactInitiale : Math.min(vImpactInitiale, vPhysiqueSelonDistance))
			: vPhysiqueSelonDistance;



		if (traj.parentTrajRef && traj.parentTrajRef._chrono && traj.parentSegIndex >= 0) {
			const segParent = traj.parentTrajRef._chrono.timeline.find(s => s.origIndex === traj.parentSegIndex);
			if (segParent) {
				tDepartMs = traj.parentTrajRef._tDepartMs + segParent.tFinMs;
				// La vitesse transmise ne peut jamais dépasser la vitesse d'arrivée du parent (ex: après 3 bandes)
				const vMaxTransmise = Math.max(18, segParent.vFin * 0.92);
				vDepartBille = traj.empochee ? vMaxTransmise : Math.min(vPhysiqueSelonDistance, vMaxTransmise);
			}
				} else if (traj.parentBallId === '0' && idxSegChoc >= 0 && traj.parentSegIndex >= 0) {
			const targetOrigIdx = traj._exactBlancheSegIndex ?? (idxSegChoc + 1 + traj.parentSegIndex);
			const segTrouve = chronoBlanche.timeline.find(s => s.origIndex === targetOrigIdx);
			if (segTrouve) {
				tDepartMs = segTrouve.tFinMs;

				// Ratio de longueur de tangente restante par rapport à la tangente totale
				const distTangenteRestante = chronoBlanche.timeline
					.filter(s => s.origIndex > targetOrigIdx)
					.reduce((acc, s) => acc + s.dist, 0);
				const distTangenteTotale = chronoBlanche.timeline
					.filter(s => s.origIndex >= animData.indexImpactBlanche)
					.reduce((acc, s) => acc + s.dist, 0);

				const ratioLongueurRestante = distTangenteTotale > 0.1
					? Math.max(0.15, (distTangenteRestante + distTotaleBille) / (distTangenteTotale + distTotaleBille))
					: 0.5;

				// Vitesse proportionnelle à la vitesse d'arrivée de la blanche et à la longueur restante
				vDepartBille = Math.max(18, segTrouve.vFin * 0.92 * ratioLongueurRestante);
			}
		}


		

		const chronoBille = construireChronologieSegments(
			traj.points,
			traj.rebonds,
			vDepartBille,
			!traj.empochee
		);

		traj._chrono = chronoBille;
		traj._tDepartMs = tDepartMs;

		animsCascade.push({
			el: billeEl,
			ballId: String(traj.ballId),
			profondeur: traj.profondeur,
			tDepartMs,
			chrono: chronoBille,
			empoche: traj.empochee
		});
	});

	let dureeTotaleMs = chronoBlanche.dureeTotaleMs;
	animsCascade.forEach(a => {
		dureeTotaleMs = Math.max(dureeTotaleMs, a.tDepartMs + a.chrono.dureeTotaleMs);
	});

	const obtenirPositionSurTimeline = (chrono, ecouleMs) => {
		if (!chrono.timeline.length) return null;
		if (ecouleMs <= 0) return chrono.timeline[0].p1;
		if (ecouleMs >= chrono.dureeTotaleMs) return chrono.timeline[chrono.timeline.length - 1].p2;

		const seg = chrono.timeline.find(s => ecouleMs >= s.tDebutMs && ecouleMs <= s.tFinMs)
			|| chrono.timeline[chrono.timeline.length - 1];

		const dureeSegMs = Math.max(1, seg.tFinMs - seg.tDebutMs);
		const u = Math.max(0, Math.min(1, (ecouleMs - seg.tDebutMs) / dureeSegMs));

		const vSum = seg.v0 + seg.vFin;
		let ratio = u;
		if (vSum > 0.001) {
			const m0 = (2 * seg.v0) / vSum;
			const m1 = (2 * seg.vFin) / vSum;
			const u2 = u * u;
			const u3 = u2 * u;
			ratio = (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) + (u3 - u2) * m1;
			ratio = Math.max(0, Math.min(1, ratio));
		}

		return {
			x: seg.p1.x + (seg.p2.x - seg.p1.x) * ratio,
			y: seg.p1.y + (seg.p2.y - seg.p1.y) * ratio
		};
	};
	const cueEl = document.getElementById('pool-cue-stick');
	const posBlancheInit = {
		x: (parseFloat(posInitBlanche.left) || 0) + 12,
		y: (parseFloat(posInitBlanche.top) || 0) + 12
	};
	const cibleVisee = forme.pointRebond || { x: forme.points[0].x, y: forme.points[0].y };
	const angleDegBaguette = Math.atan2(posBlancheInit.y - cibleVisee.y, posBlancheInit.x - cibleVisee.x) * (180 / Math.PI);

	const vitesse = window.vitesseAnimationGhost || 1;
	const reculMax = 40 + (force * 6);
	const NB_LIMAGES = 3;

	const DUREE_LIMAGE_MS = 1200 / vitesse;
	const DUREE_ELAN_MS = 280 / vitesse;
	const DUREE_FRAPPE_MS = 115 / vitesse;
	const DUREE_PAUSE_FIN_MS = 600 / vitesse;


	const debutAnimBaguette = performance.now();

	let billesLancees = false;
	
	
	
// === GESTION DE LA TRAÎNÉE LUMINEUSE & ONDES DE CHOC (SHOCKWAVE) ===
const canvasAnim = document.getElementById('drawing-canvas');
const ctxAnim = canvasAnim ? canvasAnim.getContext('2d') : null;
const tracesBilles = new Map();
const ondesDeChoc = []; // Stocke les flashs d'impact { x, y, tDebut, intensite, couleur }

function declencherOndeDeChoc(x, y, tempsMs, intensite = 1, couleur = '#ffffff') {
	ondesDeChoc.push({
		x,
		y,
		tDebut: tempsMs,
		intensite: Math.max(0.35, Math.min(1.2, intensite)),
		couleur
	});
}

function enregistrerPointTrainee(ballId, x, y, couleur, tempsMs) {
	if (!tracesBilles.has(ballId)) {
		tracesBilles.set(ballId, { couleur, points: [] });
	}
	const trace = tracesBilles.get(ballId);
	const pts = trace.points;
	const dernier = pts[pts.length - 1];

	if (!dernier || Math.hypot(x - dernier.x, y - dernier.y) >= 1.5) {
		pts.push({ x, y, t: tempsMs });
	}
}

const DUREE_TRAINEE_MS = 380;

function dessinerTraineesBilles(tempsMs) {
	if (!ctxAnim || !canvasAnim) return;

	// 1. Redessine le fond (cibles, notes, zones)
	if (typeof window.redessinerToutesLesLignes === "function") {
		window.redessinerToutesLesLignes();
	} else {
		ctxAnim.clearRect(0, 0, canvasAnim.width, canvasAnim.height);
	}

	// 2. Dessin des traînées lumineuses
	tracesBilles.forEach((trace) => {
		trace.points = trace.points.filter(p => (tempsMs - p.t) <= DUREE_TRAINEE_MS);
		const pts = trace.points;
		if (pts.length < 4) return;

		ctxAnim.save();
		ctxAnim.lineCap = 'round';
		ctxAnim.lineJoin = 'round';

		const limiteFin = pts.length - 2;
		for (let i = 0; i < limiteFin - 1; i++) {
			const p1 = pts[i];
			const p2 = pts[i + 1];
			const age = tempsMs - p2.t;
			const ratioVie = Math.max(0, 1 - age / DUREE_TRAINEE_MS);
			const fonduDoux = ratioVie * ratioVie;

			ctxAnim.beginPath();
			ctxAnim.strokeStyle = trace.couleur;
			ctxAnim.globalAlpha = fonduDoux * 0.18;
			ctxAnim.lineWidth = 1.5 + (4.5 * ratioVie);
			ctxAnim.moveTo(p1.x, p1.y);
			ctxAnim.lineTo(p2.x, p2.y);
			ctxAnim.stroke();
		}
		ctxAnim.restore();
	});

	// 3. Dessin des ondes de choc équilibrées (135 ms)
	const vitesseAnim = window.vitesseAnimationGhost || 1;
	const dureeOndeMs = 135 / vitesseAnim;

	for (let i = ondesDeChoc.length - 1; i >= 0; i--) {
		const onde = ondesDeChoc[i];
		const age = tempsMs - onde.tDebut;

		if (age > dureeOndeMs) {
			ondesDeChoc.splice(i, 1);
			continue;
		}

		const t = Math.max(0, age / dureeOndeMs);
		const easeOut = 1 - Math.pow(1 - t, 3);
		const rayon = 7 + easeOut * (19 * onde.intensite); // Expansion modérée (~26 px max)
		const alpha = (1 - t) * (1 - t) * 0.65; // Opacité intermédiaire (65% max)

		ctxAnim.save();
		ctxAnim.beginPath();
		ctxAnim.arc(onde.x, onde.y, rayon, 0, Math.PI * 2);
		ctxAnim.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
		ctxAnim.lineWidth = Math.max(1, 2.2 * (1 - t));
		ctxAnim.shadowColor = 'rgba(255, 255, 255, 0.5)';
		ctxAnim.shadowBlur = 4;
		ctxAnim.stroke();
		ctxAnim.restore();
	}



}

	
	
	
	

	function demarrerMouvementBilles() {
		const debutAnim = performance.now();

		// Récupère l'effet vertical actif (1 = Coulé, -1 = Rétro, 0 = Neutre)
		const panneauEffetAnim = window.dessinsSauvegardes.find(d => d.estEffetBlanche);
		const ptEffetAnim = panneauEffetAnim ? (panneauEffetAnim.pointEffet || 0) : (window.indexPointEffetCourant || 0);
		const effetRetroCoulé = [1, 5, 6].includes(ptEffetAnim) ? 1 : ([2, 7, 8].includes(ptEffetAnim) ? -1 : 0);
		// Récupère l'effet latéral actif (1 = Gauche / sens anti-horaire, -1 = Droite / sens horaire, 0 = Neutre)
		const effetLateralAnim = [3, 5, 7].includes(ptEffetAnim) ? 1 : ([4, 6, 8].includes(ptEffetAnim) ? -1 : 0);


				// Calcule le roulement sphérique 3D réel dans l'axe de déplacement (dx, dy)
		const appliquerRoulementBille = (billeEl, newX, newY, estBlancheAvantChoc = false) => {
			const prevX = parseFloat(billeEl.dataset.rollPrevX);
			const prevY = parseFloat(billeEl.dataset.rollPrevY);

			if (!Number.isNaN(prevX) && !Number.isNaN(prevY)) {
				const dx = newX - prevX;
				const dy = newY - prevY;
				const dist = Math.hypot(dx, dy);

				if (dist > 0.05) {
					// Direction unitaire du mouvement sur le tapis
					const ux = dx / dist;
					const uy = dy / dist;

					// Angle de rotation sur la sphère (rayon = 12px)
					let dTheta = dist / 12;
					if (estBlancheAvantChoc && effetRetroCoulé === -1) {
						dTheta = -dTheta * 1.35; // Patinage rétro (rotation inverse)
					} else if (estBlancheAvantChoc && effetRetroCoulé === 1) {
						dTheta = dTheta * 1.25;  // Coulé appuyé
					}

					// Vecteur normal 3D de la pastille sur la sphère (départ au sommet : 0, 0, 1)
					let nx = parseFloat(billeEl.dataset.nx ?? '0');
					let ny = parseFloat(billeEl.dataset.ny ?? '0');
					let nz = parseFloat(billeEl.dataset.nz ?? '1');

								// Formule de rotation de Rodrigues autour de l'axe perpendiculaire (-uy, ux, 0)
					const proj = nx * ux + ny * uy;
					const cosT = Math.cos(dTheta);
					const sinT = Math.sin(dTheta);

					let nxNew = nx + (cosT - 1) * proj * ux + sinT * nz * ux; // <--- let au lieu de const
					let nyNew = ny + (cosT - 1) * proj * uy + sinT * nz * uy; // <--- let au lieu de const
					const nzNew = nz * cosT - proj * sinT;

					billeEl.dataset.nx = nxNew.toFixed(4);
					billeEl.dataset.ny = nyNew.toFixed(4);
					billeEl.dataset.nz = nzNew.toFixed(4);

											if (billeEl.getAttribute('data-id') === '0') {
						// Vecteur secondaire orthogonal (Axe X initial : 1, 0, 0)
						let sx = parseFloat(billeEl.dataset.sx ?? '1');
						let sy = parseFloat(billeEl.dataset.sy ?? '0');
						let sz = parseFloat(billeEl.dataset.sz ?? '0');

						const projS = sx * ux + sy * uy;
						let sxNew = sx + (cosT - 1) * projS * ux + sinT * sz * ux;
						let syNew = sy + (cosT - 1) * projS * uy + sinT * sz * uy;
						let szNew = sz * cosT - projS * sinT;

						// --- EFFET LATÉRAL (ROTATION TOUPIE AUTOUR DE L'AXE VERTICAL Z) ---
						if (effetLateralAnim !== 0) {
							const coeffSpinZ = [3, 4].includes(ptEffetAnim) ? 0.85 : 0.55;
							const dSpinZ = -effetLateralAnim * (dist / 12) * coeffSpinZ;
							const cosZ = Math.cos(dSpinZ);
							const sinZ = Math.sin(dSpinZ);

							const nxRot = nxNew * cosZ - nyNew * sinZ;
							const nyRot = nxNew * sinZ + nyNew * cosZ;
							nxNew = nxRot;
							nyNew = nyRot;

							const sxRot = sxNew * cosZ - syNew * sinZ;
							const syRot = sxNew * sinZ + syNew * cosZ;
							sxNew = sxRot;
							syNew = syRot;

							billeEl.dataset.nx = nxNew.toFixed(4);
							billeEl.dataset.ny = nyNew.toFixed(4);
						}

						billeEl.dataset.sx = sxNew.toFixed(4);
						billeEl.dataset.sy = syNew.toFixed(4);
						billeEl.dataset.sz = szNew.toFixed(4);

						// 3e vecteur orthogonal (Axe Y initial : 0, 1, 0) via produit vectoriel (N × S)
						const txNew = nyNew * szNew - nzNew * syNew;
						const tyNew = nzNew * sxNew - nxNew * szNew;
						const tzNew = nxNew * syNew - nyNew * sxNew;

						// Triangle équilatéral à 120° sur la sphère (norme = 1.0)
						const rProj = 10.5;
						const ecart = 0.60;
						const haut = 0.80;
						const c120 = -0.5;
						const s120 = 0.8660254;

						const ptsTriangle = [
							{ // Sommet haut
								px: haut * nxNew - ecart * txNew,
								py: haut * nyNew - ecart * tyNew,
								pz: haut * nzNew - ecart * tzNew
							},
							{ // Sommet bas-droit
								px: haut * nxNew + ecart * (s120 * sxNew - c120 * txNew),
								py: haut * nyNew + ecart * (s120 * syNew - c120 * tyNew),
								pz: haut * nzNew + ecart * (s120 * szNew - c120 * tzNew)
							},
							{ // Sommet bas-gauche
								px: haut * nxNew + ecart * (-s120 * sxNew - c120 * txNew),
								py: haut * nyNew + ecart * (-s120 * syNew - c120 * tyNew),
								pz: haut * nzNew + ecart * (-s120 * szNew - c120 * tzNew)
							}
						];

						const majMarqueur = (idx, px, py, pz) => {
							const scale = pz > 0 ? (0.65 + 0.35 * pz) : 0.65;
							billeEl.style.setProperty(`--dot${idx}-x`, `${(px * rProj).toFixed(2)}px`);
							billeEl.style.setProperty(`--dot${idx}-y`, `${(py * rProj).toFixed(2)}px`);
							billeEl.style.setProperty(`--dot${idx}-scale`, scale.toFixed(2));
							billeEl.style.setProperty(`--dot${idx}-opacity`, pz >= -0.02 ? '1' : '0');
						};

						ptsTriangle.forEach((pt, i) => {
							majMarqueur(i + 1, pt.px, pt.py, pt.pz);
							majMarqueur(i + 4, -pt.px, -pt.py, -pt.pz);
						});
					} else {
						// Projection classique pour les billes numérotées
						const moveAngleDeg = (Math.atan2(uy, ux) * 180) / Math.PI;
						const rayonProj = 11;

						billeEl.style.setProperty('--num-x', `${(nxNew * rayonProj).toFixed(2)}px`);
						billeEl.style.setProperty('--num-y', `${(nyNew * rayonProj).toFixed(2)}px`);
						billeEl.style.setProperty('--num-rot', `${moveAngleDeg.toFixed(1)}deg`);
						billeEl.style.setProperty('--num-scale', `${Math.max(0.15, Math.abs(nzNew)).toFixed(2)}`);
						billeEl.style.setProperty('--num-opacity', nzNew >= -0.05 ? '1' : '0');

						// Défilement 3D de la rayure dans le sens exact du roulement
						const phaseRayure = (parseFloat(billeEl.dataset.stripePhase || '0') + dTheta) % (Math.PI * 2);
						billeEl.dataset.stripePhase = phaseRayure.toFixed(4);
						const decalagePct = Math.sin(phaseRayure) * 28;

						billeEl.style.setProperty('--stripe-dir', `${(moveAngleDeg + 90).toFixed(1)}deg`);
						billeEl.style.setProperty('--stripe-shift', `${decalagePct.toFixed(1)}%`);
					}
				}
			}

			billeEl.dataset.rollPrevX = newX;
			billeEl.dataset.rollPrevY = newY;
		};



		// Calcule la durée de chute en fonction de la vitesse d'arrivée à la poche
		
		const declencherChuteProportionnelle = (billeEl, chrono, ecouleItem) => {
	if (!chrono.timeline.length) return;
	const dernierSeg = chrono.timeline[chrono.timeline.length - 1];
	const vArrivee = Math.max(20, dernierSeg.vFin || 150);

	// Chute rapide et nette une fois arrivée au milieu de la poche
	const dureeChuteSec = Math.max(0.08, Math.min(0.18, 16 / vArrivee));

	if (ecouleItem >= chrono.dureeTotaleMs - 25 && !billeEl.classList.contains('pocketing')) {
		billeEl.style.setProperty('--drop-duration', `${dureeChuteSec.toFixed(3)}s`);
		billeEl.classList.add('pocketing');
	}
};


		let chocPrincipalDeclenche = false;
		const chocsCascadeDeclenches = new Set();


		function animerFrame(maintenant) {
			const ecoule = (maintenant - debutAnim) * vitesse;


			// 1. Mouvement et roulement de la bille blanche
			const cascadesBlanche = animsCascade.filter(item => item.ballId === '0' && ecoule >= item.tDepartMs);
			const derniereCascadeBlanche = cascadesBlanche.length > 0 ? cascadesBlanche[cascadesBlanche.length - 1] : null;

			if (derniereCascadeBlanche && derniereCascadeBlanche.chrono.dureeTotaleMs > 0) {
				const ecouleB = ecoule - derniereCascadeBlanche.tDepartMs;
				const posB = obtenirPositionSurTimeline(derniereCascadeBlanche.chrono, ecouleB);
				if (posB && !Number.isNaN(posB.x) && !Number.isNaN(posB.y)) {
					cueBall.style.left = `${posB.x - 12}px`;
					cueBall.style.top = `${posB.y - 12}px`;
					appliquerRoulementBille(cueBall, posB.x, posB.y, false);
					if (posB && !Number.isNaN(posB.x) && !Number.isNaN(posB.y)) {
	cueBall.style.left = `${posB.x - 12}px`;
	cueBall.style.top = `${posB.y - 12}px`;
	appliquerRoulementBille(cueBall, posB.x, posB.y, false);
	enregistrerPointTrainee('0', posB.x, posB.y, '#ffffff', maintenant); // <-- AJOUTER
}
				}
				if (derniereCascadeBlanche.empoche) {
					declencherChuteProportionnelle(cueBall, derniereCascadeBlanche.chrono, ecouleB);
				}
			} else if (chronoBlanche.dureeTotaleMs > 0) {
				const posB = obtenirPositionSurTimeline(chronoBlanche, ecoule);
				if (posB && !Number.isNaN(posB.x) && !Number.isNaN(posB.y)) {
					cueBall.style.left = `${posB.x - 12}px`;
					cueBall.style.top = `${posB.y - 12}px`;
					const avantImpact = ecoule < tempsImpactMs;
					appliquerRoulementBille(cueBall, posB.x, posB.y, avantImpact);
					if (posB && !Number.isNaN(posB.x) && !Number.isNaN(posB.y)) {
	cueBall.style.left = `${posB.x - 12}px`;
	cueBall.style.top = `${posB.y - 12}px`;
	const avantImpact = ecoule < tempsImpactMs;
	appliquerRoulementBille(cueBall, posB.x, posB.y, avantImpact);
	enregistrerPointTrainee('0', posB.x, posB.y, '#ffffff', maintenant); // <-- AJOUTER
}
				}
			}

			// =================================================================
			// ---> INSÉREZ LE CODE DU JUMP SHOT JUSTE ICI <---
			// =================================================================
			const ratioAtterrissage = forme.jumpLandingRatio ?? 1.0;
			const tempsAtterrissageMs = tempsImpactMs * ratioAtterrissage;

			if (forme.modeJump && ecoule < tempsAtterrissageMs && tempsAtterrissageMs > 0) {
				const tVol = Math.max(0, Math.min(1, ecoule / tempsAtterrissageMs));
				const altitude = Math.sin(tVol * Math.PI);

				// Plus l'atterrissage est loin de la cible, plus la bille monte haut vers la caméra
				const eloignementObjet = 1 - ratioAtterrissage;
				const amplitudeSaut = 0.22 + Math.pow(eloignementObjet, 1.25) * 0.85;

				const scaleSaut = 1 + altitude * amplitudeSaut;
				const ombreX = 4 + altitude * (10 + amplitudeSaut * 28);
				const ombreY = 6 + altitude * (12 + amplitudeSaut * 34);
				const flouOmbre = Math.round(6 + altitude * (8 + amplitudeSaut * 14));

				cueBall.style.transform = `scale(${scaleSaut.toFixed(2)})`;
				cueBall.style.boxShadow = `${ombreX.toFixed(0)}px ${ombreY.toFixed(0)}px ${flouOmbre}px rgba(0, 0, 0, 0.42)`;
				cueBall.style.zIndex = "30";
			} else {
				cueBall.style.transform = "";
				cueBall.style.boxShadow = "";
				cueBall.style.zIndex = "10";
			}


			// =================================================================

			if (animData.blancheEmpochee) {
				declencherChuteProportionnelle(cueBall, chronoBlanche, ecoule);
			}


			// 2. Mouvement et roulement des autres billes en cascade
			animsCascade.forEach((item, idx) => {
				if (item.ballId === '0') return;

				if (ecoule >= item.tDepartMs && item.chrono.dureeTotaleMs > 0) {
					const mouvementPlusRecentActif = animsCascade.some(
						(autre, autreIdx) => autreIdx > idx && autre.el === item.el && ecoule >= autre.tDepartMs
					);
					if (mouvementPlusRecentActif) return;

					const ecouleItem = ecoule - item.tDepartMs;
					const pos = obtenirPositionSurTimeline(item.chrono, ecouleItem);
					if (pos && !Number.isNaN(pos.x) && !Number.isNaN(pos.y)) {
						item.el.style.left = `${pos.x - 12}px`;
						item.el.style.top = `${pos.y - 12}px`;
						appliquerRoulementBille(item.el, pos.x, pos.y, false);
						
					if (pos && !Number.isNaN(pos.x) && !Number.isNaN(pos.y)) {
	item.el.style.left = `${pos.x - 12}px`;
	item.el.style.top = `${pos.y - 12}px`;
	appliquerRoulementBille(item.el, pos.x, pos.y, false);
	// Trace uniquement la 1ère bille objet percutée (profondeur === 0) avec sa propre couleur
	if (item.profondeur === 0) {
		enregistrerPointTrainee(item.ballId, pos.x, pos.y, item.el.style.backgroundColor || '#f1c40f', maintenant); // <-- AJOUTER
	}
}
	
						
					}
										if (item.empoche) {
						declencherChuteProportionnelle(item.el, item.chrono, ecouleItem);
					}
				}
			});
			
			
					// 3. Déclenchement de l'onde de choc principale au point de contact exact
			if (!chocPrincipalDeclenche && aUnImpact && ecoule >= tempsImpactMs) {
				chocPrincipalDeclenche = true;
				const ptImpact = animData.cheminBlanche[animData.indexImpactBlanche];
				if (ptImpact) {
					// Point de contact réel à mi-chemin entre le centre du Ghost et le centre de la bille cible
					const ptContactReel = forme.cibleCentre
						? { x: (ptImpact.x + forme.cibleCentre.x) / 2, y: (ptImpact.y + forme.cibleCentre.y) / 2 }
						: ptImpact;

					const intensiteChoc = Math.min(1.15, 0.55 + (force / 10) * 0.6);
					declencherOndeDeChoc(ptContactReel.x, ptContactReel.y, maintenant, intensiteChoc);
				}
			}

			// 4. Déclenchement des ondes secondaires lors des carambolages en cascade
			animsCascade.forEach((item, idx) => {
				if (item.profondeur > 0 && !chocsCascadeDeclenches.has(idx) && ecoule >= item.tDepartMs) {
					chocsCascadeDeclenches.add(idx);
					const ptDepart = item.chrono?.timeline?.[0]?.p1;
					if (ptDepart) {
						declencherOndeDeChoc(ptDepart.x, ptDepart.y, maintenant, 0.65);
					}
				}
			});
	

			dessinerTraineesBilles(maintenant);

			if (ecoule < dureeTotaleMs) {
				requestAnimationFrame(animerFrame);
			} else {
				const reinitialiserVisuelRoulementBille = (el) => {
					el.style.transform = '';
					el.style.boxShadow = '';
					el.style.zIndex = '10';
					el.style.removeProperty('--num-x');
					el.style.removeProperty('--num-y');
					el.style.removeProperty('--num-rot');
					el.style.removeProperty('--num-scale');
					el.style.removeProperty('--num-opacity');
					el.style.removeProperty('--stripe-dir');
					el.style.removeProperty('--stripe-shift');
					for (let d = 1; d <= 6; d++) {
						el.style.removeProperty(`--dot${d}-x`);
						el.style.removeProperty(`--dot${d}-y`);
						el.style.removeProperty(`--dot${d}-scale`);
						el.style.removeProperty(`--dot${d}-opacity`);
					}
					delete el.dataset.rollPrevX;
					delete el.dataset.rollPrevY;
					delete el.dataset.nx;
					delete el.dataset.ny;
					delete el.dataset.nz;
					delete el.dataset.sx;
					delete el.dataset.sy;
					delete el.dataset.sz;
					delete el.dataset.stripePhase;
				};

				const nettoyerBille = (el, etatInit) => {
					el.classList.remove('pocketing');
					el.style.removeProperty('--drop-duration');
					reinitialiserVisuelRoulementBille(el);
					el.style.left = etatInit.left;
					el.style.top = etatInit.top;
					el.style.display = etatInit.display;
				};

				// Dissipation fluide de la traînée sur 500 ms après l'arrêt des billes
				const dissipateurTrainee = (tNow) => {
					if (!window.animationGhostEnCours) return;
					dessinerTraineesBilles(tNow);
					const resteDesPoints = Array.from(tracesBilles.values()).some(tr => tr.points.length > 0);
					if (resteDesPoints) {
						requestAnimationFrame(dissipateurTrainee);
					}
				};
				requestAnimationFrame(dissipateurTrainee);

				// Mémorisation de l'état initial pour le bouton "Replacer"
				const listeSauvegarde = [{ el: cueBall, etatInit: posInitBlanche }];
				sauvegardesBilles.forEach((etatInit, el) => {
					listeSauvegarde.push({ el, etatInit });
				});
				window.etatInitialBillesAvantAnim = listeSauvegarde;

				if (window.maintenirPositionFinaleGhost) {
					setTimeout(() => {
						window.animationGhostEnCours = false;
						reinitialiserVisuelRoulementBille(cueBall);
						sauvegardesBilles.forEach((_, el) => reinitialiserVisuelRoulementBille(el));

						if (animData.blancheEmpochee) cueBall.style.display = 'none';
						animsCascade.forEach(item => {
							if (item.empoche) item.el.style.display = 'none';
						});
						window.formeTactiqueSelectionnee = null;
						if (typeof rafraichirListeLateraleBilles === "function") rafraichirListeLateraleBilles();
						window.redessinerToutesLesLignes();
						if (resoudreFinAnim) resoudreFinAnim();
					}, 500);
				} else {
					setTimeout(() => {
						window.animationGhostEnCours = false;
						nettoyerBille(cueBall, posInitBlanche);
						sauvegardesBilles.forEach((etat, el) => nettoyerBille(el, etat));
						window.etatInitialBillesAvantAnim = null;
						window.formeTactiqueSelectionnee = null;
						window.redessinerToutesLesLignes();
						if (resoudreFinAnim) resoudreFinAnim();
					}, 500);
				}
			}
		}


		requestAnimationFrame(animerFrame);
	}


function animerBaguette(maintenant) {
		if (!cueEl) {
			demarrerMouvementBilles();
			return;
		}

		cueEl.style.display = 'block';
		cueEl.style.left = `${posBlancheInit.x}px`;
		cueEl.style.top = `${posBlancheInit.y - 9.5}px`;


		const ecoule = maintenant - debutAnimBaguette;
		let decalagePx = 13;

		if (ecoule < DUREE_LIMAGE_MS) {
			const t = ecoule / DUREE_LIMAGE_MS;
			decalagePx = 13 + (1 - Math.cos(t * Math.PI * 2 * NB_LIMAGES)) * 10;
		} else if (ecoule < DUREE_LIMAGE_MS + DUREE_ELAN_MS) {
			const t = (ecoule - DUREE_LIMAGE_MS) / DUREE_ELAN_MS;
			const easeOut = 1 - Math.pow(1 - t, 2);
			decalagePx = 13 + easeOut * reculMax;
				} else if (ecoule < DUREE_LIMAGE_MS + DUREE_ELAN_MS + DUREE_FRAPPE_MS) {
			const t = (ecoule - DUREE_LIMAGE_MS - DUREE_ELAN_MS) / DUREE_FRAPPE_MS;
			const easeIn = t * t;
			// Avance du recul maximal jusqu'à 44 px au-delà du bord de la bille (-32)
			const depassementMax = -32;
			decalagePx = (13 + reculMax) - easeIn * (13 + reculMax - depassementMax);

			// Déclenche les billes à l'instant exact du contact (+12 px)
			if (!billesLancees && decalagePx <= 12) {
				billesLancees = true;
				demarrerMouvementBilles();
			}
		} else if (ecoule < DUREE_LIMAGE_MS + DUREE_ELAN_MS + DUREE_FRAPPE_MS + DUREE_PAUSE_FIN_MS) {
			if (!billesLancees) {
				billesLancees = true;
				demarrerMouvementBilles();
			}
			// Maintien immobile en avant (44 px après le contact)
			decalagePx = -32;
		} else {

			if (!billesLancees) {
				billesLancees = true;
				demarrerMouvementBilles();
			}
			cueEl.style.display = 'none';
			return;
		}
				const ratioLandAnim = forme.jumpLandingRatio ?? 1.0;
		const rotYAnim = Math.round(-36 - (1 - ratioLandAnim) * 24);
		const scXAnim = (0.64 - (1 - ratioLandAnim) * 0.20).toFixed(2);
		const ombreYAnim = Math.round(16 + (1 - ratioLandAnim) * 12);

		const perspectiveJump = forme.modeJump ? `perspective(240px) rotateY(${rotYAnim}deg) scaleX(${scXAnim})` : "";
		const decalageAjuste = forme.modeJump ? (decalagePx * 0.65) : decalagePx;

		cueEl.style.filter = forme.modeJump
			? `drop-shadow(0 ${ombreYAnim}px 10px rgba(0, 0, 0, 0.45))`
			: 'drop-shadow(0 6px 5px rgba(0, 0, 0, 0.6))';

		cueEl.style.transform = `rotate(${angleDegBaguette}deg) translateX(${decalageAjuste}px) ${perspectiveJump}`;

		requestAnimationFrame(animerBaguette);
	}




	requestAnimationFrame(animerBaguette);
}





function majBarreReglageGhost() {
	let barre = document.getElementById('ghost-angle-tuner');

	// Cible UNIQUEMENT le Ghost actuellement sélectionné
	const f = (window.formeTactiqueSelectionnee && window.formeTactiqueSelectionnee.estGhostBall)
		? window.formeTactiqueSelectionnee
		: null;

	const dessinsVisibles = !toggleDrawingsCheck || toggleDrawingsCheck.checked;

	if (!f || window.isViewMode || !dessinsVisibles) {
		if (barre) barre.style.display = 'none';
		return;
	}

	const T = window.TRAD_OUTILS || {};
	const TT = T.titles || {}; // <-- CORRECTION DU CRASH "TT is not defined"

	if (!barre) {
		barre = document.createElement('div');
		barre.id = 'ghost-angle-tuner';
		barre.style.cssText = `
			position: absolute; top: -1px; left: 50%; transform: translateX(-50%);
			background: rgba(11, 15, 23, 0.94); border: 1px solid rgba(255, 255, 255, 0.25);
			border-radius: 18px; padding: 3px 8px; display: flex; align-items: center; gap: 4px;
			z-index: 1005; box-shadow: 0 3px 10px rgba(0, 0, 0, 0.5); touch-action: manipulation;
			height: 32px; box-sizing: border-box; max-width: 850px;
		`;

		const styleBoutonBase = `
			border-radius: 12px; padding: 4px 7px; font-size: 11px; font-weight: 700;
			line-height: 1.2; cursor: pointer; font-family: system-ui, -apple-system, sans-serif;
			user-select: none; -webkit-user-select: none; white-space: nowrap;
		`;


				const pasBoutons = [
			{ label: T.ghostGaucheFort || '⏪ G (-1°)',   title: TT.ghostGaucheFort || "Pivoter l'angle à gauche de 1° (Shift + Flèche Gauche)", delta: -1.0 },
			{ label: T.ghostGaucheFin  || '◀ G (-0.2°)', title: TT.ghostGaucheFin  || "Ajustement fin à gauche de 0.2° (Flèche Gauche)", delta: -0.2 },
			{ label: '🎯 100%',                          title: TT.ghostPleinReset || "Revenir à un impact plein de 100% (0.0°)", delta: 0, reset: true },
			{ label: T.ghostDroiteFin  || 'D (+0.2°) ▶', title: TT.ghostDroiteFin  || "Ajustement fin à droite de 0.2° (Flèche Droite)", delta: 0.2 },
			{ label: T.ghostDroiteFort || 'D (+1°) ⏩',   title: TT.ghostDroiteFort || "Pivoter l'angle à droite de 1° (Shift + Flèche Droite)", delta: 1.0 }
		];

		pasBoutons.forEach(item => {
			const btn = document.createElement('button');
			btn.type = 'button';
			btn.innerText = item.label;
			btn.title = item.title;


			const bgStyle = item.reset ? 'rgba(56, 189, 248, 0.25)' : 'rgba(255, 255, 255, 0.14)';
			const borderStyle = item.reset ? '1px solid rgba(56, 189, 248, 0.5)' : 'none';

			btn.style.cssText = `${styleBoutonBase} background: ${bgStyle}; color: #fff; border: ${borderStyle};`;

			let timerDelai = null;
			let intervalleRepetition = null;

			const arreterRepetition = () => {
				if (timerDelai) { clearTimeout(timerDelai); timerDelai = null; }
				if (intervalleRepetition) { clearInterval(intervalleRepetition); intervalleRepetition = null; }
			};

			const demarrerAction = (e) => {
				e.preventDefault();
				e.stopPropagation();
				arreterRepetition();
				pivoterGhostSelectionne(item.delta, Boolean(item.reset));

				if (!item.reset) {
					timerDelai = setTimeout(() => {
						intervalleRepetition = setInterval(() => {
							pivoterGhostSelectionne(item.delta, false);
						}, 55);
					}, 300);
				}
			};

			btn.addEventListener('touchstart', demarrerAction, { passive: false });
			btn.addEventListener('touchend', arreterRepetition);
			btn.addEventListener('touchcancel', arreterRepetition);
			btn.addEventListener('mousedown', (e) => { if (e.button === 0) demarrerAction(e); });
			btn.addEventListener('mouseup', arreterRepetition);
			btn.addEventListener('mouseleave', arreterRepetition);

			barre.appendChild(btn);
		});

		// --- BOUTON 1 : DIRECT / 1 BANDE ---
		const btnBande = document.createElement('button');
		btnBande.type = 'button';
		btnBande.id = 'btn-ghost-bande-avant';
		btnBande.style.cssText = `${styleBoutonBase} background: rgba(255, 255, 255, 0.14); color: #fff; border: 1px solid rgba(255, 255, 255, 0.25);`;

		const alternerModeBande = (e) => {
			if (e.cancelable) e.preventDefault();
			e.stopPropagation();
			const forme = window.formeTactiqueSelectionnee;
			if (!forme || !forme.estGhostBall) return;

			forme.modeBandeAvant = !forme.modeBandeAvant;
			if (!forme.modeBandeAvant) forme.pointRebond = null;
			forme.expireBadgeLe = Date.now() + 2500;
			window.redessinerToutesLesLignes();
		};

		btnBande.addEventListener('touchstart', alternerModeBande, { passive: false });
		btnBande.addEventListener('mousedown', (e) => { if (e.button === 0) alternerModeBande(e); });
		barre.appendChild(btnBande);

		// --- BOUTON 2 : TRAJETS COMPLETS / VISÉE SEULE ---
		const btnTangente = document.createElement('button');
		btnTangente.type = 'button';
		btnTangente.id = 'btn-ghost-toggle-tangente';
		btnTangente.style.cssText = `${styleBoutonBase} background: rgba(255, 255, 255, 0.14); color: #fff; border: 1px solid rgba(255, 255, 255, 0.25);`;

		const alternerTangente = (e) => {
			if (e.cancelable) e.preventDefault();
			e.stopPropagation();
			const forme = window.formeTactiqueSelectionnee;
			if (!forme || !forme.estGhostBall) return;

			forme.masquerTangente = !forme.masquerTangente;
			window.redessinerToutesLesLignes();
		};

		btnTangente.addEventListener('touchstart', alternerTangente, { passive: false });
		btnTangente.addEventListener('mousedown', (e) => { if (e.button === 0) alternerTangente(e); });
		barre.appendChild(btnTangente);
		
		
		// --- BOUTON JUMP SHOT ---
const btnJump = document.createElement('button');
btnJump.type = 'button';
btnJump.id = 'btn-ghost-jump-mode';
btnJump.style.cssText = `${styleBoutonBase} background: rgba(255, 255, 255, 0.14); color: #fff; border: 1px solid rgba(255, 255, 255, 0.25);`;

const alternerModeJump = (e) => {
	if (e.cancelable) e.preventDefault();
	e.stopPropagation();
	const forme = window.formeTactiqueSelectionnee;
	if (!forme || !forme.estGhostBall) return;

	forme.modeJump = !forme.modeJump;
	if (forme.modeJump) {
		forme.modeBandeAvant = false; // Un jump est un tir direct par-dessus un obstacle
		forme.pointRebond = null;
	}
	forme.expireBadgeLe = Date.now() + 2500;
	window.redessinerToutesLesLignes();
};

btnJump.addEventListener('touchstart', alternerModeJump, { passive: false });
btnJump.addEventListener('mousedown', (e) => { if (e.button === 0) alternerModeJump(e); });
barre.appendChild(btnJump);






		// --- BOUTON 3 : SÉLECTEUR DE VITESSE (SLOW-MOTION) ---
		const btnVitesse = document.createElement('button');
		btnVitesse.type = 'button';
		btnVitesse.id = 'btn-ghost-vitesse-anim';
		btnVitesse.style.cssText = `${styleBoutonBase} background: rgba(255, 255, 255, 0.14); color: #fff; border: 1px solid rgba(255, 255, 255, 0.25);`;

		const cyclerVitesse = (e) => {
			if (e.cancelable) e.preventDefault();
			e.stopPropagation();
			const vitesses = [1, 0.5, 0.25];
			const idx = vitesses.indexOf(window.vitesseAnimationGhost || 1);
			window.vitesseAnimationGhost = vitesses[(idx + 1) % vitesses.length];
			window.redessinerToutesLesLignes();
		};
		btnVitesse.addEventListener('touchstart', cyclerVitesse, { passive: false });
		btnVitesse.addEventListener('mousedown', (e) => { if (e.button === 0) cyclerVitesse(e); });
		barre.appendChild(btnVitesse);

		// --- BOUTON 4 : MAINTENIR LA POSITION FINALE ---
		const btnMaintenir = document.createElement('button');
		btnMaintenir.type = 'button';
		btnMaintenir.id = 'btn-ghost-maintenir-fin';
		btnMaintenir.style.cssText = `${styleBoutonBase} background: rgba(255, 255, 255, 0.14); color: #fff; border: 1px solid rgba(255, 255, 255, 0.25);`;

		const alternerMaintien = (e) => {
			if (e.cancelable) e.preventDefault();
			e.stopPropagation();
			window.maintenirPositionFinaleGhost = !window.maintenirPositionFinaleGhost;
			if (!window.maintenirPositionFinaleGhost && window.etatInitialBillesAvantAnim && typeof window.replacerBillesApresAnimation === "function") {
				window.replacerBillesApresAnimation();
			} else {
				window.redessinerToutesLesLignes();
			}
		};
		btnMaintenir.addEventListener('touchstart', alternerMaintien, { passive: false });
		btnMaintenir.addEventListener('mousedown', (e) => { if (e.button === 0) alternerMaintien(e); });
		barre.appendChild(btnMaintenir);

		// --- BOUTON 5 : JOUER / REPLACER L'ANIMATION DU TIR ---
		const btnJouer = document.createElement('button');
		btnJouer.type = 'button';
		btnJouer.id = 'btn-ghost-jouer-anim';
		btnJouer.innerText = T.ghostJouer || '▶️ Jouer';
		btnJouer.style.cssText = `${styleBoutonBase} background: rgba(46, 204, 113, 0.28); color: #fff; border: 1px solid rgba(46, 204, 113, 0.6);`;

		const demarrerOuReplacerAnim = (e) => {
			if (e.cancelable) e.preventDefault();
			e.stopPropagation();
			if (window.etatInitialBillesAvantAnim && typeof window.replacerBillesApresAnimation === "function") {
				window.replacerBillesApresAnimation();
			} else {
				lancerAnimationGhost();
			}
		};
		btnJouer.addEventListener('touchstart', demarrerOuReplacerAnim, { passive: false });
		btnJouer.addEventListener('mousedown', (e) => { if (e.button === 0) demarrerOuReplacerAnim(e); });
		barre.appendChild(btnJouer);




		const conteneurCadre = document.getElementById('table-frame') || table;
		conteneurCadre.appendChild(barre);
	}

	// Mise à jour dynamique des 2 boutons de mode
		const btnBandeEl = document.getElementById('btn-ghost-bande-avant');
	if (btnBandeEl) {
		btnBandeEl.innerText = f.modeBandeAvant
			? (T.ghost1Bande || '🧱 Bande')
			: (T.ghostDirect || '🧱 Direct');
		btnBandeEl.title = TT.ghostModeBande || "Alterner entre tir direct et tir avec 1 bande avant contact";
		btnBandeEl.style.background = f.modeBandeAvant ? 'rgba(56, 189, 248, 0.35)' : 'rgba(255, 255, 255, 0.14)';
		btnBandeEl.style.borderColor = f.modeBandeAvant ? '#38bdf8' : 'rgba(255, 255, 255, 0.25)';
	}

	
	const btnJumpEl = document.getElementById('btn-ghost-jump-mode');
if (btnJumpEl) {
	btnJumpEl.innerText = T.ghostJump || '🦘 Jump';
	btnJumpEl.title = TT.ghostModeJump || "Activer/Désactiver le mode Jump Shot";
	btnJumpEl.style.background = f.modeJump ? 'rgba(245, 158, 11, 0.35)' : 'rgba(255, 255, 255, 0.14)';
	btnJumpEl.style.borderColor = f.modeJump ? '#f59e0b' : 'rgba(255, 255, 255, 0.25)';
}

	
	
	
	const btnTangenteEl = document.getElementById('btn-ghost-toggle-tangente');
	if (btnTangenteEl) {
		btnTangenteEl.innerText = f.masquerTangente
			? (T.ghostSansTangente || '🎯 Visée seule')
			: (T.ghostAvecTangente || '↪️ Trajets');
		btnTangenteEl.title = TT.ghostModeTangente || "Afficher ou masquer les trajectoires après impact (tangente et bille objet)";
		btnTangenteEl.style.background = f.masquerTangente ? 'rgba(56, 189, 248, 0.35)' : 'rgba(255, 255, 255, 0.14)';
		btnTangenteEl.style.borderColor = f.masquerTangente ? '#38bdf8' : 'rgba(255, 255, 255, 0.25)';
	}


		const btnVitesseEl = document.getElementById('btn-ghost-vitesse-anim');
	if (btnVitesseEl) {
		const v = window.vitesseAnimationGhost || 1;
		btnVitesseEl.innerText = v === 1 ? '⏱️ 1x' : (v === 0.5 ? '🐢 0.5x' : '🐌 0.25x');
		btnVitesseEl.title = TT.ghostVitesse || "Vitesse de l'animation (1x / 0.5x / 0.25x)";
		btnVitesseEl.style.background = v < 1 ? 'rgba(241, 196, 15, 0.3)' : 'rgba(255, 255, 255, 0.14)';
		btnVitesseEl.style.borderColor = v < 1 ? '#f1c40f' : 'rgba(255, 255, 255, 0.25)';
	}

	const btnMaintenirEl = document.getElementById('btn-ghost-maintenir-fin');
	if (btnMaintenirEl) {
		btnMaintenirEl.innerText = window.maintenirPositionFinaleGhost
			? (T.ghostFinFixe || '📌 Fin : Fixe')
			: (T.ghostFinAuto || '📌 Fin : Auto');
		btnMaintenirEl.title = TT.ghostMaintenir || "Maintenir les billes à leur position finale après le coup";
		btnMaintenirEl.style.background = window.maintenirPositionFinaleGhost ? 'rgba(56, 189, 248, 0.35)' : 'rgba(255, 255, 255, 0.14)';
		btnMaintenirEl.style.borderColor = window.maintenirPositionFinaleGhost ? '#38bdf8' : 'rgba(255, 255, 255, 0.25)';
	}

	const btnJouerEl = document.getElementById('btn-ghost-jouer-anim');
	if (btnJouerEl) {
		const estFige = Boolean(window.etatInitialBillesAvantAnim);
		btnJouerEl.innerText = estFige
			? (T.ghostReplacer || '↩️ Replacer')
			: (T.ghostJouer || '▶️ Jouer');
		btnJouerEl.title = estFige
			? (TT.ghostReplacer || "Replacer les billes à leur position de départ (Barre d'espace)")
			: (TT.ghostJouer || "Jouer l'animation du coup (Barre d'espace)");
		btnJouerEl.style.background = estFige ? 'rgba(230, 126, 34, 0.35)' : 'rgba(46, 204, 113, 0.28)';
		btnJouerEl.style.borderColor = estFige ? '#e67e22' : 'rgba(46, 204, 113, 0.6)';
	}




		// Positionnement fixe en bas sur la boiserie
	barre.style.top = 'auto';
	barre.style.bottom = '5px';
	barre.style.display = 'flex';

}


/**
 * Affiche un carton-titre plein écran 100% opaque avec le logo exact du diagramme présenté
 */
async function afficherCartonTitreVideo(titre, sousTitre = "", dureeMs = 2000, fonduEntree = true, laisserOuvert = false, logoSpecifique = undefined) {
	const tableFrame = document.getElementById('table-frame');
	if (!tableFrame) return;

	let carton = document.getElementById('video-title-card');
	if (!carton) {
		carton = document.createElement('div');
		carton.id = 'video-title-card';
		tableFrame.appendChild(carton);
	}

	carton.style.cssText = `
		position: absolute;
		inset: 0;
		background: radial-gradient(circle at center, #101622 0%, #070a10 100%);
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		text-align: center;
		padding: 40px;
		z-index: 2000;
		opacity: ${fonduEntree ? '0' : '1'};
		transition: opacity 0.3s ease-in-out;
		pointer-events: none;
		border-radius: 14px;
	`;

	// Utilise en priorité le logo spécifique passé en argument, sinon celui en cours
		// Vérifie si le logo est activé sur la table (ou dans les options du diagramme)
	const tableLogoOverlay = document.getElementById('table-logo-overlay');
	const chkShowLogo = document.getElementById('chk-show-logo');
	const estLogoAffiche = (logoSpecifique !== undefined)
		? Boolean(logoSpecifique)
		: (Boolean(chkShowLogo?.checked) && tableLogoOverlay?.style.visibility !== 'hidden');

	const logoSrc = estLogoAffiche
		? (typeof logoSpecifique === 'string' && logoSpecifique
			? logoSpecifique
			: (window.logoBase64Courant || tableLogoOverlay?.getAttribute('src') || "logo.png"))
		: null;


	const logoHtml = logoSrc
		? `<div style="
			position: absolute;
			top: 24px;
			left: 28px;
			background: rgba(255, 255, 255, 0.92);
			padding: 12px 22px;
			border-radius: 14px;
			box-shadow: 0 6px 20px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(255, 255, 255, 0.3);
			display: flex;
			align-items: center;
			justify-content: center;
		">
			<img src="${logoSrc}" onerror="this.parentElement.style.display='none'" alt="" style="
				max-width: 155px;
				max-height: 95px;
				object-fit: contain;
				display: block;
			" />
		</div>`
		: '';

	const badgeHtml = sousTitre
		? `<div style="
			background: rgba(56, 189, 248, 0.18);
			border: 1px solid rgba(56, 189, 248, 0.5);
			color: #38bdf8;
			font-family: system-ui, -apple-system, sans-serif;
			font-size: 13px;
			font-weight: 800;
			letter-spacing: 1.5px;
			text-transform: uppercase;
			padding: 5px 14px;
			border-radius: 20px;
			margin-bottom: 14px;
		">${sousTitre}</div>`
		: '';

	// --- TEXTE FIXE EN BAS DE CHAQUE CARTON (lu depuis global.js) ---
	const texteBasDePage = (window.TEXTE_BAS_CARTON || "").trim();

	const footerHtml = texteBasDePage
		? `<div style="
			position: absolute;
			bottom: 22px;
			left: 50%;
			transform: translateX(-50%);
			color: rgba(255, 255, 255, 0.65);
			font-family: system-ui, -apple-system, sans-serif;
			font-size: 13px;
			font-weight: 600;
			letter-spacing: 0.8px;
			white-space: nowrap;
		">${texteBasDePage}</div>`
		: '';


	carton.innerHTML = `
		${logoHtml}
		${badgeHtml}
		<div style="
			color: #ffffff;
			font-family: system-ui, -apple-system, sans-serif;
			font-size: 32px;
			font-weight: 800;
			line-height: 1.25;
			max-width: 720px;
			text-shadow: 0 4px 15px rgba(0, 0, 0, 0.6);
		">${titre}</div>
		<div style="
			width: 60px;
			height: 4px;
			background: #2ecc71;
			border-radius: 2px;
			margin-top: 20px;
		"></div>
		${footerHtml}
	`;


	if (fonduEntree) {
		await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
		carton.style.opacity = '1';
	}

	if (laisserOuvert) return;

	const tempsMaintien = Math.max(400, dureeMs - (fonduEntree ? 600 : 300));
	await new Promise(r => setTimeout(r, tempsMaintien));

	// Fondu de sortie doux vers le tapis
	carton.style.opacity = '0';
	await new Promise(r => setTimeout(r, 300));

	carton.remove();
}






async function enregistrerAnimationGhostEnVideo() {
	const tableFrame = document.getElementById('table-frame');
	if (!tableFrame || window.animationGhostEnCours) return;

	const ghostCible = (window.formeTactiqueSelectionnee && window.formeTactiqueSelectionnee.estGhostBall)
		? window.formeTactiqueSelectionnee
		: [...window.dessinsSauvegardes].reverse().find(d => d.estGhostBall);

	if (!ghostCible) return;

	window.enregistrementVideoEnCours = true;
	const maintienInitial = window.maintenirPositionFinaleGhost;
	window.maintenirPositionFinaleGhost = true;
	
	const titreSimple = (document.getElementById('input-title')?.value || "").trim();
	if (titreSimple) {
		afficherCartonTitreVideo(titreSimple, "", 2000, false, true);
	}



		const styleCurseur = document.createElement('style');
	styleCurseur.id = 'hide-cursor-during-recording';
	styleCurseur.textContent = `
		* { cursor: none !important; }
		.pocket {
			background: radial-gradient(circle, #000 60%, #222 100%) !important;
		}
		.pocket::after {
			opacity: 0 !important;
		}
	`;
	document.head.appendChild(styleCurseur);



	const elementsAMasquer = [
		document.getElementById('ghost-angle-tuner'),
		document.getElementById('floating-play-ghost-btn'),
		document.getElementById('ball-drag-live-badge'),
		document.getElementById('playlist-nav-bar'),
		document.getElementById('btn-toggle-notes')
	];
	const etatsInitiaux = elementsAMasquer.map(el => el ? el.style.display : null);
	elementsAMasquer.forEach(el => { if (el) el.style.display = 'none'; });

	const formeSelPrecedente = window.formeTactiqueSelectionnee;
	const billeSelPrecedente = window.billeSelectionneeCourante;
	window.formeTactiqueSelectionnee = null;
	if (billeSelPrecedente) billeSelPrecedente.style.outline = 'none';
	if (typeof window.redessinerToutesLesLignes === "function") window.redessinerToutesLesLignes();

	let stream = null;
	let animBoucleId = null;
	let arretCapture = false;

	try {
		stream = await navigator.mediaDevices.getDisplayMedia({
			video: {
				displaySurface: "browser",
				cursor: "never",
				frameRate: { ideal: 30, max: 60 }
			},
			audio: false,
			preferCurrentTab: true
		});

		const videoTrack = stream.getVideoTracks()[0];
		if (videoTrack && typeof videoTrack.applyConstraints === 'function') {
			try { await videoTrack.applyConstraints({ cursor: "never" }); } catch (e) {}
		}

		const video = document.createElement('video');
		video.srcObject = stream;
		video.muted = true;
		await video.play();

		await new Promise(r => setTimeout(r, 250));
		await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));

		const rect = tableFrame.getBoundingClientRect();
		const scaleX = video.videoWidth / window.innerWidth;
		const scaleY = video.videoHeight / window.innerHeight;
		const marge = 6;

		const cropX = Math.max(0, Math.round((rect.left - marge) * scaleX));
		const cropY = Math.max(0, Math.round((rect.top - marge) * scaleY));
		const cropW = Math.min(video.videoWidth - cropX, Math.round((rect.width + marge * 2) * scaleX));
		const cropH = Math.min(video.videoHeight - cropY, Math.round((rect.height + marge * 2) * scaleY));

				// Plafonnement de la largeur à 1280 px (HD 720p) pour un fichier léger et rapide
		const largeurMax = 1280;
		const echelle = cropW > largeurMax ? (largeurMax / cropW) : 1;
		const outW = Math.max(2, Math.round(cropW * echelle) - (Math.round(cropW * echelle) % 2));
		const outH = Math.max(2, Math.round(cropH * echelle) - (Math.round(cropH * echelle) % 2));


		const recCanvas = document.createElement('canvas');
		recCanvas.width = outW;
		recCanvas.height = outH;
		const recCtx = recCanvas.getContext('2d', { alpha: false, desynchronized: true });
		recCtx.imageSmoothingEnabled = true;
		recCtx.imageSmoothingQuality = 'high';

		const titreBrut = (document.getElementById('input-title')?.value || "animation_coup")
			.trim().replace(/[/\\?%*:|"<>]/g, '-').substring(0, 80) || "animation_coup";

		// Test réel de support H.264 Niveau 5.1 (accepte toutes les résolutions HD)
		let utiliserMp4Muxer = false;
		const configEncoder = {
			codec: 'avc1.640033',
			width: outW,
			height: outH,
			bitrate: 18_000_000,
			framerate: 30
		};

		if (typeof Mp4Muxer !== 'undefined' && typeof VideoEncoder !== 'undefined') {
			try {
				const support = await VideoEncoder.isConfigSupported(configEncoder);
				utiliserMp4Muxer = Boolean(support && support.supported);
			} catch (e) {
				utiliserMp4Muxer = false;
			}
		}

		let muxer = null;
		let videoEncoder = null;
		let encoderEnErreur = false;
		let recorder = null;
		let chunks = [];
		let promesseFinVideo = null;
		let frameIndex = 0;
		const debutEnregistrementMs = performance.now();

		if (utiliserMp4Muxer) {
			muxer = new Mp4Muxer.Muxer({
				target: new Mp4Muxer.ArrayBufferTarget(),
				video: { codec: 'avc', width: outW, height: outH, frameRate: 30 },
				fastStart: 'in-memory',
				firstTimestampBehavior: 'offset'
			});

			videoEncoder = new VideoEncoder({
				output: (chunk, meta) => {
					if (!encoderEnErreur) muxer.addVideoChunk(chunk, meta);
				},
				error: (e) => {
					console.error("Erreur encodage MP4 :", e);
					encoderEnErreur = true;
				}
			});

			videoEncoder.configure(configEncoder);
		} else {
			const mimeType = [
				'video/mp4;codecs=avc1',
				'video/mp4',
				'video/webm;codecs=vp9',
				'video/webm'
			].find(c => MediaRecorder.isTypeSupported(c)) || 'video/webm';

			const canvasStream = recCanvas.captureStream(30);
			recorder = new MediaRecorder(canvasStream, { mimeType, videoBitsPerSecond: 18000000 });
			recorder.ondataavailable = (e) => { if (e.data && e.data.size > 0) chunks.push(e.data); };

			promesseFinVideo = new Promise(resolve => {
				recorder.onstop = () => {
					const estMp4 = mimeType.includes('mp4');
					resolve({
						blob: new Blob(chunks, { type: mimeType }),
						ext: estMp4 ? 'mp4' : 'webm'
					});
				};
			});
			recorder.start();
		}

		const utiliserVideoFrameCallback = 'requestVideoFrameCallback' in HTMLVideoElement.prototype;

				const copierFrame = () => {
			if (arretCapture) return;
			recCtx.drawImage(video, cropX, cropY, cropW, cropH, 0, 0, outW, outH);

			if (utiliserMp4Muxer && videoEncoder && videoEncoder.state === 'configured' && !encoderEnErreur) {
				try {
					const timestampUs = Math.round(frameIndex * (1_000_000 / 30));
					const durationUs = Math.round(1_000_000 / 30);
					const frame = new VideoFrame(recCanvas, { timestamp: timestampUs, duration: durationUs });
					videoEncoder.encode(frame, { keyFrame: frameIndex % 30 === 0 });
					frame.close();
					frameIndex++;
				} catch (errFrame) {
					encoderEnErreur = true;
				}
			}
		};

		
				// Attend 350 ms pour garantir que le flux vidéo capture bien le carton et non l'image précédente
		await new Promise(r => setTimeout(r, 350));

		// Démarre la capture (1re image = carton 100% opaque)
		copierFrame();
		animBoucleId = setInterval(copierFrame, 1000 / 30);

		if (titreSimple) {
			// Maintient le carton pendant 1,7 s puis fondu de sortie de 300 ms (= 2 s au total)
			await new Promise(r => setTimeout(r, 1700));
			const carton = document.getElementById('video-title-card');
			if (carton) {
				carton.style.opacity = '0';
				await new Promise(r => setTimeout(r, 300));
				carton.remove();
			}
		} else {
			await new Promise(r => setTimeout(r, 300));
		}

		await new Promise(r => setTimeout(r, 500)); // Courte pause sur la table avant le tir
		window.formeTactiqueSelectionnee = ghostCible;



		const origRedessiner = window.redessinerToutesLesLignes;
		window.redessinerToutesLesLignes = function() {
			const selTemp = window.formeTactiqueSelectionnee;
			window.formeTactiqueSelectionnee = null;
			origRedessiner();
			window.formeTactiqueSelectionnee = selTemp;
		};

		lancerAnimationGhost();

		if (window._promesseFinAnimGhost) {
			await window._promesseFinAnimGhost;
		}

		await new Promise(r => setTimeout(r, 1500));
		window.redessinerToutesLesLignes = origRedessiner;
		arretCapture = true;

		let resultatFinal = null;
		if (utiliserMp4Muxer && videoEncoder && !encoderEnErreur && frameIndex > 0) {
			await videoEncoder.flush();
			videoEncoder.close();
			muxer.finalize();
			resultatFinal = {
				blob: new Blob([muxer.target.buffer], { type: 'video/mp4' }),
				ext: 'mp4'
			};
		} else if (recorder && recorder.state === 'recording') {
			recorder.requestData();
			await new Promise(r => setTimeout(r, 150));
			recorder.stop();
			resultatFinal = await promesseFinVideo;
		}

		if (resultatFinal && resultatFinal.blob && resultatFinal.blob.size > 0) {
			const url = URL.createObjectURL(resultatFinal.blob);
			const a = document.createElement('a');
			a.href = url;
			a.download = `${titreBrut}.${resultatFinal.ext}`;
			document.body.appendChild(a);
			a.click();
			document.body.removeChild(a);
			setTimeout(() => URL.revokeObjectURL(url), 1000);

			if (typeof window.afficherToast === "function") {
				window.afficherToast(estAnglais
					? `🎬 Video exported (.${resultatFinal.ext})!`
					: `🎬 Vidéo enregistrée (.${resultatFinal.ext}) !`);
			}
		} else if (typeof window.afficherToast === "function") {
			window.afficherToast("❌ Échec de génération de la vidéo.");
		}
	} catch (err) {
		if (err.name !== 'AbortError' && err.name !== 'NotAllowedError') {
			console.error("Erreur lors de l'enregistrement vidéo :", err);
			if (typeof window.afficherToast === "function") {
				window.afficherToast(`❌ Erreur vidéo : ${err.message}`);
			}
		}
	} finally {
		arretCapture = true;
		window.enregistrementVideoEnCours = false;
		window.maintenirPositionFinaleGhost = maintienInitial;
		
		const cartonResiduel = document.getElementById('video-title-card');
		if (cartonResiduel) cartonResiduel.remove();


				// Replace automatiquement les billes à leur position de départ si le mode "Auto" était actif
		if (!maintienInitial && window.etatInitialBillesAvantAnim && typeof window.replacerBillesApresAnimation === "function") {
			window.replacerBillesApresAnimation();
		}

		const styleCurseurEl = document.getElementById('hide-cursor-during-recording');
		if (styleCurseurEl) styleCurseurEl.remove();

		if (animBoucleId) clearInterval(animBoucleId);


		if (stream) stream.getTracks().forEach(t => t.stop());

		elementsAMasquer.forEach((el, i) => {
			if (el && etatsInitiaux[i] !== null) el.style.display = etatsInitiaux[i];
		});
		window.formeTactiqueSelectionnee = formeSelPrecedente;
		if (billeSelPrecedente) {
			billeSelPrecedente.style.outline = '2px solid #ffffff';
			billeSelPrecedente.style.outlineOffset = '2px';
		}
		if (typeof window.redessinerToutesLesLignes === "function") window.redessinerToutesLesLignes();
	}
}




window.enregistrerSerieEnVideo = async function() {
	const tableFrame = document.getElementById('table-frame');
	if (!tableFrame || window.animationGhostEnCours || !Array.isArray(window.playlistDiag) || window.playlistDiag.length === 0) return;

	if (typeof window.sauvegarderEtatPlaylistCourant === "function") {
		window.sauvegarderEtatPlaylistCourant();
	}

	window.enregistrementVideoEnCours = true;
	const indexInitial = window.indexPlaylistCourant;
	const maintienInitial = window.maintenirPositionFinaleGhost;
	window.maintenirPositionFinaleGhost = true;
	
	const premierDiag = window.playlistDiag[0].donnees;
	const premierTitre = (premierDiag.titre || window.playlistDiag[0].nomFichier.replace(/\.diag$/i, '') || "Diagramme 1").trim();
	const modeleCompteur = window.TRAD_OUTILS?.cartonEtape || "DIAGRAMME {n} / {total}";
	const premierCompteur = modeleCompteur
		.replace('{n}', 1)
		.replace('{total}', window.playlistDiag.length);

		const logoPremierDiag = premierDiag.optionsVisuelles?.logo
		? (premierDiag.logoImageRaw || "logo.png")
		: null;

	afficherCartonTitreVideo(premierTitre, premierCompteur, 2000, false, true, logoPremierDiag);





		const styleCurseur = document.createElement('style');
	styleCurseur.id = 'hide-cursor-during-recording';
	styleCurseur.textContent = `
		* { cursor: none !important; }
		.pocket {
			background: radial-gradient(circle, #000 60%, #222 100%) !important;
		}
		.pocket::after {
			opacity: 0 !important;
		}
	`;
	document.head.appendChild(styleCurseur);


	const elementsAMasquer = [
		document.getElementById('ghost-angle-tuner'),
		document.getElementById('floating-play-ghost-btn'),
		document.getElementById('ball-drag-live-badge'),
		document.getElementById('playlist-nav-bar'),
		document.getElementById('btn-toggle-notes')
	];
	const etatsInitiaux = elementsAMasquer.map(el => el ? el.style.display : null);
	elementsAMasquer.forEach(el => { if (el) el.style.display = 'none'; });

	if (window.billeSelectionneeCourante) window.billeSelectionneeCourante.style.outline = 'none';

	let stream = null;
	let animBoucleId = null;
	let arretCapture = false;

	try {
		stream = await navigator.mediaDevices.getDisplayMedia({
			video: {
				displaySurface: "browser",
				cursor: "never",
				frameRate: { ideal: 30, max: 60 }
			},
			audio: false,
			preferCurrentTab: true
		});

		const videoTrack = stream.getVideoTracks()[0];
		if (videoTrack && typeof videoTrack.applyConstraints === 'function') {
			try { await videoTrack.applyConstraints({ cursor: "never" }); } catch (e) {}
		}

		const video = document.createElement('video');
		video.srcObject = stream;
		video.muted = true;
		await video.play();

		await new Promise(r => setTimeout(r, 250));
		await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));

		const rect = tableFrame.getBoundingClientRect();
		const scaleX = video.videoWidth / window.innerWidth;
		const scaleY = video.videoHeight / window.innerHeight;
		const marge = 6;

		const cropX = Math.max(0, Math.round((rect.left - marge) * scaleX));
		const cropY = Math.max(0, Math.round((rect.top - marge) * scaleY));
		const cropW = Math.min(video.videoWidth - cropX, Math.round((rect.width + marge * 2) * scaleX));
		const cropH = Math.min(video.videoHeight - cropY, Math.round((rect.height + marge * 2) * scaleY));

		const largeurMax = 1280;
		const echelle = cropW > largeurMax ? (largeurMax / cropW) : 1;
		const outW = Math.max(2, Math.round(cropW * echelle) - (Math.round(cropW * echelle) % 2));
		const outH = Math.max(2, Math.round(cropH * echelle) - (Math.round(cropH * echelle) % 2));

		const recCanvas = document.createElement('canvas');
		recCanvas.width = outW;
		recCanvas.height = outH;
		const recCtx = recCanvas.getContext('2d', { alpha: false, desynchronized: true });
		recCtx.imageSmoothingEnabled = true;
		recCtx.imageSmoothingQuality = 'high';

		let utiliserMp4Muxer = false;
		const configEncoder = {
			codec: 'avc1.640033',
			width: outW,
			height: outH,
			bitrate: 18_000_000,
			framerate: 30
		};

		if (typeof Mp4Muxer !== 'undefined' && typeof VideoEncoder !== 'undefined') {
			try {
				const support = await VideoEncoder.isConfigSupported(configEncoder);
				utiliserMp4Muxer = Boolean(support && support.supported);
			} catch (e) {
				utiliserMp4Muxer = false;
			}
		}

		let muxer = null;
		let videoEncoder = null;
		let encoderEnErreur = false;
		let recorder = null;
		let chunks = [];
		let promesseFinVideo = null;
		let frameIndex = 0;

		if (utiliserMp4Muxer) {
			muxer = new Mp4Muxer.Muxer({
				target: new Mp4Muxer.ArrayBufferTarget(),
				video: { codec: 'avc', width: outW, height: outH, frameRate: 30 },
				fastStart: 'in-memory',
				firstTimestampBehavior: 'offset'
			});

			videoEncoder = new VideoEncoder({
				output: (chunk, meta) => { if (!encoderEnErreur) muxer.addVideoChunk(chunk, meta); },
				error: (e) => { console.error("Erreur encodage MP4 :", e); encoderEnErreur = true; }
			});
			videoEncoder.configure(configEncoder);
		} else {
			const mimeType = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm']
				.find(c => MediaRecorder.isTypeSupported(c)) || 'video/webm';
			const canvasStream = recCanvas.captureStream(30);
			recorder = new MediaRecorder(canvasStream, { mimeType, videoBitsPerSecond: 18000000 });
			recorder.ondataavailable = (e) => { if (e.data && e.data.size > 0) chunks.push(e.data); };
			promesseFinVideo = new Promise(resolve => {
				recorder.onstop = () => resolve({
					blob: new Blob(chunks, { type: mimeType }),
					ext: mimeType.includes('mp4') ? 'mp4' : 'webm'
				});
			});
			recorder.start();
		}

			const copierFrame = () => {
			if (arretCapture) return;
			recCtx.drawImage(video, cropX, cropY, cropW, cropH, 0, 0, outW, outH);

			if (utiliserMp4Muxer && videoEncoder && videoEncoder.state === 'configured' && !encoderEnErreur) {
				try {
					const timestampUs = Math.round(frameIndex * (1_000_000 / 30));
					const durationUs = Math.round(1_000_000 / 30);
					const frame = new VideoFrame(recCanvas, { timestamp: timestampUs, duration: durationUs });
					videoEncoder.encode(frame, { keyFrame: frameIndex % 30 === 0 });
					frame.close();
					frameIndex++;
				} catch (errFrame) {
					encoderEnErreur = true;
				}
			}
		};

		


		const origRedessiner = window.redessinerToutesLesLignes;
		window.redessinerToutesLesLignes = function() {
			const selTemp = window.formeTactiqueSelectionnee;
			window.formeTactiqueSelectionnee = null;
			origRedessiner();
			window.formeTactiqueSelectionnee = selTemp;
		};

				// Absorbe la latence du flux vidéo avant d'enregistrer la 1re frame
		await new Promise(r => setTimeout(r, 350));

		// --- LECTURE SÉQUENTIELLE DE TOUS LES DIAGRAMMES DE LA SÉRIE ---
		for (let i = 0; i < window.playlistDiag.length; i++) {
			window.indexPlaylistCourant = i;
			window.etatInitialBillesAvantAnim = null;
			window.animationGhostEnCours = false;

			const donneesDiag = window.playlistDiag[i].donnees;
			const titreEtape = (donneesDiag.titre || window.playlistDiag[i].nomFichier.replace(/\.diag$/i, '') || `Diagramme ${i + 1}`).trim();
			const modeleCompteur = window.TRAD_OUTILS?.cartonEtape || "DIAGRAMME {n} / {total}";
			const labelCompteur = modeleCompteur
				.replace('{n}', i + 1)
				.replace('{total}', window.playlistDiag.length);


						// 1. Pour les diagrammes suivants (i > 0), affiche le carton avec SON propre logo uniquement s'il est activé
			if (i > 0) {
				const logoEtape = donneesDiag.optionsVisuelles?.logo
					? (donneesDiag.logoImageRaw || "logo.png")
					: null;
				await afficherCartonTitreVideo(titreEtape, labelCompteur, 2000, true, true, logoEtape);
				await new Promise(r => setTimeout(r, 300));
			}



			// 2. Charge le diagramme en arrière-plan pendant que le carton opaque masque totalement la table
			if (typeof window.appliquerDonneesConfiguration === "function") {
				window.appliquerDonneesConfiguration(donneesDiag);
			}
			elementsAMasquer.forEach(el => { if (el) el.style.display = 'none'; });



			// 3. Démarre l'enregistrement sur le 1er carton déjà affiché
			if (i === 0) {
				copierFrame();
				animBoucleId = setInterval(copierFrame, 1000 / 30);
			}

			// 4. Maintient le carton (1,7 s) puis fondu de sortie (300 ms)
			await new Promise(r => setTimeout(r, 1700));
			const carton = document.getElementById('video-title-card');
			if (carton) {
				carton.style.opacity = '0';
				await new Promise(r => setTimeout(r, 300));
				carton.remove();
			}

			// Courte pause d'observation de la table nue (600 ms)
			await new Promise(r => setTimeout(r, 600));

			const ghostDiag = [...window.dessinsSauvegardes].reverse().find(d => d.estGhostBall);
			if (ghostDiag) {
				window.formeTactiqueSelectionnee = ghostDiag;
				lancerAnimationGhost();
				if (window._promesseFinAnimGhost) {
					await window._promesseFinAnimGhost;
				}
				window.animationGhostEnCours = false;
				if (typeof window.redessinerToutesLesLignes === "function") {
					window.redessinerToutesLesLignes();
				}
				// Pause après le tir sur la position finale figée (2 s)
				await new Promise(r => setTimeout(r, 2000));
			}
		}



		// Absorbe la latence de capture du flux navigateur pour ne pas couper la dernière image
		await new Promise(r => setTimeout(r, 500));

		window.redessinerToutesLesLignes = origRedessiner;
		arretCapture = true;


		let resultatFinal = null;
		if (utiliserMp4Muxer && videoEncoder && !encoderEnErreur && frameIndex > 0) {
			await videoEncoder.flush();
			videoEncoder.close();
			muxer.finalize();
			resultatFinal = { blob: new Blob([muxer.target.buffer], { type: 'video/mp4' }), ext: 'mp4' };
		} else if (recorder && recorder.state === 'recording') {
			recorder.requestData();
			await new Promise(r => setTimeout(r, 150));
			recorder.stop();
			resultatFinal = await promesseFinVideo;
		}

		if (resultatFinal && resultatFinal.blob && resultatFinal.blob.size > 0) {
			const dateJour = new Date().toISOString().slice(0, 10);
			const url = URL.createObjectURL(resultatFinal.blob);
			const a = document.createElement('a');
			a.href = url;
			a.download = `${dateJour}_Serie_Billard.${resultatFinal.ext}`;
			document.body.appendChild(a);
			a.click();
			document.body.removeChild(a);
			setTimeout(() => URL.revokeObjectURL(url), 1000);

			if (typeof window.afficherToast === "function") {
				window.afficherToast(estAnglais
					? `🎬 Series video exported (.${resultatFinal.ext})!`
					: `🎬 Vidéo de la série enregistrée (.${resultatFinal.ext}) !`);
			}
		}
	} catch (err) {
		if (err.name !== 'AbortError' && err.name !== 'NotAllowedError') {
			console.error("Erreur lors de l'enregistrement vidéo de la série :", err);
		}
	} finally {
		arretCapture = true;
		window.enregistrementVideoEnCours = false;
		window.animationGhostEnCours = false;
		
		const cartonResiduel = document.getElementById('video-title-card');
		if (cartonResiduel) cartonResiduel.remove();


		const styleCurseurEl = document.getElementById('hide-cursor-during-recording');
		if (styleCurseurEl) styleCurseurEl.remove();

		if (animBoucleId) clearInterval(animBoucleId);

		if (stream) stream.getTracks().forEach(t => t.stop());

		// Restaure le diagramme qui était affiché avant l'export vidéo

		window.maintenirPositionFinaleGhost = maintienInitial;
		window.etatInitialBillesAvantAnim = null;
		document.querySelectorAll('.ball.pocketing').forEach(b => b.classList.remove('pocketing'));

		window.indexPlaylistCourant = indexInitial;
		if (window.playlistDiag[indexInitial] && typeof window.appliquerDonneesConfiguration === "function") {
			window.appliquerDonneesConfiguration(window.playlistDiag[indexInitial].donnees);
		}

		elementsAMasquer.forEach((el, i) => {
			if (el && etatsInitiaux[i] !== null) el.style.display = etatsInitiaux[i];
		});
		if (typeof window.majBarreNavigationPlaylist === "function") window.majBarreNavigationPlaylist();
		if (typeof window.redessinerToutesLesLignes === "function") window.redessinerToutesLesLignes();
	}
};







function majBoutonFlottantJouerGhost() {
	let conteneurFlottant = document.getElementById('floating-play-ghost-btn');
	const ghostCible = (window.formeTactiqueSelectionnee && window.formeTactiqueSelectionnee.estGhostBall)
		? window.formeTactiqueSelectionnee
		: [...window.dessinsSauvegardes].reverse().find(d => d.estGhostBall);

	const dessinsVisibles = !toggleDrawingsCheck || toggleDrawingsCheck.checked;

		// Masque le bloc s'il n'y a aucun Ghost, si les tracés sont cachés, pendant une vidéo ou une capture d'écran
	if (!ghostCible || !dessinsVisibles || window.enregistrementVideoEnCours || window.captureEcranEnCours) {
		if (conteneurFlottant) conteneurFlottant.style.display = 'none';
		return;
	}


	const T = window.TRAD_OUTILS || {};
	const TT = T.titles || {};

	if (!conteneurFlottant) {
		conteneurFlottant = document.createElement('div');
		conteneurFlottant.id = 'floating-play-ghost-btn';
		conteneurFlottant.style.cssText = `
			position: absolute;
			top: 5px;
			right: 65px;
			background: rgba(11, 15, 23, 0.92);
			border: 1px solid rgba(255, 255, 255, 0.22);
			border-radius: 18px;
			padding: 3px 6px;
			display: flex;
			align-items: center;
			gap: 5px;
			z-index: 1006;
			box-shadow: 0 3px 10px rgba(0, 0, 0, 0.5);
			user-select: none;
			-webkit-user-select: none;
			touch-action: manipulation;
		`;

		const styleMiniBtn = `
			border-radius: 13px;
			padding: 3px 9px;
			font-family: system-ui, -apple-system, sans-serif;
			font-size: 11px;
			font-weight: 700;
			cursor: pointer;
			line-height: 1.2;
			white-space: nowrap;
			transition: background-color 0.2s ease, border-color 0.2s ease;
		`;

		// 1. Bouton Vitesse (1x / 0.5x / 0.25x)
		const btnVitesse = document.createElement('button');
		btnVitesse.type = 'button';
		btnVitesse.id = 'floating-btn-vitesse';
		btnVitesse.style.cssText = `${styleMiniBtn} background: rgba(255, 255, 255, 0.12); color: #fff; border: 1px solid rgba(255, 255, 255, 0.2);`;

		const cyclerVitesse = (e) => {
			if (e.cancelable) e.preventDefault();
			e.stopPropagation();
			const vitesses = [1, 0.5, 0.25];
			const idx = vitesses.indexOf(window.vitesseAnimationGhost || 1);
			window.vitesseAnimationGhost = vitesses[(idx + 1) % vitesses.length];
			window.redessinerToutesLesLignes();
		};
		btnVitesse.addEventListener('touchstart', cyclerVitesse, { passive: false });
		btnVitesse.addEventListener('mousedown', (e) => { if (e.button === 0) cyclerVitesse(e); });

		// 2. Bouton Maintien de la position finale
		const btnMaintenir = document.createElement('button');
		btnMaintenir.type = 'button';
		btnMaintenir.id = 'floating-btn-maintenir';
		btnMaintenir.style.cssText = `${styleMiniBtn} background: rgba(255, 255, 255, 0.12); color: #fff; border: 1px solid rgba(255, 255, 255, 0.2);`;

		const alternerMaintien = (e) => {
			if (e.cancelable) e.preventDefault();
			e.stopPropagation();
			window.maintenirPositionFinaleGhost = !window.maintenirPositionFinaleGhost;
			if (!window.maintenirPositionFinaleGhost && window.etatInitialBillesAvantAnim && typeof window.replacerBillesApresAnimation === "function") {
				window.replacerBillesApresAnimation();
			} else {
				window.redessinerToutesLesLignes();
			}
		};
		btnMaintenir.addEventListener('touchstart', alternerMaintien, { passive: false });
		btnMaintenir.addEventListener('mousedown', (e) => { if (e.button === 0) alternerMaintien(e); });

		// 3. Bouton Jouer / Replacer
		const btnJouer = document.createElement('button');
		btnJouer.type = 'button';
		btnJouer.id = 'floating-btn-jouer';
		btnJouer.style.cssText = `${styleMiniBtn} background: rgba(46, 204, 113, 0.22); color: #2ecc71; border: 1px solid rgba(46, 204, 113, 0.65);`;

		const declencherAnimOuReplacer = (e) => {
			if (e.cancelable) e.preventDefault();
			e.stopPropagation();

			if (window.etatInitialBillesAvantAnim && typeof window.replacerBillesApresAnimation === "function") {
				window.replacerBillesApresAnimation();
				return;
			}

			const cible = (window.formeTactiqueSelectionnee && window.formeTactiqueSelectionnee.estGhostBall)
				? window.formeTactiqueSelectionnee
				: [...window.dessinsSauvegardes].reverse().find(d => d.estGhostBall);

			if (cible && typeof lancerAnimationGhost === "function") {
				window.formeTactiqueSelectionnee = cible;
				lancerAnimationGhost();
			}
		};


				// 4. Bouton Enregistrer en Vidéo (.mp4) - PC / Mac (Chrome, Edge, Firefox)
		const ua = navigator.userAgent;
		const estSafari = /^((?!chrome|android|crios|fxios|edgios).)*safari/i.test(ua);
		const estMobileOuTablette = /iPad|iPhone|iPod|Android/i.test(ua) ||
			(navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

		if (!estSafari && !estMobileOuTablette && navigator.mediaDevices?.getDisplayMedia) {

			const btnVideo = document.createElement('button');
			btnVideo.type = 'button';
			btnVideo.id = 'floating-btn-video';
			btnVideo.innerText = T.ghostVideo || '🎬 Vidéo';
			btnVideo.title = TT.ghostVideo || "Enregistrer l'animation du coup en vidéo (.mp4)";

			btnVideo.style.cssText = `${styleMiniBtn} background: rgba(231, 76, 60, 0.22); color: #ff7675; border: 1px solid rgba(231, 76, 60, 0.65);`;

			const declencherVideo = (e) => {
				if (e.cancelable) e.preventDefault();
				e.stopPropagation();
				enregistrerAnimationGhostEnVideo();
			};
			btnVideo.addEventListener('mousedown', (e) => { if (e.button === 0) declencherVideo(e); });
			conteneurFlottant.appendChild(btnVideo);
		}


		// 5. Bouton Capturer la position finale vers un nouveau diagramme
		const btnCapturerFin = document.createElement('button');
		btnCapturerFin.type = 'button';
		btnCapturerFin.id = 'floating-btn-capturer-fin';
		btnCapturerFin.innerText = '📸 +Diag';
		btnCapturerFin.title = "Créer un nouveau diagramme avec la position finale des billes";
		btnCapturerFin.style.cssText = `${styleMiniBtn} background: rgba(56, 189, 248, 0.25); color: #38bdf8; border: 1px solid rgba(56, 189, 248, 0.65); display: none;`;

		const declencherCaptureFin = (e) => {
			if (e.cancelable) e.preventDefault();
			e.stopPropagation();
			if (typeof window.creerDiagrammeDepuisPositionFinale === "function") {
				window.creerDiagrammeDepuisPositionFinale();
			}
		};
		btnCapturerFin.addEventListener('touchstart', declencherCaptureFin, { passive: false });
		btnCapturerFin.addEventListener('mousedown', (e) => { if (e.button === 0) declencherCaptureFin(e); });
		conteneurFlottant.appendChild(btnCapturerFin);




		btnJouer.addEventListener('touchstart', declencherAnimOuReplacer, { passive: false });
		btnJouer.addEventListener('mousedown', (e) => { if (e.button === 0) declencherAnimOuReplacer(e); });

		conteneurFlottant.appendChild(btnVitesse);
		conteneurFlottant.appendChild(btnMaintenir);
		conteneurFlottant.appendChild(btnJouer);

		const conteneurCadre = document.getElementById('table-frame') || table;
		conteneurCadre.appendChild(conteneurFlottant);
	}

	// --- SYNCHRONISATION VISUELLE ET INFOBULLES DES 3 BOUTONS ---
	const btnVitesseEl = document.getElementById('floating-btn-vitesse');
	if (btnVitesseEl) {
		const v = window.vitesseAnimationGhost || 1;
		btnVitesseEl.innerText = v === 1 ? '⏱️ 1x' : (v === 0.5 ? '🐢 0.5x' : '🐌 0.25x');
		btnVitesseEl.title = TT.ghostVitesse || "Vitesse de l'animation (1x / 0.5x / 0.25x)";
		btnVitesseEl.style.background = v < 1 ? 'rgba(241, 196, 15, 0.28)' : 'rgba(255, 255, 255, 0.12)';
		btnVitesseEl.style.borderColor = v < 1 ? '#f1c40f' : 'rgba(255, 255, 255, 0.2)';
	}

	const btnMaintenirEl = document.getElementById('floating-btn-maintenir');
	if (btnMaintenirEl) {
		btnMaintenirEl.style.display = window.isViewMode ? 'none' : 'inline-block';
		btnMaintenirEl.innerText = window.maintenirPositionFinaleGhost
			? (T.ghostFinCourt || '📌 Fin')
			: (T.ghostAutoCourt || '🔄 Auto');
		btnMaintenirEl.title = TT.ghostMaintenir || "Maintenir les billes à leur position finale après le coup";
		btnMaintenirEl.style.background = window.maintenirPositionFinaleGhost ? 'rgba(56, 189, 248, 0.32)' : 'rgba(255, 255, 255, 0.12)';
		btnMaintenirEl.style.borderColor = window.maintenirPositionFinaleGhost ? '#38bdf8' : 'rgba(255, 255, 255, 0.2)';
	}


	const btnJouerEl = document.getElementById('floating-btn-jouer');
	if (btnJouerEl) {
		const estFige = Boolean(window.etatInitialBillesAvantAnim);
		btnJouerEl.innerText = estFige
			? (T.ghostReplacer || '↩️ Replacer')
			: (T.ghostJouer || '▶️ Jouer');
		btnJouerEl.title = estFige
			? (TT.ghostReplacer || "Replacer les billes à leur position de départ (Barre d'espace)")
			: (TT.ghostJouer || "Jouer l'animation du coup (Barre d'espace)");
		btnJouerEl.style.background = estFige ? 'rgba(230, 126, 34, 0.28)' : 'rgba(46, 204, 113, 0.22)';
		btnJouerEl.style.color = estFige ? '#f39c12' : '#2ecc71';
		btnJouerEl.style.borderColor = estFige ? 'rgba(230, 126, 34, 0.7)' : 'rgba(46, 204, 113, 0.65)';
	}

	const btnCapturerEl = document.getElementById('floating-btn-capturer-fin');
	if (btnCapturerEl) {
		const estFige = Boolean(window.etatInitialBillesAvantAnim);
		btnCapturerEl.style.display = (estFige && !window.isViewMode) ? 'inline-block' : 'none';
	}


	conteneurFlottant.style.display = 'flex';
}







		// Aimantation intelligente pour les extrémités de lignes/flèches (Billes, Ghosts, Grille)
	function calculerAimantationExtremiteLigne(rawX, rawY, ignorerSnapping = false) {
		const posClampee = clampPositionDessin(rawX, rawY);
		let x = posClampee.x;
		let y = posClampee.y;

		if (ignorerSnapping) return { x, y };

		// 1. Aimantation au centre d'une bille visible (seuil 16px autour du centre)
		let billeProche = null;
		let distMinBille = 16;
		if (Array.isArray(activeBalls)) {
			activeBalls.forEach(ball => {
				if (ball.style.display !== 'none') {
					const bx = (parseFloat(ball.style.left) || 0) + 12;
					const by = (parseFloat(ball.style.top) || 0) + 12;
					const dist = Math.hypot(x - bx, y - by);
					if (dist < distMinBille) {
						distMinBille = dist;
						billeProche = { x: bx, y: by };
					}
				}
			});
		}
		if (billeProche) return billeProche;

		// 2. Aimantation sur une bille fantôme (Ghost)
		let ghostProche = null;
		let distMinGhost = 18;
		window.dessinsSauvegardes.forEach(d => {
			if (d.estGhostBall && d.points && d.points.length > 0) {
				const dist = Math.hypot(x - d.points[0].x, y - d.points[0].y);
				if (dist < distMinGhost) {
					distMinGhost = dist;
					ghostProche = { x: d.points[0].x, y: d.points[0].y };
				}
			}
		});
		if (ghostProche) return ghostProche;

		// 3. Repli sur le magnétisme de la grille (si activé)
		if (typeof calculerSnapGrille === "function") {
			const snap = calculerSnapGrille(x - 12, y - 12, null, true);
			return { x: snap.x + 12, y: snap.y + 12 };
		}

		return { x, y };
	}


	
		let dernierTouchTimestamp = 0;

	// 1. DÉBUT DU DÉPLACEMENT D'UNE FORME OU LIGNE (Souris & Tactile)
	function gererDebutDeplacementForme(e) {
		if (e.type === 'touchstart') {
			dernierTouchTimestamp = Date.now();
		} else if (e.type === 'mousedown' && (Date.now() - dernierTouchTimestamp < 500)) {
			return;
		}

		if (window.isViewMode || window.outilTraceActif !== "select") return;
		if (e.type === 'mousedown' && e.button !== 0) return;

		if (e.target.closest('.ball')) {
			window.formeTactiqueSelectionnee = null;
			window.redessinerToutesLesLignes();
			return;
		}
		if (e.target.closest('#ghost-angle-tuner')) {
			return;
		}

		const coords = obtenirCoordonneesEvenement(e, table);
		const formeTrouvee = window.trouverFormeTactiqueProche(coords.x, coords.y);

		if (formeTrouvee) {
			if (e.cancelable) e.preventDefault();

			// --- DÉTECTION CLIC / TOUCHER PANNEAU EFFET BLANCHE (OPTIMISÉ IPAD) ---
			if (formeTrouvee.estEffetBlanche && formeTrouvee.points && formeTrouvee.points.length > 0) {
				const centreForme = formeTrouvee.points[0];
				const jaugeActive = (formeTrouvee.force || 0) > 0;
				const demiLargeur = (jaugeActive ? 150 : 110) / 2;
				const cadreX = centreForme.x - demiLargeur;
				const billeX = jaugeActive ? (cadreX + 48) : centreForme.x;
				const billeY = centreForme.y;
				const rayonBille = 36;

				// Zone tactile élargie à droite de la bille blanche (couvre toute la colonne de la jauge sur iPad)
				const debutZoneJaugeX = billeX + rayonBille + 4;
				const finZoneJaugeX = centreForme.x + demiLargeur + 24;

					if (coords.x >= debutZoneJaugeX && coords.x <= finZoneJaugeX && Math.abs(coords.y - billeY) <= rayonBille + 75) {
					e.stopPropagation();

					formeTrouvee._modeEditionLigne = 'scrub-force';
					formeTrouvee._enReglageForce = true; // Active le zoom de la jauge
					isDraggingForme = true;
					dragOffsetFormeX = 0;
					dragOffsetFormeY = 0;

					const demiHauteurJauge = rayonBille * 2.2;
					const basJaugeY = billeY + demiHauteurJauge;
					const ratio = Math.max(0, Math.min(1, (basJaugeY - coords.y) / (demiHauteurJauge * 2)));
					formeTrouvee.force = Math.max(1, Math.min(20, Math.ceil(ratio * 20)));


					window.niveauForceCourant = formeTrouvee.force;
					window.formeTactiqueSelectionnee = formeTrouvee;

					if (window.billeSelectionneeCourante) {
						window.billeSelectionneeCourante.style.outline = 'none';
						window.billeSelectionneeCourante = null;
						if (typeof rafraichirListeLateraleBilles === "function") rafraichirListeLateraleBilles();
					}
					if (typeof rafraichirTexteBoutonsPalette === "function") rafraichirTexteBoutonsPalette();
					window.redessinerToutesLesLignes();
					return;
				}


				const d = 24;
				const diag = d * Math.cos(Math.PI / 4);
				const offsets = [
					{ dx: 0, dy: 0 }, { dx: 0, dy: -d }, { dx: 0, dy: d },
					{ dx: -d, dy: 0 }, { dx: d, dy: 0 }, { dx: -diag, dy: -diag },
					{ dx: diag, dy: -diag }, { dx: -diag, dy: diag }, { dx: diag, dy: diag }
				];

				for (let i = 0; i < offsets.length; i++) {
					const px = billeX + offsets[i].dx;
					const py = billeY + offsets[i].dy;
					if (Math.hypot(coords.x - px, coords.y - py) <= 13) {
						formeTrouvee.pointEffet = i;
						window.indexPointEffetCourant = i;
						window.formeTactiqueSelectionnee = formeTrouvee;
						if (window.billeSelectionneeCourante) {
							window.billeSelectionneeCourante.style.outline = 'none';
							window.billeSelectionneeCourante = null;
							if (typeof rafraichirListeLateraleBilles === "function") rafraichirListeLateraleBilles();
						}
						window.redessinerToutesLesLignes();
						return;
					}
				}
			}

			window.formeTactiqueSelectionnee = formeTrouvee;
isDraggingForme = true;

// --- NOUVEAU : Affiche le badge d'épaisseur dès la sélection d'un tracé ---
const estTraceModifiable = !formeTrouvee.estZoneGrille && (
	formeTrouvee.estDroite ||
	formeTrouvee.avecFleche ||
	(!formeTrouvee.estCible && !formeTrouvee.estCarre && !formeTrouvee.estEffetBlanche && 
	 !formeTrouvee.estRepereX && !formeTrouvee.estPointContact && !formeTrouvee.estGhostBall && 
	 !formeTrouvee.estPostIt && formeTrouvee.points?.length >= 2)
);

if (estTraceModifiable && typeof window.afficherBadgeEpaisseurTemporaire === "function") {
	window.afficherBadgeEpaisseurTemporaire(formeTrouvee, coords);
}


			if (window.billeSelectionneeCourante) {
				window.billeSelectionneeCourante.style.outline = 'none';
				window.billeSelectionneeCourante = null;
				if (typeof rafraichirListeLateraleBilles === "function") rafraichirListeLateraleBilles();
			}

							if (formeTrouvee.estDroite || formeTrouvee.avecFleche) {
				const p1 = formeTrouvee.points[0];
				const p2 = formeTrouvee.points[formeTrouvee.points.length - 1];
				formeTrouvee._dragOrigin = {
					clicX: coords.x,
					clicY: coords.y,
					p1: { x: p1.x, y: p1.y },
					p2: { x: p2.x, y: p2.y },
					cp: formeTrouvee.controlPoint ? { ...formeTrouvee.controlPoint } : null
				};
			} else if (formeTrouvee._modeEditionLigne === 'move-freehand') {

				formeTrouvee._dragOrigin = {
					clicX: coords.x,
					clicY: coords.y,
					points: formeTrouvee.points.map(pt => ({ x: pt.x, y: pt.y }))
				};
			} else if (formeTrouvee.estPostIt && formeTrouvee._modeEditionLigne === 'resize-postit') {
				const lActuelle = formeTrouvee._largeurActuelle || 165;
				const hActuelle = formeTrouvee._hauteurActuelle || 46;
				formeTrouvee._resizeOrigin = {
					topLeftX: formeTrouvee.points[0].x - (lActuelle / 2),
					topLeftY: formeTrouvee.points[0].y - (hActuelle / 2)
				};
			} else {
				dragOffsetFormeX = coords.x - formeTrouvee.points[0].x;
				dragOffsetFormeY = coords.y - formeTrouvee.points[0].y;
			}

			window.redessinerToutesLesLignes();
		} else if (window.formeTactiqueSelectionnee) {
	window.formeTactiqueSelectionnee = null;
	const badgeEpaisseur = document.getElementById('line-thickness-live-badge');
	if (badgeEpaisseur) badgeEpaisseur.remove();
	window.redessinerToutesLesLignes();
}

	}





// ====================================================================
// ALIGNEMENT MAGNÉTIQUE ET GUIDES VISUELS (EFFET, IMPACT, POST-IT)
// ====================================================================
window.guidesAlignementPanneaux = [];

function obtenirBoiteEnglobantePanneau(d) {
	if (!d || !d.points || !d.points.length) return null;
	const cx = d.points[0].x;
	const cy = d.points[0].y;
	let w = 0, h = 0;

	if (d.estPointContact) {
		w = 150; h = 125;
	} else if (d.estEffetBlanche) {
		w = (d.force || 0) > 0 ? 150 : 110;
		h = 125;
	} else if (d.estPostIt) {
		w = d._largeurActuelle || 165;
		h = d._hauteurActuelle || 46;
	} else {
		return null;
	}

	return {
		cx, cy, w, h,
		left: cx - w / 2,
		right: cx + w / 2,
		top: cy - h / 2,
		bottom: cy + h / 2
	};
}

function calculerAlignementPanneau(formeActive, targetX, targetY) {
	window.guidesAlignementPanneaux = [];
	const tempForme = { ...formeActive, points: [{ x: targetX, y: targetY }] };
	const box = obtenirBoiteEnglobantePanneau(tempForme);
	if (!box) return { x: targetX, y: targetY };

	const SEUIL = 10;       // Distance d'attraction en pixels
	const ESPACEMENT = 10;  // Écart entre deux panneaux côte à côte
	const MARGE_TAPIS = 10; // Marge fixe par rapport aux bandes du tapis

	// Repères géométriques de la surface de jeu utile (754x364 à partir de 19,18)
	const tapisLeft = 19;
	const tapisTop = 18;
	const tapisRight = 19 + 754;  // 773
	const tapisBottom = 18 + 364; // 382
	const tapisCx = tapisLeft + 754 / 2; // 396
	const tapisCy = tapisTop + 364 / 2;  // 200

	let snapX = targetX;
	let snapY = targetY;
	let bestDx = SEUIL + 1;
	let bestDy = SEUIL + 1;

	// --- A. AIMANTATION SUR LES BORDS ET LE CENTRE DU TAPIS ---
	const repèresTapisX = [
		{ val: tapisLeft + MARGE_TAPIS + box.w / 2, guide: tapisLeft + MARGE_TAPIS, min: tapisTop, max: tapisBottom },
		{ val: tapisRight - MARGE_TAPIS - box.w / 2, guide: tapisRight - MARGE_TAPIS, min: tapisTop, max: tapisBottom },
		{ val: tapisCx, guide: tapisCx, min: tapisTop, max: tapisBottom }
	];

	repèresTapisX.forEach(c => {
		const diff = Math.abs(targetX - c.val);
		if (diff < bestDx) {
			bestDx = diff;
			snapX = c.val;
			window.guidesAlignementPanneaux = window.guidesAlignementPanneaux.filter(g => g.type !== 'V');
			window.guidesAlignementPanneaux.push({ type: 'V', pos: c.guide, min: c.min, max: c.max });
		}
	});

	const repèresTapisY = [
		{ val: tapisTop + MARGE_TAPIS + box.h / 2, guide: tapisTop + MARGE_TAPIS, min: tapisLeft, max: tapisRight },
		{ val: tapisBottom - MARGE_TAPIS - box.h / 2, guide: tapisBottom - MARGE_TAPIS, min: tapisLeft, max: tapisRight },
		{ val: tapisCy, guide: tapisCy, min: tapisLeft, max: tapisRight }
	];

	repèresTapisY.forEach(c => {
		const diff = Math.abs(targetY - c.val);
		if (diff < bestDy) {
			bestDy = diff;
			snapY = c.val;
			window.guidesAlignementPanneaux = window.guidesAlignementPanneaux.filter(g => g.type !== 'H');
			window.guidesAlignementPanneaux.push({ type: 'H', pos: c.guide, min: c.min, max: c.max });
		}
	});

	// --- B. AIMANTATION ENTRE PANNEAUX (EFFET, IMPACT, POST-IT) ---
	window.dessinsSauvegardes.forEach(autre => {
		if (autre === formeActive) return;
		const oBox = obtenirBoiteEnglobantePanneau(autre);
		if (!oBox) return;

		const candidatsX = [
			{ val: oBox.cx, guide: oBox.cx },
			{ val: oBox.left + box.w / 2, guide: oBox.left },
			{ val: oBox.right - box.w / 2, guide: oBox.right },
			{ val: oBox.right + ESPACEMENT + box.w / 2, guide: oBox.right + ESPACEMENT / 2 },
			{ val: oBox.left - ESPACEMENT - box.w / 2, guide: oBox.left - ESPACEMENT / 2 }
		];

		candidatsX.forEach(c => {
			const diff = Math.abs(targetX - c.val);
			if (diff < bestDx) {
				bestDx = diff;
				snapX = c.val;
				window.guidesAlignementPanneaux = window.guidesAlignementPanneaux.filter(g => g.type !== 'V');
				window.guidesAlignementPanneaux.push({
					type: 'V',
					pos: c.guide,
					min: Math.min(box.top, oBox.top) - 10,
					max: Math.max(box.bottom, oBox.bottom) + 10
				});
			}
		});

		const candidatsY = [
			{ val: oBox.cy, guide: oBox.cy },
			{ val: oBox.top + box.h / 2, guide: oBox.top },
			{ val: oBox.bottom - box.h / 2, guide: oBox.bottom },
			{ val: oBox.bottom + ESPACEMENT + box.h / 2, guide: oBox.bottom + ESPACEMENT / 2 },
			{ val: oBox.top - ESPACEMENT - box.h / 2, guide: oBox.top - ESPACEMENT / 2 }
		];

		candidatsY.forEach(c => {
			const diff = Math.abs(targetY - c.val);
			if (diff < bestDy) {
				bestDy = diff;
				snapY = c.val;
				window.guidesAlignementPanneaux = window.guidesAlignementPanneaux.filter(g => g.type !== 'H');
				window.guidesAlignementPanneaux.push({
					type: 'H',
					pos: c.guide,
					min: Math.min(box.left, oBox.left) - 10,
					max: Math.max(box.right, oBox.right) + 10
				});
			}
		});
	});

	return { x: snapX, y: snapY };
}







	// 2. MOUVEMENT DE LA FORME OU LIGNE
	function gererMouvementDeplacementForme(e) {
		if (!isDraggingForme || !window.formeTactiqueSelectionnee) return;
		if (e.cancelable) e.preventDefault();

		const coords = obtenirCoordonneesEvenement(e, table);

			if (window.formeTactiqueSelectionnee.estEffetBlanche && window.formeTactiqueSelectionnee._modeEditionLigne === 'scrub-force') {
			const f = window.formeTactiqueSelectionnee;
			const billeY = f.points[0].y;
			const rayonBille = 36;
			const demiHauteurJauge = rayonBille * 2.2;
			const basJaugeY = billeY + demiHauteurJauge;

			const ratio = Math.max(0, Math.min(1, (basJaugeY - coords.y) / (demiHauteurJauge * 2)));
			f.force = Math.max(1, Math.min(20, Math.ceil(ratio * 20)));


			window.niveauForceCourant = f.force;
			if (typeof rafraichirTexteBoutonsPalette === "function") rafraichirTexteBoutonsPalette();
			window.redessinerToutesLesLignes();
			return;
		}


		// --- REDIMENSIONNEMENT D'UN POST-IT VERS LE BAS-DROIT ---
		if (window.formeTactiqueSelectionnee.estPostIt && window.formeTactiqueSelectionnee._modeEditionLigne === 'resize-postit') {
			const f = window.formeTactiqueSelectionnee;
			const orig = f._resizeOrigin;

			if (orig) {
				const largeurSouhaitee = coords.x - orig.topLeftX;
				const hauteurSouhaitee = coords.y - orig.topLeftY;

				f.largeurMax = Math.max(110, Math.min(380, Math.round(largeurSouhaitee)));
				f.hauteurMin = Math.max(46, Math.min(260, Math.round(hauteurSouhaitee)));

				const dimsReelles = dessinerPostIt(
					0, 0, f.texte, f.couleurFond || "#fef08a", f.largeurMax, f.hauteurMin,
					{ taillePolice: f.taillePolice, alignement: f.alignement, transparent: f.transparent, gras: f.gras }
				);

				f.points[0] = {
					x: Math.round(orig.topLeftX + (dimsReelles.largeur / 2)),
					y: Math.round(orig.topLeftY + (dimsReelles.hauteur / 2))
				};
			}

			window.redessinerToutesLesLignes();
			return;
		}

		// --- DÉPLACEMENT D'UN TRACÉ LIBRE EN BLOC ---
		if (window.formeTactiqueSelectionnee._modeEditionLigne === 'move-freehand') {
			const f = window.formeTactiqueSelectionnee;
			const orig = f._dragOrigin;

			if (orig && orig.points) {
				const dx = coords.x - orig.clicX;
				const dy = coords.y - orig.clicY;
				f.points = orig.points.map(pt => clampPositionDessin(pt.x + dx, pt.y + dy));
			}

			window.redessinerToutesLesLignes();
			return;
		}

		// --- PROLONGER OU RACCOURCIR UN TRACÉ LIBRE ---
		if (['start-freehand', 'end-freehand'].includes(window.formeTactiqueSelectionnee._modeEditionLigne)) {
			const f = window.formeTactiqueSelectionnee;
			const mode = f._modeEditionLigne;
			const ptClampe = clampPositionDessin(coords.x, coords.y);

			if (mode === 'end-freehand') {
				if (f.points.length > 2) {
					const avantDernier = f.points[f.points.length - 2];
					const dernier = f.points[f.points.length - 1];
					if (Math.hypot(ptClampe.x - avantDernier.x, ptClampe.y - avantDernier.y) < Math.hypot(dernier.x - avantDernier.x, dernier.y - avantDernier.y) * 0.6) {
						f.points.pop();
					}
				}
				const dernier = f.points[f.points.length - 1];
				if (Math.hypot(ptClampe.x - dernier.x, ptClampe.y - dernier.y) >= 5) {
					f.points.push(ptClampe);
				}
			} else if (mode === 'start-freehand') {
				if (f.points.length > 2) {
					const deuxieme = f.points[1];
					const premier = f.points[0];
					if (Math.hypot(ptClampe.x - deuxieme.x, ptClampe.y - deuxieme.y) < Math.hypot(premier.x - deuxieme.x, premier.y - deuxieme.y) * 0.6) {
						f.points.shift();
					}
				}
				const premier = f.points[0];
				if (Math.hypot(ptClampe.x - premier.x, ptClampe.y - premier.y) >= 5) {
					f.points.unshift(ptClampe);
				}
			}

			if (!animationFrameId) {
				animationFrameId = requestAnimationFrame(() => {
					window.redessinerToutesLesLignes();
					animationFrameId = null;
				});
			}
			return;
		}

				// --- ÉDITION D'UNE LIGNE DROITE OU D'UNE FLÈCHE (EXTRÉMITÉS, COURBURE OU DÉPLACEMENT) ---
		if (window.formeTactiqueSelectionnee.estDroite || window.formeTactiqueSelectionnee.avecFleche) {
			const f = window.formeTactiqueSelectionnee;
			const mode = f._modeEditionLigne || 'move';
			const orig = f._dragOrigin;

			if (mode === 'start') {
				const nouveauDepart = calculerAimantationExtremiteLigne(coords.x, coords.y, e.shiftKey);
				f.points = [nouveauDepart, { x: orig.p2.x, y: orig.p2.y }];
			} else if (mode === 'end') {
				const nouvelleArrivee = calculerAimantationExtremiteLigne(coords.x, coords.y, e.shiftKey);
				f.points = [{ x: orig.p1.x, y: orig.p1.y }, nouvelleArrivee];
			} else if (mode === 'curve') {
				const p1 = f.points[0];
				const p2 = f.points[f.points.length - 1];
				const ptClampe = clampPositionDessin(coords.x, coords.y);

				// Aimantation en ligne droite si le curseur est proche de l'axe [p1, p2]
				if (!e.shiftKey && estProcheLigne(ptClampe.x, ptClampe.y, p1, p2, 8)) {
					f.controlPoint = null;
				} else {
					// Formule inverse de Bézier quadratique : la courbe passe exactement sous le doigt/curseur
					f.controlPoint = {
						x: Math.round(2 * ptClampe.x - 0.5 * (p1.x + p2.x)),
						y: Math.round(2 * ptClampe.y - 0.5 * (p1.y + p2.y))
					};
				}
			} else if (mode === 'move' && orig) {
				const dx = coords.x - orig.clicX;
				const dy = coords.y - orig.clicY;
				const p1Clampe = clampPositionDessin(orig.p1.x + dx, orig.p1.y + dy);
				const p2Clampe = clampPositionDessin(orig.p2.x + dx, orig.p2.y + dy);
				f.points = [p1Clampe, p2Clampe];

				if (orig.cp) {
					const deltaReelX = p1Clampe.x - orig.p1.x;
					const deltaReelY = p1Clampe.y - orig.p1.y;
					f.controlPoint = {
						x: orig.cp.x + deltaReelX,
						y: orig.cp.y + deltaReelY
					};
				}
			}

			window.redessinerToutesLesLignes();
			return;
		}


		let newX = coords.x - dragOffsetFormeX;
		let newY = coords.y - dragOffsetFormeY;

		const estPanneauAlignable = window.formeTactiqueSelectionnee.estPostIt ||
			window.formeTactiqueSelectionnee.estPointContact ||
			window.formeTactiqueSelectionnee.estEffetBlanche;

		if (estPanneauAlignable) {
			if (!window.formeTactiqueSelectionnee.estPostIt) {
				const posClampee = clampPositionDessin(newX, newY);
				newX = posClampee.x;
				newY = posClampee.y;
			}

			// Aimantation sur les autres panneaux (maintenir Shift pour désactiver temporairement)
			if (!e.shiftKey) {
				const aligne = calculerAlignementPanneau(window.formeTactiqueSelectionnee, newX, newY);
				newX = aligne.x;
				newY = aligne.y;
			} else {
				window.guidesAlignementPanneaux = [];
			}

			window.formeTactiqueSelectionnee.points[0] = { x: Math.round(newX), y: Math.round(newY) };
			window.redessinerToutesLesLignes();
			return;
		}


		if (window.formeTactiqueSelectionnee.estPostIt) {
			window.formeTactiqueSelectionnee.points[0] = { x: newX, y: newY };
			window.redessinerToutesLesLignes();
			return;
		}

		const posClampee = clampPositionDessin(newX, newY);
		newX = posClampee.x;
		newY = posClampee.y;

				if (window.formeTactiqueSelectionnee.estGhostBall) {
			const f = window.formeTactiqueSelectionnee;
			
			
			if (f._modeEditionLigne === 'orienter-rebond-avant-ghost') {
				const cheminB = f._animData?.cheminBlanche || [];
				const rebondIdx = f._indexSegmentEdition;
				const estPoigneeVerteFinale = (rebondIdx === 99);

				if (!Array.isArray(f.anglesBandeAvantManuels)) f.anglesBandeAvantManuels = [];

				// --- CAS A : Glissement du POINT VERT final (allongement / raccourcissement / rebonds) ---
				if (estPoigneeVerteFinale && cheminB.length >= 3) {
	const minBX = 31, maxBX = 761, minBY = 30, maxBY = 370;
	const seuilAimantEntree = 6;
	const seuilAimantRetour = 10;

	const calculerDistanceVersBande = (px, py, angle) => {
		const cos = Math.cos(angle);
		const sin = Math.sin(angle);
		let d = Infinity;
		if (cos > 0.0001) d = Math.min(d, (maxBX - px) / cos);
		else if (cos < -0.0001) d = Math.min(d, (minBX - px) / cos);
		if (sin > 0.0001) d = Math.min(d, (maxBY - py) / sin);
		else if (sin < -0.0001) d = Math.min(d, (minBY - py) / sin);
		return d;
	};

	const nbSegmentsApres1reBande = cheminB.length - 2;

	if (nbSegmentsApres1reBande > 1) {
		const idxDernierSeg = nbSegmentsApres1reBande - 1;
		let energieJusquAuDernierRebond = 0;
		let coeffEnergie = 1.0;

		for (let i = 1; i <= idxDernierSeg; i++) {
			const segDist = Math.hypot(cheminB[i + 1].x - cheminB[i].x, cheminB[i + 1].y - cheminB[i].y);
			energieJusquAuDernierRebond += segDist / coeffEnergie;
			coeffEnergie *= 0.82;
		}

		const dernierRebond = cheminB[cheminB.length - 2];
		const finActuelle = cheminB[cheminB.length - 1];
		const anglePrecedent = Math.atan2(finActuelle.y - dernierRebond.y, finActuelle.x - dernierRebond.x);

		const dx = coords.x - dernierRebond.x;
		const dy = coords.y - dernierRebond.y;
		const distBrute = Math.hypot(dx, dy);
		const projSignee = dx * Math.cos(anglePrecedent) + dy * Math.sin(anglePrecedent);

		if (!e.shiftKey && Math.abs(projSignee) <= seuilAimantRetour) {
			f.anglesBandeAvantManuels.length = idxDernierSeg;
			f.longueurBandeAvantManuelle = Math.max(15, energieJusquAuDernierRebond);
		} else {
			const nouvelAngle = Math.atan2(dy, dx);
			let distSeg = distBrute;

			if (!e.shiftKey) {
				const distProchaineBande = calculerDistanceVersBande(dernierRebond.x, dernierRebond.y, nouvelAngle);
				if (Math.abs(distSeg - distProchaineBande) <= seuilAimantEntree) {
					distSeg = distProchaineBande;
				} else if (distSeg > distProchaineBande) {
					// Compense la perte de 18% (0.82) pour déclencher franchement la bande suivante
					distSeg += 10;
				}
			}

			f.anglesBandeAvantManuels[idxDernierSeg] = nouvelAngle;
			f.longueurBandeAvantManuelle = Math.max(15, energieJusquAuDernierRebond + (distSeg / coeffEnergie));
		}
	} else {
		const premierRebond = cheminB[1];
		f.anglesBandeAvantManuels = [];
		const angleCourant = Math.atan2(coords.y - premierRebond.y, coords.x - premierRebond.x);
		let longueurCourante = Math.max(15, Math.hypot(coords.x - premierRebond.x, coords.y - premierRebond.y));

		if (!e.shiftKey) {
			const distDeuxiemeBande = calculerDistanceVersBande(premierRebond.x, premierRebond.y, angleCourant);
			if (Math.abs(longueurCourante - distDeuxiemeBande) <= seuilAimantEntree) {
				longueurCourante = distDeuxiemeBande;
			} else if (longueurCourante > distDeuxiemeBande) {
				longueurCourante += 10;
			}
		}

		f.anglesBandeAvantManuels[0] = angleCourant;
		f.longueurBandeAvantManuelle = longueurCourante;
	}
}



				// --- CAS B : Glisser un POINT BLEU intermédiaire le long des 4 bandes ---
else if (!estPoigneeVerteFinale) {
	const ptPrecedent = cheminB[rebondIdx];
	if (ptPrecedent) {
		const minX = 31, maxX = 761, minY = 30, maxY = 370;

		const distHaut = Math.abs(coords.y - minY);
		const distBas = Math.abs(coords.y - maxY);
		const distGauche = Math.abs(coords.x - minX);
		const distDroite = Math.abs(coords.x - maxX);
		const minDist = Math.min(distHaut, distBas, distGauche, distDroite);

		let rx = Math.max(minX, Math.min(maxX, coords.x));
		let ry = Math.max(minY, Math.min(maxY, coords.y));

		if (minDist === distHaut) ry = minY;
		else if (minDist === distBas) ry = maxY;
		else if (minDist === distGauche) rx = minX;
		else if (minDist === distDroite) rx = maxX;

		// 1. Calcul de l'énergie déjà parcourue jusqu'à ce point bleu
		let energieAvantCePoint = 0;
		let coeff = 1.0;
		for (let i = 1; i < rebondIdx; i++) {
			const d = Math.hypot(cheminB[i + 1].x - cheminB[i].x, cheminB[i + 1].y - cheminB[i].y);
			energieAvantCePoint += d / coeff;
			coeff *= 0.82;
		}
		const distNouveauSeg = Math.hypot(rx - ptPrecedent.x, ry - ptPrecedent.y);
		energieAvantCePoint += distNouveauSeg / coeff;
		coeff *= 0.82;

		// 2. Mise à jour de l'angle et conservation d'une longueur fluide (sans saut à 1600px)
		f.anglesBandeAvantManuels[rebondIdx - 1] = Math.atan2(ry - ptPrecedent.y, rx - ptPrecedent.x);
		f.anglesBandeAvantManuels.length = rebondIdx;

		const longueurApres = f.longueurBandeAvantManuelle
			? Math.max(140 / coeff, f.longueurBandeAvantManuelle - energieAvantCePoint)
			: (180 / coeff);

		f.longueurBandeAvantManuelle = energieAvantCePoint + longueurApres;
	}
}


				f.expireBadgeLe = Date.now() + 2500;
				window.redessinerToutesLesLignes();
				return;
			}



		
			
			

if (f._modeEditionLigne === 'orienter-tangente-ghost') {
	const origine = f.points[0];
	const idxImpact = f._animData?.indexImpactBlanche ?? 1;
	const cheminB = f._animData?.cheminBlanche || [];
	const setRebondsB = new Set(f._animData?.rebondsBlanche || []);

	const sommetsReels = [idxImpact];
	for (let i = idxImpact + 1; i < cheminB.length - 1; i++) {
		if (setRebondsB.has(i)) sommetsReels.push(i);
	}
	if (cheminB.length - 1 > idxImpact) sommetsReels.push(cheminB.length - 1);

	const nbSegments = Math.max(0, sommetsReels.length - 1);
	const segIdx = f._indexSegmentEdition ?? (nbSegments - 1);
	const estDernierSegment = (segIdx >= nbSegments - 1);

	const minBX = 25, maxBX = 767, minBY = 24, maxBY = 376;
	const seuilAimantEntree = 7;  // Très sensible pour franchir la bande facilement
	const seuilAimantRetour = 10; // Aimantation douce au retour sur la bande

	const calculerDistanceVersBande = (px, py, angle) => {
		const cos = Math.cos(angle);
		const sin = Math.sin(angle);
		let d = Infinity;
		if (cos > 0.0001) d = Math.min(d, (maxBX - px) / cos);
		else if (cos < -0.0001) d = Math.min(d, (minBX - px) / cos);
		if (sin > 0.0001) d = Math.min(d, (maxBY - py) / sin);
		else if (sin < -0.0001) d = Math.min(d, (minBY - py) / sin);
		return d;
	};

	if (!Array.isArray(f.anglesTangenteManuels)) f.anglesTangenteManuels = [];

	// --- CAS A : Modification d'un point de rebond intermédiaire ---
	if (!estDernierSegment && segIdx >= 0 && cheminB[sommetsReels[segIdx]]) {
		const ptDepartSeg = cheminB[sommetsReels[segIdx]];
		const nouvelAngle = Math.atan2(coords.y - ptDepartSeg.y, coords.x - ptDepartSeg.x);
		if (segIdx === 0) {
			f.angleTangenteManuel = nouvelAngle;
		} else {
			f.anglesTangenteManuels[segIdx] = nouvelAngle;
		}
		window.redessinerToutesLesLignes();
		return;
	}

	// --- CAS B : Glissement de la poignée finale ---
	if (nbSegments > 1) {
		const idxDernierSeg = nbSegments - 1;
		let distJusquAuDernierRebond = 0;
		for (let i = 0; i < idxDernierSeg; i++) {
			const pA = cheminB[sommetsReels[i]];
			const pB = cheminB[sommetsReels[i + 1]];
			distJusquAuDernierRebond += Math.hypot(pB.x - pA.x, pB.y - pA.y);
		}
		const dernierRebond = cheminB[sommetsReels[idxDernierSeg]];
		const finActuelle = cheminB[sommetsReels[idxDernierSeg + 1]];
		const anglePrecedent = Math.atan2(finActuelle.y - dernierRebond.y, finActuelle.x - dernierRebond.x);

		const dx = coords.x - dernierRebond.x;
		const dy = coords.y - dernierRebond.y;
		const distBrute = Math.hypot(dx, dy);
		const projSignee = dx * Math.cos(anglePrecedent) + dy * Math.sin(anglePrecedent);

		if (!e.shiftKey && Math.abs(projSignee) <= seuilAimantRetour) {
			f.anglesTangenteManuels.length = idxDernierSeg;
			f.longueurTangenteManuelle = Math.max(15, distJusquAuDernierRebond);
		} else {
			const nouvelAngle = Math.atan2(dy, dx);
			let distSeg = distBrute;

			if (!e.shiftKey) {
	const distProchaineBande = calculerDistanceVersBande(dernierRebond.x, dernierRebond.y, nouvelAngle);
	if (Math.abs(distSeg - distProchaineBande) <= seuilAimantEntree) {
		distSeg = distProchaineBande;
	} else if (distSeg > distProchaineBande) {
		distSeg += 6; // Déclenche franchement chaque nouveau segment après rebond
	}
}


			f.anglesTangenteManuels[idxDernierSeg] = nouvelAngle;
			f.longueurTangenteManuelle = Math.max(15, distJusquAuDernierRebond + distSeg);
		}
	} else {
		f.anglesTangenteManuels = [];
		const angleCourant = Math.atan2(coords.y - origine.y, coords.x - origine.x);
		let longueurCourante = Math.max(15, Math.hypot(coords.x - origine.x, coords.y - origine.y));

		if (!e.shiftKey) {
			const distPremiereBande = calculerDistanceVersBande(origine.x, origine.y, angleCourant);
			if (Math.abs(longueurCourante - distPremiereBande) <= seuilAimantEntree) {
				longueurCourante = distPremiereBande;
			} else if (longueurCourante > distPremiereBande) {
				longueurCourante += 6; // Déclenche le rebond dès qu'on dépasse la bande
			}
		}

		f.angleTangenteManuel = angleCourant;
		f.longueurTangenteManuelle = longueurCourante;
	}

	window.redessinerToutesLesLignes();
	return;
}

if (f._modeEditionLigne === 'orienter-objet-ghost') {
	const origine = f.cibleCentre || f.points[0];
	const ptsObj = f._animData?.trajectoiresCascade?.[0]?.points || [];
	const nbSegments = Math.max(0, ptsObj.length - 1);
	const segIdx = f._indexSegmentEdition ?? (nbSegments - 1);
	const estDernierSegment = (segIdx >= nbSegments - 1);

	const minBX = 25, maxBX = 767, minBY = 24, maxBY = 376;
	const seuilAimantEntree = 6;  // Ultra-sensible pour franchir la bande immédiatement
	const seuilAimantRetour = 10; // Aimantation douce au retour sur la bande

	const calculerDistanceVersBande = (px, py, angle) => {
		const cos = Math.cos(angle);
		const sin = Math.sin(angle);
		let d = Infinity;
		if (cos > 0.0001) d = Math.min(d, (maxBX - px) / cos);
		else if (cos < -0.0001) d = Math.min(d, (minBX - px) / cos);
		if (sin > 0.0001) d = Math.min(d, (maxBY - py) / sin);
		else if (sin < -0.0001) d = Math.min(d, (minBY - py) / sin);
		return d;
	};

	if (!Array.isArray(f.anglesObjetManuels)) f.anglesObjetManuels = [];

	// --- CAS A : Modification d'un point de rebond intermédiaire ---
	if (!estDernierSegment && segIdx >= 0 && ptsObj[segIdx]) {
		const ptDepartSeg = ptsObj[segIdx];
		const nouvelAngle = Math.atan2(coords.y - ptDepartSeg.y, coords.x - ptDepartSeg.x);
		if (segIdx === 0) {
			f.angleObjetManuel = nouvelAngle;
		} else {
			f.anglesObjetManuels[segIdx] = nouvelAngle;
		}
		window.redessinerToutesLesLignes();
		return;
	}

	// --- CAS B : Glissement de la poignée finale ---
	if (nbSegments > 1) {
		const idxDernierSeg = nbSegments - 1;
		let energieJusquAuDernierRebond = 0;
		let facteurAttenuation = 1;
		for (let i = 0; i < ptsObj.length - 2; i++) {
			const segDist = Math.hypot(ptsObj[i + 1].x - ptsObj[i].x, ptsObj[i + 1].y - ptsObj[i].y);
			energieJusquAuDernierRebond += segDist / facteurAttenuation;
			facteurAttenuation *= 0.75;
		}
		const dernierRebond = ptsObj[ptsObj.length - 2];
		const finActuelle = ptsObj[ptsObj.length - 1];
		const anglePrecedent = Math.atan2(finActuelle.y - dernierRebond.y, finActuelle.x - dernierRebond.x);

		const dx = coords.x - dernierRebond.x;
		const dy = coords.y - dernierRebond.y;
		const distBrute = Math.hypot(dx, dy);
		const projSignee = dx * Math.cos(anglePrecedent) + dy * Math.sin(anglePrecedent);

		if (!e.shiftKey && Math.abs(projSignee) <= seuilAimantRetour) {
			f.anglesObjetManuels.length = idxDernierSeg;
			f.longueurObjetManuelle = Math.max(15, energieJusquAuDernierRebond);
		} else {
			const nouvelAngle = Math.atan2(dy, dx);
			let distSeg = distBrute;

			if (!e.shiftKey) {
				const distProchaineBande = calculerDistanceVersBande(dernierRebond.x, dernierRebond.y, nouvelAngle);
				if (Math.abs(distSeg - distProchaineBande) <= seuilAimantEntree) {
					distSeg = distProchaineBande;
				} else if (distSeg > distProchaineBande) {
					distSeg += 8; // Compense la perte de 25% pour franchir le seuil (> 4px)
				}
			}

			f.anglesObjetManuels[idxDernierSeg] = nouvelAngle;
			f.longueurObjetManuelle = Math.max(15, energieJusquAuDernierRebond + (distSeg / facteurAttenuation));
		}
	} else {
		f.anglesObjetManuels = [];
		const angleCourant = Math.atan2(coords.y - origine.y, coords.x - origine.x);
		let longueurCourante = Math.max(15, Math.hypot(coords.x - origine.x, coords.y - origine.y));

		if (!e.shiftKey) {
			const distPremiereBande = calculerDistanceVersBande(origine.x, origine.y, angleCourant);
			if (Math.abs(longueurCourante - distPremiereBande) <= seuilAimantEntree) {
				longueurCourante = distPremiereBande;
			} else if (longueurCourante > distPremiereBande) {
				longueurCourante += 8; // Déclenche immédiatement le 1er rebond de la bille objet
			}
		}

		f.angleObjetManuel = angleCourant;
		f.longueurObjetManuelle = longueurCourante;
	}

	window.redessinerToutesLesLignes();
	return;
}


			// CAS JUMP : Réglage du point d'atterrissage le long de la trajectoire
			if (f._modeEditionLigne === 'move-jump-landing' && f.blancheCentre && f.points && f.points.length > 0) {
				const bx = f.blancheCentre.x;
				const by = f.blancheCentre.y;
				const gx = f.points[0].x;
				const gy = f.points[0].y;
				const dx = gx - bx;
				const dy = gy - by;
				const lenSq = dx * dx + dy * dy;

				if (lenSq > 1) {
					const proj = ((coords.x - bx) * dx + (coords.y - by) * dy) / lenSq;
					// Aimantation douce à 100% si proche du Ghost (sauf si Shift est maintenu)
					f.jumpLandingRatio = (!e.shiftKey && proj > 0.94)
						? 1.0
						: Math.max(0.15, Math.min(1.0, proj));
				}
				window.redessinerToutesLesLignes();
				return;
			}
			
						// CAS DIRECT SANS CIBLE : Glisser le point vert pour allonger, réduire ou orienter la ligne
			if (f._modeEditionLigne === 'allonger-ligne-directe-ghost') {
				const minX = 31, maxX = 761, minY = 30, maxY = 370;
				const gx = Math.max(minX, Math.min(maxX, coords.x));
				const gy = Math.max(minY, Math.min(maxY, coords.y));

				// Vérifie uniquement un contact direct avec une bille (< 24px)
				let billeTouchee = null;
				if (!e.shiftKey && Array.isArray(activeBalls)) {
					for (const ball of activeBalls) {
						if (ball.style.display !== 'none' && ball.getAttribute('data-id') !== '0') {
							const bx = (parseFloat(ball.style.left) || 0) + 12;
							const by = (parseFloat(ball.style.top) || 0) + 12;
							if (Math.hypot(gx - bx, gy - by) < 24) {
								billeTouchee = true;
								break;
							}
						}
					}
				}

				if (billeTouchee) {
					const resDirect = dessinerBilleFantome(gx, gy, f.couleur);
					f.points = [{ x: resDirect.x, y: resDirect.y }];
					f.cibleCentre = resDirect.cibleCentre;
					f.blancheCentre = resDirect.blancheCentre;
					f.couleurCible = resDirect.couleurCible;
				} else {
					f.points = [{ x: gx, y: gy }];
					f.cibleCentre = null;
				}

				f.enDeplacement = true;
				f.expireBadgeLe = Date.now() + 2500;
				window.redessinerToutesLesLignes();
				return;
			}






			// CAS A : Déplacement de la poignée bleue de rebond le long des 4 bandes
			if (f._modeEditionLigne === 'move-rebond-ghost') {
				const minX = 31, maxX = 761, minY = 30, maxY = 370;

				const distHaut = Math.abs(coords.y - minY);
				const distBas = Math.abs(coords.y - maxY);
				const distGauche = Math.abs(coords.x - minX);
				const distDroite = Math.abs(coords.x - maxX);
				const minDist = Math.min(distHaut, distBas, distGauche, distDroite);

				let rx = Math.max(minX, Math.min(maxX, coords.x));
				let ry = Math.max(minY, Math.min(maxY, coords.y));

				if (minDist === distHaut) ry = minY;
				else if (minDist === distBas) ry = maxY;
				else if (minDist === distGauche) rx = minX;
				else if (minDist === distDroite) rx = maxX;

				f.pointRebond = { x: rx, y: ry };
				f.enDeplacement = true;
				f.curseurLevier = null;
				f.expireBadgeLe = Date.now() + 2500;

				f.anglesBandeAvantManuels = [];
				f.longueurBandeAvantManuelle = null;
				const resultatRebond = dessinerBilleFantome(f.points[0].x, f.points[0].y, f.couleur, f);
				let panneauImpact = window.dessinsSauvegardes.find(
					d => d.estPointContact && d.lieAGhostId === f.ghostId
				);
				if (panneauImpact) {
					panneauImpact.pourcentage = resultatRebond.pctImpact;
					panneauImpact.cote = resultatRebond.coteImpact;
					if (resultatRebond.couleurCible) {
						panneauImpact.couleur = resultatRebond.couleurCible;
					}
				}



				window.redessinerToutesLesLignes();
				return;
			}

f.angleTangenteManuel = null;
f.longueurTangenteManuelle = null;
f.anglesTangenteManuels = []; // <-- AJOUTER
f.angleObjetManuel = null;
f.longueurObjetManuelle = null;
f.anglesObjetManuels = [];    // <-- AJOUTER



			// CAS B : Déplacement ou rotation du Ghost lui-même
			const estRotationCentre = (f._modeEditionLigne === 'rotate-ghost');

			const resultatGhost = estRotationCentre
				? dessinerBilleFantome(coords.x, coords.y, f.couleur, f, 'verrouillerCible')
				: dessinerBilleFantome(coords.x, coords.y, f.couleur);

			f.points = [{ x: resultatGhost.x, y: resultatGhost.y }];
			f.cibleCentre = resultatGhost.cibleCentre;
			f.blancheCentre = resultatGhost.blancheCentre;
			f.couleurCible = resultatGhost.couleurCible;
			f.enDeplacement = true;
			f.curseurLevier = estRotationCentre ? { x: coords.x, y: coords.y } : null;

			let panneauImpact = window.dessinsSauvegardes.find(
				d => d.estPointContact && d.lieAGhostId === f.ghostId
			);
			if (!panneauImpact) {
				const panneaux = window.dessinsSauvegardes.filter(d => d.estPointContact);
				if (panneaux.length > 0) panneauImpact = panneaux[panneaux.length - 1];
			}
			if (panneauImpact) {
				panneauImpact.pourcentage = resultatGhost.pctImpact;
				panneauImpact.cote = resultatGhost.coteImpact;
				if (resultatGhost.couleurCible) {
					panneauImpact.couleur = resultatGhost.couleurCible;
				}
			}


			window.redessinerToutesLesLignes();
			return;
		}


		if (typeof calculerSnapGrille === "function" && !e.shiftKey) {
			const snap = calculerSnapGrille(newX - 12, newY - 12, null, true);
			newX = snap.x + 12;
			newY = snap.y + 12;
		}

		window.formeTactiqueSelectionnee.points[0] = { x: newX, y: newY };
		window.redessinerToutesLesLignes();
	}

	// 3. FIN DU DÉPLACEMENT
		// 3. FIN DU DÉPLACEMENT
	function gererFinDeplacementForme(e) {
		if (e && e.type === 'mouseup' && (Date.now() - dernierTouchTimestamp < 500)) {
			return;
		}

		if (isDraggingForme) {
			window.guidesAlignementPanneaux = [];
			isDraggingForme = false;

			if (window.formeTactiqueSelectionnee) {
				const f = window.formeTactiqueSelectionnee;
				const mode = f._modeEditionLigne;

				if (mode === 'end-freehand' && f.points.length > 0) {
					const dernier = f.points[f.points.length - 1];
					f.points[f.points.length - 1] = calculerAimantationExtremiteLigne(dernier.x, dernier.y);
				} else if (mode === 'start-freehand' && f.points.length > 0) {
					const premier = f.points[0];
					f.points[0] = calculerAimantationExtremiteLigne(premier.x, premier.y);
				}

				f._enReglageForce = false;
				f._modeEditionLigne = null;
			}

			if (window.formeTactiqueSelectionnee && window.formeTactiqueSelectionnee.estGhostBall) {
				const formeGhost = window.formeTactiqueSelectionnee;
				formeGhost.enDeplacement = false;

				const DUREE_AFFICHAGE_MS = 2500;
				formeGhost.expireBadgeLe = Date.now() + DUREE_AFFICHAGE_MS;
			}

			// Redessine le canvas APRÈS la désactivation du zoom
			window.redessinerToutesLesLignes();
		}
	}

	

	// Attachement des écouteurs hybrides sur la table
	table.addEventListener('mousedown', gererDebutDeplacementForme);
	table.addEventListener('touchstart', gererDebutDeplacementForme, { passive: false });

	document.addEventListener('mousemove', gererMouvementDeplacementForme);
	document.addEventListener('touchmove', gererMouvementDeplacementForme, { passive: false });

	document.addEventListener('mouseup', gererFinDeplacementForme);
	document.addEventListener('touchend', gererFinDeplacementForme);
	document.addEventListener('touchcancel', gererFinDeplacementForme);






	// Fonction d'assistance pour assombrir/saturer dynamiquement la couleur choisie pour le contour 3D
	function obtenirOmbre3DCouleur(couleurHex) {
		// Si la couleur n'est pas au format hexadécimal (ex: '#f1c40f'), on retourne un repli sombre générique
		if (!couleurHex || couleurHex.indexOf('#') !== 0) return "rgba(0, 0, 0, 0.4)";

		// Extraction des composants RGB
		let r = parseInt(couleurHex.substring(1, 3), 16);
		let g = parseInt(couleurHex.substring(3, 5), 16);
		let b = parseInt(couleurHex.substring(5, 7), 16);

		// Assombrissement progressif et sélectif pour créer une belle ombre de matière (résine)
		r = Math.floor(r * 0.45);
		g = Math.floor(g * 0.45);
		b = Math.floor(b * 0.45);

		return `rgb(${r}, ${g}, ${b})`;
	}

function dessinerPointContact(x, y, couleur, pctFige, coteFige) {
	ctx.save();

	// --- FORCE LE LISSAGE ET LES LIGNES PLEINES POUR L'OUTIL CONTACT ---
	ctx.setLineDash([]);
	ctx.imageSmoothingEnabled = true;
	ctx.imageSmoothingQuality = 'high';

	const pct = (pctFige !== undefined) ? pctFige : window.pourcentageContactCourant;
	const cote = (coteFige !== undefined) ? coteFige : window.coteContactCourant;
	const couleurMarqueur = couleur || (colorSelect ? colorSelect.value : '#ffffff');

	// === DIMENSIONS IDENTIQUES AU PANNEAU EFFET (150 x 125) ===
	const largeurCadre = 150;
	const hauteurCadre = 125;

	// Calage géométrique sur la grille de pixels pour un rendu de contour parfait
	const adj = (ctx.lineWidth % 2 === 1) ? 0.5 : 0;
	const cadreX = Math.floor(x - (largeurCadre / 2)) + adj;
	const cadreY = Math.floor(y - (hauteurCadre / 2)) + adj;
	const arrondiCoins = 12;

	ctx.beginPath();
	ctx.roundRect(cadreX, cadreY, largeurCadre, hauteurCadre, arrondiCoins);
	ctx.fillStyle = "rgba(11, 15, 23, 0.94)";
	ctx.fill();
	ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
	ctx.lineWidth = 1;
	ctx.stroke();

	// === BILLES CALIBRÉES AU MAXIMUM SANS DÉBORDEMENT À 0% (Rayon 23px) ===
	const centreCadreX = Math.floor(x) + adj;
	const centreCadreY = Math.floor(y) + adj;
	const rayonBille = 23;
	const diametreBille = rayonBille * 2;
	const decalageX = diametreBille * (1 - (pct / 100));

	// --- LIGNE D'AXE HORIZONTALE DE RÉFÉRENCE ---
	ctx.beginPath();
	ctx.moveTo(cadreX + 10, centreCadreY);
	ctx.lineTo(cadreX + largeurCadre - 10, centreCadreY);
	ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
	ctx.lineWidth = 1;
	ctx.stroke();

		// --- 1. RENDU DE LA BILLE CIBLE ARRIÈRE (Masquée si aucun impact) ---
	if (pct !== null && pct >= 0) {
		ctx.save();
		const gradCible = ctx.createRadialGradient(
			centreCadreX - (rayonBille * 0.22), centreCadreY - (rayonBille * 0.22), rayonBille * 0.08,
			centreCadreX, centreCadreY, rayonBille
		);
		gradCible.addColorStop(0, "#ffffff");
		gradCible.addColorStop(0.35, couleurMarqueur);
		gradCible.addColorStop(0.85, couleurMarqueur);
		gradCible.addColorStop(1, obtenirOmbre3DCouleur(couleurMarqueur));

		ctx.beginPath();
		ctx.arc(centreCadreX, centreCadreY, rayonBille, 0, 2 * Math.PI);
		ctx.fillStyle = gradCible;
		ctx.fill();

		ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
		ctx.lineWidth = 1;
		ctx.stroke();
		ctx.restore();
	}

	// --- 2. RENDU DE LA BILLE BLANCHE AVANT ---
	const blancheX = (pct === null || pct < 0)
		? centreCadreX
		: Math.floor(centreCadreX - (decalageX * cote)) + adj;


	ctx.save();
	const gradBlanche = ctx.createRadialGradient(
		blancheX - (rayonBille * 0.22), centreCadreY - (rayonBille * 0.22), rayonBille * 0.08,
		blancheX, centreCadreY, rayonBille
	);
	gradBlanche.addColorStop(0, "#ffffff");
	gradBlanche.addColorStop(0.3, "#f7f9fa");
	gradBlanche.addColorStop(0.85, "#e1e5eb");
	gradBlanche.addColorStop(1, "#b5bdc9");

	ctx.beginPath();
	ctx.arc(blancheX, centreCadreY, rayonBille, 0, 2 * Math.PI);
	ctx.fillStyle = gradBlanche;
	ctx.fill();

	// Contour sombre subtil pour découper la blanche sur la bille arrière
	ctx.strokeStyle = "rgba(11, 15, 23, 0.45)";
	ctx.lineWidth = 1.2;
	ctx.stroke();
	ctx.restore();

		// --- 3. LABELS ET TEXTES EXPLICATIFS ---
	ctx.fillStyle = "rgba(150, 165, 185, 0.85)";
	ctx.font = "600 10px system-ui, -apple-system, sans-serif";
	ctx.textAlign = "center";
	ctx.textBaseline = "bottom";
	ctx.fillText(window.LBL_CONTACT_TITRE, centreCadreX, centreCadreY - rayonBille - 21);

		ctx.font = "bold 11px system-ui, -apple-system, sans-serif";
	ctx.textBaseline = "top";
	ctx.fillStyle = "#ffffff";
	if (pct === null || pct < 0) {
		ctx.fillStyle = "rgba(150, 165, 185, 0.9)";
		ctx.fillText(window.LBL_CONTACT_AUCUN, centreCadreX, centreCadreY + rayonBille + 18);
	} else if (pct === 100) {
		ctx.fillText(window.LBL_CONTACT_PLEIN, centreCadreX, centreCadreY + rayonBille + 18);
	} else {
		const coteTexte = cote === 1 ? window.LBL_CONTACT_GAUCHE : window.LBL_CONTACT_DROITE;
		ctx.fillText(`${pct}% - ${coteTexte}`, centreCadreX, centreCadreY + rayonBille + 18);
	}



	ctx.restore();
}


// Fonction utilitaire pour découper le texte automatiquement selon la largeur max
function decouperLignesPostIt(ctx, texte, largeurUtileMax) {
	const paragraphes = (texte || "Note tactile...").split('\n');
	const lignesFinales = [];

	paragraphes.forEach(paragraphe => {
		if (paragraphe.trim() === "") {
			lignesFinales.push("");
			return;
		}
		const mots = paragraphe.split(' ');
		let ligneCourante = "";

				mots.forEach(mot => {
			const testLigne = ligneCourante ? `${ligneCourante} ${mot}` : mot;
			const textePropre = testLigne.replace(/\*\*|\[\/?[SML]\]/g, '');
			if (ctx.measureText(textePropre).width <= largeurUtileMax) {

				ligneCourante = testLigne;
			} else {
				if (ligneCourante) lignesFinales.push(ligneCourante);
				// Si un mot seul dépasse la largeur max, on le coupe caractère par caractère
				if (ctx.measureText(mot).width > largeurUtileMax) {
					let morceau = "";
					for (const char of mot) {
						if (ctx.measureText(morceau + char).width <= largeurUtileMax) {
							morceau += char;
						} else {
							lignesFinales.push(morceau);
							morceau = char;
						}
					}
					ligneCourante = morceau;
				} else {
					ligneCourante = mot;
				}
			}
		});
		if (ligneCourante) lignesFinales.push(ligneCourante);
	});

	return lignesFinales;
}

function ouvrirModalePostIt(optionsInitiales = {}, estEdition = false) {
	return new Promise((resolve) => {
		let modale = document.getElementById('modal-postit-custom');
		if (modale) modale.remove();

		const T = window.TRAD_OUTILS || {};

		const texteInit = typeof optionsInitiales === 'string' ? optionsInitiales : (optionsInitiales.texte || "");
		let couleurChoisie = optionsInitiales.couleurFond || "#fef08a";
		let tailleChoisie = optionsInitiales.taillePolice || 12;
		let alignementChoisi = optionsInitiales.alignement || "left";
		let estTransparent = Boolean(optionsInitiales.transparent);

		const couleursDisponibles = [
			{ nom: T.postitCouleurs?.Jaune || "Jaune", hex: "#fef08a" },
			{ nom: T.postitCouleurs?.Vert || "Vert", hex: "#bbf7d0" },
			{ nom: T.postitCouleurs?.Bleu || "Bleu", hex: "#bae6fd" },
			{ nom: T.postitCouleurs?.Rose || "Rose", hex: "#fbcfe8" },
			{ nom: T.postitCouleurs?.Orange || "Orange", hex: "#fed7aa" },
			{ nom: T.postitCouleurs?.Blanc || "Blanc", hex: "#f8fafc" }
		];

		modale = document.createElement('dialog');
		modale.id = 'modal-postit-custom';
		modale.style.cssText = `
			border: 1px solid rgba(255, 255, 255, 0.2); border-radius: 12px;
			background: #0b0f17; color: #ffffff; padding: 0; width: 92%; max-width: 420px;
			box-shadow: 0 15px 35px rgba(0, 0, 0, 0.7); font-family: system-ui, -apple-system, sans-serif;
			position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); margin: 0;
		`;

		const btnStyle = `background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.15); color: #fff; border-radius: 5px; padding: 4px 9px; font-size: 12px; font-weight: 600; cursor: pointer;`;
		const titreModale = estEdition
			? (T.postitTitreEdit || "Modifier la note")
			: (T.postitTitreNew || "Nouvelle note tactique");

		modale.innerHTML = `
			<div style="padding: 16px 18px; display: flex; flex-direction: column; gap: 12px;">
				<div style="display: flex; justify-content: space-between; align-items: center;">
					<strong style="font-size: 15px;">📝 ${titreModale}</strong>
					<button type="button" id="postit-btn-close" style="background:none; border:none; color:#94a3b8; font-size:20px; cursor:pointer;">&times;</button>
				</div>

				<!-- BARRE D'OUTILS DE MISE EN FORME -->
				<div style="display: flex; flex-wrap: wrap; gap: 6px; align-items: center; background: rgba(255,255,255,0.05); padding: 6px 8px; border-radius: 8px;">
					<button type="button" id="tool-bullet" style="${btnStyle}" title="${T.postitTitlePuce || 'Ajouter une puce'}">${T.postitBtnPuce || '• Puce'}</button>
					<button type="button" id="tool-bold" style="${btnStyle}; font-weight: 900;" title="${T.postitTitleGras || 'Texte en gras'}">B</button>

					<span style="color:rgba(255,255,255,0.2);">|</span>
					<button type="button" class="btn-size" data-size="11" style="${btnStyle}">S</button>
					<button type="button" class="btn-size" data-size="12" style="${btnStyle}">M</button>
					<button type="button" class="btn-size" data-size="15" style="${btnStyle}">L</button>
					<span style="color:rgba(255,255,255,0.2);">|</span>
					<button type="button" class="btn-align" data-align="left" style="${btnStyle}" title="${T.postitTitleGauche || 'Aligner à gauche'}">⬅</button>
					<button type="button" class="btn-align" data-align="center" style="${btnStyle}" title="${T.postitTitleCentre || 'Centrer'}">↔</button>
					<button type="button" class="btn-align" data-align="right" style="${btnStyle}" title="${T.postitTitleDroite || 'Aligner à droite'}">➡</button>
					<span style="color:rgba(255,255,255,0.2);">|</span>
					<button type="button" id="tool-transp" style="${btnStyle}" title="${T.postitTitleTransp || 'Fond transparent'}">${T.postitBtnTransp || '👻 Transp.'}</button>
				</div>

				<textarea id="postit-textarea" rows="5" placeholder="${T.postitPlaceholder || 'Saisissez votre note tactique...'}"
					style="width: 100%; box-sizing: border-box; background: ${couleurChoisie}; color: #1e293b;
					border: 2px solid rgba(0,0,0,0.2); border-radius: 8px; padding: 10px 12px;
					font-family: inherit; font-size: ${tailleChoisie}px; text-align: ${alignementChoisi};
					font-weight: 600; resize: vertical; outline: none; line-height: 1.4;">${texteInit}</textarea>

				<div style="display: flex; align-items: center; justify-content: space-between; gap: 8px;">
					<span style="font-size: 12px; color: #94a3b8;">${T.postitLblCouleur || 'Couleur :'}</span>
					<div id="postit-color-picker" style="display: flex; gap: 8px;"></div>
				</div>

				<div style="display: flex; justify-content: flex-end; gap: 8px; margin-top: 4px;">
					<button type="button" id="postit-btn-cancel" style="background: rgba(255,255,255,0.1); color: #cbd5e1; border: none; border-radius: 6px; padding: 8px 14px; font-size: 13px; font-weight: 600; cursor: pointer;">${T.postitBtnAnnuler || 'Annuler'}</button>
					<button type="button" id="postit-btn-save" style="background: #27ae60; color: #ffffff; border: none; border-radius: 6px; padding: 8px 16px; font-size: 13px; font-weight: 700; cursor: pointer;">${T.postitBtnValider || 'Valider'}</button>
				</div>
			</div>
		`;


		document.body.appendChild(modale);
		const textarea = modale.querySelector('#postit-textarea');
		const picker = modale.querySelector('#postit-color-picker');

				// Mise à jour visuelle des boutons actifs
		const majUIOutils = () => {
			
			modale.querySelectorAll('.btn-align').forEach(b => {
				b.style.background = b.dataset.align === alignementChoisi ? '#38bdf8' : 'rgba(255,255,255,0.1)';
			});
			const btnTransp = modale.querySelector('#tool-transp');
			btnTransp.style.background = estTransparent ? '#38bdf8' : 'rgba(255,255,255,0.1)';
			textarea.style.opacity = estTransparent ? '0.75' : '1';
			textarea.style.fontSize = `${tailleChoisie}px`;
			textarea.style.textAlign = alignementChoisi;
		};

		majUIOutils();

		// Événements barre d'outils
		modale.querySelector('#tool-bullet').onclick = () => {
			const start = textarea.selectionStart;
			const prefixe = (start > 0 && textarea.value[start - 1] !== '\n') ? '\n• ' : '• ';
			textarea.setRangeText(prefixe, start, textarea.selectionEnd, 'end');
			textarea.focus();
		};

						modale.querySelectorAll('.btn-size').forEach(b => {
			const appliquerTaille = (e) => {
				e.preventDefault(); // Empêche iPad/PC de perdre la sélection bleue !
				const start = textarea.selectionStart;
				const end = textarea.selectionEnd;
				const sel = textarea.value.substring(start, end);
				const tag = b.textContent.trim(); // "S", "M" ou "L"
				const openTag = `[${tag}]`;
				const closeTag = `[/${tag}]`;

				if (sel.length > 0) {
					const nouveauTexte = (sel.startsWith(openTag) && sel.endsWith(closeTag))
						? sel.slice(openTag.length, -closeTag.length)
						: `${openTag}${sel}${closeTag}`;
					textarea.setRangeText(nouveauTexte, start, end, 'select');
				} else {
					textarea.setRangeText(`${openTag}${closeTag}`, start, end, 'end');
					textarea.setSelectionRange(start + openTag.length, start + openTag.length);
				}
				textarea.focus();
			};

			b.addEventListener('mousedown', appliquerTaille);
			b.addEventListener('touchstart', appliquerTaille, { passive: false });
		});



		modale.querySelectorAll('.btn-align').forEach(b => {
			b.onclick = () => { alignementChoisi = b.dataset.align; majUIOutils(); textarea.focus(); };
		});

		modale.querySelector('#tool-transp').onclick = () => {
			estTransparent = !estTransparent;
			majUIOutils();
			textarea.focus();
		};
		modale.querySelector('#tool-bold').onclick = () => {
	const start = textarea.selectionStart;
	const end = textarea.selectionEnd;
	const sel = textarea.value.substring(start, end);

	if (sel.length > 0) {
		// Si déjà entouré de **, on les retire, sinon on les ajoute
		const nouveauTexte = (sel.startsWith('**') && sel.endsWith('**') && sel.length >= 4)
			? sel.slice(2, -2)
			: `**${sel}**`;
		textarea.setRangeText(nouveauTexte, start, end, 'select');
	} else {
		// Si rien n'est sélectionné, insère **** et place le curseur au milieu
		textarea.setRangeText('****', start, end, 'end');
		textarea.setSelectionRange(start + 2, start + 2);
	}
	textarea.focus();
};



		// Pastilles de couleur
		couleursDisponibles.forEach(c => {
			const swatch = document.createElement('button');
			swatch.type = 'button';
			swatch.title = c.nom;
			swatch.style.cssText = `
				width: 24px; height: 24px; border-radius: 50%; background: ${c.hex};
				border: ${c.hex === couleurChoisie ? '2px solid #ffffff' : '1px solid rgba(255,255,255,0.3)'};
				box-shadow: ${c.hex === couleurChoisie ? '0 0 0 2px #38bdf8' : 'none'}; cursor: pointer;
			`;
			swatch.onclick = () => {
				couleurChoisie = c.hex;
				textarea.style.background = couleurChoisie;
				picker.querySelectorAll('button').forEach(b => {
					b.style.border = '1px solid rgba(255,255,255,0.3)';
					b.style.boxShadow = 'none';
				});
				swatch.style.border = '2px solid #ffffff';
				swatch.style.boxShadow = '0 0 0 2px #38bdf8';
			};
			picker.appendChild(swatch);
		});

		const fermerEtResoudre = (val) => { modale.close(); modale.remove(); resolve(val); };

		modale.querySelector('#postit-btn-save').onclick = () => {
			fermerEtResoudre({
				texte: textarea.value,
				couleur: couleurChoisie,
				taillePolice: tailleChoisie,
				alignement: alignementChoisi,
				transparent: estTransparent
				

			});
		};
		modale.querySelector('#postit-btn-cancel').onclick = () => fermerEtResoudre(null);
		modale.querySelector('#postit-btn-close').onclick = () => fermerEtResoudre(null);

		textarea.addEventListener('keydown', (e) => {
			e.stopPropagation();
			if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
				e.preventDefault();
				modale.querySelector('#postit-btn-save').click();
			} else if (e.key === 'Escape') {
				e.preventDefault();
				fermerEtResoudre(null);
			}
		});

		modale.showModal();
		setTimeout(() => { textarea.focus(); textarea.setSelectionRange(textarea.value.length, textarea.value.length); }, 30);
	});
}



function dessinerPostIt(x, y, texte, couleurFond = "#fef08a", largeurCustom = null, hauteurCustom = null, options = {}) {
	ctx.save();
	ctx.setLineDash([]);
	ctx.imageSmoothingEnabled = true;
	ctx.imageSmoothingQuality = 'high';

	const taillePolice = options.taillePolice || 12;
	const alignement = options.alignement || "left";
	const estTransparent = Boolean(options.transparent);

	const LARGEUR_MIN = 115;
	const LARGEUR_MAX = largeurCustom || 180;
	const HAUTEUR_MIN = 48;
	const PADDING_X = 14;
	const HAUTEUR_LIGNE = Math.round(taillePolice * 1.38);

	const taillesMap = { S: 10, M: 13, L: 19 };
	const getFont = (gras, tagTaille) => {
		const t = tagTaille ? taillesMap[tagTaille] : taillePolice;
		return `${gras ? 800 : 600} ${t}px system-ui, -apple-system, sans-serif`;
	};

	const analyserSegments = (ligne) => {
		const regex = /(\*\*\[[SML]\].*?\[\/[SML]\]\*\*|\[[SML]\]\*\*.*?\*\*\[\/[SML]\]|\*\*.*?\*\*|\[[SML]\].*?\[\/[SML]\])/g;
		return ligne.split(regex).filter(Boolean).map(m => {
			let txt = m;
			let gras = false;
			let tagTaille = null;

			if (txt.startsWith('**') && txt.endsWith('**') && txt.length > 4) {
				gras = true;
				txt = txt.slice(2, -2);
			}
			const matchTaille = txt.match(/^\[([SML])\]([\s\S]*)\[\/\1\]$/);
			if (matchTaille) {
				tagTaille = matchTaille[1];
				txt = matchTaille[2];
			}
			if (txt.startsWith('**') && txt.endsWith('**') && txt.length > 4) {
				gras = true;
				txt = txt.slice(2, -2);
			}
			return { texte: txt, gras, tagTaille };
		});
	};

	ctx.font = getFont(false, null);
	const lignes = decouperLignesPostIt(ctx, texte, LARGEUR_MAX - (PADDING_X * 2));

	const largeurMaxTexte = Math.max(...lignes.map(l => {
		let w = 0;
		analyserSegments(l).forEach(seg => {
			ctx.font = getFont(true, seg.tagTaille);
			w += ctx.measureText(seg.texte).width;
		});
		return w;
	}), 0);

	const largeur = largeurCustom
		? Math.max(LARGEUR_MIN, largeurCustom)
		: Math.max(LARGEUR_MIN, Math.min(LARGEUR_MAX, Math.ceil(largeurMaxTexte) + (PADDING_X * 2)));

	const hauteurTexte = (lignes.length * HAUTEUR_LIGNE) + (estTransparent ? 16 : 26);
	const hauteur = hauteurCustom
		? Math.max(HAUTEUR_MIN, hauteurCustom, hauteurTexte)
		: Math.max(HAUTEUR_MIN, hauteurTexte);

	const cadreX = Math.floor(x - largeur / 2);
	const cadreY = Math.floor(y - hauteur / 2);

	if (estTransparent) {
		ctx.beginPath();
		ctx.roundRect(cadreX, cadreY, largeur, hauteur, 6);
		ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
		ctx.fill();

		ctx.strokeStyle = couleurFond;
		ctx.globalAlpha = 0.65;
		ctx.lineWidth = 1.2;
		ctx.stroke();
		ctx.globalAlpha = 1;
	} else {
		const pli = 13;
		const r = 6;

		const tracerContourPapier = () => {
			ctx.beginPath();
			ctx.moveTo(cadreX + r, cadreY);
			ctx.lineTo(cadreX + largeur - r, cadreY);
			ctx.quadraticCurveTo(cadreX + largeur, cadreY, cadreX + largeur, cadreY + r);
			ctx.lineTo(cadreX + largeur, cadreY + hauteur - pli);
			ctx.lineTo(cadreX + largeur - pli, cadreY + hauteur);
			ctx.lineTo(cadreX + r, cadreY + hauteur);
			ctx.quadraticCurveTo(cadreX, cadreY + hauteur, cadreX, cadreY + hauteur - r);
			ctx.lineTo(cadreX, cadreY + r);
			ctx.quadraticCurveTo(cadreX, cadreY, cadreX + r, cadreY);
			ctx.closePath();
		};

		ctx.save();
		ctx.shadowColor = "rgba(0, 0, 0, 0.42)";
		ctx.shadowBlur = 12;
		ctx.shadowOffsetX = 2;
		ctx.shadowOffsetY = 5;
		tracerContourPapier();
		ctx.fillStyle = couleurFond;
		ctx.fill();
		ctx.restore();

		tracerContourPapier();
		const gradPapier = ctx.createLinearGradient(cadreX, cadreY, cadreX, cadreY + hauteur);
		gradPapier.addColorStop(0, "rgba(255, 255, 255, 0.32)");
		gradPapier.addColorStop(0.2, "rgba(255, 255, 255, 0.05)");
		gradPapier.addColorStop(1, "rgba(0, 0, 0, 0.07)");
		ctx.fillStyle = gradPapier;
		ctx.fill();

		ctx.save();
		tracerContourPapier();
		ctx.clip();
		ctx.fillStyle = "rgba(15, 23, 42, 0.07)";
		ctx.fillRect(cadreX, cadreY, largeur, 10);
		ctx.fillStyle = "rgba(15, 23, 42, 0.08)";
		ctx.fillRect(cadreX, cadreY + 10, largeur, 1);
		ctx.restore();

		tracerContourPapier();
		ctx.strokeStyle = "rgba(15, 23, 42, 0.16)";
		ctx.lineWidth = 1;
		ctx.stroke();

		ctx.save();
		ctx.beginPath();
		ctx.moveTo(cadreX + largeur - pli, cadreY + hauteur);
		ctx.lineTo(cadreX + largeur - pli, cadreY + hauteur - pli + 2);
		ctx.quadraticCurveTo(
			cadreX + largeur - pli, cadreY + hauteur - pli,
			cadreX + largeur - pli + 2, cadreY + hauteur - pli
		);
		ctx.lineTo(cadreX + largeur, cadreY + hauteur - pli);
		ctx.closePath();

		ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
		ctx.fill();
		ctx.strokeStyle = "rgba(15, 23, 42, 0.18)";
		ctx.lineWidth = 0.8;
		ctx.stroke();
		ctx.restore();
	}

	ctx.fillStyle = estTransparent ? couleurFond : "#0f172a";
	ctx.textBaseline = "top";

	if (estTransparent) {
		ctx.shadowColor = "rgba(0, 0, 0, 0.85)";
		ctx.shadowBlur = 3;
		ctx.shadowOffsetX = 0;
		ctx.shadowOffsetY = 1;
	}

	const departY = cadreY + (estTransparent ? 9 : 15);

	lignes.forEach((ligne, idx) => {
		const morceaux = analyserSegments(ligne);

		let largeurLigne = 0;
		morceaux.forEach(m => {
			ctx.font = getFont(m.gras, m.tagTaille);
			largeurLigne += ctx.measureText(m.texte).width;
		});

		let curseurX = cadreX + PADDING_X;
		if (alignement === "center") curseurX = cadreX + (largeur - largeurLigne) / 2;
		else if (alignement === "right") curseurX = cadreX + largeur - PADDING_X - largeurLigne;

		ctx.textAlign = "left";
		morceaux.forEach(m => {
			ctx.font = getFont(m.gras, m.tagTaille);
			const tActuelle = m.tagTaille ? taillesMap[m.tagTaille] : taillePolice;
			const offsetBase = (taillePolice - tActuelle) * 0.4;

			ctx.fillText(m.texte, curseurX, departY + (idx * HAUTEUR_LIGNE) + offsetBase);
			curseurX += ctx.measureText(m.texte).width;
		});
	});

	ctx.restore();
	return { largeur, hauteur };
}









function dessinerBilleFantome(mouseX, mouseY, couleur, donneeFigee = null, angleForce = null) {
	ctx.save();
	ctx.imageSmoothingEnabled = true;
	ctx.imageSmoothingQuality = 'high';

	const rayon = 12; // Rayon exact d'une bille (diamètre 24px)
	const distanceContact = rayon * 2; // 24px entre les deux centres
	const couleurRepli = couleur || (colorSelect ? colorSelect.value : '#ffffff');

		// === PARAMÈTRES D'AIMANTATION ===
	const TOLERANCE_IMPACT_PLEIN_DEGRES = 0.8; // Aimant fin pour le 100%
	const TOLERANCE_AIMANT_ZERO_DEGRES = 1.8;  // Aimant fin pour la coupe rasante à 0% (90°)
	const TOLERANCE_AIMANT_POCHE_DEGRES = 2.4; // Détection des poches légèrement resserrée




	const seuilPleinRadian = Math.sin((TOLERANCE_IMPACT_PLEIN_DEGRES * Math.PI) / 180);
	const seuilZeroRadian = (TOLERANCE_AIMANT_ZERO_DEGRES * Math.PI) / 180;
	const seuilPocheRadian = Math.sin((TOLERANCE_AIMANT_POCHE_DEGRES * Math.PI) / 180);

	// --- LIMITES INTÉRIEURES DES BANDES ---
	const minX = 19 + rayon;       // 31px
	const maxX = 19 + 754 - rayon; // 761px
	const minY = 18 + rayon;       // 30px
	const maxY = 18 + 364 - rayon; // 370px

			// --- COORDONNÉES, IDENTIFIANTS ET RAYONS DE CAPTURE DES 6 POCHES ---
	const pochesTapis = [
		{ id: 'tl', x: 24, y: 23, rayonCapture: 25 },               // Haut-Gauche
		{ id: 'tc', x: 19 + 377, y: 11, rayonCapture: 14 },         // Milieu-Haut (reculé + capture fine)
		{ id: 'tr', x: 19 + 754 - 5, y: 23, rayonCapture: 25 },     // Haut-Droit
		{ id: 'bl', x: 24, y: 18 + 364 - 5, rayonCapture: 25 },     // Bas-Gauche
		{ id: 'bc', x: 19 + 377, y: 18 + 371, rayonCapture: 14 },   // Milieu-Bas (reculé + capture fine)
		{ id: 'br', x: 19 + 754 - 5, y: 18 + 364 - 5, rayonCapture: 25 } // Bas-Droit
	];




		function limiterAuTapis(startX, startY, angle, longueurMax, ignorerBordures = false, decalageBande = -4) {
		const cos = Math.cos(angle);
		const sin = Math.sin(angle);
		let distMax = longueurMax;

		if (!ignorerBordures) {
			if (cos > 0.0001) distMax = Math.min(distMax, (maxX + decalageBande - startX) / cos);
			else if (cos < -0.0001) distMax = Math.min(distMax, (minX - decalageBande - startX) / cos);

			if (sin > 0.0001) distMax = Math.min(distMax, (maxY + decalageBande - startY) / sin);
			else if (sin < -0.0001) distMax = Math.min(distMax, (minY - decalageBande - startY) / sin);
		}

		distMax = Math.max(0, distMax);
		return {
			x: startX + cos * distMax,
			y: startY + sin * distMax,
			longueur: distMax
		};
	}



	// Utilitaire pour convertir une couleur (Hex ou RGB) en RGBA avec opacité contrôlée
	function couleurAvecOpacite(c, alpha) {
		if (!c) return `rgba(255, 255, 255, ${alpha})`;
		const a = Math.max(0, Math.min(1, alpha)).toFixed(3);
		if (c.startsWith('#')) {
			let hex = c.slice(1);
			if (hex.length === 3) hex = hex.split('').map(x => x + x).join('');
			const r = parseInt(hex.substring(0, 2), 16) || 255;
			const g = parseInt(hex.substring(2, 4), 16) || 255;
			const b = parseInt(hex.substring(4, 6), 16) || 255;
			return `rgba(${r}, ${g}, ${b}, ${a})`;
		}
		const match = c.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
		if (match) return `rgba(${match[1]}, ${match[2]}, ${match[3]}, ${a})`;
		return c;
	}

	// Trace une série de segments avec dégradé continu + pointe de flèche assortie
	function tracerTrajectoireDegradee(segments, couleurBase, estPointilleApresImpact = false, avecFlecheFinale = true, opaciteMin = 0.22) {
		if (!segments || segments.length === 0) return;
		const distTotale = segments.reduce((acc, s) => acc + s.longueur, 0);
		if (distTotale <= 1) return;

		let distParcourue = 0;

		segments.forEach((seg, idx) => {
			const ratioDebut = distParcourue / distTotale;
			const ratioFin = (distParcourue + seg.longueur) / distTotale;

			const opDebut = 1 - ratioDebut * (1 - opaciteMin);
			const opFin = 1 - ratioFin * (1 - opaciteMin);

			ctx.save();
			ctx.beginPath();
			ctx.setLineDash((estPointilleApresImpact && idx > 0) ? [5, 5] : []);
			ctx.lineWidth = 2.5;
			ctx.lineCap = "round";

			const grad = ctx.createLinearGradient(seg.x1, seg.y1, seg.x2, seg.y2);
			grad.addColorStop(0, couleurAvecOpacite(couleurBase, opDebut));
			grad.addColorStop(1, couleurAvecOpacite(couleurBase, opFin));

			ctx.strokeStyle = grad;
			ctx.moveTo(seg.x1, seg.y1);
			ctx.lineTo(seg.x2, seg.y2);
			ctx.stroke();

			// Pointe de flèche à l'extrémité finale avec l'opacité de fin du dégradé
			if (avecFlecheFinale && idx === segments.length - 1) {
				dessinerPointeFleche(seg.x1, seg.y1, seg.x2, seg.y2, couleurAvecOpacite(couleurBase, opFin));
			}
			ctx.restore();

			distParcourue += seg.longueur;
		});
	}




	// 1. Recherche de la bille blanche sur le tapis (figée si animation en cours)
	let blancheCentre = null;
	if (window.animationGhostEnCours && donneeFigee && donneeFigee.blancheCentre) {
		blancheCentre = donneeFigee.blancheCentre;
	} else if (Array.isArray(activeBalls)) {
		const cueBall = activeBalls.find(b => b.getAttribute('data-id') === '0');
		if (cueBall && cueBall.style.display !== 'none') {
			blancheCentre = {
				x: (parseFloat(cueBall.style.left) || 0) + rayon,
				y: (parseFloat(cueBall.style.top) || 0) + rayon
			};
		}
	}

	if (!blancheCentre && donneeFigee && donneeFigee.blancheCentre) {
		blancheCentre = donneeFigee.blancheCentre;
	}

	let ghostX = mouseX;
	let ghostY = mouseY;
	let cibleCentre = null;
	let couleurCible = couleurRepli;

		// 2. Récupération ou détection de la bille cible la plus proche
		if (donneeFigee && donneeFigee.cibleCentre && donneeFigee.points && donneeFigee.points.length > 0 && angleForce === null) {
		ghostX = donneeFigee.points[0].x;
		ghostY = donneeFigee.points[0].y;
		cibleCentre = donneeFigee.cibleCentre;
		couleurCible = donneeFigee.couleurCible || couleurRepli;
	} else {
		if (donneeFigee && donneeFigee.cibleCentre) {
			cibleCentre = donneeFigee.cibleCentre;
			couleurCible = donneeFigee.couleurCible || couleurRepli;
		} else {
			let distanceMin = 65;
			if (Array.isArray(activeBalls)) {
				activeBalls.forEach(ball => {
					const ballId = ball.getAttribute('data-id');
					if (ballId !== '0' && ball.style.display !== 'none') {
						const bx = (parseFloat(ball.style.left) || 0) + rayon;
						const by = (parseFloat(ball.style.top) || 0) + rayon;
						const dist = Math.hypot(mouseX - bx, mouseY - by);

						if (dist < distanceMin) {
							distanceMin = dist;
							cibleCentre = { x: bx, y: by };
							couleurCible = ball.style.backgroundColor || couleurRepli;
						}
					}
				});
			}
		}

				if (cibleCentre) {
			if (angleForce !== null && angleForce !== 'verrouillerCible') {
				ghostX = cibleCentre.x + Math.cos(angleForce) * distanceContact;
				ghostY = cibleCentre.y + Math.sin(angleForce) * distanceContact;
			} else {
				let angleDepuisCible = Math.atan2(mouseY - cibleCentre.y, mouseX - cibleCentre.x);
				let estAimante = false;

				if (blancheCentre) {
					const distBlancheCible = Math.hypot(blancheCentre.x - cibleCentre.x, blancheCentre.y - cibleCentre.y);
					const anglePleinContact = Math.atan2(blancheCentre.y - cibleCentre.y, blancheCentre.x - cibleCentre.x);

					// A. Aimantation à 100% (Impact plein)
					if (Math.cos(angleDepuisCible - anglePleinContact) > 0 && Math.abs(Math.sin(angleDepuisCible - anglePleinContact)) <= seuilPleinRadian) {
						angleDepuisCible = anglePleinContact;
						estAimante = true;
					}

					// B. Aimantation à 0% (Coupe rasante exacte à 90°)
					if (!estAimante && distBlancheCible > distanceContact) {
						const ecartTangence = Math.acos(distanceContact / distBlancheCible);
						const anglesTangence = [anglePleinContact + ecartTangence, anglePleinContact - ecartTangence];

						for (const angleZero of anglesTangence) {
							const diffAngle = Math.atan2(Math.sin(angleDepuisCible - angleZero), Math.cos(angleDepuisCible - angleZero));
							if (Math.abs(diffAngle) <= seuilZeroRadian) {
								angleDepuisCible = angleZero;
								estAimante = true;
								break;
							}
						}
					}
				}


								// C. Aimantation douce vers les 6 poches du tapis
				if (!estAimante) {
					const angleTirActuel = angleDepuisCible + Math.PI;
					let ecartMinPoche = seuilPocheRadian;
					let angleVersPocheRetenu = null;

					pochesTapis.forEach(poche => {
						const angleVersPoche = Math.atan2(poche.y - cibleCentre.y, poche.x - cibleCentre.x);

						// Ignore l'aimantation des poches centrales si la trajectoire est quasi parallèle à la bande (< 15°)
						if ((poche.id === 'tc' || poche.id === 'bc') && Math.abs(Math.sin(angleVersPoche)) < 0.26) {
							return;
						}

						if (Math.cos(angleTirActuel - angleVersPoche) > 0) {
							const ecart = Math.abs(Math.sin(angleTirActuel - angleVersPoche));
							if (ecart < ecartMinPoche) {
								ecartMinPoche = ecart;
								angleVersPocheRetenu = angleVersPoche;
							}
						}
					});

					if (angleVersPocheRetenu !== null) {
						angleDepuisCible = angleVersPocheRetenu + Math.PI;
					}
				}


				ghostX = cibleCentre.x + Math.cos(angleDepuisCible) * distanceContact;
				ghostY = cibleCentre.y + Math.sin(angleDepuisCible) * distanceContact;
			}
		}
	}


	ghostX = Math.max(minX, Math.min(maxX, ghostX));
	ghostY = Math.max(minY, Math.min(maxY, ghostY));
	let texteBadgeImpact = null;
	let estCoupImpossible = false;
	let pctCalcule = null;
	let coteCalcule = 1; // 1 = Gauche, -1 = Droite

	let segmentsObjetPourAnim = [];
	let segmentsTangentePourAnim = [];
	let collisionsSecondairesPourAnim = [];


	
		// --- CALCUL DU POURCENTAGE D'IMPACT, CÔTÉ ET ANGLE DE COUPE ---
	const estModeBande = Boolean(donneeFigee && (donneeFigee.modeBandeAvant || donneeFigee.pointRebond));
	const estModeJump = Boolean(donneeFigee && donneeFigee.modeJump);


	if (cibleCentre && blancheCentre) {
		const T = window.TRAD_OUTILS || {};
		const pointOrigine = (donneeFigee && donneeFigee.pointRebond) ? donneeFigee.pointRebond : blancheCentre;

		const vecTirX = ghostX - pointOrigine.x;
		const vecTirY = ghostY - pointOrigine.y;
		const vecImpactX = cibleCentre.x - ghostX;
		const vecImpactY = cibleCentre.y - ghostY;

		const normTir = Math.hypot(vecTirX, vecTirY);
		const normImpact = Math.hypot(vecImpactX, vecImpactY);

		if (normTir > 0.001 && normImpact > 0.001) {
			const cosTheta = (vecTirX * vecImpactX + vecTirY * vecImpactY) / (normTir * normImpact);
			const produitVectoriel = vecTirX * vecImpactY - vecTirY * vecImpactX;
			coteCalcule = produitVectoriel >= 0 ? 1 : -1;
			const coteStr = coteCalcule === 1 ? (T.coteG || "G") : (T.coteD || "D");

			// L'alerte "Angle impossible" et le rouge s'appliquent UNIQUEMENT en tir direct (hors mode bande)
			if (cosTheta < -0.005 && !estModeBande) {
				estCoupImpossible = true;
				pctCalcule = 0;
				texteBadgeImpact = T.ghostImp || "Angle impossible (>90°)";
			} else {
				const cosClampe = Math.max(0, Math.min(1, cosTheta));
				const angleDeg = (Math.acos(cosClampe) * 180) / Math.PI;
				pctCalcule = Math.round(cosClampe * 100);

				if (pctCalcule >= 100) {
					pctCalcule = 100;
					texteBadgeImpact = T.ghostPlein || "100% (Plein) · 0.0°";
				} else if (pctCalcule <= 0) {
					pctCalcule = 0;
					texteBadgeImpact = (T.ghostFinesse || "0% · Finesse ({c}) · {a}°")
						.replace('{c}', coteStr)
						.replace('{a}', angleDeg.toFixed(1));
				} else {
					texteBadgeImpact = `${pctCalcule}% (${coteStr}) · ${angleDeg.toFixed(1)}°`;
				}
			}
		}
	}



	


			// 3. Calcul géométrique réaliste (Direct OU Multi-Bandes jusqu'à l'impact)
	let pointDepartTir = blancheCentre;
	let pointRebondBande = (donneeFigee && donneeFigee.pointRebond) ? donneeFigee.pointRebond : null;
	let pointsRebondsSuccessifs = [];

	const panneauEffetRebond = window.dessinsSauvegardes.find(d => d.estEffetBlanche);
	const pointEffetRebond = panneauEffetRebond ? (panneauEffetRebond.pointEffet || 0) : (window.indexPointEffetCourant || 0);
	const forceRebond = (panneauEffetRebond ? (panneauEffetRebond.force ?? 10) : (window.niveauForceCourant || 10)) / 2;

	const effetLateral = [3, 5, 7].includes(pointEffetRebond) ? 1 : ([4, 6, 8].includes(pointEffetRebond) ? -1 : 0);
	const effetVerticalRebond = [1, 5, 6].includes(pointEffetRebond) ? 1 : ([2, 7, 8].includes(pointEffetRebond) ? -1 : 0);

	// Placement initial du 1er point de rebond par méthode du miroir vers la cible
	if (donneeFigee && donneeFigee.modeBandeAvant && !pointRebondBande && blancheCentre) {
		const cibleRef = cibleCentre || { x: ghostX, y: ghostY };
		const bandeY = ((blancheCentre.y + cibleRef.y) / 2 > 200) ? minY : maxY;
		const mirrorY = 2 * bandeY - cibleRef.y;
		const t = (bandeY - blancheCentre.y) / ((mirrorY - blancheCentre.y) || 1);
		const rebondX = Math.max(minX, Math.min(maxX, blancheCentre.x + t * (cibleRef.x - blancheCentre.x)));
		pointRebondBande = { x: rebondX, y: bandeY };
		donneeFigee.pointRebond = pointRebondBande;
	}

	// Fonction utilitaire pour calculer la physique d'un rebond sur une bande
		// Remplacez : function calculerAngleApresBande(angleInc, ptX, ptY, estPremierRebond)
	function calculerAngleApresBande(angleInc, ptX, ptY, rebondIdx) {
		const tolBande = 1.5;
		const toucheHaut = ptY <= minY + tolBande;
		const toucheBas = ptY >= maxY - tolBande;
		const toucheGauche = ptX <= minX + tolBande;
		const toucheDroite = ptX >= maxX - tolBande;

		let angleSortie = angleInc;
		if (toucheHaut || toucheBas) angleSortie = -angleInc;
		else if (toucheGauche || toucheDroite) angleSortie = Math.PI - angleInc;

		// --- ATTÉNUATION PROGRESSIVE SELON LE NUMÉRO DE BANDE ---
		// Rebond 0 (1re bande) : 100% de l'effet
		// Rebond 1 (2e bande)  : 35% de l'effet
		// Rebond 2 (3e bande)  : 12% de l'effet
		// Rebond 3+            : ~4% (quasi neutre)
		const coeffAttenuation = Math.pow(0.35, rebondIdx);
		const facteurPriseEffet = ((11 - forceRebond) / 10) * coeffAttenuation;
		angleSortie += effetLateral * facteurPriseEffet * 0.28;

		// Modulation verticale (Coulé / Rétro) uniquement sur la 1re bande (rebondIdx === 0)
		if (rebondIdx === 0 && effetVerticalRebond !== 0 && forceRebond > 0) {
			const modAngleVert = effetVerticalRebond * (forceRebond / 10) * 0.14;
			if (toucheHaut) angleSortie += (Math.cos(angleSortie) >= 0 ? -1 : 1) * modAngleVert;
			else if (toucheBas) angleSortie += (Math.cos(angleSortie) >= 0 ? 1 : -1) * modAngleVert;
			else if (toucheGauche) angleSortie += (Math.sin(angleSortie) >= 0 ? 1 : -1) * modAngleVert;
			else if (toucheDroite) angleSortie += (Math.sin(angleSortie) >= 0 ? -1 : 1) * modAngleVert;
		}

		// Sécurité : empêche de rentrer dans la bande (marge 3°)
		const margeAngle = 0.05;
		if (toucheHaut && Math.sin(angleSortie) < margeAngle) {
			angleSortie = (Math.cos(angleSortie) >= 0) ? margeAngle : (Math.PI - margeAngle);
		} else if (toucheBas && Math.sin(angleSortie) > -margeAngle) {
			angleSortie = (Math.cos(angleSortie) >= 0) ? -margeAngle : (-Math.PI + margeAngle);
		} else if (toucheGauche && Math.cos(angleSortie) < margeAngle) {
			angleSortie = (Math.sin(angleSortie) >= 0) ? (Math.PI / 2 - margeAngle) : (-Math.PI / 2 + margeAngle);
		} else if (toucheDroite && Math.cos(angleSortie) > -margeAngle) {
			angleSortie = (Math.sin(angleSortie) >= 0) ? (Math.PI / 2 + margeAngle) : (-Math.PI / 2 - margeAngle);
		}

		// Raccourcissement naturel à forte vitesse (atténué aussi à chaque bande car la bille ralentit)
		const perteVitesse = Math.pow(0.75, rebondIdx);
		const amortissementVitesse = (forceRebond > 3) ? ((forceRebond - 3) / 7) * 0.14 * perteVitesse : 0;
		const cosS = Math.cos(angleSortie);
		const sinS = Math.sin(angleSortie);
		if (toucheHaut || toucheBas) {
			angleSortie = Math.atan2(sinS, cosS * (1 - amortissementVitesse));
		} else {
			angleSortie = Math.atan2(sinS * (1 - amortissementVitesse), cosS);
		}

		return angleSortie;
	}


	// --- BOUCLE MULTI-BANDES JUSQU'À LA RENCONTRE D'UNE BILLE ---
	if (pointRebondBande && blancheCentre) {
		pointsRebondsSuccessifs.push({ x: pointRebondBande.x, y: pointRebondBande.y });

		let curX = pointRebondBande.x;
		let curY = pointRebondBande.y;
		let curAngle = (donneeFigee && Array.isArray(donneeFigee.anglesBandeAvantManuels) && donneeFigee.anglesBandeAvantManuels[0] !== undefined)
			? donneeFigee.anglesBandeAvantManuels[0]
			: calculerAngleApresBande(
				Math.atan2(curY - blancheCentre.y, curX - blancheCentre.x),
				curX, curY, 0
			);


				const MAX_BANDES = 12; // Autorise jusqu'à 12 bandes si la force est élevée
		let billeToucheeParRebond = null;

		// --- DISTANCE MAXIMALE CALIBRÉE SELON LA FORCE (10% à 100%) ---
		// Ex: Force 1 (10%) = ~350 px | Force 5 (50%) = ~1250 px | Force 10 (100%) = ~2400 px
		const forceEffective = forceRebond > 0 ? forceRebond : 5;
		const distInitiale = Math.hypot(pointRebondBande.x - blancheCentre.x, pointRebondBande.y - blancheCentre.y);
				const budgetTotalParcours = 200 + (Math.pow(forceEffective, 1.65) * 96);
		let distRestanteBlanche = (donneeFigee && donneeFigee.longueurBandeAvantManuelle)
			? donneeFigee.longueurBandeAvantManuelle
			: Math.max(120, budgetTotalParcours - distInitiale);
			
		




		for (let rebondIdx = 0; rebondIdx < MAX_BANDES && distRestanteBlanche > 5; rebondIdx++) {
			pointDepartTir = { x: curX, y: curY };
			const dirX = Math.cos(curAngle);
			const dirY = Math.sin(curAngle);

			// Distance jusqu'à la prochaine bande (bornée par l'énergie restante)
			const finRayon = limiterAuTapis(curX, curY, curAngle, distRestanteBlanche, false, 0);
			let distImpactRetenue = finRayon.longueur;
			let billeSurCeSegment = null;

			// Recherche de la première bille rencontrée sur ce segment
			if (Array.isArray(activeBalls)) {
				activeBalls.forEach(ball => {
					const ballId = ball.getAttribute('data-id');
					if (ballId !== '0' && ball.style.display !== 'none') {
						const bx = (parseFloat(ball.style.left) || 0) + rayon;
						const by = (parseFloat(ball.style.top) || 0) + rayon;
						const dx = bx - curX;
						const dy = by - curY;
						const proj = dx * dirX + dy * dirY;

						if (proj > 2) {
							const distPerpSq = (dx * dx + dy * dy) - (proj * proj);
							const diamSq = distanceContact * distanceContact;
							if (distPerpSq <= diamSq) {
								const distImpact = proj - Math.sqrt(Math.max(0, diamSq - distPerpSq));
								if (distImpact >= 0 && distImpact < distImpactRetenue) {
									distImpactRetenue = distImpact;
									billeSurCeSegment = {
										centre: { x: bx, y: by },
										couleur: ball.style.backgroundColor || couleurRepli
									};
								}
							}
						}
					}
				});
			}

			// 1. Si une bille est touchée avant d'être à court d'énergie : impact !
			if (billeSurCeSegment) {
				ghostX = curX + dirX * distImpactRetenue;
				ghostY = curY + dirY * distImpactRetenue;
				billeToucheeParRebond = billeSurCeSegment;
				break;
			}

			// 2. Si la bille s'arrête sur le tapis par manque de force avant d'atteindre la bande suivante :
			if (finRayon.longueur >= distRestanteBlanche - 0.5) {
				ghostX = finRayon.x;
				ghostY = finRayon.y;
				break;
			}

			// 3. Sinon, elle touche la bande : on soustrait le trajet + une perte d'énergie au rebond (~18%)
			curX = finRayon.x;
			curY = finRayon.y;
			ghostX = curX;
			ghostY = curY;
			distRestanteBlanche = (distRestanteBlanche - finRayon.longueur) * 0.82;

			if (rebondIdx < MAX_BANDES - 1 && distRestanteBlanche > 5) {
				pointsRebondsSuccessifs.push({ x: curX, y: curY });
				const idxBandeSuivante = rebondIdx + 1;

				// Utilise l'angle forcé manuellement s'il existe, sinon calcul physique automatique
				if (donneeFigee && Array.isArray(donneeFigee.anglesBandeAvantManuels) && donneeFigee.anglesBandeAvantManuels[idxBandeSuivante] !== undefined) {
					curAngle = donneeFigee.anglesBandeAvantManuels[idxBandeSuivante];
				} else {
					curAngle = calculerAngleApresBande(curAngle, curX, curY, idxBandeSuivante);
				}
			}


			}
		
				// Sécurité : si la trajectoire s'est arrêtée pile sur une bande sans bille touchée,
		// prolonge légèrement (14px) dans la direction du rebond pour dégager le point vert du point bleu
		if (!billeToucheeParRebond && pointsRebondsSuccessifs.length > 0) {
			const dernierRb = pointsRebondsSuccessifs[pointsRebondsSuccessifs.length - 1];
			if (Math.hypot(ghostX - dernierRb.x, ghostY - dernierRb.y) < 10) {
				const segApres = limiterAuTapis(dernierRb.x, dernierRb.y, curAngle, 16, false, 0);
				ghostX = segApres.x;
				ghostY = segApres.y;
			}
		}


			if (billeToucheeParRebond) {
			cibleCentre = billeToucheeParRebond.centre;
			couleurCible = billeToucheeParRebond.couleur;

			// Recalcule le pourcentage d'impact exact depuis le dernier segment de rebond
			const T = window.TRAD_OUTILS || {};
			const dernierPointRebond = pointsRebondsSuccessifs[pointsRebondsSuccessifs.length - 1];
			const vecTirX = ghostX - dernierPointRebond.x;
			const vecTirY = ghostY - dernierPointRebond.y;
			const vecImpactX = cibleCentre.x - ghostX;
			const vecImpactY = cibleCentre.y - ghostY;
			const normTir = Math.hypot(vecTirX, vecTirY);
			const normImpact = Math.hypot(vecImpactX, vecImpactY);

			if (normTir > 0.001 && normImpact > 0.001) {
				const cosClampe = Math.max(0, Math.min(1, (vecTirX * vecImpactX + vecTirY * vecImpactY) / (normTir * normImpact)));
				const produitVectoriel = vecTirX * vecImpactY - vecTirY * vecImpactX;
				coteCalcule = produitVectoriel >= 0 ? 1 : -1;
				const coteStr = coteCalcule === 1 ? (T.coteG || "G") : (T.coteD || "D");
				const angleDeg = (Math.acos(cosClampe) * 180) / Math.PI;
				pctCalcule = Math.round(cosClampe * 100);

				if (pctCalcule >= 100) {
					pctCalcule = 100;
					texteBadgeImpact = T.ghostPlein || "100% (Plein) · 0.0°";
				} else if (pctCalcule <= 0) {
					pctCalcule = 0;
					texteBadgeImpact = (T.ghostFinesse || "0% · Finesse ({c}) · {a}°")
						.replace('{c}', coteStr)
						.replace('{a}', angleDeg.toFixed(1));
				} else {
					texteBadgeImpact = `${pctCalcule}% (${coteStr}) · ${angleDeg.toFixed(1)}°`;
				}
			}
		} else {
			cibleCentre = null;
			pctCalcule = null;
			texteBadgeImpact = null;
		}


	}


	// --- TRACÉ DU COULOIR DE LA BILLE BLANCHE (Multi-bandes & 360° libre) ---
	if (blancheCentre) {
		ctx.save();
		
			if (estModeJump && pointsRebondsSuccessifs.length === 0) {
		const ratioAtterrissage = (donneeFigee && donneeFigee.jumpLandingRatio !== undefined)
			? donneeFigee.jumpLandingRatio
			: 1.0;

		const landX = blancheCentre.x + (ghostX - blancheCentre.x) * ratioAtterrissage;
		const landY = blancheCentre.y + (ghostY - blancheCentre.y) * ratioAtterrissage;

		const midX = (blancheCentre.x + landX) / 2;
		const midY = (blancheCentre.y + landY) / 2;
		const distVol = Math.hypot(landX - blancheCentre.x, landY - blancheCentre.y);

		// Plus le point d'atterrissage est loin du Ghost (ratioAtterrissage faible),
		// plus la cloche monte haut (courbe exponentielle pour un saut court et très haut).
		const eloignementObjet = 1 - ratioAtterrissage; // 0 (sur la cible) -> 0.85 (très loin de la cible)
		const hauteurBase = distVol * 0.22;
		const bonusCloche = Math.pow(eloignementObjet, 1.35) * 95;
		const hauteurArc = Math.min(115, Math.max(12, hauteurBase + bonusCloche));



		// 1. Ombre au sol sous la phase de vol
		ctx.beginPath();
		ctx.setLineDash([2, 4]);
		ctx.lineWidth = 1.5;
		ctx.strokeStyle = "rgba(0, 0, 0, 0.35)";
		ctx.moveTo(blancheCentre.x, blancheCentre.y);
		ctx.lineTo(landX, landY);
		ctx.stroke();

		// 2. Arc aérien (de la blanche jusqu'au point d'atterrissage)
		ctx.beginPath();
		ctx.setLineDash([5, 4]);
		ctx.lineWidth = 2.5;
		ctx.strokeStyle = estCoupImpossible ? "#e74c3c" : "#f59e0b";
		ctx.moveTo(blancheCentre.x, blancheCentre.y);
		ctx.quadraticCurveTo(midX, midY - hauteurArc, landX, landY);
		ctx.stroke();

		// 3. Phase de roulage au sol (si l'atterrissage a lieu avant le Ghost)
		if (ratioAtterrissage < 0.99) {
			ctx.beginPath();
			ctx.setLineDash([]);
			ctx.lineWidth = rayon * 2;
			ctx.lineCap = "round";
			ctx.strokeStyle = estCoupImpossible ? "rgba(231, 76, 60, 0.14)" : "rgba(255, 255, 255, 0.14)";
			ctx.moveTo(landX, landY);
			ctx.lineTo(ghostX, ghostY);
			ctx.stroke();

			ctx.beginPath();
			ctx.setLineDash([4, 4]);
			ctx.lineWidth = 1.8;
			ctx.strokeStyle = estCoupImpossible ? "rgba(231, 76, 60, 0.8)" : "#ffffff";
			ctx.moveTo(landX, landY);
			ctx.lineTo(ghostX, ghostY);
			ctx.stroke();
		}

		// 4. Poignée interactive du point d'atterrissage
		const estSelectionne = (window.formeTactiqueSelectionnee === donneeFigee);
		ctx.beginPath();
		ctx.setLineDash([]);
		ctx.arc(landX, landY, estSelectionne ? 5.5 : 4, 0, 2 * Math.PI);
		ctx.fillStyle = "#f59e0b";
		ctx.fill();
		if (estSelectionne) {
			ctx.lineWidth = 1.8;
			ctx.strokeStyle = "#ffffff";
			ctx.stroke();
		}
	} else {


		const tracerCheminBlanche = () => {
			ctx.beginPath();
			ctx.moveTo(blancheCentre.x, blancheCentre.y);
			pointsRebondsSuccessifs.forEach(pt => ctx.lineTo(pt.x, pt.y));
			ctx.lineTo(ghostX, ghostY);
		};

		// 1. Couloir large représentant le diamètre exact de la bille blanche (24px)
		ctx.lineCap = "round";
		ctx.lineJoin = "round";
		ctx.lineWidth = rayon * 2;
		ctx.strokeStyle = estCoupImpossible
			? "rgba(231, 76, 60, 0.14)"
			: "rgba(255, 255, 255, 0.14)";
		tracerCheminBlanche();
		ctx.stroke();

		// 2. Ligne centrale de visée en pointillés
		ctx.setLineDash([4, 4]);
		ctx.lineWidth = 1.5;
		ctx.strokeStyle = estCoupImpossible
			? "rgba(231, 76, 60, 0.7)"
			: "rgba(255, 255, 255, 0.65)";
		tracerCheminBlanche();
		ctx.stroke();

				// 3. Poignée interactive du 1er point de rebond uniquement
		ctx.setLineDash([]);
		if (pointsRebondsSuccessifs.length > 0) {
			const pt = pointsRebondsSuccessifs[0];
			ctx.beginPath();
			ctx.arc(pt.x, pt.y, 4.5, 0, 2 * Math.PI);
			ctx.fillStyle = "#38bdf8";
			ctx.fill();
			ctx.lineWidth = 1.2;
			ctx.strokeStyle = "rgba(11, 15, 23, 0.75)";
			ctx.stroke();
		}
	}

		ctx.restore();
	}

	if (cibleCentre) {
		const angleImpact = Math.atan2(cibleCentre.y - ghostY, cibleCentre.x - ghostX);

				// --- PARAMÈTRES D'ÉNERGIE ---
		const panneauEffetObj = window.dessinsSauvegardes.find(d => d.estEffetBlanche);
		const forceObj = (panneauEffetObj ? (panneauEffetObj.force ?? 10) : (window.niveauForceCourant || 10)) / 2;
		const multiplicateurForce = forceObj > 0 ? Math.pow(forceObj / 5, 2.0) : 1;

		// Distance totale parcourue par la blanche avant d'atteindre le Ghost (direct + rebonds)
		let distParcourueAvantChoc = 0;
		if (blancheCentre) {
			let prevPt = blancheCentre;
			pointsRebondsSuccessifs.forEach(pt => {
				distParcourueAvantChoc += Math.hypot(pt.x - prevPt.x, pt.y - prevPt.y);
				prevPt = pt;
			});
			distParcourueAvantChoc += Math.hypot(ghostX - prevPt.x, ghostY - prevPt.y);
		}

		// Énergie maximale disponible selon la force choisie, diminuée du trajet et des rebonds
		const budgetInitialForce = 200 + (Math.pow(forceObj > 0 ? forceObj : 5, 1.65) * 96);
		const coeffRebondsAvantChoc = Math.pow(0.82, pointsRebondsSuccessifs.length);
		const ratioEnergieRestanteAuChoc = pointsRebondsSuccessifs.length > 0
			? Math.max(0.05, Math.min(1, ((budgetInitialForce * coeffRebondsAvantChoc) - distParcourueAvantChoc) / budgetInitialForce))
			: 1.0;

		const ratioImpact = (pctCalcule !== null) ? Math.max(0, Math.min(1, pctCalcule / 100)) : 1;
		const facteurTransfert = Math.pow(ratioImpact, 1.15) * 0.95 * ratioEnergieRestanteAuChoc;
		const energieInitialeObjet = Math.round(900 * multiplicateurForce * facteurTransfert);



		const pochesActiveesParGhost = new Map();
		const trajectoiresCascade = [];

		// 1. Inventaire de toutes les billes visibles (y compris la blanche à sa position d'impact)
		const toutesLesBillesTable = [];
		let cibleBallId = null;

		if (Array.isArray(activeBalls)) {
			activeBalls.forEach(ball => {
				if (ball.style.display !== 'none') {
					const bId = ball.getAttribute('data-id');
					const bx = (parseFloat(ball.style.left) || 0) + rayon;
					const by = (parseFloat(ball.style.top) || 0) + rayon;
					const estCible = Math.hypot(bx - cibleCentre.x, by - cibleCentre.y) < 2;
					const estBlanche = bId === '0';

					if (estCible) cibleBallId = bId;

					if (!estBlanche) {
						toutesLesBillesTable.push({
							id: bId,
							x: bx,
							y: by,
							couleur: ball.style.backgroundColor || '#ffffff',
							empochee: false
						});
					}
				}
			});
		}

		// Ajoute la bille blanche à sa position d'impact (Ghost) pour permettre les retours sur stop-shot
		if (blancheCentre) {
			toutesLesBillesTable.push({
				id: '0',
				x: ghostX,
				y: ghostY,
				couleur: '#ffffff',
				empochee: false
			});
		}

		// 2. Trajectoire dynamique de la bille blanche (Courbe + Force + Finesse)
		const panneauEffet = window.dessinsSauvegardes.find(d => d.estEffetBlanche);
		const pointEffetActif = panneauEffet ? (panneauEffet.pointEffet || 0) : (window.indexPointEffetCourant || 0);
		const forceEffetActif = (panneauEffet ? (panneauEffet.force ?? 10) : (window.niveauForceCourant || 10)) / 2;

		const typeVertical = [1, 5, 6].includes(pointEffetActif) ? 1 : ([2, 7, 8].includes(pointEffetActif) ? -1 : 0);
		const typeLateral = [3, 5, 7].includes(pointEffetActif) ? 1 : ([4, 6, 8].includes(pointEffetActif) ? -1 : 0);

		const masquerTangente = Boolean(donneeFigee && donneeFigee.masquerTangente);
		let afficherDeviation = !estCoupImpossible && !masquerTangente;

		let angleDeviation = angleImpact + Math.PI / 2;
		let estTrajectoireCourbe = false;

		const multiplicateurForceBlanche = forceEffetActif > 0 ? Math.pow(forceEffetActif / 5, 3.0) : 1;
		const ratioImpactBlanche = (pctCalcule !== null) ? (pctCalcule / 100) : 0.5;
		const facteurConservationBlanche = 1.0 + (1.2 * (1 - ratioImpactBlanche));
				const LONGUEUR_TANGENTE_BLANCHE = Math.round(
			180 * multiplicateurForceBlanche * facteurConservationBlanche * ratioEnergieRestanteAuChoc
		);


		let angleTangenteNaturelle = angleDeviation;

		if (blancheCentre && afficherDeviation) {
			const angleArrivee = Math.atan2(ghostY - pointDepartTir.y, ghostX - pointDepartTir.x);

			const diff = Math.sin(angleArrivee - angleImpact);
			const sensRotation = diff >= 0 ? 1 : -1;
			const estPlein = (Math.cos(angleArrivee - angleImpact) > 0 && Math.abs(diff) <= seuilPleinRadian);

			angleTangenteNaturelle = angleImpact + (sensRotation * Math.PI / 2);

					if (estPlein) {
				estTrajectoireCourbe = false;
				if (typeVertical === 1 && forceEffetActif > 0) {
					angleDeviation = angleArrivee;
				} else if (typeVertical === -1 && forceEffetActif > 0) {
					angleDeviation = angleArrivee + Math.PI;
				} else {
					afficherDeviation = false;
				}
			} else {

				const ratioFinesse = Math.max(0.2, (pctCalcule !== null ? pctCalcule : 50) / 100);
				const amplitudeRadian = ((forceEffetActif / 10) * (Math.PI / 3.2)) * ratioFinesse;

				if (typeVertical === 1 && forceEffetActif > 0) {
					angleDeviation = angleTangenteNaturelle - (sensRotation * amplitudeRadian);
					estTrajectoireCourbe = true;
				} else if (typeVertical === -1 && forceEffetActif > 0) {
					angleDeviation = angleTangenteNaturelle + (sensRotation * amplitudeRadian * 1.15);
					estTrajectoireCourbe = true;
				} else {
					angleDeviation = angleTangenteNaturelle;
				}
			}
		}

let longueurTangenteActive = LONGUEUR_TANGENTE_BLANCHE;
if (donneeFigee && donneeFigee.angleTangenteManuel !== undefined && donneeFigee.angleTangenteManuel !== null) {
	angleDeviation = donneeFigee.angleTangenteManuel;
	afficherDeviation = true;
	estTrajectoireCourbe = false;
	if (donneeFigee.longueurTangenteManuelle) {
		longueurTangenteActive = donneeFigee.longueurTangenteManuelle;
	}
}

		if (afficherDeviation) {
		const maxSegmentsTangente = (donneeFigee && donneeFigee.longueurTangenteManuelle)
	? 15
	: (forceEffetActif >= 8 ? 6 : (forceEffetActif >= 6 ? 4 : 3));


			const margeTangente = 6;
			const rayonCapturePoche = 26;

			const segments = [];
			segmentsTangentePourAnim = segments;
			let curX = ghostX;
			let curY = ghostY;
			let curAngle = angleDeviation;
			let distRestante = longueurTangenteActive;

			let billesDejaToucheesTangente = new Set(['0']);
			if (cibleBallId) billesDejaToucheesTangente.add(cibleBallId);

			for (let r = 0; r < maxSegmentsTangente && distRestante > 2; r++) {
				const cos = Math.cos(curAngle);
				const sin = Math.sin(curAngle);

				const finSeg = limiterAuTapis(curX, curY, curAngle, distRestante, false, margeTangente);
				let distEvenementT = finSeg.longueur;
				let typeEvenementT = (finSeg.longueur < distRestante - 0.5) ? 'bande' : 'fin';
				let billeCollisionT = null;

				let pocheScratch = null;
				pochesTapis.forEach(poche => {
					const estPocheCentrale = (poche.id === 'tc' || poche.id === 'bc');
					if (estPocheCentrale && Math.abs(sin) < 0.26) return;

					const dx = poche.x - curX;
					const dy = poche.y - curY;
					const proj = dx * cos + dy * sin;

					if (proj > 4 && proj <= distEvenementT + 16) {
						const distPerp = Math.abs(dx * sin - dy * cos);
						const rayonCapture = estPocheCentrale ? 16 : rayonCapturePoche;

						if (distPerp <= rayonCapture) {
	distEvenementT = Math.max(0, proj); // Avance jusqu'au centre de la poche
	typeEvenementT = 'poche';
	pocheScratch = poche;
}

					}
				});

				toutesLesBillesTable.forEach(autre => {
					if (billesDejaToucheesTangente.has(autre.id) || autre.empochee) return;
					const dx = autre.x - curX;
					const dy = autre.y - curY;
					const proj = dx * cos + dy * sin;

					if (proj > 0) {
						const distPerpSq = (dx * dx + dy * dy) - (proj * proj);
						const diametreSq = distanceContact * distanceContact;

						if (distPerpSq < diametreSq - 0.5) {
							const distImpact = proj - Math.sqrt(Math.max(0, diametreSq - distPerpSq));
							if (distImpact >= 0 && distImpact < distEvenementT) {
								distEvenementT = distImpact;
								typeEvenementT = 'bille';
								billeCollisionT = autre;
								pocheScratch = null;
							}
						}
					}
				});

				if (distEvenementT <= 0.5 && typeEvenementT !== 'bille') break;

				const nextX = curX + cos * distEvenementT;
				const nextY = curY + sin * distEvenementT;

				segments.push({
					x1: curX,
					y1: curY,
					x2: nextX,
					y2: nextY,
					longueur: distEvenementT
				});

				distRestante -= distEvenementT;

				if (typeEvenementT === 'poche') {
					if (pocheScratch && !estCoupImpossible && !pochesActiveesParGhost.has(pocheScratch.id)) {
						pochesActiveesParGhost.set(pocheScratch.id, '#ffffff');
					}
					const entryBlanche = toutesLesBillesTable.find(b => b.id === '0');
					if (entryBlanche) entryBlanche.empochee = true;
					break;
				}
				if (typeEvenementT === 'fin') {
					break;
				} else if (typeEvenementT === 'bille' && billeCollisionT) {
					billesDejaToucheesTangente.add(billeCollisionT.id);

					const angleEjectionBilleT = Math.atan2(billeCollisionT.y - nextY, billeCollisionT.x - nextX);
					const angleCoupeT = Math.atan2(Math.sin(angleEjectionBilleT - curAngle), Math.cos(angleEjectionBilleT - curAngle));
					const cosCoupeT = Math.max(0, Math.cos(angleCoupeT));
					const ratioTransmisT = cosCoupeT * cosCoupeT;
					const energieTransmiseT = distRestante * 0.90 * ratioTransmisT;

					ctx.save();
					ctx.beginPath();
					ctx.arc(nextX, nextY, rayon, 0, 2 * Math.PI);
					ctx.setLineDash([3, 3]);
					ctx.lineWidth = 1.2;
					ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
					ctx.stroke();
					ctx.restore();

					const distBlancheApresChoc = segments.reduce((acc, s) => acc + s.longueur, 0);

					simulerCascadeBille({
						startX: billeCollisionT.x,
						startY: billeCollisionT.y,
						angle: angleEjectionBilleT,
						energiePx: energieTransmiseT,
						couleur: billeCollisionT.couleur,
						ballId: billeCollisionT.id,
						parentBallId: '0',
						parentSegIndex: segments.length - 1,
						tDepartRatio: distBlancheApresChoc,
						declencheurBlanche: true,
						profondeur: 1
					});

					const diffSensT = Math.sin(curAngle - angleEjectionBilleT);
					if (Math.abs(diffSensT) <= seuilPleinRadian) {
						break;
					}
					const sensTangenteT = diffSensT >= 0 ? 1 : -1;
					curAngle = angleEjectionBilleT + (sensTangenteT * Math.PI / 2);
					curX = nextX;
					curY = nextY;
					distRestante = Math.min(distRestante * 0.90 * (1 - ratioTransmisT), LONGUEUR_TANGENTE_BLANCHE);

								} else if (typeEvenementT === 'bande') {
					const toucheGaucheOuDroite = (cos < 0 && nextX <= minX - margeTangente + 0.5) || (cos > 0 && nextX >= maxX + margeTangente - 0.5);
					const toucheHorizontale = (sin < 0 && nextY <= minY - margeTangente + 0.5) || (sin > 0 && nextY >= maxY + margeTangente - 0.5);

					const angleEffetBande = typeLateral * (forceEffetActif / 10) * 0.24;

					// NOUVEAU : Utilise l'angle manuel enregistré pour le segment (r + 1) s'il existe
					if (donneeFigee && Array.isArray(donneeFigee.anglesTangenteManuels) && donneeFigee.anglesTangenteManuels[r + 1] !== undefined) {
						curAngle = donneeFigee.anglesTangenteManuels[r + 1];
					} else if (toucheGaucheOuDroite) {
						curAngle = Math.PI - curAngle + angleEffetBande;
					} else if (toucheHorizontale) {
						curAngle = -curAngle + angleEffetBande;
					} else {
						break;
					}

					curX = nextX;
					curY = nextY;
				}

			}

				if (segments.length > 0) {
				const couleurBase = "#ffffff";
				const estPleinCourbe = (pctCalcule !== null && pctCalcule >= 99);

				const appliquerCourbe = (!estPleinCourbe && estTrajectoireCourbe && segments[0].longueur > 20);

				// 1. Géométrie unique partagée entre le dessin et l'animation
				const pointsGeometrieTangente = [{ x: segments[0].x1, y: segments[0].y1 }];
				const rebondsTangenteSet = new Set();
				const mapSegVersIndexReel = new Map();

				segments.forEach((seg, idx) => {
					if (idx === 0 && appliquerCourbe) {
						const distControle = seg.longueur * 0.45;
						const ctrlX = seg.x1 + Math.cos(angleTangenteNaturelle) * distControle;
						const ctrlY = seg.y1 + Math.sin(angleTangenteNaturelle) * distControle;
						const steps = 16;

						for (let step = 1; step <= steps; step++) {
							const t = step / steps;
							const invT = 1 - t;
							const bx = invT * invT * seg.x1 + 2 * invT * t * ctrlX + t * t * seg.x2;
							const by = invT * invT * seg.y1 + 2 * invT * t * ctrlY + t * t * seg.y2;

							if (step === steps && idx < segments.length - 1) {
								rebondsTangenteSet.add(pointsGeometrieTangente.length);
							}
							pointsGeometrieTangente.push({ x: bx, y: by });
						}
					} else {
						if (idx < segments.length - 1) {
							rebondsTangenteSet.add(pointsGeometrieTangente.length);
						}
						pointsGeometrieTangente.push({ x: seg.x2, y: seg.y2 });
					}
					mapSegVersIndexReel.set(idx, pointsGeometrieTangente.length - 1);
				});

				segments._pointsReels = pointsGeometrieTangente;
				segments._rebondsReels = rebondsTangenteSet;
				segments._mapSegIndex = mapSegVersIndexReel;

				// 2. Dessin continu avec dégradé et pointe de flèche alignée
				let distTotaleReelle = 0;
				const distsMicro = [];
				for (let i = 0; i < pointsGeometrieTangente.length - 1; i++) {
					const d = Math.hypot(
						pointsGeometrieTangente[i + 1].x - pointsGeometrieTangente[i].x,
						pointsGeometrieTangente[i + 1].y - pointsGeometrieTangente[i].y
					);
					distsMicro.push(d);
					distTotaleReelle += d;
				}

				if (distTotaleReelle > 0.5) {
					let distParcourue = 0;
					const indexFinPremierSeg = mapSegVersIndexReel.get(0);

					for (let i = 0; i < pointsGeometrieTangente.length - 1; i++) {
						const pA = pointsGeometrieTangente[i];
						const pB = pointsGeometrieTangente[i + 1];
						const d = distsMicro[i];
						if (d <= 0.05) continue;

						const opDebut = 1 - (distParcourue / distTotaleReelle) * 0.75;
						const opFin = 1 - ((distParcourue + d) / distTotaleReelle) * 0.75;

						ctx.save();
						ctx.beginPath();
						ctx.setLineDash(i >= indexFinPremierSeg ? [5, 5] : []);
						ctx.lineWidth = 2.5;
						ctx.lineCap = "round";

						const grad = ctx.createLinearGradient(pA.x, pA.y, pB.x, pB.y);
						grad.addColorStop(0, couleurAvecOpacite(couleurBase, opDebut));
						grad.addColorStop(1, couleurAvecOpacite(couleurBase, opFin));

						ctx.strokeStyle = grad;
						ctx.moveTo(pA.x, pA.y);
						ctx.lineTo(pB.x, pB.y);
						ctx.stroke();

						if (i === pointsGeometrieTangente.length - 2) {
							dessinerPointeFleche(pA.x, pA.y, pB.x, pB.y, couleurAvecOpacite(couleurBase, opFin));
						}
						ctx.restore();

						distParcourue += d;
					}
				}
			}
		}


		// 3. Met à jour la position d'arrêt réelle de la bille blanche après sa tangente
		if (segmentsTangentePourAnim && segmentsTangentePourAnim.length > 0) {
			const dernierSeg = segmentsTangentePourAnim[segmentsTangentePourAnim.length - 1];
			const entryBlanche = toutesLesBillesTable.find(b => b.id === '0');
			if (entryBlanche) {
				entryBlanche.x = dernierSeg.x2;
				entryBlanche.y = dernierSeg.y2;
			}
		}
		// 4. Moteur récursif de simulation des multi-collisions
		function simulerCascadeBille(params) {
			const { startX, startY, angle, energiePx, couleur, ballId, tDepartRatio, declencheurBlanche = false, profondeur } = params;
			if (profondeur > 5 || energiePx < 10 || estCoupImpossible) return;

			const objTrajCourant = {
				ballId,
				parentBallId: params.parentBallId ?? null,
				parentTrajRef: params.parentTrajRef ?? null,
				parentSegIndex: params.parentSegIndex ?? -1,
				points: [],
				rebonds: [],
				distanceAvantDepart: tDepartRatio,
				declencheurBlanche: Boolean(declencheurBlanche),
				empochee: false,
				profondeur
			};

			let curX = startX;
			let curY = startY;
			let curAngle = angle;
			let distRestante = energiePx;
			let distParcourueDepuisDepart = 0;

			const segments = [];
			const rebondsIndices = [];
			const margeBande = 6;
			const rayonCapturePoche = 26;
			const maxSteps = (profondeur === 0 && donneeFigee && donneeFigee.longueurObjetManuelle) ? 15 : 6;

			let derniereBilleToucheeId = (profondeur === 0) ? '0' : null;

			for (let step = 0; step < maxSteps && distRestante > 4; step++) {
				const cos = Math.cos(curAngle);
				const sin = Math.sin(curAngle);

				const finBande = limiterAuTapis(curX, curY, curAngle, distRestante, false, margeBande);
				let distEvenement = finBande.longueur;
				let typeEvenement = (finBande.longueur < distRestante - 0.5) ? 'bande' : 'fin';
				let billeCollision = null;
				let pocheCiblee = null;

				// A. Détection des poches
				pochesTapis.forEach(poche => {
					const estPocheCentrale = (poche.id === 'tc' || poche.id === 'bc');
					if (estPocheCentrale && Math.abs(sin) < 0.26) return;

					const dx = poche.x - curX;
					const dy = poche.y - curY;
					const proj = dx * cos + dy * sin;

					if (proj > 4 && proj <= distEvenement + 16) {
						const distPerp = Math.abs(dx * sin - dy * cos);
						const rayonCapture = estPocheCentrale ? 16 : rayonCapturePoche;
						if (distPerp <= rayonCapture) {
	distEvenement = Math.max(0, proj); // Avance jusqu'au centre de la poche
	typeEvenement = 'poche';
	pocheCiblee = poche;
}

					}
				});

				// B. Détection de collision avec toutes les autres billes du tapis
				toutesLesBillesTable.forEach(autre => {
					if (autre.id === ballId || autre.id === derniereBilleToucheeId || autre.empochee) return;

					const dx = autre.x - curX;
					const dy = autre.y - curY;
					const proj = dx * cos + dy * sin;

					if (proj > 0) {
						const distPerpSq = (dx * dx + dy * dy) - (proj * proj);
						const diametreSq = distanceContact * distanceContact;

						if (distPerpSq < diametreSq - 0.5) {
							const distImpact = proj - Math.sqrt(Math.max(0, diametreSq - distPerpSq));
							if (distImpact >= 0 && distImpact < distEvenement) {
								distEvenement = distImpact;
								typeEvenement = 'bille';
								billeCollision = autre;
								pocheCiblee = null;
							}
						}
					}
				});

				if (distEvenement <= 0.5 && typeEvenement !== 'bille') break;

				const nextX = curX + cos * distEvenement;
				const nextY = curY + sin * distEvenement;

				segments.push({ x1: curX, y1: curY, x2: nextX, y2: nextY, longueur: distEvenement });
				distRestante -= distEvenement;
				distParcourueDepuisDepart += distEvenement;
				if (typeEvenement === 'poche') {
					if (pocheCiblee && !pochesActiveesParGhost.has(pocheCiblee.id)) {
						pochesActiveesParGhost.set(pocheCiblee.id, couleur);
					}
					const bActuelle = toutesLesBillesTable.find(b => b.id === ballId);
					if (bActuelle) bActuelle.empochee = true;
					break;
				} else if (typeEvenement === 'fin') {
					break;
				} else if (typeEvenement === 'bille' && billeCollision) {
					derniereBilleToucheeId = billeCollision.id;

					const angleEjection = Math.atan2(billeCollision.y - nextY, billeCollision.x - nextX);
					const angleCoupe = Math.atan2(Math.sin(angleEjection - curAngle), Math.cos(angleEjection - curAngle));
					const cosCoupe = Math.max(0, Math.cos(angleCoupe));

					const ratioTransmission = cosCoupe * cosCoupe;
					const rendementChoc = 0.78; // Perte réaliste au choc + mise en roulement sur le tapis
					const energieTransmise = distRestante * rendementChoc * ratioTransmission;
					const energieConservee = distRestante * rendementChoc * (1 - ratioTransmission);


					ctx.save();
					ctx.beginPath();
					ctx.arc(nextX, nextY, rayon, 0, 2 * Math.PI);
					ctx.setLineDash([3, 3]);
					ctx.lineWidth = 1.2;
					ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
					ctx.stroke();
					ctx.restore();

					const diffSens = Math.sin(curAngle - angleEjection);
					const bActuelle = toutesLesBillesTable.find(b => b.id === ballId);
					if (bActuelle) {
						if (Math.abs(diffSens) <= seuilPleinRadian) {
							bActuelle.x = nextX;
							bActuelle.y = nextY;
						} else {
							const sensTangente = diffSens >= 0 ? 1 : -1;
							const angleTangente = angleEjection + (sensTangente * Math.PI / 2);
							const distTangenteEstimee = Math.min(energieConservee, 140);
							const finTangente = limiterAuTapis(nextX, nextY, angleTangente, distTangenteEstimee, false, margeBande);
							bActuelle.x = finTangente.x;
							bActuelle.y = finTangente.y;
						}
					}

					simulerCascadeBille({
						startX: billeCollision.x,
						startY: billeCollision.y,
						angle: angleEjection,
						energiePx: energieTransmise,
						couleur: billeCollision.couleur,
						ballId: billeCollision.id,
						parentBallId: ballId,
						parentTrajRef: objTrajCourant,
						parentSegIndex: segments.length - 1,
						tDepartRatio: tDepartRatio + distParcourueDepuisDepart,
						declencheurBlanche: Boolean(params.declencheurBlanche),
						profondeur: profondeur + 1
					});

					if (Math.abs(diffSens) <= seuilPleinRadian) break;

					const sensTangente = diffSens >= 0 ? 1 : -1;
					curAngle = angleEjection + (sensTangente * Math.PI / 2);
					curX = nextX;
					curY = nextY;
					distRestante = Math.min(energieConservee, 140);

				} else if (typeEvenement === 'bande') {
					derniereBilleToucheeId = null;
					rebondsIndices.push(segments.length);
					const toucheVerticale = (cos < 0 && nextX <= minX - margeBande + 0.5) || (cos > 0 && nextX >= maxX + margeBande - 0.5);
					const toucheHorizontale = (sin < 0 && nextY <= minY - margeBande + 0.5) || (sin > 0 && nextY >= maxY + margeBande - 0.5);

					// NOUVEAU : Utilise l'angle manuel enregistré pour ce segment de la 1ère bille objet
					const segSuivantIdx = segments.length;
					if (profondeur === 0 && donneeFigee && Array.isArray(donneeFigee.anglesObjetManuels) && donneeFigee.anglesObjetManuels[segSuivantIdx] !== undefined) {
						curAngle = donneeFigee.anglesObjetManuels[segSuivantIdx];
					} else if (toucheVerticale) {
						curAngle = Math.PI - curAngle;
					} else if (toucheHorizontale) {
						curAngle = -curAngle;
					} else {
						break;
					}

					curX = nextX;
					curY = nextY;
					distRestante *= 0.75;
				}

			}

			if (segments.length > 0) {
				tracerTrajectoireDegradee(segments, couleur, true, true, 0.25);

				const ptsAnim = [{ x: segments[0].x1, y: segments[0].y1 }];
				segments.forEach(s => ptsAnim.push({ x: s.x2, y: s.y2 }));

				const bActuelle = toutesLesBillesTable.find(b => b.id === ballId);
				if (bActuelle && !bActuelle.empochee) {
					bActuelle.x = ptsAnim[ptsAnim.length - 1].x;
					bActuelle.y = ptsAnim[ptsAnim.length - 1].y;
				}

				objTrajCourant.points = ptsAnim;
				objTrajCourant.rebonds = rebondsIndices;
				objTrajCourant.empochee = Boolean(bActuelle && bActuelle.empochee);
				trajectoiresCascade.push(objTrajCourant);
			}
		}

							// Lancement initial sur la 1ère bille cible
		if (cibleBallId) {
			const angleDepartObjet = (donneeFigee && donneeFigee.angleObjetManuel !== undefined && donneeFigee.angleObjetManuel !== null)
				? donneeFigee.angleObjetManuel
				: angleImpact;

			const energieDepartObjet = (donneeFigee && donneeFigee.longueurObjetManuelle)
				? donneeFigee.longueurObjetManuelle
				: energieInitialeObjet;

			simulerCascadeBille({
				startX: cibleCentre.x,
				startY: cibleCentre.y,
				angle: angleDepartObjet,
				energiePx: energieDepartObjet,
				couleur: couleurCible,
				ballId: cibleBallId,
				tDepartRatio: 0,
				profondeur: 0
			});
		}


		collisionsSecondairesPourAnim = trajectoiresCascade;


		// --- MISE À JOUR VISUELLE DES INDICATEURS DE POCHES ---
		pochesTapis.forEach(poche => {
			const elPoche = document.querySelector(`.pocket.${poche.id}`);
			if (!elPoche) return;

			if (pochesActiveesParGhost.has(poche.id)) {
				elPoche.style.setProperty('--pocket-color', pochesActiveesParGhost.get(poche.id));
				elPoche.dataset.ghostAutoPocket = "true";
			} else if (elPoche.dataset.ghostAutoPocket === "true") {
				elPoche.style.removeProperty('--pocket-color');
				delete elPoche.dataset.ghostAutoPocket;
			}
		});
	}

	
	
	
	

		// 4. Dessin de la Bille Fantôme (Cercle si contact bille, Flèche courte pointillée en dégradé si tir dans le vide)
	ctx.save();
	if (cibleCentre) {
		ctx.beginPath();
		ctx.arc(ghostX, ghostY, rayon, 0, 2 * Math.PI);
		ctx.fillStyle = estCoupImpossible ? "rgba(231, 76, 60, 0.25)" : "rgba(255, 255, 255, 0.18)";
		ctx.fill();

		ctx.lineWidth = 2;
		ctx.strokeStyle = estCoupImpossible ? "#e74c3c" : "#ffffff";
		ctx.setLineDash([3, 3]);
		ctx.stroke();

		ctx.beginPath();
		ctx.setLineDash([]);
		ctx.arc(ghostX, ghostY, 2, 0, 2 * Math.PI);
		ctx.fillStyle = estCoupImpossible ? "#e74c3c" : "#ffffff";
		ctx.fill();
	} else {
		const origineDir = pointsRebondsSuccessifs.length > 0
			? pointsRebondsSuccessifs[pointsRebondsSuccessifs.length - 1]
			: blancheCentre;

		const angleDir = origineDir
			? Math.atan2(ghostY - origineDir.y, ghostX - origineDir.x)
			: 0;

		const cos = Math.cos(angleDir);
		const sin = Math.sin(angleDir);

		// Centre la flèche (26 px au total : 13 px avant ghostX/Y, 13 px après)
		const demiLongueur = 7;
		const debutX = ghostX - cos * demiLongueur;
		const debutY = ghostY - sin * demiLongueur;
		const finLimitee = limiterAuTapis(ghostX, ghostY, angleDir, demiLongueur, false, 0);

		const gradFleche = ctx.createLinearGradient(debutX, debutY, finLimitee.x, finLimitee.y);
		gradFleche.addColorStop(0, "rgba(255, 255, 255, 0.90)");
		gradFleche.addColorStop(0.55, "rgba(255, 255, 255, 0.35)");
		gradFleche.addColorStop(1, "rgba(255, 255, 255, 0.08)");

		ctx.beginPath();
		ctx.setLineDash([3, 4]);
		ctx.lineWidth = 2;
		ctx.lineCap = "round";
		ctx.strokeStyle = gradFleche;
		ctx.moveTo(debutX, debutY);
		ctx.lineTo(finLimitee.x, finLimitee.y);
		ctx.stroke();

		dessinerPointeFleche(debutX, debutY, finLimitee.x, finLimitee.y,  "#ffffff");
	}
 
	
	ctx.restore();





		// 4 bis. Fil de précision (Bras de levier) et repères visuels d'angle verrouillé
	if (donneeFigee && donneeFigee.enDeplacement && donneeFigee.curseurLevier && donneeFigee._modeEditionLigne !== 'move-rebond-ghost') {

		ctx.save();

		// 1. Anneau central lumineux sur le Ghost indiquant le verrouillage d'angle
		ctx.beginPath();
		ctx.setLineDash([]);
		ctx.arc(ghostX, ghostY, 5, 0, 2 * Math.PI);
		ctx.fillStyle = "rgba(56, 189, 248, 0.35)";
		ctx.fill();
		ctx.lineWidth = 1.5;
		ctx.strokeStyle = "#38bdf8";
		ctx.stroke();

		// 2. Orbite de rotation en pointillés autour de la bille cible
		if (cibleCentre) {
			ctx.beginPath();
			ctx.setLineDash([2, 4]);
			ctx.arc(cibleCentre.x, cibleCentre.y, distanceContact, 0, 2 * Math.PI);
			ctx.lineWidth = 1;
			ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
			ctx.stroke();
		}

		// 3. Fil de précision (levier) et poignée sous le curseur/doigt
		const distLevier = Math.hypot(donneeFigee.curseurLevier.x - ghostX, donneeFigee.curseurLevier.y - ghostY);
		if (distLevier > 12) {
			ctx.beginPath();
			ctx.setLineDash([3, 3]);
			ctx.strokeStyle = "#38bdf8";
			ctx.lineWidth = 1.8;
			ctx.moveTo(ghostX, ghostY);
			ctx.lineTo(donneeFigee.curseurLevier.x, donneeFigee.curseurLevier.y);
			ctx.stroke();

			ctx.beginPath();
			ctx.setLineDash([]);
			ctx.arc(donneeFigee.curseurLevier.x, donneeFigee.curseurLevier.y, 4.5, 0, 2 * Math.PI);
			ctx.fillStyle = "#38bdf8";
			ctx.fill();
			ctx.lineWidth = 1.5;
			ctx.strokeStyle = "#ffffff";
			ctx.stroke();
		}

		ctx.restore();
	}





		// 5. Affichage du badge de pourcentage d'impact
	const maintenant = Date.now();
	const estApercuEnDirect = !donneeFigee || donneeFigee.enDeplacement;
	const badgeEncoreVisible = estApercuEnDirect || (donneeFigee.expireBadgeLe && maintenant < donneeFigee.expireBadgeLe);

	if (texteBadgeImpact && badgeEncoreVisible) {
		ctx.save();

		if (!estApercuEnDirect && donneeFigee.expireBadgeLe) {
			const tempsRestant = donneeFigee.expireBadgeLe - maintenant;
			if (tempsRestant < 400) ctx.globalAlpha = Math.max(0, tempsRestant / 400);

			// Si la date d'expiration a changé (nouveau clic), on annule l'ancien timer
			if (donneeFigee._timerFonduBadge && donneeFigee._cibleTimerBadge !== donneeFigee.expireBadgeLe) {
				clearTimeout(donneeFigee._timerFonduBadge);
				donneeFigee._timerFonduBadge = null;
			}

			// Planifie le rafraîchissement jusqu'à la disparition complète du badge
			if (!donneeFigee._timerFonduBadge) {
				donneeFigee._cibleTimerBadge = donneeFigee.expireBadgeLe;
				const delaiAvantFondu = Math.max(16, tempsRestant - 400);
				donneeFigee._timerFonduBadge = setTimeout(() => {
					donneeFigee._timerFonduBadge = null;
					const animerDisparition = () => {
						if (typeof window.redessinerToutesLesLignes === "function") {
							window.redessinerToutesLesLignes();
						}
						if (donneeFigee.expireBadgeLe && Date.now() < donneeFigee.expireBadgeLe + 50) {
							requestAnimationFrame(animerDisparition);
						}
					};
					requestAnimationFrame(animerDisparition);
				}, delaiAvantFondu);
			}
		}


		ctx.setLineDash([]);
		ctx.font = "bold 16px system-ui, -apple-system, sans-serif";
		const largeurTexte = ctx.measureText(texteBadgeImpact).width;

		const padX = 14;
		const hauteurBadge = 32;
		const largeurBadge = largeurTexte + padX * 2;
		const ecartementVertical = 38;

		let badgeY = ghostY - rayon - hauteurBadge - ecartementVertical;
		if (badgeY < 24) badgeY = ghostY + rayon + ecartementVertical;

		let badgeX = ghostX - largeurBadge / 2;
		badgeX = Math.max(24, Math.min(792 - 24 - largeurBadge, badgeX));

		ctx.beginPath();
		ctx.roundRect(badgeX, badgeY, largeurBadge, hauteurBadge, 8);
		ctx.fillStyle = estCoupImpossible ? "rgba(180, 35, 24, 0.96)" : "rgba(11, 15, 23, 0.95)";
		ctx.fill();
		ctx.strokeStyle = estCoupImpossible ? "rgba(255, 255, 255, 0.5)" : "rgba(255, 255, 255, 0.3)";
		ctx.lineWidth = 1.5;
		ctx.stroke();

		ctx.fillStyle = "#ffffff";
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.fillText(texteBadgeImpact, badgeX + largeurBadge / 2, badgeY + hauteurBadge / 2 + 1);
		ctx.restore();
	}


	ctx.restore();
	
	// Synchronise la position et l'état de cible du Ghost
	if (donneeFigee) {
		if (Array.isArray(donneeFigee.points)) {
			donneeFigee.points = [{ x: ghostX, y: ghostY }];
		}
		donneeFigee.cibleCentre = cibleCentre;
		donneeFigee.couleurCible = couleurCible;
	}


	// Synchronisation automatique du panneau d'impact lié (Force, Effet, Mouvement)
	if (donneeFigee && donneeFigee.ghostId) {
		const panneauImpact = window.dessinsSauvegardes.find(
			d => d.estPointContact && d.lieAGhostId === donneeFigee.ghostId
		);
		if (panneauImpact) {
			panneauImpact.pourcentage = pctCalcule;
			panneauImpact.cote = coteCalcule;
			if (couleurCible && cibleCentre) {
				panneauImpact.couleur = couleurCible;
			}
		}
	}

		// --- ENREGISTREMENT DES TRAJECTOIRES POUR L'ANIMATION ---
		// --- ENREGISTREMENT DES TRAJECTOIRES POUR L'ANIMATION ---
	if (donneeFigee) {
		const panneauEffetAnim = window.dessinsSauvegardes.find(d => d.estEffetBlanche);
		const forceAnim = panneauEffetAnim ? (panneauEffetAnim.force ?? 10) : (window.niveauForceCourant || 10);

		const cheminBlancheAnim = [];
		const rebondsBlanche = new Set(); // Indices des sommets qui sont des rebonds sur bande
		let blancheEmpocheeAnim = false;
		const mapSegmentVersIndexAnim = new Map(); // Lie chaque segment de tangente à son index réel

		if (blancheCentre) {
			cheminBlancheAnim.push({ x: blancheCentre.x, y: blancheCentre.y });
			pointsRebondsSuccessifs.forEach(pt => {
				rebondsBlanche.add(cheminBlancheAnim.length);
				cheminBlancheAnim.push({ x: pt.x, y: pt.y });
			});
			cheminBlancheAnim.push({ x: ghostX, y: ghostY });


			if (segmentsTangentePourAnim && segmentsTangentePourAnim._pointsReels) {
				const offsetDepart = cheminBlancheAnim.length - 1;
				const ptsReels = segmentsTangentePourAnim._pointsReels;

				for (let k = 1; k < ptsReels.length; k++) {
					if (segmentsTangentePourAnim._rebondsReels.has(k)) {
						rebondsBlanche.add(cheminBlancheAnim.length);
					}
					cheminBlancheAnim.push(ptsReels[k]);
				}

				if (segmentsTangentePourAnim._mapSegIndex) {
					segmentsTangentePourAnim._mapSegIndex.forEach((idxReel, segIdx) => {
						mapSegmentVersIndexAnim.set(segIdx, offsetDepart + idxReel - 1);
					});
				}
			}

			if (segmentsTangentePourAnim && segmentsTangentePourAnim.length > 0) {
				const dernierPtBlanche = cheminBlancheAnim[cheminBlancheAnim.length - 1];
				const estDansPoche = pochesTapis.some(p => Math.hypot(dernierPtBlanche.x - p.x, dernierPtBlanche.y - p.y) <= 28);
				if (estDansPoche) {
					blancheEmpocheeAnim = true;
				}
			}
		}


		// 3. Synchronise l'index exact des billes percutées par la tangente de la blanche
		collisionsSecondairesPourAnim.forEach(traj => {
			if (traj.parentBallId === '0' && mapSegmentVersIndexAnim.has(traj.parentSegIndex)) {
				traj._exactBlancheSegIndex = mapSegmentVersIndexAnim.get(traj.parentSegIndex);
			}
		});

				donneeFigee._animData = {
			cheminBlanche: cheminBlancheAnim,
			rebondsBlanche: Array.from(rebondsBlanche),
			indexImpactBlanche: blancheCentre ? (pointsRebondsSuccessifs.length + 1) : -1,
			trajectoiresCascade: collisionsSecondairesPourAnim,
			blancheEmpochee: blancheEmpocheeAnim,
			force: forceAnim,
			pctImpact: pctCalcule
		};

	}






	return {
		x: ghostX,
		y: ghostY,
		cibleCentre: cibleCentre,
		blancheCentre: blancheCentre,
		couleurCible: couleurCible,
		pctImpact: pctCalcule,
		coteImpact: coteCalcule,
		estCoupImpossible: estCoupImpossible
	};

}







		function configurerStyleDessin(couleur, estPointille, epaisseur = 3) {
		if (couleur) {
			ctx.strokeStyle = couleur;
		} else if (window.billeSelectionneeCourante) {
			ctx.strokeStyle = window.billeSelectionneeCourante.style.backgroundColor;
		} else {
			ctx.strokeStyle = colorSelect ? colorSelect.value : '#ffffff';
		}
		ctx.lineWidth = epaisseur || 3;
		ctx.lineCap = 'round';
		ctx.lineJoin = 'round';

		if (estPointille) {
			const pas = Math.max(4, (epaisseur || 3) * 1.4);
			ctx.setLineDash([pas, pas * 2]);
		} else {
			ctx.setLineDash([]);
		}
	}


	function dessinerEffetsBilleBlanche(x, y, couleur, forceFige, pointIndexFige, estEnZoom = false) {
	ctx.save();
	
	// === CONFIGURATION DU LISSAGE ET SÉCURITÉ ANTI-ALIASING ===
	ctx.imageSmoothingEnabled = true;
	ctx.imageSmoothingQuality = 'high';
	ctx.setLineDash([]); // Lignes pleines et continues obligatoires ici

	const marge = 18;
	ctx.beginPath();
	ctx.rect(marge, marge, ctx.canvas.width - (marge * 2), ctx.canvas.height - (marge * 2));

	const forceActuelle = (forceFige !== undefined) ? forceFige : window.niveauForceCourant;
	const jaugeActive = forceActuelle > 0;

	// === GÉOMÉTRIE DU CADRE RÉDUIT ===
	const largeurCadre = jaugeActive ? 150 : 110;
	const hauteurCadre = 125;
	const demiLargeur = largeurCadre / 2;
	const demiHauteur = hauteurCadre / 2;
	const rayonBille = 36;

	// Alignement sous-pixel pour éliminer le flou sur les tracés de cadres fins
	const adj = (ctx.lineWidth % 2 === 1) ? 0.5 : 0;
	const cadreX = Math.floor(x - demiLargeur) + adj;
	
	// === CORRECTIF CRITIQUE : CENTRAGE VERTICAL PARFAIT SUR L'AXE Y ===
	const cadreY = Math.floor(y - demiHauteur) + adj; // Cadre calé précisément autour du centre y
	const arrondiCoins = 12;

	ctx.beginPath();
	ctx.roundRect(cadreX, cadreY, largeurCadre, hauteurCadre, arrondiCoins);
	ctx.fillStyle = "rgba(11, 15, 23, 0.94)";
	ctx.fill();
	ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
	ctx.lineWidth = 1;
	ctx.stroke();

	// === CENTRAGE HORIZONTAL DES ÉLÉMENTS (BILLE ET JAUGE) ===
	let billeX, jaugeX;
	const jaugeWidth = 8;

	if (jaugeActive) {
		// La zone utile (150px) est segmentée pour équilibrer la bille et la jauge
		billeX = Math.floor(cadreX + 48) + adj;
		jaugeX = Math.floor(cadreX + 122 - (jaugeWidth / 2)) + adj;
	} else {
		// Sans jauge, la bille occupe le centre horizontal absolu
		billeX = Math.floor(cadreX + demiLargeur) + adj;
	}
	
	// L'axe Y de la bille correspond maintenant fidèlement au centre Y du pointeur
	const billeY = Math.floor(y) + adj;

	// --- RENDU 3D ULTRA-LISSE DE LA BILLE BLANCHE (Dégradés adoucis) ---
	ctx.save();
	const degre3D = ctx.createRadialGradient(
		billeX - (rayonBille * 0.28), billeY - (rayonBille * 0.28), rayonBille * 0.05,
		billeX, billeY, rayonBille
	);
	degre3D.addColorStop(0, "#ffffff");
	degre3D.addColorStop(0.25, "#fcfdfe");
	degre3D.addColorStop(0.85, "#e4e9f0");
	degre3D.addColorStop(1, "#b9c3d0");

	ctx.beginPath();
	ctx.arc(billeX, billeY, rayonBille, 0, 2 * Math.PI);
	ctx.fillStyle = degre3D;
	ctx.fill();
	
	// Contour fin de la bille pour détacher les bords proprement
	ctx.strokeStyle = "rgba(16, 22, 34, 0.25)";
	ctx.lineWidth = 1;
	ctx.stroke();
	ctx.restore();

	// --- GRILLE DE REPÈRES FINES ET ADOUCIES (Réticule tactique) ---
	ctx.strokeStyle = "rgba(110, 120, 140, 0.25)";
	ctx.lineWidth = 1;
	const cos45 = Math.cos(Math.PI / 4);
	const decalageDiag = rayonBille * cos45;

	ctx.beginPath();
	// Axe vertical
	ctx.moveTo(billeX, billeY - rayonBille);
	ctx.lineTo(billeX, billeY + rayonBille);
	// Axe horizontal
	ctx.moveTo(billeX - rayonBille, billeY);
	ctx.lineTo(billeX + rayonBille, billeY);
	// Diagonale descendante
	ctx.moveTo(billeX - decalageDiag, billeY - decalageDiag);
	ctx.lineTo(billeX + decalageDiag, billeY + decalageDiag);
	// Diagonale montante
	ctx.moveTo(billeX - decalageDiag, billeY + decalageDiag);
	ctx.lineTo(billeX + decalageDiag, billeY - decalageDiag);
	ctx.stroke();

	// --- POINTS D'EFFETS TACTIQUES (Petits boutons de visée contrastés) ---
	const pointActif = (pointIndexFige !== undefined) ? pointIndexFige : (window.indexPointEffetCourant || 0);

	const distanceCentre = 24; 
	const diagPoint = distanceCentre * cos45;
	const pointsEffets = [
		{ dx: 0, dy: 0 },                   // 0 : Centre
		{ dx: 0, dy: -distanceCentre },     // 1 : Haut (Coulé)
		{ dx: 0, dy: distanceCentre },      // 2 : Bas (Rétro)
		{ dx: -distanceCentre, dy: 0 },     // 3 : Gauche
		{ dx: distanceCentre, dy: 0 },      // 4 : Droite
		{ dx: -diagPoint, dy: -diagPoint }, // 5 : Haut-Gauche
		{ dx: diagPoint, dy: -diagPoint },  // 6 : Haut-Droite
		{ dx: -diagPoint, dy: diagPoint },  // 7 : Bas-Gauche
		{ dx: diagPoint, dy: diagPoint }    // 8 : Bas-Droite
	];

				// --- DÉTERMINATION DE LA COULEUR DU POINT ACTIF SELON LA TRAJECTOIRE ---
	let couleurPointActif = "#38bdf8"; // Bleu clair par défaut (Milieu : 0, 3, 4)
	if ([1, 5, 6].includes(pointActif)) {
		couleurPointActif = "#2ecc71"; // Vert (Haut / Coulé : 1, 5, 6)
	} else if ([2, 7, 8].includes(pointActif)) {
		couleurPointActif = "#e74c3c"; // Rouge (Bas / Rétro : 2, 7, 8)
	}


	pointsEffets.forEach((pt, index) => {
		const ptX = billeX + pt.dx;
		const ptY = billeY + pt.dy;
		const estSelectionne = (index === pointActif);
		
		ctx.beginPath();
		// Point actif à 6.5px, repères inactifs réduits à 1.8px
		ctx.arc(ptX, ptY, estSelectionne ? 6.5 : 1.8, 0, 2 * Math.PI);
		
		// Applique la couleur synchronisée avec le tracé de trajectoire
		ctx.fillStyle = estSelectionne ? couleurPointActif : "rgba(100, 116, 139, 0.22)";
		ctx.fill();
		
		// Contour blanc sur le point actif pour le détacher proprement sur la bille blanche
		ctx.strokeStyle = estSelectionne ? "#ffffff" : "rgba(15, 23, 42, 0.12)";
		ctx.lineWidth = estSelectionne ? 1.8 : 0.8;
		ctx.stroke();
	});



		// --- LABELS ET TYPOGRAPHIE SYSTEM-UI ---
	ctx.fillStyle = "rgba(150, 165, 185, 0.85)";
	ctx.font = "600 10px system-ui, -apple-system, sans-serif";
	ctx.textAlign = "center";
	ctx.textBaseline = "bottom";
	ctx.fillText(window.LBL_EFFET_TITRE, billeX, billeY - rayonBille - 8);

	// --- LIBELLÉ DE L'EFFET SOUS LA BILLE BLANCHE ---
	const texteEffet = window.LBL_EFFETS_LISTE[pointActif] || window.LBL_EFFETS_LISTE;

	ctx.fillStyle = couleurPointActif;
	ctx.font = "bold 10px system-ui, -apple-system, sans-serif";
	ctx.textAlign = "center";
	ctx.textBaseline = "top";
	ctx.fillText(texteEffet, billeX, billeY + rayonBille + 8);



		// --- JAUGE DE PUISSANCE COMPACTE (AVEC GRAND ZOOM AU GLISSER) ---
	if (jaugeActive) {
		const facteurZoomH = estEnZoom ? 2.2 : 1.0;
		const jaugeW = estEnZoom ? 18 : jaugeWidth;
		const jaugeXActif = Math.floor(jaugeX - (jaugeW - jaugeWidth) / 2) + adj;
		const demiH = rayonBille * facteurZoomH;
		const jaugeHeight = demiH * 2;

		// Empêche la jauge zoomée de sortir en haut ou en bas du tapis (400px)
		const centreJaugeY = estEnZoom
			? Math.max(demiH + 34, Math.min(400 - demiH - 34, billeY))
			: billeY;

		const hautJaugeY = centreJaugeY - demiH;
		const basJaugeY = centreJaugeY + demiH;
		const hauteurCibleY = Math.floor(basJaugeY - ((forceActuelle / 20) * jaugeHeight)) + adj;

		// Bulle d'arrière-plan flottante de la jauge pendant le zoom
		if (estEnZoom) {
			ctx.save();
			ctx.beginPath();
			ctx.roundRect(jaugeXActif - 20, hautJaugeY - 28, jaugeW + 40, jaugeHeight + 56, 12);
			ctx.fillStyle = "rgba(11, 15, 23, 0.97)";
			ctx.shadowColor = "rgba(0, 0, 0, 0.75)";
			ctx.shadowBlur = 16;
			ctx.fill();
			ctx.strokeStyle = "rgba(56, 189, 248, 0.65)";
			ctx.lineWidth = 1.8;
			ctx.stroke();
			ctx.restore();
		}

		ctx.fillStyle = estEnZoom ? "#ffffff" : "rgba(150, 165, 185, 0.85)";
		ctx.font = estEnZoom ? "bold 12px system-ui, -apple-system, sans-serif" : "600 10px system-ui, -apple-system, sans-serif";
		ctx.textBaseline = "bottom";
		ctx.fillText(window.LBL_EFFET_FORCE, jaugeXActif + (jaugeW / 2), hautJaugeY - 8);

		const grad = ctx.createLinearGradient(jaugeXActif, basJaugeY, jaugeXActif, hautJaugeY);
		grad.addColorStop(0, "#2ecc71");
		grad.addColorStop(0.4, "#f1c40f");
		grad.addColorStop(0.7, "#e67e22");
		grad.addColorStop(1, "#e74c3c");

		ctx.save();
		ctx.beginPath();
		ctx.roundRect(jaugeXActif, hautJaugeY, jaugeW, jaugeHeight, estEnZoom ? 7 : 4);
		ctx.fillStyle = grad;
		ctx.fill();

		// --- GRADUATIONS FINES TOUS LES 5 % (20 paliers) ---
		for (let palier = 1; palier < 20; palier++) {
			const yGrad = Math.floor(basJaugeY - ((palier / 20) * jaugeHeight)) + 0.5;
			const estMilieu = (palier === 10);
			const estDizaine = (palier % 2 === 0);

			ctx.beginPath();
			ctx.strokeStyle = estMilieu
				? "rgba(11, 15, 23, 0.85)"
				: (estDizaine ? "rgba(11, 15, 23, 0.55)" : "rgba(11, 15, 23, 0.28)");
			ctx.lineWidth = estMilieu ? 1.8 : 1;

			if (estMilieu) {
				ctx.moveTo(jaugeXActif, yGrad);
				ctx.lineTo(jaugeXActif + jaugeW, yGrad);
			} else if (estDizaine) {
				ctx.moveTo(jaugeXActif + jaugeW - (estEnZoom ? 7 : 3.5), yGrad);
				ctx.lineTo(jaugeXActif + jaugeW, yGrad);
			} else {
				ctx.moveTo(jaugeXActif + jaugeW - (estEnZoom ? 4 : 2), yGrad);
				ctx.lineTo(jaugeXActif + jaugeW, yGrad);
			}
			ctx.stroke();
		}

		ctx.restore();

		// Curseur flèche indicateur de force
		ctx.fillStyle = "#ffffff";
		ctx.beginPath();
		ctx.moveTo(jaugeXActif - 3, hauteurCibleY);
		ctx.lineTo(jaugeXActif - (estEnZoom ? 11 : 7), hauteurCibleY - (estEnZoom ? 5.5 : 3));
		ctx.lineTo(jaugeXActif - (estEnZoom ? 11 : 7), hauteurCibleY + (estEnZoom ? 5.5 : 3));
		ctx.closePath();
		ctx.fill();

		// Ligne de coupe blanche sur la jauge
		ctx.strokeStyle = "#ffffff";
		ctx.lineWidth = estEnZoom ? 2.2 : 1;
		ctx.beginPath();
		ctx.moveTo(jaugeXActif, hauteurCibleY);
		ctx.lineTo(jaugeXActif + jaugeW, hauteurCibleY);
		ctx.stroke();

		// --- VALEUR NUMÉRIQUE DE LA PUISSANCE ---
		if (estEnZoom) {
			ctx.save();
			const textePct = `${forceActuelle * 5}%`;
			ctx.font = "900 26px system-ui, -apple-system, sans-serif";
			const largeurBadge = Math.max(76, ctx.measureText(textePct).width + 24);
			const hauteurBadge = 42;

			// Positionné à gauche de la jauge zoomée (évite d'être masqué par le doigt)
			let badgeX = jaugeXActif - largeurBadge - 28;
			if (badgeX < 24) {
				badgeX = jaugeXActif + jaugeW + 28;
			}
			const badgeY = Math.max(24, Math.min(400 - hauteurBadge - 24, hauteurCibleY - hauteurBadge / 2));

			ctx.beginPath();
			ctx.roundRect(badgeX, badgeY, largeurBadge, hauteurBadge, 10);
			ctx.fillStyle = "rgba(11, 15, 23, 0.97)";
			ctx.shadowColor = "rgba(0, 0, 0, 0.85)";
			ctx.shadowBlur = 14;
			ctx.fill();

			ctx.lineWidth = 2;
			ctx.strokeStyle = couleursForce[forceActuelle] || "#38bdf8";
			ctx.stroke();

			ctx.shadowBlur = 0;
			ctx.fillStyle = couleursForce[forceActuelle] || "#ffffff";
			ctx.textAlign = "center";
			ctx.textBaseline = "middle";
			ctx.fillText(textePct, badgeX + largeurBadge / 2, badgeY + hauteurBadge / 2 + 1);
			ctx.restore();
		} else {
			ctx.fillStyle = couleursForce[forceActuelle] || "#ffffff";
			ctx.font = "bold 10px system-ui, -apple-system, sans-serif";
			ctx.textBaseline = "top";
			ctx.fillText(`${forceActuelle * 5}%`, jaugeXActif + (jaugeW / 2), basJaugeY + 8);
		}
	}




	ctx.restore();
}


	function dessinerRepereXGras(x, y, couleur, texteFige) {
		ctx.save();

		// --- 1. CONFIGURATION DES BANDES DE SÉCURITÉ ---
		const marge = 18;
		let zoneUtileX = marge;
		let zoneUtileY = marge;
		let zoneUtileLargeur = ctx.canvas.width - (marge * 2);
		let zoneUtileHauteur = ctx.canvas.height - (marge * 2);

		ctx.save();
		ctx.beginPath();
		ctx.rect(zoneUtileX, zoneUtileY, zoneUtileLargeur, zoneUtileHauteur);
		ctx.clip();
		ctx.restore();

		// --- 2. CONFIGURATION DU STYLE ET SÉLECTION DU MODE ---
		const couleurTrace = couleur || (colorSelect ? colorSelect.value : '#ffffff');
		ctx.setLineDash([]);

		// Extraction du texte à afficher (figé pour sauvegarde ou dynamique pour l'aperçu)
		const texteAAfficher = (texteFige !== undefined) ? texteFige : window.repereXTexte;
		const estUnCercle = (texteFige === undefined) ? window.repereXEstUnCercle : (texteFige === null && window.repereXEstUnCercle);

		// --- 3. AIGUILLAGE LOGIQUE NETTOYÉ ---
		if (texteAAfficher) {
			// CAS 1 : Affichage de texte (A-F, 1-6)
			rendreTexteRepere(x, y, texteAAfficher, couleurTrace);
		} else if (estUnCercle) {
			// CAS 2 : Affichage du cercle pointillé (0 pointe)
			rendreCercleRepere(x, y, couleurTrace);
		} else {
			// CAS 3 : Affichage de l'étoile (4 ou 6 branches)
			const branches = (texteFige === undefined) ? window.nombreBranchesRepereX : (window.nombreBranchesRepereX || 4);
			rendreEtoileRepere(x, y, couleurTrace, branches);
		}

		ctx.restore();
	}

	// === SOUS-FONCTIONS DE RENDU SPÉCIALISÉES POUR LE REPÈRE X ===

	function rendreTexteRepere(x, y, texte, couleur) {
		ctx.fillStyle = couleur;
		ctx.font = "bold 24px sans-serif";
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.fillText(texte, x, y);
	}

	function rendreCercleRepere(x, y, couleur) {
		const rayon = 12; // Équivalent à 12px
		ctx.beginPath();
		ctx.arc(x, y, rayon, 0, 2 * Math.PI);
		ctx.closePath();

		// Remplissage du fond avec plus de transparence (Opacité baissée de 0.80 à 0.25)
		ctx.save();
		ctx.globalAlpha = 0.25; // <-- Ajustez cette valeur (ex: 0.10 pour encore plus transparent)
		ctx.fillStyle = couleur;
		ctx.fill();
		ctx.restore();

		// Tracé du contour en pointillés fins serrés (Reste bien visible et net)
		ctx.strokeStyle = couleur;
		ctx.lineWidth = 1.5;
		ctx.setLineDash([2, 2]);
		ctx.stroke();

		ctx.setLineDash([]); // Réinitialisation du style de tracé
	}

	function rendreEtoileRepere(x, y, couleur, branches) {
		ctx.strokeStyle = couleur;
		ctx.lineWidth = 2.5;
		ctx.lineCap = 'round';
		ctx.lineJoin = 'round';

		ctx.beginPath();

		const rayonExterne = 12; // 12px
		const rayonInterne = 5.5;

		for (let i = 0; i < 2 * branches; i++) {
			const rayon = (i % 2 === 0) ? rayonExterne : rayonInterne;
			const angle = (i * Math.PI) / branches - (Math.PI / 2);

			const coordX = x + Math.cos(angle) * rayon;
			const coordY = y + Math.sin(angle) * rayon;

			if (i === 0) {
				ctx.moveTo(coordX, coordY);
			} else {
				ctx.lineTo(coordX, coordY);
			}
		}
		ctx.closePath();

		ctx.globalAlpha = 0.80;
		ctx.fillStyle = couleur;
		ctx.fill();
		ctx.globalAlpha = 1.0;
		ctx.stroke();
	}

		function dessinerPointeFleche(fromX, fromY, toX, toY, couleur, epaisseur = 3) {
		const scale = 1 + ((epaisseur || 3) - 3) * 0.22;
		const arrowLength = 14 * scale;
		const arrowAngle = Math.PI / 6;
		const angle = Math.atan2(toY - fromY, toX - fromX);

		const offset = 4 + ((epaisseur || 3) - 3) * 0.6;
		const tipX = toX + offset * Math.cos(angle);
		const tipY = toY + offset * Math.sin(angle);

		ctx.save();
		ctx.setLineDash([]);
		ctx.fillStyle = couleur || (colorSelect ? colorSelect.value : '#ffffff');

		ctx.beginPath();
		ctx.moveTo(tipX, tipY);
		ctx.lineTo(
			tipX - arrowLength * Math.cos(angle - arrowAngle),
			tipY - arrowLength * Math.sin(angle - arrowAngle)
		);
		ctx.lineTo(
			tipX - arrowLength * Math.cos(angle + arrowAngle),
			tipY - arrowLength * Math.sin(angle + arrowAngle)
		);
		ctx.closePath();
		ctx.fill();
		ctx.restore();
	}


	function dessinerCible(x, y, couleur) {
	ctx.save();

	// === FORCE LE LISSAGE ET LES LIGNES PLEINES POUR LA CIBLE ===
	ctx.setLineDash([]);
	ctx.imageSmoothingEnabled = true;
	ctx.imageSmoothingQuality = 'high';

	// --- 1. DÉFINITION DES BANDES DE SÉCURITÉ ---
	let bandeGauche = 18;
	let bandeDroite = 18;
	let bandeHaut = 18;
	let bandeBas = 18;

	// --- 2. CRÉATION DE LA ZONE DE DÉCOUPE AVEC DIMENSIONS LOGIQUES ---
	const dpr = window.devicePixelRatio || 1;
	const canvasLogicalWidth = ctx.canvas.width / dpr;
	const canvasLogicalHeight = ctx.canvas.height / dpr;

	let zoneUtileX = bandeGauche;
	let zoneUtileY = bandeHaut;
	let zoneUtileLargeur = canvasLogicalWidth - bandeGauche - bandeDroite;
	let zoneUtileHauteur = canvasLogicalHeight - bandeHaut - bandeBas;

	ctx.beginPath();
	ctx.rect(zoneUtileX, zoneUtileY, zoneUtileLargeur, zoneUtileHauteur);
	ctx.clip();

	const adjX = (ctx.lineWidth % 2 === 1) ? 0.5 : 0;
	const posX = x + adjX;
	const posY = y + adjX;

	let r1 = 87.5;
	let r2 = r1 * (2 / 3);
	let r3 = r1 * (1 / 3);

	// --- 3. REMPLISSAGE DES ZONES DE COULEUR (TRANSPARENCE DOUCE À 35%) ---
	ctx.save();
	ctx.globalAlpha = 0.60; // Ajustez entre 0.25 et 0.50 selon l'intensité souhaitée sur le tapis

	// a) Fond carré extérieur : Vert (#4ade80 / #22c55e)
	ctx.fillStyle = "#4ade80";
	ctx.beginPath();
	ctx.roundRect(posX - 87.5, posY - 87.5, 175, 175, 8);
	ctx.fill();

	// b) Cercle extérieur (Zone 2) : Bleu (#3b82f6)
	ctx.fillStyle = "#3b82f6";
	ctx.beginPath();
	ctx.arc(posX, posY, r1, 0, 2 * Math.PI);
	ctx.fill();

	// c) Cercle intermédiaire (Zone 3) : Rouge (#ef4444)
	ctx.fillStyle = "#ef4444";
	ctx.beginPath();
	ctx.arc(posX, posY, r2, 0, 2 * Math.PI);
	ctx.fill();

	// d) Cercle central (Zone 5) : Jaune vif (#facc15)
	ctx.fillStyle = "#facc15";
	ctx.beginPath();
	ctx.arc(posX, posY, r3, 0, 2 * Math.PI);
	ctx.fill();

	ctx.restore();

	// --- 4. DESSIN DES CONTOURS NOIRS DE LA CIBLE ---
	ctx.strokeStyle = "#111827";
	ctx.lineWidth = 1.8;
	ctx.lineCap = 'round';

	// Carré extérieur avec coins arrondis
	ctx.beginPath();
	ctx.roundRect(posX - 87.5, posY - 87.5, 175, 175, 8);
	ctx.stroke();

	// Cercles de la cible
	ctx.beginPath();
	ctx.arc(posX, posY, r1, 0, 2 * Math.PI);
	ctx.stroke();

	ctx.beginPath();
	ctx.arc(posX, posY, r2, 0, 2 * Math.PI);
	ctx.stroke();

	ctx.beginPath();
	ctx.arc(posX, posY, r3, 0, 2 * Math.PI);
	ctx.stroke();

	// Lignes réticulaires se croisant au centre
	ctx.beginPath();
	ctx.moveTo(posX - r1, posY);
	ctx.lineTo(posX + r1, posY);
	ctx.moveTo(posX, posY - r1);
	ctx.lineTo(posX, posY + r1);
	ctx.stroke();

	// --- 5. CONFIGURATION ET ROTATION DU CADRAN DES CHIFFRES (EN NOIR) ---
	ctx.fillStyle = "#111827";
	ctx.font = "bold 12px system-ui, -apple-system, sans-serif";
	ctx.textAlign = "center";
	ctx.textBaseline = "middle";

	let distCoin = r1 * Math.sqrt(2);
	let dist1 = r1 + (distCoin - r1) / 2;
	let dist2 = r2 + (r1 - r2) / 2;
	let dist3 = r3 + (r2 - r3) / 2;
	let dist5 = r3 / 2;

	const indexQuadrant = window.quadrantCibleCourant || 0;
	const angleRotation = (Math.PI / 4) + (indexQuadrant * (Math.PI / 2));

	const cosAngle = Math.cos(angleRotation);
	const sinAngle = Math.sin(angleRotation);

	ctx.fillText("1", posX + dist1 * cosAngle, posY + dist1 * sinAngle);
	ctx.fillText("2", posX + dist2 * cosAngle, posY + dist2 * sinAngle);
	ctx.fillText("3", posX + dist3 * cosAngle, posY + dist3 * sinAngle);
	ctx.fillText("5", posX + dist5 * cosAngle, posY + dist5 * sinAngle);

	ctx.restore();
}




	function dessinerCarre(x, y, couleur) {
		ctx.save();

		// --- 1. CONFIGURATION DES BANDES DE SÉCURITÉ (CORRIGÉ POUR LE ZOOM) ---
		const marge = 18;
		const dpr = window.devicePixelRatio || 1;
		const canvasLogicalWidth = ctx.canvas.width / dpr;
		const canvasLogicalHeight = ctx.canvas.height / dpr;

		let zoneUtileX = marge;
		let zoneUtileY = marge;
		let zoneUtileLargeur = canvasLogicalWidth - (marge * 2);
		let zoneUtileHauteur = canvasLogicalHeight - (marge * 2);

		ctx.beginPath();
		ctx.rect(zoneUtileX, zoneUtileY, zoneUtileLargeur, zoneUtileHauteur);
		ctx.clip();

		// --- 2. CONFIGURATION DU STYLE ---
		ctx.setLineDash([]);
		ctx.strokeStyle = couleur;
		ctx.lineWidth = 2;

		const taille = window.tailleCarreCourante || 95;
		const demiTaille = taille / 2;
		const rayonCoins = 15;

		ctx.beginPath();
		ctx.roundRect(x - demiTaille, y - demiTaille, taille, taille, rayonCoins);

		// Configurer et appliquer le fond pâle (20% d'opacité)
		ctx.globalAlpha = 0.20;
		ctx.fillStyle = couleur;
		ctx.fill();

		ctx.restore();
	}

	function dessinerBreakBoxMatchroom() {
		ctx.save();

		// --- 1. CONFIGURATION DU STYLE FIN ET TRANSPARENT (STYLE TRANSVERSALE UNIQUE) ---
		ctx.setLineDash([]); // Lignes pleines et continues
		ctx.strokeStyle = "rgba(255, 255, 255, 0.35)"; // Blanc semi-transparent très doux pour s'harmoniser avec votre ligne existante
		ctx.lineWidth = 1; // Épaisseur stricte de 1 pixel

		// Repères géométriques réels issus de votre application (754x364, Origine X=19, Y=18)
		const gridLeft = 19;
		const gridTop = 18;
		const gridWidth = 754;

		// --- 2. CALCUL DES LIMITES GÉOMÉTRIQUES CORRIGÉES ---
		// La ligne transversale existante (Head String) est située à 1/4 du tapis de jeu
		const headStringX = gridLeft + (gridWidth / 4); // 207.5px

		// Coordonnées verticales réduites pour correspondre à vos repères
		const limiteHauteY = gridTop + 122;
		const limiteBasseY = gridTop + 242;

		// --- 3. RENDU DES DEUX LIGNES HORIZONTALES ---
		ctx.beginPath();
		// Ligne de délimitation haute
		ctx.moveTo(gridLeft, limiteHauteY);
		ctx.lineTo(headStringX, limiteHauteY);

		// Ligne de délimitation basse
		ctx.moveTo(gridLeft, limiteBasseY);
		ctx.lineTo(headStringX, limiteBasseY);

		ctx.stroke();

		ctx.restore();
	}

	function dessinerTriangle14_1() {
		ctx.save();

		// ====================================================================
		// 🛠️ ZONE D'AJUSTEMENT MANUEL (Modifiez ces valeurs en pixels)
		// ====================================================================
		const ajustementX = 8; // Valeur positive = Droite, Valeur négative = Gauche
		const ajustementY = 13; // Valeur positive = Bas, Valeur négative = Haut
		// ====================================================================

		// --- CONFIGURATION DU STYLE EXTRA-FIN EN 1PX ---
		ctx.setLineDash([]);
		ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
		ctx.lineWidth = 1;

		// Constantes de positionnement issues de votre code (Source 2 & 3)
		const apexX = 573;
		const apexY = 185;
		const dx = 20.8;
		const dy = 24;
		const r = 12; // Rayon exact d'une bille

		// --- CALCUL DE LA BASE EXTÉRIEURE D'ORIGINE ---
		const angleOblique = Math.atan2(dy, 2 * dx);
		const correctionVerticale = r / Math.cos(angleOblique);
		const baseArriereX = apexX + (4 * dx) + r;

		// --- ENVELOPPEMENT ET RETRAIT DE 4 PIXELS PÉRIQUÉRIQUES ---
		const margeAgrandissement = 6;

		// Calcul des coordonnées des sommets (points d'ancrage théoriques pour les arcs)
		const sommetAvantX = (apexX - correctionVerticale) + ajustementX - margeAgrandissement;
		const sommetAvantY = apexY + ajustementY;

		const sommetArriereHautX = baseArriereX + ajustementX + margeAgrandissement;
		const sommetArriereHautY = (apexY - (2 * dy) - correctionVerticale) + ajustementY - margeAgrandissement;

		const sommetArriereBasX = baseArriereX + ajustementX + margeAgrandissement;
		const sommetArriereBasY = (apexY + (2 * dy) + correctionVerticale) + ajustementY + margeAgrandissement;

		// Rayon de la courbure des angles (ajustable)
		const rayonArrondi = 6;

		// --- TRACÉ DU CADRE DU TRIANGLE AVEC COINS ARRONDIS ---
		ctx.beginPath();

		// On commence le tracé au milieu du côté arrière vertical pour dessiner proprement les virages
		const milieuArriereY = (sommetArriereHautY + sommetArriereBasY) / 2;
		ctx.moveTo(sommetArriereHautX, milieuArriereY);

		// Angle arrière-haut
		ctx.arcTo(sommetArriereHautX, sommetArriereHautY, sommetAvantX, sommetAvantY, rayonArrondi);

		// Angle de la pointe avant (Apex)
		ctx.arcTo(sommetAvantX, sommetAvantY, sommetArriereBasX, sommetArriereBasY, rayonArrondi);

		// Angle arrière-bas
		ctx.arcTo(sommetArriereBasX, sommetArriereBasY, sommetArriereHautX, sommetArriereHautY, rayonArrondi);

		ctx.closePath();

		ctx.stroke();
		ctx.restore();
	}

	function dessinerZoneGrille(zoneIndex, couleur, mode) {
		ctx.save();
		ctx.setLineDash([]); // Réinitialisation par sécurité

		// Désactiver la bordure
		ctx.strokeStyle = "transparent";
		ctx.lineWidth = 0;

		// Configuration géométrique de la table
		const gridLeft = 19;
		const gridTop = 18;
		const gridWidth = 754;
		const gridHeight = 364;

		// Grille : 4 horizontales par 2 verticales
		const cols = 4;
		const rows = 2;
		const pasX = gridWidth / cols;
		const pasY = gridHeight / rows;

		// Convertir l'index (1 à 8) en index de tableau (0 à 7)
		const idx = zoneIndex - 1;
		const r = Math.floor(idx / cols);
		const c = idx % cols;

		// Calcul des positions physiques du coin haut-gauche de la zone
		const x = gridLeft + (c * pasX);
		const y = gridTop + (r * pasY);
		const rayonCoins = 20;

		// Crée le chemin de la zone avec coins arrondis
		ctx.beginPath();
		ctx.roundRect(x, y, pasX, pasY, rayonCoins);

		const couleurBlanche = "#ffffff";

				if (mode === 'alternatif') {
			// === CAS ZONE ARRIVÉE (ZA) : REMPLISSAGE HACHURES ÉPAISSES & LÉGÈRES ===
			ctx.save();
			const patternCanvas = document.createElement('canvas');
			const pCtx = patternCanvas.getContext('2d');

			patternCanvas.width = 16;
			patternCanvas.height = 16;

			pCtx.strokeStyle = couleurBlanche;
			pCtx.lineWidth = 4;
			pCtx.beginPath();
			pCtx.moveTo(0, 16);
			pCtx.lineTo(16, 0);
			pCtx.stroke();

			const pattern = ctx.createPattern(patternCanvas, 'repeat');
			ctx.fillStyle = pattern;
			ctx.globalAlpha = 0.18;
			ctx.fill();
			ctx.restore();
		} else if (mode === 'sans-inscription-hachure') {
			// === NOUVEAU : CAS ZA SANS ANNOTATION (HACHURES SEULES) ===
			ctx.save();
			const patternCanvas = document.createElement('canvas');
			const pCtx = patternCanvas.getContext('2d');

			patternCanvas.width = 16;
			patternCanvas.height = 16;

			pCtx.strokeStyle = couleurBlanche;
			pCtx.lineWidth = 4;
			pCtx.beginPath();
			pCtx.moveTo(0, 16);
			pCtx.lineTo(16, 0);
			pCtx.stroke();

			const pattern = ctx.createPattern(patternCanvas, 'repeat');
			ctx.fillStyle = pattern;
			ctx.globalAlpha = 0.18;
			ctx.fill();
			ctx.restore();
		} else if (mode === 'sans-inscription') {
			// === CAS ZONE ANONYME (SANS CHIFFRE NI LETTRE) : REMPLISSAGE SOLIDE SEUL ===
			ctx.globalAlpha = 0.18;
			ctx.fillStyle = couleurBlanche;
			ctx.fill();
		} else {
			// === CAS ZONE DÉPART (ZD) : REMPLISSAGE SOLIDE BLANC PÂLE ===
			ctx.globalAlpha = 0.18;
			ctx.fillStyle = couleurBlanche;
			ctx.fill();
		}

		// --- MODIFIÉ : LE BLOC CI-DESSOUS S'EXÉCUTE UNIQUEMENT SI LE MODE N'EST PAS ANONYME ---
		if (mode !== 'sans-inscription' && mode !== 'sans-inscription-hachure') {
			ctx.fillStyle = couleurBlanche;
			ctx.font = "bold 20px sans-serif";
			const marge = 18;
			const opaciteTexte = 0.2;

			// 1. DESSIN DU TEXTE « ZD » OU « ZA » (PETIT, EN HAUT À DROITE)
			ctx.save();
			ctx.globalAlpha = opaciteTexte;
			ctx.textAlign = "right";
			ctx.textBaseline = "top";

			const textPrefixe = (mode === 'alternatif') ? "ZA" : "ZD";
			ctx.fillText(textPrefixe, x + pasX - marge, y + marge);
			ctx.restore();

			// 2. DESSIN DU CHIFFRE UNIQUE IDENTIQUE (EN BAS À GAUCHE)
			ctx.save();
			ctx.globalAlpha = opaciteTexte;
			ctx.textAlign = "left";
			ctx.textBaseline = "bottom";

			const positionChiffreX = x + marge;
			const positionChiffreY = y + pasY - marge;

			ctx.fillText(zoneIndex, positionChiffreX, positionChiffreY);
			ctx.restore();
		}


		ctx.restore();
	}

	function resizeCanvas() {
		// 1. Récupérer le facteur de zoom (pixel ratio) du navigateur
		const dpr = window.devicePixelRatio || 1;

		// 2. Définir la taille d'affichage CSS (ce que l'utilisateur voit)
		canvas.style.width = table.clientWidth + 'px';
		canvas.style.height = table.clientHeight + 'px';

		// 3. Multiplier la résolution interne du canvas par le DPR pour éviter le flou
		canvas.width = table.clientWidth * dpr;
		canvas.height = table.clientHeight * dpr;

		// 4. Normaliser le contexte de dessin pour ne pas avoir à réécrire vos fonctions
		ctx.scale(dpr, dpr);

		// 5. Appliquer les styles et redessiner
		const modeDashed = dashedCheck ? dashedCheck.checked : false;
		configurerStyleDessin(null, modeDashed);
		window.redessinerToutesLesLignes();
	}

	window.addEventListener('resize', resizeCanvas);

	// Écoute de manière agressive les changements de pixel ratio (Zoom navigateur)
	matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`).addEventListener('change', function() {
		resizeCanvas();
	}, {
		once: true
	});

	// Redessine l'ensemble des calques de dessin (lignes, flèches et cibles)
	window.redessinerToutesLesLignes = function() {
		ctx.clearRect(0, 0, canvas.width, canvas.height);

		// Si aucun Ghost n'est présent sur le tapis, éteint les poches allumées automatiquement par le Ghost
		const aUnGhostSurTapis = window.dessinsSauvegardes.some(d => d.estGhostBall);
		if (!aUnGhostSurTapis && outilActif !== 'ghostBall' && window.outilTraceActif !== 'ghostBall') {
			document.querySelectorAll('.pocket[data-ghost-auto-pocket="true"]').forEach(elPoche => {
				elPoche.style.removeProperty('--pocket-color');
				delete elPoche.dataset.ghostAutoPocket;
			});
		}


		// --- NOUVEAU : Affichage automatique de la Breakbox Matchroom ---
		const ballsCountSelect = document.getElementById('select-balls-count');
		if (ballsCountSelect && ballsCountSelect.value === "9-matchroom") {
			dessinerBreakBoxMatchroom();
		}

		// NOUVEAU : Affichage du contour du triangle pour le 14.1
		if (ballsCountSelect && ballsCountSelect.value === "14.1") {
			dessinerTriangle14_1();
		}

		window.dessinsSauvegardes.forEach(dessin => {

			if (dessin.estCible) {
				if (dessin.points && dessin.points.length > 0) {
					const centre = dessin.points[0];
					const tempQuadrant = window.quadrantCibleCourant;
					window.quadrantCibleCourant = dessin.hasOwnProperty('quadrant') ? dessin.quadrant : 0;
					
					dessinerCible(centre.x, centre.y, window.COULEUR_CIBLE_TACTIQUE || '#cbd5e1');
					window.quadrantCibleCourant = tempQuadrant;
				}
				return;
			}
			
			if (dessin.estGhostBall) {
			// Masque le Ghost pendant l'animation, à la fin figée, ou durant tout enregistrement vidéo
			if (window.animationGhostEnCours || window.etatInitialBillesAvantAnim || window.enregistrementVideoEnCours) return;

			if (dessin.points && dessin.points.length > 0) {
				dessinerBilleFantome(dessin.points[0].x, dessin.points[0].y, dessin.couleur, dessin);
			}
			return;
		}









			if (dessin.estPointContact) {
				if (dessin.points && dessin.points.length > 0) {
					const centre = dessin.points[0]; // Extraction du premier point du tableau [{x, y}]
					dessinerPointContact(centre.x, centre.y, dessin.couleur, dessin.pourcentage, dessin.cote);
				}
				return;
			}

			if (dessin.estCarre) {
				if (dessin.points && dessin.points.length > 0) {
					const centre = dessin.points[0];
					const tempTaille = window.tailleCarreCourante;
					window.tailleCarreCourante = dessin.taille || 95;
					dessinerCarre(centre.x, centre.y, window.COULEUR_CARRE_TACTIQUE || '#cbd5e1');
					window.tailleCarreCourante = tempTaille;
				}
				return;
			}

			// === GESTION DE LA FORME D'EFFETS BILLE BLANCHE SAUVEGARDÉE ===
					if (dessin.estEffetBlanche) {
				if (dessin.points && dessin.points.length > 0) {
					const centre = dessin.points[0];
					const forceDuDessin = dessin.hasOwnProperty('force') ? dessin.force : 0;
					const pointDuDessin = dessin.hasOwnProperty('pointEffet') ? dessin.pointEffet : 0;
					dessinerEffetsBilleBlanche(centre.x, centre.y, dessin.couleur, forceDuDessin, pointDuDessin, Boolean(dessin._enReglageForce));
				}
				return;
			}




			if (dessin.estRepereX) {
				if (dessin.points && dessin.points[0]) {
					const centre = dessin.points[0];
					const tempCercle = window.repereXEstUnCercle;
					const tempBranches = window.nombreBranchesRepereX;
					window.repereXEstUnCercle = dessin.hasOwnProperty('estUnCercle') ? dessin.estUnCercle : false;
					window.nombreBranchesRepereX = dessin.branches || 8;

					dessinerRepereXGras(centre.x, centre.y, dessin.couleur, dessin.texte);

					window.repereXEstUnCercle = tempCercle;
					window.nombreBranchesRepereX = tempBranches;
				}
				return;
			}

			if (dessin.estZoneGrille) {
				dessinerZoneGrille(dessin.zoneId, dessin.couleur, dessin.mode);
				return;
			}
			
if (dessin.estPostIt) {
	if (dessin.points && dessin.points.length > 0) {
		const dims = dessinerPostIt(
			dessin.points[0].x, dessin.points[0].y, dessin.texte,

			dessin.couleurFond || "#fef08a", dessin.largeurMax || null, dessin.hauteurMin || null,
			{ taillePolice: dessin.taillePolice, alignement: dessin.alignement, transparent: dessin.transparent, gras: dessin.gras }
		);
		dessin._largeurActuelle = dims.largeur;
		dessin._hauteurActuelle = dims.hauteur;
	}
	return;
}








			// Gestion des tracés standards et lignes droites
			if (dessin.points.length < 2) return;
			const epaisseurTrait = dessin.epaisseur || 3;
			configurerStyleDessin(dessin.couleur, dessin.estPointille, epaisseurTrait);
			ctx.beginPath();
			ctx.moveTo(dessin.points[0].x, dessin.points[0].y);

			if (dessin.estDroite) {
				const p1 = dessin.points[0];
				const p2 = dessin.points[dessin.points.length - 1];
				const cp = dessin.controlPoint;

				if (cp) {
					ctx.quadraticCurveTo(cp.x, cp.y, p2.x, p2.y);
					ctx.stroke();

					if (dessin.avecFleche) {
						dessinerPointeFleche(cp.x, cp.y, p2.x, p2.y, dessin.couleur, epaisseurTrait);
					}
				} else {
					ctx.lineTo(p2.x, p2.y);
					ctx.stroke();

					if (dessin.avecFleche) {
						dessinerPointeFleche(p1.x, p1.y, p2.x, p2.y, dessin.couleur, epaisseurTrait);
					}
				}
			} else {
				for (let i = 1; i < dessin.points.length; i++) {
					ctx.lineTo(dessin.points[i].x, dessin.points[i].y);
				}
				ctx.stroke();
			}
		});


				// === SURBRILLANCE ADAPTATIVE SELON LA FORME TACTIQUE SÉLECTIONNÉE ===
if (window.formeTactiqueSelectionnee && window.formeTactiqueSelectionnee.points && window.formeTactiqueSelectionnee.points.length > 0) {
	const f = window.formeTactiqueSelectionnee;
	if (f.estGhostBall && (window.animationGhostEnCours || window.enregistrementVideoEnCours)) return;

	const pt = f.points[0];
			
			ctx.save();
			ctx.strokeStyle = "#ffffff";
			ctx.lineWidth = 1.5;
			ctx.setLineDash([4, 4]); // Pointillés fins blancs
			ctx.shadowColor = "rgba(0, 0, 0, 0.6)";
			ctx.shadowBlur = 4;

			if (f.estCible) {
				// Épouse exactement le carré extérieur de 175x175 (marge de 3px)
				ctx.beginPath();
				ctx.roundRect(pt.x - 90.5, pt.y - 90.5, 181, 181, 10);
				ctx.stroke();
			} 
			else if (f.estCarre) {
				// Épouse la taille exacte du carré sélectionné (95, 135 ou 180)
				const taille = (f.taille || 95) + 6;
				const demi = taille / 2;
				ctx.beginPath();
				ctx.roundRect(pt.x - demi, pt.y - demi, taille, taille, 17);
				ctx.stroke();
			}
			else if (f.estPostIt) {
	const l = (f._largeurActuelle || 165) + 6;
	const h = (f._hauteurActuelle || 46) + 6;

	ctx.beginPath();
	ctx.roundRect(pt.x - (l / 2), pt.y - (h / 2), l, h, 8);
	ctx.stroke();

	// Poignée bleue de redimensionnement (coin bas-droit)
	const handleX = pt.x + (l / 2);
	const handleY = pt.y + (h / 2);
	ctx.setLineDash([]);
	ctx.beginPath();
	ctx.arc(handleX, handleY, 6, 0, 2 * Math.PI);
	ctx.fillStyle = "#38bdf8";
	ctx.fill();
	ctx.lineWidth = 2;
	ctx.strokeStyle = "#ffffff";
	ctx.stroke();
}



			else if (f.estPointContact) {
				// Épouse le panneau Contact (150x125 + 6px de marge)
				ctx.beginPath();
				ctx.roundRect(pt.x - 78, pt.y - 65.5, 156, 131, 14);
				ctx.stroke();
			}

			else if (f.estEffetBlanche) {
				// Épouse le panneau Effets selon la présence de la jauge (150x125 ou 110x125)
				const largeur = (f.force > 0 ? 150 : 110) + 6;
				const hauteur = 125 + 6;
				ctx.beginPath();
				ctx.roundRect(pt.x - (largeur / 2), pt.y - (hauteur / 2), largeur, hauteur, 14);
				ctx.stroke();
			} 
			else if (f.estRepereX) {
				// Cercle ajusté autour de l'étoile, du cercle ou de la lettre
				ctx.beginPath();
				ctx.arc(pt.x, pt.y, 17, 0, 2 * Math.PI);
				ctx.stroke();
			}
else if (f.estGhostBall) {
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 16, 0, 2 * Math.PI);
    ctx.stroke();

    if (f._animData) {
        ctx.setLineDash([]);
        // 1. Poignées de la tangente (Bille blanche) : vrais rebonds uniquement + fin
        const cheminB = f._animData.cheminBlanche;
        const idxImp = f._animData.indexImpactBlanche;
        const setRebondsB = new Set(f._animData.rebondsBlanche || []);
        if (f.cibleCentre && cheminB && cheminB.length > idxImp) {
            for (let i = idxImp + 1; i < cheminB.length; i++) {
                const estFin = (i === cheminB.length - 1);
                if (!estFin && !setRebondsB.has(i)) continue; // Ignore les points internes de la courbe !

                const ptB = cheminB[i];
                ctx.beginPath();
                ctx.arc(ptB.x, ptB.y, estFin ? 6 : 4.5, 0, 2 * Math.PI);
                ctx.fillStyle = estFin ? "#2ecc71" : "#ffffff";
                ctx.fill();
                ctx.lineWidth = 1.8;
                ctx.strokeStyle = estFin ? "#ffffff" : "#2ecc71";
                ctx.stroke();
            }
        }

                // 2. Poignées de la bille objet : rebonds intermédiaires + fin
        const trajObj = f._animData.trajectoiresCascade?.[0]?.points;
        if (trajObj && trajObj.length >= 2) {
            for (let i = 1; i < trajObj.length; i++) {
                const ptO = trajObj[i];
                const estFin = (i === trajObj.length - 1);
                ctx.beginPath();
                ctx.arc(ptO.x, ptO.y, estFin ? 6 : 4.5, 0, 2 * Math.PI);
                ctx.fillStyle = estFin ? "#f59e0b" : "#ffffff";
                ctx.fill();
                ctx.lineWidth = 1.8;
                ctx.strokeStyle = estFin ? "#ffffff" : "#f59e0b";
                ctx.stroke();
            }
        }
        // === 3. Poignées des rebonds en mode bande (2e bande, 3e bande, etc.) ===
        if (f.modeBandeAvant && cheminB && idxImp > 2) {
            for (let i = 2; i < idxImp; i++) {
                const ptRebondAvant = cheminB[i];
                ctx.beginPath();
                ctx.arc(ptRebondAvant.x, ptRebondAvant.y, 4.5, 0, 2 * Math.PI);
                ctx.fillStyle = "#38bdf8";
                ctx.fill();
                ctx.lineWidth = 1.2;
                ctx.strokeStyle = "rgba(11, 15, 23, 0.75)";
                ctx.stroke();
            }
        }


                 // Poignée finale en mode bande lorsqu'aucune bille n'est touchée
        if (f.modeBandeAvant && !f.cibleCentre && cheminB && cheminB.length >= 2) {
            const ptFinBande = cheminB[cheminB.length - 1];
            ctx.beginPath();
            ctx.arc(ptFinBande.x, ptFinBande.y, 6.5, 0, 2 * Math.PI);
            ctx.fillStyle = "#2ecc71";
            ctx.fill();
            ctx.lineWidth = 2;
            ctx.strokeStyle = "#ffffff";
            ctx.stroke();
        }


        // === NOUVEAU : Poignée verte à l'extrémité en mode direct sans bille cible ===
        if (!f.modeBandeAvant && !f.cibleCentre && f.points && f.points.length > 0) {
            ctx.beginPath();
            ctx.arc(f.points[0].x, f.points[0].y, 6, 0, 2 * Math.PI);
            ctx.fillStyle = "#2ecc71";
            ctx.fill();
            ctx.lineWidth = 1.8;
            ctx.strokeStyle = "#ffffff";
            ctx.stroke();
        }



    }
}


						else if ((f.estDroite || f.avecFleche) && f.points.length >= 2) {
				const p1 = f.points[0];
				const p2 = f.points[f.points.length - 1];

				// Calcul du sommet réel de la courbe (t = 0.5 sur la Bézier quadratique)
				const midX = f.controlPoint
					? 0.25 * p1.x + 0.5 * f.controlPoint.x + 0.25 * p2.x
					: (p1.x + p2.x) / 2;
				const midY = f.controlPoint
					? 0.25 * p1.y + 0.5 * f.controlPoint.y + 0.25 * p2.y
					: (p1.y + p2.y) / 2;

				// Ligne guide discrète vers le point de contrôle si la flèche est courbée
				if (f.controlPoint) {
					ctx.save();
					ctx.setLineDash([2, 3]);
					ctx.lineWidth = 1;
					ctx.strokeStyle = "rgba(245, 158, 11, 0.55)";
					ctx.beginPath();
					ctx.moveTo(p1.x, p1.y);
					ctx.lineTo(f.controlPoint.x, f.controlPoint.y);
					ctx.lineTo(p2.x, p2.y);
					ctx.stroke();
					ctx.restore();
				}

				ctx.setLineDash([]);
				const poignees = [
					{ x: p1.x, y: p1.y, color: "#2ecc71", radius: 6 },   // Départ (Vert)
					{ x: midX, y: midY, color: "#f59e0b", radius: 5.5 }, // Courbure (Ambre)
					{ x: p2.x, y: p2.y, color: "#38bdf8", radius: 6 }    // Arrivée (Bleu)
				];

				poignees.forEach(ptHandle => {
					ctx.beginPath();
					ctx.arc(ptHandle.x, ptHandle.y, ptHandle.radius, 0, 2 * Math.PI);
					ctx.fillStyle = ptHandle.color;
					ctx.fill();
					ctx.lineWidth = 2;
					ctx.strokeStyle = "#ffffff";
					ctx.stroke();
				});
			}

// === CADRE EN POINTILLÉS + POIGNÉES D'EXTRÉMITÉS POUR LE TRACÉ LIBRE ===
else if (!f.estZoneGrille && f.points.length >= 2) {
	const xs = f.points.map(p => p.x);
	const ys = f.points.map(p => p.y);
	const minX = Math.min(...xs) - 8;
	const minY = Math.min(...ys) - 8;
	const largeur = (Math.max(...xs) - Math.min(...xs)) + 16;
	const hauteur = (Math.max(...ys) - Math.min(...ys)) + 16;

	ctx.beginPath();
	ctx.roundRect(minX, minY, largeur, hauteur, 8);
	ctx.stroke();

	// NOUVEAU : Poignées verte (début) et bleue (fin)
	const p1 = f.points[0];
	const p2 = f.points[f.points.length - 1];
	ctx.setLineDash([]);
	[p1, p2].forEach((extremite, idx) => {
		ctx.beginPath();
		ctx.arc(extremite.x, extremite.y, 6, 0, 2 * Math.PI);
		ctx.fillStyle = idx === 0 ? "#2ecc71" : "#38bdf8";
		ctx.fill();
		ctx.lineWidth = 2;
		ctx.strokeStyle = "#ffffff";
		ctx.stroke();
	});
}




			ctx.restore();
		}


		// === RENDU DES GUIDES D'ALIGNEMENT MAGNÉTIQUE ===
		if (Array.isArray(window.guidesAlignementPanneaux) && window.guidesAlignementPanneaux.length > 0) {
			ctx.save();
			ctx.strokeStyle = "#38bdf8"; // Bleu cyan lumineux
			ctx.lineWidth = 1.2;
			ctx.setLineDash([4, 4]);

			window.guidesAlignementPanneaux.forEach(g => {
				ctx.beginPath();
				if (g.type === 'V') {
					ctx.moveTo(g.pos, g.min);
					ctx.lineTo(g.pos, g.max);
				} else {
					ctx.moveTo(g.min, g.pos);
					ctx.lineTo(g.max, g.pos);
				}
				ctx.stroke();
			});
			ctx.restore();
		}



		// === RENDU EN DIRECT DE L'APERÇU FANTÔME (SOUS LE CURSEUR) ===
		// CORRECTION : On détermine l'outil actif qu'il vienne de la palette OU du clavier
		const formeActive = (window.outilTraceActif !== "select") ? window.outilTraceActif : outilActif;
		const listeFormesTactiques = ['cible', 'carre', 'effetBlanche', 'repereX', 'pointContact', 'ghostBall', 'postit'];

		if (listeFormesTactiques.includes(formeActive)) {
			ctx.save();
			ctx.globalAlpha = 0.40; // Translucide pour l'aperçu dynamique

			let couleurActive = colorSelect ? colorSelect.value : '#ffffff';
			if (window.billeSelectionneeCourante) {
				couleurActive = window.billeSelectionneeCourante.style.backgroundColor;
			}
			
			if (formeActive === 'ghostBall') dessinerBilleFantome(mouseX, mouseY, couleurActive);
			if (formeActive === 'postit') dessinerPostIt(mouseX, mouseY, window.TRAD_OUTILS?.postitApercu || "Nouvelle note...");

			if (formeActive === 'cible') dessinerCible(mouseX, mouseY, window.COULEUR_CIBLE_TACTIQUE || '#cbd5e1');
			if (formeActive === 'carre') dessinerCarre(mouseX, mouseY, window.COULEUR_CARRE_TACTIQUE || '#cbd5e1');
			if (formeActive === 'repereX') dessinerRepereXGras(mouseX, mouseY, couleurActive);
			if (formeActive === 'effetBlanche') {
	dessinerEffetsBilleBlanche(
		mouseX, 
		mouseY, 
		couleurActive, 
		window.niveauForceCourant, 
		window.indexPointEffetCourant || 0
	);
}

			if (formeActive === 'pointContact') dessinerPointContact(mouseX, mouseY, couleurActive, window.pourcentageContactCourant, window.coteContactCourant);

			ctx.restore();
		}
		// === DESSIN DE LA BAGUETTE AU-DESSUS DES BILLES (ÉLÉMENT HTML Z-INDEX 20) ===
		let infosBaguette = null;

		// 1. Si un Ghost est en train d'être placé (aperçu en direct sous le doigt/curseur)
		if (formeActive === 'ghostBall') {
			const resApercu = dessinerBilleFantome(mouseX, mouseY, '#ffffff');
			if (resApercu && resApercu.blancheCentre) {
				infosBaguette = {
					bx: resApercu.blancheCentre.x,
					by: resApercu.blancheCentre.y,
					gx: resApercu.x,
					gy: resApercu.y
				};
			}
		}


		// 2. Sinon, on récupère le Ghost enregistré sur le tapis (sélectionné en priorité, ou le dernier)
if (!infosBaguette) {
	const ghostCible = (window.formeTactiqueSelectionnee && window.formeTactiqueSelectionnee.estGhostBall)
		? window.formeTactiqueSelectionnee
		: [...window.dessinsSauvegardes].reverse().find(d => d.estGhostBall);

	if (ghostCible && ghostCible.points && ghostCible.points.length > 0) {
		let blanchePos = ghostCible.blancheCentre;
		if (Array.isArray(activeBalls)) {
			const cueBall = activeBalls.find(b => b.getAttribute('data-id') === '0');
			if (cueBall && cueBall.style.display !== 'none') {
				blanchePos = {
					x: (parseFloat(cueBall.style.left) || 0) + 12,
					y: (parseFloat(cueBall.style.top) || 0) + 12
				};
			}
		}

		if (blanchePos) {
			const cibleQueue = ghostCible.pointRebond || {
				x: ghostCible.points[0].x,
				y: ghostCible.points[0].y
			};
			infosBaguette = {
				bx: blanchePos.x,
				by: blanchePos.y,
				gx: cibleQueue.x,
				gy: cibleQueue.y
			};
		}
	}
}

// Rendu final de la baguette réaliste au-dessus des billes (z-index: 20)
let cueEl = document.getElementById('pool-cue-stick');
if (!cueEl && table) {
	cueEl = document.createElement('div');
	cueEl.id = 'pool-cue-stick';
	cueEl.style.cssText = `
		position: absolute;
		height: 19px;
		width: 280px;
		transform-origin: 0 50%;
		pointer-events: none;
		z-index: 20;
		filter: drop-shadow(0 6px 5px rgba(0, 0, 0, 0.6));
	`;

cueEl.innerHTML = `
<svg width="100%" height="100%" viewBox="0 0 350 24" preserveAspectRatio="none" style="display: block; overflow: visible;">
	<defs>
		<!-- Dégradé de la flèche i-2 en érable -->
		<linearGradient id="mapleGrad" x1="0%" y1="0%" x2="100%" y2="0%">
			<stop offset="0%" stop-color="#f9e6cf" />
			<stop offset="70%" stop-color="#e5b378" />
			<stop offset="100%" stop-color="#cfa068" />
		</linearGradient>

		<!-- Noir profond uréthane / ébène (Avant-bras & Talon G901) -->
		<linearGradient id="ebonyGrad" x1="0%" y1="0%" x2="100%" y2="0%">
			<stop offset="0%" stop-color="#141417" />
			<stop offset="50%" stop-color="#070709" />
			<stop offset="100%" stop-color="#141417" />
		</linearGradient>

		<!-- Acier inoxydable chromé poli (Bague de joint) -->
		<linearGradient id="chromeGrad" x1="0%" y1="0%" x2="0%" y2="100%">
			<stop offset="0%" stop-color="#64748b" />
			<stop offset="28%" stop-color="#ffffff" />
			<stop offset="52%" stop-color="#cbd5e1" />
			<stop offset="80%" stop-color="#475569" />
			<stop offset="100%" stop-color="#94a3b8" />
		</linearGradient>

		<!-- Texture réaliste Bois de Serpent (Snakewood tigré) -->
		<pattern id="snakewoodPattern" width="8" height="24" patternUnits="userSpaceOnUse">
			<rect width="8" height="24" fill="#7c2d12" />
			<path d="M 1,3 Q 3,6 1,9 M 5,2 Q 7,5 5,8 M 2,13 Q 4,16 2,19 M 6,14 Q 8,17 6,20" stroke="#290d04" stroke-width="1.1" fill="none" stroke-linecap="round" />
			<circle cx="4" cy="11" r="0.8" fill="#3b1206" />
			<circle cx="7" cy="4" r="0.7" fill="#3b1206" />
		</pattern>

		<!-- Laiton doré (Brass) pour les liserés et bagues -->
		<linearGradient id="brassGrad" x1="0%" y1="0%" x2="0%" y2="100%">
			<stop offset="0%" stop-color="#fef08a" />
			<stop offset="35%" stop-color="#eab308" />
			<stop offset="75%" stop-color="#a16207" />
			<stop offset="100%" stop-color="#fef08a" />
		</linearGradient>

		<!-- Ivoire / Os (Bone Urethane) pour les incrustations -->
		<linearGradient id="boneGrad" x1="0%" y1="0%" x2="0%" y2="100%">
			<stop offset="0%" stop-color="#ffffff" />
			<stop offset="60%" stop-color="#f5f0e1" />
			<stop offset="100%" stop-color="#d6cbb5" />
		</linearGradient>

		<!-- Texture cuir noir façon lézard (Lizard-embossed leather wrap) -->
		<pattern id="lizardWrap" width="4.5" height="5.5" patternUnits="userSpaceOnUse">
			<rect width="4.5" height="5.5" fill="#101012" />
			<path d="M 0,2.75 L 2.25,0 L 4.5,2.75 L 2.25,5.5 Z" fill="#1c1c20" stroke="#08080a" stroke-width="0.55" />
			<circle cx="2.25" cy="2.75" r="0.45" fill="#27272a" />
		</pattern>

		<!-- Reflet 3D cylindrique global -->
		<linearGradient id="cylinderLight" x1="0%" y1="0%" x2="0%" y2="100%">
			<stop offset="0%" stop-color="#000000" stop-opacity="0.45" />
			<stop offset="22%" stop-color="#ffffff" stop-opacity="0.48" />
			<stop offset="45%" stop-color="#ffffff" stop-opacity="0.04" />
			<stop offset="80%" stop-color="#000000" stop-opacity="0.55" />
			<stop offset="100%" stop-color="#000000" stop-opacity="0.78" />
		</linearGradient>

		<!-- Masque Pro Taper -->
		<clipPath id="cueShape">
			<path d="M 5,8.2 L 105,7.9 C 145,7.7 170,6.1 192,5.6 L 342,2.5 Q 345,2.5 345,5.5 L 345,18.5 Q 345,21.5 342,21.5 L 192,18.4 C 170,17.9 145,16.3 105,16.1 L 5,15.8 Z" />
		</clipPath>
	</defs>

	<!-- 1. Procédé cuir multicouche Navigator calé sur X=0, Y=12 -->
	<path d="M 5,8.2 C 0,8.2 0,15.8 5,15.8 Z" fill="#451a03" />
	<path d="M 4.5,8.9 C 1.5,9.3 1.5,12 4.5,11.4 Z" fill="#92400e" opacity="0.7" />

	<!-- 2. Corps de la baguette McDermott G901 -->
	<g clip-path="url(#cueShape)">
		<!-- Virole blanche courte (flèche i-2) -->
		<rect x="5" y="0" width="9" height="24" fill="#f8fafc" />
		<rect x="14" y="0" width="1" height="24" fill="#cbd5e1" />

		<!-- Flèche en érable i-2 -->
		<rect x="15" y="0" width="169" height="24" fill="url(#mapleGrad)" />
		<rect x="176" y="10.8" width="4" height="2.4" rx="0.6" fill="#18181b" opacity="0.75" />

		<!-- Collier de flèche noir -->
		<rect x="184" y="0" width="2" height="24" fill="#09090b" />

		<!-- Joint avec bague centrale CHROME STAINLESS entourée des anneaux Laiton & Noyer -->
		<rect x="186" y="0" width="1" height="24" fill="url(#brassGrad)" />
		<rect x="187" y="0" width="2.2" height="24" fill="#5c230c" />
		<rect x="189.2" y="0" width="1" height="24" fill="url(#brassGrad)" />
		<rect x="190.2" y="0" width="7.6" height="24" fill="url(#chromeGrad)" />
		<rect x="197.8" y="0" width="1" height="24" fill="url(#brassGrad)" />
		<rect x="198.8" y="0" width="2.2" height="24" fill="#5c230c" />
		<rect x="201" y="0" width="1" height="24" fill="url(#brassGrad)" />

		<!-- Avant-bras Noir Uréthane (Forearm) -->
		<rect x="202" y="0" width="47" height="24" fill="url(#ebonyGrad)" />

		<!-- UNE SEULE LONGUE POINTE centrale au-dessus du grip (Snakewood + Laiton + losange Ivoire G901) -->
		<polygon points="249,8.4 206,12 249,15.6" fill="url(#brassGrad)" />
		<polygon points="249,9.3 211,12 249,14.7" fill="url(#snakewoodPattern)" />
		<polygon points="224,12 232,10.7 241,12 232,13.3" fill="url(#boneGrad)" />

		<!-- Bague de transition avant le grip (Laiton / Noyer) -->
		<rect x="249" y="0" width="0.9" height="24" fill="url(#brassGrad)" />
		<rect x="249.9" y="0" width="2.2" height="24" fill="#5c230c" />
		<rect x="252.1" y="0" width="0.9" height="24" fill="url(#brassGrad)" />

		<!-- Grip en cuir noir texturé lézard -->
		<rect x="253" y="0" width="66" height="24" fill="url(#lizardWrap)" />

		<!-- Bague de transition après le grip (Laiton / Noyer) -->
		<rect x="319" y="0" width="0.9" height="24" fill="url(#brassGrad)" />
		<rect x="319.9" y="0" width="2.2" height="24" fill="#5c230c" />
		<rect x="322.1" y="0" width="0.9" height="24" fill="url(#brassGrad)" />

		<!-- Talon Noir Uréthane (Butt Sleeve) -->
		<rect x="323" y="0" width="18" height="24" fill="url(#ebonyGrad)" />

		<!-- UNE SEULE COURTE POINTE inversée en dessous du grip (Snakewood + Laiton + losange Ivoire G901) -->
		<polygon points="323,8.6 338,12 323,15.4" fill="url(#brassGrad)" />
		<polygon points="323,9.5 335,12 323,14.5" fill="url(#snakewoodPattern)" />
		<polygon points="325.2,12 328.8,11.0 332.5,12 328.8,13.0" fill="url(#boneGrad)" />

		<!-- Double anneau & Butt Cap noir G901 -->
		<rect x="340.5" y="0" width="0.9" height="24" fill="url(#brassGrad)" />
		<rect x="341.4" y="0" width="1.6" height="24" fill="#5c230c" />
		<rect x="343" y="0" width="0.9" height="24" fill="url(#brassGrad)" />
		<rect x="343.9" y="0" width="2.1" height="24" fill="#070709" />

		<!-- Éclairage cylindrique 3D réaliste -->
		<rect x="5" y="0" width="341" height="24" fill="url(#cylinderLight)" />
	</g>

	<!-- 3. Bumper en caoutchouc noir -->
	<path d="M 345,5 L 348.5,5.5 Q 350,5.5 350,7.5 L 350,16.5 Q 350,18.5 348.5,18.5 L 345,19 Z" fill="#18181b" />
</svg>
`;







	table.appendChild(cueEl);
}



		const dessinsVisibles = !toggleDrawingsCheck || toggleDrawingsCheck.checked;

			if (cueEl) {
					if (infosBaguette && dessinsVisibles && !window.etatInitialBillesAvantAnim && !window.animationGhostEnCours) {
		const angleRad = Math.atan2(infosBaguette.by - infosBaguette.gy, infosBaguette.bx - infosBaguette.gx);
		const angleDeg = angleRad * (180 / Math.PI);

				const ghostActif = (window.formeTactiqueSelectionnee && window.formeTactiqueSelectionnee.estGhostBall)
					? window.formeTactiqueSelectionnee
					: [...window.dessinsSauvegardes].reverse().find(d => d.estGhostBall);
				const estJump = Boolean(ghostActif && ghostActif.modeJump);

				// Plus l'atterrissage est proche de la blanche (ratio faible), plus la queue est redressée
				const ratioLand = ghostActif?.jumpLandingRatio ?? 1.0;
				const rotY = Math.round(-36 - (1 - ratioLand) * 24);
				const scX = (0.64 - (1 - ratioLand) * 0.20).toFixed(2);
				const ombreY = Math.round(16 + (1 - ratioLand) * 12);

				cueEl.style.left = `${infosBaguette.bx}px`;
				cueEl.style.top = `${infosBaguette.by - 9.5}px`;
				cueEl.style.transform = estJump
					? `rotate(${angleDeg}deg) translateX(8px) perspective(240px) rotateY(${rotY}deg) scaleX(${scX})`
					: `rotate(${angleDeg}deg) translateX(15px)`;
				cueEl.style.filter = estJump
					? `drop-shadow(0 ${ombreY}px 10px rgba(0, 0, 0, 0.45))`
					: 'drop-shadow(0 6px 5px rgba(0, 0, 0, 0.6))';
				cueEl.style.clipPath = 'none';
				cueEl.style.display = 'block';
			} else {
				cueEl.style.display = 'none';
			}

		}









		if (typeof majBarreReglageGhost === "function") majBarreReglageGhost();
		if (typeof majBoutonFlottantJouerGhost === "function") majBoutonFlottantJouerGhost();



		const modeDashed = dashedCheck ? dashedCheck.checked : false;
		configurerStyleDessin(null, modeDashed);
	};

	function annulerDernierTrace() {
		if (window.dessinsSauvegardes.length > 0) {
			window.dessinsSauvegardes.pop();
			window.redessinerToutesLesLignes();
		}
	}

	const colorSelectElement = document.getElementById('marker-color');
	if (colorSelectElement) {
		const mettreAJourCouleurPalette = () => {
			// 1. Assigne la couleur au contexte du canvas
			ctx.strokeStyle = colorSelectElement.value;

			// ====================================================================
			// CORRECTION : NETTOYAGE COMPLET DES SÉLECTIONS ET DES CONTOURS (.ball)
			// ====================================================================
			// Supprime l'outline de la variable mémorisée
			if (window.billeSelectionneeCourante) {
				window.billeSelectionneeCourante.style.outline = 'none';
				window.billeSelectionneeCourante.style.outlineOffset = '';
				window.billeSelectionneeCourante = null;
			}

			// Sécurité : Nettoie graphiquement toutes les billes du tapis
			if (Array.isArray(activeBalls)) {
				activeBalls.forEach(b => {
					b.style.outline = 'none';
					b.style.outlineOffset = '';
				});
			}

			// Met à jour l'affichage de la liste latérale pour enlever la surbrillance active
			if (typeof rafraichirListeLateraleBilles === "function") {
				rafraichirListeLateraleBilles();
			}

			// 3. Force le rafraîchissement immédiat du bouton couleur et des libellés
			if (typeof rafraichirTexteBoutonsPalette === "function") {
				rafraichirTexteBoutonsPalette();
			}
		};

		// 'input' capte le changement en temps réel pendant le glissement sur PC/Mac
		colorSelectElement.addEventListener('input', mettreAJourCouleurPalette);
		// 'change' valide la sélection définitive (notamment sur iPad/iPhone)
		colorSelectElement.addEventListener('change', mettreAJourCouleurPalette);
	}

	if (clearBtn) {

		// Fonction utilitaire pour nettoyer les poches en cascade
		const viderToutesLesPoches = () => {
			const toutesLesPoches = document.querySelectorAll('.pocket');
			toutesLesPoches.forEach(p => {
				p.style.setProperty('--pocket-color', '#000000');
			});
		};

		// Événement pour l'iPad / iPhone
		clearBtn.addEventListener('touchstart', (e) => {
			if (e.cancelable) e.preventDefault();
			e.stopPropagation(); // Sécurité tactile active

			ctx.clearRect(0, 0, canvas.width, canvas.height);
			window.dessinsSauvegardes = [];

			// NOUVEAU : Réinitialise le cœur de toutes les poches
			viderToutesLesPoches();

			if (typeof window.redessinerToutesLesLignes === "function") window.redessinerToutesLesLignes();

			clearBtn.blur();
			const btnSelect = document.querySelector('.tool-btn[data-tool="select"]');
			if (btnSelect) btnSelect.click();
		}, {
			passive: false
		});

		// Événement pour le PC / Mac
		clearBtn.addEventListener('click', (e) => {
			if (e.pointerType === 'touch' || (e.clientX === 0 && e.clientY === 0)) return; 
			e.stopPropagation();

			ctx.clearRect(0, 0, canvas.width, canvas.height);
			window.dessinsSauvegardes = [];

			// NOUVEAU : Réinitialise le cœur de toutes les poches
			viderToutesLesPoches();

			if (typeof window.redessinerToutesLesLignes === "function") window.redessinerToutesLesLignes();

			clearBtn.blur();
			const btnSelect = document.querySelector('.tool-btn[data-tool="select"]');
			if (btnSelect) btnSelect.click();
		});
	}


			if (undoBtn) {
		// Événement pour l'iPad / iPhone (Tactile)
		undoBtn.addEventListener('touchstart', (e) => {
			if (e.cancelable) e.preventDefault();
			e.stopPropagation(); // Bloque le tracé parasite sous le bouton

			// 1. On mémorise l'outil qui était actif JUSTE AVANT le clic
			const outilAcocher = window.outilTraceActif;

			// 2. On effectue l'annulation
			annulerDernierTrace();

			// 3. On force l'interface à remettre le focus sur l'outil précédent
			if (outilAcocher) {
				const btnPrecedent = document.querySelector(`.tool-btn[data-tool="${outilAcocher}"]`);
				if (btnPrecedent) {
					btnPrecedent.click();
				}
			}
			undoBtn.blur();
		}, {
			passive: false
		});

		// Événement pour le PC / Mac (Souris)
		undoBtn.addEventListener('click', (e) => {
			if (e.pointerType === 'touch' || (e.clientX === 0 && e.clientY === 0)) return; 
			e.stopPropagation();

			const outilAcocher = window.outilTraceActif;

			annulerDernierTrace();

			if (outilAcocher) {
				const btnPrecedent = document.querySelector(`.tool-btn[data-tool="${outilAcocher}"]`);
				if (btnPrecedent) {
					btnPrecedent.click();
				}
			}
			undoBtn.blur();
		});
	}



		// === GESTION AUTONOME DE LA CASE À COCHER "DESSINS/TRACÉS" ===
	if (toggleDrawingsCheck) {
		toggleDrawingsCheck.addEventListener('change', () => {
			canvas.style.visibility = toggleDrawingsCheck.checked ? 'visible' : 'hidden';
			window.redessinerToutesLesLignes();
		});
	}


// --- LOGIQUE DE CLAVIER ET RACCOURCIS CORRIGÉE ---
document.addEventListener('keydown', (e) => {
	if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable) {
		return;
	}

		// [FIX SÉCURITÉ ULTRA-STRICTE] : Verrouillage total du mode lecture seule
	if (window.isViewMode) {
		const toucheMinuscule = e.key.toLowerCase();
		
		// On autorise UNIQUEMENT la touche 'H' (Masquer/Afficher les tracés) et 'Espace' (Animation Ghost)
		if (toucheMinuscule !== 'h' && e.code !== 'Space') {
			if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'escape'].includes(toucheMinuscule)) {
				e.preventDefault();
			}
			return;
		}
	}

		if (e.code === 'Space') {
		if (window.etatInitialBillesAvantAnim && typeof window.replacerBillesApresAnimation === "function") {
			e.preventDefault();
			window.replacerBillesApresAnimation();
			return;
		}
		const ghostCible = (window.formeTactiqueSelectionnee && window.formeTactiqueSelectionnee.estGhostBall)
			? window.formeTactiqueSelectionnee
			: [...window.dessinsSauvegardes].reverse().find(d => d.estGhostBall);

		if (ghostCible && typeof lancerAnimationGhost === "function") {
			e.preventDefault();
			window.formeTactiqueSelectionnee = ghostCible;
			lancerAnimationGhost();
			return;
		}
	}



	// 1. Gestion de l'annulation (S'exécute uniquement si isViewMode est faux grâce au return précédent)
	if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
		e.preventDefault();
		annulerDernierTrace();
		return;
	}
    
	if ((e.key === 'Delete' || e.key === 'Backspace') && window.formeTactiqueSelectionnee) {
    e.preventDefault();
    const idx = window.dessinsSauvegardes.indexOf(window.formeTactiqueSelectionnee);
    if (idx !== -1) {
        window.dessinsSauvegardes.splice(idx, 1);
        window.formeTactiqueSelectionnee = null;
        window.redessinerToutesLesLignes();
    }
    return;
}

    

	if (e.key === 'Shift') {
		isShiftPressed = true;
		canvas.style.pointerEvents = 'auto';
	}
	if (e.key === 'Control') {
		isCtrlPressed = true;
	}

	if (e.key.toLowerCase() === 't') {
		e.preventDefault();
		if (outilActif === 'cible') {
			window.quadrantCibleCourant = (window.quadrantCibleCourant + 1) % 4;
		} else {
			outilActif = 'cible';
		}
		if (outilActif) canvas.style.pointerEvents = 'auto';
		window.redessinerToutesLesLignes();
	}
	
	if (e.key.toLowerCase() === 'g') {
		e.preventDefault();
		outilActif = (outilActif === 'ghostBall') ? null : 'ghostBall';
		if (outilActif) canvas.style.pointerEvents = 'auto';
		window.redessinerToutesLesLignes();
	}


	if (e.key.toLowerCase() === 'p') {
		e.preventDefault();
		if (outilActif !== 'pointContact') {
			outilActif = 'pointContact';
			window.pourcentageContactCourant = 100;
			window.coteContactCourant = 1;
		} else {
			window.pourcentageContactCourant -= 10;
			if (window.pourcentageContactCourant < 0) {
				window.coteContactCourant = window.coteContactCourant * -1;
				window.pourcentageContactCourant = 100;
			}
		}
		if (outilActif) canvas.style.pointerEvents = 'auto';
		window.redessinerToutesLesLignes();
	}

	if (e.key === 'Shift' && outilActif === 'pointContact') {
		e.preventDefault();
		window.coteContactCourant = window.coteContactCourant * -1;
		window.redessinerToutesLesLignes();
	}

	// ROTATION MICRO-MÉTRIQUE DE LA BILLE FANTÔME AUX FLÈCHES GAUCHE / DROITE
	if (['ArrowLeft', 'ArrowRight'].includes(e.key) && window.formeTactiqueSelectionnee && window.formeTactiqueSelectionnee.estGhostBall) {
		const formeGhost = window.formeTactiqueSelectionnee;
		if (formeGhost.cibleCentre && formeGhost.points && formeGhost.points.length > 0) {
			e.preventDefault();

			const ptActuel = formeGhost.points[0];
			let angleActuel = Math.atan2(ptActuel.y - formeGhost.cibleCentre.y, ptActuel.x - formeGhost.cibleCentre.x);

			const pasDegres = e.shiftKey ? 1.0 : 0.2;
			const direction = (e.key === 'ArrowRight') ? -1 : 1; // Inversé pour correspondre au côté de coupe
			angleActuel += direction * ((pasDegres * Math.PI) / 180);

			const resultatGhost = dessinerBilleFantome(0, 0, formeGhost.couleur, formeGhost, angleActuel);
			formeGhost.points = [{ x: resultatGhost.x, y: resultatGhost.y }];
			formeGhost.expireBadgeLe = Date.now() + 2500;

			if (resultatGhost.pctImpact !== null) {
				const panneauImpact = window.dessinsSauvegardes.find(
					d => d.estPointContact && d.lieAGhostId === formeGhost.ghostId
				);
				if (panneauImpact) {
					panneauImpact.pourcentage = resultatGhost.pctImpact;
					panneauImpact.cote = resultatGhost.coteImpact;
				}
			}

			window.redessinerToutesLesLignes();
			return;
		}
	}


	
	
	// DÉPLACEMENT MICRO-MÉTRIQUE DES BILLES AUX FLÈCHES DU CLAVIER
	if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
		if (!window.billeSelectionneeCourante || window.billeSelectionneeCourante.style.display === 'none') {
			return;
		}
		
		// Sécurité existante pour les billes verrouillées manuellement
		const ballId = window.billeSelectionneeCourante.getAttribute('data-id');
		if (window.billesVerrouillees && window.billesVerrouillees.has(ballId)) {
			return;
		}
		
		e.preventDefault();

		let currentX = parseFloat(window.billeSelectionneeCourante.style.left) || 0;
		let currentY = parseFloat(window.billeSelectionneeCourante.style.top) || 0;

		const gridWidth = 754;
		const gridHeight = 364;
		const pasX = gridWidth / 16;
		const pasY = gridHeight / 8;

		const multiplicateur = e.shiftKey ? 1.0 : 0.1;
		const incrementX = pasX * multiplicateur;
		const incrementY = pasY * multiplicateur;

		switch (e.key) {
			case 'ArrowLeft':
				currentX -= incrementX;
				break;
			case 'ArrowRight':
				currentX += incrementX;
				break;
			case 'ArrowUp':
				currentY -= incrementY;
				break;
			case 'ArrowDown':
				currentY += incrementY;
				break;
		}

				const positionClampee = clampPosition(currentX, currentY);
		window.billeSelectionneeCourante.style.left = `${positionClampee.x}px`;
		window.billeSelectionneeCourante.style.top = `${positionClampee.y}px`;

		if (typeof resolveCollisions === "function") {
			// On récupère les coordonnées finales réelles après résolution des collisions et magnétisme
			const coordFinales = resolveCollisions(window.billeSelectionneeCourante);
			
			// NOUVEAU : On affiche et met à jour le badge flottant en direct
			if (typeof mettreAJourAffichagePosition === "function") {
				mettreAJourAffichagePosition(window.billeSelectionneeCourante, coordFinales.x, coordFinales.y);
			}
		}
		if (typeof rafraichirListeLateraleBilles === "function") {
			rafraichirListeLateraleBilles();
		}

	}
    
    // ... reste de votre logique keydown (touche h, z, 9, 0, etc.)

		if (e.key.toLowerCase() === 'h') {
			e.preventDefault();
			if (canvas.style.visibility === 'hidden') {
				canvas.style.visibility = 'visible';
				if (toggleDrawingsCheck) toggleDrawingsCheck.checked = true;
			} else {
				canvas.style.visibility = 'hidden';
				if (toggleDrawingsCheck) toggleDrawingsCheck.checked = false;
			}
			window.redessinerToutesLesLignes();
		}


		if (e.key.toLowerCase() === 'z' && !e.ctrlKey && !e.metaKey) {
			e.preventDefault();
			if (outilActif === 'carre') {
				if (window.tailleCarreCourante === 95) window.tailleCarreCourante = 135;
				else if (window.tailleCarreCourante === 135) window.tailleCarreCourante = 180;
				else window.tailleCarreCourante = 95;
			} else {
				outilActif = 'carre';
			}
			if (outilActif) canvas.style.pointerEvents = 'auto';
			window.redessinerToutesLesLignes();
		}

		if (e.key === '9') {
			e.preventDefault();
			if (outilActif === 'repereX') {
				if (!window.repereXEstUnCercle && window.nombreBranchesRepereX === 4 && window.repereXTexte === null) {
					window.nombreBranchesRepereX = 6;
				} else if (!window.repereXEstUnCercle && window.nombreBranchesRepereX === 6 && window.repereXTexte === null) {
					window.repereXEstUnCercle = true;
				} else if (window.repereXEstUnCercle && window.repereXTexte === null) {
					window.repereXEstUnCercle = false;
					window.repereXTexte = cycleCaracteres[0];
				} else if (window.repereXTexte !== null) {
					const indexActuel = cycleCaracteres.indexOf(window.repereXTexte);
					if (indexActuel >= 0 && indexActuel < cycleCaracteres.length - 1) {
						window.repereXTexte = cycleCaracteres[indexActuel + 1];
					} else {
						window.repereXTexte = null;
						window.nombreBranchesRepereX = 4;
						window.repereXEstUnCercle = false;
					}
				}
			} else {
				outilActif = 'repereX';
				window.nombreBranchesRepereX = 4;
				window.repereXEstUnCercle = false;
				window.repereXTexte = null;
			}
			if (outilActif) canvas.style.pointerEvents = 'auto';
			window.redessinerToutesLesLignes();
		}

			if (e.key === '0') {
			e.preventDefault();
			if (outilActif !== 'effetBlanche') {
				outilActif = 'effetBlanche';
				window.niveauForceCourant = 10; // 50%
			} else {
				window.niveauForceCourant++;
				if (window.niveauForceCourant > 20) {
					outilActif = null;
					window.niveauForceCourant = 0;
				}
			}
			if (outilActif) canvas.style.pointerEvents = 'auto';
			window.redessinerToutesLesLignes();
		}



		if (e.key === 'Escape') {
			outilActif = null;
			if (animationFrameId) {
				cancelAnimationFrame(animationFrameId);
				animationFrameId = null;
			}
			window.redessinerToutesLesLignes();
		}

		if (e.key.toLowerCase() === 'e' || e.key === 'Delete') {
			e.preventDefault();
			canvas.style.pointerEvents = 'auto';
			const aEteEfface = window.detecterEtEffacerDessin(mouseX, mouseY);
			if (!aEteEfface) {
				canvas.style.pointerEvents = 'none';
			}
		}

		// Gestion des zones de grille (1 à 8) avec cycle à 4 états
		if (e.key >= '1' && e.key <= '8') {
			const zoneId = parseInt(e.key, 10);
			const indexZoneExistante = window.dessinsSauvegardes.findIndex(dessin => dessin.estZoneGrille && dessin.zoneId === zoneId);

			if (indexZoneExistante !== -1) {
				const zoneActive = window.dessinsSauvegardes[indexZoneExistante];
				if (!zoneActive.mode || zoneActive.mode === 'standard') {
					zoneActive.mode = 'alternatif'; // État 2 : ZA hachurée
				} else if (zoneActive.mode === 'alternatif') {
					zoneActive.mode = 'sans-inscription-hachure'; // NOUVEAU État 3 : ZA hachures sans texte
				} else if (zoneActive.mode === 'sans-inscription-hachure') {
					zoneActive.mode = 'sans-inscription'; // État 4 : Zone unie sans texte
				} else {
					window.dessinsSauvegardes.splice(indexZoneExistante, 1); // État 5 : Suppression
				}
			} else {
				// État 1 : Premier clic, création de la Zone de Départ (ZD)
				const couleurActive = colorSelect ? colorSelect.value : '#ffffff';
				window.dessinsSauvegardes.push({
					couleur: couleurActive,
					estZoneGrille: true,
					zoneId: zoneId,
					mode: 'standard',
					points: []
				});
			}
			window.redessinerToutesLesLignes();
		}

	});

		// À déclarer un peu plus haut dans votre code avec vos variables d'état (ex: let isDrawing = false;)
	let timerMasquageBadgeClavier = null;

	document.addEventListener('keyup', (e) => {
		if (e.key === 'Shift') {
			isShiftPressed = false;
			canvas.style.pointerEvents = 'none';
			if (isDrawing) finTrace();
		}
		if (e.key === 'Control') {
			isCtrlPressed = false;
		}
		
		// MODIFIÉ : Lance un fondu (fadeout) fluide après un léger délai au relâchement des flèches
				// Lance un fondu (fadeout) fluide après un léger délai au relâchement des flèches
		if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
			if (timerMasquageBadgeClavier) clearTimeout(timerMasquageBadgeClavier);
			
			timerMasquageBadgeClavier = setTimeout(() => {
				const badge = document.getElementById('ball-drag-live-badge');
				if (badge) {
					badge.style.transition = "opacity 0.3s ease";
					badge.style.opacity = "0";
					
					setTimeout(() => {
						if (badge.style.opacity === "0") {
							badge.remove();
						}
					}, 300);
				}
				timerMasquageBadgeClavier = null;
			}, 400);
		}

	});


	window.addEventListener('blur', () => {
		isShiftPressed = false;
		isCtrlPressed = false;
		if (canvas) canvas.style.pointerEvents = 'none';
		if (isDrawing) finTrace();
	});

	function declencherDebutTrace(e) {
	if (window.outilTraceActif !== "select") {
		if (e.cancelable) e.preventDefault();
	}

	const coords = obtenirCoordonneesEvenement(e, table);
	const localX = coords.x;
	const localY = coords.y;

	// === 1. MODE GOMME / ERASE ===
	if (window.outilTraceActif === "erase") {
		const elementSupprime = window.detecterEtEffacerDessin(localX, localY);
		if (elementSupprime) {
			const btnSelect = document.querySelector('.tool-btn[data-tool="select"]');
			if (btnSelect) btnSelect.click();
		}
		return;
	}

	// NOUVEAU - SÉCURITÉ & INTERCEPTION OUTIL POCHES : Récupère la poche sous le canvas
	if (window.outilTraceActif === "paintPocket") {
		if (e.cancelable) e.preventDefault();

		// 1. On désactive temporairement les événements sur le canvas pour lire en dessous
		const canvasTemp = document.getElementById('drawing-canvas');
		if (canvasTemp) canvasTemp.style.pointerEvents = 'none';

		// 2. Récupération des coordonnées physiques de l'écran (Souris ou iPad)
		const clientX = e.touches && e.touches.length > 0 ? e.touches[0].clientX : e.clientX;
		const clientY = e.touches && e.touches.length > 0 ? e.touches[0].clientY : e.clientY;
		const elementSousCurseur = document.elementFromPoint(clientX, clientY);

		// 3. On réactive immédiatement le canvas pour ne pas bloquer les autres outils
		if (canvasTemp) canvasTemp.style.pointerEvents = 'auto';

		// 4. Si l'élément sous le curseur est une poche (ou est à l'intérieur), on lui transmet l'événement
		const pocheCible = elementSousCurseur ? elementSousCurseur.closest('.pocket') : null;
		if (pocheCible) {
			// On déclenche l'événement personnalisé configuré ci-dessous
			pocheCible.dispatchEvent(new CustomEvent('pocheTraversee', { detail: { originalEvent: e } }));
		}
		return;
	}




	// === 2. NOUVEAU : LOGIQUE TACTILE POUR L'OUTIL ZONE ===
	if (window.outilTraceActif === "zoneTactique") {
		// Repères géométriques réels du tapis de jeu
		const gridLeft = 19;
		const gridTop = 18;
		const gridWidth = 754;
		const gridHeight = 364;
		const cols = 4;
		const rows = 2;

		// Sécurité : On s'assure que le clic a bien lieu dans l'espace utile du tapis
		if (localX >= gridLeft && localX <= (gridLeft + gridWidth) && localY >= gridTop && localY <= (gridTop + gridHeight)) {
			
			const pasX = gridWidth / cols;
			const pasY = gridHeight / rows;

			// Déduction automatique des index de cases (0 à 3 horizontales, 0 à 1 verticales)
			const c = Math.floor((localX - gridLeft) / pasX);
			const r = Math.floor((localY - gridTop) / pasY);

			// Conversion en ID unique de zone (1 à 8) basé sur votre formule de grille originale
			const zoneId = (r * cols) + c + 1;

			// Recherche si la zone cliquée possède déjà un calque enregistré
			const indexZoneExistante = window.dessinsSauvegardes.findIndex(dessin => dessin.estZoneGrille && dessin.zoneId === zoneId);

			if (indexZoneExistante !== -1) {
				const zoneActive = window.dessinsSauvegardes[indexZoneExistante];
				if (!zoneActive.mode || zoneActive.mode === 'standard') {
					zoneActive.mode = 'alternatif'; // État 2 : ZA hachurée
				} else if (zoneActive.mode === 'alternatif') {
					zoneActive.mode = 'sans-inscription-hachure'; // NOUVEAU État 3 : ZA hachures sans texte
				} else if (zoneActive.mode === 'sans-inscription-hachure') {
					zoneActive.mode = 'sans-inscription'; // État 4 : Zone unie sans texte
				} else {
					window.dessinsSauvegardes.splice(indexZoneExistante, 1); // État 5 : Suppression
				}
			} else {
				// État 1 : Premier clic, création de la Zone de Départ (ZD)
				const colorSelect = document.getElementById('marker-color');
				const couleurActive = colorSelect ? colorSelect.value : '#ffffff';
				window.dessinsSauvegardes.push({
					couleur: couleurActive,
					estZoneGrille: true,
					zoneId: zoneId,
					mode: 'standard',
					points: []
				});
			}

			// Force le rafraîchissement immédiat du canvas et de l'interface
			window.redessinerToutesLesLignes();
			if (typeof rafraichirListeLateraleBilles === "function") {
				rafraichirListeLateraleBilles();
			}
		}
		return; // On stoppe le script pour cet outil afin d'éviter tout conflit avec le dessin libre
	}

	// === 3. MODE FORMES TACTIQUES (Aperçus fantômes : Cible, Carré, Effet, Contact, Repère X) ===
	const outilTactiqueActif = (window.outilTraceActif !== "select") ? window.outilTraceActif : outilActif;
	if (['cible', 'carre', 'effetBlanche', 'repereX', 'pointContact', 'ghostBall', 'postit'].includes(outilTactiqueActif)) {
		isDrawing = true;

		// APPLICATION DU BRIDAGE DÈS LE PREMIER CLIC DE DÉPÔT
		const posClampee = clampPositionDessin(localX, localY);
		mouseX = posClampee.x;
		mouseY = posClampee.y;

		// Force le premier rendu instantané directement sous le doigt/stylet
		if (!animationFrameId) {
			animationFrameId = requestAnimationFrame(() => {
				window.redessinerToutesLesLignes();
				animationFrameId = null;
			});
		}
		return;
	}

	// === 4. DESSIN LIBRE ET TRACÉS (Crayon, Ligne, Flèche) ===
	if (window.outilTraceActif !== "select") {
		commencerDessin(e);
	}
}



function clampPositionDessin(x, y) {
    // Permet au tracé de déborder légèrement sur le cadre en bois (ex: de 0 à la taille complète de la table)
    let minX = 0 + 16,
        maxX = 792 -15,
        minY = 0 + 16,
        maxY = 400 -16;

    if (x < minX) x = minX;
    if (x > maxX) x = maxX;
    if (y < minY) y = minY;
    if (y > maxY) y = maxY;

    return { x, y };
}



	function declencherMouvementTrace(e) {
    // Extrait les coordonnées exactes sous le doigt ou le stylet
    const coords = obtenirCoordonneesEvenement(e, table);
    let x = coords.x;
    let y = coords.y;

        // === EN DIRECT SUR IPAD - RAFRAÎCHIT L'APERÇU FANTÔME AU GLISSEMENT ===
    const outilCourant = (window.outilTraceActif !== "select") ? window.outilTraceActif : outilActif;
    const listeFormesTactiques = ['cible', 'carre', 'effetBlanche', 'repereX', 'pointContact', 'ghostBall', 'postit'];
    if (listeFormesTactiques.includes(outilCourant)) {
        if (e.cancelable) e.preventDefault();

        if (outilCourant === 'postit') {
            mouseX = x;
            mouseY = y;
        } else {
            const posClampee = clampPositionDessin(x, y);
            mouseX = posClampee.x;
            mouseY = posClampee.y;
        }

        if (!animationFrameId) {
            animationFrameId = requestAnimationFrame(() => {
                window.redessinerToutesLesLignes();
                animationFrameId = null;
            });
        }
        return;
    }


    // === LOGIQUE DE TRACÉ DE LIGNES CLASSIQUE MODIFIÉE ===
    if (!isDrawing || !currentLine) return;
    if (e.cancelable) e.preventDefault();

    // Application stricte de la nouvelle limite sur le tracé actif
    const posClampee = clampPositionDessin(x, y);
    x = posClampee.x;
    y = posClampee.y;

    if (currentLine.estDroite) {
        let targetX = x;
        let targetY = y;
        if (typeof calculerSnapGrille === "function") {
            const pointAimante = calculerSnapGrille(x - 12, y - 12, null, true);
            targetX = pointAimante.x + 12;
            targetY = pointAimante.y + 12;
        }

        window.redessinerToutesLesLignes();
        configurerStyleDessin(currentLine.couleur, currentLine.estPointille);
        ctx.beginPath();
        ctx.moveTo(startPoint.x, startPoint.y);
        ctx.lineTo(targetX, targetY);
        ctx.stroke();
        if (currentLine.avecFleche) {
            dessinerPointeFleche(startPoint.x, startPoint.y, targetX, targetY, currentLine.couleur);
        }
        currentLine.points = [startPoint, { x: targetX, y: targetY }];
    } else {
        ctx.lineTo(x, y);
        ctx.stroke();
        currentLine.points.push({ x, y });
    }
}


	async function declencherFinTrace(e) {
		// === VALIDATION DU DÉPÔT AU RELÂCHEMENT SUR LA TABLE UNIQUEMENT ===
		const outilTactiqueActif = (window.outilTraceActif !== "select") ? window.outilTraceActif : outilActif;
		const listeFormesTactiques = ['cible', 'carre', 'effetBlanche', 'repereX', 'pointContact', 'ghostBall', 'postit'];

		if (listeFormesTactiques.includes(outilTactiqueActif)) {
			// Sécurité : si isDrawing est faux (ex: clic sur un bouton de la palette pour faire tourner), on ne fait rien !
			if (!isDrawing) return;

			// Sécurité supplémentaire : on vérifie que le relâchement a bien lieu sur la table/canvas
			if (e && e.target && !table.contains(e.target)) {
				isDrawing = false;
				return;
			}

			const couleurActive = window.billeSelectionneeCourante ?
				window.billeSelectionneeCourante.style.backgroundColor :
				(colorSelect ? colorSelect.value : '#ffffff');

			let nouvelElement = {
				couleur: couleurActive,
				points: [{
					x: mouseX,
					y: mouseY
				}]
			};
				
if (outilTactiqueActif === 'ghostBall') {
	const resultatGhost = dessinerBilleFantome(mouseX, mouseY, couleurActive);
	const idLiaisonGhost = Date.now(); // Identifiant unique de liaison

	nouvelElement.estGhostBall = true;
	nouvelElement.ghostId = idLiaisonGhost;
	nouvelElement.points = [{ x: resultatGhost.x, y: resultatGhost.y }];
	nouvelElement.cibleCentre = resultatGhost.cibleCentre;
	nouvelElement.blancheCentre = resultatGhost.blancheCentre;
	nouvelElement.couleurCible = resultatGhost.couleurCible;
	


	// --- DÉPÔT AUTOMATIQUE DES PANNEAUX IMPACT ET EFFET LIÉS À CE GHOST ---
	if (resultatGhost.blancheCentre) {
		const milieuTableY = 200;

		// 1. Panneau Quantité d'Impact (décalé légèrement à gauche : X = 310)
		window.dessinsSauvegardes.push({
			couleur: resultatGhost.couleurCible || couleurActive,
			estPointContact: true,
			lieAGhostId: idLiaisonGhost,
			pourcentage: resultatGhost.pctImpact,
			cote: resultatGhost.coteImpact,
			points: [{ x: 310, y: milieuTableY }]
		});

		// 2. Panneau Effets Bille Blanche (décalé légèrement à droite : X = 480)
		// S'ajoute uniquement s'il n'y en a pas déjà un sur le tapis
		const effetExistant = window.dessinsSauvegardes.find(d => d.estEffetBlanche);
		if (!effetExistant) {
			window.dessinsSauvegardes.push({
				couleur: '#ffffff',
				estEffetBlanche: true,
				lieAGhostId: idLiaisonGhost,
				force: window.niveauForceCourant || 4, // 4 = 20% (équivalent de votre ancien 2)

				pointEffet: window.indexPointEffetCourant || 0,
				points: [{ x: 480, y: milieuTableY }]
			});
		}
	}

	// Durée d'affichage du badge après le dépôt (2500 ms = 2,5 secondes)
	const DUREE_AFFICHAGE_MS = 2500;
	nouvelElement.expireBadgeLe = Date.now() + DUREE_AFFICHAGE_MS;

	
}




				if (outilTactiqueActif === 'cible') {
					nouvelElement.estCible = true;
					nouvelElement.quadrant = window.quadrantCibleCourant || 0;
				}
				if (outilTactiqueActif === 'carre') {
					nouvelElement.estCarre = true;
					nouvelElement.taille = window.tailleCarreCourante || 95;
				}
				if (outilTactiqueActif === 'repereX') {
					nouvelElement.estRepereX = true;
					nouvelElement.estUnCercle = window.repereXEstUnCercle;
					nouvelElement.branches = window.nombreBranchesRepereX;
					nouvelElement.texte = window.repereXTexte;
				}
				if (outilTactiqueActif === 'effetBlanche') {
					nouvelElement.estEffetBlanche = true;
					nouvelElement.force = window.niveauForceCourant;
					nouvelElement.pointEffet = window.indexPointEffetCourant || 0;
				}
				if (outilTactiqueActif === 'pointContact') {
					nouvelElement.estPointContact = true;
					nouvelElement.pourcentage = window.pourcentageContactCourant;
					nouvelElement.cote = window.coteContactCourant;
				}
			if (outilTactiqueActif === 'postit') {
	isDrawing = false;
	outilActif = null;
	const resultat = await ouvrirModalePostIt({}, false);
	if (!resultat || resultat.texte.trim() === "") {
		window.redessinerToutesLesLignes();
		return;
	}
	nouvelElement.estPostIt = true;
	nouvelElement.texte = resultat.texte;
	nouvelElement.couleurFond = resultat.couleur;
	nouvelElement.taillePolice = resultat.taillePolice;
	nouvelElement.alignement = resultat.alignement;
	nouvelElement.transparent = resultat.transparent;
	
}




							window.dessinsSauvegardes.push(nouvelElement);

			// Sélectionne automatiquement le Ghost dès son dépôt sur la table
			if (outilTactiqueActif === 'ghostBall') {
				window.formeTactiqueSelectionnee = nouvelElement;

				if (window.billeSelectionneeCourante) {
					window.billeSelectionneeCourante.style.outline = 'none';
					window.billeSelectionneeCourante.style.outlineOffset = '';
					window.billeSelectionneeCourante = null;
					if (typeof rafraichirListeLateraleBilles === "function") rafraichirListeLateraleBilles();
				}
			}

			// Nettoyage des états
			isDrawing = false;
			outilActif = null;

			// Retour systématique à l'outil Sélection après le dépôt de n'importe quelle forme tactique
			const btnSelect = document.querySelector('.tool-btn[data-tool="select"]');
			if (btnSelect) {
				if (typeof gererLogiquePalette === "function") {
					gererLogiquePalette(btnSelect, { preventDefault: () => {}, cancelable: false });
				} else {
					btnSelect.click();
				}
			}

			if (typeof window.redessinerToutesLesLignes === "function") window.redessinerToutesLesLignes();
			return;

		}

		// Fin de tracé standard (Crayon, Ligne, Flèche) pour PC/iPad
		finTrace();
		if (window.outilTraceActif === "select") {
			canvas.style.pointerEvents = 'none';
		} else {
			canvas.style.pointerEvents = 'auto';
		}
	}


function commencerDessin(e) {
	// CORRECTION ESSENTIELLE : Nettoie l'aperçu clavier pour éviter la superposition parasite de formes
	outilActif = null;
	isDrawing = true;

	const coords = obtenirCoordonneesEvenement(e, table);
	let x = coords.x;
	let y = coords.y;

	// APPLICATION DU BRIDAGE SUR LE POINT DE DÉPART INITIAL
	const posClampee = clampPositionDessin(x, y);
	x = posClampee.x;
	y = posClampee.y;

	// --- [NOUVEAU] : AIMANTATION AU CENTRE SI PROCHE DU BORD DE LA BILLE (Seuil : 8px) OU D'UN GHOST ---
	const forceLigneDroite = (window.outilTraceActif === "line" || window.outilTraceActif === "arrow") || (window.outilTraceActif === "select" && (e.ctrlKey || e.metaKey || isCtrlPressed));
	
	if (forceLigneDroite) {
		let billeProche = null;
		let distanceMinBord = 8; // Tolérance de 8 pixels par rapport au contour

		activeBalls.forEach(ball => {
			if (ball.style.display !== 'none') {
				// Centre exact de la bille (Position + Rayon de 12px)
				const ballX = (parseFloat(ball.style.left) || 0) + 12;
				const ballY = (parseFloat(ball.style.top) || 0) + 12;

				// Distance absolue entre le clic et le centre de la bille
				const distanceAuCentre = Math.sqrt(Math.pow(x - ballX, 2) + Math.pow(y - ballY, 2));
				
				// Distance par rapport au bord de la bille (valeur absolue pour gérer l'intérieur et l'extérieur)
				const distanceAuBord = Math.abs(distanceAuCentre - 12);

				if (distanceAuBord < distanceMinBord) {
					distanceMinBord = distanceAuBord;
					billeProche = { x: ballX, y: ballY };
				}
			}
		});

		// 1. Si le clic est proche du bord d'une bille réelle, on commence au centre de celle-ci
		if (billeProche) {
			x = billeProche.x;
			y = billeProche.y;
		} 
		// 2. SINON, vérification de la proximité avec une bille fantôme (Ghost)
		else {
			let ghostProche = null;
			let distMinGhost = 18; // Rayon d'attraction autour du centre du ghost

			window.dessinsSauvegardes.forEach(dessin => {
				if (dessin.estGhostBall && dessin.points && dessin.points.length > 0) {
					const ptGhost = dessin.points[0];
					const dist = Math.hypot(x - ptGhost.x, y - ptGhost.y);
					if (dist < distMinGhost) {
						distMinGhost = dist;
						ghostProche = ptGhost;
					}
				}
				

			});

			if (ghostProche) {
				x = ghostProche.x;
				y = ghostProche.y;
			} 
			// 3. SINON, repli sur les anciennes logiques (extrémités de lignes ou snapping de grille)
			else {
				let pointExtremiteProche = null;
				let distanceMinimale = 8; 

				window.dessinsSauvegardes.forEach(dessin => {
					if (dessin.points && dessin.points.length >= 2 && (dessin.estDroite || dessin.avecFleche)) {
						const ptDepart = dessin.points[0];
						const ptArrivee = dessin.points[dessin.points.length - 1];

						const distDepart = Math.sqrt(Math.pow(x - ptDepart.x, 2) + Math.pow(y - ptDepart.y, 2));
						if (distDepart < distanceMinimale) {
							distanceMinimale = distDepart;
							pointExtremiteProche = ptDepart;
						}

						const distArrivee = Math.sqrt(Math.pow(x - ptArrivee.x, 2) + Math.pow(y - ptArrivee.y, 2));
						if (distArrivee < distanceMinimale) {
							distanceMinimale = distArrivee;
							pointExtremiteProche = ptArrivee;
						}
					}
				});

				if (pointExtremiteProche) {
					x = pointExtremiteProche.x;
					y = pointExtremiteProche.y;
				} else if (typeof calculerSnapGrille === "function") {
					const pointAimante = calculerSnapGrille(x - 12, y - 12, null, true);
					x = pointAimante.x + 12;
					y = pointAimante.y + 12;
				}
			}
		}
	}

	canvas.style.pointerEvents = 'none';
	const clientX = e.touches && e.touches.length > 0 ? e.touches[0].clientX : e.clientX;
	const clientY = e.touches && e.touches.length > 0 ? e.touches[0].clientY : e.clientY;
	const elementSousCurseur = document.elementFromPoint(clientX, clientY);
	canvas.style.pointerEvents = 'auto';

	let billeSousCurseur = elementSousCurseur ? elementSousCurseur.closest('.ball') : null;
	let couleurActive = colorSelect ? colorSelect.value : '#ffffff';

	if (billeSousCurseur) {
		if (window.billeSelectionneeCourante && window.billeSelectionneeCourante !== billeSousCurseur) {
			window.billeSelectionneeCourante.style.outline = 'none';
		}
		window.billeSelectionneeCourante = billeSousCurseur;
		billeSousCurseur.style.outline = '2px solid #ffffff';
		billeSousCurseur.style.outlineOffset = '2px';
		couleurActive = billeSousCurseur.style.backgroundColor;
	} else {
		if (window.billeSelectionneeCourante) {
			couleurActive = window.billeSelectionneeCourante.style.backgroundColor;
		}
	}

	

	
	const modeDashed = dashedCheck ? dashedCheck.checked : false;
	configurerStyleDessin(couleurActive, modeDashed);
	ctx.beginPath();
	ctx.moveTo(x, y);
	startPoint = {
		x,
		y
	};

	let forceFleche = false;
	if (window.outilTraceActif !== "select") {
		forceFleche = (window.outilTraceActif === "arrow");
	} else {
		forceFleche = forceLigneDroite && (e.shiftKey || isShiftPressed);
	}

	currentLine = {
		couleur: couleurActive,
		estDroite: forceLigneDroite,
		avecFleche: forceFleche,
		estPointille: modeDashed,
		points: [{
			x,
			y
		}]
	};
}

	function finTrace() {
		if (isDrawing && currentLine) {
			if (currentLine.points.length >= 2) {
				window.dessinsSauvegardes.push(currentLine);
			}
			isDrawing = false;
			currentLine = null;
			startPoint = null;
		}
	}

	// === ATTACHEMENT DES ÉCOUTEURS DYNAMIQUES HYBRIDES ===
	canvas.addEventListener('mousedown', (e) => {
		if (e.button === 0 || e.button === 2) declencherDebutTrace(e);
	});
	canvas.addEventListener('touchstart', declencherDebutTrace, {
		passive: false
	});

	table.addEventListener('mousedown', (e) => {
		
		// [CORRECTIF SÉCURITÉ CLICK DROIT] : Bloque le dessin libre au clic droit en mode lecture seule
		if (window.isViewMode) {
			if (e.button === 2) e.preventDefault();
			return;
		}
		
		if (window.outilTraceActif === "select" && e.button === 2) {
			canvas.style.pointerEvents = 'auto';
			commencerDessin(e);
		}
		if (e.target === table && e.button === 0) {
			if (window.billeSelectionneeCourante) {
				window.billeSelectionneeCourante.style.outline = 'none';
				window.billeSelectionneeCourante = null;

				if (typeof rafraichirListeLateraleBilles === "function") {
					rafraichirListeLateraleBilles();
				}

				const displayEl = document.getElementById('ball-position-display');
				if (displayEl) {
					displayEl.innerText = "Position de la bille : Aucune sélectionnée";
				}
			}
		}
	});

	document.addEventListener('mousemove', declencherMouvementTrace);
	document.addEventListener('touchmove', declencherMouvementTrace, {
		passive: false
	});
	document.addEventListener('mouseup', declencherFinTrace);
	document.addEventListener('touchend', declencherFinTrace);

	table.addEventListener('contextmenu', e => e.preventDefault());
	canvas.addEventListener('contextmenu', e => e.preventDefault());

	
async function editerPostIt(forme) {
	if (!forme || !forme.estPostIt) return;
	const resultat = await ouvrirModalePostIt(forme, true);
	if (resultat !== null && resultat.texte.trim() !== "") {
		forme.texte = resultat.texte;
		forme.couleurFond = resultat.couleur;
		forme.taillePolice = resultat.taillePolice;
		forme.alignement = resultat.alignement;
		forme.transparent = resultat.transparent;
		forme.gras = resultat.gras;

		window.redessinerToutesLesLignes();
	}
}

let timerBadgeEpaisseur = null;

window.afficherBadgeEpaisseurTemporaire = function(forme, coordsClic) {
	const tableEl = document.getElementById('pool-table');
	if (!tableEl) return;

	let badge = document.getElementById('line-thickness-live-badge');
	if (!badge) {
		badge = document.createElement('div');
		badge.id = 'line-thickness-live-badge';
		badge.style.cssText = `
			position: absolute;
			background-color: rgba(11, 15, 23, 0.94);
			color: #ffffff;
			font-family: system-ui, -apple-system, sans-serif;
			font-weight: 700;
			font-size: 12px;
			padding: 5px 10px;
			border-radius: 8px;
			border: 1px solid rgba(255, 255, 255, 0.25);
			box-shadow: 0 4px 12px rgba(0, 0, 0, 0.55);
			pointer-events: none;
			white-space: nowrap;
			z-index: 1005;
			display: flex;
			align-items: center;
			gap: 8px;
			transform: translate(-50%, -100%);
			transition: opacity 0.25s ease;
		`;
		tableEl.appendChild(badge);
	}

	const ep = forme.epaisseur || 3;
	const labelsEpaisseur = { 2: "Fin", 3: "Normal", 5: "Moyen", 8: "Épais" };
	const nomPalier = labelsEpaisseur[ep] || `${ep} px`;
	const couleurTrait = forme.couleur || "#ffffff";

	// Point de référence : endroit cliqué ou milieu du tracé
	let refX = coordsClic?.x;
	let refY = coordsClic?.y;
	if (refX === undefined || refY === undefined) {
		const midIdx = Math.floor(forme.points.length / 2);
		refX = forme.points[midIdx].x;
		refY = forme.points[midIdx].y;
	}

	const posX = Math.max(60, Math.min(732, refX));
	const posY = Math.max(44, refY - 14);

	badge.innerHTML = `
		<span style="display:inline-block; width:18px; height:${ep}px; background:${couleurTrait}; border-radius:99px;"></span>
		<span>${nomPalier} · ${ep} px</span>
	`;

	badge.style.left = `${posX}px`;
	badge.style.top = `${posY}px`;
	badge.style.opacity = "1";

	if (timerBadgeEpaisseur) clearTimeout(timerBadgeEpaisseur);
	timerBadgeEpaisseur = setTimeout(() => {
		badge.style.opacity = "0";
		setTimeout(() => {
			if (badge.style.opacity === "0") badge.remove();
		}, 260);
	}, 1100);
}

function cyclerEpaisseurTrace(forme, coordsClic = null) {
	const palierEpaisseurs = new Array(3, 5, 8, 2);
	const actuelle = forme.epaisseur || 3;
	const idx = palierEpaisseurs.indexOf(actuelle);
	forme.epaisseur = palierEpaisseurs[(idx + 1) % palierEpaisseurs.length];
	window.formeTactiqueSelectionnee = forme;
	window.redessinerToutesLesLignes();
	window.afficherBadgeEpaisseurTemporaire(forme, coordsClic);

}


// Détection du double-tap tactile sur iPad / iPhone (Post-It & Épaisseur de tracé)
let dernierTapElement = 0;
let dernierElementTape = null;

table.addEventListener('touchstart', (e) => {
	if (window.isViewMode || window.outilTraceActif !== "select") return;
	if (e.touches.length > 1) return;

	const coords = obtenirCoordonneesEvenement(e, table);
	const forme = window.trouverFormeTactiqueProche(coords.x, coords.y);
	if (!forme) {
		dernierElementTape = null;
		return;
	}

	const estTraceModifiable = !forme.estZoneGrille && (
		forme.estDroite ||
		forme.avecFleche ||
		(!forme.estCible && !forme.estCarre && !forme.estEffetBlanche && !forme.estRepereX && !forme.estPointContact && !forme.estGhostBall && !forme.estPostIt && forme.points?.length >= 2)
	);

	if (forme.estPostIt || estTraceModifiable) {
		const maintenant = Date.now();
		const delai = maintenant - dernierTapElement;

		if (dernierElementTape === forme && delai > 40 && delai < 320) {
			if (e.cancelable) e.preventDefault();
			isDraggingForme = false;
			dernierTapElement = 0;
			dernierElementTape = null;

			if (forme.estPostIt) {
				setTimeout(() => editerPostIt(forme), 10);
			} else {
				cyclerEpaisseurTrace(forme, coords);
			}
		} else {
			dernierTapElement = maintenant;
			dernierElementTape = forme;
		}
	}
}, { passive: false });

// Écouteur double-clic PC / Mac (Post-It & Épaisseur de tracé)
table.addEventListener('dblclick', (e) => {
	if (window.isViewMode || window.outilTraceActif !== "select") return;
	const coords = obtenirCoordonneesEvenement(e, table);
	const forme = window.trouverFormeTactiqueProche(coords.x, coords.y);
	if (!forme) return;

	const estTraceModifiable = !forme.estZoneGrille && (
		forme.estDroite ||
		forme.avecFleche ||
		(!forme.estCible && !forme.estCarre && !forme.estEffetBlanche && !forme.estRepereX && !forme.estPointContact && !forme.estGhostBall && !forme.estPostIt && forme.points?.length >= 2)
	);

	if (forme.estPostIt) {
		editerPostIt(forme);
	} else if (estTraceModifiable) {
		cyclerEpaisseurTrace(forme, coords);
	}
});





	setTimeout(resizeCanvas, 100);
});