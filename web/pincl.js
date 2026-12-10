/* ===================================================================
   PINČL – pincl32.js
   Vychází z pincl31.js. Přibyl jen blok na konci souboru:
   produktové carousely šablony (Novinky apod.) se posouvají po jedné
   kartě a stejně rychle jako výběr podle věku. Zbytek beze změny.
   ===================================================================*/

(function () {
    "use strict";

    /* PINČL – PŘESKLÁDÁNÍ PRVKŮ V PRODUKTOVÉ KARTĚ */
    function reorderProductCards() {
        document.querySelectorAll(".p-in").forEach(function (productContainer) {
            const pBottomDiv = productContainer.querySelector(".p-bottom");
            const pricesDiv = productContainer.querySelector(".prices");
            const pToolsDiv = productContainer.querySelector(".p-tools");

            if (!pBottomDiv || !pricesDiv || !pToolsDiv) return;

            if (pBottomDiv.nextElementSibling !== pricesDiv) {
                pBottomDiv.insertAdjacentElement("afterend", pricesDiv);
            }

            if (pricesDiv.nextElementSibling !== pToolsDiv) {
                pricesDiv.insertAdjacentElement("afterend", pToolsDiv);
            }
        });
    }


    /* PINČL – PLACEHOLDER VE VYHLEDÁVÁNÍ */
    function setSearchPlaceholder() {
        document.querySelectorAll(
            ".search-input, #header .search input[type='search'], #header input[type='search']"
        ).forEach(function (input) {
            input.setAttribute("placeholder", "Jakou hru dneska rozbalíme?");
        });
    }


    /* PINČL – PODNADPIS SEKCE NOVINKY */
    function addNovinkySubtitle() {
        const novinkyTitle = document.querySelector(".homepage-products-heading-2");

        if (novinkyTitle && !document.querySelector(".pincl-homepage-subtitle--novinky")) {
            const subtitle = document.createElement("p");
            subtitle.className = "pincl-homepage-subtitle pincl-homepage-subtitle--novinky";
            subtitle.textContent = "Nové kousky, které čekají, až je rozbalíš u svého stolu.";

            novinkyTitle.insertAdjacentElement("afterend", subtitle);
        }
    }


    /* PINČL – PODNADPIS SEKCE NEJPRODÁVANĚJŠÍ */
    function addBestsellerSubtitle() {
        const heading = document.querySelector("#productsTopHeading");

        if (
            heading &&
            heading.textContent.trim() === "Nejprodávanější" &&
            !document.querySelector(".pincl-bestseller-subtitle")
        ) {
            const subtitle = document.createElement("p");
            subtitle.className = "pincl-section-subtitle pincl-bestseller-subtitle";
            subtitle.textContent = "Nevíš, kde začít? Mrkni na hry, které si hráči berou ke stolu nejčastěji.";

            heading.insertAdjacentElement("afterend", subtitle);
        }
    }


    /* PINČL – PŘEJMENOVÁNÍ CTA: ZOBRAZIT VÍCE / MÉNĚ PRODUKTŮ */
    function renameShowMoreProductsCta() {
        document.querySelectorAll("a, button").forEach(function (element) {
            const lowerText = element.textContent.trim().replace(/\s+/g, " ").toLowerCase();

            const isShowMore =
                lowerText === "zobrazit více produktů" ||
                lowerText === "zobrazit vice produktu" ||
                lowerText === "zobrazit více her" ||
                lowerText === "zobrazit vice her" ||
                lowerText === "zobrazit více deskovek" ||
                lowerText === "zobrazit vice deskovek";

            const isShowLess =
                lowerText === "zobrazit méně produktů" ||
                lowerText === "zobrazit mene produktu" ||
                lowerText === "zobrazit méně her" ||
                lowerText === "zobrazit mene her" ||
                lowerText === "zobrazit méně deskovek" ||
                lowerText === "zobrazit mene deskovek";

            if (isShowMore) {
                element.textContent = "Zobrazit více deskovek";
                element.classList.add("pincl-show-more-products");
                element.classList.remove("pincl-show-more-products--less");
            }

            if (isShowLess) {
                element.textContent = "Zobrazit méně deskovek";
                element.classList.add("pincl-show-more-products", "pincl-show-more-products--less");
            }
        });
    }


    /* PINČL – POMOCNÉ FUNKCE PRO AKTIVNÍ FILTRY */
    function escapeHtml(text) {
        return String(text)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    function formatPrice(value) {
        if (!value) return "";
        return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
    }

    function removeFilterSlugFromPath(pathname) {
        return pathname.replace(/:[^/]+(?=\/|$)/g, "");
    }

    function getCleanCategoryPath() {
        return removeFilterSlugFromPath(window.location.pathname);
    }

    function getUrlWithoutPriceParams() {
        const url = new URL(window.location.href);

        url.searchParams.delete("priceMin");
        url.searchParams.delete("priceMax");

        return url.pathname + url.search + url.hash;
    }

    function getUrlWithoutManufacturerFilter() {
        const url = new URL(window.location.href);

        return getCleanCategoryPath() + url.search + url.hash;
    }

    function getUrlWithoutAllFilters() {
        return getCleanCategoryPath();
    }

    function getManufacturerSlugFromPath() {
        const match = window.location.pathname.match(/:([^/]+)/);

        if (!match || !match[1]) return "";

        return match[1].split(":")[0].trim();
    }

    function getLabelTextWithoutCount(label) {
        const labelClone = label.cloneNode(true);
        const countClone = labelClone.querySelector(".filter-count");

        if (countClone) {
            countClone.remove();
        }

        return labelClone.textContent.replace(/\s+/g, " ").trim();
    }

    function findManufacturerLabelBySlug(slug) {
        if (!slug) return null;

        const inputs = document.querySelectorAll("#manufacturer-filter input[type='checkbox']");

        for (let i = 0; i < inputs.length; i++) {
            const input = inputs[i];

            if (
                input.value === slug ||
                input.getAttribute("data-filter-id") === slug ||
                input.id.toLowerCase().includes(slug.toLowerCase())
            ) {
                const wrapper = input.closest("div");
                return wrapper ? wrapper.querySelector("label") : null;
            }
        }

        return null;
    }

    function buildActiveFilterChip(prefix, value, href, count) {
        const countHtml = count
            ? '<span class="pincl-filter-count">' + escapeHtml(count) + "</span>"
            : "";

        return (
            '<a class="pincl-active-filter-chip" href="' + escapeHtml(href) + '">' +
                '<span class="pincl-filter-prefix">' + escapeHtml(prefix) + ":</span>" +
                '<span class="pincl-filter-value">' + escapeHtml(value) + "</span>" +
                countHtml +
                '<span class="pincl-filter-remove">×</span>' +
            "</a>"
        );
    }

    function getPriceChipHtml() {
        const url = new URL(window.location.href);
        const priceMin = url.searchParams.get("priceMin");
        const priceMax = url.searchParams.get("priceMax");

        if (!priceMin && !priceMax) {
            return "";
        }

        const minText = priceMin ? formatPrice(priceMin) + " Kč" : "od nejnižší ceny";
        const maxText = priceMax ? formatPrice(priceMax) + " Kč" : "bez horní hranice";

        return buildActiveFilterChip(
            "Cena",
            minText + " – " + maxText,
            getUrlWithoutPriceParams(),
            ""
        );
    }

    function getManufacturerChipHtml() {
        let name = "";
        let count = "";

        const checkedInput = document.querySelector("#manufacturer-filter input[type='checkbox']:checked");
        let label = null;

        if (checkedInput) {
            const wrapper = checkedInput.closest("div");
            label = wrapper ? wrapper.querySelector("label") : null;
        }

        if (!label) {
            label = findManufacturerLabelBySlug(getManufacturerSlugFromPath());
        }

        if (label) {
            const countElement = label.querySelector(".filter-count");

            if (countElement) {
                count = countElement.textContent.trim();
            }

            name = getLabelTextWithoutCount(label);
        }

        if (!name) {
            const slug = getManufacturerSlugFromPath();

            if (slug) {
                name = slug
                    .replace(/-/g, " ")
                    .replace(/\b\w/g, function (letter) {
                        return letter.toUpperCase();
                    });
            }
        }

        if (!name) {
            return "";
        }

        return buildActiveFilterChip(
            "Značka",
            name,
            getUrlWithoutManufacturerFilter(),
            count
        );
    }


    /* Štítky pro zaškrtnuté parametry (Doba hraní, Max. hráčů, Náročnost…).
       Křížek odškrtne políčko ve filtru, zbytek obstará Shoptet. */
    function getParamChipsHtml() {
        const out = [];
        document.querySelectorAll("#filters .filter-section input[type='checkbox']:checked").forEach(function (input) {
            if (input.closest("#manufacturer-filter")) return;
            const sec = input.closest(".filter-section");
            const title = sec ? sec.querySelector(":scope > h4 > span:first-child") : null;
            const label = input.id ? document.querySelector('#filters label[for="' + CSS.escape(input.id) + '"]') : null;
            if (!title || !label) return;
            const diff = label.querySelector(".pincl-diff-name");
            const value = diff ? diff.textContent : [...label.childNodes].filter(function (n) { return n.nodeType === 3; }).map(function (n) { return n.textContent; }).join("").trim();
            if (!value) return;
            out.push(
                '<button type="button" class="pincl-active-filter-chip" data-pincl-uncheck="' + escapeHtml(input.id) + '">' +
                    '<span class="pincl-filter-prefix">' + escapeHtml(title.textContent.trim()) + ":</span>" +
                    '<span class="pincl-filter-value">' + escapeHtml(value) + "</span>" +
                    '<span class="pincl-filter-remove" aria-label="Zrušit">×</span>' +
                "</button>");
        });
        return out;
    }
    if (!window.pinclUncheckBound) {
        window.pinclUncheckBound = true;
        document.addEventListener("click", function (e) {
            const chip = e.target.closest && e.target.closest("[data-pincl-uncheck]");
            if (!chip) return;
            const input = document.getElementById(chip.getAttribute("data-pincl-uncheck"));
            if (input && input.checked) input.click();
        });
    }

    /* PINČL – AKTIVNÍ FILTRY: VLASTNÍ ŘÁDEK */
    function renderActiveFilters() {
        const originalSelectedFilters = document.querySelector(".vybrane-filtry");
        const filtersWrapper = document.querySelector(".filters-wrapper") || document.querySelector(".filters");

        if (!filtersWrapper && !originalSelectedFilters) {
            return;
        }

        let activeFiltersBar = document.querySelector(".pincl-active-filters-bar");

        if (!activeFiltersBar) {
            activeFiltersBar = document.createElement("div");
            activeFiltersBar.className = "pincl-active-filters-bar";

            if (originalSelectedFilters) {
                originalSelectedFilters.insertAdjacentElement("beforebegin", activeFiltersBar);
            } else {
                filtersWrapper.insertAdjacentElement("afterend", activeFiltersBar);
            }
        }

        const chips = [
            getPriceChipHtml(),
            getManufacturerChipHtml()
        ].concat(getParamChipsHtml()).filter(Boolean);

        if (!chips.length) {
            activeFiltersBar.classList.remove("is-visible");
            activeFiltersBar.innerHTML = "";
            activeFiltersBar.removeAttribute("data-pincl-html");
            return;
        }

        const html =
            '<span class="pincl-active-filters-label">Vybráno:</span>' +
            chips.join("") +
            '<a class="pincl-clear-filters-link" href="' + escapeHtml(getUrlWithoutAllFilters()) + '">' +
                '<span class="pincl-clear-filters-icon">×</span>' +
                '<span>Vymazat vše</span>' +
            "</a>";

        if (activeFiltersBar.dataset.pinclHtml !== html) {
            activeFiltersBar.innerHTML = html;
            activeFiltersBar.dataset.pinclHtml = html;
        }

        activeFiltersBar.classList.add("is-visible");
    }


    /* PINČL – BANNER PINČLOVNY NA ÚVODCE
       Vkládá se hned za Novinky (před výběr podle věku). Je to HTML
       z tohoto skriptu, ne banner ze Shoptetu – banner by šablona
       zavřela do úzkého sloupce. Vzhled je v pincl.css (PINČLOVNA). */
    function addPinclovnaBanner() {
        if (!document.body.classList.contains("type-index")) return;
        if (document.getElementById("pincl-club")) return;

        const novinky = document.querySelector(".products-block.homepage-products-2");
        if (!novinky) return;

        const arrow =
            '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
        const meeple =
            '<svg class="pincl-club__meeple" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 8c8.8 0 15.5 6.7 15.5 15.2 0 5.6-2.6 9.6-5.8 12.6 10.4 1.8 28.6 5.6 32.6 11.8 3 4.8-1.6 9-7.6 9-5 0-11.6-1-16.6-2 3 9 10 21.8 13.8 29.6 2.2 4.8-.2 9.8-5.8 9.8H63.4c-3.8 0-6-2-7.8-5.8L50 78.4l-5.6 9.8c-1.8 3.8-4 5.8-7.8 5.8H23.9c-5.6 0-8-5-5.8-9.8 3.8-7.8 10.8-20.6 13.8-29.6-5 1-11.6 2-16.6 2-6 0-10.6-4.2-7.6-9 4-6.2 22.2-10 32.6-11.8-3.2-3-5.8-7-5.8-12.6C34.5 14.7 41.2 8 50 8z"/></svg>';

        /* Police s krabicemi her jako SVG. Náhoda je „pevná“ (seed),
           takže police vypadají při každém načtení stejně. */
        let seed = 7;
        const rnd = function () {
            seed = (seed * 9301 + 49297) % 233280;
            return seed / 233280;
        };
        const colors = ["#8E3B33", "#2F5D7C", "#C99A3B", "#4D6B3A", "#5A3A6E", "#B5643A",
            "#24506A", "#8C7A3A", "#6B2440", "#2C4A52", "#A8452F", "#3E6E8C", "#D9B45A", "#40305A"];
        let books = "";
        const rowH = 76;
        for (let row = 0; row < 6; row++) {
            const base = 20 + (row + 1) * rowH;
            let x = -4;
            while (x < 640) {
                const r = rnd();
                if (r < 0.07) { x += 10 + rnd() * 18; continue; }
                if (r < 0.2) {
                    /* ležící krabice naskládané na sobě */
                    const w = 46 + rnd() * 30;
                    let y = base;
                    const count = 2 + Math.floor(rnd() * 3);
                    for (let k = 0; k < count; k++) {
                        const h = 9 + rnd() * 8;
                        y -= h;
                        books += '<rect x="' + (x + rnd() * 4).toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + (w - rnd() * 6).toFixed(1) + '" height="' + (h - 1).toFixed(1) + '" fill="' + colors[Math.floor(rnd() * colors.length)] + '"/>';
                    }
                    x += w + 3;
                    continue;
                }
                const w = 9 + rnd() * 17;
                const h = 40 + rnd() * 26;
                const c = colors[Math.floor(rnd() * colors.length)];
                books += '<rect x="' + x.toFixed(1) + '" y="' + (base - h).toFixed(1) + '" width="' + (w - 1.2).toFixed(1) + '" height="' + h.toFixed(1) + '" fill="' + c + '"/>';
                if (rnd() < 0.5) {
                    books += '<rect x="' + x.toFixed(1) + '" y="' + (base - h + 6 + rnd() * 10).toFixed(1) + '" width="' + (w - 1.2).toFixed(1) + '" height="3" fill="rgba(255,235,200,.35)"/>';
                }
                x += w;
            }
            books += '<rect x="0" y="' + base + '" width="640" height="7" fill="#4A2C1C"/>' +
                '<rect x="0" y="' + (base + 7) + '" width="640" height="3" fill="#1A0F0A"/>';
        }
        const shelves =
            '<svg class="pincl-club__books" viewBox="0 0 640 480" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
                '<rect width="640" height="480" fill="#22150F"/>' + books +
            '</svg>';

        const html =
            '<section id="pincl-club" class="pincl-club" aria-labelledby="pincl-club-title">' +
                '<div class="pincl-club__card">' +
                    '<div class="pincl-club__text">' +
                        '<span class="pincl-club__pill">Pinčlovna</span>' +
                        '<h2 id="pincl-club-title" class="pincl-club__title">Ne každá hra musí bydlet u&nbsp;<em>tebe.</em></h2>' +
                        '<p class="pincl-club__lead">Vyzkoušej ji. Zahraj. Vrať. A&nbsp;třeba se příště potkáte znovu. V&nbsp;naší půjčovně najdeš desítky her, které si můžeš nejdříve otestovat.</p>' +
                        '<a class="pincl-club__btn" href="/pinclovna/">Objevit PINČLOVNU ' + arrow + '</a>' +
                    '</div>' +
                    '<a class="pincl-club__scene" href="/pinclovna/" tabindex="-1" aria-hidden="true">' +
                        '<span class="pincl-club__shelves">' + shelves + '</span>' +
                        '<span class="pincl-club__lamp"></span>' +
                        '<span class="pincl-club__sign">' +
                            '<span class="pincl-club__neon">PINČLOVNA</span>' +
                            meeple +
                        '</span>' +
                    '</a>' +
                    '<div class="pincl-club__note" aria-hidden="true">' +
                        '<span class="pincl-club__pin">' +
                            '<svg viewBox="0 0 30 38" aria-hidden="true">' +
                                '<path d="M15 21.5 L13.6 36.5" stroke="#9AA0A8" stroke-width="1.8" stroke-linecap="round"/>' +
                                '<path d="M15 21.5 L14.7 25" stroke="#5E646C" stroke-width="1.8" stroke-linecap="round"/>' +
                                '<ellipse cx="15" cy="19.5" rx="8.5" ry="3.4" fill="#B8323A"/>' +
                                '<path d="M10.2 7.5 L11.6 18.6 Q15 20.4 18.4 18.6 L19.8 7.5 Z" fill="#D63C45"/>' +
                                '<path d="M12.4 8.5 L13.3 17.8" stroke="rgba(255,255,255,.45)" stroke-width="1.4" stroke-linecap="round"/>' +
                                '<ellipse cx="15" cy="6.8" rx="9.5" ry="4.8" fill="#E8505A"/>' +
                                '<ellipse cx="15" cy="6.2" rx="8" ry="3.6" fill="#F06A73"/>' +
                                '<ellipse cx="11.8" cy="5" rx="3" ry="1.3" fill="rgba(255,255,255,.75)"/>' +
                            '</svg>' +
                        '</span>' +
                        '<ul>' +
                            '<li>Vyzkoušej</li>' +
                            '<li>Zahraj</li>' +
                            '<li>Vrať</li>' +
                            '<li>Zamiluj se…</li>' +
                        '</ul>' +
                        '<p>…nebo vyber jinou <span class="pincl-club__heart">♥</span></p>' +
                    '</div>' +
                '</div>' +
            '</section>';

        novinky.insertAdjacentHTML("afterend", html);
        arrangeHomeBlocks();
    }


    /* PINČL – PANĎULÁCI MÍSTO IKONEK VÝHOD
       Ikonky ze Shoptetu (obrázky) nahradí kreslení panďuláci v SVG.
       Pořadí odpovídá pořadí výhod v administraci: 1. hra pro každý stůl
       (kostka), 2. poštovné (balík), 3. servis (bublina), 4. věrnost (dárek).
       Animace při najetí je v pincl.css (PANĎULÁCI). */
    function pinclBuddySvg(color, dark, prop, hat, face) {
        face = face || [];
        const props = {
            /* jen otevřená dlaň – na mávání */
            wave: '<circle cx="66" cy="36" r="5.5" fill="' + color + '"/>',
            dice:
                '<rect x="62" y="22" width="16" height="16" rx="3.5" fill="#fff" stroke="#1E1E1E" stroke-width="2"/>' +
                '<circle cx="66.5" cy="26.5" r="1.6" fill="#1E1E1E"/><circle cx="70" cy="30" r="1.6" fill="#1E1E1E"/><circle cx="73.5" cy="33.5" r="1.6" fill="#1E1E1E"/>',
            parcel:
                '<rect x="60" y="22" width="19" height="16" rx="2.5" fill="#C9935B" stroke="#7A4E25" stroke-width="2"/>' +
                '<path d="M69.5 22v16M60 28h19" stroke="#F5DDB5" stroke-width="2.2"/>',
            bubble:
                '<path d="M60 20h18a4 4 0 0 1 4 4v9a4 4 0 0 1-4 4h-9l-5 5v-5h-4a4 4 0 0 1-4-4v-9a4 4 0 0 1 4-4z" fill="#fff" stroke="#1E1E1E" stroke-width="2"/>' +
                '<circle cx="64" cy="28.5" r="1.7" fill="#1E1E1E"/><circle cx="69" cy="28.5" r="1.7" fill="#1E1E1E"/><circle cx="74" cy="28.5" r="1.7" fill="#1E1E1E"/>',
            book:
                '<rect x="59" y="21" width="20" height="17" rx="2.5" fill="#2E8FD0" stroke="#1F6FA6" stroke-width="2"/>' +
                '<path d="M75 23.5v12.5" stroke="#fff" stroke-width="2"/>' +
                '<rect x="62.5" y="26" width="9" height="2.6" rx="1" fill="#FFD15C"/>',
            sword:
                '<path d="M68 31 L80 7" stroke="#5E6A72" stroke-width="6" stroke-linecap="round"/>' +
                '<path d="M68 31 L80 7" stroke="#E3E8EB" stroke-width="2.6" stroke-linecap="round"/>' +
                '<path d="M63.5 28.8 L72.5 33.3" stroke="#7A4E25" stroke-width="4" stroke-linecap="round"/>' +
                '<path d="M68 31 L64.5 38" stroke="#7A4E25" stroke-width="3.4" stroke-linecap="round"/>' +
                '<circle cx="66" cy="35" r="5.5" fill="' + color + '"/>',
            hammer:
                '<path d="M64.5 39 L75 16" stroke="#9C6A3C" stroke-width="3.6" stroke-linecap="round"/>' +
                '<path d="M69.6 13.4 L80.8 18.6" stroke="#5E6A72" stroke-width="7"/>' +
                '<circle cx="66" cy="35" r="5.5" fill="' + color + '"/>',
            clipboard:
                '<rect x="59" y="17" width="19" height="23" rx="2.5" fill="#C9935B" stroke="#7A4E25" stroke-width="2"/>' +
                '<rect x="62" y="21" width="13" height="16" rx="1" fill="#fff"/>' +
                '<rect x="64.5" y="15" width="8" height="4.5" rx="1.5" fill="#5E6A72"/>' +
                '<path d="M64 26.5l1.6 1.6 3-3.2M64 32.5l1.6 1.6 3-3.2" fill="none" stroke="#149DA8" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>' +
                '<path d="M70.5 27h3M70.5 33h3" stroke="#A3AAB2" stroke-width="1.6" stroke-linecap="round"/>',
            wrench:
                '<path d="M65 39 L75.5 18" stroke="#8A96A0" stroke-width="4.6" stroke-linecap="round"/>' +
                '<circle cx="77" cy="14.5" r="6" fill="#8A96A0"/>' +
                '<path d="M77.5 6.5 L80 13.5" stroke="#fff" stroke-width="4" stroke-linecap="round"/>' +
                '<circle cx="66" cy="35" r="5.5" fill="' + color + '"/>',
            gift:
                '<rect x="61" y="26" width="17" height="13" rx="2" fill="#E8584A" stroke="#9C2E25" stroke-width="2"/>' +
                '<rect x="59.5" y="22" width="20" height="6" rx="2" fill="#E8584A" stroke="#9C2E25" stroke-width="2"/>' +
                '<path d="M69.5 22v17" stroke="#FFD15C" stroke-width="2.6"/>' +
                '<path d="M69.5 22c-2-4-7-5-6-1.5 1 2.5 6 1.5 6 1.5zm0 0c2-4 7-5 6-1.5-1 2.5-6 1.5-6 1.5z" fill="#FFD15C" stroke="#C99400" stroke-width="1"/>',
            heart:
                '<path d="M70 40 C57 31 58 21 64.5 21 C67.5 21 70 24 70 24 C70 24 72.5 21 75.5 21 C82 21 83 31 70 40Z" fill="#FFD3D8" stroke="#A8323A" stroke-width="2" stroke-linejoin="round"/>' +
                '<path d="M63.5 25.5 q1-2 3-2" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>',
            d20:
                '<path d="M70 17.5 L80 23.2 L80 34.8 L70 40.5 L60 34.8 L60 23.2Z" fill="#fff" stroke="#1E1E1E" stroke-width="2" stroke-linejoin="round"/>' +
                '<path d="M70 17.5 L64.5 30.5 L75.5 30.5Z M60 23.2 L64.5 30.5 L60 34.8 M80 23.2 L75.5 30.5 L80 34.8 M64.5 30.5 L70 40.5 L75.5 30.5" fill="none" stroke="#1E1E1E" stroke-width="1.2" stroke-linejoin="round"/>',
            rulebook:
                '<rect x="57.5" y="18" width="23" height="21" rx="2" fill="#8B5A2B" stroke="#4A2E14" stroke-width="2"/>' +
                '<rect x="57.5" y="34.5" width="23" height="4.5" fill="#F5E6C8" stroke="#4A2E14" stroke-width="1.5"/>' +
                '<path d="M61.5 23.5h15M61.5 28h10" stroke="#FFD15C" stroke-width="2.2" stroke-linecap="round"/>',
            question:
                '<path d="M60 18h18a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4h-9l-5 5v-5h-4a4 4 0 0 1-4-4v-10a4 4 0 0 1 4-4z" fill="#fff" stroke="#1E1E1E" stroke-width="2"/>' +
                '<path d="M66 24.2 q0-3.4 3.4-3.4 q3.4 0 3.4 3 q0 2.2-2.4 3.2 q-1 .5-1 2" fill="none" stroke="#1E1E1E" stroke-width="2.2" stroke-linecap="round"/>' +
                '<circle cx="69.4" cy="32.6" r="1.4" fill="#1E1E1E"/>',
            balloon:
                '<path d="M66 37 Q71 28 76 21" fill="none" stroke="#5E6A72" stroke-width="1.3"/>' +
                '<ellipse cx="76" cy="10" rx="8" ry="9.5" fill="#E8584A"/>' +
                '<path d="M74.4 19.2 l1.6 2.3 l1.6 -2.3z" fill="#E8584A"/>' +
                '<ellipse cx="72.8" cy="6.4" rx="2.2" ry="3.1" fill="rgba(255,255,255,.45)"/>' +
                '<circle cx="66" cy="35" r="5.5" fill="' + color + '"/>'
        };
        const has = function (f) { return face.indexOf(f) !== -1; };
        /* znaky postav (karty postav: postavy/pajdulaci.html) */
        const faceExtra =
            (has("glasses") ? '<g fill="none" stroke="#1E1E1E" stroke-width="1.8"><circle cx="33.35" cy="29" r="6.4"/><circle cx="46.65" cy="29" r="6.4"/><path d="M39.6 28.2 q.4-.8 .8 0"/><path d="M27 27.5 l-5-2 M53 27.5 l5-2"/></g>' : "") +
            (has("mustache") ? '<path d="M32 35.6 Q35.5 31.6 40 34.6 Q44.5 31.6 48 35.6 Q44.5 38.2 40 36.4 Q35.5 38.2 32 35.6Z" fill="#E9E2D6" stroke="#B9B0A2" stroke-width=".8"/><path d="M28.5 21.5 l7 1.2 M51.5 21.5 l-7 1.2" stroke="#E9E2D6" stroke-width="2.6" stroke-linecap="round"/>' : "") +
            (has("brows") ? '<path d="M29 21.2 l7.5 1.6 M44 22.2 l7-2.4" stroke="#1E1E1E" stroke-width="1.8" stroke-linecap="round"/>' : "");
        const rightEye = has("wink")
            ? '<path d="M42.5 29.5 q4.2 -3.6 8.4 0" fill="none" stroke="#1E1E1E" stroke-width="2.2" stroke-linecap="round"/>'
            : '<ellipse cx="46.65" cy="29" rx="4" ry="5.1" fill="#1E1E1E"/><circle cx="48" cy="26.9" r="1.5" fill="#fff"/><circle cx="45.7" cy="30.3" r=".75" fill="#fff"/>';
        const mouth = has("open")
            ? '<path d="M36 34.4 Q40 40.5 44 34.4 Z" fill="#1E1E1E"/>'
            : '<path d="M36.2 34.7 Q40 38.5 43.8 34.7" fill="none" stroke="#1E1E1E" stroke-width="1.9" stroke-linecap="round"/>';
        return (
            '<svg class="pincl-buddy" viewBox="0 0 84 92" aria-hidden="true">' +
                '<ellipse class="pincl-buddy__shadow" cx="40" cy="87" rx="18" ry="3.6" fill="rgba(0,0,0,.13)"/>' +
                '<g class="pincl-buddy__body">' +
                    /* levá ručka */
                    '<path class="pincl-buddy__arm-l" d="M30 50 L15 58" fill="none" stroke="' + color + '" stroke-width="11" stroke-linecap="round"/>' +
                    /* tělo figurky bez nožiček, dole zakulacené */
                    '<path d="M31 38 C28 50 26 62 22 74 Q20 84 30 84 L50 84 Q60 84 58 74 C54 62 52 50 49 38 Z" fill="' + color + '"/>' +
                    /* hlava s velkým obličejem */
                    '<circle cx="40" cy="28" r="18" fill="' + color + '"/>' +
                    '<ellipse cx="31" cy="18" rx="5" ry="3" fill="rgba(255,255,255,.3)" transform="rotate(-30 31 18)"/>' +
                    (hat ?
                        '<path d="M22.5 20.5 A17.5 15.5 0 0 1 57.5 20.5 Z" fill="' + hat + '"/>' +
                        '<path d="M40 6v14" stroke="rgba(0,0,0,.14)" stroke-width="3"/>' +
                        '<rect x="19" y="18.5" width="42" height="4.6" rx="2.3" fill="' + hat + '" stroke="rgba(0,0,0,.18)" stroke-width="1"/>'
                    : '') +
                    '<g class="pincl-buddy__eyes">' +
                        '<ellipse cx="33.35" cy="29" rx="4" ry="5.1" fill="#1E1E1E"/>' +
                        '<circle cx="34.7" cy="26.9" r="1.5" fill="#fff"/><circle cx="32.4" cy="30.3" r=".75" fill="#fff"/>' +
                        rightEye +
                    '</g>' +
                    '<ellipse cx="27.6" cy="34.7" rx="3.2" ry="2.2" fill="rgba(255,120,140,.55)"/>' +
                    '<ellipse cx="52.4" cy="34.7" rx="3.2" ry="2.2" fill="rgba(255,120,140,.55)"/>' +
                    mouth + faceExtra +
                    /* pravá ručka s předmětem */
                    '<g class="pincl-buddy__arm-r">' +
                        '<path d="M50 50 L66 38" fill="none" stroke="' + color + '" stroke-width="11" stroke-linecap="round"/>' +
                        '<g transform="translate(0 2)">' + props[prop] + '</g>' +
                    '</g>' +
                '</g>' +
            '</svg>'
        );
    }

    /* PINČL – POSTAVY (pajduláci s povahou)
       Barva a znak se nemění, viz karty postav (postavy/pajdulaci.html).
       pinclSays(postava, hláška) = pajdulák s bublinou; vzhled v pincl.css (POSTAVY). */
    const PINCL_CHARS = {
        strateg:   { color: "#149DA8", prop: "clipboard", face: ["brows"] },
        dobrodruh: { color: "#B9773A", prop: "sword", hat: "#6B4423" },
        chaotik:   { color: "#EE7B30", prop: "dice", face: ["wink", "open"] },
        srdcar:    { color: "#D9474B", prop: "heart" },
        nerd:      { color: "#2E8FD0", prop: "d20", face: ["glasses"] },
        veteran:   { color: "#3B5566", prop: "rulebook", face: ["mustache"] },
        novacek:   { color: "#69B578", prop: "question", face: ["open"] },
        prcek:     { color: "#F2B705", prop: "balloon", face: ["open"], small: true }
    };
    function pinclCharSvg(key, prop) {
        const c = PINCL_CHARS[key];
        return pinclBuddySvg(c.color, c.color, prop || c.prop, c.hat, c.face);
    }
    function pinclSays(key, text, extraClass) {
        const c = PINCL_CHARS[key];
        return '<div class="pincl-says pincl-says--' + key + (c.small ? ' pincl-says--small' : '') + (extraClass ? ' ' + extraClass : '') + '" style="--pincl-says-c:' + c.color + '">' +
                   '<span class="pincl-says__fig">' + pinclCharSvg(key) + '</span>' +
                   '<span class="pincl-says__bubble">' + text + '</span>' +
               '</div>';
    }

    /* Postavy na úvodní stránce – v každém bloku nejvýš jedna, u nadpisu:
       Prcek na konci nadpisu výběru podle věku (na telefonu nad ním),
       Nováček vedle štítku Pinčlovny, Nerd ve volném místě vedle nadpisu blogu. */
    function addHomeCharacters() {
        if (!document.body.classList.contains("type-index")) return;

        /* Prcek vedle nadpisu výběru podle věku */
        const ageTitle = document.querySelector("#pincl-age-picker .pincl-age-heading h2");
        if (ageTitle && !ageTitle.querySelector(".pincl-says")) {
            ageTitle.insertAdjacentHTML("beforeend", pinclSays("prcek", "Mně už jsou skoro čtyři!", "pincl-says--age"));
        }

        /* Nováček vykukuje zpoza spodního okraje karty Pinčlovny, vedle tlačítka */
        const clubBtn = document.querySelector("#pincl-club .pincl-club__btn");
        if (clubBtn && !document.querySelector("#pincl-club .pincl-says")) {
            const row = document.createElement("div");
            row.className = "pincl-club__btnrow";
            clubBtn.parentNode.insertBefore(row, clubBtn);
            row.appendChild(clubBtn);
            row.insertAdjacentHTML("beforeend", pinclSays("novacek", "Nejdřív vyzkoušet? To beru!", "pincl-says--club"));
        }

        /* Nerd vykukuje zpoza horního okraje první karty blogu */
        const blogItem = document.querySelector(".pincl-blog .news-item");
        if (blogItem && !document.querySelector(".pincl-blog .pincl-says")) {
            blogItem.insertAdjacentHTML("afterbegin", pinclSays("nerd", "Technicky vzato, tohle je povinná četba.", "pincl-says--blog pincl-says--peek"));
        }

        pinclSaysAnimate();
    }

    /* Postava v úvodní kartě kategorie (popis kategorie z administrace):
       Nováček vykukuje zpoza horní hrany karty nad poznámkou „Začni jednoduše“. */
    function addCategoryCharacters() {
        const card = document.querySelector(".pincl-category-intro__card");
        if (!card || card.querySelector(".pincl-says")) return;
        /* stojí vedle štítku „Kategorie her“ (nad kartou by na úzkých displejích překryl nadpis) */
        const badge = card.querySelector(".pincl-category-intro__badge");
        if (badge) {
            const row = document.createElement("div");
            row.className = "pincl-cat-badgerow";
            badge.parentNode.insertBefore(row, badge);
            row.appendChild(badge);
            row.insertAdjacentHTML("beforeend", pinclSays("novacek", "Kde začít?", "pincl-says--badge"));
        }
        pinclSaysAnimate();
    }

    /* PINČL – STRÁNKA 404 („Políčko 404“)
       Akční karta jako z deskovky, zpoza karty vykukuje Chaotik.
       Vpravo nadpis, hledání („Hodit znovu“) a návrat na úvod („Na start“),
       vedle tlačítka Veterán. Vzhled v pincl.css (404). */
    function addNotFoundPage() {
        if (!document.body.classList.contains("in-404")) return;
        const main = document.getElementById("content");
        if (!main || document.getElementById("pincl-404")) return;

        const headerForm = document.querySelector("#header form[action*='ProductSearch']");
        const lang = headerForm && headerForm.querySelector("input[name='language']");
        const arrow = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
        const die = '<svg class="pincl-404__die" viewBox="0 0 40 40" aria-hidden="true"><rect x="3" y="3" width="34" height="34" rx="8"/><circle cx="12" cy="12" r="3.4"/><circle cx="28" cy="28" r="3.4"/><circle cx="20" cy="20" r="3.4"/></svg>';

        const html =
            '<section id="pincl-404" class="pincl-404" aria-labelledby="pincl-404-title">' +
                '<div class="pincl-404__top">' +
                    '<div class="pincl-404__cardwrap">' +
                        '<div class="pincl-404__card">' +
                            pinclSays("chaotik", "To nebyla moje vina!", "pincl-says--peek pincl-says--card404") +
                            '<span class="pincl-404__label">Akční karta</span>' +
                            '<span class="pincl-404__num">404</span>' +
                            '<span class="pincl-404__bad">Smůla!<br>Stoupl sis na prázdné pole.</span>' +
                            '<span class="pincl-404__hint">Vrať se na start, nebo hoď znovu.</span>' +
                            die +
                        '</div>' +
                    '</div>' +
                    '<div class="pincl-404__text">' +
                        '<h1 id="pincl-404-title" class="pincl-404__title">Tohle políčko <em>na plánu není.</em></h1>' +
                        '<p class="pincl-404__lead">Stránka, kterou hledáš, neexistuje nebo se přesunula. Zkus hru najít, nebo začni znovu od startu.</p>' +
                        '<form class="pincl-404__search" action="/action/ProductSearch/prepareString/" method="' + ((headerForm && headerForm.getAttribute("method")) || "get") + '" role="search">' +
                            (lang ? '<input type="hidden" name="language" value="' + lang.value + '">' : '') +
                            '<input class="pincl-404__input" type="search" name="string" placeholder="Jakou hru hledáš?" aria-label="Jakou hru hledáš?" required>' +
                            '<button class="pincl-404__roll" type="submit">Hodit znovu</button>' +
                        '</form>' +
                        '<div class="pincl-404__actions">' +
                            '<a class="pincl-404__home" href="/">Na start ' + arrow + '</a>' +
                            pinclSays("veteran", "Za mých časů se odkazy nerozbíjely.", "pincl-says--404vet") +
                        '</div>' +
                    '</div>' +
                '</div>' +
            '</section>';

        main.insertAdjacentHTML("afterbegin", html);
        pinclSaysAnimate();

    }

    /* PINČL – POPIS PRODUKTU (šablona z administrace, #pincl-product-template)
       - [data-pincl-char="strateg"]           → pajdulák dané postavy
         + data-pincl-say="…"                  → s bublinou
       - [data-pincl-add-this]                 → přidá do košíku tuhle hru (klikne na hlavní tlačítko)
       - [data-pincl-category] s href="#"      → odkaz do kategorie hry (poslední v drobečkové navigaci)
       - [data-pincl-tab="relatedFiles"]       → otevře záložku a doroluje k ní */
    function enhanceProductDescription() {
        /* postavičky z administrace (popisek hry i stránky jako obchodní podmínky):
           <span data-pincl-char="veteran" data-pincl-say="…">&nbsp;</span> */
        document.querySelectorAll("#pincl-product-template [data-pincl-char]:not(.is-ready), .pincl-page [data-pincl-char]:not(.is-ready)").forEach(function (el) {
            const key = el.getAttribute("data-pincl-char");
            if (!PINCL_CHARS[key]) return;
            const say = el.getAttribute("data-pincl-say");
            el.innerHTML = say ? pinclSays(key, escapeHtml(say), "pincl-says--pd") : pinclCharSvg(key);
            el.classList.add("is-ready");
        });
        const root = document.getElementById("pincl-product-template");
        if (!root) { pinclSaysAnimate(); return; }

        /* hodnocení BGG: <a class="pincl-pd-link" data-pincl-bgg="7.8" …> → malý kruh s číslem na začátku řádku
           (číslo se píše ručně, BGG API bez registrace nepustí; barva podle stupnice BGG) */
        root.querySelectorAll(".pincl-pd-link[data-pincl-bgg]:not(.has-bgg)").forEach(function (a) {
            const v = parseFloat(String(a.getAttribute("data-pincl-bgg")).replace(",", "."));
            if (!(v > 0 && v <= 10)) return;
            const c = v >= 8 ? "#186B40" : v >= 7 ? "#1D804C" : v >= 6 ? "#1978B3" : v >= 5 ? "#5369A2" : "#B2151F";
            a.classList.add("has-bgg");
            a.insertAdjacentHTML("afterbegin", '<span class="pincl-pd-bgg" style="--bgg:' + c + '" title="Hodnocení hráčů na BoardGameGeek">' +
                v.toFixed(1).replace(".", ",") + '</span>');
        });

        const crumbs = [...document.querySelectorAll(".breadcrumbs a[href], [itemprop='itemListElement'] a[href]")]
            .filter(function (a) { return a.pathname !== "/" && a.pathname !== location.pathname; });
        const cat = crumbs.length ? crumbs[crumbs.length - 1].getAttribute("href") : "";
        root.querySelectorAll("[data-pincl-category]").forEach(function (a) {
            if (cat && (a.getAttribute("href") || "#") === "#") a.setAttribute("href", cat);
        });

        if (!root.dataset.pinclReady) {
            root.dataset.pinclReady = "1";
            root.addEventListener("click", function (e) {
                const add = e.target.closest("[data-pincl-add-this]");
                if (add) {
                    e.preventDefault();
                    const btn = document.querySelector("#product-detail-form .add-to-cart-button");
                    if (btn) btn.click();
                    return;
                }
                const tabLink = e.target.closest("[data-pincl-tab]");
                if (tabLink) {
                    const id = tabLink.getAttribute("data-pincl-tab");
                    /* Shoptet záložky, které se nevejdou, přesouvá do skrytého menu „další“
                       (ul.hidden-links) – hledáme proto odkaz kdekoli, viditelný má přednost. */
                    const tabs = [...document.querySelectorAll('a.shp-tab-link[href="#' + id + '"], #p-detail-tabs a[href="#' + id + '"]')];
                    const tab = tabs.find(function (a) { return a.offsetParent; }) || tabs[0];
                    if (!tab) return;
                    e.preventDefault();
                    tab.click();
                    const target = tab.closest(".shp-tabs-row") || document.getElementById("p-detail-tabs") || tab;
                    window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 120, behavior: "smooth" });
                }
            });
        }
        pinclSaysAnimate();
    }

    /* Postavy se objeví, až k nim návštěvník doroluje (Prcek vyskočí,
       Nerd vykoukne, Nováček poskočí). Bez podpory nebo s omezeným
       pohybem jsou vidět rovnou. */
    function pinclSaysAnimate() {
        if (!("IntersectionObserver" in window)) return;
        if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        if (!window.pinclSaysObserver) {
            window.pinclSaysObserver = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (!entry.isIntersecting) return;
                    entry.target.classList.add("is-in");
                    window.pinclSaysObserver.unobserve(entry.target);
                });
            }, { threshold: 0.9, rootMargin: "0px 0px -60px 0px" });
        }
        document.querySelectorAll(".pincl-says:not(.pincl-says--anim)").forEach(function (el) {
            el.classList.add("pincl-says--anim");
            window.pinclSaysObserver.observe(el);
        });
    }

    function addBenefitBuddies() {
        const items = document.querySelectorAll(".benefitBanner .benefitBanner__item");
        if (!items.length) return;

        const buddies = [
            ["#E8584A", "#B83E33", "dice"],
            ["#FFBB00", "#D39A00", "parcel"],
            ["#149DA8", "#0F7E86", "bubble"],
            ["#2E8FD0", "#1F6FA6", "gift"]
        ];

        items.forEach(function (item, i) {
            const picture = item.querySelector(".benefitBanner__picture");
            if (!picture || picture.querySelector(".pincl-buddy") || !buddies[i]) return;
            picture.classList.add("has-pincl-buddy");
            picture.insertAdjacentHTML("afterbegin", pinclBuddySvg(buddies[i][0], buddies[i][1], buddies[i][2]));
        });
    }


    /* PINČL – PINČLÍCI V DLAŽDICÍCH HERO
       Zjednodušené figurky (jako v krátkém popisku produktu) ukazují
       situaci: 1. večer ve dvou, 2. návštěva, 3. rodina, 4. zavařený mozek.
       Pořadí = pořadí dlaždic v HTML hero. Vzhled v pincl.css (PINČLÍCI V HERO). */
    function pinclFig(x, s, color) {
        const y = 46 * (1 - s);
        return (
            '<g class="pincl-fig"><g transform="translate(' + x + ' ' + y.toFixed(1) + ') scale(' + s + ')">' +
                '<ellipse class="pincl-fig__foot" cx="14" cy="43.5" rx="4.5" ry="2.6"/>' +
                '<ellipse class="pincl-fig__foot" cx="28" cy="43.5" rx="4.5" ry="2.6"/>' +
                '<rect class="pincl-fig__b" x="8" y="17" width="26" height="25" rx="11" fill="' + color + '"/>' +
                '<circle class="pincl-fig__b" cx="21" cy="10" r="10" fill="' + color + '"/>' +
            '</g></g>'
        );
    }

    function addHeroPickFigures() {
        const tiles = document.querySelectorAll(".pincl-hero__picks a");
        if (!tiles.length) return;

        const P = "#149DA8", Y = "#F2B705", T = "#DD6A3A", R = "#D14B4B";
        const heart = '<path class="pincl-fig__extra" d="M36 -1.5c-1.6-2.6-5.8-1.6-5.2 1.6.4 2 2.8 3.4 5.2 5.2 2.4-1.8 4.8-3.2 5.2-5.2.6-3.2-3.6-4.2-5.2-1.6z" fill="' + R + '"/>';
        const steam =
            '<path class="pincl-fig__steam" d="M14 -2q-3-3 0-6t0-6"/>' +
            '<path class="pincl-fig__steam" d="M21 -3q-3-3 0-6t0-6"/>' +
            '<path class="pincl-fig__steam" d="M28 -2q-3-3 0-6t0-6"/>';
        const groups = [
            { w: 72, html: pinclFig(0, 1, R) + pinclFig(30, 1, P) + heart },
            { w: 116, html: pinclFig(0, 0.85, P) + pinclFig(26, 0.85, Y) + pinclFig(52, 0.85, T) + pinclFig(78, 0.85, R) },
            { w: 120, html: pinclFig(0, 1, P) + pinclFig(36, 0.62, Y) + pinclFig(57, 0.62, T) + pinclFig(80, 1, R) },
            { w: 42, html: pinclFig(0, 1, P) + steam }
        ];

        tiles.forEach(function (a, i) {
            const box = a.querySelector("span");
            if (!box || box.querySelector(".pincl-pick-figs") || !groups[i]) return;
            box.insertAdjacentHTML(
                "afterbegin",
                '<svg class="pincl-pick-figs" viewBox="0 -16 ' + groups[i].w + ' 64" style="aspect-ratio:' + groups[i].w + ' / 64" aria-hidden="true">' +
                    groups[i].html +
                '</svg>'
            );
        });
    }


    /* PINČL – ROSTOUCÍ PINČLÍCI U VĚKOVÝCH ODZNÁČKŮ
       Vedle kolečka s věkem stojí zjednodušená figurka, která roste
       s věkem (3+ malinká … 18+ velká). Barva podle kolečka.
       Vzhled v pincl.css (PINČLÍCI U VĚKU). */
    function addAgeFigures() {
        const cards = document.querySelectorAll("#pincl-age-picker .pincl-age-card");
        if (!cards.length) return;
        const map = {
            three: [26, "#F2B705"], five: [32, "#69B578"], seven: [38, "#149DA8"],
            ten: [44, "#149DA8"], twelve: [50, "#149DA8"], eighteen: [56, "#D14B4B"]
        };
        cards.forEach(function (card) {
            const content = card.querySelector(".pincl-age-content");
            if (!content || content.querySelector(".pincl-age-fig")) return;
            const key = Object.keys(map).find(function (k) {
                return card.classList.contains("pincl-age-card--" + k);
            });
            if (!key) return;
            const h = map[key][0], c = map[key][1];
            content.insertAdjacentHTML(
                "afterbegin",
                '<svg class="pincl-age-fig" viewBox="0 0 42 47" style="height:' + h + 'px;width:' + (h * 42 / 47).toFixed(1) + 'px;top:' + (31 - h) + 'px" aria-hidden="true">' +
                    '<g class="pincl-age-fig__in">' +
                        '<rect x="8" y="17" width="26" height="26" rx="11" fill="' + c + '"/>' +
                        '<circle cx="21" cy="10" r="10" fill="' + c + '"/>' +
                    '</g>' +
                '</svg>'
            );
        });
    }

    /* PINČL – MÁVAJÍCÍ PANĎULÁK V PATIČCE U KONTAKTU
       Stojí vedle tlačítka „Kontaktní formulář“, občas zamává a řekne ahoj.
       Vzhled a pohyb v pincl.css (PANĎULÁK V PATIČCE). */
    function addFooterBuddy() {
        const head = document.querySelector("#footer .footer-item--contact .pageElement__heading");
        if (!head || head.querySelector(".pincl-footer-buddy")) return;
        head.insertAdjacentHTML(
            "beforeend",
            '<span class="pincl-footer-buddy" aria-hidden="true">' +
                '<span class="pincl-footer-buddy__hi">ahoj!</span>' +
                pinclBuddySvg("#149DA8", "#0F7E86", "wave") +
            '</span>'
        );
    }


    /* PINČL – POŘADÍ A ŠÍŘKA BLOKŮ NA ÚVODCE
       Výběr podle věku vkládá jeho skript až před patičku (mimo obsah
       stránky), proto byl širší než ostatní bloky. Přesouvám ho do obsahu
       hned za Novinky – tím má stejnou šířku jako hero, Novinky a patička.
       Pinčlovna jde až pod něj. Pořadí: Novinky → výběr podle věku → Pinčlovna. */
    function arrangeHomeBlocks() {
        if (!document.body.classList.contains("type-index")) return;
        const novinky = document.querySelector(".products-block.homepage-products-2");
        const age = document.getElementById("pincl-age-picker");
        const club = document.getElementById("pincl-club");
        if (!novinky) return;

        if (age && age.previousElementSibling !== novinky) {
            novinky.insertAdjacentElement("afterend", age);
            const sw = age.querySelector(".swiper-container");
            if (sw && sw.swiper) sw.swiper.update();
            window.dispatchEvent(new Event("resize"));
        }
        if (club) {
            const before = age || novinky;
            if (club.previousElementSibling !== before) before.insertAdjacentElement("afterend", club);
        }
        const open = document.getElementById("pincl-open");
        if (open) {
            const before2 = club || age || novinky;
            if (open.previousElementSibling !== before2) before2.insertAdjacentElement("afterend", open);
        }
        const review = document.getElementById("pincl-review");
        if (review) {
            const before4 = open || club || age || novinky;
            if (review.previousElementSibling !== before4) before4.insertAdjacentElement("afterend", review);
        }
        const news = document.getElementById("pincl-news");
        if (news) {
            const blog = document.querySelector(".homepage-blog-wrapper");
            const before3 = blog || review || open || club || age || novinky;
            if (news.previousElementSibling !== before3) before3.insertAdjacentElement("afterend", news);
        }
    }


    /* PINČL – BANNER „HRAJEME OTEVŘENÝMI KARTAMI“ (proč nakoupit u nás)
       Pod Pinčlovnou. Vlevo notebook a telefon se stránkou hry Atol
       a ručně psané poznámky se šipkami, vpravo nadpis a text.
       Vzhled v pincl.css (OTEVŘENÉ KARTY).
       Obrázky: nejdřív ze Shoptetu (až je nahraješ do /user/documents/upload/image/),
       jinak z vývojové kopie na GitHubu. */
    function addOpenCardsBanner() {
        if (!document.body.classList.contains("type-index")) return;
        if (document.getElementById("pincl-open")) return;
        const novinky = document.querySelector(".products-block.homepage-products-2");
        if (!novinky) return;

        const live = "https://www.pincl.cz/user/documents/upload/image/";
        const dev = "https://sabinatorka.github.io/pincl/web/img/";
        const img = function (file, alt, w, h) {
            return '<img src="' + live + file + '" data-fallback="' + dev + file + '" alt="' + alt + '" loading="lazy" width="' + w + '" height="' + h + '">';
        };

        const html =
            '<section id="pincl-open" class="pincl-open" aria-labelledby="pincl-open-title">' +
                '<div class="pincl-open__text">' +
                    '<span class="pincl-open__pill">Proč PINČL</span>' +
                    '<h2 id="pincl-open-title" class="pincl-open__title">Hrajeme <em>otevřenými</em> kartami.</h2>' +
                    '<p class="pincl-open__lead">Než pošleš hru do košíku, chceme, aby tě nic nepřekvapilo. U&nbsp;každé hry najdeš vlastní popis, praktické info, tipy, videa i&nbsp;náš PINČL pohled.</p>' +
                '</div>' +
                '<div class="pincl-open__stage">' +
                    '<div class="pincl-open__laptop">' +
                        '<div class="pincl-open__screen">' + img("pincl-hra-ntb.jpg", "Stránka hry Atol na notebooku: počet hráčů, délka hry, věk a komu hra sedne", 800, 499) + '</div>' +
                        '<div class="pincl-open__base"></div>' +
                    '</div>' +
                    '<div class="pincl-open__phone">' + img("pincl-hra-mobil.jpg", "Stránka hry Atol na telefonu: videonávod a pravidla v PDF", 361, 781) + '</div>' +
                    '<svg class="pincl-open__arrows" viewBox="0 0 1000 660" aria-hidden="true">' +
                        /* hrot šipky se sám natočí podle směru čáry (orient=auto) */
                        '<defs><marker id="pincl-open-head" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="5" markerHeight="5" orient="auto" markerUnits="strokeWidth">' +
                            '<path d="M1.5 1.5 L10 6 L1.5 10.5" fill="none" stroke="#0F7E86" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>' +
                        '</marker></defs>' +
                        /* 1: od poznámky nahoře k parametrům hry */
                        '<path marker-end="url(#pincl-open-head)" d="M215 80 Q 205 140 238 196"/>' +
                        /* 2: od poznámky vpravo k videu v telefonu */
                        '<path marker-end="url(#pincl-open-head)" d="M935 172 Q 965 300 868 372"/>' +
                        /* 3: od poznámky vlevo dole ke „Sedne ti ke stolu?“ */
                        '<path marker-end="url(#pincl-open-head)" d="M95 588 Q 105 505 210 474"/>' +
                        /* 4: od poznámky dole k vlastním textům v kartách */
                        '<path marker-end="url(#pincl-open-head)" d="M540 588 Q 525 440 452 330"/>' +
                    '</svg>' +
                    '<span class="pincl-open__hand pincl-open__hand--1" aria-hidden="true">kolik hráčů, jak dlouho,<br>od kolika let</span>' +
                    '<span class="pincl-open__hand pincl-open__hand--2" aria-hidden="true">video<br>i pravidla<br>v PDF</span>' +
                    '<span class="pincl-open__hand pincl-open__hand--3" aria-hidden="true">komu hra sedne –<br>náš PINČL pohled</span>' +
                    '<span class="pincl-open__hand pincl-open__hand--4" aria-hidden="true">vlastní texty,<br>žádný katalog</span>' +
                '</div>' +
            '</section>';

        novinky.insertAdjacentHTML("afterend", html);
        document.querySelectorAll("#pincl-open img[data-fallback]").forEach(function (im) {
            im.addEventListener("error", function () {
                if (im.src !== im.dataset.fallback) im.src = im.dataset.fallback;
            });
        });
        arrangeHomeBlocks();
    }


    /* PINČL – ČLÁNKY Z PINČLOBLOGU NA ÚVODCE
       Shoptet dává do bloku „Nové články“ jen název a perex. Skript
       blok přestaví: pilulka PINČLOBLOG, nadpis „Z našeho herního doupěte“,
       odkaz na blog a karty s obrázkem, rubrikou, datem a dobou čtení.
       Obrázek, datum a délku textu si dočte ze stránky článku.
       Rubrika: napiš ji na začátek perexu do hranatých závorek,
       např. „[Recenze] Naše dojmy z Atolu…“ – zobrazí se jako štítek.
       Článek bez obrázku dostane petrolejovou dlaždici s pinčlíky.
       Vzhled v pincl.css (ČLÁNKY NA ÚVODCE). */
    function pinclBlogDate(iso) {
        const d = new Date(iso);
        if (isNaN(d)) return "";
        return d.getDate() + ". " + (d.getMonth() + 1) + ". " + d.getFullYear();
    }

    /* Rubriky článků a jejich barvy (štítek na obrázku). Rubriku napiš
       na začátek perexu do hranatých závorek, velikost písmen ani diakritika
       nehrají roli. Neznámá rubrika dostane bílý štítek s petrolejovým písmem.
         [Recenze]            petrolejová
         [Tipy a inspirace]   žlutá        (i [Tipy], [Inspirace])
         [Návod]              cihlová      (i [Návody], [Jak hrát], [Pravidla])
         [Pinčlovna]          červená      (i [Půjčovna])
         [Novinky]            zelená       (i [Novinka], [Novinky v e-shopu])
         [Pro rodiny]         modrá        (i [Pro děti], [Rodina])
         [Příběhy]            fialová      (i [Ze zákulisí], [Pinčl])
         [Akce]               růžová       (i [Soutěž], [Událost]) */
    function pinclBlogBadgeKey(text) {
        const t = text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
        const map = [
            ["recenze", /^recenz/],
            ["tipy", /^(tip|inspirac)/],
            ["navod", /^(navod|jak hrat|pravidl)/],
            ["pinclovna", /^(pinclovna|pujcovna)/],
            ["novinky", /^novink/],
            ["rodina", /^(pro rodin|pro deti|rodin)/],
            ["pribehy", /^(pribeh|ze zakulisi|pincl$)/],
            ["akce", /^(akce|soutez|udalost)/]
        ];
        for (let i = 0; i < map.length; i++) if (map[i][1].test(t)) return map[i][0];
        return "jine";
    }

    function enhanceHomeBlog() {
        if (!document.body.classList.contains("type-index")) return;
        const wrap = document.querySelector(".homepage-blog-wrapper");
        if (!wrap || wrap.dataset.pinclBlog) return;
        const list = wrap.querySelector(".news-wrapper");
        if (!list) return;
        wrap.dataset.pinclBlog = "1";
        wrap.classList.add("pincl-blog");

        const allLink = wrap.querySelector(".btn-secondary");
        const blogHref = (allLink && allLink.getAttribute("href")) || "/pincloblog-2/";
        const arrow = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

        list.insertAdjacentHTML(
            "beforebegin",
            '<div class="pincl-blog__head">' +
                '<div class="pincl-blog__titles">' +
                    '<span class="pincl-blog__pill">PinčloBLOG</span>' +
                    '<h2 class="pincl-blog__title">Z našeho <em>herního doupěte</em></h2>' +
                    '<p class="pincl-blog__sub">Tipy, recenze, návody a příběhy ze světa deskovek.</p>' +
                '</div>' +
                '<a class="pincl-blog__all" href="' + blogHref + '">Přejít na PinčloBLOG ' + arrow + '</a>' +
            '</div>'
        );

        const placeholder =
            '<svg class="pincl-blog-card__ph" viewBox="0 -16 120 64" aria-hidden="true">' +
                pinclFig(0, 1, "#149DA8") + pinclFig(36, 0.62, "#F2B705") + pinclFig(57, 0.62, "#DD6A3A") + pinclFig(80, 1, "#D14B4B") +
            '</svg>';

        list.querySelectorAll(".news-item").forEach(function (item) {
            const a = item.querySelector("a[href]");
            if (!a) return;
            const href = a.getAttribute("href");
            const titleEl = item.querySelector(".title");
            const descEl = item.querySelector(".description");
            const title = titleEl ? titleEl.textContent.trim() : a.getAttribute("title") || "";
            let perex = descEl ? descEl.textContent.trim().replace(/\s+/g, " ") : "";
            let badge = "";
            const m = perex.match(/^\[([^\]]{1,30})\]\s*/);
            if (m) { badge = m[1]; perex = perex.slice(m[0].length); }

            const card = document.createElement("a");
            card.className = "pincl-blog-card";
            card.href = href;
            card.innerHTML =
                '<span class="pincl-blog-card__img">' + placeholder +
                    (badge ? '<span class="pincl-blog-card__badge pincl-blog-card__badge--' + pinclBlogBadgeKey(badge) + '">' + badge.replace(/</g, "&lt;") + '</span>' : '') +
                '</span>' +
                '<span class="pincl-blog-card__body">' +
                    '<span class="pincl-blog-card__title"></span>' +
                    (perex ? '<span class="pincl-blog-card__perex"></span>' : '') +
                    '<span class="pincl-blog-card__meta"></span>' +
                '</span>';
            card.querySelector(".pincl-blog-card__title").textContent = title;
            if (perex) card.querySelector(".pincl-blog-card__perex").textContent = perex;
            item.innerHTML = "";
            item.appendChild(card);

            fetch(href, { credentials: "same-origin" })
                .then(function (r) { return r.ok ? r.text() : ""; })
                .then(function (html) {
                    if (!html) return;
                    const doc = new DOMParser().parseFromString(html, "text/html");
                    const det = doc.querySelector(".news-item-detail");
                    const pub = doc.querySelector('[itemprop="datePublished"]');
                    const og = doc.querySelector('meta[property="og:image"]');
                    let img = og && og.content && og.content.indexOf("/user/logos/") === -1 ? og.content : "";
                    if (!img && det) {
                        const first = det.querySelector(".text img");
                        if (first) img = first.getAttribute("src");
                    }
                    const words = det ? (det.querySelector(".text") || det).textContent.trim().split(/\s+/).length : 0;
                    const mins = Math.max(1, Math.round(words / 200));
                    const meta = [pub ? pinclBlogDate(pub.getAttribute("content")) : "", mins + " min čtení"].filter(Boolean).join(" · ");
                    card.querySelector(".pincl-blog-card__meta").textContent = meta;
                    if (img) {
                        const box = card.querySelector(".pincl-blog-card__img");
                        const im = new Image();
                        im.alt = "";
                        im.loading = "lazy";
                        im.src = img;
                        im.onload = function () {
                            const ph = box.querySelector(".pincl-blog-card__ph");
                            if (ph) ph.remove();
                            box.classList.add("has-img");
                        };
                        box.insertBefore(im, box.firstChild);
                    }
                })
                .catch(function () {});
        });
    }


    /* PINČL – NEWSLETTER „HERNÍ SIGNÁL DO SCHRÁNKY“ (zatím jen maketa)
       Banner pod články. Formulář NIC NEODESÍLÁ ani neukládá – po kliknutí
       jen ukáže hlášku, že newsletter chystáme. Až bude vyřešené odesílání,
       napojí se sem skutečný formulář.
       ILUSTRACE: vlož plnou adresu obrázku do PINCL_NEWS_IMG (např.
       "https://www.pincl.cz/user/documents/upload/image/newsletter.png").
       Dokud je prázdná, je na jejím místě kreslená planetka.
       Vzhled v pincl.css (NEWSLETTER). */
    const PINCL_NEWS_IMG = "";

    function addNewsletterBanner() {
        if (!document.body.classList.contains("type-index")) return;
        if (document.getElementById("pincl-news")) return;
        const novinky = document.querySelector(".products-block.homepage-products-2");
        if (!novinky) return;

        const art = PINCL_NEWS_IMG
            ? '<img src="' + PINCL_NEWS_IMG + '" alt="" loading="lazy">'
            : '<svg class="pincl-news__planet" viewBox="0 0 160 160" aria-hidden="true">' +
                  '<circle cx="80" cy="82" r="46" fill="#F2B705"/>' +
                  '<circle cx="66" cy="66" r="9" fill="#FFD35C" opacity=".7"/><circle cx="96" cy="98" r="6" fill="#D39A00" opacity=".6"/><circle cx="62" cy="104" r="4" fill="#D39A00" opacity=".6"/>' +
                  '<ellipse cx="80" cy="84" rx="76" ry="17" fill="none" stroke="#5BE3EE" stroke-width="5" transform="rotate(-16 80 84)"/>' +
                  '<path d="M33 66 a47 47 0 0 1 94 0" fill="#F2B705" transform="rotate(-16 80 84)" opacity="0"/>' +
              '</svg>';
        const arrow = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

        const html =
            '<section id="pincl-news" class="pincl-news" aria-labelledby="pincl-news-title">' +
                '<div class="pincl-news__art' + (PINCL_NEWS_IMG ? ' has-img' : '') + '">' + art + '</div>' +
                '<div class="pincl-news__body">' +
                    '<span class="pincl-news__pill">Newsletter</span>' +
                    '<h2 id="pincl-news-title" class="pincl-news__title">Herní signál <em>do schránky.</em></h2>' +
                    '<p class="pincl-news__lead">Novinky, tipy a hry, které stojí za rozbalení. Žádný spam, jen to nejlepší ze světa PINČLa.</p>' +
                    '<form class="pincl-news__form" novalidate>' +
                        '<input id="pincl-news-email" class="pincl-news__input" type="email" placeholder="Tvůj e-mail" aria-label="Tvůj e-mail" autocomplete="email">' +
                        '<button class="pincl-news__btn" type="submit">Chci herní signál ' + arrow + '</button>' +
                    '</form>' +
                    '<p class="pincl-news__msg" role="status" hidden>Díky za zájem! Newsletter teprve chystáme, zatím se přihlásit nedá. Brzy ho spustíme.</p>' +
                '</div>' +
                '<div class="pincl-news__note" aria-hidden="true">' +
                    '<svg class="pincl-news__plane" viewBox="0 0 120 70"><path class="pincl-news__trail" d="M4 60 C 30 66, 50 40, 76 30"/><path class="pincl-news__ship" d="M84 20 L116 8 L102 40 L94 30 Z M94 30 L116 8"/></svg>' +
                    '<span>Méně šumu,<br>více her.</span>' +
                '</div>' +
            '</section>';

        novinky.insertAdjacentHTML("afterend", html);
        const form = document.querySelector("#pincl-news .pincl-news__form");
        if (form) {
            form.addEventListener("submit", function (e) {
                e.preventDefault();
                const msg = document.querySelector("#pincl-news .pincl-news__msg");
                if (msg) msg.hidden = false;
            });
        }
        arrangeHomeBlocks();
    }


    /* PINČL – BANNER „JAK SE TI U NÁS HRÁLO?“ (prosba o recenzi)
       Pod „Hrajeme otevřenými kartami“, nad blogem. Vlevo text a tlačítko,
       vpravo fotka (zaoblená vlnkou). Vzhled v pincl.css (RECENZE).
       PINCL_REVIEW_URL = kam vede tlačítko „Přidat recenzi“.
       Fotka: nejdřív ze Shoptetu (/user/documents/upload/image/pincl-recenze.jpg),
       jinak z vývojové kopie na GitHubu. */
    const PINCL_REVIEW_URL = "/hodnoceni-obchodu/";

    function addReviewBanner() {
        if (!document.body.classList.contains("type-index")) return;
        if (document.getElementById("pincl-review")) return;
        const novinky = document.querySelector(".products-block.homepage-products-2");
        if (!novinky) return;

        const live = "https://www.pincl.cz/user/documents/upload/image/";
        const dev = "https://sabinatorka.github.io/pincl/web/img/";
        const file = "pincl-recenze.jpg";
        const star = '<path d="M0 -9 L2.6 -3.4 L8.6 -2.8 L4.1 1.3 L5.4 7.3 L0 4.2 L-5.4 7.3 L-4.1 1.3 L-8.6 -2.8 L-2.6 -3.4 Z"/>';
        const stars = [30, 60, 90, 120, 150].map(function (x) {
            return '<g transform="translate(' + x + ' 34)">' + star + '</g>';
        }).join("");
        const arrow = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16M14 6l6 6-6 6"/></svg>';

        const html =
            '<section id="pincl-review" class="pincl-review" aria-labelledby="pincl-review-title">' +
                '<div class="pincl-review__text">' +
                    '<svg class="pincl-review__spark" viewBox="0 0 60 60" aria-hidden="true"><path d="M30 6 L36 24 M12 22 L30 34 M6 46 L26 46"/></svg>' +
                    '<svg class="pincl-review__stars" viewBox="0 0 180 76" aria-hidden="true">' +
                        '<path class="pincl-review__bubble" d="M22 4 H158 A18 18 0 0 1 176 22 V46 A18 18 0 0 1 158 64 H150 L156 74 L138 64 H22 A18 18 0 0 1 4 46 V22 A18 18 0 0 1 22 4 Z"/>' +
                        '<g class="pincl-review__star">' + stars + '</g>' +
                    '</svg>' +
                    '<span class="pincl-review__pill">Recenze</span>' +
                    '<h2 id="pincl-review-title" class="pincl-review__title">Jak se ti u nás <em>hrálo</em>?</h2>' +
                    '<p class="pincl-review__sub"><span>Pomoz nám rozbalit první dojmy.</span></p>' +
                    '<p class="pincl-review__lead">Jsme nový e-shop a každá recenze nám pomůže růst i ukázat dalším hráčům, že PINČL stojí za rozehrání. Napiš, jak se ti nakupovalo nebo co tě potěšilo.</p>' +
                    '<div class="pincl-review__actions">' +
                        '<a class="pincl-review__btn" href="' + PINCL_REVIEW_URL + '">Přidat recenzi ' + arrow + '</a>' +
                        '<div class="pincl-review__quick">' +
                            '<svg class="pincl-review__watch" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="23" r="13"/><path d="M20 23 V15 M16 5 H24 M20 5 V10 M31 11 L33.5 8.5"/></svg>' +
                            '<p><strong>Zabere to jen chvilku</strong>Tvoje slova pomůžou dalším hráčům vybrat správně.</p>' +
                        '</div>' +
                    '</div>' +
                    '<svg class="pincl-review__trail" viewBox="0 0 260 150" aria-hidden="true">' +
                        '<path class="pincl-review__dash" d="M4 6 C 34 30, 10 70, 30 100 S 110 150, 150 118 S 220 96, 256 120"/>' +
                        '<g class="pincl-review__dice" transform="translate(52 96) rotate(-12)">' +
                            '<path d="M0 12 L24 0 L48 12 L48 40 L24 52 L0 40 Z M0 12 L24 24 L48 12 M24 24 V52"/>' +
                            '<circle cx="24" cy="12" r="3"/><circle cx="9" cy="24" r="2.6"/><circle cx="15" cy="38" r="2.6"/><circle cx="33" cy="26" r="2.6"/><circle cx="39" cy="32" r="2.6"/><circle cx="33" cy="40" r="2.6"/><circle cx="39" cy="46" r="2.6"/>' +
                        '</g>' +
                    '</svg>' +
                '</div>' +
                '<div class="pincl-review__photo">' +
                    '<img src="' + live + file + '" data-fallback="' + dev + file + '" alt="Hráči se smějí u deskové hry v herně PINČL" loading="lazy" width="877" height="632">' +
                    /* překryv přesně ve velikosti fotky – Srdcař zakryje zapečenou ukázkovou recenzi */
                    '<div class="pincl-review__over" aria-hidden="true"><div class="pincl-review__say">' +
                        '<span class="pincl-review__say-fig">' + pinclCharSvg("srdcar") + '</span>' +
                        '<span class="pincl-review__say-text">Díky, že hraješ s&nbsp;námi!</span>' +
                    '</div></div>' +
                '</div>' +
                '<svg class="pincl-review__meeple" viewBox="0 0 64 64" aria-hidden="true"><path d="M32 4 C40 4 44 10 44 16 C44 20 42 22 40 24 C48 25 60 28 60 34 C60 38 54 38 48 37 L50 58 C50 60 48 61 46 61 H38 L32 50 L26 61 H18 C16 61 14 60 14 58 L16 37 C10 38 4 38 4 34 C4 28 16 25 24 24 C22 22 20 20 20 16 C20 10 24 4 32 4 Z"/></svg>' +
            '</section>';

        novinky.insertAdjacentHTML("afterend", html);
        document.querySelectorAll("#pincl-review img[data-fallback]").forEach(function (im) {
            im.addEventListener("error", function () {
                if (im.src !== im.dataset.fallback) im.src = im.dataset.fallback;
            });
        });
        arrangeHomeBlocks();
    }


    /* PINČL – PATIČKA
       - nadpis „Co bys měl vědět“ → PINCL_FOOTER_INFO_TITLE (jde změnit
         i v administraci; pak tuhle konstantu nastav na "")
       - nový sloupec „Sleduj nás“: odkazy bere z ikonek sociálních sítí,
         které Shoptet vypisuje do kontaktu (vyplníš je v administraci
         v kontaktních údajích). Dokud tam nic není, ukáže zástupné ikonky.
       - kontakt: věta o odpovědi (na zkoušku)
       - řádek „Platby a doprava“ se zástupnými štítky (doplní se loga)
       - spodní lišta: copyright, motto ručním písmem, Shoptet
       Vzhled v pincl.css (PATIČKA). */
    const PINCL_FOOTER_INFO_TITLE = "";
    const PINCL_FOOTER_REPLY = "";

    function pinclSocialIcon(kind) {
        const icons = {
            instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r="1.1" fill="currentColor" stroke="none"/>',
            facebook: '<path d="M14.5 8H17V4.5h-2.5C11.9 4.5 10.5 6 10.5 8.6V11H8v3.5h2.5V21H14v-6.5h2.6l.5-3.5H14V8.9c0-.6.2-.9.5-.9z" fill="currentColor" stroke="none"/>',
            youtube: '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10.3 9.4v5.2l4.6-2.6z" fill="currentColor" stroke="none"/>',
            tiktok: '<path d="M13.5 3.5v11a3.5 3.5 0 1 1-3.5-3.5"/><path d="M13.5 3.5c.6 2.6 2.3 4.1 4.8 4.4"/>'
        };
        return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (icons[kind] || icons.instagram) + '</svg>';
    }

    /* PINČL – HLAVIČKA: ÚČET A KOŠÍK V KOLEČKÁCH
       Účet má plného pajduláka s obličejem, košík obrysovou ikonu, obojí
       ve stejném kolečku. Na mobilu má kolečko i tlačítko menu.
       Vzhled v pincl.css (HLAVIČKA – KOLEČKA). */
    const PINCL_ACC_SVG =
        '<svg class="pincl-hb-paj" viewBox="0 0 30 30" aria-hidden="true">' +
            '<path d="M10 17C9 21 8.5 24 7.5 26Q7 28 10 28H20Q23 28 22.5 26C21.5 24 21 21 20 17Z" fill="#149DA8"/>' +
            '<circle cx="15" cy="11" r="8" fill="#149DA8"/>' +
            '<ellipse cx="12" cy="11.5" rx="1.8" ry="2.3" fill="#1E1E1E"/><ellipse cx="18" cy="11.5" rx="1.8" ry="2.3" fill="#1E1E1E"/>' +
            '<circle cx="12.6" cy="10.6" r=".7" fill="#fff"/><circle cx="18.6" cy="10.6" r=".7" fill="#fff"/>' +
            '<path d="M13.4 14.6q1.6 1.4 3.2 0" stroke="#1E1E1E" stroke-width="1.1" fill="none" stroke-linecap="round"/>' +
        '</svg>';
    /* Plný košík, ať má stejnou „váhu“ jako plný pinčlík */
    const PINCL_CART_SVG =
        '<svg class="pincl-hb-cartsvg" viewBox="0 0 24 24" aria-hidden="true">' +
            '<path d="M2.5 3.5h2.6l.6 2.5H21l-2.2 7.6a1.4 1.4 0 0 1-1.35 1H8.6a1.4 1.4 0 0 1-1.36-1.07Z" fill="#149DA8"/>' +
            '<path d="M2.5 3.5h2.6" stroke="#149DA8" stroke-width="2.2" stroke-linecap="round"/>' +
            '<circle cx="9" cy="19" r="2" fill="#149DA8"/><circle cx="17" cy="19" r="2" fill="#149DA8"/>' +
        '</svg>';
    const PINCL_MENU_SVG =
        '<svg class="pincl-hb-open" viewBox="0 0 24 24" fill="none" stroke="#149DA8" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M5 7h14M5 12h14M5 17h14"/></svg>' +
        '<svg class="pincl-hb-close" viewBox="0 0 24 24" fill="none" stroke="#149DA8" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

    function pinclAddIco(el, cls, svg) {
        if (!el || el.querySelector(":scope > .pincl-hb-ico")) return;
        el.classList.add("pincl-hb");
        el.insertAdjacentHTML("afterbegin", '<span class="pincl-hb-ico ' + cls + '" aria-hidden="true">' + svg + '</span>');
    }

    function enhanceHeader() {
        const header = document.querySelector("#header");
        if (!header) return;

        document.querySelectorAll(
            '#header .navigation-buttons [data-target="login"], #header .navigation-buttons a.top-nav-button-account, .responsive-tools > a[data-target="login"]'
        ).forEach(function (el) { pinclAddIco(el, "pincl-hb-ico--acc", PINCL_ACC_SVG); });

        document.querySelectorAll("#header .click-cart > a.cart-count, .responsive-tools .click-cart > a.cart-count").forEach(function (el) {
            pinclAddIco(el, "pincl-hb-ico--cart", PINCL_CART_SVG);
        });

        document.querySelectorAll('.responsive-tools > a[data-target="navigation"]').forEach(function (el) {
            pinclAddIco(el, "pincl-hb-ico--menu", PINCL_MENU_SVG);
        });
    }


    function enhanceFooter() {
        const footer = document.getElementById("footer");
        if (!footer || footer.dataset.pinclFooter) return;
        const contact = footer.querySelector(".footer-item--contact");
        const bottom = footer.querySelector(".footer-bottom");
        if (!contact || !bottom) return;
        footer.dataset.pinclFooter = "1";
        footer.classList.add("pincl-footer");

        const infoTitle = footer.querySelector(".custom-footer__articles .pageElement__heading span");
        if (infoTitle && PINCL_FOOTER_INFO_TITLE) infoTitle.textContent = PINCL_FOOTER_INFO_TITLE;

        /* Kontakt: věta o odpovědi pod e-mail */
        const mailList = contact.querySelector(".contact-box > ul");
        if (mailList && PINCL_FOOTER_REPLY) {
            mailList.insertAdjacentHTML("afterend", '<p class="pincl-footer-reply">' + PINCL_FOOTER_REPLY + '</p>');
        }

        /* Sociální sítě */
        const order = ["instagram", "facebook", "youtube", "tiktok"];
        const names = { instagram: "Instagram", facebook: "Facebook", youtube: "YouTube", tiktok: "TikTok" };
        const found = {};
        contact.querySelectorAll(".contact-box-icon-list a[href]").forEach(function (a) {
            const h = a.getAttribute("href");
            order.forEach(function (k) { if (h.indexOf(k) !== -1) found[k] = h; });
        });
        const real = Object.keys(found).length > 0;
        const links = (real ? order.filter(function (k) { return found[k]; }) : order).map(function (k) {
            return real
                ? '<a class="pincl-social" href="' + found[k] + '" target="_blank" rel="noopener" aria-label="' + names[k] + '">' + pinclSocialIcon(k) + '</a>'
                : '<span class="pincl-social is-placeholder" title="' + names[k] + ' – odkaz doplníme">' + pinclSocialIcon(k) + '</span>';
        }).join("");
        contact.insertAdjacentHTML(
            "afterend",
            '<div class="footer-item pincl-footer-social">' +
                '<h3 class="pageElement__heading"><span>Sleduj nás</span></h3>' +
                '<div class="pincl-footer-social__icons">' + links + '</div>' +
            '</div>'
        );

        /* Platby a doprava – zatím jen naznačené */
        const chip = function (icon, label) {
            return '<span class="pincl-pay-chip">' +
                '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icon + '</svg>' +
                label + '</span>';
        };
        bottom.insertAdjacentHTML(
            "beforebegin",
            '<div class="container pincl-footer-pay">' +
                '<span class="pincl-footer-pay__label">Platby a doprava</span>' +
                chip('<rect x="2.5" y="5.5" width="19" height="13" rx="2.5"/><path d="M2.5 10h19"/>', "logo platby") +
                chip('<rect x="2.5" y="5.5" width="19" height="13" rx="2.5"/><path d="M2.5 10h19"/>', "logo platby") +
                chip('<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17" cy="17.5" r="1.6"/>', "logo dopravce") +
                chip('<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17" cy="17.5" r="1.6"/>', "logo dopravce") +
            '</div>'
        );

        /* Spodní lišta: motto ručním písmem */
        bottom.insertAdjacentHTML("beforeend", '<span class="pincl-footer-motto">Tvůj první tah k dobré hře.</span>');
    }


    /* PINČL – SPOLEČNÉ SPUŠTĚNÍ ÚPRAV */
    /* Okna přihlášení a košíku: vždy přímo pod ikonou, i když je hlavička přilepená po scrollu.
       Šablona je dává 130 px od vrchu stránky, takže po scrollu zalezla pod lištu. */
    function pinclPlacePopups() {
        if (window.innerWidth < 768 || document.body.classList.contains("mobile")) return;
        [
            [".popup-widget.login-widget", '#header .navigation-buttons [data-target="login"]'],
            [".popup-widget.cart-widget", "#header .click-cart > a.cart-count"]
        ].forEach(function (pair) {
            const pop = document.querySelector(pair[0]);
            const trigger = document.querySelector(pair[1]);
            if (!pop || !trigger) return;
            const r = trigger.getBoundingClientRect();
            if (!r.width) return;
            const top = Math.max(8, Math.round(r.bottom + 10)) + "px";
            const right = Math.max(8, Math.round(document.documentElement.clientWidth - r.right)) + "px";
            if (pop.style.getPropertyValue("--pincl-pop-top") !== top) pop.style.setProperty("--pincl-pop-top", top);
            if (pop.style.getPropertyValue("--pincl-pop-right") !== right) pop.style.setProperty("--pincl-pop-right", right);
        });
    }
    if (!window.pinclPopupsBound) {
        window.pinclPopupsBound = true;
        let pinclPopRaf = 0;
        const schedule = function () {
            if (pinclPopRaf) return;
            pinclPopRaf = requestAnimationFrame(function () { pinclPopRaf = 0; pinclPlacePopups(); });
        };
        window.addEventListener("scroll", schedule, { passive: true });
        window.addEventListener("resize", schedule);
        document.addEventListener("mouseover", function (e) {
            if (e.target.closest && e.target.closest("#header .navigation-buttons")) pinclPlacePopups();
        });
        document.addEventListener("click", function (e) {
            if (e.target.closest && e.target.closest("#header .navigation-buttons")) pinclPlacePopups();
        }, true);
    }

    /* PINČL – FILTR V KATEGORIÍCH (varianta 1 „jemná mřížka“)
       Kratší názvy sekcí, žlutý počet zaškrtnutých voleb, čísla jako dlaždice,
       náročnost s pajduláky. Funkce filtru zůstávají Shoptetu. */
    const PINCL_FILTER_NAMES = {
        "Podle dostupnosti": "Dostupnost",
        "Značky": "Značka"
    };
    /* Stejné názvy a vzhled jako karta náročnosti na stránce hry */
    const PINCL_DIFF_NAMES = { "1": "Brnkačka", "2": "Pohodová výzva", "3": "Strategická jízda", "4": "Herní výprava" };
    /* Hlavní filtry v liště (varianta C); ostatní jsou pod „Další“ */
    const PINCL_FILTER_MAIN = [".slider-wrapper", ".filter-section-parametric-id-40", ".filter-section-parametric-id-22", ".filter-section-parametric-id-25", ".filter-section-parametric-id-34"];
    const PINCL_SLIDERS_SVG = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>';
    function pinclLabelValue(label) {
        const diff = label.querySelector(".pincl-diff-name");
        if (diff) return diff.textContent;
        return [...label.childNodes].filter(function (n) { return n.nodeType === 3; }).map(function (n) { return n.textContent; }).join("").trim();
    }
    function enhanceFilters() {
        const host = document.querySelector("#category-filter-hover");
        if (!host) return;
        document.querySelectorAll("#filters .filter-section > h4 > span:first-child, #filters .slider-wrapper > h4 > span:first-child").forEach(function (span) {
            const t = span.textContent.trim();
            if (PINCL_FILTER_NAMES[t]) { span.setAttribute("title", t); span.textContent = PINCL_FILTER_NAMES[t]; }
        });
        /* náročnost: číslo + 4 tečky + název, počet her vpravo */
        host.querySelectorAll(".filter-section-parametric-id-34 label.advanced-parameter").forEach(function (label) {
            if (label.querySelector(".pincl-diff")) return;
            const input = document.getElementById(label.getAttribute("for"));
            const v = input ? input.value : "";
            if (!PINCL_DIFF_NAMES[v]) return;
            const sr = label.querySelector(".sr-only");
            const m = sr ? sr.textContent.match(/\((\d+)\)/) : null;
            label.classList.add("pincl-diff-label");
            label.insertAdjacentHTML("beforeend",
                '<span class="pincl-diff"><strong class="pincl-diff-num">' + v + '</strong>' +
                '<span class="pincl-diff-dots pincl-diff-dots-' + v + '" aria-hidden="true"></span>' +
                '<span class="pincl-diff-name">' + PINCL_DIFF_NAMES[v] + "</span>" +
                (m ? '<span class="filter-count">' + m[1] + "</span>" : "") + "</span>");
        });
        /* hlavní / další filtry */
        let first = true;
        host.querySelectorAll(":scope > .filter-section, :scope > .slider-wrapper").forEach(function (sec) {
            if (sec.classList.contains("filter-section-button") || sec.classList.contains("filter-section-count")) return;
            const main = PINCL_FILTER_MAIN.some(function (sel) { return sec.matches(sel); });
            sec.classList.toggle("pincl-f-main", main);
            sec.classList.toggle("pincl-f-more", !main);
            sec.classList.toggle("pincl-f-first", main && first);
            if (main) first = false;
        });
        /* vybrané hodnoty u názvu filtru */
        let moreChecked = 0;
        document.querySelectorAll("#filters .filter-section").forEach(function (sec) {
            const h4 = sec.querySelector(":scope > h4");
            if (!h4) return;
            const checked = [...sec.querySelectorAll('input[type="checkbox"]:checked')];
            if (sec.classList.contains("pincl-f-more")) moreChecked += checked.length;
            let text = "";
            if (checked.length) {
                const vals = checked.map(function (i) { const l = sec.querySelector('label[for="' + CSS.escape(i.id) + '"]'); return l ? pinclLabelValue(l) : ""; }).filter(Boolean);
                text = vals.length && vals.length <= 2 && vals.join(", ").length <= 20 ? vals.join(", ") : String(checked.length);
            }
            let badge = h4.querySelector(".pincl-fcount");
            if (text) {
                if (!badge) { badge = document.createElement("span"); badge.className = "pincl-fcount"; h4.appendChild(badge); }
                if (badge.textContent !== text) badge.textContent = text;
            } else if (badge) { badge.remove(); }
            sec.classList.toggle("pincl-f-active", checked.length > 0);
            /* čísla jako dlaždice */
            const labels = sec.querySelectorAll("label.filter-label");
            if (labels.length && !sec.classList.contains("pincl-f-num")) {
                const numeric = [...labels].every(function (l) { return /^\d+\+?$/.test(pinclLabelValue(l)); });
                if (numeric) sec.classList.add("pincl-f-num");
            }
        });
        /* Cena: rychlé volby pod posuvníkem a zvýraznění tlačítka, když je cena omezená */
        const sw = document.querySelector("#filters .slider-wrapper");
        if (sw) {
            const q = new URLSearchParams(location.search);
            const pMin = q.get("priceMin"), pMax = q.get("priceMax");
            sw.classList.toggle("pincl-f-active", !!(pMin || pMax));
            const pf = sw.querySelector(".price-filter") || sw;
            if (!pf.querySelector(".pincl-price-presets")) {
                const cMin = parseFloat((document.getElementById("categoryMinValue") || {}).textContent) || 0;
                const cMax = parseFloat((document.getElementById("categoryMaxValue") || {}).textContent) || 0;
                const fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0"); };
                const ranges = [[0, 300, "do 300 Kč"], [300, 600, "300–600 Kč"], [600, 1000, "600–" + fmt(1000) + " Kč"], [1000, Infinity, "nad " + fmt(1000) + " Kč"]];
                const box = document.createElement("div");
                box.className = "pincl-price-presets";
                ranges.forEach(function (r) {
                    if (!cMax || r[0] >= cMax || r[1] <= cMin) return;
                    const a = Math.max(r[0], Math.floor(cMin)), b = Math.min(r[1], Math.ceil(cMax));
                    const btn = document.createElement("button");
                    btn.type = "button";
                    btn.textContent = r[2];
                    if (pMin && pMax && +pMin === a && +pMax === b) btn.classList.add("is-current");
                    btn.addEventListener("click", function (e) {
                        e.preventDefault();
                        /* stejně jako posuvník Shoptetu: adresa s priceMin/priceMax a načtení bez obnovení stránky */
                        let base = location.href.split("?")[0];
                        if (window.shoptet && shoptet.content && shoptet.content.regexp) base = base.replace(shoptet.content.regexp, "");
                        const p = new URLSearchParams(location.search);
                        p.delete("priceMin"); p.delete("priceMax");
                        p.set("priceMin", a); p.set("priceMax", b);
                        const url = base + "?" + p.toString();
                        if (typeof window.makeFilterAjaxRequest === "function") {
                            try { window.jQuery && jQuery("#slider").slider("values", [a, b]); } catch (err) { /* nic */ }
                            window.makeFilterAjaxRequest(url, true, false, btn, "ShoptetPagePriceFilterChange");
                        } else { location.href = url; }
                    });
                    box.appendChild(btn);
                });
                if (box.children.length > 1) pf.appendChild(box);
            }
        }

        /* Od 992 px: ostatní filtry do vysouvacího panelu pod „Další“ (místo řádku bublinek) */
        let panel = host.querySelector(":scope > .pincl-f-more-panel");
        if (!panel) {
            panel = document.createElement("div");
            panel.className = "pincl-f-more-panel";
            host.appendChild(panel);
        }
        host.querySelectorAll(":scope > .pincl-f-more").forEach(function (sec) { panel.appendChild(sec); });

        /* tlačítko „Další“ */
        let more = host.querySelector(":scope > .pincl-f-more-btn");
        if (!more) {
            more = document.createElement("button");
            more.type = "button";
            more.className = "pincl-f-more-btn";
            more.addEventListener("click", function () {
                const open = !host.classList.contains("pincl-more-open");
                host.style.setProperty("--pincl-more-left", more.offsetLeft + "px");
                host.classList.toggle("pincl-more-open", open);
                more.setAttribute("aria-expanded", open ? "true" : "false");
            });
            more.innerHTML = PINCL_SLIDERS_SVG + '<span>Další</span><span class="pincl-fcount" hidden></span>';
            host.insertBefore(more, panel);
            document.addEventListener("click", function (e) {
                const h = document.querySelector("#category-filter-hover");
                if (!h || !h.classList.contains("pincl-more-open")) return;
                if (e.target.closest(".pincl-f-more-panel, .pincl-f-more-btn")) return;
                h.classList.remove("pincl-more-open");
                const b = h.querySelector(".pincl-f-more-btn");
                if (b) b.setAttribute("aria-expanded", "false");
            });
        }
        const moreCount = more.querySelector(".pincl-fcount");
        if (moreCount) {
            const t = moreChecked ? String(moreChecked) : "";
            if (moreCount.textContent !== t) moreCount.textContent = t;
            if (moreCount.hidden !== !moreChecked) moreCount.hidden = !moreChecked;
        }
        const exp = host.classList.contains("pincl-more-open") ? "true" : "false";
        if (more.getAttribute("aria-expanded") !== exp) more.setAttribute("aria-expanded", exp);
    }

    /* Řazení jako malá rozbalovací nabídka „Řadit: …“ vpravo vedle filtrů (od 992 px) */
    function enhanceSorting() {
        document.querySelectorAll("#category-header .listSorting").forEach(function (box) {
            let btn = box.querySelector(":scope > .pincl-sort-btn");
            if (!btn) {
                btn = document.createElement("button");
                btn.type = "button";
                btn.className = "pincl-sort-btn";
                btn.setAttribute("aria-haspopup", "true");
                btn.setAttribute("aria-expanded", "false");
                btn.innerHTML = '<span class="pincl-sort-lbl">Řadit:</span> <strong></strong>';
                btn.addEventListener("click", function () {
                    const open = !box.classList.contains("pincl-sort-open");
                    box.classList.toggle("pincl-sort-open", open);
                    btn.setAttribute("aria-expanded", open ? "true" : "false");
                });
                box.insertBefore(btn, box.firstChild);
            }
            const cur = box.querySelector(".listSorting__control--current");
            const t = cur ? cur.textContent.trim() : "";
            const strong = btn.querySelector("strong");
            if (strong.textContent !== t) strong.textContent = t;
        });
    }
    if (!window.pinclSortBound) {
        window.pinclSortBound = true;
        document.addEventListener("click", function (e) {
            document.querySelectorAll(".listSorting.pincl-sort-open").forEach(function (box) {
                if (box.contains(e.target) && !e.target.closest(".listSorting__control")) return;
                box.classList.remove("pincl-sort-open");
                const b = box.querySelector(".pincl-sort-btn");
                if (b) b.setAttribute("aria-expanded", "false");
            });
        });
    }

    /* Filtr na tabletu (768–991 px, počítačový prohlížeč): šablona tu rozbalí všechny sekce naráz
       a kliknutí na sekci nic nedělá. Doplňujeme vlastní rozbalování po jedné. */
    if (!window.pinclFilterTabletBound) {
        window.pinclFilterTabletBound = true;
        document.addEventListener("click", function (e) {
            if (window.innerWidth < 768 || window.innerWidth >= 769 || document.body.classList.contains("mobile")) return;
            const h4 = e.target.closest && e.target.closest("#filters .filter-section > h4, #filters .slider-wrapper > h4");
            if (!h4) return;
            const sec = h4.parentElement;
            const willOpen = !sec.classList.contains("pincl-open");
            document.querySelectorAll("#filters .pincl-open").forEach(function (o) { o.classList.remove("pincl-open"); });
            if (willOpen) sec.classList.add("pincl-open");
        });
    }

    /* Cena: sloupečky nad posuvníkem – kolik her v kategorii stojí kolik.
       Ceny se načtou ze stránek výpisu kategorie (bez filtrů) jednou za návštěvu
       a uloží do sessionStorage. Vybraný rozsah se zvýrazní. */
    const PINCL_HIST_BINS = 24;
    function pinclHistPrices(cb) {
        const path = location.pathname.replace(/strana-\d+\/?$/, "");
        const key = "pinclPrices:" + path;
        try { const c = sessionStorage.getItem(key); if (c) { cb(JSON.parse(c)); return; } } catch (e) { /* nic */ }
        if (window.pinclHistLoading === path) return;
        window.pinclHistLoading = path;
        const grab = function (html) {
            const a = html.indexOf('id="products"'), b = html.indexOf("listingControls", a);
            const part = a >= 0 ? html.slice(a, b > a ? b : undefined) : "";
            const out = [];
            part.replace(/data-micro-price="([\d.]+)"/g, function (m, v) { out.push(parseFloat(v)); return m; });
            return out;
        };
        fetch(path, { credentials: "same-origin" }).then(function (r) { return r.text(); }).then(function (html) {
            const m = html.match(/strany? \d+ z (\d+)/) || html.match(/straně \d+ z (\d+)/);
            const pages = Math.min(m ? parseInt(m[1], 10) : 1, 15);
            const reqs = [];
            for (let i = 2; i <= pages; i++) reqs.push(fetch(path + "strana-" + i + "/", { credentials: "same-origin" }).then(function (r) { return r.text(); }).then(grab).catch(function () { return []; }));
            return Promise.all(reqs).then(function (rest) { return rest.reduce(function (acc, x) { return acc.concat(x); }, grab(html)); });
        }).then(function (prices) {
            window.pinclHistLoading = "";
            if (!prices.length) return;
            try { sessionStorage.setItem(key, JSON.stringify(prices)); } catch (e) { /* nic */ }
            cb(prices);
        }).catch(function () { window.pinclHistLoading = ""; });
    }
    function pinclHistHighlight(a, b) {
        document.querySelectorAll("#filters .pincl-price-hist").forEach(function (h) {
            const lo0 = +h.dataset.min, hi0 = +h.dataset.max, step = (hi0 - lo0) / PINCL_HIST_BINS;
            h.querySelectorAll("i").forEach(function (bar, i) {
                const lo = lo0 + step * i, hi = lo + step;
                const on = hi >= a && lo <= b;
                if (bar.classList.contains("on") !== on) bar.classList.toggle("on", on);
            });
        });
    }
    function enhancePriceHist() {
        const content = document.querySelector("#filters .slider-wrapper .slider-content");
        if (!content || content.querySelector(".pincl-price-hist")) return;
        const cMin = parseFloat((document.getElementById("categoryMinValue") || {}).textContent) || 0;
        const cMax = parseFloat((document.getElementById("categoryMaxValue") || {}).textContent) || 0;
        if (!(cMax > cMin)) return;
        pinclHistPrices(function (prices) {
            const c = document.querySelector("#filters .slider-wrapper .slider-content");
            if (!c || c.querySelector(".pincl-price-hist")) return;
            const bins = new Array(PINCL_HIST_BINS).fill(0), step = (cMax - cMin) / PINCL_HIST_BINS;
            prices.forEach(function (v) {
                if (v < cMin || v > cMax) return;
                bins[Math.min(PINCL_HIST_BINS - 1, Math.floor((v - cMin) / step))]++;
            });
            const top = Math.max.apply(null, bins) || 1;
            const h = document.createElement("div");
            h.className = "pincl-price-hist";
            h.setAttribute("aria-hidden", "true");
            h.dataset.min = cMin; h.dataset.max = cMax;
            h.innerHTML = bins.map(function (n) {
                return '<i style="height:' + (n ? Math.max(8, Math.round(n / top * 100)) : 4) + '%"' + (n ? "" : ' class="empty"') + "></i>";
            }).join("");
            c.insertBefore(h, c.firstChild);
            const q = new URLSearchParams(location.search);
            pinclHistHighlight(parseFloat(q.get("priceMin")) || cMin, parseFloat(q.get("priceMax")) || cMax);
            if (window.jQuery) {
                const sl = jQuery("#slider");
                if (sl.length && !sl.data("pinclHist")) {
                    sl.data("pinclHist", true);
                    sl.on("slide slidechange", function (e, ui) { if (ui && ui.values) pinclHistHighlight(ui.values[0], ui.values[1]); });
                }
            }
        });
    }

    /* Kategorie: „Nejprodávanější“ jako vodorovný pás karet (carousel)
       místo seznamu se skrytými položkami a tlačítkem „Zobrazit více“.
       Na telefonu se posouvá prstem, od 992 px šipkami. */
    const PINCL_ARROW_SVG = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>';
    function enhanceTopCarousel() {
        const w = document.querySelector(".category-top .products-top-wrapper");
        const track = w && w.querySelector("#productsTop");
        if (!track) return;
        w.classList.add("pincl-top-carousel");
        track.querySelectorAll(":scope > .product").forEach(function (prod, i) {
            if (prod.getAttribute("aria-hidden") === "true") prod.setAttribute("aria-hidden", "false");
            const pp = prod.querySelector(".p");
            if (pp && !pp.querySelector(".pincl-top-rank")) {
                const r = document.createElement("span");
                r.className = "pincl-top-rank";
                r.setAttribute("aria-hidden", "true");
                r.textContent = String(i + 1);
                pp.insertBefore(r, pp.firstChild);
            }
        });
        let view = track.parentElement.classList.contains("pincl-top-view") ? track.parentElement : null;
        if (!view) {
            view = document.createElement("div");
            view.className = "pincl-top-view";
            track.parentElement.insertBefore(view, track);
            view.appendChild(track);
            ["prev", "next"].forEach(function (dir) {
                const b = document.createElement("button");
                b.type = "button";
                b.className = "pincl-top-arrow pincl-top-arrow--" + dir;
                b.setAttribute("aria-label", dir === "prev" ? "Předchozí hry" : "Další hry");
                b.innerHTML = PINCL_ARROW_SVG;
                b.addEventListener("click", function () {
                    const t = view.querySelector("#productsTop");
                    const step = Math.max(200, t.clientWidth - 80);
                    t.scrollBy({ left: dir === "prev" ? -step : step, behavior: "smooth" });
                });
                view.appendChild(b);
            });
            const upd = function () {
                const t = view.querySelector("#productsTop");
                if (!t) return;
                const max = t.scrollWidth - t.clientWidth - 2;
                view.classList.toggle("is-start", t.scrollLeft <= 2);
                view.classList.toggle("is-end", t.scrollLeft >= max);
                view.classList.toggle("no-scroll", max <= 0);
            };
            track.addEventListener("scroll", upd, { passive: true });
            window.addEventListener("resize", upd);
            setTimeout(upd, 50);
            upd();
        }
    }

    /* Spodek výpisu: pod „Načíst další“ ukazatel „Zobrazeno 20 z 94 her“ */
    /* PINČL – PRÁZDNÁ KATEGORIE („Produkty v této kategorii teprve připravujeme“)
       Místo velké ikony a šedého tlačítka: parta pinčlíků v helmách při práci
       (kladivo, seznam, balík, klíč), hravý text, dlaždice sousedních
       kategorií (stejné jako podkategorie – bere je ze stránky nadřazené
       kategorie, doplněné hlavními kategoriemi – vždy přesně 3) a žluté tlačítko Zpět do obchodu.
       Vzhled v pincl.css (PRÁZDNÁ KATEGORIE). */
    function enhanceEmptyCategory() {
        const box = document.querySelector(".empty-content-category");
        if (!box || box.classList.contains("pincl-empty")) return;
        const back = box.querySelector("a.btn");
        const here = location.pathname;

        const crew =
            pinclBuddySvg("#E8584A", "#B83E33", "hammer", "#FFBB00") +
            pinclBuddySvg("#FFBB00", "#D39A00", "clipboard", "#F28C28") +
            pinclBuddySvg("#149DA8", "#0F7E86", "parcel", "#FFBB00") +
            pinclBuddySvg("#2E8FD0", "#1F6FA6", "wrench", "#FFBB00");

        box.classList.add("pincl-empty");
        box.innerHTML =
            '<div class="pincl-empty__crew" aria-hidden="true">' + crew + '</div>' +
            '<span class="pincl-empty__badge">Připravujeme</span>' +
            '<h2 class="pincl-empty__title">Tuhle poličku teprve doplňujeme</h2>' +
            '<p class="pincl-empty__text">Pinčlíci zrovna vybalují krabice a&nbsp;chystají sem nové poklady. Mezitím mrkni, co už na tebe čeká jinde.</p>' +
            /* Dobrodruh vykukuje zpoza dlaždic s jinými cestami */
            '<div class="pincl-empty__route">' +
                pinclSays("dobrodruh", "Tady mapa končí. Zkusíme jinou cestu?", "pincl-says--peek pincl-says--empty") +
                '<ul class="subcategories with-image pincl-empty__tiles"></ul>' +
            '</div>' +
            '<p class="pincl-empty__back"></p>';
        pinclSaysAnimate();
        const backWrap = box.querySelector(".pincl-empty__back");
        /* tlačítko jako „Přejít na PinčloBLOG“ na úvodní stránce, šipka doleva */
        const backHref = back ? back.getAttribute("href") : "/";
        backWrap.innerHTML =
            '<a href="' + backHref + '" class="pincl-empty__btn">' +
                '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>' +
                'Zpět do obchodu</a>';

        const list = box.querySelector(".pincl-empty__tiles");
        const tile = function (href, img, text) {
            return '<li><a href="' + href + '"><span class="image">' + img + '</span><span class="text">' + text + '</span></a></li>';
        };
        const svgIco = function (d) {
            return '<svg viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>';
        };
        /* Vždy přesně 3 dlaždice: nejdřív sousední podkategorie (pořadí z administrace),
           chybějící místa doplní hlavní kategorie, v nouzi Pinčlovna. */
        const MAX = 3;
        const mains = [
            ["/spolecenske-deskove-hry/", svgIco('<path d="M12 3a3 3 0 0 1 3 3c0 .9-.4 1.7-1 2.2 2.6.4 6 1.6 6 3.3 0 1-1.6 1.4-3.3 1.3l2.3 6.2c.2.5-.2 1-.7 1h-3.4L12 16.5 9.1 20H5.7c-.5 0-.9-.5-.7-1l2.3-6.2C5.6 12.9 4 12.5 4 11.5c0-1.7 3.4-2.9 6-3.3-.6-.5-1-1.3-1-2.2a3 3 0 0 1 3-3z"/>'), "Společenské deskové hry"],
            ["/larp/", svgIco('<path d="M19 5l-9 9M5 19l3-3M7 13l4 4M19 5h-3M19 5v3"/>'), "LARP a cosplay"],
            ["/knihy/", svgIco('<path d="M3 5.5c3-1 6-1 9 1 3-2 6-2 9-1V19c-3-1-6-1-9 1-3-2-6-2-9-1zM12 6.5V20"/>'), "Knihy"],
            ["/pinclovna/", svgIco('<path d="M4 11l8-6 8 6M6 9.5V20h12V9.5"/><rect x="9.5" y="13" width="5" height="5" rx="1"/>'), "Pinčlovna"]
        ];
        const fill = function (items) {
            const seen = {};
            seen[here] = true;
            const out = [];
            items.concat(mains).forEach(function (l) {
                if (out.length >= MAX || seen[l[0]] || here.indexOf(l[0]) === 0) return;
                seen[l[0]] = true;
                out.push(l);
            });
            list.innerHTML = out.map(function (l) { return tile(l[0], l[1], l[2]); }).join("");
        };
        const fallback = function () { fill([]); };

        /* nadřazená kategorie z drobečkové navigace */
        const crumbs = Array.prototype.slice.call(document.querySelectorAll(".breadcrumbs a[href]"))
            .map(function (a) { return a.pathname; })
            .filter(function (h) { return h && h !== "/"; });
        const parent = crumbs.length ? crumbs[crumbs.length - 1] : "";
        if (!parent || parent === here) { fallback(); return; }

        const key = "pinclSiblings:" + parent;
        const render = function (html) {
            const tmp = document.createElement("ul");
            tmp.innerHTML = html;
            fill(Array.prototype.slice.call(tmp.querySelectorAll("li > a")).map(function (a) {
                const img = a.querySelector("img");
                const src = img ? (img.getAttribute("data-src") || img.getAttribute("src")) : "";
                return [a.getAttribute("href"), src ? '<img src="' + src + '" alt="" width="140" height="100">' : "", a.textContent.trim()];
            }));
        };
        let cached = null;
        try { cached = sessionStorage.getItem(key); } catch (e) {}
        if (cached !== null) { render(cached); return; }
        /* dlaždice se ukážou až hotové – žádné přeblikávání z náhradních na sousední */
        list.classList.add("is-loading");
        const done = function (html) {
            if (html === null) fallback(); else render(html);
            list.classList.remove("is-loading");
        };
        fetch(parent, { credentials: "same-origin" }).then(function (r) { return r.text(); }).then(function (t) {
            const doc = new DOMParser().parseFromString(t, "text/html");
            const ul = doc.querySelector("ul.subcategories");
            const html = ul ? ul.innerHTML : "";
            try { sessionStorage.setItem(key, html); } catch (e) {}
            done(html);
        }).catch(function () { done(null); });
    }

    /* PINČL – PRÁZDNÝ KOŠÍK („Košík je prázdný. Naplňte ho radostí!“)
       Stejný styl jako prázdná kategorie: pinčlíci s nákupem (kostka, knížka,
       balík, meč), štítek, nadpis, text, 3 dlaždice hlavních kategorií
       a tlačítko Zpět do obchodu. Vzhled v pincl.css (KOŠÍK). */
    /* PINČL – DETAIL PRODUKTU: ZÁLOŽKY PARAMETRY, SOUBORY A CO ŘÍKAJÍ HRÁČI
       ve stejném stylu jako bloky popisku: štítek, nadpis, úvodní věta, bílé karty
       a postavička. Krátký popis vedle obrázku se nemění. */
    function enhanceProductTabs() {
        if (!document.body.classList.contains("type-product")) return;

        function addHead(pane, label, title, intro) {
            const box = pane && pane.querySelector(".detail-tab-content");
            if (!box || box.querySelector(".pincl-tab-head")) return null;
            const head = document.createElement("div");
            head.className = "pincl-tab-head";
            head.innerHTML = '<div class="pincl-tab-label">' + label + '</div>' +
                '<h2 class="pincl-tab-title">' + title + '</h2>' +
                (intro ? '<p class="pincl-tab-intro">' + intro + '</p>' : '');
            box.prepend(head);
            box.classList.add("pincl-tab-box");
            return box;
        }
        function peek(key, say) {
            const el = document.createElement("span");
            el.className = "pincl-tab-peek";
            el.innerHTML = pinclSays(key, say, "pincl-says--pd");
            return el;
        }

        /* Parametry: tabulka v bílé kartě, kategorie jako odkazy */
        const params = document.getElementById("productParameter");
        const pBox = addHead(params, "Do detailu", "Parametry hry", "Všechny údaje o hře přehledně na jednom místě.");
        if (pBox) {
            const table = pBox.querySelector("table.detail-parameters");
            if (table) {
                const card = document.createElement("div");
                card.className = "pincl-tab-card pincl-tab-params";
                table.parentNode.insertBefore(card, table);
                card.appendChild(table);
                card.appendChild(peek("strateg", "Čísla nelžou."));
            }
            const links = [...pBox.querySelectorAll(".category-link")];
            if (links.length) {
                const wrap = document.createElement("div");
                wrap.className = "pincl-tab-cats";
                links[0].parentNode.insertBefore(wrap, links[0]);
                links.forEach(function (l) { wrap.appendChild(l); });
            }
        }

        /* Související soubory: každý soubor jako samostatná bílá karta s ikonou typu,
           názvem, velikostí a tlačítkem; Nováček stojí vedle štítku */
        const files = document.getElementById("relatedFiles");
        const fBox = addHead(files, "Ke stažení", "Pravidla a soubory", "Otevři si pravidla a projdi si hru vlastním tempem.");
        if (fBox) {
            const label = fBox.querySelector(".pincl-tab-label");
            if (label) {
                const row = document.createElement("div");
                row.className = "pincl-tab-label-row";
                label.parentNode.insertBefore(row, label);
                row.appendChild(label);
                row.insertAdjacentHTML("beforeend", pinclSays("novacek", "Tohle si vytisknu!", "pincl-says--tab"));
            }
            const list = fBox.querySelector("ul");
            if (list) {
                list.classList.add("pincl-tab-files");
                list.querySelectorAll("li > a[href]").forEach(function (a) {
                    const text = a.textContent.trim();
                    const m = text.match(/^(.*?)\s*\(([^)]+)\)$/);
                    const ext = ((a.getAttribute("href").split("?")[0].match(/\.([a-z0-9]{2,4})$/i) || [])[1] || "soubor").toUpperCase();
                    a.classList.add("pincl-tab-file");
                    a.innerHTML = '<span class="pincl-tab-file__ico">' + escapeHtml(ext) + '</span>' +
                        '<span class="pincl-tab-file__name">' + escapeHtml(m ? m[1] : text) +
                        '<small>' + escapeHtml(ext + (m ? " · " + m[2] : "")) + '</small></span>' +
                        '<span class="pincl-tab-file__btn">Otevřít</span>';
                });
            }
        }

        /* Co říkají hráči: jednotná hlavička, formulář v bílé kartě */
        const disc = document.getElementById("productDiscussion");
        const dBox = addHead(disc, "Co říkají hráči", "Jak se ti hrálo?", "Napiš, co tě na hře překvapilo a komu by udělala radost, nebo se zeptej. Tvoje zkušenost může někomu pomoct objevit novou oblíbenou deskovku.");
        if (dBox) {
            const wrapper = dBox.querySelector("#discussionWrapper");
            if (wrapper) {
                wrapper.classList.add("pincl-tab-card", "pincl-tab-disc");
                const h = wrapper.querySelector(":scope > h2");
                if (h) h.textContent = "Napiš svůj dojem nebo otázku";
                wrapper.appendChild(peek("srdcar", "Každý dojem se počítá."));
            }
        }
        pinclSaysAnimate();
    }

    /* PINČL – DETAIL PRODUKTU: datum doručení česky s mezerami (10.12.2026 → 10. 12. 2026).
       Do přepsání je datum skryté v bloku BEZ PROBLIKNUTÍ v pincl.css. */
    function formatDeliveryDate() {
        document.querySelectorAll(".p-detail .delivery-time .show-tooltip, .p-detail .delivery-time > span").forEach(function (el) {
            if (el.children.length) return;
            const m = el.textContent.trim().match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
            if (m) el.textContent = m[1] + ".\u00a0" + m[2] + ".\u00a0" + m[3];
        });
    }

    /* PINČL – DETAIL PRODUKTU: KRÁTKÝ POPIS (zkušebně, cesta A)
       Místo bloku výhod obchodu (#pincl-short-benefits, ten skrývá pincl.css):
       1–2 věty o hře + štítky (hráči, délka, věk, náročnost).
       Věta: jen obyčejný text, který Sabina napíše do krátkého popisu v administraci
       (žádné přebírání odjinud). Dokud tam je jen starý blok, ukážou se jen štítky.
       Štítky se berou z popisku (#pincl-product-template), nic se nepíše dvakrát. */
    function enhanceShortDescription() {
        if (!document.body.classList.contains("type-product")) return;
        let block = document.querySelector(".p-short-description-block");
        /* prázdný krátký popis: Shoptet blok vůbec nevykreslí a „Detailní informace“
           dá až pod košík – vytvoříme blok pod nadpisem a odkaz vrátíme do něj */
        if (!block) {
            const head = document.querySelector(".p-info-wrapper .p-info-headline");
            if (!head) return;
            block = document.createElement("div");
            block.className = "p-short-description-block pincl-sd-block";
            head.insertAdjacentElement("afterend", block);
            const di = [...document.querySelectorAll('.p-info-wrapper a[href="#description"][data-external]')][0];
            if (di && di.parentElement && di.parentElement.tagName === "P") block.appendChild(di.parentElement);
        }
        if (block.querySelector(".pincl-sd")) return;
        const sd = block.querySelector(".p-short-description");
        const tpl = document.getElementById("pincl-product-template");

        let pitch = "";
        let ownText = false;
        if (sd) {
            const clone = sd.cloneNode(true);
            clone.querySelectorAll("style, script, #pincl-short-benefits").forEach(function (e) { e.remove(); });
            pitch = clone.textContent.replace(/\s+/g, " ").trim();
            ownText = !!pitch; /* vlastní text z administrace se ukazuje sám (styl v pincl.css) */
        }
        const facts = tpl ? [...tpl.querySelectorAll(".pincl-pd-fact")] : [];
        function fact(re) {
            const f = facts.find(function (x) { const l = x.querySelector(".pincl-pd-fact-label"); return l && re.test(l.textContent); });
            if (!f) return null;
            const img = f.querySelector(".pincl-pd-fact-ico img");
            return {
                value: (f.querySelector("strong") || {}).textContent || "",
                text: (f.querySelector(".pincl-pd-fact-text") || {}).textContent || "",
                icon: img ? img.getAttribute("src") : ""
            };
        }

        const chips = [];
        const players = fact(/počet hráčů/i);
        if (players && players.value) chips.push({ icon: players.icon, text: players.value.trim() + " hráči" });
        const time = fact(/délka/i);
        if (time && time.value) chips.push({ icon: time.icon, text: time.value.trim() });
        const age = fact(/věk/i);
        if (age && age.value) chips.push({ icon: age.icon, text: "od " + age.value.trim().replace("+", "") + " let" });
        let diffHtml = "";
        const num = tpl && tpl.querySelector(".pincl-difficulty-score-number span");
        const lab = tpl && tpl.querySelector(".pincl-difficulty-score-label");
        if (num) {
            const n = parseInt(num.textContent, 10) || 0;
            let dots = "";
            for (let i = 1; i <= 4; i++) dots += '<i class="' + (i <= n ? "is-on" : "") + '"></i>';
            diffHtml = '<span class="pincl-sd-chip pincl-sd-chip--diff"><span class="pincl-sd-dots" aria-hidden="true">' + dots + '</span>' +
                escapeHtml(lab ? lab.textContent.trim() : "Náročnost " + n + "/4") + '</span>';
        }
        if (!pitch && !chips.length && !diffHtml) return;

        const box = document.createElement("div");
        box.className = "pincl-sd";
        box.innerHTML = (pitch && !ownText ? '<p class="pincl-sd-pitch">' + escapeHtml(pitch) + '</p>' : "") +
            ((chips.length || diffHtml) ? '<div class="pincl-sd-chips">' + chips.map(function (c) {
                return '<span class="pincl-sd-chip">' + (c.icon ? '<img src="' + escapeHtml(c.icon) + '" alt="" width="18" height="18">' : "") + escapeHtml(c.text) + '</span>';
            }).join("") + diffHtml + '</div>' : "");
        if (sd) sd.insertAdjacentElement("afterend", box); else block.prepend(box);
    }

    /* PINČL – DETAIL PRODUKTU: VÝHODY OBCHODU jako pruh pod horní částí (nad záložkami),
       s pajduláky, bez poskakování. Text je jednou tady, ne v každé hře. */
    function addProductBenefits() {
        if (!document.body.classList.contains("type-product")) return;
        const inner = document.querySelector(".p-detail-inner");
        const info = document.querySelector(".p-info-wrapper");
        if (!inner) return;
        let sec = document.querySelector(".pincl-pd-benefits");
        if (!sec) {
            const items = [
                ["nerd", "Vlastní popisky", "Nepřebíráme cizí texty, píšeme po svém."],
                ["strateg", "Rychlý přehled", "To důležité najdeš bez lovení po celé stránce."],
                ["novacek", "Výběr podle tebe", "Pomůžeme najít hru, která ti sedne ke stolu."],
                ["srdcar", "Tvůj první tah", "Vybereš, objednáš, rozbalíš. O zbytek se postaráme."]
            ];
            sec = document.createElement("div");
            sec.className = "pincl-pd-benefits";
            sec.innerHTML = items.map(function (it) {
                return '<div class="pincl-pd-benefit" style="--pincl-c:' + PINCL_CHARS[it[0]].color + '"><span class="pincl-pd-benefit__fig">' + pinclCharSvg(it[0]) + '</span>' +
                    '<span class="pincl-pd-benefit__txt"><strong>' + it[1] + '</strong>' + it[2] + '</span></div>';
            }).join("");
        }
        /* od 1440 px v prázdném místě pod nákupní částí (vpravo) – tam se vejde vedle obrázku; užší šířky: pruh nad záložkami */
        const wide = window.matchMedia("(min-width: 1440px)").matches && info;
        const target = wide ? info : null;
        if (wide) {
            if (sec.parentNode !== info) info.appendChild(sec);
        } else if (sec.previousElementSibling !== inner) {
            inner.insertAdjacentElement("afterend", sec);
        }
        sec.classList.toggle("is-side", !!target);
        /* telefon/tablet (bez myši): když dlaždice dojede na obrazovku, pajdulák jednou poskočí a zamává */
        if (!sec.dataset.pinclIo && "IntersectionObserver" in window) {
            sec.dataset.pinclIo = "1";
            const io = new IntersectionObserver(function (entries) {
                entries.forEach(function (en) {
                    if (!en.isIntersecting) return;
                    en.target.classList.add("is-in");
                    io.unobserve(en.target);
                });
            }, { threshold: 0.8 });
            sec.querySelectorAll(".pincl-pd-benefit").forEach(function (el) { io.observe(el); });
        }
        if (!window.pinclBenefitsMq) {
            window.pinclBenefitsMq = window.matchMedia("(min-width: 1440px)");
            window.pinclBenefitsMq.addEventListener("change", addProductBenefits);
        }
    }

    /* PINČL – DOTYKOVÁ ZAŘÍZENÍ: náhrada hoveru na detailu hry.
       Klepnutí na dlaždici, která nikam nevede (řádek Praktické info, karta „Sedne ti
       ke stolu?“, výhoda obchodu, postavička s bublinou), přidá na 1,6 s třídu is-tap
       – pincl.css ji v @media (hover: none) kreslí stejně jako najetí myší na počítači. */
    function bindTouchTaps() {
        if (window.pinclTapBound) return;
        window.pinclTapBound = true;
        const sel = "#pincl-product-template .pincl-pd-fact, #pincl-product-template .pincl-pd-fit-card, " +
            "#pincl-product-template .pincl-says, .pincl-page .pincl-says, .pincl-page .op-tip--who, .pincl-pd-benefit";
        document.addEventListener("click", function (e) {
            if (!window.matchMedia("(hover: none)").matches) return;
            const el = e.target.closest(sel);
            if (!el) return;
            el.classList.remove("is-tap");
            /* výhody: zrušit úvodní poskok, aby se animace dala spustit znovu
               (u postaviček s bublinou is-in nechat – drží je viditelné) */
            if (el.classList.contains("pincl-pd-benefit")) el.classList.remove("is-in");
            void el.offsetWidth;
            el.classList.add("is-tap");
            clearTimeout(el.pinclTapTimer);
            el.pinclTapTimer = setTimeout(function () { el.classList.remove("is-tap"); }, 1600);
        });
    }

    function enhanceEmptyCart() {
        const box = document.querySelector("body.in-kosik .cart-inner.cart-empty");
        if (!box || box.classList.contains("pincl-empty")) return;
        const svgIco = function (d) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>'; };
        const tiles = [
            ["/spolecenske-deskove-hry/", svgIco('<path d="M12 3a3 3 0 0 1 3 3c0 .9-.4 1.7-1 2.2 2.6.4 6 1.6 6 3.3 0 1-1.6 1.4-3.3 1.3l2.3 6.2c.2.5-.2 1-.7 1h-3.4L12 16.5 9.1 20H5.7c-.5 0-.9-.5-.7-1l2.3-6.2C5.6 12.9 4 12.5 4 11.5c0-1.7 3.4-2.9 6-3.3-.6-.5-1-1.3-1-2.2a3 3 0 0 1 3-3z"/>'), "Společenské deskové hry"],
            ["/larp/", svgIco('<path d="M19 5l-9 9M5 19l3-3M7 13l4 4M19 5h-3M19 5v3"/>'), "LARP a cosplay"],
            ["/knihy/", svgIco('<path d="M3 5.5c3-1 6-1 9 1 3-2 6-2 9-1V19c-3-1-6-1-9 1-3-2-6-2-9-1zM12 6.5V20"/>'), "Knihy"]
        ];
        const crew =
            pinclBuddySvg("#E8584A", "#B83E33", "dice") +
            pinclBuddySvg("#FFBB00", "#D39A00", "book") +
            pinclBuddySvg("#149DA8", "#0F7E86", "parcel") +
            pinclBuddySvg("#2E8FD0", "#1F6FA6", "sword");
        box.classList.add("pincl-empty", "pincl-empty--cart");
        box.innerHTML =
            '<div class="pincl-empty__crew" aria-hidden="true">' + crew + '</div>' +
            '<span class="pincl-empty__badge">Košík</span>' +
            '<h2 class="pincl-empty__title">Košík je zatím prázdný</h2>' +
            '<p class="pincl-empty__text">Pinčlíci už mají nachystané ruce. Naplň košík radostí – mrkni na deskovky, knížky nebo výbavu na LARP.</p>' +
            '<ul class="subcategories with-image pincl-empty__tiles">' +
                tiles.map(function (l) {
                    return '<li><a href="' + l[0] + '"><span class="image">' + l[1] + '</span><span class="text">' + l[2] + '</span></a></li>';
                }).join("") +
            '</ul>' +
            '<p class="pincl-empty__back"><a href="/" class="pincl-empty__btn">' +
                '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>' +
                'Zpět do obchodu</a></p>';
    }

    function enhanceListingControls() {
        const lc = document.querySelector(".listingControls");
        if (!lc) return;
        const totalEl = lc.querySelector(".itemsTotal strong");
        const total = totalEl ? parseInt(totalEl.textContent.replace(/\s/g, ""), 10) : NaN;
        const shown = document.querySelectorAll("#products > .product").length;
        let prog = lc.querySelector(".pincl-list-progress");
        if (isNaN(total) || !shown || total <= 0) { if (prog) prog.remove(); return; }
        if (!prog) {
            prog = document.createElement("div");
            prog.className = "pincl-list-progress";
            prog.innerHTML = '<span class="pincl-list-progress-text"></span><span class="pincl-list-progress-bar"><i></i></span>';
            const lm = lc.querySelector(".loadMore");
            if (lm) lm.insertAdjacentElement("afterend", prog); else lc.insertBefore(prog, lc.firstChild);
        }
        const page = (location.pathname.match(/strana-(\d+)/) || [0, 1])[1];
        /* „Načíst další“ přidává hry a mění adresu na další stranu – první načtená strana = aktuální − načtené + 1 */
        const startPage = Math.max(1, parseInt(page, 10) - Math.ceil(shown / 20) + 1);
        const from = (startPage - 1) * 20;
        const upto = Math.min(total, from + shown);
        const t = (from ? "Zobrazeno " + (from + 1) + "–" + upto : "Zobrazeno " + upto) + " z " + total + "\u00a0" + pinclHerWordGen(total);
        const txt = prog.querySelector(".pincl-list-progress-text");
        if (txt.textContent !== t) txt.textContent = t;
        prog.querySelector("i").style.width = Math.round(upto / total * 100) + "%";
    }
    function pinclHerWordGen(n) { return n === 1 ? "hry" : "her"; }

    /* Telefon a tablet (do 991 px): filtr jako panel přes obrazovku
       s hlavičkou „Filtry ×“ a tlačítkem „Zobrazit N her“ dole.
       Otevírá a zavírá ho dál tlačítko šablony (.unveil-button). */
    function pinclHerWord(n) { return n === 1 ? "hru" : (n >= 2 && n <= 4 ? "hry" : "her"); }
    function enhanceFilterSheet() {
        const filters = document.querySelector("#filters");
        const unveil = document.querySelector(".filters-unveil-button-wrapper .unveil-button");
        if (!filters || !unveil) return;
        const wrap = unveil;
        const bar = document.querySelector(".pincl-active-filters-bar");
        const active = bar ? bar.querySelectorAll(".pincl-active-filter-chip").length : 0;
        const cnt = active ? String(active) : "";
        if ((wrap.getAttribute("data-pincl-count") || "") !== cnt) {
            if (cnt) wrap.setAttribute("data-pincl-count", cnt); else wrap.removeAttribute("data-pincl-count");
        }
        let head = filters.querySelector(":scope > .pincl-fsheet-head");
        if (!head) {
            head = document.createElement("div");
            head.className = "pincl-fsheet-head";
            head.innerHTML = '<strong>Filtry</strong><button type="button" class="pincl-fsheet-close" aria-label="Zavřít filtr"><span aria-hidden="true">×</span></button>';
        }
        if (filters.firstElementChild !== head) filters.insertBefore(head, filters.firstChild);
        let foot = filters.querySelector(":scope > .pincl-fsheet-foot");
        if (!foot) {
            foot = document.createElement("div");
            foot.className = "pincl-fsheet-foot";
            foot.innerHTML = '<a class="pincl-fsheet-clear" href="#">Vymazat vše</a><button type="button" class="pincl-fsheet-show"></button>';
        }
        if (filters.lastElementChild !== foot) filters.appendChild(foot);
        const strong = filters.querySelector(".filter-total-count strong");
        const n = strong ? parseInt(strong.textContent.replace(/\s/g, ""), 10) : NaN;
        const label = isNaN(n) ? "Zobrazit výsledky" : "Zobrazit " + n + "\u00a0" + pinclHerWord(n);
        const show = foot.querySelector(".pincl-fsheet-show");
        if (show.textContent !== label) show.textContent = label;
        const clear = foot.querySelector(".pincl-fsheet-clear");
        const clearLink = bar ? bar.querySelector(".pincl-clear-filters-link") : null;
        const href = clearLink ? clearLink.getAttribute("href") : "";
        if (clear.getAttribute("href") !== (href || "#")) clear.setAttribute("href", href || "#");
        if (clear.hidden !== !href) clear.hidden = !href;
    }
    if (!window.pinclFilterSheetBound) {
        window.pinclFilterSheetBound = true;
        document.addEventListener("click", function (e) {
            const btn = e.target.closest && e.target.closest(".pincl-fsheet-close, .pincl-fsheet-show");
            if (!btn) return;
            e.preventDefault();
            const f = document.querySelector("#filters");
            const u = document.querySelector(".filters-unveil-button-wrapper .unveil-button");
            if (f && u && f.classList.contains("visible")) u.click();
            if (btn.classList.contains("pincl-fsheet-show")) {
                const target = document.querySelector(".category-content-wrapper") || document.querySelector("#products");
                if (target) window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 90, behavior: "instant" });
            }
        });
    }

    /* Shoptet staví filtry podle šířky jen při načtení (lišta od 769 px, jinak panel
       s tlačítkem „Filtry“). Když se okno zúží/rozšíří přes 768/769 px (táhnutí okna,
       otočení tabletu), stránku obnovíme, aby měla správnou stavbu. */
    if (!window.pinclBreakpointBound) {
        window.pinclBreakpointBound = true;
        const wide = function () { return window.innerWidth >= 769; };
        const startWide = wide();
        let bpTimer;
        window.addEventListener("resize", function () {
            clearTimeout(bpTimer);
            bpTimer = setTimeout(function () {
                if (wide() === startWide || !document.querySelector("#filters")) return;
                const a = document.activeElement;
                if (a && a.matches && a.matches("input, textarea, select")) return;
                location.reload();
            }, 600);
        });
    }

    /* PINČL – NÁHLED NÁVRHU STRÁNKY (jen vývojová verze)
       Návrh obsahu stránky (např. nové obchodní podmínky) se uloží do localStorage
       pod klíčem „pinclNahled:/cesta/“ a tady se zobrazí místo obsahu z administrace.
       Návštěvníci bez vývojové verze nic nevidí. Zrušení: localStorage.removeItem(klíč). */
    function applyDevPreview() {
        if (!window.pinclDev) return;
        let html = null;
        try { html = localStorage.getItem("pinclNahled:" + location.pathname); } catch (e) { return; }
        if (!html) return;
        const tpl = document.getElementById("pincl-product-template"); /* popis produktu: celý obsah kolem šablony */
        const tplBox = tpl ? tpl.parentElement : null;
        const box = document.querySelector(".pageArticleDetail") || document.querySelector(".news-item-detail") || tplBox;
        if (!box || box.hasAttribute("data-pincl-nahled") || box.querySelector("[data-pincl-nahled]")) return;
        const target = box === tplBox ? box
            : box.classList.contains("news-item-detail") ? box.querySelector(":scope > .text")
            : [...box.children].find(function (x) { return x.tagName !== "HEADER"; });
        if (!target) return;
        const form = target.querySelector("#formContact"); /* kontaktní formulář Shoptetu přenést do návrhu */
        target.innerHTML = html;
        if (form) (target.querySelector(".pincl-form-slot") || target).appendChild(form);
        target.setAttribute("data-pincl-nahled", "1");
    }

    /* Kontakty: formulář Shoptetu (#formContact) přesune do připraveného místa .pincl-form-slot
       ve stránce; úvodní větu formuláře s vykáním („Máte nějaké otázky?…“) vynechá. */
    function placeContactForm() {
        const slot = document.querySelector("#pincl-terms .pincl-form-slot");
        const form = document.getElementById("formContact");
        if (!slot || !form) return;
        const prev = form.previousElementSibling;
        if (prev && prev.tagName === "P" && /Máte nějaké otázky/.test(prev.textContent)) prev.remove();
        slot.querySelectorAll("p").forEach(function (p) { if (/Máte nějaké otázky/.test(p.textContent)) p.remove(); });
        if (!slot.contains(form)) slot.appendChild(form);
    }

    /* Formulář Shoptetu „Moje objednávka / odstoupení“ (#TEMPLATE[code=myOrder]#) je ve shadow DOM –
       vnější CSS dovnitř nesahá (kromě proměnných), proto vložíme vlastní <style> přímo do shadow rootu. */
    function styleOrderWithdraw() {
        var host = document.getElementById("order-withdraw");
        if (!host) return;
        var css =
            ".reactWidget-orderWithdraw__wrapper{padding:0!important;font-family:'Poppins',Arial,sans-serif!important}" +
            ".layout,.layout *{font-family:'Poppins',Arial,sans-serif!important}" +
            ".layout__login{max-width:460px!important;margin:0!important;padding:0!important;background:transparent!important;border-radius:0!important}" +
            ".layout h1{font-size:17px!important;line-height:1.3!important;font-weight:800!important;letter-spacing:-.01em!important;margin:0 0 6px!important;color:#1E1E1E!important}" +
            ".layout p{font-size:14px!important;line-height:1.55!important;color:#55595C!important;margin:0 0 14px!important}" +
            "form{gap:12px!important}.form-field{gap:5px!important;margin:0 0 12px!important}" +
            ".form-label{font-size:13px!important;font-weight:600!important;color:#1E1E1E!important;letter-spacing:0!important}" +
            ".form-label__asterisk{color:#C85A2E!important}" +
            ".form-input{height:44px!important;padding:0 16px!important;font-size:15px!important;border:1.5px solid #E2E8E8!important;border-radius:12px!important;background:#fff!important;transition:border-color .2s,box-shadow .2s!important}" +
            ".form-input:focus{border-color:#149DA8!important;box-shadow:0 0 0 3px rgba(20,157,168,.15)!important}" +
            ".form-field--invalid .form-input{border-color:#D33A36!important}" +
            ".form-description{font-size:12px!important;color:#7A7E80!important;letter-spacing:0!important}" +
            ".button{min-height:44px!important;padding:0 24px!important;border-radius:999px!important;font-size:13px!important;font-weight:800!important;letter-spacing:.06em!important;text-transform:uppercase!important;line-height:1!important;transition:background-color .2s,border-color .2s!important}" +
            ".button__primary{background:#FFBB00!important;border:2px solid #FFBB00!important;color:#1E1E1E!important}" +
            ".button__primary:hover{background:#FFC908!important;border-color:#FFC908!important}" +
            ".button__full{width:auto!important;margin-top:4px!important}" +
            "@media (max-width:575px){.button__full{width:100%!important}}";
        var tries = 0;
        (function inject() {
            var root = host.shadowRoot;
            if (root) {
                if (!root.getElementById("pincl-ow")) {
                    var st = document.createElement("style");
                    st.id = "pincl-ow";
                    st.textContent = css;
                    root.appendChild(st);
                }
                host.classList.add("pincl-ow-ready");
                return;
            }
            if (++tries < 60) setTimeout(inject, 100);
            else host.classList.add("pincl-ow-ready");
        })();
    }

    function runPinclScripts() {
        applyDevPreview();
        placeContactForm();
        enhanceHeader();
        enhanceFilters();
        enhanceSorting();
        pinclPlacePopups();
        enhanceFooter();
        addNewsletterBanner();
        enhanceHomeBlog();
        addOpenCardsBanner();
        addReviewBanner();
        arrangeHomeBlocks();
        addAgeFigures();
        addFooterBuddy();
        addHeroPickFigures();
        addBenefitBuddies();
        addHomeCharacters();
        addCategoryCharacters();
        addNotFoundPage();
        enhanceProductDescription();
        addPinclovnaBanner();
        reorderProductCards();
        setSearchPlaceholder();
        addNovinkySubtitle();
        addBestsellerSubtitle();
        renameShowMoreProductsCta();
        renderActiveFilters();
        enhanceFilterSheet();
        enhancePriceHist();
        enhanceTopCarousel();
        enhanceListingControls();
        enhanceEmptyCategory();
        enhanceEmptyCart();
        enhanceProductTabs();
        formatDeliveryDate();
        enhanceShortDescription();
        addProductBenefits();
        bindTouchTaps();
        styleOrderWithdraw();
        /* hotovo – pincl.css přestane skrývat části, které skript přestavuje (bez probliknutí) */
        document.documentElement.classList.add("pincl-ready");
    }


    /* PINČL – OPAKOVANÉ SPUŠTĚNÍ PO DYNAMICKÝCH ZMĚNÁCH SHOPTETU */
    function schedulePinclScripts() {
        window.clearTimeout(window.pinclScriptsTimer);

        window.pinclScriptsTimer = window.setTimeout(function () {
            runPinclScripts();
        }, 100);
    }


    document.addEventListener("DOMContentLoaded", function () {
        runPinclScripts();

        if (document.body) {
            const observer = new MutationObserver(function () {
                schedulePinclScripts();
            });

            observer.observe(document.body, {
                childList: true,
                subtree: true,
                characterData: true
            });
        }
    });
})();


