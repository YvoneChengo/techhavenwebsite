
document.addEventListener("DOMContentLoaded", function () {

    // SHOPPING BAG
    let cart = [];

    try {
        const savedCart = JSON.parse(localStorage.getItem("techHavenCart"));

        if (Array.isArray(savedCart)) {
            cart = savedCart.filter(item =>
                item &&
                typeof item.name === "string" &&
                Number.isFinite(item.price) &&
                Number.isFinite(item.quantity) &&
                item.price > 0 &&
                item.quantity > 0
            );
        }
    } catch (error) {
        cart = [];
    }

    const cartCount = document.getElementById("cart-count");
    const cartItems = document.getElementById("cart-items");
    const cartTotal = document.getElementById("cart-total");

    function saveCart() {
        localStorage.setItem("techHavenCart", JSON.stringify(cart));
    }

    function updateCart() {
        cartCount.textContent = cart.reduce(
            (total, item) => total + item.quantity,
            0
        );

        cartItems.innerHTML = "";

        let total = 0;

        if (cart.length === 0) {
            cartItems.textContent = "Your shopping bag is empty.";
        }

        cart.forEach((item, index) => {

            const itemTotal = item.price * item.quantity;
            total += itemTotal;

            const row = document.createElement("div");
            row.className = "cart-item";

            const details = document.createElement("span");
            details.textContent = item.name;

            const quantityControls = document.createElement("div");

            const decrease = document.createElement("button");
            decrease.textContent = "−";
            decrease.setAttribute("aria-label", "Decrease quantity");
            decrease.addEventListener("click", function () {
                changeQuantity(index, -1);
            });

            const quantity = document.createElement("span");
            quantity.textContent = " " + item.quantity + " ";

            const increase = document.createElement("button");
            increase.textContent = "+";
            increase.setAttribute("aria-label", "Increase quantity");
            increase.addEventListener("click", function () {
                changeQuantity(index, 1);
            });

            quantityControls.append(decrease, quantity, increase);

            const price = document.createElement("strong");
            price.textContent = "KSh " + itemTotal.toLocaleString("en-KE");

            const remove = document.createElement("button");
            remove.textContent = "Remove";
            remove.addEventListener("click", function () {
                removeFromCart(index);
            });

            row.append(details, quantityControls, price, remove);
            cartItems.appendChild(row);
        });

        cartTotal.textContent = total.toLocaleString("en-KE");

        saveCart();
    }


    // ADD PRODUCTS TO SHOPPING BAG
    function addToCart(name, price) {

        const existingItem = cart.find(item => item.name === name);

        if (existingItem) {
            existingItem.quantity++;
        } else {
            cart.push({
                name: name,
                price: price,
                quantity: 1
            });
        }

        updateCart();
    }


    // CHANGE PRODUCT QUANTITY
    function changeQuantity(index, amount) {

        cart[index].quantity += amount;

        if (cart[index].quantity <= 0) {
            cart.splice(index, 1);
        }

        updateCart();
    }


    // REMOVE PRODUCT
    function removeFromCart(index) {
        cart.splice(index, 1);
        updateCart();
    }


    // ADD TO BAG BUTTONS
    const addButtons = document.querySelectorAll(".add-cart");

    addButtons.forEach(button => {

        button.addEventListener("click", function () {

            const name = button.dataset.name;
            const price = Number(button.dataset.price);

            if (!name || !Number.isFinite(price) || price <= 0) {
                return;
            }

            addToCart(name, price);

            const originalText = button.textContent;

            button.textContent = "ADDED ✓";

            setTimeout(function () {
                button.textContent = originalText;
            }, 1000);

        });

    });


    // PRODUCT SEARCH AND FILTER
    const searchInput = document.getElementById("product-search");
    const filterButtons = document.querySelectorAll(".filter-btn");
    const productRows = document.querySelectorAll(".product-row");
    const productList = document.querySelector(".product-list");

    let selectedCategory = "all";

    const noResults = document.createElement("p");
    noResults.textContent = "No products found. Try another search.";
    noResults.style.padding = "25px 5px";
    noResults.style.display = "none";

    productList.appendChild(noResults);


    function filterProducts() {

        const searchTerm = searchInput.value.toLowerCase().trim();

        let visibleProducts = 0;

        productRows.forEach(row => {

            const productName = row.textContent.toLowerCase();
            const category = row.dataset.category;

            const matchesSearch = productName.includes(searchTerm);

            const matchesCategory =
                selectedCategory === "all" ||
                category === selectedCategory;

            const shouldShow = matchesSearch && matchesCategory;

            row.classList.toggle("is-hidden", !shouldShow);

            if (shouldShow) {
                visibleProducts++;
            }

        });

        noResults.style.display =
            visibleProducts === 0 ? "block" : "none";
    }


    // SEARCH INPUT
    searchInput.addEventListener("input", filterProducts);


    // CATEGORY FILTER BUTTONS
    filterButtons.forEach(button => {

        button.addEventListener("click", function () {

            filterButtons.forEach(item => {
                item.classList.remove("active");
            });

            button.classList.add("active");

            selectedCategory = button.dataset.category;

            filterProducts();

        });

    });


    // DISPLAY SAVED SHOPPING BAG
    updateCart();

});
