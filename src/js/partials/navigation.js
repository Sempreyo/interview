document.addEventListener("DOMContentLoaded", () => {
	const navLinks = Array.from(document.querySelectorAll(".navigation__link"));
	const titles = Array.from(document.querySelectorAll(".qa__title"));

	if (!navLinks.length || !titles.length) {
		return;
	}

	// отступ от верхней границы окна при переходе по якорю
	const SCROLL_OFFSET = 20;
	// на каком расстоянии от верха окна заголовок становится активным
	const ACTIVE_OFFSET = 120;

	// в коде нельзя использовать конструкции из фигурных скобок с одним словом внутри
	// (например, деструктуризацию по ключу title): CMS подменяет такие места значениями
	// своих шаблонов, вставляет в код заголовок статьи и ломает синтаксис
	const TRANSLIT = {
		а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "zh", з: "z",
		и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r",
		с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "c", ч: "ch", ш: "sh",
		щ: "shch", ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya", " ": "-"
	};

	const normalize = (text) => text.replace(/\s+/g, " ").trim().toLowerCase();

	const getTitleByLink = (link) => {
		const linkText = normalize(link.textContent);

		return titles.find((title) => normalize(title.textContent) === linkText);
	};

	const createId = (title, index) => {
		const base = normalize(title.textContent)
			.split("")
			.map((char) => (TRANSLIT[char] !== undefined ? TRANSLIT[char] : char))
			.join("")
			.replace(/[^a-z0-9-]/g, "")
			.replace(/-+/g, "-")
			.replace(/^-|-$/g, "") || "qa-section-" + index;

		let id = base;
		let counter = 1;

		while (document.getElementById(id)) {
			id = base + "-" + counter;
			counter += 1;
		}

		return id;
	};

	const linksByTitle = new Map();

	navLinks.forEach((link, index) => {
		const title = getTitleByLink(link);

		if (!title) {
			return;
		}

		if (!title.id) {
			title.id = createId(title, index);
		}

		link.setAttribute("href", "#" + title.id);
		linksByTitle.set(title, link);
	});

	if (!linksByTitle.size) {
		return;
	}

	const setActive = (activeTitle) => {
		linksByTitle.forEach((link, title) => {
			link.classList.toggle("active", title === activeTitle);
		});
	};

	const getAnchorTop = (element) => {
		return element.getBoundingClientRect().top + window.pageYOffset - SCROLL_OFFSET;
	};

	const scrollToTitle = (title) => {
		const top = Math.max(getAnchorTop(title), 0);

		try {
			window.scrollTo({top: top, behavior: "smooth"});
		} catch (error) {
			window.scrollTo(0, top);
		}
	};

	linksByTitle.forEach((link, title) => {
		link.addEventListener("click", (e) => {
			e.preventDefault();

			setActive(title);
			scrollToTitle(title);

			if (window.history && window.history.replaceState) {
				window.history.replaceState(null, "", "#" + title.id);
			}
		});
	});

	let ticking = false;

	const updateActiveByScroll = () => {
		const pageBottom = window.pageYOffset + window.innerHeight >= document.documentElement.scrollHeight - 2;
		let firstTitle = null;
		let lastTitle = null;
		let currentTitle = null;

		titles.forEach((title) => {
			if (!linksByTitle.has(title)) {
				return;
			}

			if (!firstTitle) {
				firstTitle = title;
			}

			lastTitle = title;

			if (title.getBoundingClientRect().top - ACTIVE_OFFSET <= 0) {
				currentTitle = title;
			}
		});

		// последняя секция может быть короче экрана — тогда она не дойдёт до ACTIVE_OFFSET
		if (pageBottom) {
			currentTitle = lastTitle;
		}

		setActive(currentTitle || firstTitle);
		ticking = false;
	};

	const onScroll = () => {
		if (ticking) {
			return;
		}

		ticking = true;
		window.requestAnimationFrame(updateActiveByScroll);
	};

	window.addEventListener("scroll", onScroll);
	window.addEventListener("resize", onScroll);

	titles.forEach((title) => {
		if (linksByTitle.has(title) && "#" + title.id === window.location.hash) {
			window.scrollTo(0, Math.max(getAnchorTop(title), 0));
		}
	});

	updateActiveByScroll();
});