/* PINČL – DETAIL PRODUKTU: CO ŘÍKAJÍ HRÁČI */
document.addEventListener("DOMContentLoaded", function () {
    const discussionTab = document.querySelector('#p-detail-tabs a[href="#productDiscussion"]');

    if (discussionTab) {
        discussionTab.textContent = "Co říkají hráči";
    }

    const discussionSection = document.querySelector("#productDiscussion");

    if (!discussionSection) {
        return;
    }

    const introText = "Buď první, kdo napíše, co tě na hře překvapilo a komu by podle tebe udělala radost. Tvoje zkušenost může někomu pomoct objevit novou oblíbenou deskovku.";

    discussionSection.querySelectorAll("h2, h3, h4").forEach(function (heading) {
        const text = heading.textContent.trim();

        if (text.indexOf("Komentář k produktu") === 0) {
            heading.textContent = "Jak se ti hrálo?";

            if (!discussionSection.querySelector(".pincl-player-stars")) {
                const stars = document.createElement("div");
                stars.className = "pincl-player-stars";
                stars.setAttribute("aria-hidden", "true");
                stars.innerHTML = "<span>★</span><span>★</span><span>★</span>";
                heading.insertAdjacentElement("afterend", stars);
            }
        }

        if (text === "Diskuze") {
            heading.textContent = "Poděl se o svůj herní zážitek nebo se zeptej";
        }
    });

    /* Bezpečná výměna úvodního textu bez smazání formuláře */
    const existingIntro = discussionSection.querySelector(".pincl-discussion-intro");

    if (existingIntro) {
        existingIntro.textContent = introText;
    } else {
        const walker = document.createTreeWalker(
            discussionSection,
            NodeFilter.SHOW_TEXT,
            null
        );

        let node;

        while ((node = walker.nextNode())) {
            const text = node.nodeValue.trim();

            if (
                text.indexOf("Buďte první") === 0 ||
                text.indexOf("Zatím tu není žádný hráčský dojem") === 0
            ) {
                const intro = document.createElement("p");
                intro.className = "pincl-discussion-intro";
                intro.textContent = introText;

                node.parentNode.replaceChild(intro, node);
                break;
            }
        }
    }

    discussionSection.querySelectorAll("label").forEach(function (label) {
        const cleanText = label.textContent.trim().toLowerCase();

        if (cleanText === "název") {
            replaceLabelText(label, "Nadpis komentáře");
        }

        if (cleanText.indexOf("komentář") === 0) {
            replaceLabelText(label, "Co chceš ostatním hráčům říct?");
        }
    });

    function replaceLabelText(label, newText) {
        for (let i = 0; i < label.childNodes.length; i++) {
            const child = label.childNodes[i];

            if (child.nodeType === Node.TEXT_NODE && child.nodeValue.trim() !== "") {
                child.nodeValue = newText + " ";
                return;
            }
        }

        label.textContent = newText;
    }
});


