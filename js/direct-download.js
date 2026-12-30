/** @format */

var handle = 0;

const params = new Proxy(new URLSearchParams(window.location.search), {
	get: (searchParams, prop) => searchParams.get(prop),
});

let variant = params.variant;

if (variant) {
	if (variant == 'base' || variant == 'update') {
		handle = setTimeout(Download, 1000);
	} else {
		location.replace('../download');
	}
} else {
	location.replace('../download');
}

function Download() {
	if (variant == 'base') {
		console.log('base download');
		window.location.href =
			'https://github.com/Droptop-Four/Droptop-Four/releases/latest/download/Droptop_Basic_Version.rmskin';
	} else if (variant == 'update') {
		console.log('update');
		window.location.href =
			'https://github.com/Droptop-Four/Droptop-Four/releases/latest/download/Droptop_Update.rmskin';
	} else {
		location.replace('../download');
	}
	clearInterval(handle);
	setTimeout(Home, 15000);
}

function Home() {
	location.replace('../');
}
