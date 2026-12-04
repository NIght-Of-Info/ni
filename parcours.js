/* Parcours de l'enquête et indices de la mascotte.
 * Ce fichier est indépendant de l'interface et du texte des archives. */
(() => {
  'use strict';

  const stages = Object.freeze([
    {
        "page": "rafale",
        "riddle": "Un appareil que l’on croyait dépassé retrouve sa place dans le ciel. Ce n’est pas son moteur qui a changé le destin de l’aviation, mais ce dont il est fait. Relis les dernières lignes."
    },
    {
        "page": "super-materiaux",
        "riddle": "Cette découverte a changé deux choses : la manière de combattre et la manière de vivre dans son propre corps. Tu peux suivre l’une ou l’autre de ces pistes."
    },
    {
        "page": "soldats-mecanises",
        "alternatives": [
            "transhumanisme"
        ],
        "riddle": "Même une armure qui ne cède jamais doit être alimentée. Une étoile tire sa force de noyaux qui se rejoignent. Quel progrès pourrait reproduire cela sur Terre ?",
        "alternateRiddle": "Un corps reconstruit peut défier le temps, mais pas le manque d’énergie. Cherche ce qui permet de faire naître une étoile sans quitter la Terre."
    },
    {
        "page": "fusion-nucleaire",
        "riddle": "Quand une ressource cesse d’être rare, ceux qui la vendaient perdent leur pouvoir. Un repas entre gens fortunés marque le début de leur chute."
    },
    {
        "page": "trump-incident",
        "riddle": "Les puissants ne redoutent pas seulement leurs rivaux. Pour empêcher une foule de se soulever, ils cherchent à gouverner ce qu’elle regarde, croit et partage."
    },
    {
        "page": "controle-de-masse",
        "riddle": "Les puissants se croyaient intouchables, jusqu’à ce qu’un seul d’entre eux disparaisse. Leur peur les conduit vers une substance qui est comme le reflet inverse de la matière."
    },
    {
        "page": "antimatiere",
        "riddle": "Une fille a recueilli les secrets de son père. Le nom qu’elle a donné à son projet évoque le dernier instant de lumière avant la nuit. Relis son histoire."
    }
].map(Object.freeze));

  function count(state) {
    return Math.max(0, Math.min(stages.length, Number(state.progress) || 0));
  }

  // Une étape peut comporter plusieurs archives équivalentes (embranchement OU).
  function matches(stage, page) {
    return !!stage && (stage.page === page || (stage.alternatives || []).includes(page));
  }

  function positionOf(page) {
    return stages.findIndex(stage => matches(stage, page));
  }

  // Seule une archive de la prochaine étape attendue fait avancer le compteur.
  // Visiter les deux branches ne valide jamais deux étapes.
  function advance(state, page) {
    if (!['running', 'expired'].includes(state.status)) return false;
    const index = count(state);
    if (!matches(stages[index], page)) return false;
    state.progress = index + 1;
    return true;
  }

  function locked(state, page) {
    const index = positionOf(page);
    return state.status !== 'won' && index !== -1 && index >= count(state);
  }

  function canWin(state, now = Date.now()) {
    return state.status === 'running' && count(state) === stages.length &&
      Number.isFinite(state.deadline) && now < state.deadline;
  }

  // Ne jamais injecter les paragraphes censurés dans le DOM, même masqués.
  function censor(state, page, index, text) {
    if (state.status === 'won') return false;
    if (locked(state, page)) return true;
    // Protection supplémentaire pour le nom final dans les autres archives.
    return count(state) < stages.length && /crepuscule/i.test(
      text.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    );
  }

  function hint(state, page) {
    const index = count(state);
    if (state.status === 'won') return 'Vous avez retrouvé la dernière transmission. Merci de m’avoir écoutée.';
    if (state.status === 'intro') return 'Cette union de plusieurs personnes dont le nombre est très important a fait rougir bien du monde.';
    if (index === 0) return 'Les premières traces remontent au début du siècle. Un oiseau de métal français ouvre la voie.';
    if (page === '404') return 'Impasse. Cette recherche ne mène à aucune archive. Reprends le dernier document validé.';
    if (page === 'debut' || page === 'logs' || page === 'terminal' || page === 'search') {
      return 'Retrouve le dernier document validé dans ton journal. C’est là que la suite de l’enquête t’attend.';
    }
    const position = positionOf(page);
    if (position === -1) return 'Tu es dans une impasse. Ce document n’est pas nécessaire à l’enquête. Reviens au dernier document validé.';
    if (position >= index) return 'Tu as trouvé une archive trop tôt. Certaines lignes sont censurées. Reviens au dernier document validé pour reprendre le fil.';
    if (position < index - 1) return 'Cette étape est déjà validée. Reviens au dernier document validé pour retrouver la suite.';
    return page === 'transhumanisme' ? stages[position].alternateRiddle : stages[position].riddle;
  }

  window.PARCOURS = Object.freeze({ stages, count, advance, locked, canWin, censor, hint });
})();
