/** @format */

// ---- CHANGELOG ----

const params = new Proxy(new URLSearchParams(window.location.search), {
	get: (searchParams, prop) => searchParams.get(prop),
});

let id_query = params.id;

const changenotesList = document.getElementById('changenotesList');

function renderChangenotesSkeletons(count = 1) {
	const list = document.getElementById('changenotesList');
	if (!list) return;
	let s = '';
	for (let i = 0; i < count; i++) {
		s += `<div class="changenote-card skeleton" aria-hidden="true">
			<h2 class="changenote-title skeleton-line title"></h2>
			<div class="skeleton-line block"></div>
			<div class="skeleton-line block small"></div>
		</div>`;
	}
	list.innerHTML = s;
}

class Changenotes {
	async Items() {
		try {
			let result = await fetch(
				'https://api.droptopfour.com/v1/changelog'
			);
			let data = await result.json();

			let changenotesItems = data;

			changenotesItems = changenotesItems.map((item) => {
				const { version, new_features, modifications, bug_fixes } =
					item;

				return {
					version,
					new_features,
					modifications,
					bug_fixes,
				};
			});
			return changenotesItems;
		} catch (error) {
			console.log(error);
		}
	}
}

class DisplayChangenotes {
	displayChangenotes(changenotes) {
		let result = '';
		changenotes.forEach((item) => {
			result += `
            <div class="changenote-card">
                <h2 class="changenote-title"><a class="link" href="https://github.com/Droptop-Four/Droptop-Four/releases/tag/v${encodeURIComponent(
					item.version
				)}" target="_blank">Droptop Four v${escapeHtml(item.version)}</a></h2>
                ${
					item.new_features && item.new_features.length > 0
						? `<div>🆕 New Features: 
                        <ul>${item.new_features
							.map((feature) => `<li>${escapeHtml(feature)}</li>`)
							.join('')}</ul>
                    </div>`
						: ''
				}
                ${
					item.modifications && item.modifications.length > 0
						? `<div>⚠️ Modifications: 
                        <ul>${item.modifications
							.map((modification) => `<li>${escapeHtml(modification)}</li>`)
							.join('')}</ul>
                    </div>`
						: ''
				}
                ${
					item.bug_fixes && item.bug_fixes.length > 0
						? `<div>🪲 Bug Fixes: 
                        <ul>${item.bug_fixes
							.map((bugFix) => `<li>${escapeHtml(bugFix)}</li>`)
							.join('')}</ul>
                    </div>`
						: ''
				}
            </div>
            `;
		});
		changenotesList.innerHTML = result;
	}
}

// ---- MAIN ----

document.addEventListener('DOMContentLoaded', () => {
	const changenotes = new Changenotes();
	const displaychangenotes = new DisplayChangenotes();

	renderChangenotesSkeletons();

	changenotes
		.Items()
		.then((changenotes) =>
			displaychangenotes.displayChangenotes(changenotes)
		)
		.catch((e) => console.error(e))
		.finally(() => {
			try {
				Scroll();
			} catch (e) {
				console.error(e);
			}
		});
	// .then(Scroll);
});
