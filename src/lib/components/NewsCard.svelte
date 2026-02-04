<script>
	let { item } = $props();
</script>

<article class="card news-card">
	<div class="meta">
		<span>{item.date}</span>
		{#if item.pinned}
			<span class="pill">Pinned</span>
		{/if}
	</div>
	<h3 class="card-title">{item.title}</h3>
	<p class="summary">{item.summary}</p>
	{#if item.tags && item.tags.length}
		<div class="tags">
			{#each item.tags as tag (tag)}
				<span>{tag}</span>
			{/each}
		</div>
	{/if}
</article>

<style>
	.news-card {
		display: flex;
		flex-direction: column;
		gap: 14px;
	}

	.meta {
		display: flex;
		justify-content: space-between;
		gap: 12px;
		font-family: var(--mono);
		font-size: 0.68rem;
		letter-spacing: 0.2em;
		text-transform: uppercase;
		color: var(--ash);
	}

	.summary {
		color: var(--ash);
	}

	.tags {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		font-family: var(--mono);
		font-size: 0.62rem;
		letter-spacing: 0.18em;
		text-transform: uppercase;
		color: var(--ink);
	}

	.tags span,
	.pill {
		border: none;
		border-radius: 0;
		padding: 4px 10px;
	}
</style>
