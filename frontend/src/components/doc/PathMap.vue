<template>
  <ol class="path-map" aria-label="请求路径">
    <li
      v-for="(node, i) in nodes"
      :key="node.id"
      class="path-node"
      :data-active="active === node.id || undefined"
    >
      <span class="path-idx">{{ i + 1 }}</span>
      <div>
        <strong>{{ node.title }}</strong>
        <p>{{ node.desc }}</p>
      </div>
    </li>
  </ol>
</template>

<script setup lang="ts">
/** 全链路路径图上的一站 */
export type PathNode = {
  /** 节点唯一标识，可与 active 对应高亮 */
  id: string
  /** 站名，如「Vue 页面」 */
  title: string
  /** 一句话说明这一站干什么 */
  desc: string
}

withDefaults(
  defineProps<{
    /** 按顺序排列的路径节点 */
    nodes: PathNode[]
    /** 当前高亮的节点 id */
    active?: string
  }>(),
  { active: '' },
)
</script>
