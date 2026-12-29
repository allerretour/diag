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
window.LBL_CONTACT_AUCUN  = estAnglais ? "NO HIT"          : "AUCUN IMPACT";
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


// --- Signature fixe affichée au bas des cartons vidéo ---
window.TEXTE_BAS_CARTON = "📖 https://allerretour.ca • 📷 https://www.instagram.com/aeuuidvdps";




window.TRAD_OUTILS = estAnglais ? {

	titreApp: "Diagram Designer",

	plAdd: "+ Add",
	plZip: "📦 ZIP",
	plVideo: "🎬 Video",
	cartonEtape: "DIAGRAM {n} / {total}",
	
	// --- MODAL POST-IT / NOTE (EN) ---
	postitTitreEdit:     "Edit Tactical Note",
	postitTitreNew:      "New Tactical Note",
	postitBtnPuce:       "• Bullet",
	postitTitlePuce:     "Add a bullet point",
	postitTitleGras:     "Bold text",
	postitTitleGauche:   "Align left",
	postitTitleCentre:   "Center",
	postitTitleDroite:   "Align right",
	postitBtnTransp:     "👻 Transp.",
	postitTitleTransp:   "Transparent background",
	postitPlaceholder:   "Enter your tactical note...",
	postitLblCouleur:    "Color:",
	postitCouleurs:      { Jaune: "Yellow", Vert: "Green", Bleu: "Blue", Rose: "Pink", Orange: "Orange", Blanc: "White" },
	postitBtnAnnuler:    "Cancel",
	postitBtnValider:    "Save",


	// --- MODAL GUIDE (EN) ---
	
	guideTitre:        "⌨️ Shortcuts & Tips Guide",
	guideGrpFormes:    "🎨 Tactical Shapes & Simulation",
	guideG:            "<strong>Ghost Ball</strong>: Calculates hit percentage, cut angle, and trajectories.",
	guideArrowsGhost:  "<strong>Fine-tune Ghost</strong>: Rotates angle by 0.2° (+ <kbd>Shift</kbd>: 1°).",
	guideSpaceGhost:   "<strong>Animate Shot (Ghost)</strong>: Plays the shot simulation or resets balls to start.",
	guideGhostHandles: "<strong>Ghost Trajectories</strong>: Drag green/amber handles to adjust post-impact paths.",
	guideT:            "<strong>Aiming Target</strong> (Press <kbd>T</kbd> again to rotate number quadrant).",
	guideZ:            "<strong>Zone Square</strong> (Press <kbd>Z</kbd> again to cycle sizes: S, M, L).",
	guide9:            "<strong>Marker X</strong> (Press <kbd>9</kbd> again for 4/6-point Star, Circle, Letters, or Numbers).",
	guide0:            "<strong>Cue Ball Spin</strong> (Click on the cue ball or drag the speed gauge).",
	guideP:            "<strong>Contact Point</strong>: Cycles from 100% to 0% (<kbd>Shift</kbd> flips Left / Right).",
	guideEsc:          "Cancel active tool and hide ghost preview.",
	guideGrpZones:     "📐 Table Zones (Grid 1 to 8)",
	guideZones:        "<strong>5-step cycle</strong>: 1. Start (ZD) → 2. Hatched Arrival (ZA) → 3. Hatched (no text) → 4. Solid (no text) → 5. Remove.",
	guideGrpDessin:    "🖌️ Drawing, Notes & Editing",
	keyEspace:         "Space",
	keyClicDroit:      "Right-Click",
	keyGlisser:        "Drag",
	keyDblClic:        "Double-Click",
	keyClicGauche:     "Left-Click",
	keyClicDroitListe: "Right-Click (List)",
	guideClicDroit:    "Quick <strong>Freehand drawing</strong> (even while in Select mode).",
	guideCtrlDrag:     "Draw a <strong>Straight Line</strong> (hold <kbd>Shift</kbd> as well for an <strong>Arrow</strong>).",
	guideCurveShift:   "<strong>Curve an arrow</strong> (amber handle) or move panels freely without snapping.",
	guideDblClicEdit:  "Cycles <strong>line thickness</strong> (Thin, Normal, Medium, Thick) or edits a <strong>Note</strong>.",
	guidePockets:      "<strong>Pockets Tool</strong>: <strong>Click</strong> to mark a target pocket, <strong>Double-Click</strong> to reset it.",
	guideEffacer:      "<strong>Erase element</strong> selected or under the cursor.",
	guideUndo:         "<strong>Undo</strong> last drawing or added element.",
	guideHide:         "<strong>Hide / Show</strong> all drawings (also works in read-only view mode).",
	guideDragDrop:     "<strong>Drag & Drop</strong> <code>.diag</code> or <code>.zip</code> files anywhere to load or append a series.",
	guideGrpBilles:    "🎱 Ball Management",
	guideSelectBall:   "Select a ball (automatically sets the active marker color).",
	guideArrowsBall:   "<strong>Micro-move</strong> selected ball (+ <kbd>Shift</kbd>: move by one full grid unit).",
	guideHideBall:     "<strong>Remove / Restore</strong> a ball (on the table or in the sidebar list).",
	guideLockBall:     "<strong>Lock 🔒 / Unlock</strong> a ball position (Long press on iPad).",




	optTitre:       "⚙️ Configuration Options",
	optLblTitre:    "Configuration title",
	optChkTitre:    "Title",
	optPhTitre:     "Ex: Bank shot, Starting position...",
	optLblDesc:     "Description & Tactical notes",
	optPhDesc:      "Add details about spin, shot speed, or drill objective...",
	optExport:      "Exp.",
	optLien:        "🔗 Link",
	optPos:         "Pos.",
	optNotes:       "👁️ Notes",
	optProgX:       "progX",
	optAGenerer:    "to generate:",
	optManche1:     "1 rack",
	optManche2:     "2 racks",
	optManche3:     "3 racks",
	optManche4:     "4 racks",
	optManche5:     "5 racks",
	optManche6:     "6 racks",
	optManche7:     "7 racks",
	optManche8:     "8 racks",
	optManche9:     "9 racks",
	optManche10:    "10 racks (default)",
	optManche11:    "11 racks",
	optManche12:    "12 racks",
	optManche13:    "13 racks",
	optManche14:    "14 racks",
	optManche15:    "15 racks",
	optGrpLibre:    "Free Mode",
	optBilleSeule:  "⚪ Cue only",
	optGrpAuto:     "Official Games (Auto)",
	optJeu8:        "8-Ball (15)",
	optJeu141:      "14.1 Straight Pool (Re-rack 14+1)",
	optJeu9:        "9-Ball (9)",
	optJeu9Mr:      "9-Ball (Matchroom - 9 on Apex)",
	optJeu10:       "10-Ball (10)",
	optListeBilles: "Ball list",
	optCouleurTapis:"🟢 Cloth Color",
	optTapisVert:   "Club Green",
	optTapisBleu:   "Tournament Blue",
	optTapisGris:   "Modern Gray",
	optChargerLogo: "Upload a custom Logo:",
	optChkLogo:     "Logo",
	optResetLogo:   "Reset Logo",

	

	chkGrille:  "📏 Grid",
	chkHD:      "🧮 HD 16x8",
	chkDessins: "✒️ Drawings/Lines",

	titrePalette: "Drawing & Tactical Tools",

	notesTitreDefaut: "My pool configuration",
	notesSansTitre:   "Untitled configuration",
	notesDescDefaut:  "No description or tactical note entered.",
	notesFermer:      "❌",


	select:        "🖱 Select",
	dashed:        "Dashed",
	magnetism:     "Magnetism",
	pencil:        "✏️ Pencil",
	line:          "📏 Line",
	arrow:         "🏹 Arrow",
	repereX:       "❌ Marker (9)",
	repereXBr:     "❌ Marker: {n} Br.",
	repereXCercle: "❌ Marker: Circle",
	repereXTxt:    "❌ Marker: {t}",
	pointContact:  "🎯 Hit (P)",
	contactPlein:  "🎯 Hit: Full",
	contactPct:    "🎯 Hit: {p}% ({c})",
	coteG:         "L",
	coteD:         "R",
	effetBlanche:  "🔄️ Spin (0)",
	effetAucun:    "🔮 Spin: None",
	effetPct:      "🔮 Spin: {p}%",
	cible:         "🎯 Target (T)",
	cibleQuad:     "🎯 Target: {q}",
	quadrants:     { 0: "BR", 1: "BL", 2: "TL", 3: "TR" },
	carre:         "🔲 Square (Z)",
	carreTaille:   "🔲 Square: {s}",
	tailles:       { 95: "S", 135: "M", 180: "L" },
	zoneTactique:  "⏹️ Zone",
	zoneActive:    "🎲 Zone: Active",
	couleur:       "Color",
	aleatoire:     "🎲 Random",
	toutBloquer:   "🔓 Lock All",
	toutDebloquer: "🔒 Unlock All",
	annuler:       "↩️ Undo",
	effacer:       "🗑️ Clear",
	erase:         "🧼 Eraser",
	paintPocket:   "💧 Pockets",
	ghostBall:     "👻 Ghost",
	serie:         "➕ Series",
	postit:        "📝 Note",
	postitApercu:  "New note...",
	ghostPlein:    "100% (Full) · 0.0°",
	ghostFinesse:  "0% · Thin ({c}) · {a}°",
	ghostImp:      "Impossible angle (>90°)",
	
	// --- NOUVEAU : Panneau d'ajustement d'angle Ghost ---
	ghostGaucheFort: "⏪ L (-1°)",
	ghostGaucheFin:  "◀ L (-0.2°)",
	ghostDroiteFin:  "R (+0.2°) ▶",
	ghostDroiteFort: "R (+1°) ⏩",
	ghost1Bande:     "🧱 Cushion",
	ghostDirect:     "🧱 Direct",
	ghostSansTangente: "🎯 Aim only",
	ghostAvecTangente: "↪️ Full path",
	ghostJouer:        "▶️ Play",
	ghostReplacer:     "↩️ Reset",
	ghostFinFixe:      "📌 End: Fixed",
	ghostFinAuto:      "📌 End: Auto",
	ghostFinCourt:     "📌 End",
	ghostAutoCourt:    "🔄 Auto",
	ghostJump: 			"🦘 Jump",
	
	titles: {

		optExport: "Export JSON",
		optLien:   "Copy a share link including the diagram",
		optPos:    "Export positions as text",
		optNotes:  "Show tactical notes area",
		optProgX:  "Generate a progressive series of the selected count",

		plPrev:     "Previous",
		plNext:     "Next",
		plMoveUp:   "Move this diagram earlier in the series",
		plMoveDown: "Move this diagram later in the series",
		plAdd:      "Add a blank diagram",
		plDup:      "Duplicate this diagram",
		plDel:      "Remove this diagram",
		plShareOne: "Copy share link for this diagram",
		plZip:      "Download entire series as ZIP",
		plVideo: "Export entire series as a single video (.mp4)",
		plClose:    "Close series",



		select:        "Selection mode",
		pencil:        "Freehand drawing",
		line:          "Straight line",
		arrow:         "Straight arrow",
		repereX:       "Visual marker X (9)",
		pointContact:  "Contact point (P)",
		effetBlanche:  "Cue ball spin (0)",
		cible:         "Aiming target (T)",
		carre:         "Zone square (Z)",
		zoneTactique:  "Tactical filters (Zones 1 to 8). Multi-click to switch from Start (ZD) to Arrival (ZA) then Anonymous. (Shortcut: Keys 1 to 8)",
		couleur:       "Change line color (Colorpicker)",
		aleatoire:     "Generate an HD Random table",
		toutBloquer:   "Lock / Unlock all balls",
		annuler:       "Undo last drawing",
		effacer:       "Clear all",
		erase:         "Erase an element (Eraser)",
		paintPocket:   "Color a pocket on click with the active marker color",
		ghostBall:     "Ghost Ball (Shortcut: G)",
		serie:         "Start a series from this diagram",
		postit:        "Add a tactical note",

		ghostGaucheFort:   "Rotate cut angle left by 1° (Shift + Left Arrow)",
		ghostGaucheFin:    "Fine-tune cut angle left by 0.2° (Left Arrow)",
		ghostPleinReset:   "Reset to 100% full ball hit (0°)",
		ghostDroiteFin:    "Fine-tune cut angle right by 0.2° (Right Arrow)",
		ghostDroiteFort:   "Rotate cut angle right by 1° (Shift + Right Arrow)",
		ghostModeBande:    "Switch between Direct shot and 1-Cushion bank/kick shot",
		ghostModeTangente: "Show or hide post-impact trajectories (cue ball tangent & object ball)",
		ghostVitesse:      "Animation speed (1x / 0.5x / 0.25x)",
		ghostMaintenir:    "Keep balls at their final resting position after the shot",
		ghostJouer:        "Play shot animation (Spacebar)",
		ghostReplacer:     "Reset balls to their starting position (Spacebar)",
		ghostModeJump: 		"Toggle Jump Shot mode (passes over blocking balls)",


		
		options:        "Open Options",
		importer:       "Import a configuration (.diag)",
		afficherOutils: "Show tools",
		masquerOutils:  "Hide tools",
		afficherBilles: "Show ball list",
		masquerBilles:  "Hide ball list",
		guide:          "Shortcut Guide",
		resetTable:     "Reset table"
		},
msg: {
	confirmResetTable: "Reset the entire table, balls, and drawings?",
	erreurZip:         "Error reading the ZIP archive.",
	aucunDiagValide:   "No valid diagram (.diag or .zip) found.",
	promptNomZip:      "ZIP archive name:",
	promptLienSecours: "Copy this link to share your diagram:",
	erreurCaptureEchec:        "Unable to capture the table image."

}



} : {
	titreApp: "Concepteur de diagramme",

	plAdd: "+ Ajouter",
	plZip: "📦 ZIP",
	plVideo: "🎬 Vidéo",
	cartonEtape: "DIAGRAMME {n} / {total}",
	
	// --- MODAL POST-IT / NOTE (FR) ---
	postitTitreEdit:     "Modifier la note",
	postitTitreNew:      "Nouvelle note tactique",
	postitBtnPuce:       "• Puce",
	postitTitlePuce:     "Ajouter une puce",
	postitTitleGras:     "Texte en gras",
	postitTitleGauche:   "Aligner à gauche",
	postitTitleCentre:   "Centrer",
	postitTitleDroite:   "Aligner à droite",
	postitBtnTransp:     "👻 Transp.",
	postitTitleTransp:   "Fond transparent",
	postitPlaceholder:   "Saisissez votre note tactique...",
	postitLblCouleur:    "Couleur :",
	postitCouleurs:      { Jaune: "Jaune", Vert: "Vert", Bleu: "Bleu", Rose: "Rose", Orange: "Orange", Blanc: "Blanc" },
	postitBtnAnnuler:    "Annuler",
	postitBtnValider:    "Valider",


	// --- MODAL GUIDE (FR) ---
	guideTitre:        "⌨️ Guide des Raccourcis & Astuces",
	guideGrpFormes:    "🎨 Formes Tactiques & Simulation",
	guideG:            "<strong>Bille Fantôme (Ghost)</strong> : Calcule l'impact, l'angle de coupe et les trajectoires.",
	guideArrowsGhost:  "<strong>Réglage fin du Ghost</strong> : Pivote l'angle par pas de 0.2° (+ <kbd>Shift</kbd> : 1°).",
	guideSpaceGhost:   "<strong>Animer le tir (Ghost)</strong> : Lance la simulation du coup ou replace les billes au départ.",
	guideGhostHandles: "<strong>Trajectoires du Ghost</strong> : Glissez les poignées (verte/ambre) pour ajuster les trajets après impact.",
	guideT:            "<strong>Cible de visée</strong> (Refaire <kbd>T</kbd> pour changer l'orientation des chiffres).",
	guideZ:            "<strong>Carré de zone</strong> (Refaire <kbd>Z</kbd> pour changer la taille : P, M, G).",
	guide9:            "<strong>Repère X</strong> (Refaire <kbd>9</kbd> pour Étoile 4/6 branches, Cercle, Lettres ou Chiffres).",
	guide0:            "<strong>Effets Bille Blanche</strong> (Cliquez sur la bille ou glissez sur la jauge de force).",
	guideP:            "<strong>Point de contact</strong> : Défile de 100% à 0% (<kbd>Shift</kbd> inverse Gauche / Droite).",
	guideEsc:          "Annuler l'outil actif et masquer l'aperçu fantôme.",
	guideGrpZones:     "📐 Zones de Jeu (Grille 1 à 8)",
	guideZones:        "<strong>Cycle à 5 temps</strong> : 1. Départ (ZD) → 2. Arrivée hachurée (ZA) → 3. Hachurée sans texte → 4. Unie sans texte → 5. Effacer.",
	guideGrpDessin:    "🖌️ Dessin, Notes & Édition",
	keyEspace:         "Espace",
	keyClicDroit:      "Clic Droit",
	keyGlisser:        "Glisser",
	keyDblClic:        "Double-Clic",
	keyClicGauche:     "Clic Gauche",
	keyClicDroitListe: "Clic Droit (Liste)",
	guideClicDroit:    "<strong>Dessin libre</strong> rapide (même en mode Sélection).",
	guideCtrlDrag:     "Trace une <strong>Ligne Droite</strong> (ajoutez <kbd>Shift</kbd> pour une <strong>Flèche</strong>).",
	guideCurveShift:   "<strong>Courber une flèche</strong> (poignée ambre) ou déplacer un panneau sans aimantation.",
	guideDblClicEdit:  "Change l'<strong>épaisseur d'un tracé</strong> (Fin, Normal, Moyen, Épais) ou édite une <strong>Note</strong>.",
	guidePockets:      "<strong>Outil Poches</strong> : <strong>Clic</strong> pour marquer une poche cible, <strong>Double-Clic</strong> pour la réinitialiser.",
	guideEffacer:      "<strong>Effacer l'élément</strong> sélectionné ou situé sous le curseur.",
	guideUndo:         "<strong>Annuler</strong> le dernier tracé ou élément ajouté.",
	guideHide:         "<strong>Masquer / Afficher</strong> tous les tracés (actif aussi en mode lecture seule).",
	guideDragDrop:     "<strong>Glisser-Déposer</strong> des fichiers <code>.diag</code> ou <code>.zip</code> sur la page pour ouvrir ou cumuler une série.",
	guideGrpBilles:    "🎱 Gestion des Billes",
	guideSelectBall:   "Sélectionner une bille (adapte automatiquement la couleur du marqueur).",
	guideArrowsBall:   "<strong>Micro-déplacement</strong> de la bille sélectionnée (+ <kbd>Shift</kbd> : pas d'une case entière).",
	guideHideBall:     "<strong>Retirer / Remettre</strong> une bille (sur le tapis ou dans la liste latérale).",
	guideLockBall:     "<strong>Verrouiller 🔒 / Déverrouiller</strong> une bille (Appui long sur iPad).",




	optTitre:       "⚙️ Options de Configuration",
	optLblTitre:    "Titre de la configuration",
	optChkTitre:    "Titre",
	optPhTitre:     "Ex: Attaque en bande, Position de départ...",
	optLblDesc:     "Description & Notes tactiques",
	optPhDesc:      "Ajoutez des détails sur les effets, la force du coup ou l'objectif de l'exercice...",
	optExport:      "Exp.",
	optLien:        "🔗 Lien",
	optPos:         "Pos.",
	optNotes:       "👁️ Notes",
	optProgX:       "progX",
	optAGenerer:    "à générer :",
	optManche1:     "1 manches",
	optManche2:     "2 manches",
	optManche3:     "3 manches",
	optManche4:     "4 manches",
	optManche5:     "5 manches",
	optManche6:     "6 manches",
	optManche7:     "7 manches",
	optManche8:     "8 manches",
	optManche9:     "9 manches",
	optManche10:    "10 manches (par défaut)",
	optManche11:    "11 manches",
	optManche12:    "12 manches",
	optManche13:    "13 manches",
	optManche14:    "14 manches",
	optManche15:    "15 manches",
	optGrpLibre:    "Mode Libre",
	optBilleSeule:  "⚪ Seule",
	optGrpAuto:     "Jeux Officiels (Auto)",
	optJeu8:        "Jeu de la 8 (15)",
	optJeu141:      "Jeu du 14.1 (Re-rack 14+1)",
	optJeu9:        "Jeu de la 9 (9)",
	optJeu9Mr:      "Jeu de la 9 (Matchroom - 9 sur l'Apex)",
	optJeu10:       "Jeu de la 10 (10)",
	optListeBilles: "Liste des billes",
	optCouleurTapis:"🟢 Couleur du Tapis",
	optTapisVert:   "Vert Club",
	optTapisBleu:   "Bleu Tournoi",
	optTapisGris:   "Gris Moderne",
	optChargerLogo: "Charger un Logo personnalisé :",
	optChkLogo:     "Logo",
	optResetLogo:   "Réinitialiser le Logo",



	chkGrille:  "📏 Grille",
	chkHD:      "🧮 HD 16x8",
	chkDessins: "✒️ Dessins/tracés",

	titrePalette: "Outils de Tracé & Tactique",

	notesTitreDefaut: "Ma configuration de billard",
	notesSansTitre:   "Configuration sans titre",
	notesDescDefaut:  "Aucune description ou note tactique saisie.",
	notesFermer:      "❌",


	select:        "🖱 Sélection",
	dashed:        "Pointillés",
	magnetism:     "Magnétisme",
	pencil:        "✏️ Crayon",
	line:          "📏 Ligne",
	arrow:         "🏹 Flèche",
	repereX:       "❌ Repère (9)",
	repereXBr:     "❌ Repère : {n} Br.",
	repereXCercle: "❌ Repère : Cercle",
	repereXTxt:    "❌ Repère : {t}",
	pointContact:  "🎯 Contact (P)",
	contactPlein:  "🎯 Contact : Plein",
	contactPct:    "🎯 Contact : {p}% ({c})",
	coteG:         "G",
	coteD:         "D",
	effetBlanche:  "🔄️ Effet (0)",
	effetAucun:    "🔮 Effet : Aucun",
	effetPct:      "🔮 Effet : {p}%",
	cible:         "🎯 Cible (T)",
	cibleQuad:     "🎯 Cible : {q}",
	quadrants:     { 0: "BD", 1: "BG", 2: "HG", 3: "HD" },
	carre:         "🔲 Carré (Z)",
	carreTaille:   "🔲 Carré : {s}",
	tailles:       { 95: "P", 135: "M", 180: "G" },
	zoneTactique:  "⏹️ Zone",
	zoneActive:    "🎲 Zone : Active",
	couleur:       "Couleur",
	aleatoire:     "🎲 Aléatoire",
	toutBloquer:   "🔓 Tout Bloquer",
	toutDebloquer: "🔒 Tout Débloquer",
	annuler:       "↩️ Annuler",
	effacer:       "🗑️ Effacer",
	erase:         "🧼 Gomme",
	paintPocket:   "💧 Poches",
	ghostBall:     "👻 Fantôme",
	serie:         "➕ Série",
	postit:        "📝 Note",
	postitApercu:  "Nouvelle note...",
	ghostPlein:    "100% (Plein) · 0.0°",
	ghostFinesse:  "0% · Finesse ({c}) · {a}°",
	ghostImp:      "Angle impossible (>90°)",
	
	// --- NOUVEAU : Panneau d'ajustement d'angle Ghost ---
	ghostGaucheFort: "⏪ G (-1°)",
	ghostGaucheFin:  "◀ G (-0.2°)",
	ghostDroiteFin:  "D (+0.2°) ▶",
	ghostDroiteFort: "D (+1°) ⏩",
	ghost1Bande:     "🧱 Bande",
	ghostDirect:     "🧱 Direct",
	ghostSansTangente: "🎯 Visée seule",
	ghostAvecTangente: "↪️ Trajets",
	ghostJouer:        "▶️ Jouer",
	ghostReplacer:     "↩️ Replacer",
	ghostFinFixe:      "📌 Fin : Fixe",
	ghostFinAuto:      "📌 Fin : Auto",
	ghostFinCourt:     "📌 Fin",
	ghostAutoCourt:    "🔄 Auto",
	ghostJump: "🦘 Jump",
	
	titles: {
		optExport: "Exporter le JSON",
		optLien:   "Copier un lien de partage incluant le diagramme",
		optPos:    "Exporter les positions en texte",
		optNotes:  "Afficher la zone de notes tactiques",
		optProgX:  "Générer une série progressive du nombre mentionné",


		plPrev:     "Précédent",
		plNext:     "Suivant",
		plMoveUp:   "Avancer ce diagramme dans la série",
		plMoveDown: "Reculer ce diagramme dans la série",
		plAdd:      "Ajouter un diagramme vierge",
		plDup:      "Dupliquer ce diagramme",
		plDel:      "Retirer ce diagramme",
		plShareOne: "Copier le lien de partage de ce diagramme",
		plZip:      "Télécharger toute la série en ZIP",
		plVideo: "Exporter toute la série en une seule vidéo (.mp4)",
		plClose:    "Fermer la série",


		select:        "Mode sélection",
		pencil:        "Dessin libre",
		line:          "Ligne droite",
		arrow:         "Flèche droite",
		repereX:       "Repère visuel X (9)",
		pointContact:  "Point de contact (P)",
		effetBlanche:  "Effets Bille Blanche (0)",
		cible:         "Cible de visée (T)",
		carre:         "Carré de zone (Z)",
		zoneTactique:  "Filtres tactiques (Zones 1 à 8). Multi-clics pour passer de ZD (Départ) à ZA (Arrivée) puis Anonyme. (Raccourci : Touches 1 à 8)",
		couleur:       "Changer la couleur du tracé (Colorpicker)",
		aleatoire:     "Générer un tapis Aléatoire HD",
		toutBloquer:   "Verrouiller / Déverrouiller toutes les billes",
		annuler:       "Annuler le dernier tracé",
		effacer:       "Tout effacer",
		erase:         "Effacer un élément (Gomme)",
		paintPocket:   "Colorer une poche au clic avec la couleur active du marqueur",
		ghostBall:     "Bille Fantôme (Raccourci : G)",
		serie:         "Démarrer une série à partir de ce diagramme",
		postit:        "Ajouter une note tactique",

		ghostGaucheFort:   "Pivoter l'angle à gauche de 1° (Shift + Flèche Gauche)",
		ghostGaucheFin:    "Ajustement fin à gauche de 0.2° (Flèche Gauche)",
		ghostPleinReset:   "Revenir à un impact plein de 100% (0.0°)",
		ghostDroiteFin:    "Ajustement fin à droite de 0.2° (Flèche Droite)",
		ghostDroiteFort:   "Pivoter l'angle à droite de 1° (Shift + Flèche Droite)",
		ghostModeBande:    "Alterner entre tir direct et tir avec 1 bande avant contact",
		ghostModeTangente: "Afficher ou masquer les trajectoires après impact (tangente et bille objet)",
		ghostVitesse:      "Vitesse de l'animation (1x / 0.5x / 0.25x)",
		ghostMaintenir:    "Maintenir les billes à leur position finale après le coup",
		ghostJouer:        "Jouer l'animation du coup (Barre d'espace)",
		ghostReplacer:     "Replacer les billes à leur position de départ (Barre d'espace)",
		ghostModeJump: "Activer/Désactiver le mode Jump Shot (passe au-dessus des billes)",



		options:        "Ouvrir les Options",
		importer:       "Importer une configuration (.diag)",
		afficherOutils: "Afficher les outils",
		masquerOutils:  "Masquer les outils",
		afficherBilles: "Afficher la liste des billes",
		masquerBilles:  "Masquer la liste des billes",
		guide:          "Guide des Raccourcis",
		resetTable:     "Réinitialiser la table"
		},

msg: {
	confirmResetTable: "Réinitialiser toute la table, les billes et les tracés ?",
	erreurZip:         "Erreur lors de la lecture de l'archive ZIP.",
	aucunDiagValide:   "Aucun diagramme valide (.diag ou .zip) trouvé.",
	promptNomZip:      "Nom de l'archive ZIP :",
	promptLienSecours: "Copiez ce lien pour partager votre diagramme :",
	erreurCaptureEchec:        "Impossible de capturer l'image de la table."
}


};



