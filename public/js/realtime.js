const socket = io();
const productList = document.getElementById("productList");
const form = document.getElementById("productForm");

socket.on("products", (data) => {
  productList.innerHTML = "";
  data.forEach((p) => {
    const li = document.createElement("li");
    li.innerHTML = `<strong>${p.title}</strong> — $${p.price} 
      <button onclick="deleteProduct('${p._id}')">Eliminar</button>`;
    productList.appendChild(li);
  });
});

if (form) {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const formData = new FormData(form);
    const obj = Object.fromEntries(formData);
    obj.price = Number(obj.price);
    obj.stock = Number(obj.stock);
    socket.emit("newProduct", obj);
    form.reset();
  });
}

function deleteProduct(id) {
  socket.emit("deleteProduct", id);
}

