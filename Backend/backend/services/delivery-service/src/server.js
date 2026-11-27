
require("dotenv").config({
    path: require("path").resolve(__dirname, "../../../../.env"),
});

const app = require("./app");

const PORT = process.env.DELIVERY_SERVICE_PORT || 3003;

app.listen(PORT, () => {
    console.log(`Delivery Service is running on port ${PORT}`);
});
