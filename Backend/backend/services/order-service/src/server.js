require("dotenv").config({
    path: require("path").resolve(__dirname, "../../../../.env"),
});

const app = require("./app");

const PORT = process.env.ORDER_SERVICE_PORT || 3002;

app.listen(PORT, () => {
  console.log(`Order Service is running on port ${PORT}`);
});
