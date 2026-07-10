<script setup>
import { ref } from 'vue';
const open = ref(false);
const sel = ref(0);
const options = [{ id: 1, label: 'Sans Serif' }];
</script>

<template>
  <nav aria-label="Breadcrumb">
    <a href="/">Home</a>
    <span aria-hidden="true">›</span>
    <a href="/products">Products</a>
  </nav>
  <svg aria-hidden="true" focusable="false" viewBox="0 0 16 16"><path d="M0 0h16v16z" /></svg>
  <div aria-live="polite">Saved</div>
  <button aria-haspopup="listbox" :aria-expanded="open" @click="open = !open">Font</button>
  <div role="listbox" aria-label="Fonts">
    <div v-for="(o, i) in options" :key="o.id" role="option" :aria-selected="i === sel" @click="sel = i">
      {{ o.label }}
    </div>
  </div>
</template>
