// ================= ЛАБОРАТОРНАЯ 8: ОФОРМЛЕНИЕ ЗАКАЗА =================
const API_ORDERS = "https://web-basics-api-gagashaggy.msk1.amvera.tech/labs/api/orders";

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
    const currentDishes = (typeof dishes !== "undefined" && dishes.length > 0) ? dishes : (typeof myDishes !== "undefined" ? myDishes : []);

    for (let key in saved) {
        const kw = saved[key];
        if (kw) {
            let dish = currentDishes.find(d => d.keyword === kw);
            if (dish) {
                hasAny = true;
                const card = document.createElement("div");
                card.className = "dish-card";
                const imgSrc = (dish.image && dish.image.startsWith("http")) ? dish.image : "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400";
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
        }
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
    // Берем блюда жестко: если нет с сервера, берем локальные myDishes
    const currentDishes = (typeof dishes !== "undefined" && dishes.length > 0) ? dishes : (typeof myDishes !== "undefined" ? myDishes : []);
    
    // Ищем блюдо и берем его ID. Если не нашли, будет undefined.
    function getId(kw) {
    if (!kw) return undefined;
    const found = dishes.find(d => d.keyword === kw);
    return found ? found.id : undefined;
    }

    // Собираем строго обязательные поля
    const data = {
        full_name: document.getElementById("name").value,
        email: document.getElementById("email").value,
        phone: document.getElementById("phone").value,
        delivery_address: document.getElementById("address").value,
        delivery_type: document.querySelector('input[name="delivery_type"]:checked').value,
        comment: document.getElementById("comment").value,
        drink_id: getId(saved.drink) // Обязательно!
    };

    // Добавляем остальные, ТОЛЬКО если они есть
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
        alert("Вы не выбрали напиток! Напиток обязателен. Вернитесь на страницу 'Собрать ланч' и добавьте его.");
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
        window.location.href = "orders.html"; // Лучше сразу на страницу заказов
    } catch (err) {
        alert("Не удалось отправить заказ: " + err.message);
    }
});

document.addEventListener("DOMContentLoaded", () => {
    loadDishes(); // грузит блюда с сервера (с id) и сам вызовет initCheckout()
});