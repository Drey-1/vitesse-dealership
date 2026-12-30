(() => {
    const form = document.querySelector(".search__bar");
    const input = document.querySelector("#vehicle-search");
    const suggestions = document.querySelector("#vehicle-suggestions");
    const brandOptions = document.querySelector("#brand-options");
    const emptyState = document.querySelector(".showcase__empty");
    const cards = Array.from(document.querySelectorAll(".showcase__card"));
    let activeSuggestionIndex = -1;

    const normalize = (value) => value
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();

    const getSelectedBrands = () => new Set(
        Array.from(brandOptions.querySelectorAll("input:checked"), (checkbox) => checkbox.value)
    );

    const getMatchingCards = () => {
        const query = normalize(input.value);
        const selectedBrands = getSelectedBrands();

        return cards.filter((card) => {
            const matchesName = normalize(card.dataset.name).includes(query);
            const matchesBrand = selectedBrands.size === 0 || selectedBrands.has(card.dataset.brand);
            return matchesName && matchesBrand;
        });
    };

    const closeSuggestions = () => {
        suggestions.hidden = true;
        input.setAttribute("aria-expanded", "false");
        input.removeAttribute("aria-activedescendant");
        activeSuggestionIndex = -1;
    };

    const selectSuggestion = (name) => {
        input.value = name;
        updateResults();
        closeSuggestions();
        input.focus();
    };

    const renderSuggestions = () => {
        const matchingCards = getMatchingCards();
        suggestions.replaceChildren();
        activeSuggestionIndex = -1;
        input.removeAttribute("aria-activedescendant");

        matchingCards.forEach((card, index) => {
            const option = document.createElement("li");
            option.id = `vehicle-suggestion-${index}`;
            option.setAttribute("role", "option");
            option.setAttribute("aria-selected", "false");
            option.textContent = card.dataset.name;
            option.addEventListener("mousedown", (event) => event.preventDefault());
            option.addEventListener("click", () => selectSuggestion(card.dataset.name));
            suggestions.append(option);
        });

        suggestions.hidden = matchingCards.length === 0;
        input.setAttribute("aria-expanded", String(matchingCards.length > 0));
    };

    const setActiveSuggestion = (index) => {
        const options = Array.from(suggestions.querySelectorAll('[role="option"]'));
        if (options.length === 0) return;

        activeSuggestionIndex = (index + options.length) % options.length;
        options.forEach((option, optionIndex) => {
            option.setAttribute("aria-selected", String(optionIndex === activeSuggestionIndex));
        });

        const activeOption = options[activeSuggestionIndex];
        input.setAttribute("aria-activedescendant", activeOption.id);
        activeOption.scrollIntoView({ block: "nearest" });
    };

    const updateResults = () => {
        const matchingCards = new Set(getMatchingCards());
        cards.forEach((card) => {
            card.hidden = !matchingCards.has(card);
        });
        emptyState.hidden = matchingCards.size > 0;
    };

    const brands = Array.from(new Set(cards.map((card) => card.dataset.brand))).sort();
    brands.forEach((brand, index) => {
        const label = document.createElement("label");
        label.className = "search__brand-option";

        const checkbox = document.createElement("input");
        checkbox.className = "search__brand-checkbox";
        checkbox.type = "checkbox";
        checkbox.value = brand;
        checkbox.id = `brand-option-${index}`;
        checkbox.addEventListener("change", updateResults);

        label.append(checkbox, document.createTextNode(brand));
        brandOptions.append(label);
    });

    input.addEventListener("focus", renderSuggestions);
    input.addEventListener("input", () => {
        updateResults();
        renderSuggestions();
    });

    input.addEventListener("keydown", (event) => {
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            if (suggestions.hidden) renderSuggestions();

            const optionsCount = suggestions.querySelectorAll('[role="option"]').length;
            if (optionsCount === 0) return;

            const nextIndex = activeSuggestionIndex === -1
                ? (event.key === "ArrowDown" ? 0 : optionsCount - 1)
                : activeSuggestionIndex + (event.key === "ArrowDown" ? 1 : -1);
            setActiveSuggestion(nextIndex);
        } else if (event.key === "Enter" && activeSuggestionIndex !== -1) {
            event.preventDefault();
            const activeOption = suggestions.querySelectorAll('[role="option"]')[activeSuggestionIndex];
            selectSuggestion(activeOption.textContent);
        } else if (event.key === "Escape" && !suggestions.hidden) {
            event.preventDefault();
            closeSuggestions();
        }
    });

    input.addEventListener("blur", () => {
        window.setTimeout(() => {
            if (document.activeElement !== input) closeSuggestions();
        }, 0);
    });

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        updateResults();

        if (document.activeElement !== input) {
            input.focus();
        } else {
            renderSuggestions();
        }
    });

    updateResults();
})();
