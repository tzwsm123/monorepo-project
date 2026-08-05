<template>
  <section class="page">
    <header class="page-head">
      <p class="eyebrow">实验室 · 上传</p>
      <h1>文件上传</h1>
      <p class="lede">
        前端用 FormData 发 multipart；Nest 用 Multer 收 file，存到
        <code>backend/uploads</code>，再通过静态目录访问。
      </p>
    </header>

    <DocCallout title="和 JSON 接口的差别" tone="dumb">
      <p>
        普通接口发 JSON；上传发「表格 + 文件流」。字段名要对上后端的
        <code>file</code>。仍然走同一条大门（JWT Guard）。
      </p>
    </DocCallout>

    <CodeBlock
      label="前端"
      :code="`const form = new FormData()\nform.append('file', file)\nawait http.post('/upload', form, {\n  headers: { 'Content-Type': 'multipart/form-data' },\n})`"
    />

    <el-card>
      <el-upload
        drag
        :http-request="customUpload"
        :show-file-list="false"
        :disabled="!auth.isLogin"
      >
        <div class="upload-tip">
          {{ auth.isLogin ? '拖拽或点击上传（≤2MB）' : '请先登录' }}
        </div>
      </el-upload>
      <pre class="code-block">{{ result }}</pre>
    </el-card>

    <DocPager />
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { UploadRequestOptions } from 'element-plus'
import { ElMessage } from 'element-plus'
import { http } from '../api/http'
import { useAuthStore } from '../stores/auth'
import CodeBlock from '../components/doc/CodeBlock.vue'
import DocCallout from '../components/doc/DocCallout.vue'
import DocPager from '../components/doc/DocPager.vue'

const auth = useAuthStore()
const result = ref('尚未上传')

async function customUpload(options: UploadRequestOptions) {
  const form = new FormData()
  form.append('file', options.file)
  try {
    const data = await http.post('/upload', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    result.value = JSON.stringify(data, null, 2)
    ElMessage.success('上传成功')
    options.onSuccess?.(data as never)
  } catch (e) {
    options.onError?.(e as never)
  }
}
</script>
