// Variables globales
const API_URL = "http://localhost:8080/api/";
let productos = [];

// Elementos del DOM
const personaForm = document.getElementById("personaForm");
const tablaProductos = document.getElementById("tablaProductos");
const btnCancelar = document.getElementById("btnCancelar");
const btnGuardar = document.getElementById("btnGuardar");
const previewImagen = document.getElementById("previewImagen");

// Event Listeners
document.addEventListener("DOMContentLoaded", () => {
  // Verificar si el usuario está autenticado
  verificarAutenticacion();

  // Mostrar nombre del usuario si está autenticado
  const usuarioNombre = localStorage.getItem("usuarioNombre");
  const usuarioDescripcion = localStorage.getItem("usuarioDescripcion");

  if (usuarioNombre && usuarioDescripcion) {
    const infoUsuario = document.createElement("div");
    infoUsuario.innerHTML = `
      <p>Bienvenido, ${usuarioNombre}</p>
      <p>${usuarioDescripcion}</p>
    `;
    document.body.insertBefore(infoUsuario, document.body.firstChild);
  }

  // Agregar listener para cerrar sesión
  document
    .getElementById("btnCerrarSesion")
    .addEventListener("click", cerrarSesion);
});

personaForm.addEventListener("submit", guardarProducto);
btnCancelar.addEventListener("click", limpiarFormulario);
tablaProductos.addEventListener("click", manejarBotones);

// Verificar autenticación
function verificarAutenticacion() {
  const usuarioId = localStorage.getItem("usuarioId");

  if (!usuarioId) {
    // Si no hay id de usuario, redirigir al login
    window.location.href = "login.html";
  }

  // Verificar con el servidor si el usuario es válido
  fetch(`${API_URL}verificar/${usuarioId}`)
    .then((response) => {
      if (response.ok) {
        return response.json();
      } else {
        throw new Error("Sesión inválida");
      }
    })
    .then((data) => {
      if (!data.success) {
        // Si la verificación falla, limpiar localStorage y redirigir
        localStorage.clear();
        window.location.href = "login.html";
      }
    })
    .catch((error) => {
      console.error("Error al verificar sesión", error);
      window.location.href = "login.html";
    });
}

// Cerrar sesión
function cerrarSesion() {
  event.preventDefault();
  // Limpiar datos de autenticación del localStorage
  localStorage.clear();
  // Redirigir al login
  window.location.href = "login.html";
}

// Funciones para el manejo de productos
async function cargarProductos() {
  try {
    const response = await fetch(`${API_URL}productos`);
    productos = await response.json();
    mostrarProductos();
  } catch (error) {
    console.error("Error al cargar productos", error);
  }
}

async function mostrarProductos() {
  const contenedor = document.getElementById("contenedorCards");
  contenedor.innerHTML = "";
  const templateCard = document.getElementById("templateCard");

  for (const producto of productos) {
    const clone = templateCard.content.cloneNode(true);
    const card = clone.querySelector(".card-productos");
    const img = clone.querySelector(".imagen-productos");
    const nombre = clone.querySelector(".nombre-productos");
    const descripcion = clone.querySelector(".descripcion-productos");
    const idProducto = clone.querySelector(".id-productos");

    // Imagen
    try {
      const response = await fetch(
        `${API_URL}/imagenes/obtener/productos/${producto.id_producto}`
      );
      const data = await response.json();
      if (data.imagen) {
        img.src = `data:image/jpeg;base64,${data.imagen}`;
        img.style.display = "block";
      }
    } catch (error) {
      console.error("Error al cargar imagen:", error);
    }

    nombre.textContent = producto.nombre;
    descripcion.textContent = producto.descripcion;
    idProducto.textContent = producto.id_producto;

    // Botones
    const btnEditar = clone.querySelector(".btn-editar");
    const btnEliminar = clone.querySelector(".btn-eliminar");
    btnEditar.addEventListener("click", () =>
      editarProducto(producto.id_producto)
    );
    btnEliminar.addEventListener("click", () =>
      eliminarProducto(producto.id_producto)
    );

    contenedor.appendChild(clone);
  }
}

