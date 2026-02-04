<script>
	let { strand } = $props();
</script>

<article class="card strand-card">
	<p class="eyebrow">RS{strand.id}</p>
	<h3 class="card-title">{strand.title}</h3>
	<p class="summary">{strand.summary}</p>
	<div class="divider"></div>
	<ul class="questions">
		{#each strand.questions as question (question)}
			<li>{question}</li>
		{/each}
	</ul>
</article>

<style>
	.strand-card {
		display: flex;
		flex-direction: column;
		gap: 16px;
	}

	.summary {
		color: var(--ash);
	}

	.questions {
		display: grid;
		gap: 12px;
		font-size: 0.92rem;
		color: var(--ash);
	}

	.questions li {
		padding-left: 14px;
		position: relative;
	}

	.questions li::before {
		content: '';
		position: absolute;
		left: 0;
		top: 0.6em;
		width: 6px;
		height: 6px;
		border-radius: 0;
		background: var(--ink);
	}
</style>
