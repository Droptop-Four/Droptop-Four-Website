/** @format */

// ---- COMMUNITY APPS ----

const params = new Proxy(new URLSearchParams(window.location.search), {
	get: (searchParams, prop) => searchParams.get(prop),
});

let id_query = params.id;

const appsList = document.getElementById('appsList');

function convertToRawGitHubURL(githubURL) {
	const rawURL = githubURL
		.replace('github.com', 'raw.githubusercontent.com')
		.replace('/blob/', '/');
	return rawURL;
}

function renderAppSkeletons(count = 6) {
	const list = document.getElementById('appsList');
	if (!list) return;
	let s = '';
	for (let i = 0; i < count; i++) {
		s += `<div class="app-card skeleton" aria-hidden="true">
			<div class="app-card-container">
				<div class="app-card-image skeleton-thumb"></div>
				<div class="app-card-name skeleton-line"></div>
				<p class="app-card-version skeleton-line small"></p>
				<p class="app-card-author skeleton-line small"></p>
				<p class="app-card-desc skeleton-line desc"></p>
			</div>
		</div>`;
	}
	list.innerHTML = s;
}

let displayapps;

class Apps {
	async Items() {
		try {
			let result = await fetch(
				'https://api.droptopfour.com/v1/community-apps'
			);
			let data = await result.json();

			let appsItems = data;

			const fetchAppsPromises = appsItems.map(async (item) => {
				const {
					id,
					uuid,
					name,
					author,
					author_link,
					desc,
					version,
					official_link,
					direct_download_link,
					secondary_link,
					image_url,
					hidden,
					changelog,
					downloads,
				} = item;

				if (item.official_link == '') {
					const readmeExists = false;
					return {
						id,
						uuid,
						name,
						author,
						author_link,
						desc,
						version,
						official_link,
						direct_download_link,
						secondary_link,
						image_url,
						hidden,
						changelog,
						readmeExists,
						downloads,
					};
				} else {
					const rawBaseURL = convertToRawGitHubURL(
						`${item.official_link}`
					);

					const app = {
						id,
						uuid,
						name,
						author,
						author_link,
						desc,
						version,
						official_link,
						direct_download_link,
						secondary_link,
						image_url,
						hidden,
						changelog,
						readmeExists: false,
						downloads,
					};

					// check the README in the background, the card is shown right away
					fetch(`${rawBaseURL}/main/README.md`)
						.then((response) => {
							if (response.status === 200) {
								app.readmeExists = true;
								displayapps.showReadmeLink(app);
							}
						})
						.catch(() => {});

					return app;
				}
			});

			const appsItemsWithReadme = await Promise.all(fetchAppsPromises);

			return appsItemsWithReadme;
		} catch (error) {
			console.log(error);
		}
	}
}

class DisplayApps {
	constructor() {
		this.apps = [];
	}

	setApps(apps) {
		this.apps = apps;
	}

	showReadmeLink(item) {
		const name = document
			.getElementById(item.id)
			?.querySelector('.app-card-name');
		if (!name) return;
		name.classList.add('pointer');
		name.setAttribute('href', 'javascript:void(0)');
		name.setAttribute(
			'onclick',
			`openReadmeModal(${JSON.stringify(
				convertToRawGitHubURL(safeUrl(item.official_link))
			)})`
		);
	}

