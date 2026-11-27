
require("dotenv").config({
  path: require("path").resolve(__dirname, "../../../../.env"),
});

const app = require("./app");

const PORT = process.env.AUTH_SERVICE_PORT || 3001;

app.listen(PORT, () => {
  console.log(`Auth Service is running on port ${PORT}`);
});
