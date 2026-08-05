<template>
  <aside class="callout" :data-tone="tone">
    <p class="callout-title">{{ title }}</p>
    <div class="callout-body">
      <slot />
    </div>
  </aside>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    /** 提示框标题 */
    title?: string
    /** 视觉语气：info / warn / ok / dumb（傻瓜版强调） */
    tone?: 'info' | 'warn' | 'ok' | 'dumb'
  }>(),
  {
    title: '先记住这句话',
    tone: 'info',
  },
)
</script>
