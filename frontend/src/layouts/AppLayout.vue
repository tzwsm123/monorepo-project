<template>
  <div class="shell">
    <aside class="sider">
      <RouterLink class="brand" to="/">
        <strong>全栈线路图</strong>
        <span>前端 → Nest → MySQL</span>
      </RouterLink>

      <p class="nav-group">说明书（按顺序）</p>
      <nav>
        <RouterLink
          v-for="item in guide"
          :key="item.path"
          :to="item.path"
          :class="{ 'is-active': isActive(item.path) }"
        >
          <span v-if="item.step !== undefined" class="step-no">
            {{ item.step === 0 ? '★' : String(item.step).padStart(2, '0') }}
          </span>
          {{ item.short }}
        </RouterLink>
      </nav>

      <p class="nav-group">动手实验室</p>
      <nav>
        <RouterLink
          v-for="item in lab"
          :key="item.path"
          :to="item.path"
          :class="{ 'is-active': isActive(item.path) }"
        >
          {{ item.short }}
        </RouterLink>
      </nav>

      <div class="sider-foot">
        <template v-if="auth.isLogin">
          <p class="sider-user">已登录 · {{ auth.user?.username }}</p>
          <el-button size="small" @click="auth.logout()">退出</el-button>
        </template>
        <RouterLink v-else class="sider-cta" to="/lab/auth">
          去登录（实验室）
        </RouterLink>
        <a href="/docs" target="_blank" rel="noreferrer">Swagger 接口文档</a>
      </div>
    </aside>
    <main class="main">
      <RouterView v-slot="{ Component }">
        <Transition name="fade" mode="out-in">
          <component :is="Component" />
        </Transition>
      </RouterView>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { chapters } from '../content/chapters'

const auth = useAuthStore()
const route = useRoute()
const guide = computed(() => chapters.filter((c) => c.group === 'guide'))
const lab = computed(() => chapters.filter((c) => c.group === 'lab'))

/** 精确匹配当前章节，避免「开场 /」在所有页都高亮 */
function isActive(path: string) {
  return route.path === path
}
</script>
