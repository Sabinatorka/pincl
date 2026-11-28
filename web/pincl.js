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
        ].filter(Boolean);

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


    /* PINČL – SPOLEČNÉ SPUŠTĚNÍ ÚPRAV */
    function runPinclScripts() {
        reorderProductCards();
        setSearchPlaceholder();
        addNovinkySubtitle();
        addBestsellerSubtitle();
        renameShowMoreProductsCta();
        renderActiveFilters();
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
                return child.tagName === "SPAN" && !child.classList.contains("pl-character");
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
            text = "Poštovné máš zdarma";
            state = "free";
        } else if (total > 0) {
            text = "Ještě " + pinclFormatCzk(limit - total) + " Kč do poštovného zdarma";
            state = "progress";
        } else {
            text = "Poštovné zdarma od " + pinclFormatCzk(limit) + " Kč";
            state = "empty";
        }

        link.style.setProperty("--pincl-progress", progress);

        if (link.getAttribute("data-pincl-state") !== state) {
            link.setAttribute("data-pincl-state", state);
        }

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
