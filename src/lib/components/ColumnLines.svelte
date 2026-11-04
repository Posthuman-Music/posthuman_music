<!-- The six 1px column hairlines of Direction A, behind the content. -->
<div class="column-lines" aria-hidden="true">
  {#each [1, 2, 3, 4, 5, 6] as column (column)}
    <span></span>
  {/each}
</div>

<style>
  .column-lines {
    position: absolute;
    inset: 0;
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    padding: 0 var(--side-gutter, 48px);
    pointer-events: none;
  }

  span {
    border-left: 1px solid var(--hairline);
  }
</style>
