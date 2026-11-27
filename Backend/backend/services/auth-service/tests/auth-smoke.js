require("dotenv").config({
    path: require("path").resolve(__dirname, "../../../../.env")
});

const bcrypt = require("bcrypt");
const { createAuthService } = require("../src/services/authService");

async function run() {
    const password = "TestPassword123";

    const user = {
        user_id: "test-user-001",
        name: "Test Customer",
        email: "test@example.com",
        phone: "01012345678",
        password_hash: await bcrypt.hash(password, 10),
        role: "CUSTOMER",
        approval_status: null
    };

    const repository = {
        findByEmail: async () => user
    };

    const authService = createAuthService({ repository });

    const { token } = await authService.login({
        email: user.email,
        password
    });

    const response = await fetch("http://localhost:3002/api/orders", {
        method: "GET",
        headers: {
            "Authorization": `Bearer ${token}`
        }
    });

    console.log("STATUS:", response.status);
    console.log("RESPONSE:", await response.text());
}

run().catch(error => {
    console.error("TEST FAILED:", error.message);
    process.exitCode = 1;
});