	displayApps() {
		let result = '';
		this.apps.forEach((rawItem) => {
			const item = {
				...rawItem,
				image_url: safeUrl(rawItem.image_url),
				author_link: safeUrl(rawItem.author_link),
				official_link: safeUrl(rawItem.official_link),
				direct_download_link: safeUrl(rawItem.direct_download_link),
			};
			if (item.hidden != 1) {
				if (item.author_link == '') {
					if (item.official_link == '') {
						result += `
            <div>
				<div class="app-card" id="${escapeHtml(item.id)}">
					<div class="app-card-container">
						<div class="tooltip-share">
							<a class="app-card-share" onclick="copy_to_clipboard(${jsArg(item.id)})" onmouseout="out_function(${jsArg(item.id)})"><span class="tooltiptext-share" id="TooltipShare${escapeHtml(item.id)}">Copy to clipboard</span><img class="app-share-button" src="/icons/share.webp" /></a>
						</div>
						<a><img href="javascript:void(0)" onclick="openImageModal(${jsArg(item.image_url)}, ${jsArg(item.name)}); return false" class="app-card-image" src="${escapeHtml(item.image_url)}" alt="${escapeHtml(item.name)} image" loading="lazy"></a>
						<h3 class="app-card-name">${escapeHtml(item.name)}</h3>
						<p class="app-card-version">v${escapeHtml(item.version)}</p>
						<p class="app-card-author">Created by <a class="app-card-author-link">${escapeHtml(item.author)}</a></p>
						<p class="app-card-desc">${escapeDesc(item.desc)}</p>
						<p class="app-card-downloads">Downloaded ${escapeHtml(item.downloads)} times</p>
						<div class="app-card-buttons">
							<a class="app-card-button bold" href="javascript:void(0)" onclick="downloadApp(${jsArg(item.uuid)}, ${jsArg(item.direct_download_link)})">Download</a>
						</div>
					</div>  
				</div>
            </div>
            `;
					} else {
						if (item.readmeExists) {
							const baseLink = convertToRawGitHubURL(
								`${item.official_link}`
							);
							result += `
			<div>
				<div class="app-card" id="${escapeHtml(item.id)}">
					<div class="app-card-container">
						<div class="tooltip-share">
						<a class="app-card-share" onclick="copy_to_clipboard(${jsArg(item.id)})" onmouseout="out_function(${jsArg(item.id)})"><span class="tooltiptext-share" id="TooltipShare${escapeHtml(item.id)}">Copy to clipboard</span><img class="app-share-button" src="/icons/share.webp" /></a>
					</div>
					<a><img href="javascript:void(0)" onclick="openImageModal(${jsArg(item.image_url)}, ${jsArg(item.name)}); return false" class="app-card-image" src="${escapeHtml(item.image_url)}" alt="${escapeHtml(item.name)} image" loading="lazy"></a>
					<h3 class="app-card-name pointer" href="javascript:void(0)" onclick="openReadmeModal(${jsArg(baseLink)})">${escapeHtml(item.name)}</h3>
					<p class="app-card-version">v${escapeHtml(item.version)}</p>
					<p class="app-card-author">Created by <a class="app-card-author-link">${escapeHtml(item.author)}</a></p>
					<p class="app-card-desc">${escapeDesc(item.desc)}</p>
					<p class="app-card-downloads">Downloaded ${escapeHtml(item.downloads)} times</p>
					</div>
						<div class="app-card-buttons">
							<a class="app-card-button bold" href="javascript:void(0)" onclick="downloadApp(${jsArg(item.uuid)}, ${jsArg(item.direct_download_link)})">Download</a>
							<a class="app-card-button" href="${escapeHtml(item.official_link)}" target="_blank">See on Github</a>
						</div>
					</div>  
				</div>
			</div>
			`;
						} else {
							result += `
			<div>
				<div class="app-card" id="${escapeHtml(item.id)}">
					<div class="app-card-container">
						<div class="tooltip-share">
							<a class="app-card-share" onclick="copy_to_clipboard(${jsArg(item.id)})" onmouseout="out_function(${jsArg(item.id)})"><span class="tooltiptext-share" id="TooltipShare${escapeHtml(item.id)}">Copy to clipboard</span><img class="app-share-button" src="/icons/share.webp" /></a>
						</div>
						<a><img href="javascript:void(0)" onclick="openImageModal(${jsArg(item.image_url)}, ${jsArg(item.name)}); return false" class="app-card-image" src="${escapeHtml(item.image_url)}" alt="${escapeHtml(item.name)} image" loading="lazy"></a>
						<h3 class="app-card-name">${escapeHtml(item.name)}</h3>
						<p class="app-card-version">v${escapeHtml(item.version)}</p>
						<p class="app-card-author">Created by <a class="app-card-author-link">${escapeHtml(item.author)}</a></p>
						<p class="app-card-desc">${escapeDesc(item.desc)}</p>
						<p class="app-card-downloads">Downloaded ${escapeHtml(item.downloads)} times</p>
						<div class="app-card-buttons">
							<a class="app-card-button bold" href="javascript:void(0)" onclick="downloadApp(${jsArg(item.uuid)}, ${jsArg(item.direct_download_link)})">Download</a>
							<a class="app-card-button" href="${escapeHtml(item.official_link)}" target="_blank">See on Github</a>
						</div>
					</div>  
				</div>
			</div>
			`;
						}
					}
				} else {
					if (item.official_link == '') {
						result += `
            <div>
				<div class="app-card" id="${escapeHtml(item.id)}">
					<div class="app-card-container">
						<div class="tooltip-share">
							<a class="app-card-share" onclick="copy_to_clipboard(${jsArg(item.id)})" onmouseout="out_function(${jsArg(item.id)})"><span class="tooltiptext-share" id="TooltipShare${escapeHtml(item.id)}">Copy to clipboard</span><img class="app-share-button" src="/icons/share.webp" /></a>
						</div>
						<a><img href="javascript:void(0)" onclick="openImageModal(${jsArg(item.image_url)}, ${jsArg(item.name)}); return false" class="app-card-image" src="${escapeHtml(item.image_url)}" alt="${escapeHtml(item.name)} image" loading="lazy"></a>
						<h3 class="app-card-name">${escapeHtml(item.name)}</h3>
						<p class="app-card-version">v${escapeHtml(item.version)}</p>
						<p class="app-card-author">Created by <a class="app-card-author-link" href="${escapeHtml(item.author_link)}">${escapeHtml(item.author)}</a></p>
						<p class="app-card-desc">${escapeDesc(item.desc)}</p>
						<p class="app-card-downloads">Downloaded ${escapeHtml(item.downloads)} times</p>
						<div class="app-card-buttons">
							<a class="app-card-button bold" href="javascript:void(0)" onclick="downloadApp(${jsArg(item.uuid)}, ${jsArg(item.direct_download_link)})">Download</a>
						</div>
					</div>  
				</div>
            </div>
            `;
					} else {
						if (item.readmeExists) {
							const baseLink = convertToRawGitHubURL(
								`${item.official_link}`
							);
							result += `
            <div>
				<div class="app-card" id="${escapeHtml(item.id)}">
					<div class="app-card-container">
						<div class="tooltip-share">
							<a class="app-card-share" onclick="copy_to_clipboard(${jsArg(item.id)})" onmouseout="out_function(${jsArg(item.id)})"><span class="tooltiptext-share" id="TooltipShare${escapeHtml(item.id)}">Copy to clipboard</span><img class="app-share-button" src="/icons/share.webp" /></a>
						</div>
						<a><img href="javascript:void(0)" onclick="openImageModal(${jsArg(item.image_url)}, ${jsArg(item.name)}); return false" class="app-card-image" src="${escapeHtml(item.image_url)}" alt="${escapeHtml(item.name)} image" loading="lazy"></a>
						<h3 class="app-card-name pointer" href="javascript:void(0)" onclick="openReadmeModal(${jsArg(baseLink)})">${escapeHtml(item.name)}</h3>
						<p class="app-card-version">v${escapeHtml(item.version)}</p>
						<p class="app-card-author">Created by <a class="app-card-author-link" href="${escapeHtml(item.author_link)}">${escapeHtml(item.author)}</a></p>
						<p class="app-card-desc">${escapeDesc(item.desc)}</p>
						<p class="app-card-downloads">Downloaded ${escapeHtml(item.downloads)} times</p>
						<div class="app-card-buttons">
							<a class="app-card-button bold" href="javascript:void(0)" onclick="downloadApp(${jsArg(item.uuid)}, ${jsArg(item.direct_download_link)})">Download</a>
							<a class="app-card-button" href="${escapeHtml(item.official_link)}" target="_blank">See on Github</a>
						</div>
					</div>  
				</div>
            </div>
            `;
						} else {
							result += `
            <div>
				<div class="app-card" id="${escapeHtml(item.id)}">
					<div class="app-card-container">
						<div class="tooltip-share">
							<a class="app-card-share" onclick="copy_to_clipboard(${jsArg(item.id)})" onmouseout="out_function(${jsArg(item.id)})"><span class="tooltiptext-share" id="TooltipShare${escapeHtml(item.id)}">Copy to clipboard</span><img class="app-share-button" src="/icons/share.webp" /></a>
						</div>
						<a><img href="javascript:void(0)" onclick="openImageModal(${jsArg(item.image_url)}, ${jsArg(item.name)}); return false" class="app-card-image" src="${escapeHtml(item.image_url)}" alt="${escapeHtml(item.name)} image" loading="lazy"></a>
						<h3 class="app-card-name">${escapeHtml(item.name)}</h3>
						<p class="app-card-version">v${escapeHtml(item.version)}</p>
						<p class="app-card-author">Created by <a class="app-card-author-link" href="${escapeHtml(item.author_link)}">${escapeHtml(item.author)}</a></p>
						<p class="app-card-desc">${escapeDesc(item.desc)}</p>
						<p class="app-card-downloads">Downloaded ${escapeHtml(item.downloads)} times</p>
						<div class="app-card-buttons">
							<a class="app-card-button bold" href="javascript:void(0)" onclick="downloadApp(${jsArg(item.uuid)}, ${jsArg(item.direct_download_link)})">Download</a>
							<a class="app-card-button" href="${escapeHtml(item.official_link)}" target="_blank">See on Github</a>
						</div>
					</div>  
				</div>
            </div>
            `;
						}
					}
				}
			}
		});
		appsList.innerHTML = result;
	}

