const app = require("./src/app"); //Ruta del archivo ap
require("dotenv").config(); //Ruta del archivo dotenv

const PORT = process.env.PORT || 3000; //Puerto por defecto

app.listen(PORT, () => {
  console.log(`servidor corriendo en http://localhost: ${PORT}`);
});
