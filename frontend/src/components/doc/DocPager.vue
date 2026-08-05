<template>
  <nav class="doc-pager" aria-label="章节导航">
    <RouterLink v-if="prev" class="pager-link prev" :to="prev.path">
      <span class="pager-dir">上一章</span>
      <strong>{{ prev.short }}</strong>
    </RouterLink>
    <span v-else class="pager-spacer" />
    <RouterLink v-if="next" class="pager-link next" :to="next.path">
      <span class="pager-dir">下一章</span>
      <strong>{{ next.short }}</strong>
    </RouterLink>
  </nav>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { neighbors } from '../../content/chapters'

const route = useRoute()
const pair = computed(() => neighbors(route.path))
const prev = computed(() => pair.value.prev)
const next = computed(() => pair.value.next)
</script>
