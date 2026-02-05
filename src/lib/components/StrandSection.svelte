<script>
	let { strand } = $props();
</script>

<section class="strand-section anim-surface anim-static" id={strand.slug}>
	<div class="strand-top">
		<p class="eyebrow">Research Strand {strand.id}</p>
		<h2 class="title strand-title">{strand.title}</h2>
	</div>
	<div class="strand-meta">
		<p class="lead-label">Lead researcher</p>
		<p class="lead-name">{strand.lead}</p>
	</div>
	<p class="description">{strand.description}</p>
</section>

<style>
	.strand-section {
		display: flex;
		flex-direction: column;
		gap: clamp(18px, 3vw, 28px);
		padding: clamp(24px, 4vw, 48px);
		max-width: 100%;
		margin: 0;
		border-radius: 0;
		border: none;
		box-shadow: var(--shadow-soft);
		color: var(--panel-text);
	}

	.strand-top {
		display: flex;
		flex-direction: column;
		gap: 12px;
	}

	.strand-section :global(.eyebrow) {
		color: var(--panel-text);
		font-size: 0.9rem;
		letter-spacing: 0.22em;
	}

	.strand-title {
		overflow-wrap: anywhere;
		font-size: clamp(1.7rem, 3.4vw, 2.8rem);
	}

	.strand-meta {
		display: flex;
		flex-direction: column;
		gap: 14px;
	}

	.lead-label {
		font-family: var(--mono);
		font-size: 0.84rem;
		letter-spacing: 0.18em;
		text-transform: uppercase;
		color: var(--panel-muted-2);
	}

	.lead-name {
		font-family: var(--display);
		font-size: 1.5rem;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		font-weight: 400;
	}

	.description {
		color: var(--panel-text);
		font-size: 1.15rem;
	}
</style>
