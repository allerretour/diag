
const inputLogoFile = document.getElementById('input-logo-file');
const tableLogoOverlay = document.getElementById('table-logo-overlay');
// NOUVEAU : Récupération du bouton Reset
const btnResetLogo = document.getElementById('btn-reset-logo');

// 1. ÉCOUTEUR : Convertir l'image locale en Base64 au moment du choix
// 1. ÉCOUTEUR OPTIMISÉ : Traitement instantané du logo via ObjectURL
if (inputLogoFile && tableLogoOverlay) {
	inputLogoFile.addEventListener('change', (e) => {
		const file = e.target.files[0];
		if (!file) return;

		// --- QUICK WIN : Génération d'une URL de flux mémoire directe sans FileReader ---
		const imageObjectUrl = URL.createObjectURL(file);
		const img = new Image();

		img.onload = () => {
			const canvasTemp = document.createElement('canvas');
			const ctxTemp = canvasTemp.getContext('2d');

			// --- BRIDAGE STRICT À 300X300 ---
			const MAX_DIMENSION = 300;
			let largeur = img.width;
			let hauteur = img.height;

			if (largeur > MAX_DIMENSION || hauteur > MAX_DIMENSION) {
				const ratio = Math.min(MAX_DIMENSION / largeur, MAX_DIMENSION / hauteur);
				largeur = Math.round(largeur * ratio);
				hauteur = Math.round(hauteur * ratio);
			}

			canvasTemp.width = largeur;
			canvasTemp.height = hauteur;
			ctxTemp.drawImage(img, 0, 0, largeur, hauteur);

			// Exportation finale propre pour la sauvegarde JSON
			const logoOptimiseBase64 = canvasTemp.toDataURL('image/png');

			// 1. On écrase la variable globale lue par l'export JSON simple
			window.logoBase64Courant = logoOptimiseBase64;

			// 2. On écrase le .src HTML lu par l'export de séries ZIP/TXT
			tableLogoOverlay.src = logoOptimiseBase64;
			tableLogoOverlay.style.display = 'block';

			// --- NETTOYAGE : Libération immédiate de la ressource mémoire ---
			URL.revokeObjectURL(imageObjectUrl);
		};

		// On affecte l'adresse virtuelle locale, le chargement est immédiat
		img.src = imageObjectUrl;
	});
}


// ====================================================================
// CAPTURE D'ÉCRAN NATIVE DU NAVIGATEUR (PC / MAC HORS SAFARI & MOBILE)
// ====================================================================
const btnScreenshot = document.getElementById('btn-screenshot-table');

