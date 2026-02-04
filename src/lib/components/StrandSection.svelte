<script>
	let { strand } = $props();
</script>

<section class="strand-section anim-surface anim-static" id={strand.slug}>
	<div class="strand-top">
		<p class="eyebrow">Research Strand {strand.id}</p>
		<h2 class="title strand-title">{strand.title}</h2>
	</div>
	<div class="strand-columns">
		<div class="strand-meta">
			<p class="lead-label">Lead researcher</p>
			<p class="lead-name">{strand.lead}</p>
			<p class="summary">{strand.summary}</p>
		</div>
		<div class="strand-body">
			<p class="description">{strand.description}</p>
			<ul class="questions">
				{#each strand.questions as question (question)}
					<li>{question}</li>
				{/each}
			</ul>
		</div>
	</div>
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
		font-size: 0.82rem;
		letter-spacing: 0.22em;
	}

	.strand-title {
		overflow-wrap: anywhere;
		font-size: clamp(1.5rem, 3vw, 2.45rem);
	}

	.strand-columns {
		display: grid;
		grid-template-columns: minmax(220px, 1fr) minmax(320px, 2fr);
		gap: clamp(20px, 4vw, 48px);
		align-items: start;
	}

	.strand-meta {
		display: flex;
		flex-direction: column;
		gap: 14px;
	}

	.lead-label {
		font-family: var(--mono);
		font-size: 0.76rem;
		letter-spacing: 0.18em;
		text-transform: uppercase;
		color: var(--panel-muted-2);
	}

	.lead-name {
		font-family: var(--display);
		font-size: 1.32rem;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		font-weight: 400;
	}

	.summary {
		color: var(--panel-text);
		font-size: 1.02rem;
	}

	.strand-body {
		display: flex;
		flex-direction: column;
		gap: 18px;
		color: var(--panel-text);
	}

	.description {
		max-width: 56ch;
		color: var(--panel-text);
		font-size: 1.02rem;
	}

	.questions {
		display: grid;
		gap: 12px;
		font-size: 1.02rem;
		color: var(--panel-text);
	}

	.questions li {
		padding-left: 18px;
		position: relative;
	}

	.questions li::before {
		content: '';
		position: absolute;
		left: 0;
		top: 0.55em;
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: var(--panel-text);
	}

	@media (max-width: 900px) {
		.strand-columns {
			grid-template-columns: 1fr;
		}
	}
</style>