/* PINČL – DETAIL PRODUKTU: PŘEJMENOVÁNÍ MOBILNÍ ZÁLOŽKY DISKUZE */
function renameProductDiscussionTabs() {
    document
        .querySelectorAll(
            '#p-detail-tabs a[href="#productDiscussion"], .js-detail-tab-item[data-content="productDiscussion"], .detail-tab-item[data-content="productDiscussion"]'
        )
        .forEach(function (element) {
            if (element.textContent.trim() === "Diskuze") {
                element.textContent = "Co říkají hráči";
            }
        });
}

document.addEventListener("DOMContentLoaded", function () {
    renameProductDiscussionTabs();

    const observer = new MutationObserver(function () {
        renameProductDiscussionTabs();
    });

    observer.observe(document.body, {
        childList: true,
        subtree: true
    });
});


/* PINČL – KOŠÍK A MINI KOŠÍK: TEXTY, DOSTUPNOST, ZPĚT DO OBCHODU */
document.addEventListener("DOMContentLoaded", function () {
    function normalizePriceText(text) {
        return String(text || "").replace(/\s+/g, " ").trim();
    }

    function updateMiniCartFreeShippingText() {
        document
            .querySelectorAll(".popup-widget.cart-widget .cart-free-shipping, .cart-widget .cart-free-shipping")
            .forEach(function (block) {
                const priceElement = block.querySelector(".extra-delivery-price");
                const priceText = priceElement ? normalizePriceText(priceElement.textContent) : "";

                if (priceText) {
                    const nextHtml =
                        '<div class="pincl-mini-free-shipping-text">Nakup ještě za <strong class="extra-delivery-price">' +
                        priceText +
                        '</strong><br>a dopravu máš <strong>ZDARMA!</strong></div>';

                    if (block.dataset.pinclText !== nextHtml) {
                        block.innerHTML = nextHtml;
                        block.dataset.pinclText = nextHtml;
                    }
                    return;
                }

                if (block.textContent.toLowerCase().includes("zdarma")) {
                    const freeHtml = '<div class="pincl-mini-free-shipping-text">Dopravu máš <strong>ZDARMA!</strong></div>';

                    if (block.dataset.pinclText !== freeHtml) {
                        block.innerHTML = freeHtml;
                        block.dataset.pinclText = freeHtml;
                    }
                }
            });
    }

    function updateBigCartFreeShippingText(cart) {
        cart.querySelectorAll(".cart-summary .extra.delivery").forEach(function (block) {
            const span = block.querySelector("span");
            if (!span) return;

            const priceElement = span.querySelector(".extra-delivery-price");
            const priceText = priceElement ? normalizePriceText(priceElement.textContent) : "";

            if (priceText) {
                const nextHtml =
                    'Nakup ještě za <strong class="extra-delivery-price">' +
                    priceText +
                    '</strong><br>a dopravu máš <strong>ZDARMA!</strong>';

                if (span.dataset.pinclText !== nextHtml) {
                    span.innerHTML = nextHtml;
                    span.dataset.pinclText = nextHtml;
                }
                return;
            }

            if (span.textContent.toLowerCase().includes("zdarma")) {
                const freeHtml = 'Dopravu máš <strong>ZDARMA!</strong>';

                if (span.dataset.pinclText !== freeHtml) {
                    span.innerHTML = freeHtml;
                    span.dataset.pinclText = freeHtml;
                }
            }
        });
    }

    function updateCartBackLinks(cart) {
        cart.querySelectorAll(".next-step-back").forEach(function (link) {
            if (link.getAttribute("href") !== "/") {
                link.setAttribute("href", "/");
            }
        });
    }

    function updateCartAvailability(cart) {
        cart.querySelectorAll("td, div, span").forEach(function (element) {
            if (element.children.length > 0) return;

            const text = element.textContent.trim().toLowerCase();
            if (!text) return;

            const isStock = text === "skladem";
            const isDelay = /^do\s+\d+\s*(dnů|dnu|dní|dni)$/.test(text);

            if (!isStock && !isDelay) return;

            element.classList.add("pincl-cart-availability");

            if (isStock) {
                element.classList.add("pincl-cart-availability--stock");
                element.classList.remove("pincl-cart-availability--delay");
            }

            if (isDelay) {
                element.classList.add("pincl-cart-availability--delay");
                element.classList.remove("pincl-cart-availability--stock");
            }
        });
    }

    function updateCartArea() {
        updateMiniCartFreeShippingText();

        const cart = document.querySelector("#cart-wrapper");
        if (!cart) return;

        updateCartBackLinks(cart);
        updateCartAvailability(cart);
        updateBigCartFreeShippingText(cart);
    }

    function scheduleCartUpdate(delay) {
        clearTimeout(window.pinclCartUpdateTimer);
        window.pinclCartUpdateTimer = setTimeout(updateCartArea, delay || 120);
    }

    updateCartArea();

    if (document.body) {
        const observer = new MutationObserver(function () {
            scheduleCartUpdate(160);
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }

    document.addEventListener("click", function (event) {
        if (
            event.target.closest("#cart-wrapper") ||
            event.target.closest(".cart-widget") ||
            event.target.closest(".popup-widget.cart-widget")
        ) {
            scheduleCartUpdate(450);
        }
    });

    document.addEventListener("change", function (event) {
        if (
            event.target.closest("#cart-wrapper") ||
            event.target.closest(".cart-widget") ||
            event.target.closest(".popup-widget.cart-widget")
        ) {
            scheduleCartUpdate(450);
        }
    });
});


/* PINČL – OBJEDNÁVKA: TEXTY REKAPITULACE A DOPRAVY */
document.addEventListener("DOMContentLoaded", function () {
    function pinclNormalizeText(text) {
        return String(text || "")
            .replace(/\u00a0/g, " ")
            .replace(/\s+/g, " ")
            .trim();
    }

    function pinclUpdateCheckoutTexts() {
        /* Nadpis rekapitulace – robustně, i když je mimo #summary-box */
        document.querySelectorAll("h2.h4, .order-summary-top h2, .order-summary-top .h4").forEach(function (title) {
            const text = pinclNormalizeText(title.textContent);

            if (text === "Rekapitulace objednávky" || text.toLowerCase().indexOf("rekapitulace objednávky") !== -1) {
                title.textContent = "Shrnutí objednávky";
            }
        });

        /* Zpět tlačítko */
        document
            .querySelectorAll(
                '.next-step.next-step--step-1 .next-step-back[data-testid="buttonPrevStep"], ' +
                '.next-step.next-step--step-1 a.next-step-back, ' +
                'a.next-step-back[data-testid="buttonPrevStep"]'
            )
            .forEach(function (button) {
                const text = pinclNormalizeText(button.textContent);

                if (text === "Zpět") {
                    button.textContent = "Zpět do košíku";
                }
            });

        /* Odběrné/výdejní místo – přívětivější text */
        document
            .querySelectorAll(".shipping-billing-table a, .checkout-box .radio-wrapper a, .shipping-billing-table .show-tooltip")
            .forEach(function (link) {
                const text = pinclNormalizeText(link.textContent).toLowerCase();

                if (
                    text === "zvolte odběrné místo" ||
                    text === "zvolte odberne misto" ||
                    text === "zvolit odběrné místo" ||
                    text === "zvolit odberne misto"
                ) {
                    link.textContent = "Vybrat výdejní místo";
                }
            });
    }

    pinclUpdateCheckoutTexts();

    /* Shoptet část checkoutu občas překreslí až po výběru dopravy/platby */
    setTimeout(pinclUpdateCheckoutTexts, 250);
    setTimeout(pinclUpdateCheckoutTexts, 800);
    setTimeout(pinclUpdateCheckoutTexts, 1500);

    const target =
        document.querySelector("#order-form") ||
        document.querySelector(".ordering-process") ||
        document.body;

    if (target) {
        const observer = new MutationObserver(function () {
            clearTimeout(window.pinclCheckoutTextsTimer);
            window.pinclCheckoutTextsTimer = setTimeout(pinclUpdateCheckoutTexts, 120);
        });

        observer.observe(target, {
            childList: true,
            subtree: true,
            characterData: true
        });
    }
});
/* PINČL – vložení pinčlíka do původního tlačítka přihlášení */
(function () {
    "use strict";

    function addLoginMascot() {
        const buttons = document.querySelectorAll(
            '#header .navigation-buttons button.top-nav-button-login[data-target="login"], ' +
            '#header .navigation-buttons button[data-testid="signin"]'
        );

        buttons.forEach(function (button) {
            button.classList.add("pincl-login-mascot");

            const label = Array.from(button.children).find(function (child) {
                return child.tagName === "SPAN" && !child.classList.contains("pl-character") && !child.classList.contains("pincl-hb-ico");
            });

            if (label) {
                label.classList.add("pl-label");
            }

            if (button.querySelector(":scope > .pl-character")) {
                return;
            }

            const character = document.createElement("span");
            character.className = "pl-character";
            character.setAttribute("aria-hidden", "true");

            ["pl-head", "pl-body", "pl-feet"].forEach(function (className) {
                const part = document.createElement("span");
                part.className = className;
                character.appendChild(part);
            });

            button.insertBefore(character, label || button.firstChild);

            if (!button.hasAttribute("aria-label")) {
                button.setAttribute("aria-label", "Přihlášení");
            }
        });
    }

    function startLoginMascot() {
        addLoginMascot();

        const header = document.querySelector("#header");
        if (!header) return;

        let updateTimer;

        const observer = new MutationObserver(function () {
            window.clearTimeout(updateTimer);
            updateTimer = window.setTimeout(addLoginMascot, 80);
        });

        observer.observe(header, {
            childList: true,
            subtree: true
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", startLoginMascot);
    } else {
        startLoginMascot();
    }
})();


/* PINČL – KOŠÍK V HLAVIČCE: CESTIČKA K POŠTOVNÉMU ZDARMA
   Pod cenu v hlavičce dopíše proužek a popisek, kolik zbývá do poštovného
   zdarma. Ikonu košíku ani počet kusů nevytváří, ty kreslí Shoptet sám.
   Vzhled je v pincl141.css v sekci „KOŠÍK V HLAVIČCE“. */
(function () {
    "use strict";

    /* Hranice pro poštovné zdarma. Když ji změníš v Shoptetu, změň ji i tady. */
    const PINCL_FREE_SHIPPING_FROM = 2000;

    function pinclParsePrice(text) {
        if (!text) return 0;

        const clean = String(text).replace(/ /g, " ").replace(/[^0-9,.-]/g, "");
        const separator = Math.max(clean.lastIndexOf(","), clean.lastIndexOf("."));

        let whole = separator > -1 ? clean.slice(0, separator) : clean;
        let fraction = separator > -1 ? clean.slice(separator + 1) : "";

        whole = whole.replace(/[^0-9-]/g, "");

        if (!/^\d+$/.test(fraction)) {
            fraction = "";
        }

        const value = parseFloat(whole + (fraction ? "." + fraction : ""));

        return isNaN(value) ? 0 : value;
    }

    function pinclFormatCzk(value) {
        try {
            return Math.round(value).toLocaleString("cs-CZ");
        } catch (error) {
            return String(Math.round(value));
        }
    }

    function pinclBuildCartMeter(cartWrapper) {
        const link = cartWrapper.querySelector(".cart-count");
        const price = cartWrapper.querySelector(".cart-price");

        if (!link || !price) return null;

        if (!link.querySelector(".pincl-cart-body")) {
            const body = document.createElement("span");
            body.className = "pincl-cart-body";

            const meter = document.createElement("span");
            meter.className = "pincl-cart-meter";
            meter.setAttribute("aria-hidden", "true");
            meter.innerHTML =
                '<span class="pincl-cart-meter__fill"></span>' +
                '<span class="pincl-cart-meter__dot"></span>';

            const note = document.createElement("span");
            note.className = "pincl-cart-note";

            /* Cenu nepřepisujeme, jen ji přesuneme do nového obalu nad proužek. */
            price.parentNode.insertBefore(body, price);
            body.appendChild(price);
            body.appendChild(meter);
            body.appendChild(note);
        }

        return link;
    }

    function pinclUpdateCartMeter() {
        const cartWrapper = document.querySelector("#header .click-cart");

        if (!cartWrapper) return;

        const link = pinclBuildCartMeter(cartWrapper);

        if (!link) return;

        const price = link.querySelector(".cart-price");
        const note = link.querySelector(".pincl-cart-note");

        if (!price || !note) return;

        const total = pinclParsePrice(price.textContent);
        const limit = PINCL_FREE_SHIPPING_FROM;
        const progress = limit > 0 ? Math.max(0, Math.min(1, total / limit)) : 1;

        let text;
        let state;

        if (total >= limit) {
            text = "Dopravu máš zdarma";
            state = "free";
        } else if (total > 0) {
            text = "Do dopravy zdarma ti zbývá " + pinclFormatCzk(limit - total) + " Kč";
            state = "progress";
        } else {
            text = "Poštovné zdarma od " + pinclFormatCzk(limit) + " Kč";
            state = "empty";
        }

        /* Stav a postup i pro mobilní košík (kroužek kolem ikonky) */
        document.querySelectorAll("#header .click-cart > a.cart-count, .responsive-tools .click-cart > a.cart-count").forEach(function (cartLink) {
            if (cartLink.style.getPropertyValue("--pincl-progress") !== String(progress)) {
                cartLink.style.setProperty("--pincl-progress", progress);
            }
            if (cartLink.getAttribute("data-pincl-state") !== state) {
                cartLink.setAttribute("data-pincl-state", state);
            }
        });
        /* Stejný poměr i pro pruh v rozbaleném košíku */
        document.querySelectorAll(".cart-widget .cart-free-shipping").forEach(function (box) {
            if (box.style.getPropertyValue("--pincl-ship-ratio") !== String(progress)) {
                box.style.setProperty("--pincl-ship-ratio", progress);
            }
        });

        /* Zapisujeme jen při skutečné změně, jinak by se pozorovatel budil dokola. */
        if (note.textContent !== text) {
            note.textContent = text;
        }

        const screenReaderLabel = link.querySelector(".sr-only");

        if (screenReaderLabel) {
            const label = "Nákupní košík: " + price.textContent.trim() + ". " + text + ".";

            if (screenReaderLabel.textContent !== label) {
                screenReaderLabel.textContent = label;
            }
        }
    }

    function pinclScheduleCartMeter() {
        window.clearTimeout(window.pinclHeaderCartTimer);
        window.pinclHeaderCartTimer = window.setTimeout(pinclUpdateCartMeter, 80);
    }

    function pinclStartCartMeter() {
        pinclUpdateCartMeter();

        const header = document.querySelector("#header");

        if (!header || !window.MutationObserver) return;

        /* Shoptet po přidání zboží překreslí košík, proto hlídáme změny. */
        const observer = new MutationObserver(pinclScheduleCartMeter);

        observer.observe(header, {
            childList: true,
            subtree: true,
            characterData: true
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", pinclStartCartMeter);
    } else {
        pinclStartCartMeter();
    }
})();


/* PINČL – CAROUSELY: POSUN PO JEDNÉ KARTĚ JAKO VE VÝBĚRU VĚKU
   Šablona posouvá produktové carousely po dvou kartách a pomaleji.
   Tady jim po spuštění změníme nastavení na 1 kartu a 350 ms,
   stejně jako má „Vyber deskovku podle věku“. */
(function () {
    "use strict";

    function setGroupToOne(params) {
        if (!params) return;
        params.slidesPerGroup = 1;
        params.speed = 350;
        if (params.breakpoints) {
            Object.keys(params.breakpoints).forEach(function (key) {
                params.breakpoints[key].slidesPerGroup = 1;
            });
        }
    }

    function unifyProductSliders() {
        document.querySelectorAll(".js-slider-products").forEach(function (el) {
            var swiper = el.swiper;
            if (!swiper || swiper.pinclUnified) return;

            setGroupToOne(swiper.params);
            setGroupToOne(swiper.originalParams);

            swiper.currentBreakpoint = null;
            if (typeof swiper.setBreakpoint === "function") swiper.setBreakpoint();
            swiper.update();
            swiper.pinclUnified = true;
        });
    }

    /* Šablona carousely spouští až po načtení, proto to pár sekund zkoušíme znovu. */
    function start() {
        var tries = 0;
        var timer = window.setInterval(function () {
            unifyProductSliders();
            tries += 1;
            if (tries >= 10) window.clearInterval(timer);
        }, 500);
    }

    if (document.readyState === "complete") {
        start();
    } else {
        window.addEventListener("load", start, { once: true });
    }
})();