	sortApps() {
		const sortCriteria = document.getElementById('sort-criteria').value;

		switch (sortCriteria) {
			case 'name':
				this.apps.sort((a, b) => a.name.localeCompare(b.name));
				break;
			case 'name_reverse':
				this.apps.sort((a, b) => b.name.localeCompare(a.name));
				break;
			case 'author':
				this.apps.sort((a, b) => a.author.localeCompare(b.author));
				break;
			case 'author_reverse':
				this.apps.sort((a, b) => b.author.localeCompare(a.author));
				break;
			case 'release':
				this.apps.sort((a, b) => b.id - a.id);
				break;
			case 'release_reverse':
				this.apps.sort((a, b) => a.id - b.id);
				break;
			case 'last_update':
				this.apps.sort((a, b) => b.version.localeCompare(a.version));
				break;
			case 'last_update_reverse':
				this.apps.sort((a, b) => a.version.localeCompare(b.version));
				break;
			case 'downloads':
				this.apps.sort((a, b) => a.downloads - b.downloads);
				break;
			case 'downloads_reverse':
				this.apps.sort((a, b) => b.downloads - a.downloads);
				break;
			case 'type':
				this.apps.sort((a, b) => a.type.localeCompare(b.type));
				break;
			case 'type_reverse':
				this.apps.sort((a, b) => b.type.localeCompare(a.type));
				break;
			default:
				break;
		}

		this.displayApps();
	}
}

