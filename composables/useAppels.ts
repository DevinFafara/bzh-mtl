// Appels à la scène : définitions partagées (filtres GROQ, libellés, dates).
// Les requêtes qui utilisent APPEL_FIELDS, APPEL_ACTIF ou APPEL_EN_AVANT doivent recevoir
// le paramètre `today` (todayParis()).

// Appel actif : non clos à la main et date de fin non dépassée (ou absente)
export const APPEL_ACTIF = `articleType == "appel" && closed != true && (!defined(endDate) || endDate >= $today)`

// Appel mis en avant (accueil + News) : actif et non exclu par l'option « featured »
export const APPEL_EN_AVANT = `${APPEL_ACTIF} && featured != false`

// Champs à ajouter aux projections des articles affichés avec PostCard.
// `appelActive` est calculé par Sanity pour que le serveur et le client voient la même valeur.
export const APPEL_FIELDS = `appealKind, teaser, ctaLabel, ctaUrl, endDate, closed,
  "appelActive": ${APPEL_ACTIF}`

export const ARTICLE_TYPE_LABELS: Record<string, string> = {
  'album-review': 'Chronique d\'album',
  'interview': 'Interview',
  'live-report': 'Live Report',
  'news': 'News',
  'appel': 'Appel à la scène',
}

export const APPEAL_KIND_LABELS: Record<string, string> = {
  questionnaire: 'Questionnaire',
  crowdfunding: 'Financement participatif',
  benevolat: 'Bénévolat',
  autre: 'Autre',
}

// Date du jour en France, au format YYYY-MM-DD
export const todayParis = (): string =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(new Date())

// Formate une date Sanity (YYYY-MM-DD) en « 15 janvier 2027 », sans décalage de fuseau
export const formatAppelDate = (date?: string | null): string => {
  if (!date) return ''
  return new Date(`${date}T00:00:00Z`).toLocaleDateString('fr-FR', {
    year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC',
  })
}

// Index de rotation (change toutes les 10 min). À appeler côté serveur dans useAsyncData.
export const appelRotation = (n: number): number =>
  n > 0 ? Math.floor(Date.now() / 600000) % n : 0
