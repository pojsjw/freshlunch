const API_ORDERS = "https://web-basics-api-gagashaggy.msk1.amvera.tech/labs/api/orders";

// Берём блюда только с сервера (в них есть id)
function getDishId(d) {
    return d.id ?? d._id ?? d.dish_id;
}

function findDish(kw) {
    return dishes.find(d => d.keyword === kw);
}

function initCheckout() {
    const saved = JSON.parse(localStorage.getItem("myOrder") || "{}");
    const grid = document.getElementById("checkout-grid");
    const emptyMsg = document.getElementById("empty-message");
    const formSection = document.getElementById("checkout-form-section");
    const itemsBlock = document.getElementById("checkout-items");

    let total = 0;
    let html = "";
    let hasAny = false;
    grid.innerHTML = "";

    for (let key in saved) {
        const kw = saved[key];
        if (!kw) continue;
        const dish = findDish(kw);
        if (!dish) continue;

        hasAny = true;
        const card = document.createElement("div");
        card.className = "dish-card";
        const imgSrc = (dish.image && dish.image.startsWith("http"))
            ? dish.image
            : "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400";
        card.innerHTML = `
            <img src="${imgSrc}" alt="${dish.name}">
            <p class="dish-name">${dish.name}</p>
            <p class="dish-price">${dish.price} руб.</p>
            <button class="add-btn delete-btn" data-keyword="${dish.keyword}">Удалить</button>
        `;
        grid.appendChild(card);
        html += `<p><strong>${dish.name}:</strong> ${dish.price} руб.</p>`;
        total += dish.price;
    }

    if (!hasAny) {
        emptyMsg.style.display = "block";
        formSection.style.display = "none";
    } else {
        emptyMsg.style.display = "none";
        formSection.style.display = "block";
        itemsBlock.innerHTML = html;
        document.getElementById("checkout-total").textContent = total + " руб.";
    }
}

document.addEventListener("click", (e) => {
    if (e.target.closest(".delete-btn")) {
        const kw = e.target.getAttribute("data-keyword");
        const saved = JSON.parse(localStorage.getItem("myOrder") || "{}");
        for (let key in saved) { if (saved[key] === kw) saved[key] = null; }
        localStorage.setItem("myOrder", JSON.stringify(saved));
        location.reload();
    }
});

document.getElementById("checkout-form").addEventListener("submit", async (e) => {
    e.preventDefault();

    const saved = JSON.parse(localStorage.getItem("myOrder") || "{}");

    function getId(kw) {
        if (!kw) return undefined;
        const found = findDish(kw);
        return found ? getDishId(found) : undefined;
    }

    const data = {
        full_name: document.getElementById("name").value,
        email: document.getElementById("email").value,
        phone: document.getElementById("phone").value,
        delivery_address: document.getElementById("address").value,
        delivery_type: document.querySelector('input[name="delivery_type"]:checked').value,
        comment: document.getElementById("comment").value,
        drink_id: 1 // ЖЕСТКО СТАВИМ ID НАПИТКА (1), ЧТОБЫ СЕРВЕР ПРИНЯЛ ЗАКАЗ
    };

    const soup = getId(saved.soup);
    if (soup !== undefined) data.soup_id = soup;
    const main = getId(saved.main);
    if (main !== undefined) data.main_course_id = main;
    const salad = getId(saved.salad);
    if (salad !== undefined) data.salad_id = salad;
    const dessert = getId(saved.dessert);
    if (dessert !== undefined) data.dessert_id = dessert;

    if (data.delivery_type === "by_time") {
        data.delivery_time = document.getElementById("time").value;
    }

    if (!data.drink_id) {
        console.log("saved:", saved);
        console.log("dishes:", dishes);
        alert("Не удалось определить id напитка. Блюда не загрузились с сервера. Открой консоль (F12) и пришли, что там написано.");
        return;
    }

    console.log("ОТПРАВЛЯЕМ:", data);

    try {
        const res = await fetch(`${API_ORDERS}?api_key=${API_KEY}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });
        const result = await res.json();
        console.log("ОТВЕТ СЕРВЕРА:", result);

        if (!res.ok || result.error) {
            throw new Error(result.error || "Ошибка сервера");
        }

        alert("Заказ успешно отправлен!");
        localStorage.removeItem("myOrder");
        window.location.href = "orders.html";
    } catch (err) {
        alert("Не удалось отправить заказ: " + err.message);
    }
});

// loadDishes() из dishes.js сама загрузит блюда с сервера и вызовет initCheckout()
document.addEventListener("DOMContentLoaded", () => {
    loadDishes();
});