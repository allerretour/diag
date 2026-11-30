/**
 * ====================================================================
 * CONFIGURATION PAR DÉFAUT : VISUALISATEUR (READ-ONLY)
 * ÉDITION ACTIVE UNIQUEMENT VIA ?mode=edit OU ?edit=true
 * ====================================================================
 */
const urlParams = new URLSearchParams(window.location.search);

// Par défaut (pas d'argument) = view mode actif (true). 
// On passe à l'éditeur (false) uniquement si mode=edit ou edit=true est détecté.

// window.isViewMode = !(urlParams.get('mode') === 'xxxx' || urlParams.get('edit') === 'xxxx');

window.isViewMode = (urlParams.get('mode') === 'view' || urlParams.get('view') === 'true');

/**
 * ====================================================================
 * LABELS DES PANNEAUX TACTIQUES (FRANÇAIS PAR DÉFAUT / ?lang=en)
 * ====================================================================
 */
const estAnglais = (urlParams.get('lang') || '').toLowerCase() === 'en';

// --- Panneau Quantité d'Impact (Contact) ---
window.LBL_CONTACT_TITRE  = estAnglais ? "CUT ANGLE / HIT" : "QUANTITÉ D'IMPACT";
window.LBL_CONTACT_PLEIN  = estAnglais ? "FULL BALL HIT"   : "IMPACT PLEIN";
window.LBL_CONTACT_GAUCHE = estAnglais ? "LEFT"            : "GAUCHE";
window.LBL_CONTACT_DROITE = estAnglais ? "RIGHT"           : "DROITE";

// --- Panneau Effets Bille Blanche ---
window.LBL_EFFET_TITRE    = estAnglais ? "SPIN"  : "EFFET";
window.LBL_EFFET_FORCE    = estAnglais ? "SPEED" : "FORCE";
window.LBL_EFFETS_LISTE   = estAnglais
	? ["NONE", "FOLLOW", "DRAW", "LEFT", "RIGHT", "FOLLOW L.", "FOLLOW R.", "DRAW L.", "DRAW R."]
	: ["AUCUN", "COULÉ", "RÉTRO", "GAUCHE", "DROITE", "COULÉ G.", "COULÉ D.", "RÉTRO G.", "RÉTRO D."];

// --- Titre du Panneau Latéral des Billes ---
window.LBL_SIDEBAR_TITRE  = estAnglais ? "Balls on the table" : "Billes sur la table";
window.LBL_BILLE_ENLEVEE  = estAnglais ? "(removed)" : "(enlevée)";


// --- Nuancier Officiel des Billes de Billard ---
const ballColors = {
	1: '#f1c40f', // Jaune
	2: '#2980b9', // Bleu
	3: '#e74c3c', // Rouge
	4: '#8e44ad', // Violet
	5: '#e67e22', // Orange
	6: '#27ae60', // Vert
	7: '#a0522d', // Marron (Sienna)
	8: '#000000'  // Noir
};

// --- Ordre de Défilement Tactique (Touche 9 / Repère X) ---
const cycleCaracteres = ["A", "B", "C", "D", "E", "F", "🎯", "🔵","🔹", "1", "2", "3", "4", "5", "6"];

// --- Paramètres de Rendu de Force (Touche 0 / Effets) ---
const labelsForce = {
	1: "DOUX",
	2: "MOYEN",
	3: "FORT",
	4: "MAX"
};

// --- Paramètres de Rendu de Force (Touche 0 / Effets) ---
const couleursForce = {
	1: "#2ecc71", 2: "#2ecc71", 3: "#82e0aa", // Doux (10% - 30%)
	4: "#f1c40f", 5: "#f1c40f", 6: "#f39c12", // Moyen (40% - 60%)
	7: "#e67e22", 8: "#e67e22",               // Fort (70% - 80%)
	9: "#e74c3c", 10: "#e74c3c"               // Max (90% - 100%)
};

/**
 * ====================================================================
 * CENTRALISATION DES VARIABLES GLOBALES TACTIQUES & CONFIGURATION
 * ====================================================================
 */

// --- Sauvegardes et États des Éléments du Tapis ---
window.dessinsSauvegardes = [];       // Stocke l'historique des tracés, cibles et zones
window.billeSelectionneeCourante = null; // Mémorise la bille HTML sous le focus actif
window.billesVerrouillees = new Set(); // Contient les IDs des billes verrouillées (bloquées au mouvement)

// --- Gestion des Outils et de la Palette ---
window.outilTraceActif = "select";    // Outil actif en cours d'utilisation
window.dernierOutilValide = "select"; // Mémoire de l'outil précédent pour les retours automatiques

// --- Configuration de l'Outil : Repère X (Touche 9) ---
window.nombreBranchesRepereX = 6;     // Stocke le nombre de branches courant (4 ou 6)
window.repereXEstUnCercle = false;    // Indique si le repère a basculé en mode cercle
window.repereXTexte = null;           // Stocke la lettre ou le symbole actif du cycle

// --- Configuration de l'Outil : Carré (Touche Z) ---
window.tailleCarreCourante = 95;      // Dimension active du carré en pixels (95, 135 ou 180)

// --- Configuration de l'Outil : Cible (Touche T) ---
window.quadrantCibleCourant = 0;      // Index du quadrant actif (0: BD, 1: BG, 2: HG, 3: HD)

// --- Configuration de l'Outil : Effet Blanche (Touche 0) ---
window.niveauForceCourant = 5;        // Force sélectionnée (0: désactivé, 1: 25%, 2: 50%, 3: 75%, 4: 100%)
window.indexPointEffetCourant = 0;    // NOUVEAU : 0 = Centre, 1 à 8 = Points périphériques

// --- Configuration de l'Outil : Point de Contact (Touche P) ---
window.pourcentageContactCourant = 100; // Quantité d'impact courante (0 à 100%)
window.coteContactCourant = 1;        // Côté de l'impact (1 = Gauche, -1 = Droite)

// --- Identité Visuelle ---
window.logoBase64Courant = null;      // Stocke la chaîne Base64 du logo personnalisé

// --- Mémoire Tactile (Spécifique iPad / Gestes) ---
window.historiqueTapsBilles = {};     // Enregistre l'horodatage des taps pour la détection du double-tap
window.timersSelectionBilles = {};    // Stocke les instances de timers pour discriminer tap simple et double-tap


// --- Couleur fixe globale pour l'outil de cible tactique ---
window.COULEUR_CIBLE_TACTIQUE = '#cbd5e1'; // Gris pâle

window.COULEUR_CARRE_TACTIQUE = '#cbd5e1'; // Gris pâle pour le carré

document.addEventListener("DOMContentLoaded", () => {
	const sidebarTitre = document.querySelector('#balls-sidebar h3');
	if (sidebarTitre) {
		const noeudTexte = Array.from(sidebarTitre.childNodes).find(
			n => n.nodeType === Node.TEXT_NODE && n.textContent.trim() !== ""
		);
		if (noeudTexte) {
			noeudTexte.textContent = window.LBL_SIDEBAR_TITRE + " ";
		} else {
			sidebarTitre.textContent = window.LBL_SIDEBAR_TITRE;
		}
	}
});

