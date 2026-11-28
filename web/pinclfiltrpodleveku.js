(function () {
  function isHomepage() {
    return (
      document.body.classList.contains('type-index') ||
      window.location.pathname === '/' ||
      window.location.pathname === '/index.php'
    );
  }

  function buildPinclAgePickerHtml() {
    return `
      <section id="pincl-age-picker" class="pincl-age-section">
        <div class="pincl-age-wrap">

          <div class="pincl-age-heading">
            <h2>Vyber deskovku podle věku</h2>
            <p>Vyber, pro koho deskovku hledáš, a najdi hry, které sednou malým hráčům, rodině i dospělákům.</p>
          </div>

          <div class="pincl-age-slider-area">
            <div class="swiper-container pincl-age-swiper">
              <div class="swiper-wrapper">

                <div class="swiper-slide">
                  <a class="pincl-age-card pincl-age-card--three" href="/deskovky-od-3-let/">
                    <div class="pincl-age-image">
                      <img src="/user/documents/upload/image/deskovky-od-3-let.jpg" alt="Hry od 3 let" loading="lazy">
                    </div>
                    <div class="pincl-age-content">
                      <div class="pincl-age-bubble">3+</div>
                      <h3>První hry a objevování</h3>
                      <p>Jednoduché hry, obrázky a první radost z toho, že se hraje spolu.</p>
                      <span>Prohlédnout hry</span>
                    </div>
                  </a>
                </div>

                <div class="swiper-slide">
                  <a class="pincl-age-card pincl-age-card--five" href="/deskovky-od-5-let/">
                    <div class="pincl-age-image">
                      <img src="/user/documents/upload/image/deskovky-od-5-let.jpg" alt="Hry od 5 let" loading="lazy">
                    </div>
                    <div class="pincl-age-content">
                      <div class="pincl-age-bubble">5+</div>
                      <h3>První opravdové deskovky</h3>
                      <p>Krátká pravidla, rychlé partie a pocit, že už hrají skoro jako velcí.</p>
                      <span>Prohlédnout hry</span>
                    </div>
                  </a>
                </div>

                <div class="swiper-slide">
                  <a class="pincl-age-card pincl-age-card--seven" href="/deskovky-od-7-let/">
                    <div class="pincl-age-image">
                      <img src="/user/documents/upload/image/deskovky-od-7-let.jpg" alt="Hry od 7 let" loading="lazy">
                    </div>
                    <div class="pincl-age-content">
                      <div class="pincl-age-bubble">7+</div>
                      <h3>Rodinné hraní začíná</h3>
                      <p>Hry pro školáky, které baví děti a neztratí se u nich ani dospělí.</p>
                      <span>Prohlédnout hry</span>
                    </div>
                  </a>
                </div>

                <div class="swiper-slide">
                  <a class="pincl-age-card pincl-age-card--ten" href="/deskovky-od-10-let/">
                    <div class="pincl-age-image">
                      <img src="/user/documents/upload/image/deskovky-od-10-let-01.jpg" alt="Hry od 10 let" loading="lazy">
                    </div>
                    <div class="pincl-age-content">
                      <div class="pincl-age-bubble">10+</div>
                      <h3>Pro malé stratégy</h3>
                      <p>Více plánování, napětí a rozhodnutí, která už mají pořádnou váhu.</p>
                      <span>Prohlédnout hry</span>
                    </div>
                  </a>
                </div>

                <div class="swiper-slide">
                  <a class="pincl-age-card pincl-age-card--twelve" href="/deskovky-od-12-let/">
                    <div class="pincl-age-image">
                      <img src="/user/documents/upload/image/deskovky-od-12-let.jpg" alt="Hry od 12 let" loading="lazy">
                    </div>
                    <div class="pincl-age-content">
                      <div class="pincl-age-bubble">12+</div>
                      <h3>Pro teenagery a zkušenější hráče</h3>
                      <p>Chytřejší, delší nebo tematicky výraznější hry pro starší hráče.</p>
                      <span>Prohlédnout hry</span>
                    </div>
                  </a>
                </div>

                <div class="swiper-slide">
                  <a class="pincl-age-card pincl-age-card--eighteen" href="/deskovky-pro-dospele-18-plus/">
                    <div class="pincl-age-image">
                      <img src="/user/documents/upload/image/deskovky-pro-dospele-18-plus.jpg" alt="Hry pro dospělé 18+" loading="lazy">
                    </div>
                    <div class="pincl-age-content">
                      <div class="pincl-age-bubble">18+</div>
                      <h3>Hry bez dětského filtru</h3>
                      <p>Párty, vztahy, humor a hry, které patří na večer pro dospělé.</p>
                      <span>Prohlédnout hry</span>
                    </div>
                  </a>
                </div>

              </div>
            </div>

            <div class="pincl-age-pagination swiper-pagination"></div>

            <div class="pincl-age-arrow pincl-age-arrow-prev" aria-label="Předchozí"></div>
            <div class="pincl-age-arrow pincl-age-arrow-next" aria-label="Další"></div>
          </div>

        </div>
      </section>
    `;
  }

  function insertPinclAgePicker() {
    if (!isHomepage()) return false;
    if (document.getElementById('pincl-age-picker')) return true;

    var footer = document.getElementById('footer');

    if (!footer) return false;

    footer.insertAdjacentHTML('beforebegin', buildPinclAgePickerHtml());
    return true;
  }

  function initPinclAgeSwiper() {
    var section = document.getElementById('pincl-age-picker');
    var swiperEl = document.querySelector('#pincl-age-picker .pincl-age-swiper');

    if (!section || !swiperEl) return false;

    if (typeof window.Swiper === 'undefined') {
      section.classList.add('pincl-age-no-swiper');
      return false;
    }

    if (swiperEl.classList.contains('pincl-age-swiper-ready')) return true;

    new Swiper(swiperEl, {
      slidesPerView: 4,
      spaceBetween: 20,
      watchOverflow: true,
      loop: false,
      speed: 350,
      navigation: {
        nextEl: '#pincl-age-picker .pincl-age-arrow-next',
        prevEl: '#pincl-age-picker .pincl-age-arrow-prev'
      },
      pagination: {
        el: '#pincl-age-picker .pincl-age-pagination',
        clickable: true
      },
      breakpoints: {
        0: {
          slidesPerView: 1.18,
          spaceBetween: 16
        },
        480: {
          slidesPerView: 1.45,
          spaceBetween: 16
        },
        768: {
          slidesPerView: 2,
          spaceBetween: 18
        },
        992: {
          slidesPerView: 3,
          spaceBetween: 20
        },
        1200: {
          slidesPerView: 4,
          spaceBetween: 20
        }
      }
    });

    swiperEl.classList.add('pincl-age-swiper-ready');
    return true;
  }

  function runPinclAgePicker() {
    if (!insertPinclAgePicker()) return;
    initPinclAgeSwiper();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      setTimeout(runPinclAgePicker, 300);
      setTimeout(runPinclAgePicker, 1000);
      setTimeout(runPinclAgePicker, 2000);
    });
  } else {
    setTimeout(runPinclAgePicker, 300);
    setTimeout(runPinclAgePicker, 1000);
    setTimeout(runPinclAgePicker, 2000);
  }
})();
