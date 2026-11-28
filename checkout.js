// ================= ЛАБОРАТОРНАЯ 8: ОФОРМЛЕНИЕ ЗАКАЗА =================
const API_ORDERS = "https://web-basics-api-gagashaggy.msk1.amvera.tech/labs/api/orders";

// Запускаем отрисовку страницы при загрузке
document.addEventListener("DOMContentLoaded", () => {
    setTimeout(() => {
        initCheckout();
    }, 500);
});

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

    // ВАЖНО: Ищем блюда либо в dishes (с сервера), либо в myDishes (локально)
    const currentDishes = (typeof dishes !== "undefined" && dishes.length > 0) ? dishes : (typeof myDishes !== "undefined" ? myDishes : []);

    for (let key in saved) {
        const kw = saved[key];
        if (kw) {
            let dish = currentDishes.find(d => d.keyword === kw);

            if (dish) {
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

// Удаление блюда из корзины
document.addEventListener("click", (e) => {
    if (e.target.closest(".delete-btn")) {
        const kw = e.target.getAttribute("data-keyword");
        const saved = JSON.parse(localStorage.getItem("myOrder") || "{}");
        for (let key in saved) {
            if (saved[key] === kw) saved[key] = null;
        }
        localStorage.setItem("myOrder", JSON.stringify(saved));
        location.reload();
    }
});

// Отправка формы
document.getElementById("checkout-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    
    const saved = JSON.parse(localStorage.getItem("myOrder") || "{}");
    
    // Берем актуальный массив блюд (с сервера или локальный)
    const currentDishes = (typeof dishes !== "undefined" && dishes.length > 0) ? dishes : (typeof myDishes !== "undefined" ? myDishes : []);
    
    function findId(kw) {
        if (!kw) return null;
        const found = currentDishes.find(d => d.keyword === kw);
        return found ? found.id : null;
    }

    const data = {
        full_name: document.getElementById("name").value,
        email: document.getElementById("email").value,
        phone: document.getElementById("phone").value,
        delivery_address: document.getElementById("address").value,
        delivery_type: document.querySelector('input[name="delivery_type"]:checked').value,
        comment: document.getElementById("comment").value,
        soup_id: findId(saved.soup),
        main_course_id: findId(saved.main),
        salad_id: findId(saved.salad),
        drink_id: findId(saved.drink),
        dessert_id: findId(saved.dessert)
    };

    if (data.delivery_type === "by_time") {
        data.delivery_time = document.getElementById("time").value;
    }

    console.log("ОТПРАВЛЯЕМ:", data); // Посмотрим в консоли!

    try {
        const res = await fetch(`${API_ORDERS}?api_key=${API_KEY}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });
        if (!res.ok) throw new Error("Ошибка");
        alert("Заказ успешно отправлен!");
        localStorage.removeItem("myOrder");
        window.location.href = "lunch.html";
    } catch (err) {
        alert("Не удалось отправить заказ.");
    }
});