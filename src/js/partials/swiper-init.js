document.addEventListener("DOMContentLoaded", () => {
	const carousels = document.querySelectorAll(".carousel__swiper");

	const markFarSlides = swiper => {
		const count = swiper.slides.length;

		if (!count) return;

		swiper.slides.forEach((slide, index) => {
			const slideIndex = Number(slide.dataset.swiperSlideIndex ?? index);
			const diff = (slideIndex - swiper.realIndex + count) % count;

			slide.classList.toggle("carousel-card--next2", diff === 2);
			slide.classList.toggle("carousel-card--prev2", diff === count - 2);
		});
	};

	if (carousels.length > 0) {
		carousels.forEach(el => {
			const slider = new Swiper(el, {
				slidesPerView: "auto",
				spaceBetween: 10,
				loop: true,
				centeredSlides: true,
				scrollbar: {
					el: el.parentElement.querySelector(".carousel__scrollbar"),
					dragSize: 23,
					draggable: true,
					snapOnRelease: true
				},
				on: {
					init(swiper) {
						markFarSlides(swiper);
					},
					slideChange(swiper) {
						markFarSlides(swiper);
					},
					loopFix(swiper) {
						markFarSlides(swiper);
					},
					resize(swiper) {
						markFarSlides(swiper);
					}
				}
			});

			markFarSlides(slider);
		});
	}
});
