const cartItemsContainer = document.getElementById("cart-items");
const cartTotalElement = document.getElementById("cart-total");
const emptyMessage = document.getElementById("empty-message");

let cart = JSON.parse(localStorage.getItem("cart")) || [];

function renderCart() {
  cartItemsContainer.innerHTML = "";

  if (cart.length === 0) {
    emptyMessage.classList.remove("hidden");
    cartTotalElement.textContent = "۰ تومان";
    return;
  } else {
    emptyMessage.classList.add("hidden");
  }

  let total = 0;

  cart.forEach((item, index) => {
    const itemTotal = item.price * item.quantity;
    total += itemTotal;

    const itemDiv = document.createElement("div");
    itemDiv.className = "flex justify-between items-center bg-white p-4 rounded-xl shadow";

    itemDiv.innerHTML = `
      <div class="flex items-center gap-4">
        <img src="${item.image}" class="w-20 h-20 object-cover rounded-xl" />
        <div>
          <h3 class="font-bold">${item.name}</h3>
          <p class="text-sm text-gray-600">${item.price} تومان</p>
        </div>
      </div>
      <div class="flex items-center gap-2">
        <button onclick="changeQuantity(${index}, -1)" class="px-2 bg-gray-200 rounded">-</button>
        <span>${item.quantity}</span>
        <button onclick="changeQuantity(${index}, 1)" class="px-2 bg-gray-200 rounded">+</button>
        <button onclick="removeItem(${index})" class="ml-4 text-red-500">حذف</button>
      </div>
    `;

    cartItemsContainer.appendChild(itemDiv);
  });

  cartTotalElement.textContent = `${total.toLocaleString()} تومان`;
}

function changeQuantity(index, delta) {
  cart[index].quantity += delta;
  if (cart[index].quantity <= 0) {
    cart.splice(index, 1);
  }
  saveAndRender();
}

function removeItem(index) {
  cart.splice(index, 1);
  saveAndRender();
}

function saveAndRender() {
  localStorage.setItem("cart", JSON.stringify(cart));
  renderCart();
}

function goToCheckout() {
  if (cart.length === 0) {
    alert("سبد خرید شما خالی است.");
    return;
  }
  window.location.href = "checkout.html";
}

renderCart();
