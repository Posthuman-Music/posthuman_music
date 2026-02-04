<script>
	let { event } = $props();

	const resolveImage = (image) => {
		if (!image) return '';
		if (image.startsWith('http') || image.startsWith('/')) return image;
		return `/images/events/${image}`;
	};
</script>

<article class="card event-card anim-surface anim-static">
	{#if event.image}
		{#if event.link}
			<a
				class="event-link"
				href={event.link}
				target="_blank"
				rel="noreferrer noopener"
			>
				<img
					class="event-image"
					src={resolveImage(event.image)}
					alt={`${event.title} image`}
				/>
			</a>
		{:else}
			<img
				class="event-image"
				src={resolveImage(event.image)}
				alt={`${event.title} image`}
			/>
		{/if}
	{/if}
	<div class="meta">
		<span class="date">{event.date}</span>
		<span class="pill">{event.type}</span>
	</div>
	{#if event.link}
		<a
			class="event-link title-link"
			href={event.link}
			target="_blank"
			rel="noreferrer noopener"
		>
			<h3 class="card-title">{event.title}</h3>
		</a>
	{:else}
		<h3 class="card-title">{event.title}</h3>
	{/if}
	<p class="location">{event.location}</p>
	<p class="summary">{event.summary}</p>
	{#if event.link}
		<a class="button" href={event.link} target="_blank" rel="noreferrer noopener">Details</a>
	{/if}
</article>

<style>
	.event-card {
		display: flex;
		flex-direction: column;
		gap: 14px;
		color: var(--panel-text);
	}

	.event-image {
		width: 100%;
		aspect-ratio: 16 / 9;
		border-radius: 0;
		object-fit: cover;
		border: none;
		background: var(--panel-fill);
	}

	.event-link {
		text-decoration: none;
		color: inherit;
		display: block;
	}

	.title-link .card-title {
		color: inherit;
	}

	.title-link:hover .card-title {
		color: var(--panel-text);
	}

	.meta {
		display: flex;
		justify-content: space-between;
		gap: 12px;
		font-family: var(--mono);
		font-size: 0.68rem;
		letter-spacing: 0.2em;
		text-transform: uppercase;
		color: var(--panel-muted-2);
	}

	.pill {
		border: none;
		border-radius: 0;
		padding: 4px 10px;
	}

	.location {
		font-family: var(--mono);
		font-size: 0.72rem;
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: var(--panel-muted-2);
	}

	.summary {
		color: var(--panel-muted);
		font-size: 1.05rem;
	}

	.event-card .button {
		box-shadow: 8px 8px 0 var(--panel-text);
		background: var(--panel-fill);
		color: var(--panel-text);
		border-color: var(--panel-text);
	}

	.event-card .button:hover {
		box-shadow: 6px 6px 0 var(--panel-text);
		transform: none;
	}
</style>
