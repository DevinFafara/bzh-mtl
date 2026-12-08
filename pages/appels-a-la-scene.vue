<!-- pages/appels-a-la-scene.vue -->
<script setup lang="ts">
useSeoMeta({
  title: 'Appels à la scène - Breizh Metal',
  description: 'Questionnaires, financements participatifs, appels à bénévoles : Breizh Metal relaie les appels des groupes, associations et festivals de la scène metal bretonne.',
  ogTitle: 'Appels à la scène - Breizh Metal',
  ogDescription: 'Les appels des groupes, associations et festivals de la scène metal bretonne, relayés par Breizh Metal.',
  ogImage: 'https://breizhmetal.bzh/BM-logo-large.png',
  ogUrl: 'https://breizhmetal.bzh/appels-a-la-scene',
  twitterCard: 'summary_large_image'
});

interface Appel {
  _id: string;
  title: string;
  slug: string;
  articleType: string;
  mainImage?: any;
  publishedAt?: string;
  author?: string;
  endDate?: string;
}

// Appels en cours affichés avec PostCard (comme sur la page News), terminés en liste compacte
const query = groq`{
  "enCours": *[_type == "post" && ${APPEL_ACTIF}] | order(publishedAt desc) {
    _id,
    title,
    "slug": slug.current,
    articleType,
    mainImage,
    publishedAt,
    "author": author->name,
    ${APPEL_FIELDS}
  },
  "termines": *[_type == "post" && articleType == "appel" && !(${APPEL_ACTIF})]
    | order(endDate desc, publishedAt desc) {
    _id,
    title,
    "slug": slug.current,
    mainImage,
    endDate
  }
}`;

const { data } = await useSanityQuery<{ enCours: Appel[]; termines: Appel[] }>(query, {
  today: todayParis()
});

const enCours = computed(() => data.value?.enCours || []);
const termines = computed(() => data.value?.termines || []);
</script>

<template>
  <div>
    <!-- En-tête -->
    <header class="bg-stone-900 text-white py-12 md:py-16">
      <div class="container mx-auto px-4 text-center">
        <p class="text-sm uppercase tracking-widest text-yellow-400 font-semibold mb-3">Breizh Metal relaie</p>
        <h1 class="text-3xl md:text-5xl font-extrabold mb-4">Appels à la scène</h1>
        <p class="text-gray-300 max-w-2xl mx-auto">
          Questionnaires, financements participatifs, appels à bénévoles : les groupes, associations
          et festivals de la scène ont besoin de vous. Breizh Metal relaie leurs demandes.
        </p>
      </div>
    </header>

    <div class="container mx-auto p-4 md:p-8">
      <!-- Appels en cours -->
      <section class="mb-12" aria-labelledby="appels-en-cours">
        <h2 id="appels-en-cours" class="text-2xl font-bold text-gray-900 mb-6">
          En cours ({{ enCours.length }})
        </h2>

        <div v-if="enCours.length > 0" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          <div v-for="appel in enCours" :key="appel._id">
            <PostCard :post="appel" :show-appel-end-date="false" />
          </div>
        </div>

        <p v-else class="text-center py-12 bg-gray-50 rounded-lg text-gray-600">
          Aucun appel en cours pour le moment.
        </p>
      </section>

      <!-- Appels terminés -->
      <section v-if="termines.length > 0" aria-labelledby="appels-termines">
        <h2 id="appels-termines" class="text-2xl font-bold text-gray-900 mb-6">Terminés</h2>
        <ul class="divide-y divide-gray-200 border border-gray-200 rounded-xl bg-white">
          <li v-for="appel in termines" :key="appel._id">
            <NuxtLink :to="`/articles/${appel.slug}`" class="flex items-center gap-4 p-3 hover:bg-gray-50 transition-colors group">
              <div class="w-16 h-12 flex-shrink-0 rounded overflow-hidden bg-gray-100">
                <NuxtImg
                  v-if="appel.mainImage"
                  :src="appel.mainImage.asset._ref"
                  provider="sanity"
                  width="128"
                  height="96"
                  class="w-full h-full object-cover grayscale"
                  :alt="`Image pour ${appel.title}`"
                />
              </div>
              <div class="min-w-0">
                <p class="font-semibold text-gray-800 group-hover:text-yellow-700 transition-colors line-clamp-1">{{ appel.title }}</p>
                <p v-if="appel.endDate" class="text-sm text-gray-500">Terminé le {{ formatAppelDate(appel.endDate) }}</p>
              </div>
            </NuxtLink>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>