if (btnScreenshot) {
	const ua = navigator.userAgent;
	const estSafari = /^((?!chrome|android|crios|fxios|edgios).)*safari/i.test(ua);
	const estMobileOuTablette = /iPad|iPhone|iPod|Android/i.test(ua) ||
		(navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
	const apiSupportee = !estSafari && !estMobileOuTablette &&
		navigator.mediaDevices && typeof navigator.mediaDevices.getDisplayMedia === 'function';

	if (!apiSupportee) {
		btnScreenshot.style.display = 'none';
	} else {
				btnScreenshot.addEventListener('click', async () => {
			const tableFrame = document.getElementById('table-frame');
			if (!tableFrame) return;

			window.captureEcranEnCours = true; // <--- AJOUTER CETTE LIGNE

			// 1. Masquer les éléments parasites pendant la capture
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
			try {
				// 2. Appel de l'API native sans curseur
				stream = await navigator.mediaDevices.getDisplayMedia({
					video: {
						displaySurface: "browser",
						cursor: "never"
					},
					audio: false,
					preferCurrentTab: true
				});

				const video = document.createElement('video');
				video.srcObject = stream;
				video.muted = true;
				await video.play();

				await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));

				// 3. Détection des blocs visibles à l'écran (table + liste billes + notes)
				const estVisible = (el) => {
					if (!el) return false;
					const st = window.getComputedStyle(el);
					const r = el.getBoundingClientRect();
					return st.display !== 'none' && st.visibility !== 'hidden' && r.width > 0 && r.height > 0;
				};

				const blocsVisibles = [tableFrame];
				const sidebarEl = document.getElementById('balls-sidebar');
				const notesEl = document.getElementById('tactical-notes-area');
				if (estVisible(sidebarEl)) blocsVisibles.push(sidebarEl);
				if (estVisible(notesEl)) blocsVisibles.push(notesEl);

				let minLeft = Infinity, minTop = Infinity, maxRight = -Infinity, maxBottom = -Infinity;
				blocsVisibles.forEach(el => {
					const r = el.getBoundingClientRect();
					minLeft = Math.min(minLeft, r.left);
					minTop = Math.min(minTop, r.top);
					maxRight = Math.max(maxRight, r.right);
					maxBottom = Math.max(maxBottom, r.bottom);
				});

				const marge = 12;
				const zoneLeft = Math.max(0, minLeft - marge);
				const zoneTop = Math.max(0, minTop - marge);
				const zoneRight = Math.min(window.innerWidth, maxRight + marge);
				const zoneBottom = Math.min(window.innerHeight, maxBottom + marge);

				const scaleX = video.videoWidth / window.innerWidth;
				const scaleY = video.videoHeight / window.innerHeight;

				const cropX = Math.round(zoneLeft * scaleX);
				const cropY = Math.round(zoneTop * scaleY);
				const cropW = Math.round((zoneRight - zoneLeft) * scaleX);
				const cropH = Math.round((zoneBottom - zoneTop) * scaleY);

				const exportCanvas = document.createElement('canvas');
				exportCanvas.width = cropW;
				exportCanvas.height = cropH;
				const exportCtx = exportCanvas.getContext('2d', { alpha: false });
				exportCtx.imageSmoothingEnabled = false; // Copie pixel-à-pixel 1:1 sans flou
				exportCtx.drawImage(video, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);
			

				// 4. Téléchargement du fichier PNG
				const titreBrut = (document.getElementById('input-title')?.value || "diagramme_billard")
					.trim()
					.replace(/[/\\?%*:|"<>]/g, '-')
					.substring(0, 80) || "diagramme_billard";

				exportCanvas.toBlob((blob) => {
					if (!blob) return;
					const url = URL.createObjectURL(blob);
					const a = document.createElement('a');
					a.href = url;
					a.download = `${titreBrut}.png`;
					document.body.appendChild(a);
					a.click();
					document.body.removeChild(a);
					URL.revokeObjectURL(url);
					window.afficherToast(estAnglais ? "📸 Screenshot saved!" : "📸 Capture d'écran enregistrée !");

				}, 'image/png');

			} catch (err) {
				if (err.name !== 'AbortError' && err.name !== 'NotAllowedError') {
					console.error("Erreur lors de la capture d'écran :", err);
					window.afficherToast(`❌ ${msgI18n('erreurCaptureEchec')}`);

				}
			} finally {
				window.captureEcranEnCours = false;
				if (stream) {
					stream.getTracks().forEach(track => track.stop());
				}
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
		});
	}
}



// NOUVEAU : ÉCOUTEUR pour restaurer le logo original
if (btnResetLogo && tableLogoOverlay) {
	btnResetLogo.addEventListener('click', () => {
		// 1. On vide la variable globale pour les futurs exports
		window.logoBase64Courant = null;

		// 2. On remet la source par défaut
		tableLogoOverlay.src = "logo.png";

		// 3. FORCE l'affichage au cas où les styles CSS bloquent l'élément
		tableLogoOverlay.style.display = 'block';
		tableLogoOverlay.style.visibility = 'visible';

		// 4. On réinitialise l'input file pour enlever l'ancien fichier de la mémoire de l'input
		const inputLogoFile = document.getElementById('input-logo-file');
		if (inputLogoFile) {
			inputLogoFile.value = "";
		}
	});
}

// --- GESTION DES FENÊTRES MODALES (<dialog>) ---
const modalGuide = document.getElementById('modal-guide');
const btnOuvrirGuide = document.getElementById('btn-ouvrir-guide');
const btnFermerGuide = document.getElementById('btn-fermer-guide');

if (btnOuvrirGuide && modalGuide) {
	btnOuvrirGuide.addEventListener('click', () => modalGuide.showModal());
}
if (btnFermerGuide && modalGuide) {
	btnFermerGuide.addEventListener('click', () => modalGuide.close());
}

// Nouvelle gestion de la fenêtre modale des Options
const modalOptions = document.getElementById('modal-options');
const btnOuvrirOptions = document.getElementById('btn-ouvrir-options');
const btnFermerOptions = document.getElementById('btn-fermer-options');

if (btnOuvrirOptions && modalOptions) {
	btnOuvrirOptions.addEventListener('click', () => modalOptions.showModal());
}
if (btnFermerOptions && modalOptions) {
	btnFermerOptions.addEventListener('click', () => modalOptions.close());
}

// Fonction générique pour détecter précisément un clic à l'extérieur du cadre visible
function configurerFermetureExterieure(modalElement) {
	if (!modalElement) return;

	modalElement.addEventListener('click', (e) => {
		const rect = modalElement.getBoundingClientRect();
		const clicExterieur = (
			e.clientX < rect.left ||
			e.clientX > rect.right ||
			e.clientY < rect.top ||
			e.clientY > rect.bottom
		);

		if (clicExterieur) {
			modalElement.close();
		}
	});
}

// Activation de la fermeture au clic extérieur pour les deux modales
configurerFermetureExterieure(modalGuide);
configurerFermetureExterieure(modalOptions);

// --- GESTION DE LA BOÎTE D'OUTILS TACTIQUES (AFFICHER/MASQUER) ---
const btnTogglePalette = document.getElementById('btn-toggle-palette');
const paletteContainer = document.getElementById('drawing-tools-palette');

if (btnTogglePalette && paletteContainer) {
	btnTogglePalette.addEventListener('click', () => {
		// Alterne la classe de réduction sur le bloc de la palette d'outils
		paletteContainer.classList.toggle('is-collapsed');

		const T = window.TRAD_OUTILS?.titles;

		// Adapte le glyphe de l'œil et l'infobulle selon le nouvel état obtenu
		if (paletteContainer.classList.contains('is-collapsed')) {
			btnTogglePalette.innerText = '🙈';
			btnTogglePalette.title = T?.afficherOutils || "Afficher les outils";
		} else {
			btnTogglePalette.innerText = '👁️';
			btnTogglePalette.title = T?.masquerOutils || "Masquer les outils";
		}
	});
}

/// --- GESTION DE LA BARRE LATÉRALE DES BILLES (AFFICHER/MASQUER & REDIMENSIONNEMENT COPAINS) ---
const btnToggleBalls = document.getElementById('btn-toggle-balls-sidebar');
const ballsSidebarContainer = document.getElementById('balls-sidebar');
const chkBallsListSync = document.getElementById('chk-toggle-balls-list');

// Centralisation des éléments à redimensionner
const tacticalNotesArea = document.getElementById('tactical-notes-area');
const drawingToolsPalette = document.getElementById('drawing-tools-palette');

function ajusterLargeurPanneaux() {
	if (!tacticalNotesArea || !drawingToolsPalette) return;

	// Détermine si la barre latérale est actuellement masquée
	const estMasque = ballsSidebarContainer && ballsSidebarContainer.style.display === 'none';

	// Si affichée : Largeur de 1200px. Si masquée : Largeur de 860px.
	const largeurCible = estMasque ? "860px" : "1200px";

	tacticalNotesArea.style.transition = "width 0.3s ease";
	tacticalNotesArea.style.setProperty("width", largeurCible, "important");
	tacticalNotesArea.style.setProperty("max-width", largeurCible, "important");


	// 1. Ajustement structurel de la palette globale
	drawingToolsPalette.style.transition = "width 0.3s ease";
	drawingToolsPalette.style.setProperty("width", largeurCible, "important");
	drawingToolsPalette.style.setProperty("max-width", largeurCible, "important");

	// 2. CORRECTION CRITIQUE : Ciblage du conteneur de grille interne (.tools-grid-container)
	const gridContainer = drawingToolsPalette.querySelector('.tools-grid-container');
	if (gridContainer) {
		gridContainer.style.transition = "grid-template-columns 0.3s ease";
		
		if (estMasque) {
			// Passage à 7 colonnes lorsque l'espace de l'écran est libéré
			gridContainer.style.setProperty("grid-template-columns", "repeat(6, 1fr)", "important");
		} else {
			// Retour aux 6 colonnes par défaut lorsque le panneau des billes prend de la place
			gridContainer.style.setProperty("grid-template-columns", "repeat(8, 1fr)", "important");
		}
	}
}


if (btnToggleBalls && ballsSidebarContainer) {
	btnToggleBalls.addEventListener('click', () => {
		const estMasque = ballsSidebarContainer.style.display === 'none';
		const T = window.TRAD_OUTILS?.titles;

		if (estMasque) {
			ballsSidebarContainer.style.display = "";
			btnToggleBalls.innerText = '🔮';
			btnToggleBalls.title = T?.masquerBilles || "Masquer la liste des billes";
			if (chkBallsListSync) chkBallsListSync.checked = true;
		} else {
			ballsSidebarContainer.style.display = 'none';
			btnToggleBalls.innerText = '🎱';
			btnToggleBalls.title = T?.afficherBilles || "Afficher la liste des billes";
			if (chkBallsListSync) chkBallsListSync.checked = false;
		}

		// Ajustement de la largeur des panneaux juste après le changement d'état
		ajusterLargeurPanneaux();
	});
}

// NOUVEAU : On applique également la logique sur la case à cocher des options (Importation / Toggles)
if (chkBallsListSync) {
	chkBallsListSync.addEventListener('change', () => {
		setTimeout(ajusterLargeurPanneaux, 50); // Léger délai pour laisser le script d'import se synchroniser
	});
}


// --- CENTRALISATION DES ÉLÉMENTS DE LA ZONE DE NOTES ---
const inputTitle = document.getElementById('input-title');
const inputDesc = document.getElementById('input-desc');
const displayTitle = document.getElementById('display-title');
const displayDesc = document.getElementById('display-desc');
const notesPanel = document.getElementById('tactical-notes-area');

// Nouveaux boutons de contrôle
const btnToggleNotes = document.getElementById('btn-toggle-notes'); // Le bouton "❌ Masquer" dans la zone
const btnShowNotes = document.getElementById('btn-show-notes'); // Le bouton "👁️ Notes" en haut à droite

function rafraichirZoneNotes() {
	const T = window.TRAD_OUTILS || {};
	const titreRepli = T.notesSansTitre || "Configuration sans titre";
	const descRepli  = T.notesDescDefaut || "Aucune description ou note tactique saisie.";
	let txtTitre = "";

	if (inputTitle && displayTitle) {
		txtTitre = inputTitle.value.trim();
		displayTitle.innerText = txtTitre !== "" ? txtTitre : titreRepli;
		document.title = txtTitre !== "" ? txtTitre : "Configuration_Billard";
	}
	if (inputDesc && displayDesc) {
		const txtDesc = inputDesc.value.trim();
		displayDesc.innerText = txtDesc !== "" ? txtDesc : descRepli;
	}
	if (window.playlistDiag && window.playlistDiag[window.indexPlaylistCourant]) {
		window.playlistDiag[window.indexPlaylistCourant].donnees.titre = txtTitre || titreRepli;
		const opt = document.querySelector(`#select-diag-playlist option[value="${window.indexPlaylistCourant}"]`);
		if (opt) opt.textContent = `${window.indexPlaylistCourant + 1}/${window.playlistDiag.length} · ${txtTitre || titreRepli}`;
	}

	afficherLaZoneDeNotes();
}

function afficherLaZoneDeNotes() {
	if (notesPanel && btnShowNotes) {
		notesPanel.style.display = 'block'; // Affiche la grande zone en bas
		btnShowNotes.style.display = 'none'; // Masque le bouton de secours en haut
	}
}

function masquerLaZoneDeNotes() {
	if (notesPanel && btnShowNotes) {
		notesPanel.style.display = 'none'; // Masque la grande zone en bas
		btnShowNotes.style.display = 'inline-block'; // Affiche le bouton de secours en haut
	}
}

// Écouteurs sur vos champs de saisie existants
if (inputTitle) inputTitle.addEventListener('input', rafraichirZoneNotes);
if (inputDesc) inputDesc.addEventListener('input', rafraichirZoneNotes);

// Écouteur sur le bouton "❌ Masquer les notes" (dans la zone en bas)
if (btnToggleNotes) {
	btnToggleNotes.addEventListener('click', masquerLaZoneDeNotes);
}

// Écouteur sur le nouveau bouton "👁️ Notes" (en haut à droite)
if (btnShowNotes) {
	btnShowNotes.addEventListener('click', afficherLaZoneDeNotes);
}

document.addEventListener("DOMContentLoaded", () => {

	// Initialise les éléments visuels de la table
	initialiserBilles();

        // Applique le bridage de lecture seule par défaut
        appliquerRestrictionsModeVue();


	const exportBtn = document.getElementById('btn-export');
	const importTriggerBtn = document.getElementById('btn-import-trigger');
	const fileImportInput = document.getElementById('file-import');
	const ballsCountSelect = document.getElementById('select-balls-count');

	// Nouveaux éléments de texte
	const titleInput = document.getElementById('input-title');
	const descInput = document.getElementById('input-desc');

	// Mettre à jour l'affichage et le placement selon le sélecteur (Jeu officiel du 8, 9 ou 10)
	// Mettre à jour l'affichage et le placement selon le sélecteur
	// Mettre à jour uniquement la visibilité selon le nombre de billes requis
	// ====================================================================
	// GESTION DU CHANGEMENT DE MODE ET DE VISIBILITÉ (SCRIPT 2)
	// ====================================================================

	function updateVisibleBalls() {
		if (!ballsCountSelect) return;
		const value = ballsCountSelect.value;

		// Si c'est le mode 14.1, on a besoin de voir 15 billes au total (14 dans le rack + 1 de break)
		const maxBallsAllowed = (value === "14.1") ? 15 : parseInt(value, 10);

		activeBalls.forEach(ball => {
			const ballId = parseInt(ball.getAttribute('data-id'), 10);
			if (ballId === 0) {
				ball.style.display = 'flex'; // La blanche reste toujours visible
			} else {
				ball.style.display = ballId <= maxBallsAllowed ? 'flex' : 'none';
			}
		});
	}

	// ====================================================================
	// CONFIGURATION DYNAMIQUE DES NUANCES DU TAPIS ET DU CADRE EN BOIS
	// ====================================================================
	const feltRadios = document.querySelectorAll('input[name="felt-color"]');

	// Définition des palettes de couleurs selon les essences demandées
	const palettesTapis = {
		vert: {
			"--tapis-couleur-principale": "#1e7e43",
			"--tapis-eclat-centre": "#27ae60",
			"--tapis-ombre-profonde": "#165b30",
			"--bande-dessus-lumineux": "#22924e",
			"--bande-ombre-exterieure": "#1a633a",
			"--bande-ombre-interieure": "#1d6f40",
			// BOIS CHÂTAIGNIER CUIVRÉ (Auburn & Intense)
			"--bois-clair": "#a0532d", // Cuivre chaud / Sienne brillant
			"--bois-fonce": "#783616", // Brun auburn de fond
			"--bois-bordure": "#4a1f0a" // Liseré terre d'ombre brûlée
		},

		bleu: {
			"--tapis-couleur-principale": "#1f4e79",
			"--tapis-eclat-centre": "#2a6ba2",
			"--tapis-ombre-profonde": "#183b5c",
			"--bande-dessus-lumineux": "#245c8f",
			"--bande-ombre-exterieure": "#1c4469",
			"--bande-ombre-interieure": "#204d77",
			// BOIS NOYER (Chocolat & Élégant)
			"--bois-clair": "#4a3321", // Noyer satiné éclairé
			"--bois-fonce": "#2d1e13", // Brun chocolat de fond
			"--bois-bordure": "#19100a" // Contour ultra sombre
		},
		gris: {
			"--tapis-couleur-principale": "#5d6d7e",
			"--tapis-eclat-centre": "#6c7a89",
			"--tapis-ombre-profonde": "#495562",
			"--bande-dessus-lumineux": "#707b7c",
			"--bande-ombre-exterieure": "#4f5d6c",
			"--bande-ombre-interieure": "#546475",
			// BOIS ÉBÈNE
			"--bois-clair": "#212121", // Noir ébène satiné
			"--bois-fonce": "#0d0d0d", // Profondeur sombre
			"--bois-bordure": "#050505"
		}
	};

	feltRadios.forEach(radio => {
		radio.addEventListener('change', (event) => {
			const choix = event.target.value;
			const palette = palettesTapis[choix];

			if (palette) {
				// On applique les nouvelles variables directement sur le :root (document.documentElement)
				Object.keys(palette).forEach(variable => {
					document.documentElement.style.setProperty(variable, palette[variable]);
				});
			}
		});
	});











const btnToggleLockAll = document.getElementById('btn-toggle-lock-all');

if (btnToggleLockAll) {
    // Fonction interne centralisant la logique pour éviter la duplication de code
        function executerToggleLock() {
        if (!window.billesVerrouillees) {
            window.billesVerrouillees = new Set();
        }

        const billesVisibles = activeBalls.filter(ball => ball.style.display !== 'none');
        const billesVisiblesVerrouillees = billesVisibles.filter(ball => 
            window.billesVerrouillees.has(ball.getAttribute('data-id'))
        );

        const cibleTexte = btnToggleLockAll.querySelector('[data-i18n]') || btnToggleLockAll;

        // 1. Logique de verrouillage / déverrouillage
        if (billesVisiblesVerrouillees.length > 0) {
            window.billesVerrouillees.clear();
            cibleTexte.textContent = window.TRAD_OUTILS.toutBloquer;
        } else {
            billesVisibles.forEach(ball => {
                const ballId = ball.getAttribute('data-id');
                window.billesVerrouillees.add(ballId);
                
                if (window.billeSelectionneeCourante === ball) {
                    ball.style.outline = 'none';
                    window.billeSelectionneeCourante = null;
                }
            });
            cibleTexte.textContent = window.TRAD_OUTILS.toutDebloquer;
        }

        // 2. FORCE LE RETOUR SUR SÉLECTION AVEC LE VISUEL ET LA LOGIQUE DE LA PALETTE
        const btnSelect = document.querySelector('.tool-btn[data-tool="select"]');
        if (btnSelect && typeof gererLogiquePalette === "function") {
            const fauxEvent = { preventDefault: () => {}, cancelable: false };
            gererLogiquePalette(btnSelect, fauxEvent);
        }

        // 3. Rafraîchissement des éléments de l'interface
        if (typeof rafraichirListeLateraleBilles === "function") {
            rafraichirListeLateraleBilles();
        }
    }

    // ÉVÉNEMENT TACTILE : Spécifique pour l'iPad / iPhone
    btnToggleLockAll.addEventListener('touchstart', (e) => {
        if (e.cancelable) e.preventDefault();
        e.stopPropagation(); // Bloque toute interférence avec le canvas sous-jacent
        
        executerToggleLock();
        btnToggleLockAll.blur();
    }, {
        passive: false
    });

    // ÉVÉNEMENT SOURIS : Pour les ordinateurs de bureau (PC / Mac)
    btnToggleLockAll.addEventListener('click', (e) => {
        // Sécurité : évite le double déclenchement si le navigateur émule un clic après le touch
        if (e.pointerType === 'touch' || (e.clientX === 0 && e.clientY === 0)) return; 
        e.stopPropagation();

        executerToggleLock();
        btnToggleLockAll.blur();
    });
}





	// Écouteur d'événement intelligent sur le changement du dropdown
	if (ballsCountSelect) {
		ballsCountSelect.addEventListener('change', (event) => {
			// 1. On ajuste d'abord la visibilité des billes sur le tapis
			updateVisibleBalls();

			// 2. On récupère l'élément <option> qui vient d'être cliqué
			const optionSelectionnee = ballsCountSelect.options[ballsCountSelect.selectedIndex];
			// On remonte au parent <optgroup> pour voir s'il s'agit du groupe officiel
			const parentOptgroup = optionSelectionnee.parentNode;

			if (parentOptgroup && parentOptgroup.getAttribute('data-placement') === 'auto') {
				const val = ballsCountSelect.value;

				// MODIFICATION ICI : On gère les modes textuels spécifiques "14.1" et "9-matchroom"
				if (val === "14.1" || val === "9-matchroom") {
					placerRackOfficiel(val);
				} else {
					// Gestion des modes numériques classiques (8, 9 classique, 10)
					const maxBallsAllowed = parseInt(val, 10);
					if ([9, 10, 15].includes(maxBallsAllowed)) {
						placerRackOfficiel(maxBallsAllowed);
					}
				}
			}

			// 3. Rafraîchir la liste des billes à côté
			rafraichirListeLateraleBilles();

			// --- NOUVEAU : Force le canvas à se rafraîchir pour afficher/masquer la breakbox ---
			if (typeof window.redessinerToutesLesLignes === "function") {
				window.redessinerToutesLesLignes();
			}
		});
	}

	// ====================================================================
	// FONCTION DE PLACEMENT GÉOMÉTRIQUE MISE À JOUR
	// ====================================================================
	function placerRackOfficiel(mode) {
		// Le CENTRE théorique de l'apex (Foot Spot)
		let apexX = 573;
		const apexY = 185;

		// Espacements géométriques standards (diamètre 24px + imbrication)
		const dx = 20.8;
		const dy = 24;

		let schéma = {};

		if (mode === 15) {
			// --- JEU DU 8 classique (Triangle complet de 15 billes) ---
			schéma = {
				1: {
					col: 0,
					row: 0
				},
				2: {
					col: 1,
					row: -0.5
				},
				3: {
					col: 1,
					row: 0.5
				},
				4: {
					col: 2,
					row: -1
				},
				8: {
					col: 2,
					row: 0
				},
				5: {
					col: 2,
					row: 1
				},
				6: {
					col: 3,
					row: -1.5
				},
				7: {
					col: 3,
					row: -0.5
				},
				9: {
					col: 3,
					row: 0.5
				},
				10: {
					col: 3,
					row: 1.5
				},
				11: {
					col: 4,
					row: -2
				},
				12: {
					col: 4,
					row: -1
				},
				13: {
					col: 4,
					row: 0
				},
				14: {
					col: 4,
					row: 1
				},
				15: {
					col: 4,
					row: 2
				}
			};
		} else if (mode === "14.1") {
			// --- JEU DU 14.1 (Triangle de 14 billes, APEX VIDE, Bille 15 à côté) ---
			schéma = {
				1: {
					col: 1,
					row: -0.5
				},
				2: {
					col: 1,
					row: 0.5
				},
				3: {
					col: 2,
					row: -1
				},
				8: {
					col: 2,
					row: 0
				},
				4: {
					col: 2,
					row: 1
				},
				5: {
					col: 3,
					row: -1.5
				},
				6: {
					col: 3,
					row: -0.5
				},
				7: {
					col: 3,
					row: 0.5
				},
				9: {
					col: 3,
					row: 1.5
				},
				10: {
					col: 4,
					row: -2
				},
				11: {
					col: 4,
					row: -1
				},
				12: {
					col: 4,
					row: 0
				},
				13: {
					col: 4,
					row: 1
				},
				14: {
					col: 4,
					row: 2
				},
				15: {
					col: 1.5,
					row: -2.5
				}
			};
		} else if (mode === 9) {
			// --- JEU DE LA 9 CLASSIQUE (1 sur l'apex) ---
			schéma = {
				1: {
					col: 0,
					row: 0
				},
				2: {
					col: 1,
					row: -0.5
				},
				3: {
					col: 1,
					row: 0.5
				},
				4: {
					col: 2,
					row: -1
				},
				9: {
					col: 2,
					row: 0
				},
				5: {
					col: 2,
					row: 1
				},
				6: {
					col: 3,
					row: -0.5
				},
				7: {
					col: 3,
					row: 0.5
				},
				8: {
					col: 4,
					row: 0
				}
			};
		} else if (mode === "9-matchroom") {
			// --- JEU DE LA 9 MATCHROOM (Losange standard glissé pour caler la 9 sur le Foot Spot) ---
			schéma = {
				1: {
					col: 0,
					row: 0
				},
				2: {
					col: 1,
					row: -0.5
				},
				3: {
					col: 1,
					row: 0.5
				},
				4: {
					col: 2,
					row: -1
				},
				9: {
					col: 2,
					row: 0
				},
				5: {
					col: 2,
					row: 1
				}, // La 9 est col 2, elle sera pile sur (573, 185)
				6: {
					col: 3,
					row: -0.5
				},
				7: {
					col: 3,
					row: 0.5
				},
				8: {
					col: 4,
					row: 0
				}
			};
			// On décale l'origine globale vers la gauche de deux colonnes pour ce mode spécifique
			apexX = apexX - (2 * dx);
		} else if (mode === 10) {
			schéma = {
				1: {
					col: 0,
					row: 0
				},
				2: {
					col: 1,
					row: -0.5
				},
				3: {
					col: 1,
					row: 0.5
				},
				4: {
					col: 2,
					row: -1
				},
				10: {
					col: 2,
					row: 0
				},
				5: {
					col: 2,
					row: 1
				},
				6: {
					col: 3,
					row: -1.5
				},
				7: {
					col: 3,
					row: -0.5
				},
				8: {
					col: 3,
					row: 0.5
				},
				9: {
					col: 3,
					row: 1.5
				}
			};
		}

		// Application des positions physiques calculées aux éléments HTML
		Object.keys(schéma).forEach(id => {
			const ballEl = activeBalls.find(b => b.getAttribute('data-id') === id);
			if (ballEl) {
				const pos = schéma[id];
				const posX = apexX + (pos.col * dx);
				const posY = apexY + (pos.row * dy);

				ballEl.style.left = `${posX}px`;
				ballEl.style.top = `${posY}px`;
			}
		});

		// Gestion de la bille blanche (id '0')
		const cueBall = activeBalls.find(b => b.getAttribute('data-id') === '0');
		if (cueBall) {
			if (mode === "14.1") {
				cueBall.style.left = '195px';
				cueBall.style.top = '140px';
			} else {
				cueBall.style.left = '195px';
				cueBall.style.top = '184px';
			}
		}
	}

	if (ballsCountSelect) {
		ballsCountSelect.addEventListener('change', updateVisibleBalls);
	}

	// EXPORTATION : Sauvegarde positions, sélecteur, titre, description, tracés et options d'affichage
	if (exportBtn) {
		exportBtn.addEventListener('click', () => {
						const listBilles = [];
			activeBalls.forEach(ball => {
				const ballId = ball.getAttribute('data-id');
				listBilles.push({
					id: ballId,
					x: ball.style.left,
					y: ball.style.top,
					visible: ball.style.display !== 'none',
					// NOUVEAU : Enregistre si l'ID de cette bille est dans le Set des billes verrouillées
					verrouillee: window.billesVerrouillees ? window.billesVerrouillees.has(ballId) : false
				});
			});

			// --- NOUVEAU : Extraction des couleurs personnalisées des poches ---
			const etatPoches = [];
			document.querySelectorAll('.pocket').forEach(p => {
				const pocketId = p.getAttribute('data-pocket-id') || p.className.split(' ')[1];
				// On récupère la valeur actuelle de la variable CSS, sinon noir par défaut
				const couleurCentre = p.style.getPropertyValue('--pocket-color').trim() || "#000000";
				etatPoches.push({
					id: pocketId,
					color: couleurCentre
				});
			});


			// Récupération des valeurs textuelles nettoyées
			const configTitle = titleInput ? titleInput.value.trim() : "configuration_billard";
			const configDesc = descInput ? descInput.value : "";

			// Récupération des éléments DOM pour les toggles
			const chkToggleGrid = document.getElementById('chk-toggle-grid');
			const chkHighDensityGrid = document.getElementById('chk-high-density-grid');
			const chkMagnetism = document.getElementById('chk-magnetism');
			const chkShowLogo = document.getElementById('chk-show-logo');
			const chkShowTitle = document.getElementById('chk-show-title');
			const chkToggleBallsList = document.getElementById('chk-toggle-balls-list');

			// On crée l'objet global intégrant toutes les données
			// Trouvez ce bloc dans le gestionnaire d'export (exportBtn.addEventListener) :
			const donneesExport = {
				titre: configTitle,
				description: configDesc,
				nombreBillesVisibles: ballsCountSelect ? ballsCountSelect.value : "15",
				logoImageRaw: window.logoBase64Courant,
				billes: listBilles,
				lignesDessinees: window.dessinsSauvegardes || [],
				pochesColoriees: etatPoches, // <--- AJOUT SÉCURISÉ ICI : Liste des couleurs de poches
				optionsVisuelles: {
					grille: chkToggleGrid ? chkToggleGrid.checked : false,
					hd: chkHighDensityGrid ? chkHighDensityGrid.checked : false,
					magnetisme: chkMagnetism ? chkMagnetism.checked : true,
					logo: chkShowLogo ? chkShowLogo.checked : false,
					titreVisible: chkShowTitle ? chkShowTitle.checked : false,
					// --- CONSERVATION DE LA COULEUR DU TAPIS ---
					couleurTapis: document.querySelector('input[name="felt-color"]:checked') ? document.querySelector('input[name="felt-color"]:checked').value : "bleu",
					// --- SAUVEGARDE DE L'ÉTAT DE LA BARRE LATÉRALE ---
					listeBillesVisible: chkToggleBallsList ? chkToggleBallsList.checked : true

				}
			};

			// Nettoyage du titre pour le nom du fichier
			const nomFichierSecurise = configTitle.replace(/[/\\?%*:|"<>]/g, '-').substring(0, 100) || "configuration_billard";

			// Remplacez application/json par application/octet-stream
const blob = new Blob([JSON.stringify(donneesExport, null, 4)], {
    type: "application/octet-stream"
});

			const url = URL.createObjectURL(blob);
			const a = document.createElement('a');
			a.href = url;
			a.download = `${nomFichierSecurise}.diag`;
			document.body.appendChild(a);
			a.click();
			document.body.removeChild(a);
			URL.revokeObjectURL(url);
			window.afficherToast(estAnglais ? "💾 Diagram exported!" : "💾 Diagramme exporté !");

		});
	}

	// EXPORTATION TEXTE MIS À JOUR : Sauvegarde la liste complète des billes et des zones actives au format TXT
	const exportTxtBtn = document.getElementById('btn-export-text');
	if (exportTxtBtn) {
		exportTxtBtn.addEventListener('click', () => {
			const configTitle = titleInput ? titleInput.value.trim() : "Configuration Billard";
			const configDesc = descInput ? descInput.value.trim() : "";

			// 1. GENERATION DU CODE UNIQUE AUX SECONDES ET DE L'HORODATAGE LISIBLE
			const uniqueIdSec = Math.floor(Date.now() / 1000); // Code unique tronqué aux secondes (ex: 1791295940)

			const maintenant = new Date();
			const annee = maintenant.getFullYear();
			const mois = String(maintenant.getMonth() + 1).padStart(2, '0');
			const jour = String(maintenant.getDate()).padStart(2, '0');
			const heures = String(maintenant.getHours()).padStart(2, '0');
			const minutes = String(maintenant.getMinutes()).padStart(2, '0');
			const horodatageEnTete = `${jour}/${mois}/${annee} à ${heures}h${minutes}`;

			// 2. CONSTRUCTION DU CONTENU TEXTE
			let contenuTexte = `=== CONFIGURATION DE BILLARD ===\n`;
			contenuTexte += `Titre       : ${configTitle}\n`;
			if (configDesc) contenuTexte += `Description : ${configDesc}\n`;
			contenuTexte += `Généré le   : ${horodatageEnTete} (Code : ${uniqueIdSec})\n`;
			contenuTexte += `--------------------------------\n`;
			contenuTexte += `Positions des billes (Grille 16x8, Origine Bas-Gauche) :\n\n`;

			let compteurBillesTexte = 0;
			let compteurBillesCouleur = 0; // Compteur excluant la blanche (id 0)

			activeBalls.forEach(ball => {
				if (ball.style.display !== 'none') {
					compteurBillesTexte++;
					const ballId = ball.getAttribute('data-id');
					const numEl = ball.querySelector('.ball-num');

					// Incrémente uniquement s'il ne s'agit pas de la bille blanche
					if (ballId !== '0') {
						compteurBillesCouleur++;
					}

					let nomBille = "";
					if (ballId === '0') {
						nomBille = "Bille Blanche";
					} else {
						const numTexte = numEl ? numEl.innerText : ballId;
						const estRayee = ball.classList.contains('striped');
						nomBille = `Bille N°${numTexte} (${estRayee ? 'Rayée' : 'Pleine'})`;
					}

					const pixelX = parseFloat(ball.style.left) || 0;
					const pixelY = parseFloat(ball.style.top) || 0;
					const coordsGrille = obtenirCoordonneesGrille(pixelX, pixelY, ball);

					contenuTexte += `- ${nomBille.padEnd(25)} : X = ${coordsGrille.x.padStart(4)}, Y = ${coordsGrille.y.padStart(4)}\n`;
				}
			});

			contenuTexte += `\nTotal : ${compteurBillesTexte} billes présentes sur le tapis.\n`;

			// === EXPORTATION DES ZONES DE LA GRILLE ACTIVÉES ===
			contenuTexte += `--------------------------------\n`;
			contenuTexte += `Zones de jeu actives (Filtres tactiques) :\n\n`;

			let compteurZones = 0;
			if (window.dessinsSauvegardes && window.dessinsSauvegardes.length > 0) {
				const zonesActives = window.dessinsSauvegardes.filter(dessin => dessin.estZoneGrille);
				zonesActives.sort((a, b) => a.zoneId - b.zoneId);

				zonesActives.forEach(zone => {
					compteurZones++;
					const typeZone = (zone.mode === 'alternatif') ? "Zone Arrivée" : "Zone Départ";
					const codeZone = (zone.mode === 'alternatif') ? `ZA${zone.zoneId}` : `ZD${zone.zoneId}`;

					contenuTexte += `- Code : ${codeZone.padEnd(6)} | Type : ${typeZone.padEnd(15)}\n`;
				});
			}

			if (compteurZones === 0) {
				contenuTexte += `Aucune zone (ZD/ZA) affichée sur le tapis.\n`;
			} else {
				contenuTexte += `\nTotal : ${compteurZones} zone(s) affichée(s) sur la table.\n`;
			}

			contenuTexte += `================================\n`;

			const blob = new Blob([contenuTexte], {
				type: "text/plain;charset=utf-8"
			});
			const url = URL.createObjectURL(blob);
			const a = document.createElement('a');

			a.href = url;
			// MODIFICATION : Utilisation du code unique calibré à la seconde près
			a.download = `${uniqueIdSec}_aleatoires_${compteurBillesCouleur}-billes.txt`;
			document.body.appendChild(a);
			a.click();

			document.body.removeChild(a);
			URL.revokeObjectURL(url);
			window.afficherToast(estAnglais ? "📄 Positions exported!" : "📄 Positions exportées !");

		});
	}












	// --- GESTION DE L'AFFICHAGE DU LOGO SUR LE TAPIS ---
	const chkShowLogo = document.getElementById('chk-show-logo');
	const tableLogoOverlay = document.getElementById('table-logo-overlay');

	if (chkShowLogo && tableLogoOverlay) {
		// Écouteur d'événement pour intercepter le clic sur la case à cocher
		chkShowLogo.addEventListener('change', () => {
			if (chkShowLogo.checked) {
				// Si coché, on affiche l'élément (l'attribut HTML onerror prendra le relais si logo.png est absent)
				tableLogoOverlay.style.visibility = 'visible';
			} else {
				// Si décoché, on masque le logo
				tableLogoOverlay.style.visibility = 'hidden';
			}
		});
	}

	
		// ====================================================================
	// SECTION 1 : MOTEUR DE RESTAURATION CENTRALISÉ & IMPORT FICHIER .DIAG
	// ====================================================================
	function appliquerDonneesConfiguration(donneesImportees) {
		let listeBilles = [];
		let nbVisibles = "15";
		let titreImported = "Configuration importée";
		let descImported = "";

		if (donneesImportees.billes && Array.isArray(donneesImportees.billes)) {
			listeBilles = donneesImportees.billes;
			nbVisibles = donneesImportees.nombreBillesVisibles || "15";
			titreImported = donneesImportees.titre || "Configuration sans titre";
			descImported = donneesImportees.description || "";

			window.dessinsSauvegardes = Array.isArray(donneesImportees.lignesDessinees)
				? donneesImportees.lignesDessinees
				: [];
		} else if (Array.isArray(donneesImportees)) {
			listeBilles = donneesImportees;
			nbVisibles = donneesImportees.filter(b => parseInt(b.id, 10) > 0).length.toString();
			window.dessinsSauvegardes = [];
		} else {
			throw new Error("Format de configuration non reconnu");
		}
		
		// 0. Désélectionner systématiquement toute bille, forme tactile, Ghost ou badge actif
		window.formeTactiqueSelectionnee = null;
		window.etatInitialBillesAvantAnim = null;
		window.animationGhostEnCours = false;

		activeBalls.forEach(b => {
			b.classList.remove('pocketing');
			b.style.transform = '';
			b.style.boxShadow = '';
			b.style.zIndex = '10';
		});

		if (window.billeSelectionneeCourante) {
			window.billeSelectionneeCourante.style.outline = 'none';
			window.billeSelectionneeCourante.style.outlineOffset = '';
			window.billeSelectionneeCourante = null;
		}

const badgeEpaisseur = document.getElementById('line-thickness-live-badge');
if (badgeEpaisseur) badgeEpaisseur.remove();


		// 1. Ajuster le sélecteur de jeu
		if (ballsCountSelect) {
			ballsCountSelect.value = nbVisibles;
		}

		// Réinitialiser les billes verrouillées
		if (!window.billesVerrouillees) window.billesVerrouillees = new Set();
		window.billesVerrouillees.clear();

		// 2. Restaurer positions, visibilité et verrouillage des billes
		activeBalls.forEach(ball => {
			const ballId = ball.getAttribute('data-id');
			const savedBall = listeBilles.find(b => b.id === ballId) || null;

			ball.style.outline = 'none';

			if (savedBall) {
				ball.style.left = savedBall.x;
				ball.style.top = savedBall.y;

				if (savedBall.hasOwnProperty('visible')) {
					ball.style.display = savedBall.visible ? 'flex' : 'none';
				} else {
					const idNum = parseInt(ballId, 10);
					ball.style.display = (idNum === 0 || idNum <= parseInt(nbVisibles, 10)) ? 'flex' : 'none';
				}

				if (savedBall.verrouillee) {
					window.billesVerrouillees.add(ballId);
				}
			} else {
				const idNum = parseInt(ballId, 10);
				ball.style.display = (idNum === 0 || idNum <= parseInt(nbVisibles, 10)) ? 'flex' : 'none';
			}
		});

		if (typeof rafraichirListeLateraleBilles === "function") {
			rafraichirListeLateraleBilles();
		}

		// 3. Mettre à jour les titres et notes
		if (titleInput) titleInput.value = titreImported;
		if (descInput) descInput.value = descImported;
		rafraichirZoneNotes();

		// 4. Restaurer les options visuelles
		if (donneesImportees.optionsVisuelles) {
			const opts = donneesImportees.optionsVisuelles;

			const chkToggleGrid = document.getElementById('chk-toggle-grid');
			const chkHighDensityGrid = document.getElementById('chk-high-density-grid');
			const chkMagnetism = document.getElementById('chk-magnetism');
			const chkShowLogo = document.getElementById('chk-show-logo');
			const chkShowTitle = document.getElementById('chk-show-title');
			const chkToggleBallsList = document.getElementById('chk-toggle-balls-list');

			if (chkHighDensityGrid && opts.hasOwnProperty('hd')) {
				chkHighDensityGrid.checked = opts.hd;
				chkHighDensityGrid.dispatchEvent(new Event('change'));
			}
			if (chkToggleGrid && opts.hasOwnProperty('grille')) {
				chkToggleGrid.checked = opts.grille;
				chkToggleGrid.dispatchEvent(new Event('change'));
			}
			if (chkMagnetism && opts.hasOwnProperty('magnetisme')) {
				chkMagnetism.checked = opts.magnetisme;
				chkMagnetism.dispatchEvent(new Event('change'));
			}
			if (chkShowLogo && opts.hasOwnProperty('logo')) {
				chkShowLogo.checked = opts.logo;
				chkShowLogo.dispatchEvent(new Event('change'));
			}
			if (chkShowTitle && opts.hasOwnProperty('titreVisible')) {
				chkShowTitle.checked = opts.titreVisible;
			}
			if (chkToggleBallsList) {
				chkToggleBallsList.checked = window.isViewMode 
				? false 
				: (opts.hasOwnProperty('listeBillesVisible') ? opts.listeBillesVisible : true);
				chkToggleBallsList.dispatchEvent(new Event('change'));
			}


			if (donneesImportees.logoImageRaw) {
				window.logoBase64Courant = donneesImportees.logoImageRaw;
				if (tableLogoOverlay) tableLogoOverlay.src = window.logoBase64Courant;
			} else {
				window.logoBase64Courant = null;
				if (tableLogoOverlay) tableLogoOverlay.src = "logo.png";
			}

			if (opts.hasOwnProperty('couleurTapis')) {
				const couleurEnregistree = opts.couleurTapis || "vert";
				const radioAcocher = document.querySelector(`input[name="felt-color"][value="${couleurEnregistree}"]`);
				if (radioAcocher) radioAcocher.checked = true;

				const palette = palettesTapis[couleurEnregistree];
				if (palette) {
					Object.keys(palette).forEach(variable => {
						document.documentElement.style.setProperty(variable, palette[variable]);
					});
				}
			}
		}

		if (typeof rafraichirTitreSurTapis === "function") rafraichirTitreSurTapis();
		if (typeof window.redessinerToutesLesLignes === "function") window.redessinerToutesLesLignes();
		ajusterLargeurPanneaux();
		if (modalGuide && modalGuide.open) modalGuide.close();


		// 5. Restaurer les couleurs des poches
		document.querySelectorAll('.pocket').forEach(p => {
			p.style.setProperty('--pocket-color', '#000000');
		});
		if (donneesImportees.pochesColoriees && Array.isArray(donneesImportees.pochesColoriees)) {
			donneesImportees.pochesColoriees.forEach(pocketData => {
				const pocheElement = document.querySelector(`[data-pocket-id="${pocketData.id}"]`) || document.querySelector(`.pocket.${pocketData.id}`);
				if (pocheElement) {
					pocheElement.style.setProperty('--pocket-color', pocketData.color);
				}
			});
		}
	}

// ====================================================================
// IMPORT MULTI-FICHIERS (.DIAG / .ZIP), GESTION DE SÉRIE & EXPORT ZIP
// ====================================================================
window.playlistDiag = [];
window.indexPlaylistCourant = 0;

// 1. Lecture unifiée et cumul des fichiers (.diag individuels OU archives .zip)
async function traiterFichiersDiag(fileList) {
	const resultats = [];

	for (const file of Array.from(fileList)) {
		const nomLower = file.name.toLowerCase();

		// CAS A : Fichier .diag classique
		if (nomLower.endsWith('.diag')) {
			try {
				const texte = await file.text();
				resultats.push({ nomFichier: file.name, donnees: JSON.parse(texte) });
			} catch (err) {
				console.error("Fichier .diag invalide ignoré :", file.name);
			}
		}
		// CAS B : Archive .zip (extrait automatiquement tous les .diag à l'intérieur)
		else if (nomLower.endsWith('.zip') && typeof JSZip !== "undefined") {
			try {
				const zip = await JSZip.loadAsync(file);
				const promessesZip = [];

				zip.forEach((cheminRelatif, zipEntry) => {
					if (!zipEntry.dir && cheminRelatif.toLowerCase().endsWith('.diag') && !cheminRelatif.includes('__MACOSX')) {
						promessesZip.push(
							zipEntry.async("string").then(contenu => {
								try {
									const nomPropre = cheminRelatif.split('/').pop();
									return { nomFichier: nomPropre, donnees: JSON.parse(contenu) };
								} catch (e) {
									return null;
								}
							})
						);
					}
				});

				const extraits = (await Promise.all(promessesZip)).filter(item => item !== null);
				resultats.push(...extraits);
			} catch (err) {
	window.afficherToast(`⚠️ ${msgI18n('erreurZip')}`);

}

		}
	}

	if (resultats.length === 0) {
	window.afficherToast(`⚠️ ${msgI18n('aucunDiagValide')}`);

	return;
}


	// Tri alphabétique naturel des nouveaux fichiers importés
	resultats.sort((a, b) => a.nomFichier.localeCompare(b.nomFichier, undefined, { numeric: true }));

	// Cumule à la suite si une série est déjà en mémoire, sinon initialise la liste
	if (window.playlistDiag.length > 0) {
		sauvegarderEtatPlaylistCourant();
		const indexDepart = window.playlistDiag.length;
		window.playlistDiag.push(...resultats);
		window.indexPlaylistCourant = indexDepart;
	} else {
		window.playlistDiag = resultats;
		window.indexPlaylistCourant = 0;
	}

	appliquerDonneesConfiguration(window.playlistDiag[window.indexPlaylistCourant].donnees);
	majBarreNavigationPlaylist();
}

// 2. Sauvegarde en mémoire vive des modifications du diagramme affiché
function sauvegarderEtatPlaylistCourant() {
	const itemActuel = window.playlistDiag[window.indexPlaylistCourant];
	if (!itemActuel) return;

	const listBilles = activeBalls.map(ball => {
		const ballId = ball.getAttribute('data-id');
		return {
			id: ballId,
			x: ball.style.left,
			y: ball.style.top,
			visible: ball.style.display !== 'none',
			verrouillee: window.billesVerrouillees ? window.billesVerrouillees.has(ballId) : false
		};
	});

	const etatPoches = Array.from(document.querySelectorAll('.pocket')).map(p => ({
		id: p.getAttribute('data-pocket-id') || p.className.split(' ')[1],
		color: p.style.getPropertyValue('--pocket-color').trim() || "#000000"
	}));

	itemActuel.donnees = {
		...itemActuel.donnees,
		titre: titleInput ? titleInput.value.trim() : itemActuel.donnees.titre,
		description: descInput ? descInput.value : itemActuel.donnees.description,
		nombreBillesVisibles: ballsCountSelect ? ballsCountSelect.value : itemActuel.donnees.nombreBillesVisibles,
		logoImageRaw: window.logoBase64Courant,
		billes: listBilles,
		lignesDessinees: JSON.parse(JSON.stringify(window.dessinsSauvegardes || [])),
		pochesColoriees: etatPoches,
		optionsVisuelles: {
			grille: document.getElementById('chk-toggle-grid')?.checked ?? false,
			hd: document.getElementById('chk-high-density-grid')?.checked ?? false,
			magnetisme: document.getElementById('chk-magnetism')?.checked ?? true,
			logo: document.getElementById('chk-show-logo')?.checked ?? false,
			titreVisible: document.getElementById('chk-show-title')?.checked ?? false,
			couleurTapis: document.querySelector('input[name="felt-color"]:checked')?.value || "vert",
			listeBillesVisible: document.getElementById('chk-toggle-balls-list')?.checked ?? true
		}
	};
}

// 3. Insérer un NOUVEAU diagramme vierge juste après celui affiché
function ajouterDiagrammeActuelAPlaylist() {
	// 1. Si une série est déjà en cours, on sauvegarde l'état du diagramme actuel
	if (window.playlistDiag.length > 0) {
		sauvegarderEtatPlaylistCourant();
	} else {
		// Premier clic sur "+ Série" : on enregistre d'abord la table actuelle comme 1er diagramme
		const titrePremier = (titleInput && titleInput.value.trim()) 
			? titleInput.value.trim() 
			: "Diagramme 1";
		window.playlistDiag.push({
			nomFichier: `${titrePremier}.diag`,
			donnees: {}
		});
		window.indexPlaylistCourant = 0;
		sauvegarderEtatPlaylistCourant();
	}

	// 2. Calcul de la position d'insertion (juste après le diagramme actuel)
	const nouvelIndex = window.indexPlaylistCourant + 1;
	const nouveauTitre = `Diagramme ${window.playlistDiag.length + 1}`;

	// 3. Réinitialisation de la table (billes rangées par défaut sur 2 lignes, tracés effacés)
	const gridLeft = 19, gridTop = 17, gridWidth = 754, gridHeight = 364;
	const pasX = gridWidth / 16, pasY = gridHeight / 8, rayon = 12;

	const billesVierges = [];
	let idxPos = 0;
	for (let y = 1; y <= 2; y++) {
		for (let x = 1; x <= 8; x++) {
			billesVierges.push({
				id: String(idxPos),
				x: `${gridLeft + (x * pasX) - rayon}px`,
				y: `${gridTop + ((8 - y) * pasY) - rayon}px`,
				visible: true,
				verrouillee: false
			});
			idxPos++;
		}
	}

	const pochesVierges = Array.from(document.querySelectorAll('.pocket')).map(p => ({
		id: p.getAttribute('data-pocket-id') || p.className.split(' ')[1],
		color: "#000000"
	}));

	// 4. Création des données vierges (conserve votre tapis, grille et logo actuels)
	const nouveauDiagramme = {
		nomFichier: `${nouveauTitre}.diag`,
		donnees: {
			titre: nouveauTitre,
			description: "",
			nombreBillesVisibles: "15",
			logoImageRaw: window.logoBase64Courant,
			billes: billesVierges,
			lignesDessinees: [],
			pochesColoriees: pochesVierges,
			optionsVisuelles: {
				grille: document.getElementById('chk-toggle-grid')?.checked ?? false,
				hd: document.getElementById('chk-high-density-grid')?.checked ?? false,
				magnetisme: document.getElementById('chk-magnetism')?.checked ?? true,
				logo: document.getElementById('chk-show-logo')?.checked ?? false,
				titreVisible: document.getElementById('chk-show-title')?.checked ?? false,
				couleurTapis: document.querySelector('input[name="felt-color"]:checked')?.value || "vert",
				listeBillesVisible: document.getElementById('chk-toggle-balls-list')?.checked ?? true
			}
		}
	};

	// 5. Insertion juste après le diagramme actuel et affichage immédiat
	window.playlistDiag.splice(nouvelIndex, 0, nouveauDiagramme);
	window.indexPlaylistCourant = nouvelIndex;

	appliquerDonneesConfiguration(nouveauDiagramme.donnees);
	majBarreNavigationPlaylist();
}


// 4. Supprimer le diagramme affiché de la série en mémoire
function supprimerDiagrammePlaylistCourant() {
	if (window.playlistDiag.length === 0) return;

	window.playlistDiag.splice(window.indexPlaylistCourant, 1);

	if (window.playlistDiag.length === 0) {
		window.indexPlaylistCourant = 0;
		majBarreNavigationPlaylist();
		return;
	}

	if (window.indexPlaylistCourant >= window.playlistDiag.length) {
		window.indexPlaylistCourant = window.playlistDiag.length - 1;
	}

	appliquerDonneesConfiguration(window.playlistDiag[window.indexPlaylistCourant].donnees);
	majBarreNavigationPlaylist();
}


// Dupliquer le diagramme affiché et l'insérer juste après
function dupliquerDiagrammePlaylistCourant() {
	if (window.playlistDiag.length === 0) return;

	// 1. Sauvegarde l'état actuel à l'écran avant de le copier
	sauvegarderEtatPlaylistCourant();

	const source = window.playlistDiag[window.indexPlaylistCourant];
	// 2. Copie profonde (JSON) pour que les modifications futures ne touchent pas l'original
	const copieDonnees = JSON.parse(JSON.stringify(source.donnees));

	const titreBase = (copieDonnees.titre || source.nomFichier.replace(/\.diag$/i, '') || "Diagramme");
	const nouveauTitre = `${titreBase} (copie)`;
	copieDonnees.titre = nouveauTitre;

	const nouveauDiagramme = {
		nomFichier: `${nouveauTitre}.diag`,
		donnees: copieDonnees
	};

	// 3. Insertion juste après le diagramme actuel et affichage immédiat
	const nouvelIndex = window.indexPlaylistCourant + 1;
	window.playlistDiag.splice(nouvelIndex, 0, nouveauDiagramme);
	window.indexPlaylistCourant = nouvelIndex;

	appliquerDonneesConfiguration(nouveauDiagramme.donnees);
	majBarreNavigationPlaylist();
}



// Créer un nouveau diagramme dans la série à partir de la position finale des billes
// (Conserve les dessins, annotations, Post-its et notes, mais efface le Ghost)
window.creerDiagrammeDepuisPositionFinale = function() {
	// 1. On sauvegarde le diagramme de départ AVANT de modifier sa position
	if (window.playlistDiag.length > 0) {
		sauvegarderEtatPlaylistCourant();
	} else {
		const titrePremier = (titleInput && titleInput.value.trim()) ? titleInput.value.trim() : "Diagramme 1";
		window.playlistDiag.push({ nomFichier: `${titrePremier}.diag`, donnees: {} });
		window.indexPlaylistCourant = 0;
		sauvegarderEtatPlaylistCourant();
	}

	// 2. Lecture des coordonnées réelles des billes actuellement figées sur le tapis
	const billesCapturees = activeBalls.map(ball => {
		const ballId = ball.getAttribute('data-id');
		return {
			id: ballId,
			x: ball.style.left,
			y: ball.style.top,
			visible: ball.style.display !== 'none',
			verrouillee: window.billesVerrouillees ? window.billesVerrouillees.has(ballId) : false
		};
	});

	// 3. On replace discrètement les billes du diagramme d'origine dans la sauvegarde
	if (window.etatInitialBillesAvantAnim) {
		const mapInit = new Map(window.etatInitialBillesAvantAnim.map(item => [item.el.getAttribute('data-id'), item.etatInit]));
		window.playlistDiag[window.indexPlaylistCourant].donnees.billes.forEach(b => {
			const init = mapInit.get(b.id);
			if (init) {
				b.x = init.left;
				b.y = init.top;
				b.visible = init.display !== 'none';
			}
		});
	}

	// 4. Nettoyage de l'état d'animation et des styles de chute
	window.etatInitialBillesAvantAnim = null;
	activeBalls.forEach(el => el.classList.remove('pocketing'));

	const nouvelIndex = window.indexPlaylistCourant + 1;
	const titreBase = (titleInput && titleInput.value.trim()) ? titleInput.value.trim() : "Diagramme";
	const nouveauTitre = `${titreBase} (suite)`;

	// Conserve la description textuelle actuelle
	const descriptionActuelle = descInput ? descInput.value : "";

	// Copie profonde des tracés en supprimant UNIQUEMENT le Ghost et ses panneaux liés
	const dessinsConserves = JSON.parse(JSON.stringify(window.dessinsSauvegardes || []))
		.filter(d => !d.estGhostBall && !d.lieAGhostId);

	// Conserve les poches colorées manuellement (ignore celles allumées temporairement par le Ghost)
	const pochesConservees = Array.from(document.querySelectorAll('.pocket')).map(p => ({
		id: p.getAttribute('data-pocket-id') || p.className.split(' ')[1],
		color: p.dataset.ghostAutoPocket === "true"
			? "#000000"
			: (p.style.getPropertyValue('--pocket-color').trim() || "#000000")
	}));

	// 5. Création du nouveau diagramme avec les nouvelles positions et les annotations conservées
	const nouveauDiagramme = {
		nomFichier: `${nouveauTitre}.diag`,
		donnees: {
			titre: nouveauTitre,
			description: descriptionActuelle,
			nombreBillesVisibles: ballsCountSelect ? ballsCountSelect.value : "15",
			logoImageRaw: window.logoBase64Courant,
			billes: billesCapturees,
			lignesDessinees: dessinsConserves,
			pochesColoriees: pochesConservees,
			optionsVisuelles: {
				grille: document.getElementById('chk-toggle-grid')?.checked ?? false,
				hd: document.getElementById('chk-high-density-grid')?.checked ?? false,
				magnetisme: document.getElementById('chk-magnetism')?.checked ?? true,
				logo: document.getElementById('chk-show-logo')?.checked ?? false,
				titreVisible: document.getElementById('chk-show-title')?.checked ?? false,
				couleurTapis: document.querySelector('input[name="felt-color"]:checked')?.value || "vert",
				listeBillesVisible: document.getElementById('chk-toggle-balls-list')?.checked ?? true
			}
		}
	};

	// 6. Insertion juste après et bascule immédiate sur ce nouveau diagramme
	window.playlistDiag.splice(nouvelIndex, 0, nouveauDiagramme);
	window.indexPlaylistCourant = nouvelIndex;

	appliquerDonneesConfiguration(nouveauDiagramme.donnees);
	majBarreNavigationPlaylist();
	window.afficherToast(estAnglais ? "📸 New diagram added to series" : "📸 Nouveau diagramme ajouté à la série");

};






// 5. Changement de diagramme dans la série
function chargerDiagrammePlaylist(index) {
	if (!window.playlistDiag[index]) return;
	if (index !== window.indexPlaylistCourant) {
		sauvegarderEtatPlaylistCourant();
	}
	window.indexPlaylistCourant = index;
	appliquerDonneesConfiguration(window.playlistDiag[index].donnees);
	majBarreNavigationPlaylist();
}

// 6. Exportation ZIP avec choix du nom de fichier
async function exporterPlaylistEnZip() {
	if (window.playlistDiag.length === 0 || typeof JSZip === "undefined") return;

	sauvegarderEtatPlaylistCourant();

	// Proposition de nom avec la date du jour par défaut
	const dateJour = new Date().toISOString().slice(0, 10);
	const nomChoisi = prompt(msgI18n('promptNomZip'), `${dateJour}_Serie_Billard`);

	if (nomChoisi === null) return; // Annulation si l'utilisateur clique sur Annuler

	const nomArchivePropre = (nomChoisi.trim() || `${dateJour}_Serie_Billard`)
		.replace(/[/\\?%*:|"<>]/g, '-');

	const zip = new JSZip();
	window.playlistDiag.forEach((item, idx) => {
		const prefixe = String(idx + 1).padStart(2, '0');
		const titreBrut = (item.donnees.titre || item.nomFichier.replace(/\.diag$/i, '') || `diagramme`)
			.replace(/^\d+[_-]\s*/, '');
		const titreBase = titreBrut.replace(/[/\\?%*:|"<>]/g, '-').substring(0, 75);

		zip.file(`${prefixe}_${titreBase}.diag`, JSON.stringify(item.donnees, null, 4));
	});

	const contenuBlob = await zip.generateAsync({ type: "blob" });
	const a = document.createElement('a');
	a.href = URL.createObjectURL(contenuBlob);
	a.download = `${nomArchivePropre}.zip`;
	document.body.appendChild(a);
	a.click();
	document.body.removeChild(a);
	URL.revokeObjectURL(a.href);
	window.afficherToast(estAnglais ? "📦 ZIP series exported!" : "📦 Série ZIP exportée !");

}

// 1. Fonction pour déplacer le diagramme actuel vers le haut (-1) ou vers le bas (+1)
function deplacerDiagrammePlaylist(direction) {
	const total = window.playlistDiag.length;
	if (total < 2) return;

	sauvegarderEtatPlaylistCourant();

	const ancienIndex = window.indexPlaylistCourant;
	const nouvelIndex = ancienIndex + direction;

	if (nouvelIndex < 0 || nouvelIndex >= total) return;

	// Échange des deux diagrammes dans la liste
	const temp = window.playlistDiag[ancienIndex];
	window.playlistDiag[ancienIndex] = window.playlistDiag[nouvelIndex];
	window.playlistDiag[nouvelIndex] = temp;

	window.indexPlaylistCourant = nouvelIndex;
	majBarreNavigationPlaylist();
}

// 2. Votre fonction mise à jour avec les boutons d'ordre
function majBarreNavigationPlaylist() {
	let barre = document.getElementById('playlist-nav-bar');

	if (window.playlistDiag.length === 0) {
		if (barre) barre.style.display = 'none';
		return;
	}

	if (!barre) {
		barre = document.createElement('div');
		barre.id = 'playlist-nav-bar';
		barre.style.cssText = `
			position: fixed; bottom: 16px; left: 50%; transform: translateX(-50%);
			background: rgba(11, 15, 23, 0.95); color: #fff; padding: 6px 14px;
			border-radius: 30px; border: 1px solid rgba(255,255,255,0.2);
			display: flex; align-items: center; gap: 8px; z-index: 9999;
			box-shadow: 0 4px 15px rgba(0,0,0,0.5); font-family: system-ui, sans-serif; font-size: 13px;
			touch-action: manipulation;
		`;
		document.body.appendChild(barre);
	}

	const total = window.playlistDiag.length;
	const actuel = window.indexPlaylistCourant;

	// Génération des options du menu déroulant
	const optionsHtml = window.playlistDiag.map((item, idx) => {
		const titre = item.donnees.titre || item.nomFichier.replace(/\.diag$/i, '');
		const selected = (idx === actuel) ? 'selected' : '';
		return `<option value="${idx}" ${selected} style="background:#0b0f17; color:#fff;">${idx + 1}/${total} · ${titre}</option>`;
	}).join('');

	barre.style.display = 'flex';

	// --- AFFICHAGE ÉPURÉ EN MODE VIEW (LECTURE SEULE) ---
	if (window.isViewMode) {
		barre.innerHTML = `
			<button id="btn-diag-prev" style="background:none; border:none; color:#fff; font-size:15px; cursor:pointer; padding:2px 6px;" title="Précédent">◀</button>
			<select id="select-diag-playlist" style="background:rgba(255,255,255,0.08); color:#fff; border:1px solid rgba(255,255,255,0.15); border-radius:12px; padding:3px 8px; font-weight:600; max-width:240px; cursor:pointer; outline:none;">
				${optionsHtml}
			</select>
			<button id="btn-diag-next" style="background:none; border:none; color:#fff; font-size:15px; cursor:pointer; padding:2px 6px;" title="Suivant">▶</button>
		`;

		document.getElementById('btn-diag-prev').onclick = () => chargerDiagrammePlaylist((actuel - 1 + total) % total);
		document.getElementById('btn-diag-next').onclick = () => chargerDiagrammePlaylist((actuel + 1) % total);
		document.getElementById('select-diag-playlist').onchange = (e) => chargerDiagrammePlaylist(parseInt(e.target.value, 10));
		return;
	}

	// --- AFFICHAGE COMPLET EN MODE ÉDITION ---
	const styleUp = actuel === 0 ? "opacity: 0.3; cursor: default;" : "cursor: pointer;";
	const styleDown = actuel === total - 1 ? "opacity: 0.3; cursor: default;" : "cursor: pointer;";

	const T = window.TRAD_OUTILS || {};
	const TT = T.titles || {};


	const ua = navigator.userAgent;
	const estSafari = /^((?!chrome|android|crios|fxios|edgios).)*safari/i.test(ua);
	const estMobileOuTablette = /iPad|iPhone|iPod|Android/i.test(ua) ||
		(navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
	const videoSupportee = !estSafari && !estMobileOuTablette && Boolean(navigator.mediaDevices?.getDisplayMedia);

	const boutonVideoSerieHtml = (videoSupportee && total > 0)
		? `<button id="btn-diag-video" style="background:#e74c3c; border:none; color:#fff; font-size:12px; font-weight:600; border-radius:14px; padding:4px 10px; cursor:pointer;" title="${TT.plVideo || 'Exporter toute la série en une seule vidéo (.mp4)'}">${T.plVideo || '🎬 Vidéo'}</button>`
		: '';




	barre.innerHTML = `
		<button id="btn-diag-prev" style="background:none; border:none; color:#fff; font-size:15px; cursor:pointer; padding:2px 6px;" title="${TT.plPrev || 'Précédent'}">◀</button>
		<select id="select-diag-playlist" style="background:rgba(255,255,255,0.08); color:#fff; border:1px solid rgba(255,255,255,0.15); border-radius:12px; padding:3px 8px; font-weight:600; max-width:210px; cursor:pointer; outline:none;">
			${optionsHtml}
		</select>
		<button id="btn-diag-next" style="background:none; border:none; color:#fff; font-size:15px; cursor:pointer; padding:2px 6px;" title="${TT.plNext || 'Suivant'}">▶</button>
		<button id="btn-diag-move-up" style="background:rgba(255,255,255,0.12); border:none; color:#fff; font-size:12px; border-radius:10px; padding:4px 7px; ${styleUp}" title="${TT.plMoveUp || 'Avancer ce diagramme dans la série'}">⬆</button>
		<button id="btn-diag-move-down" style="background:rgba(255,255,255,0.12); border:none; color:#fff; font-size:12px; border-radius:10px; padding:4px 7px; ${styleDown}" title="${TT.plMoveDown || 'Reculer ce diagramme dans la série'}">⬇</button>
		<span style="color:rgba(255,255,255,0.2);">|</span>
		<button id="btn-diag-add" style="background:#2980b9; border:none; color:#fff; font-size:12px; font-weight:600; border-radius:14px; padding:4px 9px; cursor:pointer;" title="${TT.plAdd || 'Ajouter un diagramme vierge'}">${T.plAdd || '+ Ajouter'}</button>
		<button id="btn-diag-dup" style="background:#16a085; border:none; color:#fff; font-size:12px; border-radius:14px; padding:4px 8px; cursor:pointer;" title="${TT.plDup || 'Dupliquer ce diagramme'}">📋</button>
		<button id="btn-diag-del" style="background:#c0392b; border:none; color:#fff; font-size:12px; border-radius:14px; padding:4px 8px; cursor:pointer;" title="${TT.plDel || 'Retirer ce diagramme'}">🗑</button>
		<button id="btn-diag-share-one" style="background:#8e44ad; border:none; color:#fff; font-size:12px; border-radius:14px; padding:4px 8px; cursor:pointer;" title="${TT.plShareOne || 'Copier le lien de partage de ce diagramme'}">🔗</button>
		<button id="btn-diag-zip" style="background:#27ae60; border:none; color:#fff; font-size:12px; font-weight:600; border-radius:14px; padding:4px 10px; cursor:pointer;" title="${TT.plZip || 'Télécharger toute la série en ZIP'}">${T.plZip || '📦 ZIP'}</button>
		${boutonVideoSerieHtml}
		<button id="btn-diag-close" style="background:none; border:none; color:#94a3b8; font-size:14px; cursor:pointer; padding:2px 4px;" title="${TT.plClose || 'Fermer la série'}">✕</button>

	`;


	document.getElementById('btn-diag-prev').onclick = () => chargerDiagrammePlaylist((actuel - 1 + total) % total);
	document.getElementById('btn-diag-next').onclick = () => chargerDiagrammePlaylist((actuel + 1) % total);
	document.getElementById('select-diag-playlist').onchange = (e) => chargerDiagrammePlaylist(parseInt(e.target.value, 10));
	document.getElementById('btn-diag-move-up').onclick = () => deplacerDiagrammePlaylist(-1);
	document.getElementById('btn-diag-move-down').onclick = () => deplacerDiagrammePlaylist(1);
	document.getElementById('btn-diag-add').onclick = ajouterDiagrammeActuelAPlaylist;
	document.getElementById('btn-diag-dup').onclick = dupliquerDiagrammePlaylistCourant;
	document.getElementById('btn-diag-del').onclick = supprimerDiagrammePlaylistCourant;
	document.getElementById('btn-diag-zip').onclick = exporterPlaylistEnZip;

	const btnDiagVideo = document.getElementById('btn-diag-video');
	if (btnDiagVideo) {
		btnDiagVideo.onclick = () => {
			if (typeof window.enregistrerSerieEnVideo === "function") {
				window.enregistrerSerieEnVideo();
			}
		};
	}



	document.getElementById('btn-diag-share-one').onclick = async () => {
	const btn = document.getElementById('btn-diag-share-one');
	const lien = await genererLienPartage(true);
	await navigator.clipboard.writeText(lien);
	window.afficherToast(estAnglais ? "🔗 Share link copied!" : "🔗 Lien de partage copié !");
	btn.innerText = "✅";
	setTimeout(() => { btn.innerText = "🔗"; }, 2000);
};


	document.getElementById('btn-diag-close').onclick = () => {
		window.playlistDiag = [];
		barre.style.display = 'none';
	};
}



window.appliquerDonneesConfiguration = appliquerDonneesConfiguration;
window.sauvegarderEtatPlaylistCourant = sauvegarderEtatPlaylistCourant;
window.majBarreNavigationPlaylist = majBarreNavigationPlaylist;




// 6. Écouteurs bouton 📂 et Glisser-Déposer
if (importTriggerBtn && fileImportInput) {
	importTriggerBtn.addEventListener('click', () => fileImportInput.click());
	fileImportInput.addEventListener('change', (event) => {
		if (event.target.files.length > 0) {
			traiterFichiersDiag(event.target.files);
			fileImportInput.value = "";
		}
	});
}

document.addEventListener('dragover', (e) => {
	e.preventDefault();
	if (poolTable) poolTable.style.outline = "3px dashed #2ecc71";
});

document.addEventListener('dragleave', (e) => {
	if (e.relatedTarget === null && poolTable) poolTable.style.outline = "none";
});

document.addEventListener('drop', (e) => {
	e.preventDefault();
	if (poolTable) poolTable.style.outline = "none";
	if (e.dataTransfer && e.dataTransfer.files.length > 0) {
		traiterFichiersDiag(e.dataTransfer.files);
	}
});

const btnStartPlaylist = document.getElementById('btn-start-playlist');
if (btnStartPlaylist) {
	function executerDemarrageSerie() {
		if (window.playlistDiag.length === 0) {
			ajouterDiagrammeActuelAPlaylist(); // Crée le 1/1 et affiche la barre du bas
		}

		// Force le retour à l'outil Sélection
		const btnSelect = document.querySelector('.tool-btn[data-tool="select"]');
		if (btnSelect) {
			if (typeof gererLogiquePalette === "function") {
				gererLogiquePalette(btnSelect, { preventDefault: () => {}, cancelable: false });
			} else {
				btnSelect.click();
			}
		}
		btnStartPlaylist.blur();
	}

	// ÉVÉNEMENT TACTILE : Spécifique pour iPad / iPhone (réaction instantanée sans délai)
	btnStartPlaylist.addEventListener('touchstart', (e) => {
		if (e.cancelable) e.preventDefault();
		e.stopPropagation();
		executerDemarrageSerie();
	}, { passive: false });

	// ÉVÉNEMENT SOURIS : Pour PC / Mac (ignore l'émulation tactile)
	btnStartPlaylist.addEventListener('click', (e) => {
		if (e.pointerType === 'touch' || (e.clientX === 0 && e.clientY === 0)) return;
		e.stopPropagation();
		executerDemarrageSerie();
	});
}


		// ====================================================================
	// SECTION 2 : PARTAGE & CHARGEMENT PAR LIEN URL COMPRESSÉ (#diag=...)
	// ====================================================================
	function uint8ToBase64Url(uint8Array) {
		let binStr = '';
		for (let i = 0; i < uint8Array.length; i++) {
			binStr += String.fromCharCode(uint8Array[i]);
		}
		return btoa(binStr).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
	}

	function base64UrlToUint8(base64Url) {
		let base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
		while (base64.length % 4) base64 += '=';
		const binStr = atob(base64);
		const bytes = new Uint8Array(binStr.length);
		for (let i = 0; i < binStr.length; i++) {
			bytes[i] = binStr.charCodeAt(i);
		}
		return bytes;
	}

	async function compresserTexte(texte) {
		const bytes = new TextEncoder().encode(texte);
		if (typeof CompressionStream !== "undefined") {
			const cs = new CompressionStream('deflate-raw');
			const writer = cs.writable.getWriter();
			writer.write(bytes);
			writer.close();
			const buffer = await new Response(cs.readable).arrayBuffer();
			return "c_" + uint8ToBase64Url(new Uint8Array(buffer));
		}
		return "u_" + uint8ToBase64Url(bytes);
	}

	async function decompresserTexte(payload) {
		const format = payload.slice(0, 2);
		const bytes = base64UrlToUint8(payload.slice(2));
		if (format === "c_" && typeof DecompressionStream !== "undefined") {
			const ds = new DecompressionStream('deflate-raw');
			const writer = ds.writable.getWriter();
			writer.write(bytes);
			writer.close();
			const buffer = await new Response(ds.readable).arrayBuffer();
			return new TextDecoder().decode(buffer);
		}
		return new TextDecoder().decode(bytes);
	}

	async function genererLienPartage(modeLectureSeule = true) {
		const listBilles = activeBalls.map(ball => {
			const ballId = ball.getAttribute('data-id');
			return {
				id: ballId,
				x: ball.style.left,
				y: ball.style.top,
				visible: ball.style.display !== 'none',
				verrouillee: window.billesVerrouillees ? window.billesVerrouillees.has(ballId) : false
			};
		});

		const etatPoches = Array.from(document.querySelectorAll('.pocket')).map(p => ({
			id: p.getAttribute('data-pocket-id') || p.className.split(' ')[1], // <-- ajout de [1]
			color: p.style.getPropertyValue('--pocket-color').trim() || "#000000"
		}));


		const donneesPartage = {
			titre: titleInput ? titleInput.value.trim() : "",
			description: descInput ? descInput.value : "",
			nombreBillesVisibles: ballsCountSelect ? ballsCountSelect.value : "15",
			billes: listBilles,
			lignesDessinees: window.dessinsSauvegardes || [],
			pochesColoriees: etatPoches,
			optionsVisuelles: {
				grille: document.getElementById('chk-toggle-grid')?.checked ?? false,
				hd: document.getElementById('chk-high-density-grid')?.checked ?? false,
				magnetisme: document.getElementById('chk-magnetism')?.checked ?? true,
				logo: document.getElementById('chk-show-logo')?.checked ?? false,
				titreVisible: document.getElementById('chk-show-title')?.checked ?? false,
				couleurTapis: document.querySelector('input[name="felt-color"]:checked')?.value || "vert",
				listeBillesVisible: document.getElementById('chk-toggle-balls-list')?.checked ?? true
			}
		};

		const payloadEncode = await compresserTexte(JSON.stringify(donneesPartage));
		const url = new URL(window.location.href);
		url.hash = "";
		if (modeLectureSeule) {
			url.searchParams.set('mode', 'view');
		} else {
			url.searchParams.delete('mode');
		}

		return `${url.toString()}#diag=${payloadEncode}`;
	}

	// Écouteur du bouton "🔗 Lien"
	const btnShareLink = document.getElementById('btn-share-link');
if (btnShareLink) {
	btnShareLink.addEventListener('click', async () => {
		try {
			const lienComplet = await genererLienPartage(true);
			await navigator.clipboard.writeText(lienComplet);
			window.afficherToast(estAnglais ? "🔗 Share link copied!" : "🔗 Lien de partage copié !");
		} catch (err) {
			const lienSecours = await genererLienPartage(true);
			prompt(msgI18n('promptLienSecours'), lienSecours);
		}
	});
}


	// Lecture automatique du lien à l'ouverture de la page
	async function chargerDepuisLienUrl() {
	const hash = window.location.hash;
	if (!hash || !hash.startsWith('#diag=')) return;

	try {
		const jsonStr = await decompresserTexte(hash.substring(6));
		const donneesImportees = JSON.parse(jsonStr);
		appliquerDonneesConfiguration(donneesImportees);

		// Masquer les éléments permettant l'importation par fichier .diag
		const btnImport = document.getElementById('btn-import-trigger');
		const inputImport = document.getElementById('file-import');
		
		if (btnImport) btnImport.style.display = 'none';
		if (inputImport) inputImport.style.display = 'none';

	} catch (err) {
		console.error("Erreur lors du chargement du diagramme depuis l'URL :", err);
	}
	}


	// Lancement au démarrage
	setTimeout(chargerDepuisLienUrl, 150);

	
	
	
	

	// --- GESTION DE LA GRILLE VISUELLE ALIGNÉE SUR LES DIAMANDS (Bandes incluses, sans contour externe) ---
	const gridOverlay = document.getElementById('grid-overlay');
	const chkToggleGrid = document.getElementById('chk-toggle-grid');
	const poolTable = document.getElementById('pool-table');

	// NOUVEAU : Récupération de la case à cocher pour la grille haute densité 16x8
	const chkHighDensityGrid = document.getElementById('chk-high-density-grid');

	if (gridOverlay && chkToggleGrid && poolTable) {

		function genererGrille() {
			// Si la case haute densité est cochée, on utilise 16x8, sinon la grille 8x4 par défaut
			const mode16x8 = chkHighDensityGrid ? chkHighDensityGrid.checked : false;
			const cols = mode16x8 ? 16 : 8;
			const rows = mode16x8 ? 8 : 4;

			gridOverlay.style.position = 'absolute';
			gridOverlay.style.left = '19px';
			gridOverlay.style.top = '17px';
			gridOverlay.style.width = '754px';
			gridOverlay.style.height = '364px';
			gridOverlay.style.border = 'none';

			// On permet aux chiffres de déborder librement autour du cadre
			gridOverlay.style.overflow = 'visible';

			// ÉTAPE 1 : On force l'overlay global à passer au-dessus de la structure en bois et des poches
			gridOverlay.style.zIndex = '5';

			gridOverlay.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
			gridOverlay.style.gridTemplateRows = `repeat(${rows}, 1fr)`;

			gridOverlay.innerHTML = '';
			gridOverlay.style.pointerEvents = 'none';

			const anciensDiamants = document.querySelectorAll('.diamond, .repere, [class*="diamond"]');
			anciensDiamants.forEach(d => {
				d.style.visibility = 'visible';
			});

			// 2. Génération des lignes de repère intérieures (Grille)
			for (let r = 0; r < rows; r++) {
				for (let c = 0; c < cols; c++) {
					const cell = document.createElement('div');
					cell.style.boxSizing = 'border-box';

					// Utilisation d'une opacité à 0.15 et ajout du mix-blend-mode pour fusionner avec le tapis
					if (c < cols - 1) {
						cell.style.borderRight = '1px dashed rgba(255, 255, 255, 0.15)';
					}
					if (r < rows - 1) {
						cell.style.borderBottom = '1px dashed rgba(255, 255, 255, 0.15)';
					}
					cell.style.mixBlendMode = 'overlay';

					gridOverlay.appendChild(cell);
				}
			}

			// 3. Génération des chiffres sur les bandes (Toujours dans l'overlay de niveau 5)
			if (mode16x8) {
				const styleChiffreCommun = `
        position: absolute;
        color: rgba(255, 255, 255, 0.95);
        font-family: sans-serif;
        font-weight: bold;
        font-size: 11px; 
        transform: translate(-50%, -50%);
        z-index: 6; 
        /* Remplacement du noir uni par un anthracite élégant et semi-transparent */
        background-color: rgba(26, 26, 26, 0.85); 
        padding: 2px 5px;
        border-radius: 4px;
        /* Léger liseré pour détacher le chiffre du cadre en bois */
        border: 1px solid rgba(255, 255, 255, 0.1);
        box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
    `;

				const pasX = 754 / cols;
				const pasY = 364 / rows;

				const valeursX = {
					0: "0",
					1: "1",
					2: "2",
					3: "3",
					4: "4",
					5: "5",
					6: "6",
					7: "7",
					8: "8",
					9: "9",
					10: "10",
					11: "11",
					12: "12",
					13: "13",
					14: "14",
					15: "15",
					16: "16"
				};

				Object.keys(valeursX).forEach(index => {
					const indexGrilleX = parseInt(index, 10);
					const posX = indexGrilleX * pasX;

					const labelBas = document.createElement('div');
					labelBas.style.cssText = styleChiffreCommun + `top: 364px; left: ${posX}px; margin-top: 32px;`;
					labelBas.innerText = valeursX[index];
					gridOverlay.appendChild(labelBas);
				});

				const valeursY = {
					0: "0",
					1: "1",
					2: "2",
					3: "3",
					4: "4",
					5: "5",
					6: "6",
					7: "7",
					8: "8"
				};

				Object.keys(valeursY).forEach(index => {
					const indexGrilleY = parseInt(index, 10);
					const posY = (rows - indexGrilleY) * pasY;

					const labelGauche = document.createElement('div');
					labelGauche.style.cssText = styleChiffreCommun + `top: ${posY}px; left: 0px; margin-left: -34px;`;
					labelGauche.innerText = valeursY[index];
					gridOverlay.appendChild(labelGauche);
				});
			}

			// ====================================================================
			// ÉTAPE 2 : APPLIQUER LA PRIORITÉ AUX ANCIENS ÉLÉMENTS DE LA TABLE
			// ====================================================================
			// On recule la structure des poches et le tapis en arrière-plan (Niveau 0)
			if (poolTable) {
				poolTable.style.position = "relative";
				poolTable.style.zIndex = "0";
			}

			// On s'assure que toutes les billes restent tout en haut (Niveau 10)
			activeBalls.forEach(ball => {
				ball.style.position = "absolute";
				ball.style.zIndex = "10";
			});
		}

		// Premier rendu au chargement initial
		genererGrille();

		// Gestion de l'affichage global (Afficher / Masquer)
		chkToggleGrid.addEventListener('change', () => {
			gridOverlay.style.display = chkToggleGrid.checked ? 'grid' : 'none';
		});

		// NOUVEAU : Régénère instantanément la grille lors du clic sur la case 16x8
		if (chkHighDensityGrid) {
			chkHighDensityGrid.addEventListener('change', genererGrille);
		}
	}

		const btnRandomHD = document.getElementById('btn-random-hd');

	if (btnRandomHD) {
		// 1. ON ISOLE TOUTE LA LOGIQUE DANS UNE FONCTION UNIQUE
		function executerGenerationAleatoire() {
			// Dimensions géométriques de la table identiques au magnétisme
			const gridLeft = 19;
			const gridTop = 17;
			const gridWidth = 754;
			const gridHeight = 364;

			// Grille haute densité 16x8
			const cols = 16;
			const rows = 8;
			const pasX = gridWidth / cols;
			const pasY = gridHeight / rows;

			// Générer la liste de toutes les intersections uniques disponibles sur la grille
			const intersectionsDisponibles = [];
			for (let c = 0; c <= cols; c++) {
				for (let r = 0; r <= rows; r++) {
					const centreX = gridLeft + (c * pasX);
					const centreY = gridTop + (r * pasY);

					let localCentreX = c * pasX;
					let localCentreY = r * pasY;

					if (c === 0) localCentreX = 12;
					if (c === cols) localCentreX = gridWidth - 12;
					if (r === 0) localCentreY = 12;
					if (r === rows) localCentreY = gridHeight - 12;

					const finalX = (gridLeft + localCentreX) - 12;
					const finalY = (gridTop + localCentreY) - 12;

					intersectionsDisponibles.push({ x: finalX, y: finalY });
				}
			}

			// Mélanger la liste des intersections (Algorithme de Fisher-Yates)
			for (let i = intersectionsDisponibles.length - 1; i > 0; i--) {
				const j = Math.floor(Math.random() * (i + 1));
				[intersectionsDisponibles[i], intersectionsDisponibles[j]] = [intersectionsDisponibles[j], intersectionsDisponibles[i]];
			}

			// Assigner une coordonnée unique à chaque bille visible (Sauf la bille blanche)
			let indexIntersection = 0;
			activeBalls.forEach(ball => {
				const ballId = ball.getAttribute('data-id');
				if (ballId !== '0' && ball.style.display !== 'none' && indexIntersection < intersectionsDisponibles.length) {
					const pos = intersectionsDisponibles[indexIntersection];
					ball.style.left = `${pos.x}px`;
					ball.style.top = `${pos.y}px`;
					indexIntersection++;
				}
			});

			// Nettoyer les anciennes zones déjà présentes pour éviter les duplicatas
			window.dessinsSauvegardes = window.dessinsSauvegardes.filter(dessin => !dessin.estZoneGrille);

			// Initialisation dynamique de la liste pour les IDs de zone (1 à 8)
			const listeIdsZones = Array.from({ length: 8 }, (v, k) => k + 1);

			// Mélange de la liste des IDs (Fisher-Yates)
			for (let i = listeIdsZones.length - 1; i > 0; i--) {
				const j = Math.floor(Math.random() * (i + 1));
				[listeIdsZones[i], listeIdsZones[j]] = [listeIdsZones[j], listeIdsZones[i]];
			}

			const nbZD = 1;
			const nbZA = 1;
			const couleurActive = (document.getElementById('marker-color')) ? document.getElementById('marker-color').value : '#ffffff';

			// Générer l'unique Zone de Départ (ZD)
			let savedZdId = 1;
			for (let i = 0; i < nbZD; i++) {
				const zoneId = listeIdsZones.pop();
				savedZdId = zoneId;
				window.dessinsSauvegardes.push({
					couleur: couleurActive,
					estZoneGrille: true,
					zoneId: zoneId,
					mode: 'standard',
					points: []
				});
			}

			// Générer l'unique Zone d'Arrivée (ZA)
			for (let i = 0; i < nbZA; i++) {
				const zoneId = listeIdsZones.pop();
				window.dessinsSauvegardes.push({
					couleur: couleurActive,
					estZoneGrille: true,
					zoneId: zoneId,
					mode: 'alternatif',
					points: []
				});
			}

			// Alignement de la blanche au centre de la ZD
			const cueBall = activeBalls.find(b => b.getAttribute('data-id') === '0');
			if (cueBall) {
				const zoneCols = 4;
				const zonePasX = 754 / zoneCols;
				const zonePasY = 364 / 2;

				const idx = savedZdId - 1;
				const r = Math.floor(idx / zoneCols);
				const c = idx % zoneCols;

				const zoneX = 19 + (c * zonePasX);
				const zoneY = 18 + (r * zonePasY);

				const centreZoneX = zoneX + (zonePasX / 2);
				const centreZoneY = zoneY + (zonePasY / 2);

				cueBall.style.left = `${centreZoneX - 12}px`;
				cueBall.style.top = `${centreZoneY - 12}px`;
			}

			// Boucle anti-collision globale en cascade
			let collisionGlobaleDetectee = true;
			let tentativeSecurite = 0;

			while (collisionGlobaleDetectee && tentativeSecurite < 15) {
				collisionGlobaleDetectee = false;
				activeBalls.forEach(ball => {
					if (ball.style.display !== 'none') {
						const ancienneX = ball.style.left;
						const ancienneY = ball.style.top;
						resolveCollisions(ball);
						if (ball.style.left !== ancienneX || ball.style.top !== ancienneY) {
							collisionGlobaleDetectee = true;
						}
					}
				});
				tentativeSecurite++;
			}

			if (typeof window.redessinerToutesLesLignes === "function") {
				window.redessinerToutesLesLignes();
			}

			const displayEl = document.getElementById('ball-position-display');
			if (displayEl) {
				displayEl.innerText = "Position : Aléatoire, Blanche centrée et collisions résolues !";
			}
			rafraichirListeLateraleBilles();
		}

		// 2. ATTACHEMENT DE L'ÉCOUTEUR TACTILE (IPAD / IPHONE)
		btnRandomHD.addEventListener('touchstart', (e) => {
			if (e.cancelable) e.preventDefault();
			e.stopPropagation(); // Évite que le toucher traverse le bouton et dessine sur la table

			executerGenerationAleatoire();
			btnRandomHD.blur();
		}, {
			passive: false
		});

		// 3. ATTACHEMENT DE L'ÉCOUTEUR DE SOURIS (PC / MAC)
		btnRandomHD.addEventListener('click', (e) => {
			// Sécurité : ignore si c'est une émulation de clic provoquée par un événement tactile
			if (e.pointerType === 'touch' || (e.clientX === 0 && e.clientY === 0)) return; 
			e.stopPropagation();

			executerGenerationAleatoire();
			btnRandomHD.blur();
		});
	}



	// --- GESTION DU MASQUAGE DE LA SECTION COMPLETE (TITRE + TABLEAU) ---
	const chkToggleBallsList = document.getElementById('chk-toggle-balls-list');
	// On cible la barre latérale complète définie dans votre HTML
	const ballsSidebar = document.getElementById('balls-sidebar');

	if (chkToggleBallsList && ballsSidebar) {
		chkToggleBallsList.addEventListener('change', () => {
			if (chkToggleBallsList.checked) {
				// Restaure la disposition CSS d'origine (Flex/Grid) en colonnes sans la briser
				ballsSidebar.style.display = "";
			} else {
				// Masque l'ensemble du bloc (le titre H3 et le tableau inclus)
				ballsSidebar.style.display = 'none';
			}
		});
	}

	// ====================================================================
	// GÉNÉRATION D'UNE SÉRIE DE SESSIONS AVEC NUMÉRO DE MATCH UNIQUE
	// ====================================================================
	const btnExportSerieAleatoire = document.getElementById('btn-export-serie-aleatoire');

	if (btnExportSerieAleatoire) {
		btnExportSerieAleatoire.addEventListener('click', () => {
			// Initialisation de JSZip
			const zip = new JSZip();

			// Récupération du nombre de manches souhaitées
			const inputNbManches = document.getElementById('input-nb-manches');
			const totalManchesSouhaitees = inputNbManches ? parseInt(inputNbManches.value, 10) : 10;

			// --- GÉNÉRATION DE L'HORODATAGE LISIBLE ---
			const maintenant = new Date();
			const annee = maintenant.getFullYear();
			const mois = String(maintenant.getMonth() + 1).padStart(2, '0');
			const jour = String(maintenant.getDate()).padStart(2, '0');
			const heures = String(maintenant.getHours()).padStart(2, '0');
			const minutes = String(maintenant.getMinutes()).padStart(2, '0');
			const secondes = String(maintenant.getSeconds()).padStart(2, '0');
			const horodatage = `${jour}/${mois}/${annee} à ${heures}h${minutes}`;

			// --- CODE UNIQUE COMPACT (Nombre de manches + Date/Heure en Base 36) ---
			const numDateHeure = Number(`${String(annee).slice(-2)}${mois}${jour}${heures}${minutes}${secondes}`);
			const codeCompact = numDateHeure.toString(36).toUpperCase();
			const matchUniqueId = `${totalManchesSouhaitees}M-${codeCompact}`;

			// Création des deux sous-dossiers virtuels à la racine de l'archive
			const dossierJson = zip.folder("Configuration DIAG");
			const dossierTxt = zip.folder("Positionnement TXT");

			const configTitle = "Aleatoire progressif";
			const descInput = document.getElementById('input-desc');
			const baseDesc = descInput ? descInput.value.trim() : "Série progressive générée aléatoirement.";
			const configDesc = `${baseDesc}\nMatch unique N° : ${matchUniqueId}\nCréé le : ${horodatage}`;

			const chkToggleGrid = document.getElementById('chk-toggle-grid');
			const chkHighDensityGrid = document.getElementById('chk-high-density-grid');
			const chkShowTitle = document.getElementById('chk-show-title');
			const tableLogoOverlay = document.getElementById('table-logo-overlay');
			const chkToggleBallsList = document.getElementById('chk-toggle-balls-list');

			const gridLeft = 19;
			const gridTop = 17;
			const gridWidth = 754;
			const gridHeight = 364;
			const cols = 16;
			const rows = 8;
			const pasX = gridWidth / cols;
			const pasY = gridHeight / rows;

			const etatMagnetismeUI = chkMagnetism ? chkMagnetism.checked : false;
			if (chkMagnetism) chkMagnetism.checked = true;

			let logoAExporter = window.logoBase64Courant;
			if (!logoAExporter && tableLogoOverlay && tableLogoOverlay.src && !tableLogoOverlay.src.endsWith('logo.png')) {
				logoAExporter = tableLogoOverlay.src;
			}

			for (let i = 2; i <= (totalManchesSouhaitees + 1); i++) {
				const nbBillesCouleurRequises = i - 1;

				// 1. Générer les intersections de la grille HD 16x8
				const intersectionsDisponibles = [];
				for (let c = 0; c <= cols; c++) {
					for (let r = 0; r <= rows; r++) {
						let localCentreX = c * pasX;
						let localCentreY = r * pasY;

						if (c === 0) localCentreX = 12;
						if (c === cols) localCentreX = gridWidth - 12;
						if (r === 0) localCentreY = 12;
						if (r === rows) localCentreY = gridHeight - 12;

						const finalX = (gridLeft + localCentreX) - 12;
						const finalY = (gridTop + localCentreY) - 12;

						intersectionsDisponibles.push({
							x: `${finalX}px`,
							y: `${finalY}px`
						});
					}
				}

				// 2. Choix des Zones ZD et ZA
				const listeIdsZones = Array.from({ length: 8 }, (v, k) => k + 1);
				for (let m = listeIdsZones.length - 1; m > 0; m--) {
					const j = Math.floor(Math.random() * (m + 1));
					[listeIdsZones[m], listeIdsZones[j]] = [listeIdsZones[j], listeIdsZones[m]];
				}

				const savedZdId = listeIdsZones.pop();
				const savedZaId = listeIdsZones.pop();

				const zonesDessinees = [
					{ couleur: "#ffffff", estZoneGrille: true, zoneId: savedZdId, mode: 'standard', points: [] },
					{ couleur: "#ffffff", estZoneGrille: true, zoneId: savedZaId, mode: 'alternatif', points: [] }
				];

				// 3. Centrage de la bille Blanche dans la ZD
				const zoneCols = 4;
				const zonePasX = 754 / zoneCols;
				const zonePasY = 364 / 2;
				const idxZd = savedZdId - 1;
				const rZd = Math.floor(idxZd / zoneCols);
				const cZd = idxZd % zoneCols;

				const cueNumX = (19 + (cZd * zonePasX)) + (zonePasX / 2) - 12;
				const cueNumY = (18 + (rZd * zonePasY)) + (zonePasY / 2) - 12;
				const cueX = `${cueNumX}px`;
				const cueY = `${cueNumY}px`;

				// 4. Exclure les cases chevauchant la bille blanche (< 24px), puis mélanger
				const casesLibresSansBlanche = intersectionsDisponibles.filter(pt => {
					const px = parseFloat(pt.x);
					const py = parseFloat(pt.y);
					return Math.hypot(px - cueNumX, py - cueNumY) >= 24;
				});

				for (let m = casesLibresSansBlanche.length - 1; m > 0; m--) {
					const j = Math.floor(Math.random() * (m + 1));
					[casesLibresSansBlanche[m], casesLibresSansBlanche[j]] = [casesLibresSansBlanche[j], casesLibresSansBlanche[m]];
				}
				// 5. Remplissage des données géométriques sans superposition
				const listBillesExport = [];
				listBillesExport.push({
					id: "0",
					x: cueX,
					y: cueY,
					visible: true
				});

				const pochesParDefaut = [];
				document.querySelectorAll('.pocket').forEach(p => {
					const pocketId = p.getAttribute('data-pocket-id') || p.className.split(' ')[1];
					pochesParDefaut.push({
						id: pocketId,
						color: "#000000"
					});
				});

				let intersectionIdx = 0;

				let contenuTexte = `=== CONFIGURATION DE BILLARD ===\n`;
				contenuTexte += `Titre       : ${configTitle}_MATCH-${matchUniqueId}_manche_${String(nbBillesCouleurRequises).padStart(2, '0')}\n`;
				if (baseDesc) contenuTexte += `Description : ${baseDesc} (Match unique N° : ${matchUniqueId})\n`;
				contenuTexte += `Généré le   : ${horodatage}\n`;
				contenuTexte += `--------------------------------\n`;
				contenuTexte += `Positions des billes (Grille 16x8) :\n\n`;
				contenuTexte += `- Bille Blanche             : Zone de Départ = ZD${savedZdId}\n`;

				activeBalls.forEach(ball => {
					const ballId = parseInt(ball.getAttribute('data-id'), 10);

					if (ballId > 0) {
						if (ballId <= nbBillesCouleurRequises) {
							const posAleatoire = casesLibresSansBlanche[intersectionIdx];
							listBillesExport.push({
								id: String(ballId),
								x: posAleatoire.x,
								y: posAleatoire.y,
								visible: true
							});

							const numEl = ball.querySelector('.ball-num');
							const numTexte = numEl ? numEl.innerText : String(ballId);
							const estRayee = ball.classList.contains('striped');
							const nomBille = `Bille N°${numTexte} (${estRayee ? 'Rayée' : 'Pleine'})`;

							const pX = parseFloat(posAleatoire.x);
							const pY = parseFloat(posAleatoire.y);
							const coordsGrille = obtenirCoordonneesGrille(pX, pY, ball);

							contenuTexte += `- ${nomBille.padEnd(25)} : X = ${coordsGrille.x.padStart(4)}, Y = ${coordsGrille.y.padStart(4)}\n`;
							intersectionIdx++;
						} else {
							listBillesExport.push({
								id: String(ballId),
								x: ball.style.left || "0px",
								y: ball.style.top || "0px",
								visible: false
							});
						}
					}
				});

				contenuTexte += `\nTotal : ${nbBillesCouleurRequises + 1} billes présentes sur le tapis.\n`;
				contenuTexte += `--------------------------------\n`;
				contenuTexte += `Zones de jeu actives (Filtres tactiques) :\n\n`;
				contenuTexte += `- Code : ZD${savedZdId.toString().padEnd(3)} | Type : Zone Départ   \n`;
				contenuTexte += `- Code : ZA${savedZaId.toString().padEnd(3)} | Type : Zone Arrivée  \n`;
				contenuTexte += `\nTotal : 2 zone(s) affichée(s) sur la table.\n`;
				contenuTexte += `================================\n`;

				const donneesExport = {
					titre: `${configTitle}_MATCH-${matchUniqueId}_manche_${String(nbBillesCouleurRequises).padStart(2, '0')}`,
					description: configDesc,
					nombreBillesVisibles: String(nbBillesCouleurRequises),
					logoImageRaw: logoAExporter,
					billes: listBillesExport,
					lignesDessinees: zonesDessinees,
					pochesColoriees: pochesParDefaut,
					optionsVisuelles: {
						grille: chkToggleGrid ? chkToggleGrid.checked : true,
						hd: chkHighDensityGrid ? chkHighDensityGrid.checked : true,
						magnetisme: true,
						logo: true,
						titreVisible: chkShowTitle ? chkShowTitle.checked : false,
						couleurTapis: document.querySelector('input[name="felt-color"]:checked') ? document.querySelector('input[name="felt-color"]:checked').value : "bleu",
						listeBillesVisible: chkToggleBallsList ? chkToggleBallsList.checked : true
					}
				};

				const indexFichier = String(nbBillesCouleurRequises).padStart(2, '0');
				const nomFichierSecurise = configTitle.replace(/[/\\?%*:|"<>]/g, '-').substring(0, 60);

				const nomFinalJson = `${nomFichierSecurise}_M${matchUniqueId}_manche_${indexFichier}.diag`;
				const nomFinalTxt = `${nomFichierSecurise}_M${matchUniqueId}_manche_${indexFichier}.txt`;

				dossierJson.file(nomFinalJson, JSON.stringify(donneesExport, null, 4));
				dossierTxt.file(nomFinalTxt, contenuTexte);
			}

			// Restauration de l'état initial du magnétisme sur l'interface utilisateur
			if (chkMagnetism) chkMagnetism.checked = etatMagnetismeUI;

			// --- GÉNÉRATION ET TÉLÉCHARGEMENT DE L'ARCHIVE UNIQUE COMPLÉTÉE ---
			const horodatageFichier = `${annee}${mois}${jour}_${heures}${minutes}`;
			const nomArchiveFinale = `${horodatageFichier}_MATCH-${matchUniqueId}_SERIE_${totalManchesSouhaitees}_manches.zip`;

			zip.generateAsync({
				type: "blob"
			}).then((content) => {
				const a = document.createElement('a');
				a.href = URL.createObjectURL(content);
				a.download = nomArchiveFinale;
				document.body.appendChild(a);
				a.click();
				document.body.removeChild(a);
				URL.revokeObjectURL(a.href);
				window.afficherToast(estAnglais ? "🎲 Progressive series exported!" : "🎲 Série progressive exportée !");

			});
		});
	}


	// 1. Définition d'une fonction globale ou locale d'application de couleur
	function appliquerCouleurTapis(couleur) {
		const palette = palettesTapis[couleur];
		if (palette) {
			// Applique les variables CSS sur le :root
			Object.keys(palette).forEach(variable => {
				document.documentElement.style.setProperty(variable, palette[variable]);
			});

			// Coche le bon bouton radio dans l'interface
			const radioAcocher = document.querySelector(`input[name="felt-color"][value="${couleur}"]`);
			if (radioAcocher) {
				radioAcocher.checked = true;
			}
		}
	}

	// 2. FORCER L'INITIALISATION EN VERT AU CHARGEMENT DE LA PAGE
	appliquerCouleurTapis("vert");

	rafraichirListeLateraleBilles();
	
	ajusterLargeurPanneaux();

	
// --- GESTION DU BOUTON RÉINITIALISER LA TABLE ---
const btnResetTable = document.getElementById('btn-reset-table');

if (btnResetTable) {
	btnResetTable.addEventListener('click', () => {
		if (!confirm(msgI18n('confirmResetTable'))) {
			return;
		}


		// 1. Déverrouiller toutes les billes et annuler la sélection
		if (window.billesVerrouillees) window.billesVerrouillees.clear();
		if (window.billeSelectionneeCourante) {
			window.billeSelectionneeCourante.style.outline = 'none';
			window.billeSelectionneeCourante = null;
		}
		window.formeTactiqueSelectionnee = null;

		// 2. Replacer les 16 billes sur leurs 2 lignes d'origine
		const gridLeft = 19, gridTop = 17, gridWidth = 754, gridHeight = 364;
		const pasX = gridWidth / 16, pasY = gridHeight / 8, rayon = 12;

		let indexPos = 0;
		for (let y = 1; y <= 2; y++) {
			for (let x = 1; x <= 8; x++) {
				const ballEl = activeBalls.find(b => parseInt(b.getAttribute('data-id'), 10) === indexPos);
				if (ballEl) {
					ballEl.style.left = `${gridLeft + (x * pasX) - rayon}px`;
					ballEl.style.top = `${gridTop + ((8 - y) * pasY) - rayon}px`;
					ballEl.style.display = 'flex';
					ballEl.style.outline = 'none';
				}
				indexPos++;
			}
		}

		// 3. Remettre le sélecteur sur 15 billes (Jeu de la 8)
		if (ballsCountSelect) ballsCountSelect.value = "15";

		// 4. Effacer tous les tracés, cibles, zones et post-its
		window.dessinsSauvegardes = [];
		if (typeof window.redessinerToutesLesLignes === "function") {
			window.redessinerToutesLesLignes();
		}

		// 5. Réinitialiser la couleur de toutes les poches
		document.querySelectorAll('.pocket').forEach(p => {
			p.style.removeProperty('--pocket-color');
			p.style.borderColor = "#333";
		});

		// 6. Réinitialiser le titre et la description
		if (titleInput) titleInput.value = window.TRAD_OUTILS?.notesTitreDefaut || "Ma configuration de billard";
		if (descInput) descInput.value = "";
		if (typeof rafraichirZoneNotes === "function") rafraichirZoneNotes();
		if (typeof rafraichirTitreSurTapis === "function") rafraichirTitreSurTapis();

		// 7. Revenir à l'outil Sélection et rafraîchir la liste latérale
		const btnSelect = document.querySelector('.tool-btn[data-tool="select"]');
		if (btnSelect && typeof gererLogiquePalette === "function") {
			gererLogiquePalette(btnSelect, { preventDefault: () => {}, cancelable: false });
		}
		if (typeof rafraichirListeLateraleBilles === "function") {
			rafraichirListeLateraleBilles();
		}

		// 8. Vide également la sauvegarde automatique et la série en cours
		localStorage.removeItem('billard_diagramme_autosave_v1');
		window.playlistDiag = [];
		window.indexPlaylistCourant = 0;
		if (typeof majBarreNavigationPlaylist === "function") majBarreNavigationPlaylist();

		window.afficherToast(estAnglais ? "🔄 Table reset" : "🔄 Table réinitialisée");

		
		btnResetTable.blur();
	});
}


	
	
	
// ====================================================================
// SAUVEGARDE AUTOMATIQUE EN TEMPS RÉEL DANS LE LOCALSTORAGE
// ====================================================================
const CLE_AUTOSAVE = 'billard_diagramme_autosave_v1';
let timerAutosave = null;

// 1. Capture l'état complet de la table et l'enregistre dans le navigateur
function sauvegarderDansLocalStorage() {
	// Ne pas écraser votre brouillon local si vous consultez un lien partagé (?mode=view ou #diag=)
	if (window.isViewMode || window.enregistrementVideoEnCours || window.location.hash.startsWith('#diag=')) return;

	try {
		const listBilles = activeBalls.map(ball => {
			const ballId = ball.getAttribute('data-id');
			return {
				id: ballId,
				x: ball.style.left,
				y: ball.style.top,
				visible: ball.style.display !== 'none',
				verrouillee: window.billesVerrouillees ? window.billesVerrouillees.has(ballId) : false
			};
		});

		const etatPoches = Array.from(document.querySelectorAll('.pocket')).map(p => ({
			id: p.getAttribute('data-pocket-id') || p.className.split(' ')[1],
			color: p.style.getPropertyValue('--pocket-color').trim() || "#000000"
		}));

		const etatComplet = {
			titre: titleInput ? titleInput.value.trim() : "",
			description: descInput ? descInput.value : "",
			nombreBillesVisibles: ballsCountSelect ? ballsCountSelect.value : "15",
			logoImageRaw: window.logoBase64Courant || null,
			billes: listBilles,
			lignesDessinees: window.dessinsSauvegardes || [],
			pochesColoriees: etatPoches,
			optionsVisuelles: {
				grille: document.getElementById('chk-toggle-grid')?.checked ?? false,
				hd: document.getElementById('chk-high-density-grid')?.checked ?? false,
				magnetisme: document.getElementById('chk-magnetism')?.checked ?? true,
				logo: document.getElementById('chk-show-logo')?.checked ?? false,
				titreVisible: document.getElementById('chk-show-title')?.checked ?? false,
				couleurTapis: document.querySelector('input[name="felt-color"]:checked')?.value || "vert",
				listeBillesVisible: document.getElementById('chk-toggle-balls-list')?.checked ?? true
			},
			// Conserve également l'intégralité de votre série multi-diagrammes
			playlist: window.playlistDiag || [],
			indexPlaylist: window.indexPlaylistCourant || 0
		};

		localStorage.setItem(CLE_AUTOSAVE, JSON.stringify(etatComplet));
	} catch (err) {
		console.warn("Impossible de sauvegarder dans le localStorage (quota dépassé ?) :", err);
	}
}

// Déclenche la sauvegarde avec un léger délai (anti-rebond de 300ms) pour préserver la fluidité
function planifierAutosave() {
	if (timerAutosave) clearTimeout(timerAutosave);
	timerAutosave = setTimeout(sauvegarderDansLocalStorage, 300);
}

// 2. Restauration automatique au chargement de la page (uniquement s'il n'y a pas de #diag= dans l'URL)
if (!window.location.hash.startsWith('#diag=')) {
	const sauvegardeJson = localStorage.getItem(CLE_AUTOSAVE);
	if (sauvegardeJson) {
		try {
			const donneesRestaurees = JSON.parse(sauvegardeJson);
			appliquerDonneesConfiguration(donneesRestaurees);

			// Restaure la barre de série si plusieurs diagrammes étaient ouverts
			if (Array.isArray(donneesRestaurees.playlist) && donneesRestaurees.playlist.length > 0) {
				window.playlistDiag = donneesRestaurees.playlist;
				window.indexPlaylistCourant = donneesRestaurees.indexPlaylist || 0;
				majBarreNavigationPlaylist();
			}
		} catch (e) {
			console.error("Erreur lors de la restauration de la sauvegarde automatique :", e);
		}
	}
}

// 3. Écouteurs automatiques sur toutes les actions (glisser-déposer, clavier, clics, saisie)
['mouseup', 'touchend', 'keyup', 'change', 'input', 'click'].forEach(evt => {
	document.addEventListener(evt, planifierAutosave, { passive: true });
});

// Sécurité ultime juste avant la fermeture de l'onglet ou du navigateur
window.addEventListener('beforeunload', sauvegarderDansLocalStorage);
	
	
	
	
	
	
	
	
	
});


		// --- LOGIQUE DE PEINTURE ET RÉINITIALISATION DES POCHES CORRIGÉE ---
	const pockets = document.querySelectorAll('.pocket');
	const markerColor = document.getElementById('marker-color');
	const historiqueTapsPoches = {}; // Enregistre l'horodatage pour PC (clic) et iPad (touch)

	pockets.forEach((pocket, index) => {
		// Fonction unique pour appliquer une couleur (ou noir pur)
		const appliquerCouleurCentre = (couleur) => {
			if (couleur === "#000000") {
				// Au lieu de mettre du noir, on supprime la propriété pour masquer instantanément le X
				pocket.style.removeProperty('--pocket-color');
				pocket.style.borderColor = "#333"; // Restaure la bordure grise d'origine
			} else {
				pocket.style.setProperty('--pocket-color', couleur);
			}
		};

		// 1. ACTION SIMPLE : Coloration au clic
		const peindrePoche = (e) => {
			if (window.outilTraceActif === "paintPocket") {
				if (e && e.cancelable) e.preventDefault();
				if (e && e.stopPropagation) e.stopPropagation();

				let couleurAAppliquer = markerColor ? markerColor.value : '#ffffff';
				if (window.billeSelectionneeCourante) {
					couleurAAppliquer = window.billeSelectionneeCourante.style.backgroundColor;
				}

				appliquerCouleurCentre(couleurAAppliquer);
			}
		};

		// 2. ACTION DOUBLE : Réinitialisation en noir pur au double-clic
		const reinitialiserPoche = (e) => {
			if (window.outilTraceActif === "paintPocket") {
				if (e && e.stopPropagation) e.stopPropagation();
				if (e && e.preventDefault) e.preventDefault();
				appliquerCouleurCentre("#000000"); // Remet le cœur en noir pur
			}
		};

		// Événements standards pour PC/Mac (Souris - En secours pour les extrémités hors canvas)
		pocket.addEventListener('click', peindrePoche);
		pocket.addEventListener('dblclick', reinitialiserPoche);

		// INTERCEPTION UNIQUE : Gère le clic simple ET le double-clic au centre parfait à travers le Canvas
		pocket.addEventListener('pocheTraversee', (e) => {
			const originalEvent = e.detail.originalEvent;
			
			// Calcul du double-clic universel (Valable pour le clic Souris traversant et le touch iPad)
			const tempsActuel = Date.now();
			const dernierTap = historiqueTapsPoches[index] || 0;
			const intervalle = tempsActuel - dernierTap;
			historiqueTapsPoches[index] = tempsActuel;

			if (intervalle > 40 && intervalle < 300) {
				// C'est un double-clic/double-tap : Réinitialisation immédiate
				reinitialiserPoche(originalEvent);
			} else {
				// C'est un clic simple : On peint le centre
				peindrePoche(originalEvent);
			}
		});

		// Événements pour iPad/iPhone (Tactile en direct hors canvas aux extrémités)
		pocket.addEventListener('touchstart', (e) => {
			if (window.outilTraceActif !== "paintPocket") return;
			
			const tempsActuel = Date.now();
			const dernierTap = historiqueTapsPoches[index] || 0;
			const intervalle = tempsActuel - dernierTap;
			historiqueTapsPoches[index] = tempsActuel;

			if (intervalle > 40 && intervalle < 300) {
				reinitialiserPoche(e);
			} else {
				peindrePoche(e);
			}
		}, { passive: false });
	});

	// Écouteur sur les boutons de la palette pour modifier l'aspect visuel de la souris
	document.querySelectorAll('.tool-btn').forEach(btn => {
		const majCurseurOutil = () => {
			setTimeout(() => {
				document.body.setAttribute('data-active-tool', window.outilTraceActif || "select");
			}, 20);
		};
		btn.addEventListener('click', majCurseurOutil);
		btn.addEventListener('touchstart', majCurseurOutil, { passive: true });
	});







	// Écouteur sur les boutons de la palette pour modifier l'aspect visuel de la souris
	document.querySelectorAll('.tool-btn').forEach(btn => {
		const majCurseurOutil = () => {
			setTimeout(() => {
				document.body.setAttribute('data-active-tool', window.outilTraceActif || "select");
			}, 20);
		};
		btn.addEventListener('click', majCurseurOutil);
		btn.addEventListener('touchstart', majCurseurOutil, { passive: true });
	});
	
	
	
	
	
	window.afficherToast = function(message, duree = 2500) {
	const conteneur = document.querySelector('dialog[open]') || document.body;
	let toast = document.getElementById('app-toast');

	if (!toast) {
		toast = document.createElement('div');
		toast.id = 'app-toast';
		toast.style.cssText = `
			position: fixed; bottom: 20px; right: 20px; z-index: 10000;
			background: rgba(11, 15, 23, 0.95); color: #fff; padding: 10px 16px;
			border-radius: 8px; border: 1px solid rgba(255,255,255,0.2);
			font-family: system-ui, sans-serif; font-size: 13px; font-weight: 600;
			box-shadow: 0 6px 20px rgba(0,0,0,0.5); transition: opacity 0.25s ease;
			pointer-events: none;
		`;
	}

	if (toast.parentElement !== conteneur) {
		conteneur.appendChild(toast);
	}

	toast.textContent = message;
	toast.style.opacity = '1';
	clearTimeout(toast._timer);
	toast._timer = setTimeout(() => { toast.style.opacity = '0'; }, duree);
};


	


