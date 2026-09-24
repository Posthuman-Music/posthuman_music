<script>
	let { onUnlock = () => false } = $props();
	let password = $state('');
	let error = $state('');

	const submitUnlock = (event) => {
		event.preventDefault();
		const ok = onUnlock(password);
		if (ok) {
			error = '';
			password = '';
			return;
		}
		error = 'Incorrect code.';
	};
</script>

<section class="maintenance-shell" aria-labelledby="maintenance-title">
	<div class="maintenance-panel">
		<p class="maintenance-kicker">Posthuman Music</p>
		<h1 id="maintenance-title">Website in construction</h1>
		<p class="maintenance-copy">
			We are preparing the website content for public release. Please check back soon.
		</p>
		<form class="maintenance-access" onsubmit={submitUnlock}>
			<label class="maintenance-label" for="maintenance-code">Access</label>
			<div class="maintenance-row">
				<input
					id="maintenance-code"
					type="password"
					bind:value={password}
					autocomplete="current-password"
					spellcheck="false"
					aria-invalid={Boolean(error)}
					aria-describedby={error ? 'maintenance-error' : undefined}
				/>
				<button type="submit">Enter</button>
			</div>
			{#if error}
				<p id="maintenance-error" class="maintenance-error" role="alert">{error}</p>
			{/if}
		</form>
	</div>
</section>

<style>
	.maintenance-shell {
		min-height: 100svh;
		display: grid;
		place-items: center;
		padding: clamp(20px, 4vw, 48px);
		background:
			radial-gradient(circle at 18% 20%, rgba(17, 17, 17, 0.06), transparent 48%),
			radial-gradient(circle at 80% 78%, rgba(17, 17, 17, 0.07), transparent 52%),
			var(--paper);
	}

	.maintenance-panel {
		width: min(720px, 100%);
		background: rgba(253, 253, 253, 0.92);
		color: var(--ink);
		padding: clamp(22px, 5vw, 44px);
		border: 1px solid rgba(17, 17, 17, 0.08);
		box-shadow: 8px 10px 0 rgba(17, 17, 17, 0.9);
	}

	.maintenance-kicker {
		margin: 0 0 10px 0;
		font-family: var(--mono);
		font-size: 0.82rem;
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: rgba(17, 17, 17, 0.75);
	}

	h1 {
		margin: 0;
		font-family: var(--display);
		font-weight: 500;
		font-size: clamp(2rem, 6vw, 4.1rem);
		line-height: 0.95;
		letter-spacing: 0.01em;
		text-transform: uppercase;
	}

	.maintenance-copy {
		margin: clamp(14px, 2.5vw, 20px) 0 0;
		max-width: 36ch;
		font-size: clamp(1.05rem, 2.1vw, 1.35rem);
		line-height: 1.35;
		color: rgba(17, 17, 17, 0.88);
	}

	.maintenance-access {
		margin-top: clamp(18px, 3vw, 26px);
		padding-top: clamp(14px, 2vw, 18px);
		border-top: 1px solid rgba(17, 17, 17, 0.09);
	}

	.maintenance-label {
		display: inline-block;
		margin-bottom: 8px;
		font-family: var(--mono);
		font-size: 0.72rem;
		letter-spacing: 0.14em;
		text-transform: uppercase;
		color: rgba(17, 17, 17, 0.7);
	}

	.maintenance-row {
		display: grid;
		grid-template-columns: 1fr auto;
		gap: 10px;
		align-items: center;
	}

	.maintenance-row input {
		width: 100%;
		min-width: 0;
		border: 1px solid rgba(17, 17, 17, 0.2);
		background: rgba(255, 255, 255, 0.9);
		color: var(--ink);
		font: inherit;
		padding: 10px 12px;
		border-radius: 0;
	}

	.maintenance-row button {
		border: 1px solid rgba(17, 17, 17, 0.95);
		background: rgba(253, 253, 253, 0.96);
		color: var(--ink);
		font-family: var(--mono);
		font-size: 0.78rem;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		padding: 10px 14px;
		cursor: pointer;
		box-shadow: 4px 4px 0 rgba(17, 17, 17, 0.9);
	}

	.maintenance-row button:hover {
		background: rgba(17, 17, 17, 0.05);
	}

	.maintenance-error {
		margin: 8px 0 0;
		font-family: var(--mono);
		font-size: 0.7rem;
		letter-spacing: 0.08em;
		color: rgba(17, 17, 17, 0.75);
	}

	@media (max-width: 700px) {
		.maintenance-panel {
			box-shadow: 4px 5px 0 rgba(17, 17, 17, 0.9);
		}

		h1 {
			font-size: clamp(1.85rem, 9vw, 2.6rem);
		}

		.maintenance-row {
			grid-template-columns: 1fr;
		}

		.maintenance-row button {
			width: fit-content;
		}
	}
</style>
