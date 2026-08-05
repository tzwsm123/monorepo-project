<template>
  <div class="code-wrap">
    <div class="code-bar">
      <span class="code-label">{{ label }}</span>
      <button type="button" class="copy-btn" @click="copy">
        {{ copied ? '已复制' : '复制' }}
      </button>
    </div>
    <pre class="code-body"><code v-html="highlighted"></code></pre>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

const props = defineProps<{
  /** 代码块顶部标签，如文件路径或「示意」 */
  label?: string
  /** 要展示的代码文本 */
  code: string
}>()

const copied = ref(false)

/**
 * 轻量高亮。先把注释/字符串保护成占位符，再标关键字，
 * 避免二次匹配把 class="tok-string" 里的引号拆坏。
 */
const highlighted = computed(() => {
  const bag: string[] = []
  const keep = (html: string) => {
    const i = bag.length
    bag.push(html)
    return `\u0000${i}\u0000`
  }

  let text = props.code
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')

  text = text.replace(/(\/\/.*)$/gm, (m) =>
    keep(`<span class="tok-comment">${m}</span>`),
  )
  text = text.replace(
    /('(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`)/g,
    (m) => keep(`<span class="tok-string">${m}</span>`),
  )
  text = text.replace(
    /\b(const|let|var|async|await|function|return|export|import|from|new|if|else|throw|class|type|interface)\b/g,
    '<span class="tok-kw">$1</span>',
  )
  text = text.replace(/\u0000(\d+)\u0000/g, (_, i) => bag[Number(i)])
  return text
})

async function copy() {
  try {
    await navigator.clipboard.writeText(props.code)
    copied.value = true
    window.setTimeout(() => {
      copied.value = false
    }, 1500)
  } catch {
    /* ignore */
  }
}
</script>
