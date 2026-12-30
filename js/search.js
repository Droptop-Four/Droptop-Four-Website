/** @format */

const params = new Proxy(new URLSearchParams(window.location.search), {
	get: (searchParams, prop) => searchParams.get(prop),
});

let search_query = params.s;

const selezionati = [];

const search_bar = document.getElementById('searchbar');

// render skeleton placeholders for the search results
function renderSearchSkeletons(count = 6) {
	const searchList = document.getElementById('searchList');
	if (!searchList) return;
	let s = '';
	for (let i = 0; i < count; i++) {
		s += `<div>
			<div class="app-card skeleton" aria-hidden="true">
				<div class="app-card-container">
					<div class="app-card-image skeleton-thumb"></div>
					<div class="app-card-name skeleton-line"></div>
					<div class="app-card-version skeleton-line small"></div>
					<div class="app-card-author skeleton-line small"></div>
					<div class="app-card-desc skeleton-line desc"></div>
				</div>
			</div>
		</div>`;
	}
	searchList.innerHTML = s;
}

// render a no-results message
function renderNoResults() {
	const searchList = document.getElementById('searchList');
	if (!searchList) return;
	searchList.innerHTML = `<p class="muted">No results found.</p>`;
}

(async () => {
	const url = 'https://api.droptopfour.com/v1/community-creations';

	if (search_query) renderSearchSkeletons();

	try {
		const creations_response = await fetch(url);
		const creations_json = await creations_response.json();

		const apps_items = creations_json.apps;
		const themes_items = creations_json.themes;

		if (search_query) {
			let search_query = params.s.toLowerCase();

			if (search_bar) search_bar.value = search_query;

			for (let i in apps_items) {
				const app = apps_items[i];
				if (app.hidden != 1) {
					if (
						app.name.toLowerCase().includes(search_query) ||
						app.author.toLowerCase().includes(search_query) ||
						app.desc.toLowerCase().includes(search_query)
					) {
						app.type = 'app';
						selezionati.push(app);
					}
				}
			}

			for (let i in themes_items) {
				const theme = themes_items[i];
				if (theme.hidden != 1) {
					if (
						theme.name.toLowerCase().includes(search_query) ||
						theme.author.toLowerCase().includes(search_query) ||
						theme.desc.toLowerCase().includes(search_query)
					) {
						theme.type = 'theme';
						selezionati.push(theme);
					}
				}
			}
		}

		selezionati.sort((a, b) => {
			const nameA = (a ? a.name : a.name).toLowerCase();
			const nameB = (b ? b.name : b.name).toLowerCase();
			return nameA.localeCompare(nameB);
		});
		const searchList = document.getElementById('searchList');

		let result = '';

		for (let i in selezionati) {
			let item = selezionati[i];

			if (item.type == 'app') {
				let selected_app = item;
				const app_url = `https://droptopfour.com/community-apps?id=${encodeURIComponent(selected_app.id)}`;
				const app_author_link = safeUrl(selected_app.author_link);

				result += `
		<div>
		  <div class="app-card" id="${escapeHtml(selected_app.id)}" onclick="window.location=${jsArg(app_url)};" style="cursor: pointer;">
			<div class="app-card-container">
			  <a><img class="app-card-image" src="${escapeHtml(safeUrl(selected_app.image_url))}" alt="${escapeHtml(selected_app.name)} image" loading="lazy"><span class="ribbon-app">APP</span></a>
			  <h3 class="app-card-name">${escapeHtml(selected_app.name)}</h3>
			  <p class="app-card-version">v${escapeHtml(selected_app.version)}</p>
			  <p class="app-card-author">Created by <a class="app-card-author-link"${app_author_link ? ` href="${escapeHtml(app_author_link)}" onclick="event.stopPropagation()"` : ''}>${escapeHtml(selected_app.author)}</a></p>
			  <p class="app-card-desc">${escapeDesc(selected_app.desc)}</p>
			  <div class="app-card-buttons">
				  <a class="app-card-button bold" href="${escapeHtml(app_url)}">View App</a>
			  </div>
			</div>
		  </div>
		</div>
		`;
			} else {
				let selected_theme = item;
				const theme_url = `https://droptopfour.com/community-themes?id=${encodeURIComponent(selected_theme.id)}`;
				const theme_author_link = safeUrl(selected_theme.author_link);

				result += `
			  <div>
				<div class="theme-card" id="${escapeHtml(selected_theme.id)}" onclick="window.location=${jsArg(theme_url)};" style="cursor: pointer;">
				  <div class="theme-card-container">
					<img class="theme-card-image" src="${escapeHtml(safeUrl(selected_theme.image_url))}" alt="${escapeHtml(selected_theme.name)} image" loading="lazy"><span class="ribbon-theme">THEME</span>
					<h3 class="theme-card-name">${escapeHtml(selected_theme.name)}</h3>
					<p class="theme-card-author">Created by <a class="theme-card-author-link"${theme_author_link ? ` href="${escapeHtml(theme_author_link)}" onclick="event.stopPropagation()"` : ''}>${escapeHtml(selected_theme.author)}</a></p>
					<p class="theme-card-desc">${escapeDesc(selected_theme.desc)}</p>
					<div class="theme-card-buttons">
						<a class="theme-card-button bold" href="${escapeHtml(theme_url)}">View Theme</a>
					</div>
				  </div>
				</div>
			  </div>
			  `;
			}
		}

		if (searchList) {
			if (result.trim() === '') {
				// if there was a query, show no-results, otherwise clear
				if (search_query) renderNoResults();
				else searchList.innerHTML = '';
			} else {
				searchList.innerHTML = result;
			}
		}
	} catch (e) {
		console.error(e);
		const searchList = document.getElementById('searchList');
		if (searchList)
			searchList.innerHTML =
				'<p class="muted">Unable to load search results. Please try again later.</p>';
	}
})();