async function manejarSubmit() {
  event.preventDefault();

  // Obtener los valores del formulario directamente
  const producto = {
    id_producto: document.getElementById("id_producto").value || null,
    nombre: document.getElementById("nombre").value,
    descripcion: document.getElementById("descripcion").value,
    categorias: document.getElementById("categorias").value,
    entradas: parseInt(document.getElementById("entradas").value),
    salidas: parseInt(document.getElementById("salidas").value),
    stock: parseInt(document.getElementById("stock").value),
    precio: parseFloat(document.getElementById("precio").value),
  };

  try {
    if (producto.id_producto) {
      // Si hay una imagen seleccionada, primero actualizamos la imagen
      if (imagenInput.files.length > 0) {
        const imagenBase64 = await convertirImagenBase64(imagenInput.files[0]);
        await fetch(
          `${API_URL}/imagenes/publicar/productos/${producto.id_producto}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ imagen: imagenBase64 }),
          }
        );
      }
      // Luego actualizamos los datos del producto
      await actualizarProducto(producto);
    } else {
      // Primero creamos el producto
      const response = await crearProducto(producto);
      if (response.ok) {
        const data = await response.json();
        // Si hay una imagen seleccionada, la subimos
        if (imagenInput.files.length > 0) {
          const imagenBase64 = await convertirImagenBase64(
            imagenInput.files[0]
          );
          await fetch(
            `${API_URL}/imagenes/publicar/productos/${data.id_producto}`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({ imagen: imagenBase64 }),
            }
          );
        }
      }
    }
    limpiarFormulario();
  } catch (error) {
    console.error("Error al guardar producto:", error);
    alert("Error al guardar los datos! " + error.message);
  }
}

async function crearProducto(producto) {
  const response = await fetch(`${API_URL}/productos`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(producto),
  });

  if (!response.ok) {
    const respuesta = await response.json();
    throw new Error(respuesta.error || "Error al crear el producto");
  }

  return await response.json();
}

async function actualizarProducto(producto) {
  const response = await fetch(`${API_URL}/productos/${producto.id_producto}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(producto),
  });

  if (!response.ok) {
    const respuesta = await response.json();
    throw new Error(respuesta.error || "Error al actualizar el producto");
  }

  return await response.json();
}

async function eliminarProducto(id) {
  if (confirm("¿Está seguro de eliminar este producto?")) {
    try {
      // Primero eliminamos la imagen si existe
      await fetch(`${API_URL}/imagenes/eliminar/productos/${id}`, {
        method: "DELETE",
      });
      // Luego eliminamos el producto
      await fetch(`${API_URL}/productos/${id}`, { method: "DELETE" });
      cargarProductos();
    } catch (error) {
      console.error("Error al eliminar producto:", error);
      alert("Error al eliminar el producto: " + error.message);
    }
  }
}

async function editarProducto(id) {
  const producto = productos.find((p) => p.id_producto === id);
  document.getElementById("id_producto").value = producto.id_producto;
  document.getElementById("nombre").value = producto.nombre;
  document.getElementById("descripcion").value = producto.descripcion;
  document.getElementById("categorias").value = producto.categorias;
  document.getElementById("entradas").value = producto.entradas;
  document.getElementById("salidas").value = producto.salidas;
  document.getElementById("stock").value = producto.stock;
  document.getElementById("precio").value = producto.precio;

  // cargar imagen si existe
  try {
    const response = await fetch(`${API_URL}/imagenes/obtener/productos/${id}`);
    const data = await response.json();
    if (data.imagen) {
      previewImagen.src = `data:image/jpeg;base64,${data.imagen}`;
      previewImagen.style.display = "block";
    } else {
      previewImagen.style.display = "none";
    }
  } catch (error) {
    console.error("Error al cargar imagen:", error);
    previewImagen.src = "";
  }
}

function limpiarFormulario() {
  productoForm.reset();
  document.getElementById("id_producto").value = "";
  previewImagen.style.display = "none";
  previewImagen.src = "";
}

// Funciones para el manejo de imágenes
function manejarImagen(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function () {
    previewImagen.style.display = "block";
    previewImagen.src = reader.result;
  };
  reader.readAsDataURL(file);
}

// Función para convertir imagen a base64
function convertirImagenBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      // eliminar el prefijo "data:image/png;base64," del resultado
      const base64 = reader.result.split(",")[1];
      resolve(base64);
    };
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
}
