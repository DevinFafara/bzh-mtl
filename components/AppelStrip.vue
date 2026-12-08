<!-- components/AppelStrip.vue -->
<!-- Ligne discrète de l'accueil : un appel à la scène mis en avant (masquée s'il n'y en a aucun). -->
<script setup lang="ts">
interface AppelStripItem {
  _id: string;
  title: string;
  slug: string;
  mainImage?: any;
  teaser?: string;
  ctaLabel?: string;
  ctaUrl?: string;
}

const query = groq`{
  "enAvant": *[_type == "post" && ${APPEL_EN_AVANT}] | order(publishedAt desc) {
    _id,
    title,
    "slug": slug.current,
    mainImage,
    teaser,
    ctaLabel,
    ctaUrl
  },
  "total": count(*[_type == "post" && ${APPEL_ACTIF}])
}`;

// Choix de l'appel fait côté serveur (rotation toutes les 10 min) : le client reçoit
// le résultat dans le payload, donc pas de décalage à l'hydratation.
const sanity = useSanity();
const { data } = await useAsyncData('appel-strip', async () => {
  const result = await sanity.fetch<{ enAvant: AppelStripItem[]; total: number }>(query, {
    today: todayParis()
  });
  const appels = result?.enAvant || [];
  if (appels.length === 0) return null;
  return { appel: appels[appelRotation(appels.length)], total: result.total };
});
</script>

<template>
  <section
    v-if="data?.appel"
    aria-label="Appels à la scène"
    class="mb-12 flex flex-wrap items-center gap-x-4 gap-y-3 bg-[#fffbeb] border border-yellow-200 rounded-xl p-3"
  >
    <NuxtLink :to="`/articles/${data.appel.slug}`" class="flex items-center gap-3 flex-1 min-w-[16rem] group">
      <div class="w-14 h-14 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100">
        <NuxtImg
          v-if="data.appel.mainImage"
          :src="data.appel.mainImage.asset._ref"
          provider="sanity"
          width="112"
          height="112"
          class="w-full h-full object-cover"
          :alt="`Image pour ${data.appel.title}`"
        />
        <div v-else class="w-full h-full flex items-center justify-center">
          <Icon name="heroicons:megaphone" class="h-6 w-6 text-gray-400" />
        </div>
      </div>
      <div class="min-w-0">
        <span class="inline-block bg-stone-900 text-yellow-400 text-xs font-bold px-2 py-0.5 rounded-full mb-1">
          Appels à la scène
        </span>
        <p class="text-sm text-stone-800 group-hover:text-yellow-700 transition-colors line-clamp-2">
          {{ data.appel.teaser || data.appel.title }}
        </p>
      </div>
    </NuxtLink>

    <div class="flex flex-wrap items-center gap-4">
      <a
        v-if="data.appel.ctaUrl && data.appel.ctaLabel"
        :href="data.appel.ctaUrl"
        target="_blank"
        rel="noopener"
        class="bg-stone-900 text-yellow-400 hover:bg-stone-700 text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
      >
        {{ data.appel.ctaLabel }}
      </a>
      <NuxtLink to="/appels-a-la-scene" class="text-sm text-stone-600 hover:text-stone-900 whitespace-nowrap">
        Voir tous les appels ({{ data.total }})
      </NuxtLink>
    </div>
  </section>
</template>
