<script>
	let { data } = $props();
</script>

<section class="container glossary-entry section-box anim-surface">
	<p class="eyebrow">Glossary</p>
	<h1 class="display">{data.entry.term}</h1>
	<p class="definition">{data.entry.definition}</p>
	<a class="button" href="/glossary">Back to glossary</a>
</section>

<style>
	.glossary-entry {
		display: flex;
		flex-direction: column;
		gap: 18px;
		max-width: var(--max-width);
	}

	.definition {
		font-size: 1.05rem;
		color: var(--panel-muted);
	}
</style>