// 2. Fonction utilitaire juste en dessous (en dehors du DOMContentLoaded)
window.msgI18n = function(key, vars = {}) {
	let txt = window.TRAD_OUTILS?.msg?.[key] || key;
	Object.entries(vars).forEach(([k, v]) => {
		txt = txt.replace(`{${k}}`, v);
	});
	return txt;
};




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

// --- Paramètres de Rendu de Force (Touche 0 / Effets : 1 = 5% à 20 = 100%) ---
const couleursForce = {
	1: "#2ecc71", 2: "#2ecc71", 3: "#2ecc71", 4: "#2ecc71", 5: "#82e0aa", 6: "#82e0aa", // Doux (5% - 30%)
	7: "#f1c40f", 8: "#f1c40f", 9: "#f1c40f", 10: "#f1c40f", 11: "#f39c12", 12: "#f39c12", // Moyen (35% - 60%)
	13: "#e67e22", 14: "#e67e22", 15: "#e67e22", 16: "#e67e22", // Fort (65% - 80%)
	17: "#e74c3c", 18: "#e74c3c", 19: "#e74c3c", 20: "#e74c3c"  // Max (85% - 100%)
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
window.niveauForceCourant = 10;       // Force sélectionnée (10 = 50% par défaut, échelle de 1 à 20)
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
	// --- 1. Titre du panneau latéral des billes ---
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

	const T = window.TRAD_OUTILS;
	if (!T) return;

	// --- 2. Traduction automatique de tous les libellés via [data-i18n] ---
	document.querySelectorAll('[data-i18n]').forEach(el => {
		const key = el.getAttribute('data-i18n');
		if (T[key]) {
			el.innerHTML = T[key]; // Remplacer textContent par innerHTML pour conserver le gras et les touches <kbd>
		}
	});


	// --- 3. Traduction automatique de toutes les infobulles via [data-i18n-title] ---
	document.querySelectorAll('[data-i18n-title]').forEach(el => {
		const key = el.getAttribute('data-i18n-title');
		if (T.titles && T.titles[key]) {
			el.title = T.titles[key];
		}
	});

		// --- 4. Traduction des placeholders via [data-i18n-placeholder] ---
	document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
		const key = el.getAttribute('data-i18n-placeholder');
		if (T[key]) el.placeholder = T[key];
	});

	// --- 5. Traduction des attributs label (ex: <optgroup>) via [data-i18n-label] ---
	document.querySelectorAll('[data-i18n-label]').forEach(el => {
		const key = el.getAttribute('data-i18n-label');
		if (T[key]) el.label = T[key];
	});

	// --- 6. Valeur par défaut du titre ---
const inputTitle = document.getElementById('input-title');
if (inputTitle && T.notesTitreDefaut) {
    inputTitle.value = T.notesTitreDefaut;
}


});

