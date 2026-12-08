<!-- error.vue : page d'erreur (404 des pages de détail, erreurs serveur) -->
<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()

const is404 = computed(() => props.error?.statusCode === 404)
// 404 : message (`message` de createError) posé par les pages de détail (« Groupe non trouvé »…), sinon message générique
// (Nuxt renvoie « Page not found: /… » pour une route inconnue)
const message = computed(() => {
  if (!is404.value) return 'Une erreur est survenue.'
  const msg = props.error?.message
  return msg && !msg.startsWith('Page not found') ? msg : 'Page introuvable'
})

useHead({ title: () => `${is404.value ? 'Page introuvable' : 'Erreur'} - Breizh Metal` })

const goHome = () => clearError({ redirect: '/' })
</script>

<template>
  <div class="min-h-screen bg-stone-900">
    <AppHeader />

    <main class="relative">
      <div class="max-w-5xl mx-auto bg-white shadow-lg pb-20">
        <div class="text-center px-4 py-24">
          <p class="text-6xl font-extrabold text-stone-300 mb-4">{{ error?.statusCode || 500 }}</p>
          <h1 class="text-2xl md:text-3xl font-bold text-gray-900 mb-8">{{ message }}</h1>
          <button
            type="button"
            class="bg-stone-900 text-yellow-400 hover:bg-stone-700 font-semibold px-6 py-3 rounded-lg transition-colors"
            @click="goHome"
          >
            Retour à l'accueil
          </button>
        </div>
      </div>
    </main>

    <AppFooter />
  </div>
</template>
