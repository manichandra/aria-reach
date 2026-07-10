<script>
  let open = false;
  let sel = 0;
  export let rest = {};
  const options = [{ id: 1, label: 'Sans Serif', selected: true }];
</script>

<nav aria-label="Breadcrumb">
  <a href="/">Home</a>
  <span aria-hidden="true">›</span>
  <a href="/products">Products</a>
</nav>
<svg aria-hidden="true" focusable="false" viewBox="0 0 16 16"><path d="M0 0h16v16z" /></svg>
<div aria-live="polite">Saved</div>
<button aria-haspopup="listbox" aria-expanded={open} on:click={() => (open = !open)}>Font</button>
<div role="listbox" aria-label="Fonts">
  {#each options as o, i}
    <div role="option" aria-selected={i === sel} on:click={() => (sel = i)}>{o.label}</div>
  {/each}
</div>
<div role="option" {...rest}>Spread may supply aria-selected</div>
<GlyphIcon />
<!-- projection: options arrive via <slot/>, like Carbon's ListBoxMenu -->
<div role="listbox" aria-label="Projected">
  <slot />
</div>