// ---- SHARE BUTTON ----

function copy_to_clipboard(id) {
	navigator.clipboard.writeText(
		'https://www.droptopfour.com/community-apps/?id=' + id
	);

	const tooltip = document.getElementById('TooltipShare' + id);
	tooltip.innerHTML = 'Copied';
}

function out_function(id) {
	const tooltip = document.getElementById('TooltipShare' + id);
	tooltip.innerHTML = 'Copy to clipboard';
}

// ---- README MODAL ----

function openReadmeModal(baseLink) {
	const modal = document.createElement('div');
	modal.classList.add('readme-modal');
	modal.innerHTML = `
		<div class="readme-modal-container">
			<div class="readme-modal-close" onclick="closeReadmeModal()">
				<svg width="50" height="50" viewBox="0 0 30 30" xmlns="http://www.w3.org/2000/svg">
					<line x1="5" y1="5" x2="25" y2="25" stroke="currentColor" stroke-width="2" />
					<line x1="25" y1="5" x2="5" y2="25" stroke="currentColor" stroke-width="2" />
				</svg>
			</div>
			<div class="readme-modal-content" id="readme-modal-content">
				
			</div>
		</div>
		`;
	document.body.appendChild(modal);

	fetch(`${baseLink}/main/README.md`)
		.then((response) => response.text())
		.then((readmeContent) => {
			const readmeModalContent = document.getElementById(
				'readme-modal-content'
			);
			marked.use(markedGfmHeadingId.gfmHeadingId());
			if (typeof DOMPurify === 'undefined') {
				throw new Error('DOMPurify is not loaded');
			}
			readmeModalContent.innerHTML = DOMPurify.sanitize(
				marked.parse(
					readmeContent
						.replace(/Images\//g, `${baseLink}/main/Images/`)
						.replace(/images\//g, `${baseLink}/main/images/`)
				)
			);
		})
		.catch((error) => {
			console.error('Errore nel caricamento del README:', error);
			closeReadmeModal();
		});

	disableScroll();

	document.addEventListener('keydown', function (event) {
		if (event.key === 'Escape') {
			closeReadmeModal();
		}
	});

	modal.addEventListener('click', function (event) {
		if (event.target === modal) {
			closeReadmeModal();
		}
	});
}

function closeReadmeModal() {
	const modal = document.querySelector('.readme-modal');
	if (modal) {
		enableScroll();

		modal.remove();
		document.removeEventListener('keydown', function (event) {
			if (event.key === 'Escape') {
				closeReadmeModal();
			}
		});
	}
}

// ---- IMAGE MODAL ----

function openImageModal(imageUrl, imageName) {
	const modal = document.createElement('div');
	modal.classList.add('image-modal');
	modal.innerHTML = `
		<div class="image-modal-close" onclick="closeImageModal()">
			<svg width="50" height="50" viewBox="0 0 30 30" xmlns="http://www.w3.org/2000/svg">
				<line x1="5" y1="5" x2="25" y2="25" stroke="currentColor" stroke-width="2" />
				<line x1="25" y1="5" x2="5" y2="25" stroke="currentColor" stroke-width="2" />
			</svg>
		</div>
		<div class="image-modal-content">
			<img src="${escapeHtml(safeUrl(imageUrl))}" alt="${escapeHtml(imageName)}">
		</div>
    `;
	document.body.appendChild(modal);

	disableScroll();

	document.addEventListener('keydown', function (event) {
		if (event.key === 'Escape') {
			closeImageModal();
		}
	});

	modal.addEventListener('click', function (event) {
		if (event.target === modal) {
			closeImageModal();
		}
	});
}

function closeImageModal() {
	const modal = document.querySelector('.image-modal');
	if (modal) {
		enableScroll();

		modal.remove();
		document.removeEventListener('keydown', function (event) {
			if (event.key === 'Escape') {
				closeImageModal();
			}
		});
	}
}

// ---- SCROLL ACTIONS ----

async function Scroll() {
	const appElement = document.getElementById(id_query);
	if (appElement) {
		// lazy images have no height until loaded: load the ones above the card
		// (and its own) first, so the card does not move after scrolling to it
		const images = [...document.querySelectorAll('.app-card-image')].filter(
			(img) =>
				appElement.contains(img) ||
				appElement.compareDocumentPosition(img) & Node.DOCUMENT_POSITION_PRECEDING
		);
		await Promise.race([
			new Promise((resolve) => setTimeout(resolve, 5000)),
			Promise.all(
				images.map((img) => {
					img.loading = 'eager';
					return img.complete
						? null
						: new Promise((resolve) => {
								img.onload = img.onerror = resolve;
						});
				})
			),
		]);
		try {
			appElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
		} catch {
			appElement.scrollIntoView();
		}
		highlightTarget(appElement);
	}
}


function highlightTarget(element, duration = 15000) {
	if (!element) return;
	element.classList.add('pulse', 'card-hover');
	setTimeout(() => {
		element.classList.remove('pulse', 'card-hover');
	}, duration);
}

function disableScroll() {
	const node = document.createElement('style');
	node.setAttribute('type', 'text/css');
	node.textContent =
		'html, body { height: auto ! important ; overflow: hidden ! important ; }';
	document.head.prepend(node);
}

function enableScroll() {
	document.head.querySelector('style')?.remove();
}

// ---- DOWNLOAD APP ----

function downloadApp(uuid, link) {
	const url = safeUrl(link);
	if (url) window.open(url);

	fetch(`https://api.droptopfour.com/v1/downloads/community-apps/${encodeURIComponent(uuid)}`, {
		method: 'POST',
	});
}

// ---- MAIN ----

function EnableSelect() {
	const sortCriteria = document.getElementById('sort-criteria');
	if (sortCriteria) sortCriteria.removeAttribute('disabled');
}

document.addEventListener('DOMContentLoaded', () => {
	renderAppSkeletons();

	const apps = new Apps();
	displayapps = new DisplayApps();

	apps.Items()
		.then((apps) => {
			if (apps && Array.isArray(apps)) {
				displayapps.setApps(apps);
				displayapps.sortApps();
			}
		})
		.catch((e) => console.error(e))
		.finally(() => {
			EnableSelect();
			Scroll();
		});
});
